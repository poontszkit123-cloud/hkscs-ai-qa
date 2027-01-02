import { waitUntil } from '@vercel/functions';
import { hashClientIp, requireAdminAuthAsync } from '../../src/admin-auth.js';
import { checkBurstRateLimit, getClientIp } from '../../src/rate-limit.js';
import {
  getAdminStats,
  getSessionThread,
  isValidSessionId,
  logAdminAuditEvent,
  queryQaLogs,
} from '../../src/supabase.js';

function scheduleAudit(promise) {
  try {
    if (typeof waitUntil === 'function') {
      waitUntil(promise);
      return;
    }
  } catch {}
  promise.catch(() => {});
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!(await requireAdminAuthAsync(req, res))) {
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: '僅支援 GET 請求。' });
    return;
  }

  const burst = await checkBurstRateLimit(req, {
    sessionId: 'admin-logs',
    limitPerMinute: 60,
  });
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSeconds));
    res.status(429).json({ error: '查詢過於頻繁，請稍候片刻再試。' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  try {
    const sessionId = typeof req.query?.session_id === 'string' ? req.query.session_id.trim() : '';
    if (sessionId) {
      if (!isValidSessionId(sessionId)) {
        res.status(400).json({ error: '對話編號格式不正確。' });
        return;
      }
      const messages = await getSessionThread({
        supabaseUrl,
        serviceRoleKey,
        sessionId,
      });
      scheduleAudit(
        logAdminAuditEvent({
          supabaseUrl,
          serviceRoleKey,
          action: 'view_thread',
          status: 'success',
          ipHash: hashClientIp(getClientIp(req)),
          detail: {
            sessionPrefix: sessionId.slice(0, 8),
            messageCount: messages.length,
          },
        })
      );
      res.status(200).json({ sessionId, messages });
      return;
    }

    const q = typeof req.query?.q === 'string' ? req.query.q : '';
    const from = typeof req.query?.from === 'string' ? req.query.from : '';
    const to = typeof req.query?.to === 'string' ? req.query.to : '';
    const month = typeof req.query?.month === 'string' ? req.query.month : '';
    const filter = typeof req.query?.filter === 'string' ? req.query.filter : 'all';
    const filters = req.query?.filters ?? '';
    const match = typeof req.query?.match === 'string' ? req.query.match : 'and';
    const page = Number(req.query?.page) || 1;
    const pageSize = Number(req.query?.pageSize) || 20;

    const [stats, listResult] = await Promise.all([
      getAdminStats({ supabaseUrl, serviceRoleKey }),
      queryQaLogs({
        supabaseUrl,
        serviceRoleKey,
        q,
        from,
        to,
        month,
        filter,
        filters,
        match,
        page,
        pageSize,
      }),
    ]);

    res.status(200).json({
      stats,
      logs: listResult.rows,
      pagination: {
        totalFiltered: listResult.totalFiltered,
        page: listResult.page,
        pageSize: listResult.pageSize,
        totalPages: listResult.totalPages,
      },
    });
  } catch (err) {
    console.error('[/api/admin/logs] Error:', err);
    res.status(500).json({
      error: '讀取問答紀錄時發生錯誤，請稍後再試。',
    });
  }
}
