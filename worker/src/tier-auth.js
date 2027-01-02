import crypto from 'node:crypto';
import { parseCookies } from './admin-auth.js';
import { getAdminSecurityState } from './supabase.js';

export const STAFF_COOKIE_NAME = 'hkscs_staff_tier';
export const STAFF_COOKIE_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 日
export const VISITOR_COOKIE_NAME = 'hkscs_visitor_id';
export const VISITOR_COOKIE_TTL_SECONDS = 90 * 24 * 60 * 60; // 90 日

export const TIER_CONFIG = {
  public: {
    dailyLimit: 20,
    ipSoftLimit: 80,
    maxChars: 600,
    topK: 4,
  },
  staff: {
    dailyLimit: 150,
    ipSoftLimit: 0,
    maxChars: 2500,
    topK: 7,
  },
};

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex');
}

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();
}

function getTierSigningSecret() {
  const dedicated = String(process.env.SESSION_SIGNING_SECRET || '').trim();
  if (dedicated) {
    return sha256Buffer(`hkscs-tier-cookie-v2:${dedicated}`);
  }
  const adminPw = process.env.ADMIN_PASSWORD || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const staffKeys = process.env.STAFF_ACCESS_KEYS || '';
  return sha256Buffer(`hkscs-tier-cookie-v1:${adminPw}:${serviceKey}:${staffKeys}`);
}

function isSecureRequest(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return proto === 'https' || process.env.VERCEL === '1';
}

export function appendSetCookie(res, cookieStr) {
  const existing = res.getHeader?.('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

/**
 * 解析 STAFF_ACCESS_KEYS（格式：KEY1:標籤1,KEY2:標籤2）
 */
export function parseStaffAccessKeys() {
  const raw = String(process.env.STAFF_ACCESS_KEYS || '').trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const colonIdx = entry.indexOf(':');
      const key = (colonIdx === -1 ? entry : entry.slice(0, colonIdx)).trim();
      const label = (colonIdx === -1 ? '同工' : entry.slice(colonIdx + 1)).trim() || '同工';
      if (!key) return null;
      return {
        key,
        keyId: sha256Hex(`staff-key:${key}`).slice(0, 12),
        label: label.slice(0, 32),
      };
    })
    .filter(Boolean);
}

/**
 * 常數時間比對同工專用 Key（絕不於前端硬編碼或回傳明文 Key）
 */
export function verifyStaffAccessKey(inputKey) {
  const candidate = typeof inputKey === 'string' ? inputKey.trim() : '';
  if (!candidate) return { valid: false };
  const keys = parseStaffAccessKeys();
  if (keys.length === 0) return { valid: false };

  const candidateHash = sha256Buffer(candidate);
  let matched = null;
  for (const entry of keys) {
    const expectedHash = sha256Buffer(entry.key);
    if (crypto.timingSafeEqual(candidateHash, expectedHash)) {
      matched = { valid: true, keyId: entry.keyId, label: entry.label };
    }
  }
  return matched || { valid: false };
}

