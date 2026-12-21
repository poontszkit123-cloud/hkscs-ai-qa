import * as cheerio from 'cheerio';

/**
 * 將 HTML 實體（例如 &#8220;、&amp;）解碼為乾淨純文字
 */
export function decodeHtmlEntities(input) {
  if (!input) return '';
  const $ = cheerio.load(`<span>${String(input)}</span>`);
  return $('span')
    .text()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 清理 WordPress 短代碼（如 [caption]...[/caption]、[gallery]）
 */
function stripShortcodes(html) {
  return String(html || '')
    .replace(/\[caption[^\]]*\][\s\S]*?\[\/caption\]/gi, '')
    .replace(/\[\/?(?:gallery|audio|video|embed|wp_[^\]]+|vc_[^\]]+)[^\]]*\]/gi, '');
}

function renderInline($, node) {
  if (!node) return '';
  if (node.type === 'text') {
    return (node.data || '').replace(/[\u200B-\u200D\uFEFF]/g, '');
  }
  if (node.type !== 'tag') return '';

  const tag = node.name.toLowerCase();
  if (tag === 'br') return '\n';
  if (
    tag === 'img' ||
    tag === 'script' ||
    tag === 'style' ||
    tag === 'iframe' ||
    tag === 'svg' ||
    tag === 'noscript' ||
    tag === 'figure' ||
    tag === 'figcaption'
  ) {
    return '';
  }

  const inner = (node.children || []).map((child) => renderInline($, child)).join('');

  if (tag === 'a') {
    const href = ($(node).attr('href') || '').trim();
    const text = inner.replace(/\s+/g, ' ').trim();
    if (!text) return '';
    if (/^https?:\/\//i.test(href)) {
      if (text === href) return href;
      return `[${text}](${href})`;
    }
    return text;
  }

  if (tag === 'strong' || tag === 'b') {
    const trimmed = inner.trim();
    if (!trimmed) return '';
    return `**${trimmed}**`;
  }

  if (tag === 'em' || tag === 'i') {
    const trimmed = inner.trim();
    if (!trimmed) return '';
    return `*${trimmed}*`;
  }

  if (tag === 'code') {
    const trimmed = inner.trim();
    return trimmed ? `\`${trimmed}\`` : '';
  }

  // span、font 等內聯標籤直接移除樣式，僅保留文字內容
  return inner;
}

