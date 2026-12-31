import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATE_FILE = path.join(__dirname, 'sync-state.json');

function parseArgs(argv) {
  const opts = {
    execute: false,
    concurrency: 8,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--execute') {
      opts.execute = true;
    } else if (arg === '--concurrency') {
      const val = Number(argv[i + 1]);
      if (Number.isFinite(val) && val >= 1 && val <= 15) {
        opts.concurrency = Math.floor(val);
      }
      i += 1;
    }
  }
  return opts;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err) {
  const status = err?.status || err?.code || err?.response?.status;
  if ([429, 500, 502, 503, 504].includes(Number(status))) return true;
  const msg = `${err?.message || ''} ${err?.cause?.code || ''} ${err?.cause?.message || ''}`;
  return /\b(429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET|EAI_AGAIN|fetch failed)\b/i.test(
    msg
  );
}

async function withRetry(fn, label, maxRetries = 5) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt += 1;
      if (attempt > maxRetries || !isRetryableError(err)) {
        throw err;
      }
      const delayMs = 1500 * 2 ** (attempt - 1);
      console.warn(`[重試 ${attempt}/${maxRetries}] ${label}：${err.message || err}，${delayMs / 1000} 秒後重試...`);
      await sleep(delayMs);
    }
  }
}

function extractLogicalKey(doc) {
  const meta = Array.isArray(doc.customMetadata) ? doc.customMetadata : [];
  const docType = meta.find((m) => m.key === 'doc_type')?.stringValue;
  const sourceId = meta.find((m) => m.key === 'source_id')?.stringValue;
  if (docType && sourceId) {
    return `${docType}:${sourceId}`;
  }
  const dn = String(doc.displayName || '');
  const m = dn.match(/^(post|page)-(\d+)\b/);
  if (m) return `${m[1]}:${m[2]}`;
  if (dn.startsWith('custom | ')) return `custom:${dn.slice('custom | '.length)}`;
  return null;
}

