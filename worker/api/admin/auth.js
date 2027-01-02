import { waitUntil } from '@vercel/functions';
import {
  ADMIN_SESSION_TTL_SECONDS,
  clearAdminSessionCookie,
  getAdminSessionPayload,
  hashClientIp,
  isAdminAuthenticatedAsync,
  requireAdminAuthAsync,
  setAdminSessionCookie,
  verifyAdminPassword,
  verifyAdminSameOrigin,
} from '../../src/admin-auth.js';
import { readJsonBody } from '../../src/http.js';
import { checkBurstRateLimit, checkRateLimit, getClientIp } from '../../src/rate-limit.js';
import {
  bumpAdminSessionVersion,
  claimAdminTotpStep,
  clearAdminLoginFailures,
  getAdminFailureCounts,
  getAdminSecurityState,
  logAdminAuditEvent,
  queryAdminAuditLogs,
  recordAdminLoginFailure,
} from '../../src/supabase.js';
import {
  clearStaffSessionCookie,
  getActiveStaffSession,
  parseStaffAccessKeys,
  setStaffSessionCookie,
} from '../../src/tier-auth.js';
import { isTotpEnabled, verifyTotpCode } from '../../src/totp.js';

const LOGIN_LOCKOUT_THRESHOLD = 10; // 15 分鐘內單一 IP 錯誤達 10 次即鎖定（跨實例）
const GLOBAL_LOCKOUT_THRESHOLD = 30; // 15 分鐘內全站總錯誤達 30 次即短鎖（防多 IP 爆破）
const LOGIN_LOCKOUT_WINDOW_MINUTES = 15;

function scheduleAudit(promise) {
  try {
    if (typeof waitUntil === 'function') {
      waitUntil(promise);
      return;
    }
  } catch {}
  promise.catch(() => {});
}

async function handleAudit(req, res, { supabaseUrl, serviceRoleKey }) {
  if (!(await requireAdminAuthAsync(req, res))) {
    return;
  }
  if (req.method !== 'GET') {
    res.status(405).json({ error: '僅支援 GET 請求。' });
    return;
  }

  const burst = await checkBurstRateLimit(req, {
    sessionId: 'admin-audit',
    limitPerMinute: 30,
  });
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSeconds));
    res.status(429).json({ error: '查詢過於頻繁，請稍候片刻再試。' });
    return;
  }

  const limit = Number(req.query?.limit) || 50;
  try {
    const [logs, secState] = await Promise.all([
      queryAdminAuditLogs({ supabaseUrl, serviceRoleKey, limit }),
      getAdminSecurityState({ supabaseUrl, serviceRoleKey }),
    ]);
    res.status(200).json({
      logs,
      sessionVersion: secState.ok ? secState.sessionVersion : null,
      totpEnabled: isTotpEnabled(),
    });
  } catch (err) {
    console.error('[/api/admin/audit] Error:', err);
    res.status(500).json({ error: '無法讀取稽核日誌，請稍後再試。' });
  }
}

async function handleRevokeAll(req, res, { supabaseUrl, serviceRoleKey, ipHash }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: '僅支援 POST 請求。' });
    return;
  }
  if (!(await requireAdminAuthAsync(req, res))) {
    return;
  }
  if (!verifyAdminSameOrigin(req)) {
    res.status(403).json({ error: '不允許跨來源請求。' });
    return;
  }

  const burst = await checkBurstRateLimit(req, {
    sessionId: 'admin-revoke-all',
    limitPerMinute: 5,
  });
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSeconds));
    res.status(429).json({ error: '操作過於頻繁，請稍候片刻再試。' });
    return;
  }

  try {
    const newVersion = await bumpAdminSessionVersion({ supabaseUrl, serviceRoleKey });
    await logAdminAuditEvent({
      supabaseUrl,
      serviceRoleKey,
      action: 'revoke_all_sessions',
      status: 'success',
      ipHash,
      detail: { newSessionVersion: newVersion },
    });

    clearAdminSessionCookie(req, res);
    clearStaffSessionCookie(req, res);

    res.status(200).json({
      ok: true,
      sessionVersion: newVersion,
    });
  } catch (err) {
    console.error('[/api/admin/revoke-all] Error:', err);
    res.status(500).json({ error: '無法執行強制登出，請稍後再試。' });
  }
}

