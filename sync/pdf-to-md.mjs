import { PDFDocument } from 'pdf-lib';
import { extractText } from 'unpdf';

const RESOURCE_LIBRARY_HOME =
  'https://blog.scs.org.hk/%e9%97%9c%e5%95%9f%e6%96%87%e8%ab%96%e6%80%a7%e5%80%ab%e7%90%86%e8%88%87%e4%b8%96%e7%95%8c%e8%a7%80/';

const DEFAULT_OCR_MODEL = process.env.PDF_OCR_MODEL || 'gemini-3.5-flash-lite';
const DEFAULT_OCR_FALLBACK_MODEL = 'gemini-3.8-flash';
const DEFAULT_PAGES_PER_BATCH = 6;
const BATCH_PACING_MS = 900;
const exhaustedOcrModels = new Set();

const OCR_PROMPT = `請將這份 PDF 頁面逐字忠實轉錄為乾淨的 Markdown 正文：
1. 保留原本語言（繁體中文保持香港繁體中文，英文段落保持英文，切勿翻譯）。
2. 保留標題、小標題、段落、重點引文與重要腳註；將雙欄與跨行斷句自動接順成自然段落。
3. 若頁面包含表格或統計圖表，請以 Markdown 表格忠實還原其文字與數據。
4. 略去純頁碼、重複頁眉／頁腳、影印黑邊及無關報章廣告。
5. 若個別字跡過於模糊無法辨認，請標註 [模糊]，嚴禁自行猜測、改寫或增刪作者論點。
6. 直接輸出乾淨 Markdown 內容，不要加上任何開場白、結語或外層 \`\`\`markdown 程式碼區塊。`;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripOuterCodeFence(text) {
  const s = String(text || '').trim();
  const match = s.match(/^```(?:markdown|md)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  return match ? match[1].trim() : s;
}

function isModelNotFoundError(err) {
  const status = Number(err?.status || err?.code || err?.response?.status);
  if (status === 404) return true;
  return /\b(NOT_FOUND|is not found|does not exist)\b/i.test(String(err?.message || ''));
}

export function isDailyQuotaExceededError(err) {
  const msg = `${err?.message || ''} ${err?.cause?.message || ''}`;
  if (/exhausted your storage limit|storage limit of \d+ bytes/i.test(msg)) return false;
  const status = Number(err?.status || err?.code || err?.response?.status);
  if (status !== 429 && !/\bRESOURCE_EXHAUSTED\b/i.test(msg)) return false;
  return /per day|PerDay|requests per day|GenerateRequestsPerDay|InputTokensPerModelPerDay|retry in \d+h|"retryDelay"\s*:\s*"\d{4,}s"/i.test(
    msg
  );
}

/**
 * 清理數位版 PDF 抽出的文字（移除孤立頁碼、接順英文連字斷詞與過度換行）
 */
function cleanExtractedPages(pages) {
  const cleanedPages = [];
  for (const rawPage of pages) {
    const lines = String(rawPage || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFEFF\u200B-\u200D]/g, '')
      .split('\n');

    const kept = [];
    for (const line of lines) {
      const trimmed = line.replace(/[ \t]+/g, ' ').trim();
      if (!trimmed) {
        if (kept.length > 0 && kept[kept.length - 1] !== '') {
          kept.push('');
        }
        continue;
      }
      // 略去純頁碼行（例如 "- 12 -"、"3"）
      if (/^[-–—]?\s*\d{1,4}\s*[-–—]?$/.test(trimmed)) {
        continue;
      }
      kept.push(trimmed);
    }

    let joined = kept.join('\n').trim();
    // 修復英文跨行連字號斷詞
    joined = joined.replace(/([A-Za-z])-\n([a-z])/g, '$1$2');
    // 將單純段落內換行接順（保留雙換行段落邊界）
    const paragraphs = joined
      .split(/\n{2,}/)
      .map((para) =>
        para
          .replace(/([\u4e00-\u9fff，。！？；：、）】」』])\n([\u4e00-\u9fff（「『])/g, '$1$2')
          .replace(/([^\n])\n([^\n])/g, '$1 $2')
          .replace(/[ \t]{2,}/g, ' ')
          .trim()
      )
      .filter(Boolean);

    if (paragraphs.length > 0) {
      cleanedPages.push(paragraphs.join('\n\n'));
    }
  }

  return cleanedPages.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * 檢查 PDF 是否含足夠且乾淨的數位文字層（不需 OCR 即可直接抽字）
 */
export async function analyzePdfText(pdfBuffer) {
  try {
    const res = await extractText(new Uint8Array(pdfBuffer), { mergePages: false });
    const rawPages = Array.isArray(res?.text)
      ? res.text
      : typeof res?.text === 'string'
        ? [res.text]
        : [];
    const totalPages = Math.max(Number(res?.totalPages) || 0, rawPages.length);
    if (totalPages === 0 || rawPages.length === 0) {
      return { ok: true, totalPages, isDigital: false, cleanPages: 0, totalMeaningful: 0, text: '' };
    }

    const minPerPage = totalPages <= 1 ? 40 : 80;
    let cleanPages = 0;
    let totalMeaningful = 0;

    for (const pageText of rawPages) {
      const trimmed = String(pageText || '').trim();
      const meaningful = (trimmed.match(/[\u4e00-\u9fffA-Za-z0-9]/g) || []).length;
      const junk = (trimmed.match(/[\uFFFD\uE000-\uF8FF\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || [])
        .length;
      totalMeaningful += meaningful;
      const junkRatio = junk / Math.max(1, trimmed.length);
      if (meaningful >= minPerPage && junkRatio < 0.05) {
        cleanPages += 1;
      }
    }

    const minTotal = totalPages <= 1 ? 60 : 200;
    const isDigital = cleanPages / totalPages >= 0.75 && totalMeaningful >= minTotal;
    const text = isDigital ? cleanExtractedPages(rawPages) : '';

    return {
      ok: true,
      totalPages,
      isDigital: isDigital && text.length >= minTotal,
      cleanPages,
      totalMeaningful,
      text,
    };
  } catch (err) {
    return {
      ok: false,
      totalPages: 0,
      isDigital: false,
      cleanPages: 0,
      totalMeaningful: 0,
      text: '',
      error: err?.message || String(err),
    };
  }
}

/**
 * 依頁數切分 PDF 為每批最多 pagesPerBatch 頁（防止長篇掃描論文 OCR 輸出被截斷）
 */
export async function slicePdfPages(pdfBuffer, pagesPerBatch = DEFAULT_PAGES_PER_BATCH) {
  try {
    const srcDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const pageCount = srcDoc.getPageCount();
    if (pageCount <= 0) {
      return [{ startPage: 1, endPage: 1, totalPages: 1, buffer: pdfBuffer }];
    }
    if (pageCount <= pagesPerBatch) {
      return [{ startPage: 1, endPage: pageCount, totalPages: pageCount, buffer: pdfBuffer }];
    }

    const batches = [];
    for (let start = 0; start < pageCount; start += pagesPerBatch) {
      const end = Math.min(pageCount, start + pagesPerBatch);
      const indices = [];
      for (let p = start; p < end; p += 1) {
        indices.push(p);
      }
      const chunkDoc = await PDFDocument.create();
      const copied = await chunkDoc.copyPages(srcDoc, indices);
      for (const page of copied) {
        chunkDoc.addPage(page);
      }
      const bytes = await chunkDoc.save();
      batches.push({
        startPage: start + 1,
        endPage: end,
        totalPages: pageCount,
        buffer: Buffer.from(bytes),
      });
    }
    return batches;
  } catch {
    return [{ startPage: 1, endPage: 1, totalPages: 1, buffer: pdfBuffer }];
  }
}

/**
 * 使用 Gemini 多模態能力逐批 OCR 掃描版 PDF，轉為忠實乾淨的 Markdown 正文
 */
export async function ocrPdfWithGemini({
  ai,
  pdfBuffer,
  title = '',
  withRetry,
  model = DEFAULT_OCR_MODEL,
  fallbackModel = DEFAULT_OCR_FALLBACK_MODEL,
  pagesPerBatch = DEFAULT_PAGES_PER_BATCH,
}) {
  const runCall = async (fn, label) => {
    if (typeof withRetry === 'function') {
      return withRetry(fn, label);
    }
    return fn();
  };

  const batches = await slicePdfPages(pdfBuffer, pagesPerBatch);
  const totalPages = batches[0]?.totalPages || batches.length;
  const outputs = [];
  const modelChain = [model, fallbackModel].filter((m, idx, arr) => m && arr.indexOf(m) === idx);
  let activeModel = modelChain.find((m) => !exhaustedOcrModels.has(m));
  if (!activeModel) {
    const quotaErr = new Error('All configured OCR models exhausted daily quota (PerDay)');
    quotaErr.status = 429;
    throw quotaErr;
  }

  for (let i = 0; i < batches.length; i += 1) {
    const batch = batches[i];
    if (i > 0) {
      await sleep(BATCH_PACING_MS);
    }

    const batchLabel =
      batches.length > 1
        ? `OCR ${title || 'PDF'}（第 ${batch.startPage}-${batch.endPage}/${totalPages} 頁）`
        : `OCR ${title || 'PDF'}`;

    const requestPayload = (targetModel) => ({
      model: targetModel,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: batch.buffer.toString('base64'),
              },
            },
            { text: OCR_PROMPT },
          ],
        },
      ],
      config: {
        temperature: 0,
        maxOutputTokens: 8192,
      },
    });

    let response;
    while (true) {
      try {
        response = await runCall(
          () => ai.models.generateContent(requestPayload(activeModel)),
          batchLabel
        );
        break;
      } catch (err) {
        if (isModelNotFoundError(err) || isDailyQuotaExceededError(err)) {
          exhaustedOcrModels.add(activeModel);
          const nextModel = modelChain.find((m) => !exhaustedOcrModels.has(m));
          if (nextModel) {
            console.warn(
              `⚠️ OCR 模型 ${activeModel} 不可用或已達每日免費額度上限，本輪自動切換至備援模型 ${nextModel}（保留線上聊天備援模型不受影響）`
            );
            activeModel = nextModel;
            continue;
          }
        }
        throw err;
      }
    }

    const text = stripOuterCodeFence(response?.text || '');
    if (text) {
      outputs.push(text);
    }
  }

  return {
    text: outputs.join('\n\n').replace(/\n{3,}/g, '\n\n').trim(),
    pageCount: totalPages,
    modelUsed: activeModel,
    batchCount: batches.length,
  };
}

/**
 * 組合資源庫 PDF 的標準結構化 Markdown 文件
 */
export function buildResourcePdfMarkdown({ pdfMeta, bodyMarkdown, extractMethod, pageCount }) {
  const methodLabel = extractMethod === 'digital-text' ? '數位文字萃取' : 'Gemini OCR 轉錄';
  const yearMatch = String(pdfMeta?.dateHint || '').match(/^(\d{4})/);
  const yearLabel = yearMatch ? yearMatch[1] : '未知';
  const safeBody = String(bodyMarkdown || '').trim();
  const typeLabel = pdfMeta?.typeLabel || '關啟文資源庫 PDF';
  const authorLabel =
    pdfMeta?.authorLabel || '關啟文（香港性文化學會・關啟文論性倫理與世界觀資源庫）';
  const homeLabel = pdfMeta?.homeLabel || '資源庫主頁';
  const libraryUrl = pdfMeta?.libraryUrl || RESOURCE_LIBRARY_HOME;

  return [
    `# ${pdfMeta.title}`,
    `- 類型：${typeLabel}（${methodLabel}）`,
    `- 作者／來源：${authorLabel}`,
    `- 主題分類：${pdfMeta.section || pdfMeta.sourceLabel || '資源庫'}`,
    `- 參考年份：${yearLabel}`,
    `- 頁數：${pageCount > 0 ? `${pageCount} 頁` : '未知'}`,
    `- 原文網址：${pdfMeta.url}`,
    `- ${homeLabel}：${libraryUrl}`,
    '',
    safeBody || '（此文件未能萃取出文字內容，請點擊原文網址查閱原版 PDF。）',
    '',
  ].join('\n');
}

