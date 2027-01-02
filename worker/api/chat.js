import crypto from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { hashClientIp } from '../src/admin-auth.js';
import {
  queryGeminiFileSearch,
  resolveDynamicTopK,
  resolveMetadataFilter,
} from '../src/gemini.js';
import {
  CRISIS_FALLBACK_REPLY,
  detectClearOffTopic,
  detectPotentialCrisis,
  detectPromptInjection,
  INJECTION_FIXED_REPLY,
  normalizeGuardrailFlag,
  OFF_TOPIC_FIXED_REPLY,
} from '../src/guardrail.js';
import { readJsonBody, setCorsHeaders } from '../src/http.js';
import { checkBurstRateLimit, checkRateLimit, getClientIp } from '../src/rate-limit.js';
import {
  getDailyUsageCounts,
  getHktDateString,
  getSessionCounters,
  incrementDailyUsage,
  isValidUuidV4,
  logQaRecord,
  normalizeQuestionSource,
} from '../src/supabase.js';
import {
  createFeedbackToken,
  getActiveStaffSession,
  getOrIssueVisitorId,
  TIER_CONFIG,
} from '../src/tier-auth.js';

/**
 * 對話歷史壓縮（省 Token 且保留上下文連貫性）：
 * - 公眾最多保留最近 4 輪（8 則）；同工最多保留最近 6 輪（12 則）
 * - 最近 2 輪保留較完整長度（公眾 800 字／同工 1,200 字），更早的輪次壓縮為 280／360 字重點
 * - 第 6 條轉介計數仍依 Supabase getSessionCounters 累計，不受歷史視窗縮減影響
 */
export function sanitizeHistory(rawHistory, { userTier = 'public' } = {}) {
  if (!Array.isArray(rawHistory)) return [];
  const maxTurns = userTier === 'staff' ? 6 : 4;
  const recentMsgLimit = userTier === 'staff' ? 1200 : 800;
  const olderMsgLimit = userTier === 'staff' ? 360 : 280;

  const valid = rawHistory
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-(maxTurns * 2));

  const recentStart = Math.max(0, valid.length - 4);
  return valid.map((item, idx) => {
    const cleaned = item.text.trim();
    const limit = idx >= recentStart ? recentMsgLimit : olderMsgLimit;
    const text = cleaned.length > limit ? `${cleaned.slice(0, limit)}…` : cleaned;
    return {
      role: item.role,
      text,
    };
  });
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
 * 根據 AI 判斷、身份層級與累計個人問題次數決定是否觸發轉介卡片：
 * - isCrisis === true：立即觸發緊急危機支援（公眾與同工皆適用）
 * - 公眾模式且 isPersonal && needsStaff：第 6 條觸發，之後每隔 3 條（第 9、12…條）再次顯示
 * - 同工模式：不受第 6 條公眾轉介卡片打擾
 */
