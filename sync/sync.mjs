import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { GoogleGenAI } from '@google/genai';
import { buildDocumentMarkdown, decodeHtmlEntities, formatDateYMD } from './html-to-md.mjs';
import {
  analyzePdfText,
  buildResourcePdfMarkdown,
  isDailyQuotaExceededError,
  ocrPdfWithGemini,
} from './pdf-to-md.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(__dirname, 'sync-state.json');
const TMP_DIR = path.join(__dirname, '.tmp');
const CUSTOM_DOCS_DIR = path.join(ROOT_DIR, 'custom_docs');

const WPCOM_SITE = 'blog.scs.org.hk';
const WPCOM_API_BASE = `https://public-api.wordpress.com/rest/v1.1/sites/${WPCOM_SITE}/posts/`;
const WP_FALLBACK_BASE = 'https://blog.scs.org.hk/wp-json/wp/v2';

const DEFAULT_STORE_DISPLAY_NAME = process.env.FILE_SEARCH_STORE_DISPLAY_NAME || 'hkscs-knowledge-base';
const DEFAULT_CONCURRENCY = 4;
const CHECKPOINT_INTERVAL = 20;

const SUPPORTED_CUSTOM_EXTS = new Map([
  ['.pdf', 'application/pdf'],
  ['.md', 'text/markdown'],
  ['.txt', 'text/plain'],
]);

const MAX_PDF_BYTES = 95 * 1024 * 1024; // Gemini File Search 單檔上限 100 MB
const RESOURCE_PDF_PAGES = [
  {
    pageId: '24564',
    label: '關啟文論性倫理與世界觀資源庫',
    url: 'https://blog.scs.org.hk/%e9%97%9c%e5%95%9f%e6%96%87%e8%ab%96%e6%80%a7%e5%80%ab%e7%90%86%e8%88%87%e4%b8%96%e7%95%8c%e8%a7%80/',
    titleStrategy: 'link',
    typeLabel: '關啟文資源庫 PDF',
    authorLabel: '關啟文（香港性文化學會・關啟文論性倫理與世界觀資源庫）',
    homeLabel: '資源庫主頁',
  },
  {
    pageId: '15571',
    label: '出版刊物',
    url: 'https://blog.scs.org.hk/%e5%87%ba%e7%89%88%e5%88%8a%e7%89%a9/',
    titleStrategy: 'publication',
    skipFormPdfs: true,
    typeLabel: '香港性文化學會出版刊物 PDF',
    authorLabel: '香港性文化學會・出版刊物',
    homeLabel: '來源頁面',
  },
  {
    pageId: '15666',
    label: '性文化通訊及年報',
    url: 'https://blog.scs.org.hk/%e6%80%a7%e6%96%87%e5%8c%96%e9%80%9a%e8%a8%8a/',
    titleStrategy: 'table',
    typeLabel: '香港性文化學會通訊及年報 PDF',
    authorLabel: '香港性文化學會・性文化通訊及年報',
    homeLabel: '來源頁面',
  },
];

const GENERIC_PDF_LINK_TEXT =
  /^(?:開啟|下載|下載\s*PDF(?:版)?|PDF\s*下載|PDF|電子版|電子版本|按此閱讀|閱讀|閱讀電子書|索取|按此下載)$/i;

function isFormPdfUrl(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    decoded = pathname;
  }
  const base = path.posix.basename(decoded);
  return /(?:^|[_-\s]|小冊子)form\.pdf$/i.test(base) || /申請表.*\.pdf$/i.test(base);
}

function parseDmyDateToYmd(raw) {
  const m = String(raw || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return '';
  const dd = m[1].padStart(2, '0');
  const mm = m[2].padStart(2, '0');
  return `${m[3]}-${mm}-${dd}`;
}

function extractPublicationTitle($, el, rawLinkText, decodedFileName) {
  const cleanedLink = decodeHtmlEntities(rawLinkText).replace(/^按此閱讀\s*/, '').trim();
  if (cleanedLink && !GENERIC_PDF_LINK_TEXT.test(cleanedLink)) {
    return cleanedLink;
  }

  let container = $(el).closest('tr, p, li, div');
  let ctxText = '';
  for (let depth = 0; depth < 3 && container.length && container.attr('id') !== '__res_root__'; depth += 1) {
    ctxText = container.text().replace(/\s+/g, ' ').trim();
    if (ctxText.length >= 10 && !GENERIC_PDF_LINK_TEXT.test(ctxText)) {
      break;
    }
    container = container.parent();
  }

  if (ctxText) {
    const bookMatch = ctxText.match(/《([^》]{2,80})》/);
    if (bookMatch && bookMatch.index <= 20) return bookMatch[1].trim();
    const articleMatch = ctxText.match(/〈([^〉]{2,80})〉/);
    if (articleMatch && articleMatch.index <= 20) return articleMatch[1].trim();
    const bracketMatch = ctxText.match(/【([^】]{4,80})】/);
    if (bracketMatch && bracketMatch.index <= 12) {
      const inner = bracketMatch[1].replace(/^歡迎索取\s*/, '').trim();
      if (inner && !/香港性文化學會特輯/.test(inner)) return inner;
    }
    const stripped = ctxText
      .replace(/^歡迎索取\s*/, '')
      .replace(/^香港性文化學會特輯[：:\s]*/, '')
      .replace(/大量存貨.*|（?下載\s*PDF(?:版)?）?|下載索取申請表.*|電子版(?:本)?|閱讀電子書/g, '')
      .trim();
    if (stripped.length >= 4 && stripped.length <= 80 && !/美國最高法院/.test(decodedFileName)) {
      return stripped.slice(0, 60).trim();
    }
  }

  return decodedFileName || '香港性文化學會出版刊物';
}

function parseArgs(argv) {
  const opts = {
    mode: 'limit', // 'limit' | 'all' | 'pages-only' | 'pdfs-only'
    limit: 20,
    pdfLimit: null, // null -> all/pdfs-only 時為 Infinity，其餘模式預設 0
    concurrency: DEFAULT_CONCURRENCY,
    concurrencyExplicit: false,
    maxMinutes: 65,
    force: false,
    purgeRawPdfs: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--all') {
      opts.mode = 'all';
      opts.limit = Infinity;
    } else if (arg === '--pages-only') {
      opts.mode = 'pages-only';
      opts.limit = 0;
    } else if (arg === '--pdfs-only') {
      opts.mode = 'pdfs-only';
      opts.limit = 0;
    } else if (arg === '--purge-raw-pdfs') {
      opts.purgeRawPdfs = true;
    } else if (arg === '--pdf-limit') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val < 0) {
        throw new Error('--pdf-limit 需要 0 或正整數，例如：node sync/sync.mjs --pdfs-only --pdf-limit 5');
      }
      opts.pdfLimit = Math.floor(val);
      i += 1;
    } else if (arg.startsWith('--pdf-limit=')) {
      const val = Number(arg.split('=')[1]);
      if (!Number.isFinite(val) || val < 0) {
        throw new Error('--pdf-limit 需要 0 或正整數，例如：--pdf-limit=5');
      }
      opts.pdfLimit = Math.floor(val);
    } else if (arg === '--limit') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val < 0) {
        throw new Error('--limit 需要正整數，例如：node sync/sync.mjs --limit 20');
      }
      opts.mode = 'limit';
      opts.limit = Math.floor(val);
      i += 1;
    } else if (arg.startsWith('--limit=')) {
      const val = Number(arg.split('=')[1]);
      if (!Number.isFinite(val) || val < 0) {
        throw new Error('--limit 需要正整數，例如：--limit=20');
      }
      opts.mode = 'limit';
      opts.limit = Math.floor(val);
    } else if (arg === '--concurrency') {
      const val = Number(argv[i + 1]);
      if (Number.isFinite(val) && val >= 1 && val <= 5) {
        opts.concurrency = Math.floor(val);
        opts.concurrencyExplicit = true;
      }
      i += 1;
    } else if (arg === '--max-minutes') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val < 1) {
        throw new Error('--max-minutes 需要大於 0 的數字，例如：--max-minutes 65');
      }
      opts.maxMinutes = val;
      i += 1;
    } else if (arg.startsWith('--max-minutes=')) {
      const val = Number(arg.split('=')[1]);
      if (!Number.isFinite(val) || val < 1) {
        throw new Error('--max-minutes 需要大於 0 的數字，例如：--max-minutes=65');
      }
      opts.maxMinutes = val;
    } else if (arg === '--force') {
      opts.force = true;
    }
  }

  if (opts.mode === 'pdfs-only' && !opts.concurrencyExplicit) {
    opts.concurrency = 2;
  }

  if (opts.pdfLimit === null) {
    opts.pdfLimit = opts.mode === 'all' || opts.mode === 'pdfs-only' ? Infinity : 0;
  }

  return opts;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 整理完整錯誤細節（含 cause、code、HTTP status 與回應內容）以便除錯
 */
