import { normalizeGuardrailFlag } from './guardrail.js';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const HKID_REGEX = /(?<![A-Za-z0-9])[A-Z]{1,2}\d{6}(?:\([0-9Aa]\)|[0-9A])(?![A-Za-z0-9])/g;
const CN_MOBILE_REGEX = /(?:\+?86[\s-]?)?(?<!\d)1[3-9]\d{9}(?!\d)/g;
const INTL_PHONE_REGEX = /\+\d{1,3}[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}(?!\d)/g;
const HK_PHONE_REGEX = /(?:\+?852[\s-]?)?(?<!\d)[2-9]\d{3}[\s-]?\d{4}(?!\d)/g;

/**
 * 標準化提問來源標記（僅允許 manual / starter / followup）
 */
export function normalizeQuestionSource(value) {
  if (value === 'starter' || value === 'followup') {
    return value;
  }
  return 'manual';
}

/**
 * 匿名遮蔽個人識別資訊（PII）：Email、香港身份證、香港電話、內地手機與國際電話皆替換為 [已隱藏]
 */
export function maskPII(text) {
  if (typeof text !== 'string' || !text) return '';
  return text
    .replace(EMAIL_REGEX, '[已隱藏]')
    .replace(HKID_REGEX, '[已隱藏]')
    .replace(CN_MOBILE_REGEX, '[已隱藏]')
    .replace(INTL_PHONE_REGEX, '[已隱藏]')
    .replace(HK_PHONE_REGEX, '[已隱藏]');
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
 * 嚴格驗證 RFC 4122 UUID v4（用於新對話 sessionId，防止任意短字串碰撞或污染對話串）
 */
export function isValidUuidV4(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim())
  );
}

/**
 * 驗證 session_id 格式（相容既有後台歷史紀錄查詢：英數、底線與連字號，長度 8–100）
 */
export function isValidSessionId(sessionId) {
  return typeof sessionId === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(sessionId.trim());
}

/**
 * 取得香港時間（Asia/Hong_Kong）日期字串 YYYY-MM-DD
 */
export function getHktDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * 查詢指定多個 usage_key 在今日（HKT）的已使用次數 Map
 */
