import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'hkscs_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 86400; // 24 小時

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();
}

function getSigningSecret() {
  const adminPw = process.env.ADMIN_PASSWORD || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return sha256Buffer(`hkscs-admin-cookie-v1:${adminPw}:${serviceKey}`);
}

/**
 * 以時間恆定方式比對後台密碼（未設定 ADMIN_PASSWORD 時一律拒絕登入）
 */
export function verifyAdminPassword(inputPassword) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || typeof inputPassword !== 'string' || !inputPassword) {
    return false;
  }
  const a = sha256Buffer(inputPassword);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

/**
 * 產生 HMAC-SHA256 簽章的 Session Token（預設有效期 24 小時）
 */
export function createSessionToken(ttlSeconds = ADMIN_SESSION_TTL_SECONDS) {
  const payload = {
    exp: Date.now() + ttlSeconds * 1000,
    v: 1,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

/**
 * 驗證 Session Token 簽章與過期時間
 */
export function verifySessionToken(token) {
  if (!process.env.ADMIN_PASSWORD || typeof token !== 'string') {
    return false;
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) {
    return false;
  }
  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payloadB64)
      .digest();
    const providedSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== providedSig.length) {
      return false;
    }
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) {
      return false;
    }
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number') {
      return false;
    }
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
}

export function parseCookies(req) {
  const raw = String(req?.headers?.cookie || '');
  const cookies = {};
  if (!raw) return cookies;
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function isSecureRequest(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return proto === 'https' || process.env.VERCEL === '1';
}

export function setAdminSessionCookie(req, res) {
  const token = createSessionToken(ADMIN_SESSION_TTL_SECONDS);
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${ADMIN_SESSION_TTL_SECONDS}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
  return token;
}

export function clearAdminSessionCookie(req, res) {
  const parts = [
    `${ADMIN_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  const token = cookies[ADMIN_COOKIE_NAME];
  return verifySessionToken(token);
}

/**
 * 中介驗證：未登入或 Cookie 無效時一律回傳 401 並回傳 false
 */
export function requireAdminAuth(req, res) {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: '未登入或登入已逾時，請重新登入。' });
    return false;
  }
  return true;
}