function formatErrorDetails(err) {
  if (!err) return String(err);
  const parts = [];
  if (err.name) parts.push(`name=${err.name}`);
  if (err.message) parts.push(`message=${err.message}`);
  const status = err.status ?? err.code ?? err.response?.status;
  if (status !== undefined) parts.push(`status=${status}`);
  if (err.cause) {
    const c = err.cause;
    const causeInfo = {
      name: c.name,
      code: c.code,
      errno: c.errno,
      syscall: c.syscall,
      hostname: c.hostname,
      address: c.address,
      port: c.port,
      message: c.message,
    };
    const compact = Object.fromEntries(Object.entries(causeInfo).filter(([, v]) => v !== undefined));
    parts.push(`cause=${Object.keys(compact).length ? JSON.stringify(compact) : String(c)}`);
  }
  const respBody = err.response?.body ?? err.response?.data ?? err.body ?? err.errorDetails;
  if (respBody !== undefined) {
    try {
      parts.push(`body=${typeof respBody === 'string' ? respBody : JSON.stringify(respBody)}`);
    } catch {
      parts.push(`body=${String(respBody)}`);
    }
  }
  return parts.join(' | ');
}

function isStorageQuotaError(err) {
  const msg = `${err?.message || ''} ${err?.cause?.message || ''}`;
  return /exhausted your storage limit|storage limit of \d+ bytes/i.test(msg);
}

function isDailyRateLimitError(err) {
  if (isStorageQuotaError(err)) return false;
  const status = Number(err?.status || err?.code || err?.response?.status);
  const msg = `${err?.message || ''} ${err?.cause?.message || ''}`;
  return status === 429 || /\b(RESOURCE_EXHAUSTED|Quota exceeded|rate limit|per day)\b/i.test(msg);
}

function isRetryableError(err) {
  if (isStorageQuotaError(err) || isDailyQuotaExceededError(err)) return false;
  const status = err?.status || err?.code || err?.response?.status;
  if ([429, 500, 502, 503, 504].includes(Number(status))) return true;
  const msg = `${err?.message || ''} ${err?.cause?.code || ''} ${err?.cause?.message || ''}`;
  return /\b(429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET|EAI_AGAIN|fetch failed)\b/i.test(
    msg
  );
}

/**
 * 指數退避重試（最多重試 4 次：2s -> 4s -> 8s -> 16s）
 */
async function withRetry(fn, label, maxRetries = 4) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt += 1;
      if (attempt > maxRetries || !isRetryableError(err)) {
        throw err;
      }
      const delayMs = 2000 * 2 ** (attempt - 1);
      console.warn(
        `[重試 ${attempt}/${maxRetries}] ${label} 遇到暫時性錯誤（${formatErrorDetails(err)}），${delayMs / 1000} 秒後重試...`
      );
      await sleep(delayMs);
    }
  }
}

async function loadState() {
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      storeName: parsed.storeName || '',
      storeDisplayName: parsed.storeDisplayName || DEFAULT_STORE_DISPLAY_NAME,
      lastSyncAt: parsed.lastSyncAt || null,
      posts: parsed.posts || {},
      pages: parsed.pages || {},
      customDocs: parsed.customDocs || {},
      resourcePdfs: parsed.resourcePdfs || {},
    };
  } catch {
    return {
      storeName: '',
      storeDisplayName: DEFAULT_STORE_DISPLAY_NAME,
      lastSyncAt: null,
      posts: {},
      pages: {},
      customDocs: {},
      resourcePdfs: {},
    };
  }
}

async function saveState(state) {
  state.lastSyncAt = new Date().toISOString();
  const content = `${JSON.stringify(state, null, 2)}\n`;
  await fs.writeFile(STATE_FILE, content, 'utf8');
}

async function fetchJson(url) {
  return withRetry(async () => {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'HKSCS-AI-QA-Sync/1.0',
      },
    });
    if (!res.ok) {
      const bodyText = await res.text().catch(() => '');
      const err = new Error(`HTTP ${res.status} ${res.statusText} (${url})`);
      err.status = res.status;
      err.body = bodyText.slice(0, 500);
      throw err;
    }
    return res.json();
  }, `抓取 ${url}`);
}

/**
 * 透過 WordPress.com Public API v1.1 抓取文章或靜態頁面
 */
