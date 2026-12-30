import { readJsonBody, setCorsHeaders } from '../src/http.js';
import { checkBurstRateLimit } from '../src/rate-limit.js';
import { updateQaFeedback } from '../src/supabase.js';
import { verifyFeedbackToken } from '../src/tier-auth.js';

export default async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: '僅支援 POST 請求。' });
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

  const rawFeedback = body?.feedback;
  const feedback =
    rawFeedback === 'up' || rawFeedback === 'down' || rawFeedback === null
      ? rawFeedback
      : undefined;
  if (feedback === undefined) {
    res.status(400).json({ error: '回饋參數無效。' });
    return;
  }

  const verified = verifyFeedbackToken(body?.token);
  if (!verified) {
    res.status(403).json({ error: '回饋驗證已失效，請重新發問後再試。' });
    return;
  }

  const burst = await checkBurstRateLimit(req, {
    sessionId: verified.sessionId,
    limitPerMinute: 30,
  });
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSeconds));
    res.status(429).json({ error: '操作過於頻繁，請稍後再試。' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  try {
    const result = await updateQaFeedback({
      supabaseUrl,
      serviceRoleKey,
      logId: verified.logId,
      sessionId: verified.sessionId,
      feedback,
    });
    res.status(200).json({
      ok: true,
      feedback: result.feedback,
      updated: result.updated,
    });
  } catch (err) {
    console.error('[/api/feedback] Error:', err);
    res.status(500).json({ error: '無法儲存回饋，請稍後再試。' });
  }
}