function renderBlock($, node) {
  if (!node) return '';
  if (node.type === 'text') {
    const text = (node.data || '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    return text ? `${text}\n\n` : '';
  }
  if (node.type !== 'tag') return '';

  const tag = node.name.toLowerCase();

  if (/^h[1-6]$/.test(tag)) {
    const level = Math.min(Number(tag[1]) + 1, 6); // # 保留給文章主標題
    const text = (node.children || [])
      .map((child) => renderInline($, child))
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    return text ? `${'#'.repeat(level)} ${text}\n\n` : '';
  }

  if (tag === 'p') {
    const text = (node.children || [])
      .map((child) => renderInline($, child))
      .join('')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n[ \t]+/g, '\n')
      .trim();
    return text ? `${text}\n\n` : '';
  }

  if (tag === 'blockquote') {
    const body = (node.children || []).map((child) => renderBlock($, child)).join('').trim();
    if (!body) return '';
    const quoted = body
      .split('\n')
      .map((line) => (line.trim() ? `> ${line}` : '>'))
      .join('\n');
    return `${quoted}\n\n`;
  }

  if (tag === 'ul' || tag === 'ol') {
    const items = [];
    let idx = 1;
    $(node)
      .children('li')
      .each((_, li) => {
        const text = (li.children || [])
          .map((child) => renderInline($, child))
          .join('')
          .replace(/\s+/g, ' ')
          .trim();
        if (text) {
          const prefix = tag === 'ol' ? `${idx}. ` : '- ';
          items.push(`${prefix}${text}`);
          idx += 1;
        }
      });
    return items.length ? `${items.join('\n')}\n\n` : '';
  }

  if (tag === 'table') {
    const rows = [];
    $(node)
      .find('tr')
      .each((_, tr) => {
        const cells = [];
        $(tr)
          .children('th,td')
          .each((__, cell) => {
            const cellText = (cell.children || [])
              .map((child) => renderInline($, child))
              .join('')
              .replace(/\s+/g, ' ')
              .replace(/\|/g, '｜')
              .trim();
            cells.push(cellText);
          });
        if (cells.some(Boolean)) {
          rows.push(`| ${cells.join(' | ')} |`);
        }
      });
    if (rows.length === 0) return '';
    if (rows.length >= 2) {
      const colCount = rows[0].split('|').length - 2;
      const divider = `| ${Array(Math.max(colCount, 1)).fill('---').join(' | ')} |`;
      rows.splice(1, 0, divider);
    }
    return `${rows.join('\n')}\n\n`;
  }

  if (tag === 'hr') {
    return '---\n\n';
  }

  if (tag === 'pre') {
    const code = $(node).text().trim();
    return code ? `\`\`\`\n${code}\n\`\`\`\n\n` : '';
  }

  if (
    tag === 'div' ||
    tag === 'section' ||
    tag === 'article' ||
    tag === 'main' ||
    tag === 'header' ||
    tag === 'footer'
  ) {
    const hasBlockChild = (node.children || []).some(
      (c) =>
        c.type === 'tag' &&
        ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'blockquote', 'table', 'section', 'article'].includes(
          c.name.toLowerCase()
        )
    );
    if (hasBlockChild) {
      return (node.children || []).map((child) => renderBlock($, child)).join('');
    }
    const text = (node.children || [])
      .map((child) => renderInline($, child))
      .join('')
      .trim();
    return text ? `${text}\n\n` : '';
  }

  const inline = renderInline($, node).trim();
  return inline ? `${inline}\n\n` : '';
}

/**
 * 將 WordPress 文章 HTML 清洗並轉為乾淨 Markdown
 */
export function htmlToMarkdown(rawHtml) {
  const cleaned = stripShortcodes(rawHtml);
  const $ = cheerio.load(`<div id="__root__">${cleaned}</div>`);

  // 移除非內文雜訊（圖片、分享按鈕、相關文章、腳本、樣式等）
  $(
    'script, style, noscript, iframe, img, svg, figure, figcaption, .wp-caption, .wp-caption-text, .sharedaddy, .jp-relatedposts, .wpcnt, .sd-sharing-enabled, .screen-reader-text'
  ).remove();

  const root = $('#__root__')[0];
  const output = (root?.children || []).map((child) => renderBlock($, child)).join('');

  return output
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 格式化日期為 YYYY-MM-DD
 */
export function formatDateYMD(isoString) {
  if (!isoString) return '未知';
  const match = String(isoString).match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '未知';
  return d.toISOString().slice(0, 10);
}

/**
 * 產生包含結構化標頭的標準 Markdown 文件
 */
export function buildDocumentMarkdown({
  typeLabel,
  title,
  date,
  modified,
  categories,
  url,
  contentHtml,
}) {
  const cleanTitle = decodeHtmlEntities(title) || '無標題';
  const cleanCategories = (categories || [])
    .map((c) => decodeHtmlEntities(c))
    .filter((c) => c && c.toLowerCase() !== 'uncategorized');
  const categoryLine = cleanCategories.length > 0 ? cleanCategories.join('、') : '一般';
  const body = htmlToMarkdown(contentHtml);

  return [
    `# ${cleanTitle}`,
    `- 類型：${typeLabel}`,
    `- 發佈日期：${formatDateYMD(date)}`,
    `- 最後更新：${formatDateYMD(modified || date)}`,
    `- 分類：${categoryLine}`,
    `- 原文網址：${url}`,
    '',
    body || '（此頁面暫無正文內容，請點擊原文網址查閱。）',
    '',
  ].join('\n');
}