async function fetchFromWpCom({ type = 'post', limit = Infinity }) {
  const items = [];
  let pageHandle = null;
  let totalFound = null;

  while (items.length < limit) {
    const remaining = Number.isFinite(limit) ? limit - items.length : 100;
    const number = Math.min(100, Math.max(1, remaining));
    const params = new URLSearchParams({
      number: String(number),
      status: 'publish',
    });
    if (type !== 'post') {
      params.set('type', type);
    }
    if (pageHandle) {
      params.set('page_handle', pageHandle);
    }

    const url = `${WPCOM_API_BASE}?${params.toString()}`;
    const data = await fetchJson(url);

    if (totalFound === null && typeof data.found === 'number') {
      totalFound = data.found;
    }

    const batch = Array.isArray(data.posts) ? data.posts : [];
    if (batch.length === 0) break;

    for (const p of batch) {
      const categories = p.categories
        ? Object.values(p.categories)
            .map((cat) => (typeof cat === 'string' ? cat : cat?.name || ''))
            .filter(Boolean)
        : [];
      items.push({
        id: String(p.ID),
        type,
        title: decodeHtmlEntities(p.title),
        date: p.date || '',
        modified: p.modified || p.date || '',
        url: p.URL || `https://${WPCOM_SITE}/?p=${p.ID}`,
        categories,
        contentHtml: p.content || '',
      });
      if (items.length >= limit) break;
    }

    console.log(
      `  已讀取 ${type === 'page' ? '靜態頁面' : '文章'}：${items.length}${
        totalFound !== null ? ` / 站內總計 ${totalFound}` : ''
      }`
    );

    const nextPage = data.meta?.next_page;
    if (!nextPage || items.length >= limit) break;
    pageHandle = nextPage;
  }

  return items;
}

/**
 * 備援：透過原站 WP REST API v2 抓取
 */
async function fetchFromWpV2Fallback({ type = 'post', limit = Infinity }) {
  const endpoint = type === 'page' ? 'pages' : 'posts';
  const items = [];
  let page = 1;

  // 先建立分類 ID -> 名稱對照表（僅文章需要）
  const categoryMap = new Map();
  if (type === 'post') {
    try {
      const cats = await fetchJson(`${WP_FALLBACK_BASE}/categories?per_page=100`);
      if (Array.isArray(cats)) {
        for (const c of cats) {
          categoryMap.set(c.id, decodeHtmlEntities(c.name));
        }
      }
    } catch {
      // 略過分類表失敗
    }
  }

  while (items.length < limit) {
    const remaining = Number.isFinite(limit) ? limit - items.length : 100;
    const perPage = Math.min(100, Math.max(1, remaining));
    const url = `${WP_FALLBACK_BASE}/${endpoint}?per_page=${perPage}&page=${page}&status=publish`;

    let batch;
    try {
      batch = await fetchJson(url);
    } catch (err) {
      if (Number(err?.status) === 400) break; // 超出最後一頁
      throw err;
    }

    if (!Array.isArray(batch) || batch.length === 0) break;

    for (const p of batch) {
      const categories = Array.isArray(p.categories)
        ? p.categories.map((cid) => categoryMap.get(cid)).filter(Boolean)
        : [];
      items.push({
        id: String(p.id),
        type,
        title: decodeHtmlEntities(p.title?.rendered || ''),
        date: p.date || '',
        modified: p.modified || p.date || '',
        url: p.link || `https://${WPCOM_SITE}/?p=${p.id}`,
        categories,
        contentHtml: p.content?.rendered || '',
      });
      if (items.length >= limit) break;
    }

    if (batch.length < perPage) break;
    page += 1;
  }

  return items;
}

async function fetchWordPressItems({ type, limit }) {
  try {
    return await fetchFromWpCom({ type, limit });
  } catch (err) {
    console.warn(`WordPress.com Public API 存取失敗（${err.message}），切換至備援 API...`);
    return fetchFromWpV2Fallback({ type, limit });
  }
}

/**
 * 尋找或建立 File Search Store
 */
async function ensureFileSearchStore(ai, state, displayName) {
  // 1. 若 state 已記錄 storeName，先驗證是否仍存在
  if (state.storeName) {
    try {
      const existing = await withRetry(
        () => ai.fileSearchStores.get({ name: state.storeName }),
        '檢查現有 File Search Store'
      );
      if (existing?.name) {
        console.log(`沿用現有 File Search Store：${existing.name}（${existing.displayName || displayName}）`);
        return existing.name;
      }
    } catch {
      console.warn(`原本記錄的 Store（${state.storeName}）無法存取，改以名稱搜尋...`);
    }
  }

  // 2. 列出帳號下所有 Store 尋找同名者
  const pager = await withRetry(
    () => ai.fileSearchStores.list({ config: { pageSize: 20 } }),
    '列出 File Search Stores'
  );
  for await (const store of pager) {
    if (store.displayName === displayName) {
      console.log(`找到現有 File Search Store：${store.name}（${store.displayName}）`);
      state.storeName = store.name;
      state.storeDisplayName = displayName;
      return store.name;
    }
  }

  // 3. 若不存在則新建
  const created = await withRetry(
    () => ai.fileSearchStores.create({ config: { displayName } }),
    '建立 File Search Store'
  );
  console.log(`已建立全新 File Search Store：${created.name}（${displayName}）`);
  state.storeName = created.name;
  state.storeDisplayName = displayName;
  return created.name;
}

/**
 * 依 UTF-8 位元組上限安全截斷字串（避免中文 3 bytes 超過 Gemini API 256 bytes 限制）
 */
function truncateUtf8Bytes(str, maxBytes) {
  const s = String(str || '').trim();
  if (Buffer.byteLength(s, 'utf8') <= maxBytes) return s;
  const ellipsis = '…';
  const ellipsisBytes = Buffer.byteLength(ellipsis, 'utf8');
  const budget = Math.max(0, maxBytes - ellipsisBytes);

  let result = '';
  let used = 0;
  for (const ch of s) {
    const chBytes = Buffer.byteLength(ch, 'utf8');
    if (used + chBytes > budget) break;
    result += ch;
    used += chBytes;
  }
  return result + ellipsis;
}

/**
 * 組合 displayName，方便 Worker 在任何片段中都能還原文章標題與原文連結
 */
function buildDisplayName(item) {
  const prefix = item.type === 'page' ? `page-${item.id}` : `post-${item.id}`;
  const cleanTitle = truncateUtf8Bytes((item.title || '無標題').replace(/\|/g, '｜'), 120);
  let readableUrl = item.url;
  try {
    readableUrl = decodeURI(item.url);
  } catch {
    readableUrl = item.url;
  }

  const candidate = `${prefix} | ${cleanTitle} | ${readableUrl}`;
  if (Buffer.byteLength(candidate, 'utf8') <= 240) {
    return candidate;
  }

  const shortUrl =
    item.type === 'page'
      ? `https://${WPCOM_SITE}/?page_id=${item.id}`
      : `https://${WPCOM_SITE}/?p=${item.id}`;
  return truncateUtf8Bytes(`${prefix} | ${cleanTitle} | ${shortUrl}`, 240);
}

function buildCustomMetadata(item) {
  const categories = (item.categories || [])
    .filter((c) => c && c.toLowerCase() !== 'uncategorized')
    .join(', ');

  const shortUrl =
    item.type === 'page'
      ? `https://${WPCOM_SITE}/?page_id=${item.id}`
      : `https://${WPCOM_SITE}/?p=${item.id}`;
  const safeUrl = Buffer.byteLength(String(item.url || ''), 'utf8') <= 240 ? item.url : shortUrl;

  const entries = [
    { key: 'url', stringValue: truncateUtf8Bytes(safeUrl, 240) },
    { key: 'title', stringValue: truncateUtf8Bytes(item.title || '無標題', 240) },
    { key: 'category', stringValue: truncateUtf8Bytes(categories || '一般', 240) },
    { key: 'date', stringValue: formatDateYMD(item.date) },
    { key: 'doc_type', stringValue: item.type },
    { key: 'source_id', stringValue: String(item.id) },
  ];

  return entries.filter((e) => e.stringValue && e.stringValue.length > 0);
}

