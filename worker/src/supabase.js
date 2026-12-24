const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const HK_PHONE_REGEX = /(?:\+?852[\s-]?)?(?<!\d)[2-9]\d{3}[\s-]?\d{4}(?!\d)/g;

/**
 * 匿名遮蔽個人識別資訊（PII）：將 Email 與香港 8 位電話號碼替換為 [已隱藏]
 */
export function maskPII(text) {
  if (typeof text !== 'string' || !text) return '';
  return text.replace(EMAIL_REGEX, '[已隱藏]').replace(HK_PHONE_REGEX, '[已隱藏]');
}

/**
 * 依金鑰格式組合 Supabase PostgREST 驗證標頭：
 * - 新版 sb_secret_... 非 JWT，僅放 apikey（避免 Authorization: Bearer 回傳 401）
 * - 傳統 service_role JWT 同時帶上 apikey 與 Authorization: Bearer
 */
export function buildSupabaseHeaders(serviceRoleKey, extra = {}) {
  const key = String(serviceRoleKey || '').trim();
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    ...extra,
  };
  if (key && !key.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

function getBaseUrl(supabaseUrl) {
  return String(supabaseUrl || '').trim().replace(/\/+$/, '');
}

/**
 * 驗證 session_id 格式（僅允許英數、底線與連字號，長度 8–100）
 */
export function isValidSessionId(sessionId) {
  return typeof sessionId === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(sessionId.trim());
}

/**
 * 讀取同一 session_id 在 qa_logs 中最新的 turn_number 與 personal_turn_count。
 * 任何缺漏設定、逾時或異常皆靜默回傳 null，絕不阻塞主流程。
 */
export async function getSessionCounters({ supabaseUrl, serviceRoleKey, sessionId }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !isValidSessionId(sessionId)) {
    return null;
  }

  try {
    const url =
      `${base}/rest/v1/qa_logs` +
      `?session_id=eq.${encodeURIComponent(sessionId.trim())}` +
      `&select=turn_number,personal_turn_count` +
      `&order=turn_number.desc&limit=1`;

    const res = await fetch(url, {
      method: 'GET',
      headers: buildSupabaseHeaders(key),
      signal: AbortSignal.timeout(2500),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn('[supabase] getSessionCounters HTTP', res.status, errText.slice(0, 200));
      return null;
    }

    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return { turnNumber: 0, personalTurnCount: 0 };
    }

    return {
      turnNumber: Math.max(0, Number(rows[0].turn_number) || 0),
      personalTurnCount: Math.max(0, Number(rows[0].personal_turn_count) || 0),
    };
  } catch (err) {
    console.warn('[supabase] getSessionCounters failed:', err?.message || err);
    return null;
  }
}

/**
 * 背景寫入一筆匿名問答紀錄至 qa_logs（強制遮蔽 PII、不記錄 IP）。
 * 任何異常皆在內部捕捉，絕不拋出影響主流程。
 */
export async function logQaRecord({ supabaseUrl, serviceRoleKey, record }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !record) {
    return false;
  }

  try {
    const payload = {
      session_id: String(record.session_id || ''),
      turn_number: Math.max(1, Number(record.turn_number) || 1),
      personal_turn_count: Math.max(0, Number(record.personal_turn_count) || 0),
      question: maskPII(String(record.question || '')).slice(0, 1000),
      answer_summary: maskPII(String(record.answer_summary || '')).slice(0, 500),
      sources: Array.isArray(record.sources) ? record.sources : [],
      is_personal: Boolean(record.is_personal),
      handoff_triggered: Boolean(record.handoff_triggered),
      model_used: record.model_used ? String(record.model_used) : null,
    };

    const res = await fetch(`${base}/rest/v1/qa_logs`, {
      method: 'POST',
      headers: buildSupabaseHeaders(key, { Prefer: 'return=minimal' }),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn('[supabase] logQaRecord HTTP', res.status, errText.slice(0, 200));
      return false;
    }

    return true;
  } catch (err) {
    console.warn('[supabase] logQaRecord failed:', err?.message || err);
    return false;
  }
}
