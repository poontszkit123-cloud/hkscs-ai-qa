import { countQaLogs } from '../../src/supabase.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: '不支援的請求方法。' });
    return;
  }

  const cronSecret = process.env.CRON_SECRET || '';
  if (cronSecret) {
    const authHeader = String(req.headers?.authorization || '');
    if (authHeader !== `Bearer ${cronSecret}`) {
      res.status(401).json({ error: '未授權的排程請求。' });
      return;
    }
  }

  try {
    const count = await countQaLogs({
      supabaseUrl: process.env.SUPABASE_URL || '',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    });

    res.status(200).json({
      ok: true,
      count,
      region: process.env.VERCEL_REGION || 'local',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[/api/cron/keep-alive] Error:', err);
    res.status(500).json({
      ok: false,
      error: 'Supabase 保活查詢失敗。',
      detail: err?.message || String(err),
    });
  }
}
