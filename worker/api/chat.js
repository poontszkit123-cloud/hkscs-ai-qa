import crypto from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { queryGeminiFileSearch } from '../src/gemini.js';
import {
  detectPromptInjection,
  INJECTION_FIXED_REPLY,
  normalizeGuardrailFlag,
} from '../src/guardrail.js';
import { readJsonBody, setCorsHeaders } from '../src/http.js';
import { checkBurstRateLimit, checkRateLimit } from '../src/rate-limit.js';
import { getSessionCounters, isValidSessionId, logQaRecord } from '../src/supabase.js';

const MAX_QUESTION_LENGTH = 600;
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

function scheduleBackground(promise) {
  try {
    if (typeof waitUntil === 'function') {
      waitUntil(promise);
      return;
    }
  } catch {
    // 非 Vercel runtime 時直接退回不阻塞背景執行
  }
  promise.catch((err) => {
    console.warn('[background] task failed:', err?.message || err);
  });
}

/**
 * 根據 AI 判斷與累計個人問題次數決定是否觸發轉介卡片：
 * - isCrisis === true：立即觸發緊急危機支援（不等第 6 條）
 * - isPersonal && needsStaff：第 6 條觸發，之後每隔 3 條（第 9、12…條）再次顯示
 */
export function evaluateHandoff({ isPersonal, needsStaff, isCrisis, personalTurnCount }) {
  if (isCrisis) {
    return { type: 'crisis' };
  }
  if (isPersonal && needsStaff && personalTurnCount >= 6 && (personalTurnCount - 6) % 3 === 0) {
    return { type: 'staff' };
  }
  return null;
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

  const history = sanitizeHistory(body?.history);
  const rawSessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
  const sessionId = isValidSessionId(rawSessionId) ? rawSessionId : crypto.randomUUID();
  const clientPersonalCount = Math.max(0, Math.floor(Number(body?.clientPersonalCount) || 0));

  const burstLimitPerMinute = Number(process.env.RATE_LIMIT_PER_MINUTE) || 10;
  const burstResult = await checkBurstRateLimit(req, {
    sessionId,
    limitPerMinute: burstLimitPerMinute,
  });
  if (!burstResult.allowed) {
    res.setHeader('Retry-After', String(burstResult.retryAfterSeconds));
    res.status(429).json({
      error: '提問頻率過高，請稍候片刻再試。',
      rateLimit: burstResult,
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

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';
  const storeName = process.env.FILE_SEARCH_STORE_NAME || '';
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  // 第一層零 Token 硬門檻：高風險越獄／提示詞注入不呼叫 Gemini，直接回傳固定語句並背景記錄
  if (detectPromptInjection(message)) {
    const dbCounters = await getSessionCounters({
      supabaseUrl,
      serviceRoleKey: supabaseServiceRoleKey,
      sessionId,
    });
    const prevTurn = dbCounters ? dbCounters.turnNumber : Math.floor(history.length / 2);
    const prevPersonal = dbCounters ? dbCounters.personalTurnCount : clientPersonalCount;
    const turnNumber = prevTurn + 1;

    scheduleBackground(
      logQaRecord({
        supabaseUrl,
        serviceRoleKey: supabaseServiceRoleKey,
        record: {
          session_id: sessionId,
          turn_number: turnNumber,
          personal_turn_count: prevPersonal,
          question: message,
          answer_summary: INJECTION_FIXED_REPLY,
          sources: [],
          is_personal: false,
          handoff_triggered: false,
          guardrail_flag: 'injection_attempt',
          model_used: 'guardrail:zero-token',
        },
      })
    );

    res.status(200).json({
      answer: INJECTION_FIXED_REPLY,
      sources: [],
      model: 'guardrail:zero-token',
      region: process.env.VERCEL_REGION || 'local',
      finishReason: 'GUARDRAIL_BLOCKED',
      blocked: true,
      guardrailFlag: 'injection_attempt',
      sessionId,
      turnNumber,
      personalTurnCount: prevPersonal,
      isPersonal: false,
      handoff: null,
      rateLimit: {
        remaining: rateResult.remaining,
        limit: rateResult.limit,
      },
    });
    return;
  }

  try {
    // 並行呼叫 Gemini 與讀取資料庫 session 計數，避免額外等待延遲
    const [result, dbCounters] = await Promise.all([
      queryGeminiFileSearch({
        apiKey: process.env.GEMINI_API_KEY,
        model,
        fallbackModel,
        storeName,
        message,
        history,
      }),
      getSessionCounters({
        supabaseUrl,
        serviceRoleKey: supabaseServiceRoleKey,
        sessionId,
      }),
    ]);

    const prevTurn = dbCounters ? dbCounters.turnNumber : Math.floor(history.length / 2);
    const prevPersonal = dbCounters ? dbCounters.personalTurnCount : clientPersonalCount;

    const isPersonal = Boolean(result.meta?.is_personal);
    const needsStaff = Boolean(result.meta?.needs_staff);
    const isCrisis = Boolean(result.meta?.is_crisis);
    const guardrailFlag = isCrisis ? 'normal' : normalizeGuardrailFlag(result.meta?.guardrail);

    const turnNumber = prevTurn + 1;
    const personalTurnCount = prevPersonal + (isPersonal ? 1 : 0);

    const handoff = evaluateHandoff({
      isPersonal,
      needsStaff,
      isCrisis,
      personalTurnCount,
    });
    const handoffTriggered = Boolean(handoff);

    // 背景非同步寫入 Supabase（自動遮蔽 PII、不記錄 IP、絕不阻塞用戶回覆）
    scheduleBackground(
      logQaRecord({
        supabaseUrl,
        serviceRoleKey: supabaseServiceRoleKey,
        record: {
          session_id: sessionId,
          turn_number: turnNumber,
          personal_turn_count: personalTurnCount,
          question: message,
          answer_summary: result.answer,
          sources: result.sources,
          is_personal: isPersonal,
          handoff_triggered: handoffTriggered,
          guardrail_flag: guardrailFlag,
          model_used: result.model,
        },
      })
    );

    res.status(200).json({
      answer: result.answer,
      sources: result.sources,
      model: result.model,
      region: process.env.VERCEL_REGION || 'local',
      finishReason: result.finishReason,
      blocked: result.blocked,
      guardrailFlag,
      sessionId,
      turnNumber,
      personalTurnCount,
      isPersonal,
      handoff,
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
