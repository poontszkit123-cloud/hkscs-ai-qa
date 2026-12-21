import { getRequestOrigin, setCorsHeaders } from '../src/http.js';
import { renderEmbedScript } from '../src/ui.js';

export default function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: '不支援的請求方法。' });
    return;
  }

  const origin = getRequestOrigin(req);
  const script = renderEmbedScript(origin);

  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.status(200).send(script);
}
