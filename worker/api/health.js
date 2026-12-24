import { setCorsHeaders } from '../src/http.js';

export default function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  const hasStore = Boolean(process.env.FILE_SEARCH_STORE_NAME);
  const hasSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

  res.status(200).json({
    ok: true,
    configured: hasApiKey && hasStore,
    model,
    fallbackModel,
    storeConfigured: hasStore,
    supabaseConfigured: hasSupabase,
    region: process.env.VERCEL_REGION || 'local',
    rateLimitPerHour: Number(process.env.RATE_LIMIT_PER_HOUR) || 25,
    timestamp: new Date().toISOString(),
  });
}
