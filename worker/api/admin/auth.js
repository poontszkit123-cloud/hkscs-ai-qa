import {
  clearAdminSessionCookie,
  hashClientIp,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyAdminPassword,
  verifyAdminSameOrigin,
} from '../../src/admin-auth.js';
import { readJsonBody } from '../../src/http.js';
import { checkRateLimit, getClientIp } from '../../src/rate-limit.js';
import {
  clearAdminLoginFailures,
  getAdminFailureCounts,
  recordAdminLoginFailure,
} from '../../src/supabase.js';
import { clearStaffSessionCookie } from '../../src/tier-auth.js';

const LOGIN_LOCKOUT_THRESHOLD = 10; // 15 分鐘內單一 IP 錯誤達 10 次即鎖定（跨實例）
const GLOBAL_LOCKOUT_THRESHOLD = 30; // 15 分鐘內全站總錯誤達 30 次即短鎖（防多 IP 爆破）
const LOGIN_LOCKOUT_WINDOW_MINUTES = 15;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    if (!isAdminAuthenticated(req)) {
      res.status(401).json({ authenticated: false, error: '未登入或登入已逾時。' });
      return;
    }
    res.status(200).json({ authenticated: true });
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

    const supabaseUrl = process.env.SUPABASE_URL || '';
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    const ipHash = hashClientIp(getClientIp(req));

    const failureStats = await getAdminFailureCounts({
      supabaseUrl,
      serviceRoleKey,
      ipHash,
      windowMinutes: LOGIN_LOCKOUT_WINDOW_MINUTES,
    });
    if (!failureStats.ok) {
      res.status(503).json({
        error: '安全驗證服務暫時無法連線，為保障系統安全暫停登入，請稍後再試。',
      });
      return;
    }
    if (failureStats.ipFailures >= LOGIN_LOCKOUT_THRESHOLD) {
      res.setHeader('Retry-After', String(LOGIN_LOCKOUT_WINDOW_MINUTES * 60));
      res.status(429).json({ error: '密碼錯誤次數過多，請 15 分鐘後再試。' });
      return;
    }
    if (failureStats.globalFailures >= GLOBAL_LOCKOUT_THRESHOLD) {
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
    if (!verifyAdminPassword(password)) {
      await Promise.all([
        new Promise((resolve) => setTimeout(resolve, 400)),
        recordAdminLoginFailure({ supabaseUrl, serviceRoleKey, ipHash }),
      ]);
      res.status(401).json({ error: '密碼不正確，請重新輸入。' });
      return;
    }

    await clearAdminLoginFailures({ supabaseUrl, serviceRoleKey, ipHash });
    setAdminSessionCookie(req, res);
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method === 'DELETE') {
    if (!verifyAdminSameOrigin(req)) {
      res.status(403).json({ error: '不允許跨來源登出請求。' });
      return;
    }
    // 登出後台時一併撤銷同工模式 Cookie，避免共用電腦殘留高配額權限
    clearAdminSessionCookie(req, res);
    clearStaffSessionCookie(req, res);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: '不支援的請求方法。' });
}
