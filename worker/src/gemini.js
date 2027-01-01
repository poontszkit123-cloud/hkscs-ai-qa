import { normalizeGuardrailFlag } from './guardrail.js';
import { SAFETY_SETTINGS, SYSTEM_INSTRUCTION } from './prompt.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function normalizeUrl(rawUrl) {
  if (!rawUrl) return '';
  const cleaned = String(rawUrl)
    .trim()
    .replace(/[)>,.;。，、！？]+$/g, '');
  if (!/^https?:\/\//i.test(cleaned)) return '';
  return cleaned;
}

function dedupeUrlKey(rawUrl) {
  let u = String(rawUrl || '').trim();
  try {
    u = decodeURI(u);
  } catch {
    // keep raw
  }
  return u.replace(/\/+$/, '').toLowerCase();
}

/**
 * 從單一 retrievedContext 區塊還原文章標題、原文連結與類型
 */
export function parseRetrievedContext(ctx) {
  const displayName = String(ctx?.title || '').trim();
  const text = String(ctx?.text || '');
  const uri = normalizeUrl(ctx?.uri);

  let title = '';
  let url = '';
  let docType = 'article';
  let date = '';

  // 1. 優先從 displayName 解析乾淨標題與備援網址（格式：post-<ID> | <標題> | <URL>）
  if (displayName) {
    const parts = displayName.split(' | ').map((s) => s.trim());
    const first = parts[0] || '';

    const postMatch = first.match(/^post-(\d+)$/i);
    const pageMatch = first.match(/^page-(\d+)$/i);

    if (postMatch) {
      docType = 'post';
      if (parts[1]) title = parts[1];
      if (parts[2] && /^https?:\/\//i.test(parts[2])) {
        url = normalizeUrl(parts[2]);
      } else {
        url = `https://blog.scs.org.hk/?p=${postMatch[1]}`;
      }
    } else if (pageMatch) {
      docType = 'page';
      if (parts[1]) title = parts[1];
      if (parts[2] && /^https?:\/\//i.test(parts[2])) {
        url = normalizeUrl(parts[2]);
      } else {
        url = `https://blog.scs.org.hk/?page_id=${pageMatch[1]}`;
      }
    } else if (first.toLowerCase() === 'custom') {
      docType = 'custom';
      if (parts[1]) title = parts[1];
    } else {
      title = displayName;
    }
  }

  // 2. 若內文標頭包含原文網址，以該標準網址優先（避免截斷或改用短網址）
  const urlFromText = text.match(/原文網址[：:]\s*(https?:\/\/[^\s\n]+)/i);
  if (urlFromText?.[1]) {
    url = normalizeUrl(urlFromText[1]);
  }

  // 3. 嘗試從內文標頭或 WordPress 網址路徑擷取發佈日期（YYYY-MM-DD 或 YYYY-MM）
  const dateFromText = text.match(/發佈日期[：:]\s*(\d{4}-\d{2}(?:-\d{2})?)/);
  if (dateFromText?.[1]) {
    date = dateFromText[1];
  }

  // 4. 若 displayName 未提供標題，才從內文 Markdown 標頭擷取（注意 File Search 可能將換行壓平成空白）
  if (!title) {
    const headingFromText = text.match(/^#\s+(.+?)(?=\s+-\s*類型[：:]|\r?\n|$)/);
    if (headingFromText?.[1]) {
      title = headingFromText[1].trim().slice(0, 100);
    }
  }

  if (!url && uri) {
    url = uri;
  }

  if (!date && url) {
    const urlDateMatch = url.match(/\/((?:19|20)\d{2})\/(\d{2})(?:\/(\d{2}))?\//);
    if (urlDateMatch) {
      date = `${urlDateMatch[1]}-${urlDateMatch[2]}${urlDateMatch[3] ? `-${urlDateMatch[3]}` : ''}`;
    }
  }

  if (!title && url) {
    title = url;
  }

  if (!title) return null;

  return {
    title,
    url: url || null,
    type: docType,
    date: date || null,
  };
}

/**
 * 解析 Gemini 回應中的 groundingChunks，去重並合併缺漏欄位後回傳參考出處清單
 */
export function extractSources(candidate) {
  const chunks = candidate?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return [];
  }

  const seen = new Map();

  for (const chunk of chunks) {
    const ctx = chunk?.retrievedContext;
    if (!ctx) continue;

    const parsed = parseRetrievedContext(ctx);
    if (!parsed) continue;

    const dedupeKey = parsed.url
      ? dedupeUrlKey(parsed.url)
      : `title:${parsed.title.toLowerCase()}`;

    if (!seen.has(dedupeKey)) {
      seen.set(dedupeKey, parsed);
    } else {
      const existing = seen.get(dedupeKey);
      if (parsed.url && !existing.url) {
        existing.url = parsed.url;
      }
      if (parsed.date && !existing.date) {
        existing.date = parsed.date;
      }
      if (existing.type === 'article' && parsed.type && parsed.type !== 'article') {
        existing.type = parsed.type;
      }
    }
  }

  return Array.from(seen.values());
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGenerateContentWithRetry({ apiKey, model, payload, maxRetries = 2 }) {
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    if (attempt > 0) {
      await sleep(1200 * attempt);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      return { data, usedModel: model };
    }

    const apiMessage = data?.error?.message || `HTTP ${response.status}`;
    const err = new Error(`Gemini API 呼叫失敗：${apiMessage}`);
    err.status = response.status;
    err.details = data?.error || data;
    lastError = err;

    // 僅針對暫時性高負載或限流重試
    if (![429, 500, 502, 503, 504].includes(response.status)) {
      throw err;
    }
  }

  throw lastError;
}

const DEFAULT_META = {
  is_personal: false,
  needs_staff: false,
  is_crisis: false,
  guardrail: 'normal',
  follow_ups: [],
};

/**
 * 清理模型回傳的延伸追問建議（最多 2 條、去重、移除清單前綴與不合理長度）
 */
export function sanitizeFollowUps(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const result = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const cleaned = item
      .trim()
      .replace(/^(?:\d+[.)、]|[-*•])\s*/, '')
      .replace(/^["'「『]|["'」』]$/g, '')
      .trim();
    if (cleaned.length < 4 || cleaned.length > 40) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= 2) break;
  }
  return result;
}

