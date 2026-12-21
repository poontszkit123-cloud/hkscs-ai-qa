import { queryGeminiFileSearch } from '../src/gemini.js';
import { readJsonBody, setCorsHeaders } from '../src/http.js';
import { checkRateLimit } from '../src/rate-limit.js';

const MAX_QUESTION_LENGTH = 500;
const MAX_HISTORY_TURNS = 6; // 最多保留最近 6 輪（12 則訊息）

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const valid = rawHistory
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, 1500),
    }));

  return valid.slice(-(MAX_HISTORY_TURNS * 2));
}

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
    body = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: '請求格式錯誤，請提供有效的 JSON 內容。' });
    return;
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    res.status(400).json({ error: '請輸入你想查詢的問題。' });
    return;
  }
  if (message.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({
      error: `問題長度請勿超過 ${MAX_QUESTION_LENGTH} 字（目前 ${message.length} 字）。`,
    });
    return;
  }

  const limitPerHour = Number(process.env.RATE_LIMIT_PER_HOUR) || 25;
  const rateResult = await checkRateLimit(req, limitPerHour);
  if (!rateResult.allowed) {
    res.setHeader('Retry-After', String(rateResult.retryAfterSeconds));
    res.status(429).json({
      error: `你在本小時的提問次數已達上限（每小時最多 ${rateResult.limit} 次），請稍後再試，或直接瀏覽香港性文化學會網站 https://blog.scs.org.hk/。`,
      rateLimit: rateResult,
    });
    return;
  }

  const history = sanitizeHistory(body?.history);
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';
  const storeName = process.env.FILE_SEARCH_STORE_NAME || '';

  try {
    const result = await queryGeminiFileSearch({
      apiKey: process.env.GEMINI_API_KEY,
      model,
      fallbackModel,
      storeName,
      message,
      history,
    });

    res.status(200).json({
      answer: result.answer,
      sources: result.sources,
      model: result.model,
      region: process.env.VERCEL_REGION || 'local',
      finishReason: result.finishReason,
      blocked: result.blocked,
      rateLimit: {
        remaining: rateResult.remaining,
        limit: rateResult.limit,
      },
    });
  } catch (err) {
    console.error('[/api/chat] Error:', err);
    const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    res.status(status).json({
      error: '系統查詢知識庫時遇到暫時性錯誤，請稍後再試。',
      detail: err?.message || String(err),
      region: process.env.VERCEL_REGION || 'local',
    });
  }
}