export async function getDailyUsageCounts({
  supabaseUrl,
  serviceRoleKey,
  usageKeys = [],
  usageDate = getHktDateString(),
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  const result = {};
  for (const uk of usageKeys) {
    result[uk] = 0;
  }
  if (!base || !key || usageKeys.length === 0) {
    return result;
  }

  try {
    const inList = usageKeys.map((k) => `"${String(k).replace(/"/g, '')}"`).join(',');
    const url =
      `${base}/rest/v1/daily_usage` +
      `?usage_date=eq.${encodeURIComponent(usageDate)}` +
      `&usage_key=in.(${encodeURIComponent(inList)})` +
      `&select=usage_key,request_count`;
    const res = await fetch(url, {
      method: 'GET',
      headers: buildSupabaseHeaders(key),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn('[supabase] getDailyUsageCounts HTTP', res.status, errText.slice(0, 200));
      return result;
    }
    const rows = await res.json();
    if (Array.isArray(rows)) {
      for (const r of rows) {
        result[r.usage_key] = Math.max(0, Number(r.request_count) || 0);
      }
    }
    return result;
  } catch (err) {
    console.warn('[supabase] getDailyUsageCounts failed:', err?.message || err);
    return result;
  }
}

/**
 * 原子遞增每日使用次數（透過 Supabase RPC increment_daily_usage）
 */
export async function incrementDailyUsage({
  supabaseUrl,
  serviceRoleKey,
  usageKey,
  usageDate = getHktDateString(),
  delta = 1,
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !usageKey) return null;

  try {
    const res = await fetch(`${base}/rest/v1/rpc/increment_daily_usage`, {
      method: 'POST',
      headers: buildSupabaseHeaders(key),
      body: JSON.stringify({
        p_usage_key: String(usageKey),
        p_usage_date: usageDate,
        p_delta: Math.max(0, Math.floor(Number(delta) || 1)),
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.warn('[supabase] incrementDailyUsage HTTP', res.status, errText.slice(0, 200));
      return null;
    }
    const count = await res.json();
    return typeof count === 'number' ? count : null;
  } catch (err) {
    console.warn('[supabase] incrementDailyUsage failed:', err?.message || err);
    return null;
  }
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
      ...(isValidUuidV4(record.id) ? { id: record.id.trim().toLowerCase() } : {}),
      session_id: String(record.session_id || ''),
      turn_number: Math.max(1, Number(record.turn_number) || 1),
      personal_turn_count: Math.max(0, Number(record.personal_turn_count) || 0),
      question: maskPII(String(record.question || '')).slice(0, 1000),
      answer_summary: maskPII(String(record.answer_summary || '')).slice(0, 500),
      sources: Array.isArray(record.sources) ? record.sources : [],
      is_personal: Boolean(record.is_personal),
      handoff_triggered: Boolean(record.handoff_triggered),
      guardrail_flag: normalizeGuardrailFlag(record.guardrail_flag),
      question_source: normalizeQuestionSource(record.question_source),
      user_tier: record.user_tier === 'staff' ? 'staff' : 'public',
      input_tokens: Math.max(0, Math.floor(Number(record.input_tokens) || 0)),
      output_tokens: Math.max(0, Math.floor(Number(record.output_tokens) || 0)),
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

/**
 * 更新指定匿名問答紀錄的用戶回饋（'up' | 'down' | null）。
 * 若剛觸發回覆時背景 INSERT 仍在寫入（返回空陣列），會短暫延遲 450ms 重試一次。
 */
export async function updateQaFeedback({
  supabaseUrl,
  serviceRoleKey,
  logId,
  sessionId,
  feedback,
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }
  if (feedback !== null && feedback !== 'up' && feedback !== 'down') {
    throw new Error('回饋格式不正確。');
  }
  if (!isValidUuidV4(logId) || !isValidSessionId(sessionId)) {
    throw new Error('回饋目標識別碼無效。');
  }

  const url =
    `${base}/rest/v1/qa_logs` +
    `?id=eq.${encodeURIComponent(logId.trim().toLowerCase())}` +
    `&session_id=eq.${encodeURIComponent(sessionId.trim())}`;

  const runPatch = async () => {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: buildSupabaseHeaders(key, { Prefer: 'return=representation' }),
      body: JSON.stringify({ feedback }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase feedback HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }
    const rows = await res.json();
    return Array.isArray(rows) ? rows : [];
  };

  let rows = await runPatch();
  if (rows.length === 0) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    rows = await runPatch();
  }

  return { updated: rows.length > 0, feedback };
}

function parseContentRangeCount(contentRange) {
  const m = String(contentRange || '').match(/\/(\d+)$/);
  return m ? Number(m[1]) : 0;
}

const QA_FILTER_EXPRESSIONS = {
  personal: 'is_personal.eq.true',
  handoff: 'handoff_triggered.eq.true',
  guardrail: 'guardrail_flag.in.(off_topic,injection_attempt)',
  public: 'user_tier.eq.public',
  staff: 'user_tier.eq.staff',
  feedback_down: 'feedback.eq.down',
  feedback_up: 'feedback.eq.up',
  source_followup: 'question_source.eq.followup',
  source_starter: 'question_source.eq.starter',
};

const QA_EXCLUSIVE_DIMENSIONS = [
  ['public', 'staff'],
  ['feedback_up', 'feedback_down'],
  ['source_followup', 'source_starter'],
];

const QA_SINGLE_FILTER_PARAMS = {
  personal: ['is_personal', 'eq.true'],
  handoff: ['handoff_triggered', 'eq.true'],
  guardrail: ['guardrail_flag', 'in.(off_topic,injection_attempt)'],
  public: ['user_tier', 'eq.public'],
  staff: ['user_tier', 'eq.staff'],
  feedback_down: ['feedback', 'eq.down'],
  feedback_up: ['feedback', 'eq.up'],
  source_followup: ['question_source', 'eq.followup'],
  source_starter: ['question_source', 'eq.starter'],
};

/**
 * 將前端傳入的多選篩選項目正規化為白名單去重陣列（向後相容單選 filter）
 */
export function normalizeFilterList(filters, legacyFilter = 'all') {
  let rawList = [];
  if (Array.isArray(filters)) {
    rawList = filters;
  } else if (typeof filters === 'string' && filters.trim()) {
    rawList = filters.split(',');
  }

  const seen = new Set();
  const normalized = [];
  for (const item of rawList) {
    const key = String(item || '').trim().toLowerCase();
    if (!key || key === 'all' || seen.has(key)) continue;
    if (!Object.prototype.hasOwnProperty.call(QA_FILTER_EXPRESSIONS, key)) continue;
    seen.add(key);
    normalized.push(key);
  }

  if (normalized.length > 0) return normalized;

  const fallback = String(legacyFilter || '').trim().toLowerCase();
  if (fallback && fallback !== 'all' && Object.prototype.hasOwnProperty.call(QA_FILTER_EXPRESSIONS, fallback)) {
    return [fallback];
  }
  return [];
}

/**
 * 將月份字串（YYYY-MM）換算為精確起訖日期（自動處理 2 月平閏年與大小月）
 */
export function resolveMonthDateRange(monthStr) {
  const m = String(monthStr || '').trim().match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    from: `${m[1]}-${m[2]}-01`,
    to: `${m[1]}-${m[2]}-${String(lastDay).padStart(2, '0')}`,
  };
}

/**
 * 依據關鍵字、香港日期範圍（或月份）與單／多選篩選條件組合 PostgREST 查詢參數
 */
export function buildQaLogFilterParams({
  q = '',
  from = '',
  to = '',
  month = '',
  filter = 'all',
  filters = [],
  match = 'and',
} = {}) {
  const params = new URLSearchParams();

  const keyword = String(q || '')
    .trim()
    .replace(/[*%,()_\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  if (keyword) {
    params.set('question', `ilike.*${keyword}*`);
  }

  const monthRange = resolveMonthDateRange(month);
  const fromDate = monthRange ? monthRange.from : String(from || '').trim();
  const toDate = monthRange ? monthRange.to : String(to || '').trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    const startUtc = new Date(`${fromDate}T00:00:00+08:00`);
    if (!Number.isNaN(startUtc.getTime())) {
      params.append('created_at', `gte.${startUtc.toISOString()}`);
    }
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
    const endUtc = new Date(`${toDate}T23:59:59.999+08:00`);
    if (!Number.isNaN(endUtc.getTime())) {
      params.append('created_at', `lte.${endUtc.toISOString()}`);
    }
  }

  const activeFilters = normalizeFilterList(filters, filter);
  const matchMode = String(match || 'and').trim().toLowerCase() === 'or' ? 'or' : 'and';

  if (activeFilters.length === 1) {
    const [col, expr] = QA_SINGLE_FILTER_PARAMS[activeFilters[0]];
    params.set(col, expr);
  } else if (activeFilters.length > 1) {
    if (matchMode === 'or') {
      params.set('or', `(${activeFilters.map((k) => QA_FILTER_EXPRESSIONS[k]).join(',')})`);
    } else {
      const remaining = new Set(activeFilters);
      const clauses = [];

      for (const group of QA_EXCLUSIVE_DIMENSIONS) {
        const picked = group.filter((k) => remaining.has(k));
        if (picked.length === 0) continue;
        for (const k of picked) remaining.delete(k);
        if (picked.length === 1) {
          clauses.push(QA_FILTER_EXPRESSIONS[picked[0]]);
        } else {
          clauses.push(`or(${picked.map((k) => QA_FILTER_EXPRESSIONS[k]).join(',')})`);
        }
      }

      for (const k of remaining) {
        clauses.push(QA_FILTER_EXPRESSIONS[k]);
      }

      if (clauses.length === 1) {
        const picked = activeFilters.map((k) => QA_FILTER_EXPRESSIONS[k]);
        params.set('or', `(${picked.join(',')})`);
      } else if (clauses.length > 1) {
        params.set('and', `(${clauses.join(',')})`);
      }
    }
  }

  return params;
}

async function fetchExactCount({ base, key, extraParams = '' }) {
  const query = extraParams ? `?select=id&limit=0&${extraParams}` : '?select=id&limit=0';
  const res = await fetch(`${base}/rest/v1/qa_logs${query}`, {
    method: 'GET',
    headers: buildSupabaseHeaders(key, { Prefer: 'count=exact' }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase count HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  return parseContentRangeCount(res.headers.get('content-range'));
}

/**
 * 極輕量查詢 qa_logs 總筆數（供 Vercel Cron 保活與統計使用）
 */
export async function countQaLogs({ supabaseUrl, serviceRoleKey }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }
  return fetchExactCount({ base, key });
}

/**
 * 並行取得後台頂部 4 張數據卡片所需統計
 */
export async function getAdminStats({ supabaseUrl, serviceRoleKey }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }

  const sevenDaysAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [total, last7Days, personalCount, handoffCount] = await Promise.all([
    fetchExactCount({ base, key }),
    fetchExactCount({ base, key, extraParams: `created_at=gte.${encodeURIComponent(sevenDaysAgoIso)}` }),
    fetchExactCount({ base, key, extraParams: 'is_personal=eq.true' }),
    fetchExactCount({ base, key, extraParams: 'handoff_triggered=eq.true' }),
  ]);

  const personalRatio = total > 0 ? Number(((personalCount / total) * 100).toFixed(1)) : 0;

  return {
    total,
    last7Days,
    personalCount,
    personalRatio,
    handoffCount,
  };
}

/**
 * 分頁查詢匿名問答紀錄（預設依最新時間倒序排列）
 */
export async function queryQaLogs({
  supabaseUrl,
  serviceRoleKey,
  q = '',
  from = '',
  to = '',
  month = '',
  filter = 'all',
  filters = [],
  match = 'and',
  page = 1,
  pageSize = 20,
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }

  const safePageSize = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 20)));
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const offset = (safePage - 1) * safePageSize;

  const params = buildQaLogFilterParams({ q, from, to, month, filter, filters, match });
  params.set(
    'select',
    'id,created_at,session_id,turn_number,personal_turn_count,question,answer_summary,sources,is_personal,handoff_triggered,guardrail_flag,feedback,question_source,user_tier,input_tokens,output_tokens,model_used'
  );
  params.set('order', 'created_at.desc,turn_number.desc');
  params.set('limit', String(safePageSize));
  params.set('offset', String(offset));

  const res = await fetch(`${base}/rest/v1/qa_logs?${params.toString()}`, {
    method: 'GET',
    headers: buildSupabaseHeaders(key, { Prefer: 'count=exact' }),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase query HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const rows = await res.json();
  const totalFiltered = parseContentRangeCount(res.headers.get('content-range'));
  const totalPages = Math.max(1, Math.ceil(totalFiltered / safePageSize));

  return {
    rows: Array.isArray(rows) ? rows : [],
    totalFiltered,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

/**
 * 依 session_id 讀取該次匿名對話的完整問答串（按 turn_number 正序排列）
 */
export async function getSessionThread({ supabaseUrl, serviceRoleKey, sessionId }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }
  if (!isValidSessionId(sessionId)) {
    return [];
  }

  const params = new URLSearchParams({
    session_id: `eq.${sessionId.trim()}`,
    select:
      'id,created_at,session_id,turn_number,personal_turn_count,question,answer_summary,sources,is_personal,handoff_triggered,guardrail_flag,feedback,question_source,user_tier,input_tokens,output_tokens,model_used',
    order: 'turn_number.asc,created_at.asc',
  });

  const res = await fetch(`${base}/rest/v1/qa_logs?${params.toString()}`, {
    method: 'GET',
    headers: buildSupabaseHeaders(key),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase thread HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

/**
 * 依目前篩選條件分批抓取所有紀錄供匯出 Excel 使用（上限預設 5000 筆）
 */
export async function queryAllQaLogsForExport({
  supabaseUrl,
  serviceRoleKey,
  q = '',
  from = '',
  to = '',
  month = '',
  filter = 'all',
  filters = [],
  match = 'and',
  maxRows = 5000,
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }

  const batchSize = 1000;
  const results = [];
  let offset = 0;

  while (results.length < maxRows) {
    const limit = Math.min(batchSize, maxRows - results.length);
    const params = buildQaLogFilterParams({ q, from, to, month, filter, filters, match });
    params.set(
      'select',
      'id,created_at,session_id,turn_number,personal_turn_count,question,answer_summary,sources,is_personal,handoff_triggered,guardrail_flag,feedback,question_source,user_tier,input_tokens,output_tokens,model_used'
    );
    params.set('order', 'created_at.desc,turn_number.desc');
    params.set('limit', String(limit));
    params.set('offset', String(offset));

    const res = await fetch(`${base}/rest/v1/qa_logs?${params.toString()}`, {
      method: 'GET',
      headers: buildSupabaseHeaders(key),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Supabase export HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    results.push(...batch);
    if (batch.length < limit) {
      break;
    }
    offset += batch.length;
  }

  return results;
}

/**
 * 跨實例後台防爆破（Fail-Closed）：同時統計過去 N 分鐘內「單一 IP」與「全站總計」密碼錯誤次數。
 * 若資料庫已設定但查詢失敗／逾時，回傳 ok: false，由呼叫端拒絕登入而非靜默放行。
 */
export async function getAdminFailureCounts({
  supabaseUrl,
  serviceRoleKey,
  ipHash,
  windowMinutes = 15,
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    return { ok: true, configured: false, ipFailures: 0, globalFailures: 0 };
  }

  try {
    const sinceIso = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
    const globalParams = new URLSearchParams({
      created_at: `gte.${sinceIso}`,
      select: 'id',
      limit: '0',
    });
    const requests = [
      fetch(`${base}/rest/v1/admin_login_attempts?${globalParams.toString()}`, {
        method: 'GET',
        headers: buildSupabaseHeaders(key, { Prefer: 'count=exact' }),
        signal: AbortSignal.timeout(3000),
      }),
    ];
    if (ipHash) {
      const ipParams = new URLSearchParams({
        ip_hash: `eq.${ipHash}`,
        created_at: `gte.${sinceIso}`,
        select: 'id',
        limit: '0',
      });
      requests.push(
        fetch(`${base}/rest/v1/admin_login_attempts?${ipParams.toString()}`, {
          method: 'GET',
          headers: buildSupabaseHeaders(key, { Prefer: 'count=exact' }),
          signal: AbortSignal.timeout(3000),
        })
      );
    }

    const responses = await Promise.all(requests);
    for (const res of responses) {
      if (!res.ok) {
        console.warn('[supabase] getAdminFailureCounts HTTP', res.status);
        return { ok: false, configured: true, ipFailures: 0, globalFailures: 0 };
      }
    }

    const globalFailures = parseContentRangeCount(responses[0].headers.get('content-range'));
    const ipFailures = responses[1]
      ? parseContentRangeCount(responses[1].headers.get('content-range'))
      : 0;

    return { ok: true, configured: true, ipFailures, globalFailures };
  } catch (err) {
    console.warn('[supabase] getAdminFailureCounts failed:', err?.message || err);
    return { ok: false, configured: true, ipFailures: 0, globalFailures: 0 };
  }
}

/**
 * 跨實例後台防爆破（相容舊呼叫）：統計過去 N 分鐘內同一 IP Hash 的密碼錯誤次數
 */
export async function countRecentAdminFailures({
  supabaseUrl,
  serviceRoleKey,
  ipHash,
  windowMinutes = 15,
}) {
  const res = await getAdminFailureCounts({
    supabaseUrl,
    serviceRoleKey,
    ipHash,
    windowMinutes,
  });
  return res.ok ? res.ipFailures : Number.MAX_SAFE_INTEGER;
}

/**
 * 記錄一次後台登入失敗嘗試（並順帶清除超過 24 小時的暫存失敗紀錄）
 */
export async function recordAdminLoginFailure({ supabaseUrl, serviceRoleKey, ipHash }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !ipHash) return;

  try {
    await fetch(`${base}/rest/v1/admin_login_attempts`, {
      method: 'POST',
      headers: buildSupabaseHeaders(key, { Prefer: 'return=minimal' }),
      body: JSON.stringify({ ip_hash: ipHash }),
      signal: AbortSignal.timeout(2500),
    });
    const cutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    await fetch(
      `${base}/rest/v1/admin_login_attempts?created_at=lt.${encodeURIComponent(cutoffIso)}`,
      {
        method: 'DELETE',
        headers: buildSupabaseHeaders(key),
        signal: AbortSignal.timeout(2500),
      }
    );
  } catch (err) {
    console.warn('[supabase] recordAdminLoginFailure failed:', err?.message || err);
  }
}

/**
 * 登入成功後清除該 IP Hash 的失敗計數
 */
export async function clearAdminLoginFailures({ supabaseUrl, serviceRoleKey, ipHash }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !ipHash) return;

  try {
    await fetch(
      `${base}/rest/v1/admin_login_attempts?ip_hash=eq.${encodeURIComponent(ipHash)}`,
      {
        method: 'DELETE',
        headers: buildSupabaseHeaders(key),
        signal: AbortSignal.timeout(2500),
      }
    );
  } catch (err) {
    console.warn('[supabase] clearAdminLoginFailures failed:', err?.message || err);
  }
}

/**
 * 讀取後台全域安全狀態（目前 session_version 與最後使用的 TOTP 時段 totp_last_step）。
 * 已設定 Supabase 但連線失敗時回傳 ok: false（Fail-Closed）。
 */
export async function getAdminSecurityState({ supabaseUrl, serviceRoleKey }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    return { ok: true, configured: false, sessionVersion: 1, totpLastStep: 0 };
  }

  try {
    const res = await fetch(
      `${base}/rest/v1/admin_security_state?id=eq.default&select=session_version,totp_last_step&limit=1`,
      {
        method: 'GET',
        headers: buildSupabaseHeaders(key),
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) {
      console.warn('[supabase] getAdminSecurityState HTTP', res.status);
      return { ok: false, configured: true, sessionVersion: 0, totpLastStep: 0 };
    }
    const rows = await res.json();
    const row = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    return {
      ok: true,
      configured: true,
      sessionVersion: Math.max(1, Number(row?.session_version) || 1),
      totpLastStep: Math.max(0, Number(row?.totp_last_step) || 0),
    };
  } catch (err) {
    console.warn('[supabase] getAdminSecurityState failed:', err?.message || err);
    return { ok: false, configured: true, sessionVersion: 0, totpLastStep: 0 };
  }
}

/**
 * 原子檢查並推進 totp_last_step（防止同一 6 位數驗證碼在 90 秒視窗內被重放或並發重用）
 */
export async function claimAdminTotpStep({ supabaseUrl, serviceRoleKey, step }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  const safeStep = Math.floor(Number(step) || 0);
  if (safeStep <= 0) {
    return { ok: false, accepted: false };
  }
  if (!base || !key) {
    return { ok: true, accepted: true };
  }

  try {
    const res = await fetch(
      `${base}/rest/v1/admin_security_state?id=eq.default&totp_last_step=lt.${encodeURIComponent(String(safeStep))}`,
      {
        method: 'PATCH',
        headers: buildSupabaseHeaders(key, { Prefer: 'return=representation' }),
        body: JSON.stringify({
          totp_last_step: safeStep,
          updated_at: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) {
      console.warn('[supabase] claimAdminTotpStep HTTP', res.status);
      return { ok: false, accepted: false };
    }
    const rows = await res.json();
    return { ok: true, accepted: Array.isArray(rows) && rows.length > 0 };
  } catch (err) {
    console.warn('[supabase] claimAdminTotpStep failed:', err?.message || err);
    return { ok: false, accepted: false };
  }
}

/**
 * 原子遞增 admin_security_state.session_version，即時令所有舊裝置 Session 失效
 */
export async function bumpAdminSessionVersion({ supabaseUrl, serviceRoleKey }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }

  const res = await fetch(`${base}/rest/v1/rpc/increment_admin_session_version`, {
    method: 'POST',
    headers: buildSupabaseHeaders(key),
    body: '{}',
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase bumpAdminSessionVersion HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const newVersion = await res.json();
  return Math.max(1, Number(newVersion) || 1);
}

/**
 * 寫入同工後台操作稽核日誌（僅存 16 字元加鹽雜湊指紋，不存明文 IP）
 */
export async function logAdminAuditEvent({
  supabaseUrl,
  serviceRoleKey,
  action,
  status = 'success',
  ipHash = '',
  detail = {},
}) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key || !action) return false;

  try {
    const res = await fetch(`${base}/rest/v1/admin_audit_logs`, {
      method: 'POST',
      headers: buildSupabaseHeaders(key, { Prefer: 'return=minimal' }),
      body: JSON.stringify({
        action: String(action).slice(0, 64),
        status: String(status || 'success').slice(0, 32),
        ip_hash: ipHash ? String(ipHash).slice(0, 16) : null,
        detail: detail && typeof detail === 'object' ? detail : {},
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      console.warn('[supabase] logAdminAuditEvent HTTP', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[supabase] logAdminAuditEvent failed:', err?.message || err);
    return false;
  }
}

/**
 * 查詢最近同工後台操作稽核日誌（依時間倒序，最多 100 筆）
 */
export async function queryAdminAuditLogs({ supabaseUrl, serviceRoleKey, limit = 50 }) {
  const base = getBaseUrl(supabaseUrl);
  const key = String(serviceRoleKey || '').trim();
  if (!base || !key) {
    throw new Error('尚未設定 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。');
  }

  const safeLimit = Math.min(100, Math.max(1, Math.floor(Number(limit) || 50)));
  const params = new URLSearchParams({
    select: 'id,created_at,action,status,ip_hash,detail',
    order: 'created_at.desc',
    limit: String(safeLimit),
  });

  const res = await fetch(`${base}/rest/v1/admin_audit_logs?${params.toString()}`, {
    method: 'GET',
    headers: buildSupabaseHeaders(key),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase audit query HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}
