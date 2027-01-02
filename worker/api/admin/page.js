import crypto from 'node:crypto';
import { isAdminAuthenticatedAsync } from '../../src/admin-auth.js';
import { renderAdminPage } from '../../src/admin-ui.js';
import { isTotpEnabled } from '../../src/totp.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: '不支援的請求方法。' });
    return;
  }

  const nonce = crypto.randomBytes(16).toString('base64');
  const authenticated = await isAdminAuthenticatedAsync(req);
  const totpEnabled = isTotpEnabled();

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`
  );
  res.status(200).send(renderAdminPage({ authenticated, nonce, totpEnabled }));
}