export function createStaffToken(
  { keyId, label, adminSessionVersion = null },
  ttlSeconds = STAFF_COOKIE_TTL_SECONDS
) {
  const payload = {
    kid: String(keyId || ''),
    lbl: String(label || '同工').slice(0, 32),
    exp: Date.now() + ttlSeconds * 1000,
    ...(Number.isInteger(adminSessionVersion) && adminSessionVersion > 0
      ? { asv: adminSessionVersion }
      : {}),
    v: 1,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTierSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyStaffToken(token) {
  if (typeof token !== 'string' || !token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  try {
    const expectedSig = crypto
      .createHmac('sha256', getTierSigningSecret())
      .update(payloadB64)
      .digest();
    const providedSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || Date.now() >= payload.exp) {
      return null;
    }

    const keys = parseStaffAccessKeys();
    const active = keys.find((entry) => entry.keyId === payload.kid);
    if (!active) return null;

    return {
      tier: 'staff',
      keyId: active.keyId,
      label: active.label,
      adminSessionVersion:
        Number.isInteger(payload.asv) && payload.asv > 0 ? payload.asv : null,
    };
  } catch {
    return null;
  }
}

export function getStaffSession(req) {
  const cookies = parseCookies(req);
  const token = cookies[STAFF_COOKIE_NAME];
  return verifyStaffToken(token);
}

/**
 * 檢查有效的同工 Session：若該 Cookie 由 /admin 一鍵進入簽發（含 adminSessionVersion），
 * 會即時比對 admin_security_state.session_version，確保「強制踢出全部裝置」同步撤銷。
 */
export async function getActiveStaffSession(req) {
  const session = getStaffSession(req);
  if (!session) return null;
  if (session.adminSessionVersion !== null) {
    const state = await getAdminSecurityState({
      supabaseUrl: process.env.SUPABASE_URL || '',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    });
    if (!state.ok || session.adminSessionVersion !== state.sessionVersion) {
      return null;
    }
  }
  return session;
}

export function setStaffSessionCookie(
  req,
  res,
  { keyId, label, adminSessionVersion = null },
  ttlSeconds = STAFF_COOKIE_TTL_SECONDS
) {
  const ttl = Math.max(60, Math.floor(Number(ttlSeconds) || STAFF_COOKIE_TTL_SECONDS));
  const token = createStaffToken({ keyId, label, adminSessionVersion }, ttl);
  const parts = [
    `${STAFF_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${ttl}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  appendSetCookie(res, parts.join('; '));
  return token;
}

export function clearStaffSessionCookie(req, res) {
  const parts = [
    `${STAFF_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  appendSetCookie(res, parts.join('; '));
}

function signVisitorId(uuid) {
  return crypto
    .createHmac('sha256', getTierSigningSecret())
    .update(`visitor:${uuid}`, 'utf8')
    .digest('base64url')
    .slice(0, 22);
}

function verifyVisitorCookie(rawValue) {
  if (typeof rawValue !== 'string' || !rawValue) return null;
  const dotIdx = rawValue.indexOf('.');
  if (dotIdx <= 0 || dotIdx === rawValue.length - 1) return null;
  const uuid = rawValue.slice(0, dotIdx);
  const sig = rawValue.slice(dotIdx + 1);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid)) {
    return null;
  }
  const expected = signVisitorId(uuid.toLowerCase());
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return uuid.toLowerCase();
}

export function getOrIssueVisitorId(req, res) {
  const cookies = parseCookies(req);
  const existing = verifyVisitorCookie(cookies[VISITOR_COOKIE_NAME]);
  if (existing) {
    return { visitorId: existing, isNew: false };
  }

  const created = crypto.randomUUID();
  const token = `${created}.${signVisitorId(created)}`;
  const parts = [
    `${VISITOR_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${VISITOR_COOKIE_TTL_SECONDS}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  appendSetCookie(res, parts.join('; '));
  return { visitorId: created, isNew: true };
}

export const FEEDBACK_TOKEN_TTL_SECONDS = 24 * 60 * 60; // 24 小時

const FEEDBACK_UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * 簽發回覆回饋專用 HMAC Token（綁定 qa_logs.id 與 session_id，防止偽造或篡改他人紀錄）
 */
export function createFeedbackToken({ logId, sessionId }, ttlSeconds = FEEDBACK_TOKEN_TTL_SECONDS) {
  const lid = String(logId || '').trim().toLowerCase();
  const sid = String(sessionId || '').trim().toLowerCase();
  if (!FEEDBACK_UUID_V4_RE.test(lid) || !FEEDBACK_UUID_V4_RE.test(sid)) {
    return null;
  }
  const payload = {
    lid,
    sid,
    exp: Date.now() + ttlSeconds * 1000,
    v: 1,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTierSigningSecret())
    .update(`feedback:${payloadB64}`, 'utf8')
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

/**
 * 驗證回覆回饋 Token（常數時間比對 HMAC 簽章與有效期限）
 */
export function verifyFeedbackToken(token) {
  if (typeof token !== 'string' || !token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  try {
    const expectedSig = crypto
      .createHmac('sha256', getTierSigningSecret())
      .update(`feedback:${payloadB64}`, 'utf8')
      .digest();
    const providedSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || Date.now() >= payload.exp) {
      return null;
    }
    const lid = typeof payload.lid === 'string' ? payload.lid.trim().toLowerCase() : '';
    const sid = typeof payload.sid === 'string' ? payload.sid.trim().toLowerCase() : '';
    if (!FEEDBACK_UUID_V4_RE.test(lid) || !FEEDBACK_UUID_V4_RE.test(sid)) {
      return null;
    }
    return { logId: lid, sessionId: sid };
  } catch {
    return null;
  }
}