async function listAllCloudDocuments(ai, storeName) {
  const docs = [];
  const pager = await withRetry(
    () => ai.fileSearchStores.documents.list({ parent: storeName, config: { pageSize: 20 } }),
    '列出雲端文件清單'
  );
  for await (const doc of pager) {
    docs.push(doc);
  }
  return docs;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!process.env.GEMINI_API_KEY) {
    console.error('錯誤：找不到環境變數 GEMINI_API_KEY。');
    process.exit(1);
  }

  const state = JSON.parse(await fs.readFile(STATE_FILE, 'utf8'));
  const storeName = state.storeName;
  if (!storeName) {
    console.error('錯誤：sync/sync-state.json 缺少 storeName。');
    process.exit(1);
  }

  // 1. 收集 sync-state.json 中所有有效文件
  const activeDocNames = new Set();
  const activeLogicalKeys = new Set();

  for (const [id, info] of Object.entries(state.posts || {})) {
    if (info?.documentName) activeDocNames.add(info.documentName);
    activeLogicalKeys.add(`post:${id}`);
  }
  for (const [id, info] of Object.entries(state.pages || {})) {
    if (info?.documentName) activeDocNames.add(info.documentName);
    activeLogicalKeys.add(`page:${id}`);
  }
  for (const [fileName, info] of Object.entries(state.customDocs || {})) {
    if (info?.documentName) activeDocNames.add(info.documentName);
    activeLogicalKeys.add(`custom:${fileName}`);
  }
  for (const [key, info] of Object.entries(state.resourcePdfs || {})) {
    if (info?.documentName) activeDocNames.add(info.documentName);
    activeLogicalKeys.add(`resource_pdf:${key}`);
  }

  console.log(`目標 Store：${storeName}`);
  console.log(
    `sync-state.json 有效文件：${activeDocNames.size}（文章 ${Object.keys(state.posts || {}).length}｜靜態頁面 ${Object.keys(state.pages || {}).length}｜資源庫 PDF ${Object.keys(state.resourcePdfs || {}).length}｜自訂 ${Object.keys(state.customDocs || {}).length}）`
  );

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
  });

  console.log('正在讀取雲端 File Search Store 全部文件清單...');
  const cloudDocs = await listAllCloudDocuments(ai, storeName);
  const cloudNameSet = new Set(cloudDocs.map((d) => d.name));
  console.log(`雲端目前總文件數：${cloudDocs.length}`);

  // 安全檢查 1：確認 sync-state.json 內每一筆有效文件都確實存在於雲端
  const missingActive = [];
  for (const name of activeDocNames) {
    if (!cloudNameSet.has(name)) {
      missingActive.push(name);
    }
  }
  if (missingActive.length > 0) {
    console.error(`安全檢查未通過：有 ${missingActive.length} 份 sync-state.json 記錄的文件不存在於雲端，中止執行！`);
    console.error('前 5 筆缺漏：', missingActive.slice(0, 5));
    process.exit(1);
  }
  console.log('安全檢查 1 通過：sync-state.json 內所有有效文件均存在於雲端。');

  // 安全檢查 2：分類非活躍文件 — 只刪除「已有新版在 sync-state.json」的重複複本
  const safeDuplicatesToDelete = [];
  const unmatchedOrphans = [];

  for (const doc of cloudDocs) {
    if (activeDocNames.has(doc.name)) continue;
    const key = extractLogicalKey(doc);
    if (key && activeLogicalKeys.has(key)) {
      safeDuplicatesToDelete.push({ name: doc.name, displayName: doc.displayName || '', key });
    } else {
      unmatchedOrphans.push({ name: doc.name, displayName: doc.displayName || '', key });
    }
  }

  console.log(`可安全刪除的舊重複複本（均已有新版受保護）：${safeDuplicatesToDelete.length}`);
  console.log(`未匹配到現有 ID 的孤立文件（不予刪除，保留檢查）：${unmatchedOrphans.length}`);
  if (unmatchedOrphans.length > 0) {
    console.log('未匹配清單前 10 筆：', unmatchedOrphans.slice(0, 10));
  }

  if (!opts.execute) {
    console.log('\n[DRY-RUN] 未執行任何刪除動作。如確認無誤，請加上 --execute 執行清理。');
    console.log('預計刪除樣本（前 5 筆）：', safeDuplicatesToDelete.slice(0, 5));
    return;
  }

  if (safeDuplicatesToDelete.length === 0) {
    console.log('無需刪除任何舊重複複本。');
    return;
  }

  console.log(`\n開始安全刪除 ${safeDuplicatesToDelete.length} 份舊重複複本（並行數：${opts.concurrency}）...`);
  let cursor = 0;
  let completed = 0;
  let deleted = 0;
  let skipped404 = 0;
  let failed = 0;
  const startedAt = Date.now();

  async function worker() {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= safeDuplicatesToDelete.length) return;

      const target = safeDuplicatesToDelete[idx];
      try {
        await withRetry(
          () =>
            ai.fileSearchStores.documents.delete({
              name: target.name,
              config: { force: true },
            }),
          `刪除重複檔 ${target.key}`
        );
        deleted += 1;
      } catch (err) {
        const status = Number(err?.status || err?.code);
        if (status === 404 || /NOT_FOUND|404/i.test(String(err?.message || ''))) {
          skipped404 += 1;
        } else {
          failed += 1;
          console.error(`[刪除失敗] ${target.name} (${target.key})：${err.message || err}`);
        }
      } finally {
        completed += 1;
        if (completed % 100 === 0 || completed === safeDuplicatesToDelete.length) {
          const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
          console.log(
            `進度：${completed}/${safeDuplicatesToDelete.length}（已刪 ${deleted}｜略過 ${skipped404}｜失敗 ${failed}｜耗時 ${elapsedSec}s）`
          );
        }
      }
    }
  }

  const workers = Array.from({ length: Math.min(opts.concurrency, safeDuplicatesToDelete.length) }, () => worker());
  await Promise.all(workers);

  console.log('\n正在複驗雲端 File Search Store 剩餘文件...');
  const afterDocs = await listAllCloudDocuments(ai, storeName);
  const afterNameSet = new Set(afterDocs.map((d) => d.name));
  const missingAfter = [...activeDocNames].filter((n) => !afterNameSet.has(n));

  console.log('========================================');
  console.log(`清理完成！成功刪除：${deleted}｜略過(404)：${skipped404}｜失敗：${failed}`);
  console.log(`清理後雲端總文件數：${afterDocs.length}`);
  console.log(`sync-state.json 有效文件完整度：${activeDocNames.size - missingAfter.length}/${activeDocNames.size}（缺漏：${missingAfter.length}）`);
  console.log('========================================');

  if (failed > 0 || missingAfter.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('執行失敗：', err);
  process.exit(1);
});