/**
 * 將用戶輸入隔離於 <user_query>...</user_query> 標籤內，防止標籤跳脫
 */
export function wrapUserQuery(rawText) {
  const safe = String(rawText || '')
    .replace(/<\/?\s*user_query\s*>/gi, '')
    .trim();
  return `<user_query>\n${safe}\n</user_query>`;
}

/**
 * 解析並徹底移除模型回覆結尾的 <!--HKSCS_META:{...}--> 隱藏標記（絕不顯示給用戶）
 */
export function parseAndStripMeta(rawText) {
  const text = String(rawText || '');
  let meta = { ...DEFAULT_META, follow_ups: [] };

  const metaRegex = /<!--\s*HKSCS_META\s*:\s*(\{[\s\S]*?\})\s*-->/gi;
  let match;
  while ((match = metaRegex.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(match[1]);
      const isCrisis = Boolean(parsed?.is_crisis);
      const guardrail = normalizeGuardrailFlag(parsed?.guardrail);
      meta = {
        is_personal: Boolean(parsed?.is_personal),
        needs_staff: Boolean(parsed?.needs_staff),
        is_crisis: isCrisis,
        guardrail,
        follow_ups: isCrisis || guardrail !== 'normal' ? [] : sanitizeFollowUps(parsed?.follow_ups),
      };
    } catch {
      // 忽略格式異常的 JSON，維持預設值
    }
  }

  // 移除完整標記、外層可能誤加的程式碼反引號，以及截斷未閉合的尾部標記
  const cleanText = text
    .replace(/`{0,3}\s*<!--\s*HKSCS_META\s*:\s*\{[\s\S]*?\}\s*-->\s*`{0,3}/gi, '')
    .replace(/<!--\s*HKSCS_META[\s\S]*$/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { cleanText, meta };
}

/**
 * 按問題性質動態決定 File Search metadataFilter：
 * - 當問題明確查詢學會聯絡、奉獻、邀約講座／聚會、關於我們等機構資訊時，限定 doc_type="page"
 * - 不將「年報／出版刊物／性文化通訊」限定為靜態頁，確保能直接檢索已入庫的對應 PDF 內文
 * - 同時避開研究調查、性教育或個人困擾查詢，以免誤過濾一般文章
 */
export function resolveMetadataFilter(message) {
  const text = String(message || '').trim();
  if (!text) return '';

  const isStaticPageIntent =
    /(?:聯絡|聯繫|地址|辦公時間|電話|WhatsApp|電郵|email|奉獻|捐款|捐助|銀行戶口|轉數快|FPS|支持你們|支持學會|支持香港性文化學會|邀約|邀請.{0,10}(?:講座|聚會|主領|分享|演講)|關於我們|學會簡介|成立年份|主席的話)/i.test(
      text
    );
  const hasArticleOrSupportIntent =
    /(?:調查|研究|報告|文章|AI\s*情人|色情|成癮|戒斷|跨性別|墮胎|同性|逆向歧視|掙扎|困擾|壓力|情緒|輕生|自殺|輔導|親子|拍拖|婚姻問題|點算)/i.test(
      text
    );

  if (isStaticPageIntent && !hasArticleOrSupportIntent) {
    return 'doc_type="page"';
  }
  return '';
}

/**
 * 依身份層級與問題複雜度動態決定 topK，減少不必要檢索噪音與 Input Token：
 * - 同工模式固定 7（深度檢索）
 * - 機構靜態頁（doc_type="page"）或簡短單一查詢用 3
 * - 一般／複合／個人輔導公眾查詢維持 4
 */
export function resolveDynamicTopK({ message = '', userTier = 'public', metadataFilter = '' } = {}) {
  if (userTier === 'staff') {
    return 7;
  }
  if (metadataFilter) {
    return 3;
  }
  const trimmed = String(message || '').trim();
  const isComplex = /(?:比較|分析|詳情|詳細|全部|整理|點算|建議|原因|如何|點樣|怎樣)/.test(trimmed);
  if (trimmed.length > 0 && trimmed.length <= 25 && !isComplex) {
    return 3;
  }
  return 4;
}

/**
 * 透過 fetch() 呼叫 Gemini REST API + File Search Tool
 */
export async function queryGeminiFileSearch({
  apiKey,
  model,
  fallbackModel = '',
  storeName,
  message,
  history = [],
  topK = 4,
  metadataFilter = '',
  maxOutputTokens = 1400,
}) {
  if (!apiKey) {
    throw new Error('伺服器尚未設定 GEMINI_API_KEY。');
  }
  if (!storeName) {
    throw new Error('伺服器尚未設定 FILE_SEARCH_STORE_NAME，請先完成知識庫同步並更新設定。');
  }

  const contents = [];

  for (const turn of history) {
    if (!turn || typeof turn.text !== 'string') continue;
    const role = turn.role === 'model' ? 'model' : 'user';
    const text = turn.text.trim();
    if (!text) continue;
    const clipped = text.slice(0, 2000);
    contents.push({
      role,
      parts: [{ text: role === 'user' ? wrapUserQuery(clipped) : clipped }],
    });
  }

  contents.push({
    role: 'user',
    parts: [{ text: wrapUserQuery(message) }],
  });

  const resolvedTopK = Math.max(1, Math.min(20, Math.floor(Number(topK) || 4)));
  const fileSearchConfig = {
    fileSearchStoreNames: [storeName],
    topK: resolvedTopK,
  };
  if (metadataFilter && typeof metadataFilter === 'string') {
    fileSearchConfig.metadataFilter = metadataFilter;
  }

  const payload = {
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    contents,
    tools: [
      {
        fileSearch: fileSearchConfig,
      },
    ],
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: Math.max(256, Math.min(4096, Math.floor(Number(maxOutputTokens) || 1400))),
    },
  };

  let data;
  let usedModel = model;
  try {
    ({ data, usedModel } = await callGenerateContentWithRetry({
      apiKey,
      model,
      payload,
      maxRetries: 2,
    }));
  } catch (primaryErr) {
    const canFallback =
      fallbackModel &&
      fallbackModel !== model &&
      [429, 500, 502, 503, 504].includes(Number(primaryErr?.status));

    if (!canFallback) {
      throw primaryErr;
    }

    ({ data, usedModel } = await callGenerateContentWithRetry({
      apiKey,
      model: fallbackModel,
      payload,
      maxRetries: 1,
    }));
  }

  const usage = {
    inputTokens: Math.max(0, Number(data?.usageMetadata?.promptTokenCount) || 0),
    outputTokens: Math.max(0, Number(data?.usageMetadata?.candidatesTokenCount) || 0),
  };

  const blockReason = data?.promptFeedback?.blockReason;
  if (blockReason) {
    return {
      answer:
        '很抱歉，你的提問觸發了模型的安全限制，系統未能處理此問題。如你正在查詢香港性文化學會的性教育或學術資料，請嘗試以較客觀、中性或學術的字眼重新發問，或直接聯絡學會（info@scs.org.hk／WhatsApp 5200 1161）。',
      sources: [],
      meta: { ...DEFAULT_META },
      model: usedModel,
      finishReason: `BLOCKED:${blockReason}`,
      blocked: true,
      topKUsed: resolvedTopK,
      metadataFilterUsed: metadataFilter || null,
      usage,
    };
  }

  const candidate = data?.candidates?.[0];
  const finishReason = candidate?.finishReason || 'UNKNOWN';
  const parts = candidate?.content?.parts || [];
  const rawAnswerText = parts
    .filter((p) => typeof p?.text === 'string' && !p.thought)
    .map((p) => p.text)
    .join('')
    .trim();

  const { cleanText: answerText, meta } = parseAndStripMeta(rawAnswerText);

  if (!answerText) {
    if (finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
      return {
        answer:
          '很抱歉，此回覆未能通過安全過濾。請嘗試改用較客觀或學術的字眼提問，或直接瀏覽香港性文化學會網站（https://blog.scs.org.hk/）及聯絡同工（info@scs.org.hk／WhatsApp 5200 1161）。',
        sources: [],
        meta: { ...DEFAULT_META },
        model: usedModel,
        finishReason,
        blocked: true,
        topKUsed: resolvedTopK,
        metadataFilterUsed: metadataFilter || null,
        usage,
      };
    }

    return {
      answer:
        '學會資料庫暫未收錄這方面的直接文章，或系統暫時未能整理回覆。建議你直接聯絡香港性文化學會（電郵：info@scs.org.hk／WhatsApp：5200 1161）查詢。',
      sources: [],
      meta: { ...DEFAULT_META },
      model: usedModel,
      finishReason,
      blocked: false,
      topKUsed: resolvedTopK,
      metadataFilterUsed: metadataFilter || null,
      usage,
    };
  }

  const sources = extractSources(candidate);

  return {
    answer: answerText,
    sources,
    meta,
    model: usedModel,
    finishReason,
    blocked: false,
    topKUsed: resolvedTopK,
    metadataFilterUsed: metadataFilter || null,
    usage,
  };
}
