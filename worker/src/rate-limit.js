const hourlyBuckets = new Map();

function pruneOldBuckets(currentHourBucket) {
  if (hourlyBuckets.size < 500) return;
  for (const [key, entry] of hourlyBuckets.entries()) {
    if (entry.bucket < currentHourBucket) {
      hourlyBuckets.delete(key);
    }
  }
}

function getHeader(req, name) {
  if (!req?.headers) return '';
  if (typeof req.headers.get === 'function') {
    return req.headers.get(name) || '';
  }
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0] || '';
  return String(val || '');
}

export function getClientIp(req) {
  const xff = getHeader(req, 'x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();

  const realIp = getHeader(req, 'x-real-ip');
  if (realIp) return realIp.trim();

  const vercelIp = getHeader(req, 'x-vercel-forwarded-for');
  if (vercelIp) return vercelIp.split(',')[0].trim();

  const cfIp = getHeader(req, 'cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  return req?.socket?.remoteAddress || 'local-dev';
}

/**
 * 輕量記憶體每小時 IP 限流（零額外資料庫／KV 費用，相容 Vercel Serverless 與本機）
 */
export async function checkRateLimit(req, limitPerHour = 25) {
  const limit = Math.max(1, Number(limitPerHour) || 25);
  const ip = getClientIp(req);
  const now = Date.now();
  const hourBucket = Math.floor(now / 3600000);
  const resetAt = (hourBucket + 1) * 3600000;
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

  const key = `${ip}:${hourBucket}`;
  const entry = hourlyBuckets.get(key);
  const count = entry && entry.bucket === hourBucket ? entry.count : 0;

  if (count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  pruneOldBuckets(hourBucket);
  hourlyBuckets.set(key, { count: count + 1, bucket: hourBucket });

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - (count + 1)),
    resetAt,
    retryAfterSeconds,
  };
}
