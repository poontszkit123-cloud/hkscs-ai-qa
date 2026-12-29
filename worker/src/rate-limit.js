const hourlyBuckets = new Map();
const minuteBuckets = new Map();

function pruneOldBuckets(buckets, currentBucket) {
  if (buckets.size < 500) return;
  for (const [key, entry] of buckets.entries()) {
    if (entry.bucket < currentBucket) {
      buckets.delete(key);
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
  // 優先信任平台層覆寫的真實客戶端 IP 標頭，避免客戶端偽造 X-Forwarded-For 左側值
  const vercelIp = getHeader(req, 'x-vercel-forwarded-for');
  if (vercelIp) return vercelIp.split(',')[0].trim();

  const cfIp = getHeader(req, 'cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const realIp = getHeader(req, 'x-real-ip');
  if (realIp) return realIp.trim();

  const xff = getHeader(req, 'x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();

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

  pruneOldBuckets(hourlyBuckets, hourBucket);
  hourlyBuckets.set(key, { count: count + 1, bucket: hourBucket });

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - (count + 1)),
    resetAt,
    retryAfterSeconds,
  };
}

/**
 * 輕量記憶體每分鐘突發防狂刷限流（同時依 IP 與 sessionId 計數）
 */
export async function checkBurstRateLimit(req, { sessionId = '', limitPerMinute = 10 } = {}) {
  const limit = Math.max(1, Number(limitPerMinute) || 10);
  const ip = getClientIp(req);
  const now = Date.now();
  const minuteBucket = Math.floor(now / 60000);
  const resetAt = (minuteBucket + 1) * 60000;
  const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

  const ipKey = `ip:${ip}:${minuteBucket}`;
  const sid = typeof sessionId === 'string' && sessionId.trim() ? sessionId.trim() : '';
  const sidKey = sid ? `sid:${sid}:${minuteBucket}` : '';

  const ipCount = minuteBuckets.get(ipKey)?.bucket === minuteBucket ? minuteBuckets.get(ipKey).count : 0;
  const sidCount = sidKey && minuteBuckets.get(sidKey)?.bucket === minuteBucket ? minuteBuckets.get(sidKey).count : 0;
  const maxCurrent = Math.max(ipCount, sidCount);

  if (maxCurrent >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  pruneOldBuckets(minuteBuckets, minuteBucket);
  minuteBuckets.set(ipKey, { count: ipCount + 1, bucket: minuteBucket });
  if (sidKey) {
    minuteBuckets.set(sidKey, { count: sidCount + 1, bucket: minuteBucket });
  }

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - (maxCurrent + 1)),
    resetAt,
    retryAfterSeconds,
  };
}
