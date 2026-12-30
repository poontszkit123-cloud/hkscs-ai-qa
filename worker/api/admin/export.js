import ExcelJS from 'exceljs';
import { requireAdminAuth } from '../../src/admin-auth.js';
import { checkBurstRateLimit } from '../../src/rate-limit.js';
import { queryAllQaLogsForExport } from '../../src/supabase.js';

function formatHktDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return `${map.year}-${map.month}-${map.day} ${hour}:${map.minute}:${map.second}`;
}

function getHktDateStamp() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function formatSourcesCell(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  return sources
    .map((s) => {
      const title = String(s?.title || '').trim();
      const url = String(s?.url || '').trim();
      if (title && url) return `${title} (${url})`;
      return title || url;
    })
    .filter(Boolean)
    .join('\n');
}

function formatGuardrailFlag(flag) {
  if (flag === 'injection_attempt') return '疑似誘導攔截';
  if (flag === 'off_topic') return '離題拒答';
  return '正常';
}

function formatFeedback(fb) {
  if (fb === 'up') return '有幫助';
  if (fb === 'down') return '待改善';
  return '';
}

function formatQuestionSource(src) {
  if (src === 'followup') return '延伸追問';
  if (src === 'starter') return '常見問題';
  return '手動輸入';
}

/**
 * 防範 Excel 公式注入（CSV / Formula Injection）：
 * 凡以 = + - @ \t \r 開頭的字串皆加上前導單引號強制視為純文字
 */
export function sanitizeExcelCell(value) {
  const s = String(value ?? '');
  if (!s) return '';
  if (/^[\s]*[=+\-@\t\r]/.test(s)) {
    return `'${s}`;
  }
  return s;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!requireAdminAuth(req, res)) {
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: '僅支援 GET 請求。' });
    return;
  }

  const burst = await checkBurstRateLimit(req, {
    sessionId: 'admin-export',
    limitPerMinute: 5,
  });
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSeconds));
    res.status(429).json({ error: '匯出過於頻繁，請稍候片刻再試。' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  const q = typeof req.query?.q === 'string' ? req.query.q : '';
  const from = typeof req.query?.from === 'string' ? req.query.from : '';
  const to = typeof req.query?.to === 'string' ? req.query.to : '';
  const filter = typeof req.query?.filter === 'string' ? req.query.filter : 'all';

  try {
    const rows = await queryAllQaLogsForExport({
      supabaseUrl,
      serviceRoleKey,
      q,
      from,
      to,
      filter,
      maxRows: 5000,
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = '香港性文化學會 AI 性博士';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('問答紀錄', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    sheet.columns = [
      { header: '時間 (HKT)', key: 'created_at', width: 20 },
      { header: '對話編號', key: 'session_id', width: 38 },
      { header: '回合', key: 'turn_number', width: 8 },
      { header: '個人問題累計', key: 'personal_turn_count', width: 14 },
      { header: '用戶問題', key: 'question', width: 42 },
      { header: 'AI 回覆摘要', key: 'answer_summary', width: 52 },
      { header: '引用文章', key: 'sources', width: 44 },
      { header: '屬個人問題', key: 'is_personal', width: 12 },
      { header: '觸發轉介同工', key: 'handoff_triggered', width: 14 },
      { header: '防護標記', key: 'guardrail_flag', width: 16 },
      { header: '用戶回饋', key: 'feedback', width: 12 },
      { header: '用戶身份', key: 'user_tier', width: 12 },
      { header: '提問來源', key: 'question_source', width: 12 },
      { header: '輸入 Tokens', key: 'input_tokens', width: 13 },
      { header: '輸出 Tokens', key: 'output_tokens', width: 13 },
      { header: '使用模型', key: 'model_used', width: 24 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.height = 26;
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Microsoft JhengHei', size: 11 };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0D7496' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    });

    for (const r of rows) {
      const added = sheet.addRow({
        created_at: formatHktDateTime(r.created_at),
        session_id: sanitizeExcelCell(r.session_id || ''),
        turn_number: Number(r.turn_number) || 1,
        personal_turn_count: Number(r.personal_turn_count) || 0,
        question: sanitizeExcelCell(r.question || ''),
        answer_summary: sanitizeExcelCell(r.answer_summary || ''),
        sources: sanitizeExcelCell(formatSourcesCell(r.sources)),
        is_personal: r.is_personal ? '是' : '否',
        handoff_triggered: r.handoff_triggered ? '是' : '否',
        guardrail_flag: formatGuardrailFlag(r.guardrail_flag),
        feedback: formatFeedback(r.feedback),
        user_tier: r.user_tier === 'staff' ? '同工' : '公眾',
        question_source: formatQuestionSource(r.question_source),
        input_tokens: Math.max(0, Number(r.input_tokens) || 0),
        output_tokens: Math.max(0, Number(r.output_tokens) || 0),
        model_used: sanitizeExcelCell(r.model_used || ''),
      });
      added.eachCell((cell, colNumber) => {
        cell.font = { name: 'Microsoft JhengHei', size: 10.5 };
        cell.alignment = {
          vertical: 'top',
          horizontal: [3, 4, 8, 9, 10, 11, 12, 13, 14, 15].includes(colNumber) ? 'center' : 'left',
          wrapText: true,
        };
      });
    }

    sheet.autoFilter = {
      from: 'A1',
      to: 'P1',
    };

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `hkscs-qa-logs-${getHktDateStamp()}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(Buffer.from(buffer));
  } catch (err) {
    console.error('[/api/admin/export] Error:', err);
    res.status(500).json({
      error: '匯出 Excel 失敗，請稍後再試。',
    });
  }
}
