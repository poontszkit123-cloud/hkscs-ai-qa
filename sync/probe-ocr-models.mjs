import 'dotenv/config';
import { PDFDocument } from 'pdf-lib';

const PRIORITY_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemma-4-31b-it',
  'gemma-4-26b-a4b-it',
];

const INCLUDE_PATTERN = /^(gemini-(3|4|helium)|gemma-4)/i;
const EXCLUDE_PATTERN =
  /(tts|image|audio|live|embedding|transcribe|decision|lyria|genie|veo|imagen|robotics|computer|research|antigravity|exp)/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function buildProbePdfBase64() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([360, 120]);
  page.drawText('HKSCS OCR Probe 2026', { x: 24, y: 60, size: 18 });
  const bytes = await doc.save();
  return Buffer.from(bytes).toString('base64');
}

function extractQuotaInfo(errJson) {
  const details = Array.isArray(errJson?.error?.details) ? errJson.error.details : [];
  let quotaId = '-';
  let quotaValue = '-';
  let retry = '-';

  for (const d of details) {
    if (d?.['@type']?.includes('QuotaFailure') && Array.isArray(d.violations) && d.violations[0]) {
      quotaId = d.violations[0].quotaId || '-';
      quotaValue = d.violations[0].quotaValue ?? '-';
    }
    if (d?.['@type']?.includes('RetryInfo') && d.retryDelay) {
      retry = d.retryDelay;
    }
  }

  return { quotaId, quotaValue, retry };
}

async function discoverCandidates(apiKey) {
  const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
    headers: { 'x-goog-api-key': apiKey },
  });

  if (!listRes.ok) {
    const body = await listRes.text().catch(() => '');
    console.log(
      `LIST_ERR | HTTP ${listRes.status} | ${body.replace(/\s+/g, ' ').slice(0, 240)}`
    );
    return [...PRIORITY_MODELS];
  }

  const data = await listRes.json();
  const discovered = (Array.isArray(data?.models) ? data.models : [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((name) => INCLUDE_PATTERN.test(name) && !EXCLUDE_PATTERN.test(name));

  const seen = new Set();
  const ordered = [];
  for (const name of [...PRIORITY_MODELS, ...discovered]) {
    if (!name || seen.has(name)) continue;
    seen.add(name);
    ordered.push(name);
  }
  return ordered;
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error('缺少 GEMINI_API_KEY 環境變數，無法實測模型。');
    process.exit(1);
  }

  const pdfBase64 = await buildProbePdfBase64();
  const candidates = await discoverCandidates(apiKey);
  console.log(`CANDIDATES (${candidates.length}): ${JSON.stringify(candidates)}`);

  const available = [];

  for (let i = 0; i < candidates.length; i += 1) {
    const model = candidates[i];
    if (i > 0) await sleep(600);

    const startedAt = Date.now();
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    inlineData: {
                      mimeType: 'application/pdf',
                      data: pdfBase64,
                    },
                  },
                  {
                    text: 'Extract all visible text from this PDF verbatim.',
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0,
              maxOutputTokens: 64,
            },
          }),
        }
      );

      const elapsed = Date.now() - startedAt;
      const json = await res.json().catch(() => ({}));

      if (res.ok) {
        const text = (json?.candidates?.[0]?.content?.parts || [])
          .map((p) => (typeof p?.text === 'string' ? p.text : ''))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 120);
        console.log(`OK   | ${model} | ${elapsed}ms | text=${text}`);
        available.push(model);
      } else {
        const { quotaId, quotaValue, retry } = extractQuotaInfo(json);
        const msg = String(json?.error?.message || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 160);
        console.log(
          `FAIL | ${model} | HTTP ${res.status} | quotaId=${quotaId} | quotaValue=${quotaValue} | retry=${retry} | msg=${msg}`
        );
      }
    } catch (err) {
      const elapsed = Date.now() - startedAt;
      const msg = String(err?.message || err)
        .replace(/\s+/g, ' ')
        .slice(0, 160);
      console.log(`FAIL | ${model} | NETWORK ${elapsed}ms | msg=${msg}`);
    }
  }

  console.log(`AVAILABLE_PDF_OCR_MODELS: ${JSON.stringify(available)}`);
}

main().catch((err) => {
  console.error('PROBE_ERROR:', err?.message || err);
  process.exit(0);
});
