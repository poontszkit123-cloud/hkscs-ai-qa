import crypto from 'node:crypto';
import { getRequestOrigin } from './http.js';

export const ADMIN_COOKIE_NAME = 'hkscs_admin_session';
export const ADMIN_SECURE_COOKIE_NAME = '__Host-hkscs_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 28800; // 8 小時工作時段

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();
}

function getSigningSecret() {
  const dedicated = String(process.env.SESSION_SIGNING_SECRET || '').trim();
  if (dedicated) {
    return sha256Buffer(`hkscs-admin-cookie-v2:${dedicated}`);
  }
  const adminPw = process.env.ADMIN_PASSWORD || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return sha256Buffer(`hkscs-admin-cookie-v1:${adminPw}:${serviceKey}`);
}

function appendCookieHeader(res, cookieList) {
  const list = Array.isArray(cookieList) ? cookieList : [cookieList];
  const existing = res.getHeader?.('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', list.length === 1 ? list[0] : list);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, ...list]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), ...list]);
  }
}

/**
 * 以含秘密鹽值的 SHA-256 雜湊客戶端 IP（供資料庫防爆破統計，不存明文 IP）
 */
export function hashClientIp(ip) {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`ip:${String(ip || 'unknown')}`, 'utf8')
    .digest('hex');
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
 * 產生 HMAC-SHA256 簽章的 Session Token（預設有效期 8 小時）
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

/**
 * 同源 CSRF 防護：要求請求帶 Origin 或 Referer，且必須與本服務來源完全一致
 */
export function verifyAdminSameOrigin(req, { requireHeader = true } = {}) {
  const expectedOrigin = getRequestOrigin(req).toLowerCase();
  const originHeader = String(req?.headers?.origin || '').trim();
  if (originHeader) {
    try {
      return new URL(originHeader).origin.toLowerCase() === expectedOrigin;
    } catch {
      return false;
    }
  }

  const refererHeader = String(req?.headers?.referer || '').trim();
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin.toLowerCase() === expectedOrigin;
    } catch {
      return false;
    }
  }

  return !requireHeader;
}

export function setAdminSessionCookie(req, res) {
  const token = createSessionToken(ADMIN_SESSION_TTL_SECONDS);
  const secure = isSecureRequest(req);
  const cookieName = secure ? ADMIN_SECURE_COOKIE_NAME : ADMIN_COOKIE_NAME;
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${ADMIN_SESSION_TTL_SECONDS}`,
  ];
  if (secure) {
    parts.push('Secure');
  }
  appendCookieHeader(res, parts.join('; '));
  return token;
}

export function clearAdminSessionCookie(req, res) {
  const secure = isSecureRequest(req);
  const cookiesToClear = [];
  if (secure) {
    cookiesToClear.push(
      `${ADMIN_SECURE_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0; Secure`
    );
    cookiesToClear.push(
      `${ADMIN_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0; Secure`
    );
  } else {
    cookiesToClear.push(
      `${ADMIN_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`
    );
  }
  appendCookieHeader(res, cookiesToClear);
}

export function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  const secureToken = cookies[ADMIN_SECURE_COOKIE_NAME];
  if (secureToken && verifySessionToken(secureToken)) {
    return true;
  }
  if (!isSecureRequest(req)) {
    const devToken = cookies[ADMIN_COOKIE_NAME];
    return verifySessionToken(devToken);
  }
  return false;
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
