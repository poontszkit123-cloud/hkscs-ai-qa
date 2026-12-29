export function setCorsHeaders(req, res) {
  const allowedConfig = (process.env.ALLOWED_ORIGINS || '*').trim();
  const origin = String(req.headers?.origin || '').trim();

  if (allowedConfig === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    const allowedList = allowedConfig
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (origin && allowedList.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
}

export function getRequestOrigin(req) {
  const configured = String(process.env.PUBLIC_ORIGIN || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured;
  }

  const rawProto = String(req.headers?.['x-forwarded-proto'] || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.headers?.['x-forwarded-host'] || req.headers?.host || 'localhost:3000')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (process.env.VERCEL === '1') {
    const isAllowedVercelHost =
      rawHost === 'hkscs-ai-qa.vercel.app' ||
      /^hkscs-ai-[a-z0-9-]+\.vercel\.app$/.test(rawHost);
    if (isAllowedVercelHost) {
      return `https://${rawHost}`;
    }
    return 'https://hkscs-ai-qa.vercel.app';
  }

  if (/^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }

  return 'https://hkscs-ai-qa.vercel.app';
}

function createPayloadTooLargeError(maxBytes) {
  const err = new Error(`請求內容超過大小上限（${maxBytes} bytes）。`);
  err.status = 413;
  return err;
}

export async function readJsonBody(req, { maxBytes = 32768 } = {}) {
  const limit = Math.max(256, Number(maxBytes) || 32768);

  if (req.body && typeof req.body === 'object') {
    const serialized = JSON.stringify(req.body);
    if (Buffer.byteLength(serialized, 'utf8') > limit) {
      throw createPayloadTooLargeError(limit);
    }
    return req.body;
  }

  if (typeof req.body === 'string' && req.body.trim()) {
    if (Buffer.byteLength(req.body, 'utf8') > limit) {
      throw createPayloadTooLargeError(limit);
    }
    return JSON.parse(req.body);
  }

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
    totalBytes += buf.length;
    if (totalBytes > limit) {
      throw createPayloadTooLargeError(limit);
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}