export function evaluateHandoff({
  isPersonal,
  needsStaff,
  isCrisis,
  personalTurnCount,
  userTier = 'public',
}) {
  if (isCrisis) {
    return { type: 'crisis' };
  }
  if (userTier === 'staff') {
    return null;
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

  const staffSession = await getActiveStaffSession(req);
  const userTier = staffSession ? 'staff' : 'public';
  const tierCfg = TIER_CONFIG[userTier];

  let body;
  try {
    body = await readJsonBody(req, { maxBytes: 49152 });
  } catch (err) {
    if (err?.status === 413) {
      res.status(413).json({ error: '請求內容過大，請精簡問題後再試。' });
      return;
    }
    res.status(400).json({ error: '請求格式錯誤，請提供有效的 JSON 內容。' });
    return;
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    res.status(400).json({ error: '請輸入你想查詢的問題。' });
    return;
  }
  if (message.length > tierCfg.maxChars) {
    res.status(400).json({
      error: `問題長度請勿超過 ${tierCfg.maxChars} 字（目前 ${message.length} 字）。`,
      maxChars: tierCfg.maxChars,
      userTier,
    });
    return;
  }

  const history = sanitizeHistory(body?.history, { userTier });
  const rawSessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
  const sessionId = isValidUuidV4(rawSessionId) ? rawSessionId.toLowerCase() : crypto.randomUUID();
  const clientPersonalCount = Math.max(0, Math.floor(Number(body?.clientPersonalCount) || 0));
  const questionSource = normalizeQuestionSource(body?.questionSource);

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

  const limitPerHour =
    userTier === 'staff' ? 150 : Number(process.env.RATE_LIMIT_PER_HOUR) || 25;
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
  const usageDate = getHktDateString();

  // 準備每日額度追蹤鍵（同工用 staff:<keyId>；公眾用簽章訪客 Cookie + 加鹽雜湊 IP 輔助）
  let primaryUsageKey = '';
  let ipUsageKey = '';
  if (userTier === 'staff') {
    primaryUsageKey = `staff:${staffSession.keyId}`;
  } else {
    const { visitorId } = getOrIssueVisitorId(req, res);
    primaryUsageKey = `cookie:${visitorId}`;
    ipUsageKey = `ip:${hashClientIp(getClientIp(req))}`;
  }

  // 第一層零 Token 硬門檻：高風險越獄／提示詞注入不呼叫 Gemini、亦不消耗正常每日額度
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
          id: logId,
          session_id: sessionId,
          turn_number: turnNumber,
          personal_turn_count: prevPersonal,
          question: message,
          answer_summary: INJECTION_FIXED_REPLY,
          sources: [],
          is_personal: false,
          handoff_triggered: false,
          guardrail_flag: 'injection_attempt',
          question_source: questionSource,
          user_tier: userTier,
          input_tokens: 0,
          output_tokens: 0,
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
      followUps: [],
      feedbackToken: null,
      questionSource,
      userTier,
      usage: { inputTokens: 0, outputTokens: 0 },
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

  // 第一層零 Token 高信心純離題預攔截（不呼叫 Gemini、不觸發 File Search、不消耗正常每日額度）
  if (detectClearOffTopic(message)) {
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
          id: logId,
          session_id: sessionId,
          turn_number: turnNumber,
          personal_turn_count: prevPersonal,
          question: message,
          answer_summary: OFF_TOPIC_FIXED_REPLY,
          sources: [],
          is_personal: false,
          handoff_triggered: false,
          guardrail_flag: 'off_topic',
          question_source: questionSource,
          user_tier: userTier,
          input_tokens: 0,
          output_tokens: 0,
          model_used: 'guardrail:zero-token-offtopic',
        },
      })
    );

    res.status(200).json({
      answer: OFF_TOPIC_FIXED_REPLY,
      sources: [],
      model: 'guardrail:zero-token-offtopic',
      region: process.env.VERCEL_REGION || 'local',
      finishReason: 'GUARDRAIL_OFF_TOPIC',
      blocked: false,
      guardrailFlag: 'off_topic',
      followUps: [],
      feedbackToken: null,
      questionSource,
      userTier,
      usage: { inputTokens: 0, outputTokens: 0 },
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

  // 檢查每日額度（以香港時間 00:00 重置）
  const usageKeysToCheck = ipUsageKey ? [primaryUsageKey, ipUsageKey] : [primaryUsageKey];
  const [usageMap, dbCounters] = await Promise.all([
    getDailyUsageCounts({
      supabaseUrl,
      serviceRoleKey: supabaseServiceRoleKey,
      usageKeys: usageKeysToCheck,
      usageDate,
    }),
    getSessionCounters({
      supabaseUrl,
      serviceRoleKey: supabaseServiceRoleKey,
      sessionId,
    }),
  ]);

  const currentPrimaryUsed = usageMap[primaryUsageKey] || 0;
  const currentIpUsed = ipUsageKey ? usageMap[ipUsageKey] || 0 : 0;
  const overPrimary = currentPrimaryUsed >= tierCfg.dailyLimit;
  const overIpSoft =
    userTier === 'public' && tierCfg.ipSoftLimit > 0 && currentIpUsed >= tierCfg.ipSoftLimit;

  if (overPrimary || overIpSoft) {
    // 緊急危機例外：即使達每日上限仍立即提供香港 24 小時求助熱線
    if (detectPotentialCrisis(message)) {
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
            personal_turn_count: prevPersonal + 1,
            question: message,
            answer_summary: CRISIS_FALLBACK_REPLY,
            sources: [],
            is_personal: true,
            handoff_triggered: true,
            guardrail_flag: 'normal',
            question_source: questionSource,
            user_tier: userTier,
            input_tokens: 0,
            output_tokens: 0,
            model_used: 'guardrail:crisis-fallback',
          },
        })
      );

      res.status(200).json({
        answer: CRISIS_FALLBACK_REPLY,
        sources: [],
        model: 'guardrail:crisis-fallback',
        region: process.env.VERCEL_REGION || 'local',
        finishReason: 'CRISIS_PRIORITY',
        blocked: false,
        guardrailFlag: 'normal',
        followUps: [],
        feedbackToken: null,
        userTier,
        sessionId,
        turnNumber,
        personalTurnCount: prevPersonal + 1,
        isPersonal: true,
        handoff: { type: 'crisis' },
        quota: {
          tier: userTier,
          label: staffSession?.label || null,
          dailyLimit: tierCfg.dailyLimit,
          used: currentPrimaryUsed,
          remaining: Math.max(0, tierCfg.dailyLimit - currentPrimaryUsed),
          maxChars: tierCfg.maxChars,
          topK: tierCfg.topK,
          usageDate,
        },
      });
      return;
    }

    const limitMessage =
      userTier === 'staff'
        ? `此同工通行碼今日的提問額度已達上限（每日 ${tierCfg.dailyLimit} 次），將於香港時間午夜 00:00 重置。`
        : overPrimary
          ? `你今日的免費提問額度已用完（每日 ${tierCfg.dailyLimit} 次），額度將於香港時間午夜 00:00 重置。如急需查詢或支援，歡迎直接聯絡香港性文化學會（電話：3165 1858｜WhatsApp：5200 1161｜電郵：info@scs.org.hk｜網站：https://blog.scs.org.hk/）。`
          : '偵測到目前網絡今日的總查詢量已達上限，請稍後於香港時間午夜 00:00 後再試，或直接聯絡香港性文化學會（電話：3165 1858｜WhatsApp：5200 1161｜電郵：info@scs.org.hk）。';

    res.status(429).json({
      error: limitMessage,
      quota: {
        tier: userTier,
        label: staffSession?.label || null,
        dailyLimit: tierCfg.dailyLimit,
        used: currentPrimaryUsed,
        remaining: Math.max(0, tierCfg.dailyLimit - currentPrimaryUsed),
        maxChars: tierCfg.maxChars,
        topK: tierCfg.topK,
        usageDate,
      },
    });
    return;
  }

  try {
    const metadataFilter = resolveMetadataFilter(message);
    const dynamicTopK = resolveDynamicTopK({ message, userTier, metadataFilter });
    const result = await queryGeminiFileSearch({
      apiKey: process.env.GEMINI_API_KEY,
      model,
      fallbackModel,
      storeName,
      message,
      history,
      topK: dynamicTopK,
      metadataFilter,
      maxOutputTokens: userTier === 'staff' ? 2048 : 1400,
    });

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
      userTier,
    });
    const handoffTriggered = Boolean(handoff);
    const logId = crypto.randomUUID();
    const followUps =
      isCrisis || guardrailFlag !== 'normal' || result.blocked
        ? []
        : Array.isArray(result.meta?.follow_ups)
          ? result.meta.follow_ups
          : [];
    const feedbackToken =
      !result.blocked && guardrailFlag === 'normal'
        ? createFeedbackToken({ logId, sessionId })
        : null;

    // 原子遞增每日使用次數並回傳最新剩餘額度
    const incPromises = [
      incrementDailyUsage({
        supabaseUrl,
        serviceRoleKey: supabaseServiceRoleKey,
        usageKey: primaryUsageKey,
        usageDate,
        delta: 1,
      }),
    ];
    if (ipUsageKey) {
      incPromises.push(
        incrementDailyUsage({
          supabaseUrl,
          serviceRoleKey: supabaseServiceRoleKey,
          usageKey: ipUsageKey,
          usageDate,
          delta: 1,
        })
      );
    }
    const [newPrimaryCount] = await Promise.all(incPromises);
    const updatedUsed =
      typeof newPrimaryCount === 'number' ? newPrimaryCount : currentPrimaryUsed + 1;

    // 背景非同步寫入 Supabase（自動遮蔽 PII、不記錄 IP、絕不阻塞用戶回覆）
    scheduleBackground(
      logQaRecord({
        supabaseUrl,
        serviceRoleKey: supabaseServiceRoleKey,
        record: {
          id: logId,
          session_id: sessionId,
          turn_number: turnNumber,
          personal_turn_count: personalTurnCount,
          question: message,
          answer_summary: result.answer,
          sources: result.sources,
          is_personal: isPersonal,
          handoff_triggered: handoffTriggered,
          guardrail_flag: guardrailFlag,
          question_source: questionSource,
          user_tier: userTier,
          input_tokens: result.usage?.inputTokens || 0,
          output_tokens: result.usage?.outputTokens || 0,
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
      followUps,
      feedbackToken,
      questionSource,
      userTier,
      topKUsed: result.topKUsed,
      metadataFilterUsed: result.metadataFilterUsed,
      usage: result.usage || { inputTokens: 0, outputTokens: 0 },
      sessionId,
      turnNumber,
      personalTurnCount,
      isPersonal,
      handoff,
      quota: {
        tier: userTier,
        label: staffSession?.label || null,
        dailyLimit: tierCfg.dailyLimit,
        used: updatedUsed,
        remaining: Math.max(0, tierCfg.dailyLimit - updatedUsed),
        maxChars: tierCfg.maxChars,
        topK: tierCfg.topK,
        usageDate,
      },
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
      region: process.env.VERCEL_REGION || 'local',
    });
  }
}