/**
 * 混合萃取入口：數位文字版直接本機抽字（0 次 API），掃描版才呼叫 Gemini 分頁 OCR
 */
export async function extractPdfToMarkdown({ ai, pdfBuffer, pdfMeta, withRetry }) {
  const analysis = await analyzePdfText(pdfBuffer);

  if (analysis.isDigital) {
    const markdown = buildResourcePdfMarkdown({
      pdfMeta,
      bodyMarkdown: analysis.text,
      extractMethod: 'digital-text',
      pageCount: analysis.totalPages,
    });
    return {
      markdown,
      extractMethod: 'digital-text',
      pageCount: analysis.totalPages,
      mdBytes: Buffer.byteLength(markdown, 'utf8'),
      modelUsed: null,
      batchCount: 0,
    };
  }

  const ocr = await ocrPdfWithGemini({
    ai,
    pdfBuffer,
    title: pdfMeta.title,
    withRetry,
  });
  const markdown = buildResourcePdfMarkdown({
    pdfMeta,
    bodyMarkdown: ocr.text,
    extractMethod: 'gemini-ocr',
    pageCount: analysis.totalPages || ocr.pageCount,
  });
  return {
    markdown,
    extractMethod: 'gemini-ocr',
    pageCount: analysis.totalPages || ocr.pageCount,
    mdBytes: Buffer.byteLength(markdown, 'utf8'),
    modelUsed: ocr.modelUsed,
    batchCount: ocr.batchCount,
  };
}