async function deleteDocumentSafely(ai, documentName) {
  if (!documentName) return;
  try {
    await withRetry(
      () =>
        ai.fileSearchStores.documents.delete({
          name: documentName,
          config: { force: true },
        }),
      `刪除舊文件 ${documentName}`
    );
  } catch (err) {
    const status = Number(err?.status || err?.code);
    if (status === 404 || /NOT_FOUND|404/i.test(String(err?.message || ''))) {
      return;
    }
    console.warn(`刪除舊文件失敗（略過並繼續上傳新版）：${documentName} -> ${err.message}`);
  }
}

async function uploadFileAndWait(ai, { file, filePath, storeName, displayName, mimeType, customMetadata }) {
  let uploadTarget = file;
  if (!uploadTarget && filePath) {
    const buf = await fs.readFile(filePath);
    uploadTarget = new Blob([buf], { type: mimeType });
  }

  let operation = await withRetry(
    () =>
      ai.fileSearchStores.uploadToFileSearchStore({
        file: uploadTarget,
        fileSearchStoreName: storeName,
        config: {
          displayName,
          mimeType,
          customMetadata,
          chunkingConfig: {
            whiteSpaceConfig: {
              maxTokensPerChunk: 400,
              maxOverlapTokens: 50,
            },
          },
        },
      }),
    `上傳 ${displayName}`
  );

  let polls = 0;
  while (!operation.done) {
    polls += 1;
    await sleep(polls <= 3 ? 2000 : 3000);
    operation = await withRetry(
      () => ai.operations.get({ operation }),
      `輪詢索引狀態 ${displayName}`
    );
    if (polls > 120) {
      throw new Error(`索引逾時（超過 6 分鐘）：${displayName}`);
    }
  }

  if (operation.error) {
    throw new Error(`索引失敗（${displayName}）：${JSON.stringify(operation.error)}`);
  }

  const documentName =
    operation.response?.documentName ||
    operation.response?.name ||
    operation.metadata?.documentName ||
    '';

  return documentName;
}

/**
 * 以固定並行上限執行任務，並定期寫入斷點 state
 */
async function runPool(tasks, concurrency, workerFn, onCheckpoint, checkpointInterval = CHECKPOINT_INTERVAL) {
  let cursor = 0;
  let completed = 0;
  let succeeded = 0;
  let failed = 0;

  async function nextWorker() {
    while (true) {
      const index = cursor;
      cursor += 1;
      if (index >= tasks.length) return;

      const task = tasks[index];
      try {
        await workerFn(task, index);
        succeeded += 1;
      } catch (err) {
        failed += 1;
        console.error(`[失敗] ${task.label}：${formatErrorDetails(err)}`);
      } finally {
        completed += 1;
        if (completed % checkpointInterval === 0) {
          await onCheckpoint(completed, tasks.length);
        }
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () => nextWorker());
  await Promise.all(workers);

  return { succeeded, failed };
}

async function sha256File(filePath) {
  const buf = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function collectCustomDocs() {
  try {
    const entries = await fs.readdir(CUSTOM_DOCS_DIR, { withFileTypes: true });
    const docs = [];
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.toLowerCase() === 'readme.txt') continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!SUPPORTED_CUSTOM_EXTS.has(ext)) continue;

      const fullPath = path.join(CUSTOM_DOCS_DIR, entry.name);
      const sha256 = await sha256File(fullPath);
      docs.push({
        fileName: entry.name,
        fullPath,
        mimeType: SUPPORTED_CUSTOM_EXTS.get(ext),
        sha256,
      });
    }
    return docs;
  } catch {
    return [];
  }
}

/**
 * 掃描資源庫靜態頁（例如「關啟文論性倫理與世界觀資源庫」#24564）內的 PDF 連結並去重
 */
