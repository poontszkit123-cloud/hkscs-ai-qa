import crypto from 'node:crypto';
import { getRequestOrigin } from './http.js';
import { getAdminSecurityState } from './supabase.js';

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
 * 產生 HMAC-SHA256 簽章的 Session Token（含 sessionVersion，預設有效期 8 小時）
 */
export function createSessionToken(
  ttlSeconds = ADMIN_SESSION_TTL_SECONDS,
  { sessionVersion = 1 } = {}
) {
  const payload = {
    exp: Date.now() + ttlSeconds * 1000,
    sv: Math.max(1, Math.floor(Number(sessionVersion) || 1)),
    v: 2,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

/**
 * 驗證 Session Token 簽章與過期時間，成功時回傳解析後的 payload（含 sv）
 */
export function parseVerifiedSessionToken(token) {
  if (!process.env.ADMIN_PASSWORD || typeof token !== 'string') {
    return null;
  }
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) {
    return null;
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
      return null;
    }
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || Date.now() >= payload.exp) {
      return null;
    }
    return {
      exp: payload.exp,
      sv: Math.max(1, Math.floor(Number(payload.sv) || 1)),
    };
  } catch {
    return null;
  }
}

/**
 * 驗證 Session Token 簽章與過期時間（純同步檢查）
 */
export function verifySessionToken(token) {
  return Boolean(parseVerifiedSessionToken(token));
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

export function setAdminSessionCookie(req, res, { sessionVersion = 1 } = {}) {
  const token = createSessionToken(ADMIN_SESSION_TTL_SECONDS, { sessionVersion });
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

export function getAdminSessionPayload(req) {
  const cookies = parseCookies(req);
  const secureToken = cookies[ADMIN_SECURE_COOKIE_NAME];
  if (secureToken) {
    const parsed = parseVerifiedSessionToken(secureToken);
    if (parsed) return parsed;
  }
  if (!isSecureRequest(req)) {
    const devToken = cookies[ADMIN_COOKIE_NAME];
    return parseVerifiedSessionToken(devToken);
  }
  return null;
}

export function isAdminAuthenticated(req) {
  return Boolean(getAdminSessionPayload(req));
}

/**
 * 完整非同步驗證：同時核對 Cookie 簽章／效期與資料庫目前 session_version（支援即時強制踢出全部裝置，Fail-Closed）
 */
export async function isAdminAuthenticatedAsync(req) {
  const payload = getAdminSessionPayload(req);
  if (!payload) return false;

  const state = await getAdminSecurityState({
    supabaseUrl: process.env.SUPABASE_URL || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  });
  if (!state.ok) return false;
  return payload.sv === state.sessionVersion;
}

/**
 * 中介驗證（非同步版本）：核對簽章與 session_version，失效時回傳 401
 */
export async function requireAdminAuthAsync(req, res) {
  const ok = await isAdminAuthenticatedAsync(req);
  if (!ok) {
    res.status(401).json({ error: '未登入、登入已逾時或已被強制登出，請重新登入。' });
    return false;
  }
  return true;
}

/**
 * 中介驗證（同步相容版本）：未登入或 Cookie 無效時一律回傳 401 並回傳 false
 */
export function requireAdminAuth(req, res) {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: '未登入或登入已逾時，請重新登入。' });
    return false;
  }
  return true;
}
