import crypto from 'node:crypto';

export const TOTP_PERIOD_SECONDS = 30;
export const TOTP_DIGITS = 6;

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function isTotpEnabled() {
  return Boolean(String(process.env.ADMIN_TOTP_SECRET || '').trim());
}

/**
 * 依 RFC 4648 解碼 Base32 金鑰為 Buffer（自動忽略空白、連字號與填充 =）
 */
export function base32ToBuffer(secret) {
  const cleaned = String(secret || '')
    .toUpperCase()
    .replace(/[\s-]+/g, '')
    .replace(/=+$/, '');
  if (!cleaned || /[^A-Z2-7]/.test(cleaned)) {
    return null;
  }

  let bits = 0;
  let value = 0;
  const bytes = [];

  for (let i = 0; i < cleaned.length; i += 1) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  if (bytes.length < 10) {
    return null;
  }
  return Buffer.from(bytes);
}

/**
 * 產生高強度隨機 Base32 TOTP 金鑰（預設 20 bytes = 160-bit，符合 RFC 6238 建議）
 */
export function generateTotpSecretBase32(numBytes = 20) {
  const buf = crypto.randomBytes(numBytes);
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

/**
 * RFC 4226 HOTP（HMAC-SHA1，標準 Google Authenticator 預設規格）
 */
export function generateHotp(secretBuf, counter, digits = TOTP_DIGITS) {
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter), 0);

  const digest = crypto.createHmac('sha1', secretBuf).update(counterBuf).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binCode =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);

  const mod = 10 ** digits;
  return String(binCode % mod).padStart(digits, '0');
}

/**
 * 計算指定時間的 6 位數 TOTP 驗證碼
 */
export function generateTotpCode(
  secret,
  { nowMs = Date.now(), period = TOTP_PERIOD_SECONDS, digits = TOTP_DIGITS } = {}
) {
  const secretBuf = base32ToBuffer(secret);
  if (!secretBuf) return null;
  const step = Math.floor(nowMs / 1000 / period);
  return generateHotp(secretBuf, step, digits);
}

/**
 * 驗證 6 位數 TOTP（常數時間比對 + ±1 時段容錯 + 防重放檢查）
 */
export function verifyTotpCode({
  secret,
  code,
  nowMs = Date.now(),
  window = 1,
  period = TOTP_PERIOD_SECONDS,
  lastUsedStep = 0,
}) {
  const normalizedCode = String(code || '').replace(/[\s-]+/g, '');
  if (!/^\d{6}$/.test(normalizedCode)) {
    return { valid: false, replayed: false, step: null };
  }

  const secretBuf = base32ToBuffer(secret);
  if (!secretBuf) {
    return { valid: false, replayed: false, step: null };
  }

  const currentStep = Math.floor(nowMs / 1000 / period);
  const providedBuf = Buffer.from(normalizedCode, 'utf8');
  let matchedStep = null;

  for (let delta = -window; delta <= window; delta += 1) {
    const candidateStep = currentStep + delta;
    if (candidateStep < 0) continue;
    const expected = generateHotp(secretBuf, candidateStep, TOTP_DIGITS);
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      matchedStep = candidateStep;
    }
  }

  if (matchedStep === null) {
    return { valid: false, replayed: false, step: null };
  }

  if (matchedStep <= Number(lastUsedStep || 0)) {
    return { valid: false, replayed: true, step: matchedStep };
  }

  return { valid: true, replayed: false, step: matchedStep };
}

/**
 * 產生標準 otpauth:// URI（相容 Google Authenticator、1Password、Apple 密碼等）
 */
export function buildOtpAuthUri({
  secret,
  accountName = 'admin',
  issuer = 'HKSCS AI Admin',
} = {}) {
  const cleanSecret = String(secret || '').toUpperCase().replace(/[\s-]+/g, '');
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}`;
  const params = new URLSearchParams({
    secret: cleanSecret,
    issuer,
    algorithm: 'SHA1',
    digits: String(TOTP_DIGITS),
    period: String(TOTP_PERIOD_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}