export async function collectResourcePdfs(pages = []) {
  const byUrl = new Map();

  for (const target of RESOURCE_PDF_PAGES) {
    const matchedPage = pages.find((p) => String(p.id) === target.pageId);
    let contentHtml = matchedPage?.contentHtml || '';

    if (!contentHtml) {
      const html = await withRetry(async () => {
        const res = await fetch(target.url, {
          headers: { 'User-Agent': 'HKSCS-AI-QA-Sync/1.0' },
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) {
          const err = new Error(`HTTP ${res.status} ${res.statusText} (${target.url})`);
          err.status = res.status;
          throw err;
        }
        return res.text();
      }, `抓取資源庫頁面 ${target.label}`);
      const $page = cheerio.load(html);
      contentHtml = $page('.entry-content, article, main').first().html() || '';
    }

    if (!contentHtml) {
      console.warn(`警告：無法取得資源庫頁面內容（${target.label} #${target.pageId}）`);
      continue;
    }

    const $ = cheerio.load(`<div id="__res_root__">${contentHtml}</div>`);
    let currentSection = '';

    $('#__res_root__')
      .find('h2, h3, h4, a[href]')
      .each((_, el) => {
        const tag = el.tagName?.toLowerCase() || '';
        if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
          const headingText = $(el).text().replace(/\s+/g, ' ').trim();
          if (headingText && headingText !== '目錄' && headingText !== '返回目錄') {
            currentSection = headingText;
          }
          return;
        }

        const rawHref = ($(el).attr('href') || '').trim();
        if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:')) return;

        let parsedUrl;
        try {
          parsedUrl = new URL(rawHref, target.url);
        } catch {
          return;
        }

        const host = parsedUrl.hostname.toLowerCase();
        if (!(host === 'scs.org.hk' || host.endsWith('.scs.org.hk'))) return;
        if (!/\.pdf$/i.test(parsedUrl.pathname)) return;

        const fullUrl = parsedUrl.href;
        if (byUrl.has(fullUrl)) return;

        let decodedFileName = '';
        try {
          decodedFileName = decodeURIComponent(path.posix.basename(parsedUrl.pathname)).replace(
            /\.pdf$/i,
            ''
          );
        } catch {
          decodedFileName = path.posix.basename(parsedUrl.pathname).replace(/\.pdf$/i, '');
        }

        if (target.skipFormPdfs && isFormPdfUrl(parsedUrl.pathname)) {
          return;
        }

        const rawLinkText = $(el).text().replace(/\s+/g, ' ').trim();
        let title = decodeHtmlEntities(rawLinkText) || decodedFileName || '資源庫 PDF';
        let section = currentSection || target.label;
        let dateHint = '';

        if (target.titleStrategy === 'table') {
          const cells = $(el)
            .closest('tr')
            .find('td')
            .map((_, td) => $(td).text().replace(/\s+/g, ' ').trim())
            .get();
          const rowTitle = decodeHtmlEntities(cells[0] || '');
          if (rowTitle && !GENERIC_PDF_LINK_TEXT.test(rowTitle)) {
            title = rowTitle;
          } else {
            title = decodedFileName || title;
          }
          if (/年報|年度報告/.test(title)) section = '年報';
          else if (/通訊/.test(title)) section = '性文化通訊';
          for (const cell of cells.slice(1)) {
            const parsedDate = parseDmyDateToYmd(cell);
            if (parsedDate) {
              dateHint = parsedDate;
              break;
            }
          }
        } else if (target.titleStrategy === 'publication') {
          title = extractPublicationTitle($, el, rawLinkText, decodedFileName);
          section = '出版刊物';
        }

        if (!dateHint) {
          const yearMatch = title.match(/\b((?:19|20)\d{2})\b/);
          const urlDateMatch = fullUrl.match(/\/((?:19|20)\d{2})\/(\d{2})\//);
          dateHint = yearMatch
            ? `${yearMatch[1]}-01-01`
            : urlDateMatch
              ? `${urlDateMatch[1]}-${urlDateMatch[2]}-01`
              : '';
        }

        const key = crypto.createHash('sha256').update(fullUrl).digest('hex').slice(0, 16);
        byUrl.set(fullUrl, {
          key,
          pageId: target.pageId,
          sourceLabel: target.label,
          typeLabel: target.typeLabel,
          authorLabel: target.authorLabel,
          homeLabel: target.homeLabel,
          libraryUrl: target.url,
          title,
          section,
          url: fullUrl,
          dateHint,
        });
      });
  }

  return Array.from(byUrl.values());
}

/**
 * 組合資源庫 PDF 的 displayName（相容現行 worker/src/gemini.js 的 post-<ID> | <標題> | <URL> 解析規則）
 */
export function buildResourcePdfDisplayName(pdf) {
  const prefix = `post-${pdf.pageId}`;
  let readableUrl = pdf.url;
  try {
    readableUrl = decodeURI(pdf.url);
  } catch {
    readableUrl = pdf.url;
  }

  const rawTitle = (pdf.title || '資源庫 PDF').replace(/\|/g, '｜');
  const urlBytes = Buffer.byteLength(readableUrl, 'utf8');
  const overheadBytes = Buffer.byteLength(`${prefix} |  | `, 'utf8');

  if (overheadBytes + urlBytes <= 204) {
    const titleBudget = Math.min(120, 240 - overheadBytes - urlBytes);
    const cleanTitle = truncateUtf8Bytes(rawTitle, titleBudget);
    return `${prefix} | ${cleanTitle} | ${readableUrl}`;
  }

  const shortUrl = `https://${WPCOM_SITE}/?p=${pdf.pageId}`;
  const fallbackBudget = Math.min(
    120,
    240 - overheadBytes - Buffer.byteLength(shortUrl, 'utf8')
  );
  const cleanTitle = truncateUtf8Bytes(rawTitle, fallbackBudget);
  return truncateUtf8Bytes(`${prefix} | ${cleanTitle} | ${shortUrl}`, 240);
}

/**
 * 組合資源庫 PDF 的 customMetadata（嚴格控管 UTF-8 240 bytes 內，且 doc_type 設為 resource_pdf 避免污染 doc_type="page" 查詢）
 */
export function buildResourcePdfMetadata(pdf) {
  let readableUrl = pdf.url;
  try {
    readableUrl = decodeURI(pdf.url);
  } catch {
    readableUrl = pdf.url;
  }
  const shortUrl = `https://${WPCOM_SITE}/?p=${pdf.pageId}`;
  const safeUrl =
    Buffer.byteLength(String(pdf.url || ''), 'utf8') <= 240
      ? pdf.url
      : Buffer.byteLength(readableUrl, 'utf8') <= 240
        ? readableUrl
        : shortUrl;

  const entries = [
    { key: 'title', stringValue: truncateUtf8Bytes(pdf.title || '資源庫 PDF', 240) },
    { key: 'url', stringValue: truncateUtf8Bytes(safeUrl, 240) },
    {
      key: 'category',
      stringValue: truncateUtf8Bytes(pdf.section || pdf.sourceLabel || '資源庫', 240),
    },
    { key: 'date', stringValue: pdf.dateHint || '' },
    { key: 'doc_type', stringValue: 'resource_pdf' },
    { key: 'source_id', stringValue: String(pdf.key) },
  ];

  return entries.filter((e) => e.stringValue && e.stringValue.length > 0);
}

/**
 * 對已同步過的資源庫 PDF 發送輕量 HEAD 請求，檢查 ETag／Last-Modified／Content-Length 是否變更
 */
async function probeExistingPdfs(items, resourcePdfsState, concurrency = 12) {
  const changed = [];
  let cursor = 0;

  async function worker() {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= items.length) return;
      const pdf = items[idx];
      const existing = resourcePdfsState[pdf.key];
      if (!existing?.documentName) {
        changed.push({ pdf, existing });
        continue;
      }

      try {
        const res = await fetch(pdf.url, {
          method: 'HEAD',
          headers: { 'User-Agent': 'HKSCS-AI-QA-Sync/1.0' },
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) {
          console.warn(`[PDF 檢查略過] HTTP ${res.status}：${pdf.title}`);
          continue;
        }
        const etag = (res.headers.get('etag') || '').trim();
        const lastModified = (res.headers.get('last-modified') || '').trim();
        const contentLength = (res.headers.get('content-length') || '').trim();

        const sameEtag = Boolean(etag && existing.etag && etag === existing.etag);
        const sameMeta = Boolean(
          lastModified &&
            existing.lastModified &&
            lastModified === existing.lastModified &&
            (!contentLength || !existing.contentLength || contentLength === existing.contentLength)
        );

        if (sameEtag || sameMeta) {
          continue;
        }
        changed.push({ pdf, existing });
      } catch (err) {
        console.warn(`[PDF 檢查暫時失敗，保留既有版本] ${pdf.title}：${err?.message || err}`);
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return changed;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!process.env.GEMINI_API_KEY) {
    console.error('錯誤：找不到環境變數 GEMINI_API_KEY。');
    console.error('請先複製 .env.example 為 .env，並填入你的 Gemini API Key 後再執行。');
    process.exit(1);
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
  });
  const state = await loadState();

  // Ctrl+C 中斷時盡力保存已同步進度
  let shuttingDown = false;
  process.on('SIGINT', async () => {
    if (shuttingDown) process.exit(130);
    shuttingDown = true;
    console.log('\n收到中斷訊號，正在儲存目前同步進度至 sync/sync-state.json...');
    await saveState(state);
    process.exit(130);
  });

  console.log('=== 香港性文化學會（HKSCS）AI 知識庫同步工具 ===');
  const modeLabel =
    opts.mode === 'all'
      ? '全站同步 (--all)'
      : opts.mode === 'pages-only'
        ? '僅靜態頁面與自訂文件 (--pages-only)'
        : opts.mode === 'pdfs-only'
          ? '僅資源庫 PDF (--pdfs-only)'
          : `測試限量同步 (--limit ${opts.limit})`;
  console.log(
    `執行模式：${modeLabel}｜PDF 上限：${
      opts.pdfLimit === Infinity ? '全量' : opts.pdfLimit
    }｜並行數：${opts.concurrency}`
  );

  // 1. 初始化或取得 File Search Store
  const storeName = await ensureFileSearchStore(ai, state, DEFAULT_STORE_DISPLAY_NAME);
  await saveState(state);

  // 安全清除舊版原始二進位資源庫 PDF（絕不觸碰 posts、pages 或 customDocs）
  if (opts.purgeRawPdfs) {
    const targets = Object.entries(state.resourcePdfs || {}).filter(
      ([, info]) => info?.format !== 'markdown'
    );
    console.log(`\n[安全清理] 找到 ${targets.length} 份舊版原始二進位資源庫 PDF（不會觸動任何網誌文章或靜態頁）。`);
    let purged = 0;
    let purgeFailed = 0;
    if (targets.length > 0) {
      await runPool(
        targets.map(([key, info]) => ({ key, info, label: `舊版 PDF「${truncateUtf8Bytes(info?.title || key, 64)}」` })),
        8,
        async (task) => {
          if (task.info?.documentName) {
            await withRetry(
              () =>
                ai.fileSearchStores.documents.delete({
                  name: task.info.documentName,
                  config: { force: true },
                }),
              `刪除 ${task.label}`
            ).catch((err) => {
              const status = Number(err?.status || err?.code);
              if (status === 404 || /NOT_FOUND|404/i.test(String(err?.message || ''))) {
                return;
              }
              throw err;
            });
          }
          delete state.resourcePdfs[task.key];
          purged += 1;
          if (purged % 25 === 0 || purged === targets.length) {
            console.log(`  清理進度：${purged}/${targets.length}`);
          }
        },
        async () => {
          await saveState(state);
        },
        20
      ).then(({ failed }) => {
        purgeFailed = failed;
      });
      await saveState(state);
    }

    console.log('\n========================================');
    console.log(`已安全清除 ${purged} 份舊版原始 PDF（失敗：${purgeFailed}）。`);
    console.log(
      `目前知識庫累計：文章 ${Object.keys(state.posts).length} 篇｜靜態頁面 ${
        Object.keys(state.pages).length
      } 頁｜資源庫 PDF ${Object.keys(state.resourcePdfs).length} 份｜自訂文件 ${
        Object.keys(state.customDocs).length
      } 份`
    );
    console.log('========================================');
    if (purgeFailed > 0) process.exitCode = 1;
    if (opts.mode === 'limit' && opts.pdfLimit === 0) return;
    if (!process.argv.includes('--pdfs-only') && !process.argv.includes('--all')) return;
  }

  // 2. 抓取網站靜態頁面與文章
  console.log('\n[步驟 1/5] 抓取機構靜態頁面...');
  const pages = await fetchWordPressItems({ type: 'page', limit: 100 });
  console.log(`共取得 ${pages.length} 個靜態頁面。`);

  let posts = [];
  if (opts.mode !== 'pages-only' && opts.mode !== 'pdfs-only' && opts.limit > 0) {
    console.log('\n[步驟 2/5] 抓取網站文章...');
    posts = await fetchWordPressItems({ type: 'post', limit: opts.limit });
    console.log(`共取得 ${posts.length} 篇文章。`);
  } else {
    console.log(`\n[步驟 2/5] 略過文章抓取（${opts.mode} 模式）。`);
  }

  // 3. 掃描 custom_docs/
  let customDocs = [];
  if (opts.mode !== 'pdfs-only') {
    console.log('\n[步驟 3/5] 掃描 custom_docs/ 自訂文件...');
    customDocs = await collectCustomDocs();
    console.log(`找到 ${customDocs.length} 份自訂文件。`);
  } else {
    console.log('\n[步驟 3/5] 略過 custom_docs/（pdfs-only 模式）。');
  }

  // 4. 掃描資源庫 PDF 頁面（例如「關啟文論性倫理與世界觀資源庫」#24564）
  let collectedPdfs = [];
  if (opts.pdfLimit > 0) {
    console.log('\n[步驟 4/5] 掃描資源庫 PDF 連結...');
    collectedPdfs = await collectResourcePdfs(pages);
    console.log(`共找到 ${collectedPdfs.length} 份不重複資源庫 PDF。`);
  } else {
    console.log('\n[步驟 4/5] 略過資源庫 PDF 掃描（pdfLimit=0）。');
  }

  // 5. 增量比對，建立待上傳清單
  const uploadQueue = [];

  if (opts.mode !== 'pdfs-only') {
    for (const page of pages) {
      const existing = state.pages[page.id];
      if (opts.force || !existing || existing.modified !== page.modified) {
        uploadQueue.push({
          kind: 'page',
          item: page,
          existing,
          label: `頁面 #${page.id}「${page.title}」`,
        });
      }
    }

    for (const post of posts) {
      const existing = state.posts[post.id];
      if (opts.force || !existing || existing.modified !== post.modified) {
        uploadQueue.push({
          kind: 'post',
          item: post,
          existing,
          label: `文章 #${post.id}「${post.title}」`,
        });
      }
    }

    for (const doc of customDocs) {
      const existing = state.customDocs[doc.fileName];
      if (opts.force || !existing || existing.sha256 !== doc.sha256) {
        uploadQueue.push({
          kind: 'custom',
          doc,
          existing,
          label: `自訂文件「${doc.fileName}」`,
        });
      }
    }

    // 檢查是否有已被本機移除的 custom_docs 檔案，一併從 Store 清理
    const localCustomNames = new Set(customDocs.map((d) => d.fileName));
    for (const [fileName, info] of Object.entries(state.customDocs)) {
      if (!localCustomNames.has(fileName)) {
        console.log(`清理已移除的自訂文件：${fileName}`);
        await deleteDocumentSafely(ai, info.documentName);
        delete state.customDocs[fileName];
      }
    }
  }

  if (opts.pdfLimit > 0 && collectedPdfs.length > 0) {
    const newPdfs = [];
    const existingPdfsToProbe = [];
    for (const pdf of collectedPdfs) {
      const existing = state.resourcePdfs[pdf.key];
      if (opts.force || !existing?.documentName || existing.format !== 'markdown') {
        newPdfs.push({ pdf, existing });
      } else {
        existingPdfsToProbe.push(pdf);
      }
    }

    let updatedPdfs = [];
    if (!opts.force && existingPdfsToProbe.length > 0) {
      console.log(`  正在以 HEAD 檢查 ${existingPdfsToProbe.length} 份已同步 PDF 是否有更新...`);
      updatedPdfs = await probeExistingPdfs(existingPdfsToProbe, state.resourcePdfs, 12);
    }

    const pendingPdfs = [...newPdfs, ...updatedPdfs];
    const selectedPdfs = Number.isFinite(opts.pdfLimit)
      ? pendingPdfs.slice(0, opts.pdfLimit)
      : pendingPdfs;

    console.log(
      `  資源庫 PDF 增量結果：新增 ${newPdfs.length}｜疑有更新 ${updatedPdfs.length}｜本次排入 ${selectedPdfs.length} 份。`
    );

    for (const { pdf, existing } of selectedPdfs) {
      uploadQueue.push({
        kind: 'resource_pdf',
        pdf,
        existing,
        label: `資源庫 PDF「${truncateUtf8Bytes(pdf.title, 72)}」`,
      });
    }

    // 僅在全量掃描且回傳筆數正常（>=10）時清理已從資源庫移除的舊 PDF
    if (opts.pdfLimit === Infinity && collectedPdfs.length >= 10) {
      const livePdfKeys = new Set(collectedPdfs.map((p) => p.key));
      for (const [key, info] of Object.entries(state.resourcePdfs)) {
        if (!livePdfKeys.has(key)) {
          console.log(`清理已從資源庫移除的 PDF：${info?.title || key}`);
          await deleteDocumentSafely(ai, info?.documentName);
          delete state.resourcePdfs[key];
        }
      }
    }
  }

  console.log(
    `\n[步驟 5/5] 增量比對完成：共需上傳／更新 ${uploadQueue.length} 份文件（其餘已為最新，自動跳過）。`
  );

  if (uploadQueue.length > 0) {
    await fs.mkdir(TMP_DIR, { recursive: true });
    const syncStartedAt = Date.now();
    const maxBudgetMs = opts.maxMinutes * 60 * 1000;
    const pdfQueueCount = uploadQueue.filter((t) => t.kind === 'resource_pdf').length;
    const effectiveConcurrency =
      !opts.concurrencyExplicit && pdfQueueCount > 10
        ? Math.min(opts.concurrency, 2)
        : opts.concurrency;
    let storageQuotaHit = false;
    let ocrQuotaHit = false;
    let timeBudgetHit = false;
    let skippedDueToQuota = 0;
    let skippedDueToTimeBudget = 0;
    let digitalCount = 0;
    let ocrCount = 0;
    let totalRawPdfBytes = 0;
    let totalMdBytes = 0;

    const { succeeded, failed } = await runPool(
      uploadQueue,
      effectiveConcurrency,
      async (task, idx) => {
        const progress = `[${idx + 1}/${uploadQueue.length}]`;

        if (task.kind === 'post' || task.kind === 'page') {
          const { item, existing } = task;
          const markdown = buildDocumentMarkdown({
            typeLabel: task.kind === 'page' ? '機構頁面' : '文章',
            title: item.title,
            date: item.date,
            modified: item.modified,
            categories: item.categories,
            url: item.url,
            contentHtml: item.contentHtml,
          });

          const tmpPath = path.join(TMP_DIR, `${task.kind}-${item.id}.md`);
          await fs.writeFile(tmpPath, markdown, 'utf8');

          try {
            if (existing?.documentName) {
              await deleteDocumentSafely(ai, existing.documentName);
            }

            const displayName = buildDisplayName(item);
            const customMetadata = buildCustomMetadata(item);
            const documentName = await uploadFileAndWait(ai, {
              filePath: tmpPath,
              storeName,
              displayName,
              mimeType: 'text/markdown',
              customMetadata,
            });

            const bucket = task.kind === 'page' ? state.pages : state.posts;
            bucket[item.id] = {
              type: task.kind,
              modified: item.modified,
              documentName,
              title: item.title,
              url: item.url,
              displayName,
            };
            console.log(`${progress} 完成：${task.label}`);
          } finally {
            await fs.rm(tmpPath, { force: true }).catch(() => {});
          }
        } else if (task.kind === 'custom') {
          const { doc, existing } = task;
          if (existing?.documentName) {
            await deleteDocumentSafely(ai, existing.documentName);
          }

          const displayName = `custom | ${doc.fileName}`;
          const documentName = await uploadFileAndWait(ai, {
            filePath: doc.fullPath,
            storeName,
            displayName,
            mimeType: doc.mimeType,
            customMetadata: [
              { key: 'title', stringValue: truncateUtf8Bytes(doc.fileName, 240) },
              { key: 'doc_type', stringValue: 'custom' },
            ],
          });

          state.customDocs[doc.fileName] = {
            sha256: doc.sha256,
            documentName,
            title: doc.fileName,
            updatedAt: new Date().toISOString(),
          };
          console.log(`${progress} 完成：${task.label}`);
        } else if (task.kind === 'resource_pdf') {
          if (storageQuotaHit) {
            skippedDueToQuota += 1;
            return;
          }
          if (timeBudgetHit || Date.now() - syncStartedAt >= maxBudgetMs) {
            if (!timeBudgetHit) {
              timeBudgetHit = true;
              console.warn(
                `\n⏱ 已達單次執行安全時間上限（${opts.maxMinutes} 分鐘），自動保留目前進度並結束本輪，餘下 PDF 將於下次同步自動接續。`
              );
            }
            skippedDueToTimeBudget += 1;
            return;
          }
          const { pdf, existing } = task;
          let pdfHost = '';
          try {
            pdfHost = new URL(pdf.url).hostname.toLowerCase();
          } catch {
            pdfHost = '';
          }
          const isLegacyHost = Boolean(pdfHost && pdfHost !== WPCOM_SITE);

          let downloaded;
          try {
            downloaded = await withRetry(
              async () => {
                const res = await fetch(pdf.url, {
                  headers: { 'User-Agent': 'HKSCS-AI-QA-Sync/1.0' },
                  signal: AbortSignal.timeout(isLegacyHost ? 12000 : 30000),
                });
                if (!res.ok) {
                  const err = new Error(`下載失敗 HTTP ${res.status} ${res.statusText}`);
                  err.status = res.status;
                  throw err;
                }
                const buf = Buffer.from(await res.arrayBuffer());
                return {
                  buf,
                  etag: (res.headers.get('etag') || '').trim(),
                  lastModified: (res.headers.get('last-modified') || '').trim(),
                  contentLength: String(buf.length),
                };
              },
              `下載 ${task.label}`,
              isLegacyHost ? 1 : 4
            );
          } catch (err) {
            const status = Number(err?.status || err?.code);
            if (isLegacyHost || status === 404 || status === 410) {
              console.warn(
                `${progress} [略過失效連結] ${task.label}（${pdf.url}）：${err?.message || err}`
              );
              return;
            }
            throw err;
          }

          if (downloaded.buf.length === 0) {
            throw new Error(`PDF 檔案為空：${pdf.url}`);
          }
          if (downloaded.buf.length > MAX_PDF_BYTES) {
            throw new Error(
              `PDF 超過單檔上限 (${(downloaded.buf.length / 1024 / 1024).toFixed(1)} MB > 95 MB)：${pdf.url}`
            );
          }

          const sha256 = crypto.createHash('sha256').update(downloaded.buf).digest('hex');
          if (
            !opts.force &&
            existing?.documentName &&
            existing.format === 'markdown' &&
            existing.sha256 === sha256
          ) {
            state.resourcePdfs[pdf.key] = {
              ...existing,
              title: pdf.title,
              section: pdf.section,
              etag: downloaded.etag || existing.etag || '',
              lastModified: downloaded.lastModified || existing.lastModified || '',
              contentLength: downloaded.contentLength,
              updatedAt: new Date().toISOString(),
            };
            console.log(`${progress} 內容未變（略過重傳）：${task.label}`);
            return;
          }

          // 混合萃取：數位文字版直接本機抽字（0 次 API），掃描版才呼叫 Gemini 分頁 OCR
          const analysis = await analyzePdfText(downloaded.buf);
          let bodyMarkdown = '';
          let extractMethod = 'digital-text';
          let pageCount = analysis.totalPages || 0;
          let ocrModelUsed = null;

          if (analysis.isDigital) {
            bodyMarkdown = analysis.text;
          } else {
            if (ocrQuotaHit) {
              skippedDueToQuota += 1;
              return;
            }
            extractMethod = 'gemini-ocr';
            try {
              const ocrResult = await ocrPdfWithGemini({
                ai,
                pdfBuffer: downloaded.buf,
                title: pdf.title,
                withRetry,
              });
              bodyMarkdown = ocrResult.text;
              pageCount = pageCount || ocrResult.pageCount;
              ocrModelUsed = ocrResult.modelUsed;
            } catch (err) {
              if (isDailyRateLimitError(err)) {
                if (!ocrQuotaHit) {
                  ocrQuotaHit = true;
                  console.warn(
                    '\n⚠️ Gemini OCR 達到免費版每日請求上限，本次略過餘下掃描版 PDF（數位文字版 PDF 與一般文章仍會繼續處理；下次排程或手動重跑會自動接續）。'
                  );
                }
                skippedDueToQuota += 1;
                return;
              }
              throw err;
            }
          }

          const markdown = buildResourcePdfMarkdown({
            pdfMeta: pdf,
            bodyMarkdown,
            extractMethod,
            pageCount,
          });
          const mdBuffer = Buffer.from(markdown, 'utf8');

          if (existing?.documentName) {
            await deleteDocumentSafely(ai, existing.documentName);
          }

          const displayName = buildResourcePdfDisplayName(pdf);
          const customMetadata = buildResourcePdfMetadata(pdf);
          let documentName;
          try {
            documentName = await uploadFileAndWait(ai, {
              file: new Blob([mdBuffer], { type: 'text/markdown' }),
              storeName,
              displayName,
              mimeType: 'text/markdown',
              customMetadata,
            });
          } catch (err) {
            if (isStorageQuotaError(err)) {
              if (!storageQuotaHit) {
                storageQuotaHit = true;
                console.warn(
                  '\n⚠️ Gemini File Search 儲存空間已達上限（免費版 1 GB），本次停止上傳餘下資源庫 PDF（一般文章與頁面不受影響）。'
                );
              }
              skippedDueToQuota += 1;
              return;
            }
            throw err;
          }

          if (extractMethod === 'digital-text') digitalCount += 1;
          else ocrCount += 1;
          totalRawPdfBytes += downloaded.buf.length;
          totalMdBytes += mdBuffer.length;

          state.resourcePdfs[pdf.key] = {
            type: 'resource_pdf',
            format: 'markdown',
            extractMethod,
            pageCount,
            mdBytes: mdBuffer.length,
            rawPdfBytes: downloaded.buf.length,
            ocrModel: ocrModelUsed,
            pageId: pdf.pageId,
            url: pdf.url,
            title: pdf.title,
            section: pdf.section,
            etag: downloaded.etag,
            lastModified: downloaded.lastModified,
            contentLength: downloaded.contentLength,
            sha256,
            documentName,
            displayName,
            updatedAt: new Date().toISOString(),
          };
          console.log(
            `${progress} 完成 [${extractMethod === 'digital-text' ? '數位抽字' : `OCR:${ocrModelUsed || 'gemini'}`}] (${(
              downloaded.buf.length / 1024
            ).toFixed(0)} KB -> ${(mdBuffer.length / 1024).toFixed(1)} KB)：${task.label}`
          );
        }
      },
      async (completed, total) => {
        await saveState(state);
        console.log(`--- 已儲存斷點進度（${completed}/${total}）至 sync/sync-state.json ---`);
      },
      opts.mode === 'pdfs-only' ? 10 : CHECKPOINT_INTERVAL
    );

    // 清理暫存目錄
    await fs.rm(TMP_DIR, { recursive: true, force: true }).catch(() => {});
    await saveState(state);

    const actualSucceeded = Math.max(
      0,
      succeeded - skippedDueToQuota - skippedDueToTimeBudget
    );
    console.log('\n========================================');
    console.log(
      `同步完成！成功：${actualSucceeded}，失敗：${failed}${
        skippedDueToQuota > 0 ? `，因上限略過 PDF：${skippedDueToQuota}` : ''
      }${
        skippedDueToTimeBudget > 0 ? `，因時間上限留待下輪 PDF：${skippedDueToTimeBudget}` : ''
      }`
    );
    if (digitalCount + ocrCount > 0) {
      console.log(
        `PDF 轉檔統計：數位抽字 ${digitalCount} 份｜Gemini OCR ${ocrCount} 份｜體積壓縮 ${(
          totalRawPdfBytes /
          1024 /
          1024
        ).toFixed(2)} MB -> ${(totalMdBytes / 1024 / 1024).toFixed(2)} MB`
      );
    }
    console.log(`FILE_SEARCH_STORE_NAME=${storeName}`);
    console.log(
      `目前知識庫累計：文章 ${Object.keys(state.posts).length} 篇｜靜態頁面 ${
        Object.keys(state.pages).length
      } 頁｜資源庫 PDF ${Object.keys(state.resourcePdfs).length} 份｜自訂文件 ${
        Object.keys(state.customDocs).length
      } 份`
    );
    console.log('========================================');

    if (failed > 0) {
      process.exitCode = 1;
    }
  } else {
    await saveState(state);
    console.log('\n========================================');
    console.log('所有文件皆已是最新版本，無需重新上傳。');
    console.log(`FILE_SEARCH_STORE_NAME=${storeName}`);
    console.log(
      `目前知識庫累計：文章 ${Object.keys(state.posts).length} 篇｜靜態頁面 ${
        Object.keys(state.pages).length
      } 頁｜資源庫 PDF ${Object.keys(state.resourcePdfs).length} 份｜自訂文件 ${
        Object.keys(state.customDocs).length
      } 份`
    );
    console.log('========================================');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error('\n同步過程發生致命錯誤：', formatErrorDetails(err));
    console.error(err);
    process.exit(1);
  });
}
