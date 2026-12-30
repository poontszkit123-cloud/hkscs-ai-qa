import {
  ADMIN_SESSION_TTL_SECONDS,
  requireAdminAuth,
  verifyAdminSameOrigin,
} from '../../src/admin-auth.js';
import {
  getStaffSession,
  parseStaffAccessKeys,
  setStaffSessionCookie,
} from '../../src/tier-auth.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ error: '僅支援 POST 請求。' });
    return;
  }

  if (!requireAdminAuth(req, res)) {
    return;
  }

  if (!verifyAdminSameOrigin(req)) {
    res.status(403).json({ error: '不允許跨來源請求。' });
    return;
  }

  const existing = getStaffSession(req);
  let target = existing ? { keyId: existing.keyId, label: existing.label } : null;

  if (!target) {
    const keys = parseStaffAccessKeys();
    if (keys.length === 0) {
      res.status(500).json({ error: '伺服器尚未設定同工專用 Key（STAFF_ACCESS_KEYS）。' });
      return;
    }
    target = { keyId: keys[0].keyId, label: keys[0].label };
  }

  // 與後台登入工作時段一致（8 小時），避免公用電腦殘留 30 天高權限 Cookie
  setStaffSessionCookie(req, res, target, ADMIN_SESSION_TTL_SECONDS);

  res.status(200).json({
    ok: true,
    redirect: '/',
    label: target.label,
  });
}
