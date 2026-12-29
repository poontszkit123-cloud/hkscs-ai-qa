import { renderStandalonePage } from '../src/ui.js';

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: '不支援的請求方法。' });
    return;
  }

  const isEmbed = req.query?.embed === '1';
  const html = renderStandalonePage({ isEmbed });

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https://blog.scs.org.hk https://*.scs.org.hk"
  );
  res.status(200).send(html);
}
