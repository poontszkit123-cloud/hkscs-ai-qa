import crypto from 'node:crypto';
import { countQaLogs } from '../../src/supabase.js';

function verifyCronBearer(req) {
  const cronSecret = process.env.CRON_SECRET || '';
  if (!cronSecret) {
    return false;
  }
  const authHeader = String(req.headers?.authorization || '');
  const expected = `Bearer ${cronSecret}`;
  const a = Buffer.from(authHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: '不支援的請求方法。' });
    return;
  }

  // 強制驗證 CRON_SECRET（未設定或 Token 不符一律回傳 401）
  if (!verifyCronBearer(req)) {
    res.status(401).json({ error: '未授權的排程請求。' });
    return;
  }

  try {
    await countQaLogs({
      supabaseUrl: process.env.SUPABASE_URL || '',
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    });

    res.status(200).json({
      ok: true,
      region: process.env.VERCEL_REGION || 'local',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[/api/cron/keep-alive] Error:', err);
    res.status(500).json({
      ok: false,
      error: 'Supabase 保活查詢失敗。',
    });
  }
}
