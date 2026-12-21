import { queryGeminiFileSearch } from './gemini.js';
import { checkRateLimit } from './rate-limit.js';
import { renderEmbedScript, renderStandalonePage } from './ui.js';

const MAX_QUESTION_LENGTH = 500;
const MAX_HISTORY_TURNS = 6; // 最多保留最近 6 輪（12 則訊息）

function buildCorsHeaders(request, env) {
  const allowedConfig = (env.ALLOWED_ORIGINS || '*').trim();
  const origin = request.headers.get('Origin') || '';

  let allowOrigin = '*';
  if (allowedConfig !== '*') {
    const allowedList = allowedConfig
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (origin && allowedList.includes(origin)) {
      allowOrigin = origin;
    } else if (allowedList.length > 0) {
      allowOrigin = allowedList[0];
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // 1. 獨立問答網頁（GET /）
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const isEmbed = url.searchParams.get('embed') === '1';
      return new Response(renderStandalonePage({ isEmbed }), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    // 2. 一行式浮動氣泡嵌入腳本（GET /embed.js）
    if (request.method === 'GET' && url.pathname === '/embed.js') {
      return new Response(renderEmbedScript(url.origin), {
        status: 200,
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          ...corsHeaders,
        },
      });
    }

    // 3. 健康檢查端點（GET /api/health）
    if (request.method === 'GET' && url.pathname === '/api/health') {
      const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
      const hasApiKey = Boolean(env.GEMINI_API_KEY);
      const hasStore = Boolean(env.FILE_SEARCH_STORE_NAME);
      return jsonResponse(
        {
          ok: true,
          configured: hasApiKey && hasStore,
          model,
          storeConfigured: hasStore,
          rateLimitPerHour: Number(env.RATE_LIMIT_PER_HOUR) || 25,
          timestamp: new Date().toISOString(),
        },
        200,
        corsHeaders
      );
    }

    // 4. AI 問答端點（POST /api/chat）
    if (request.method === 'POST' && url.pathname === '/api/chat') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(
          { error: '請求格式錯誤，請提供有效的 JSON 內容。' },
          400,
          corsHeaders
        );
      }

      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      if (!message) {
        return jsonResponse({ error: '請輸入你想查詢的問題。' }, 400, corsHeaders);
      }
      if (message.length > MAX_QUESTION_LENGTH) {
        return jsonResponse(
          { error: `問題長度請勿超過 ${MAX_QUESTION_LENGTH} 字（目前 ${message.length} 字）。` },
          400,
          corsHeaders
        );
      }

      const limitPerHour = Number(env.RATE_LIMIT_PER_HOUR) || 25;
      const rateResult = await checkRateLimit(request, limitPerHour);
      if (!rateResult.allowed) {
        return jsonResponse(
          {
            error: `你在本小時的提問次數已達上限（每小時最多 ${rateResult.limit} 次），請稍後再試，或直接瀏覽香港性文化學會網站 https://blog.scs.org.hk/。`,
            rateLimit: rateResult,
          },
          429,
          {
            ...corsHeaders,
            'Retry-After': String(rateResult.retryAfterSeconds),
          }
        );
      }

      const history = sanitizeHistory(body?.history);
      const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
      const fallbackModel = env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';
      const storeName = env.FILE_SEARCH_STORE_NAME || '';

      try {
        const result = await queryGeminiFileSearch({
          apiKey: env.GEMINI_API_KEY,
          model,
          fallbackModel,
          storeName,
          message,
          history,
        });

        return jsonResponse(
          {
            answer: result.answer,
            sources: result.sources,
            model: result.model,
            finishReason: result.finishReason,
            blocked: result.blocked,
            rateLimit: {
              remaining: rateResult.remaining,
              limit: rateResult.limit,
            },
          },
          200,
          corsHeaders
        );
      } catch (err) {
        console.error('[/api/chat] Error:', err);
        const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
        return jsonResponse(
          {
            error: '系統查詢知識庫時遇到暫時性錯誤，請稍後再試。',
            detail: err?.message || String(err),
          },
          status,
          corsHeaders
        );
      }
    }

    return jsonResponse({ error: '找不到指定的路徑。' }, 404, corsHeaders);
  },
};
