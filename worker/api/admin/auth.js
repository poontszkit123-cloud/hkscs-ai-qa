import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '../../src/admin-auth.js';
import { readJsonBody } from '../../src/http.js';
import { checkRateLimit } from '../../src/rate-limit.js';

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
    const rate = await checkRateLimit(req, 20);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({ error: '登入嘗試次數過多，請稍後再試。' });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      res.status(400).json({ error: '請求格式錯誤。' });
      return;
    }

    const password = typeof body?.password === 'string' ? body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: '密碼不正確，請重新輸入。' });
      return;
    }

    setAdminSessionCookie(req, res);
    res.status(200).json({ ok: true });
    return;
  }

  if (req.method === 'DELETE') {
    clearAdminSessionCookie(req, res);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: '不支援的請求方法。' });
}
