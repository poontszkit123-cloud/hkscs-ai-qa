import { setCorsHeaders } from '../src/http.js';

export default function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  const hasStore = Boolean(process.env.FILE_SEARCH_STORE_NAME);

  res.status(200).json({
    ok: true,
    configured: hasApiKey && hasStore,
    region: process.env.VERCEL_REGION || 'local',
    timestamp: new Date().toISOString(),
  });
}
