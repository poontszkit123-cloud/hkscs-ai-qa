import { hashClientIp, verifyAdminSameOrigin } from '../../src/admin-auth.js';
import { readJsonBody } from '../../src/http.js';
import { checkRateLimit, getClientIp } from '../../src/rate-limit.js';
import { getDailyUsageCounts, getHktDateString } from '../../src/supabase.js';
import {
  clearStaffSessionCookie,
  getActiveStaffSession,
  getOrIssueVisitorId,
  setStaffSessionCookie,
  TIER_CONFIG,
  verifyStaffAccessKey,
} from '../../src/tier-auth.js';

async function buildQuotaPayload({ req, res, staffSession }) {
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const usageDate = getHktDateString();

  if (staffSession) {
    const cfg = TIER_CONFIG.staff;
    const staffKey = `staff:${staffSession.keyId}`;
    const counts = await getDailyUsageCounts({
      supabaseUrl,
      serviceRoleKey,
      usageKeys: [staffKey],
      usageDate,
    });
    const used = counts[staffKey] || 0;
    return {
      tier: 'staff',
      label: staffSession.label,
      dailyLimit: cfg.dailyLimit,
      used,
      remaining: Math.max(0, cfg.dailyLimit - used),
      maxChars: cfg.maxChars,
      topK: cfg.topK,
      usageDate,
    };
  }

  const cfg = TIER_CONFIG.public;
  const { visitorId } = getOrIssueVisitorId(req, res);
  const cookieKey = `cookie:${visitorId}`;
  const ipHash = hashClientIp(getClientIp(req));
  const ipKey = `ip:${ipHash}`;
  const counts = await getDailyUsageCounts({
    supabaseUrl,
    serviceRoleKey,
    usageKeys: [cookieKey, ipKey],
    usageDate,
  });
  const used = counts[cookieKey] || 0;
  return {
    tier: 'public',
    label: null,
    dailyLimit: cfg.dailyLimit,
    used,
    remaining: Math.max(0, cfg.dailyLimit - used),
    maxChars: cfg.maxChars,
    topK: cfg.topK,
    usageDate,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const staffSession = await getActiveStaffSession(req);
    const quota = await buildQuotaPayload({ req, res, staffSession });
    res.status(200).json(quota);
    return;
  }

  if (req.method === 'POST') {
    if (!verifyAdminSameOrigin(req)) {
      res.status(403).json({ error: '不允許跨來源驗證請求。' });
      return;
    }

    const rate = await checkRateLimit(req, 15);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({ error: '嘗試次數過多，請稍後再試。' });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req, { maxBytes: 2048 });
    } catch (err) {
      if (err?.status === 413) {
        res.status(413).json({ error: '請求內容過大。' });
        return;
      }
      res.status(400).json({ error: '請求格式錯誤。' });
      return;
    }

    const inputKey = typeof body?.key === 'string' ? body.key.trim() : '';
    const verified = verifyStaffAccessKey(inputKey);
    if (!verified.valid) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      res.status(401).json({ error: '同工專用 Key 不正確或已停用，請重新確認。' });
      return;
    }

    setStaffSessionCookie(req, res, { keyId: verified.keyId, label: verified.label });
    const quota = await buildQuotaPayload({
      req,
      res,
      staffSession: { tier: 'staff', keyId: verified.keyId, label: verified.label },
    });
    res.status(200).json({ ok: true, ...quota });
    return;
  }

  if (req.method === 'DELETE') {
    if (!verifyAdminSameOrigin(req)) {
      res.status(403).json({ error: '不允許跨來源登出請求。' });
      return;
    }
    clearStaffSessionCookie(req, res);
    const quota = await buildQuotaPayload({ req, res, staffSession: null });
    res.status(200).json({ ok: true, ...quota });
    return;
  }

  res.status(405).json({ error: '不支援的請求方法。' });
}