async function handleEnterStaff(req, res, { supabaseUrl, serviceRoleKey, ipHash }) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: '僅支援 POST 請求。' });
    return;
  }
  if (!(await requireAdminAuthAsync(req, res))) {
    return;
  }
  if (!verifyAdminSameOrigin(req)) {
    res.status(403).json({ error: '不允許跨來源請求。' });
    return;
  }

  const adminPayload = getAdminSessionPayload(req);
  const adminSessionVersion = adminPayload?.sv || 1;

  const existing = await getActiveStaffSession(req);
  let target = existing ? { keyId: existing.keyId, label: existing.label } : null;

  if (!target) {
    const keys = parseStaffAccessKeys();
    if (keys.length === 0) {
      res.status(500).json({ error: '伺服器尚未設定同工專用 Key（STAFF_ACCESS_KEYS）。' });
      return;
    }
    target = { keyId: keys[0].keyId, label: keys[0].label };
  }

  setStaffSessionCookie(
    req,
    res,
    { ...target, adminSessionVersion },
    ADMIN_SESSION_TTL_SECONDS
  );

  scheduleAudit(
    logAdminAuditEvent({
      supabaseUrl,
      serviceRoleKey,
      action: 'enter_staff_mode',
      status: 'success',
      ipHash,
      detail: { label: target.label, sessionVersion: adminSessionVersion },
    })
  );

  res.status(200).json({
    ok: true,
    redirect: '/',
    label: target.label,
  });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const ipHash = hashClientIp(getClientIp(req));
  const op = String(req.query?.op || '').trim();

  if (op === 'audit') {
    await handleAudit(req, res, { supabaseUrl, serviceRoleKey });
    return;
  }
  if (op === 'revoke-all') {
    await handleRevokeAll(req, res, { supabaseUrl, serviceRoleKey, ipHash });
    return;
  }
  if (op === 'enter-staff') {
    await handleEnterStaff(req, res, { supabaseUrl, serviceRoleKey, ipHash });
    return;
  }

  if (req.method === 'GET') {
    const authed = await isAdminAuthenticatedAsync(req);
    if (!authed) {
      res.status(401).json({ authenticated: false, error: '未登入、登入已逾時或已被強制登出。' });
      return;
    }
    res.status(200).json({ authenticated: true, totpEnabled: isTotpEnabled() });
    return;
  }

  if (req.method === 'POST') {
    if (!verifyAdminSameOrigin(req)) {
      res.status(403).json({ error: '不允許跨來源登入請求。' });
      return;
    }

    const rate = await checkRateLimit(req, 20);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({ error: '登入嘗試次數過多，請稍後再試。' });
      return;
    }

    const [failureStats, securityState] = await Promise.all([
      getAdminFailureCounts({
        supabaseUrl,
        serviceRoleKey,
        ipHash,
        windowMinutes: LOGIN_LOCKOUT_WINDOW_MINUTES,
      }),
      getAdminSecurityState({
        supabaseUrl,
        serviceRoleKey,
      }),
    ]);

    if (!failureStats.ok || !securityState.ok) {
      res.status(503).json({
        error: '安全驗證服務暫時無法連線，為保障系統安全暫停登入，請稍後再試。',
      });
      return;
    }
    if (failureStats.ipFailures >= LOGIN_LOCKOUT_THRESHOLD) {
      await logAdminAuditEvent({
        supabaseUrl,
        serviceRoleKey,
        action: 'login_locked',
        status: 'blocked',
        ipHash,
        detail: { scope: 'ip', failures: failureStats.ipFailures },
      });
      res.setHeader('Retry-After', String(LOGIN_LOCKOUT_WINDOW_MINUTES * 60));
      res.status(429).json({ error: '密碼錯誤次數過多，請 15 分鐘後再試。' });
      return;
    }
    if (failureStats.globalFailures >= GLOBAL_LOCKOUT_THRESHOLD) {
      await logAdminAuditEvent({
        supabaseUrl,
        serviceRoleKey,
        action: 'login_locked',
        status: 'blocked',
        ipHash,
        detail: { scope: 'global', failures: failureStats.globalFailures },
      });
      res.setHeader('Retry-After', String(LOGIN_LOCKOUT_WINDOW_MINUTES * 60));
      res.status(429).json({
        error: '系統偵測到異常頻繁的登入嘗試，已暫時鎖定後台登入 15 分鐘。',
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req, { maxBytes: 4096 });
    } catch (err) {
      if (err?.status === 413) {
        res.status(413).json({ error: '請求內容過大。' });
        return;
      }
      res.status(400).json({ error: '請求格式錯誤。' });
      return;
    }

    const password = typeof body?.password === 'string' ? body.password : '';
    const totpCode = typeof body?.totpCode === 'string' ? body.totpCode : '';
    const totpActive = isTotpEnabled();

    if (!verifyAdminPassword(password)) {
      await Promise.all([
        new Promise((resolve) => setTimeout(resolve, 400)),
        recordAdminLoginFailure({ supabaseUrl, serviceRoleKey, ipHash }),
        logAdminAuditEvent({
          supabaseUrl,
          serviceRoleKey,
          action: 'login_failed_password',
          status: 'failed',
          ipHash,
          detail: { totpEnabled: totpActive },
        }),
      ]);
      res.status(401).json({
        error: totpActive ? '密碼或兩步驗證碼不正確，請重新輸入。' : '密碼不正確，請重新輸入。',
      });
      return;
    }

    if (totpActive) {
      const totpResult = verifyTotpCode({
        secret: process.env.ADMIN_TOTP_SECRET,
        code: totpCode,
        lastUsedStep: securityState.totpLastStep,
      });

      if (!totpResult.valid) {
        await Promise.all([
          new Promise((resolve) => setTimeout(resolve, 400)),
          recordAdminLoginFailure({ supabaseUrl, serviceRoleKey, ipHash }),
          logAdminAuditEvent({
            supabaseUrl,
            serviceRoleKey,
            action: 'login_failed_totp',
            status: 'failed',
            ipHash,
            detail: { replayed: totpResult.replayed },
          }),
        ]);
        res.status(401).json({
          error: totpResult.replayed
            ? '此驗證碼已使用過，請等待下一個 6 位數驗證碼後再試。'
            : '密碼或兩步驗證碼不正確，請重新輸入。',
        });
        return;
      }

      const claim = await claimAdminTotpStep({
        supabaseUrl,
        serviceRoleKey,
        step: totpResult.step,
      });
      if (!claim.ok) {
        res.status(503).json({
          error: '安全驗證服務暫時無法寫入狀態，請稍後再試。',
        });
        return;
      }
      if (!claim.accepted) {
        await Promise.all([
          new Promise((resolve) => setTimeout(resolve, 400)),
          recordAdminLoginFailure({ supabaseUrl, serviceRoleKey, ipHash }),
          logAdminAuditEvent({
            supabaseUrl,
            serviceRoleKey,
            action: 'login_failed_totp',
            status: 'failed',
            ipHash,
            detail: { replayed: true, concurrent: true },
          }),
        ]);
        res.status(401).json({
          error: '此驗證碼已使用過，請等待下一個 6 位數驗證碼後再試。',
        });
        return;
      }
    }

    await Promise.all([
      clearAdminLoginFailures({ supabaseUrl, serviceRoleKey, ipHash }),
      logAdminAuditEvent({
        supabaseUrl,
        serviceRoleKey,
        action: 'login_success',
        status: 'success',
        ipHash,
        detail: {
          totpUsed: totpActive,
          sessionVersion: securityState.sessionVersion,
        },
      }),
    ]);

    setAdminSessionCookie(req, res, { sessionVersion: securityState.sessionVersion });
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method === 'DELETE') {
    if (!verifyAdminSameOrigin(req)) {
      res.status(403).json({ error: '不允許跨來源登出請求。' });
      return;
    }
    clearAdminSessionCookie(req, res);
    clearStaffSessionCookie(req, res);
    await logAdminAuditEvent({
      supabaseUrl,
      serviceRoleKey,
      action: 'logout',
      status: 'success',
      ipHash,
      detail: {},
    });
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: '不支援的請求方法。' });
}
