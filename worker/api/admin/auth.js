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
  countRecentAdminFailures,
  recordAdminLoginFailure,
} from '../../src/supabase.js';

const LOGIN_LOCKOUT_THRESHOLD = 10; // 15 分鐘內錯誤達 10 次即鎖定（跨實例）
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

    const recentFailures = await countRecentAdminFailures({
      supabaseUrl,
      serviceRoleKey,
      ipHash,
      windowMinutes: LOGIN_LOCKOUT_WINDOW_MINUTES,
    });
    if (recentFailures >= LOGIN_LOCKOUT_THRESHOLD) {
      res.setHeader('Retry-After', String(LOGIN_LOCKOUT_WINDOW_MINUTES * 60));
      res.status(429).json({ error: '密碼錯誤次數過多，請 15 分鐘後再試。' });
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
    clearAdminSessionCookie(req, res);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: '不支援的請求方法。' });
}
