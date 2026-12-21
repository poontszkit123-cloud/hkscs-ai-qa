const STARTER_QUESTIONS = [
  '學會最新「AI 情人」中學生調查有什麼重點？',
  '色情成癮可以怎樣自我檢測和戒斷？',
  '怎樣邀請學會到學校或教會主領講座？',
  '如何奉獻支持香港性文化學會？',
];

export function renderStandalonePage({ isEmbed = false } = {}) {
  const starterJson = JSON.stringify(STARTER_QUESTIONS);

  return `<!DOCTYPE html>
<html lang="zh-Hant-HK">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>香港性文化學會｜性文化資料庫 AI 問答助手</title>
  <meta name="description" content="香港性文化學會（HKSCS）性文化資料庫 AI 問答助手，快速檢索學會公開文章、研究調查與機構服務資訊。" />
  <style>
    :root {
      --primary: #1b365d;
      --primary-hover: #132847;
      --primary-soft: #eef3f9;
      --accent: #2c6e91;
      --bg: #f5f6f8;
      --surface: #ffffff;
      --border: #dfe4ec;
      --text: #1f2937;
      --text-muted: #5b6678;
      --user-bubble: #1b365d;
      --ai-bubble: #ffffff;
      --danger-bg: #fef2f2;
      --danger-text: #991b1b;
      --radius: 14px;
      --shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", "Segoe UI", sans-serif;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }

    .app {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      max-width: ${isEmbed ? '100%' : '880px'};
      margin: 0 auto;
      background: var(--surface);
      ${isEmbed ? '' : 'box-shadow: 0 0 32px rgba(15, 23, 42, 0.06);'}
    }

    header {
      padding: ${isEmbed ? '12px 14px' : '14px 22px'};
      background: var(--primary);
      color: #ffffff;
      flex-shrink: 0;
    }

    .header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .brand {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .brand-title {
      font-size: ${isEmbed ? '15px' : '17px'};
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.35;
      ${isEmbed ? 'display: flex; flex-direction: column; gap: 2px;' : ''}
    }

    ${
      isEmbed
        ? `.brand-sep { display: none; }
    .brand-app { font-size: 12.5px; font-weight: 500; color: rgba(255, 255, 255, 0.88); }`
        : ''
    }

    .brand-sub {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.82);
      ${isEmbed ? 'display: none;' : ''}
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.32);
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      font-size: 13px;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .btn-site-short {
      display: none;
    }

    main {
      flex: 1;
      overflow-y: auto;
      padding: ${isEmbed ? '16px 14px' : '24px 22px'};
      background: var(--bg);
      scroll-behavior: smooth;
    }

    .welcome {
      max-width: 680px;
      margin: ${isEmbed ? '8px auto 16px' : '20px auto 16px'};
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: ${isEmbed ? '18px 16px' : '24px 24px'};
      box-shadow: var(--shadow);
    }

    .welcome h1 {
      margin: 0 0 8px;
      font-size: ${isEmbed ? '17px' : '20px'};
      color: var(--primary);
    }

    .welcome p {
      margin: 0 0 16px;
      font-size: 14px;
      color: var(--text-muted);
    }

    .starter-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 10px;
      letter-spacing: 0.04em;
    }

    .starter-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 10px;
    }

    .starter-btn {
      text-align: left;
      padding: 11px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--primary-soft);
      color: var(--primary);
      font-size: 13.5px;
      line-height: 1.45;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .starter-btn:hover {
      background: #e1ebf6;
      border-color: #b7cce2;
      transform: translateY(-1px);
    }

    .messages {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 760px;
      margin: 0 auto;
    }

    .msg-row {
      display: flex;
      flex-direction: column;
    }

    .msg-row.user {
      align-items: flex-end;
    }

    .msg-row.ai {
      align-items: flex-start;
    }

    .bubble {
      max-width: 88%;
      padding: 13px 16px;
      border-radius: var(--radius);
      font-size: 14.5px;
      word-break: break-word;
      box-shadow: var(--shadow);
    }

    .msg-row.user .bubble {
      background: var(--user-bubble);
      color: #ffffff;
      border-bottom-right-radius: 4px;
      white-space: pre-wrap;
    }

    .msg-row.ai .bubble {
      background: var(--ai-bubble);
      color: var(--text);
      border: 1px solid var(--border);
      border-bottom-left-radius: 4px;
      width: 100%;
      max-width: 100%;
    }

    .msg-row.error .bubble {
      background: var(--danger-bg);
      color: var(--danger-text);
      border-color: #fecaca;
    }

    .md-content h2, .md-content h3, .md-content h4 {
      margin: 12px 0 6px;
      color: var(--primary);
      font-size: 15px;
      line-height: 1.4;
    }

    .md-content p {
      margin: 0 0 10px;
    }

    .md-content p:last-child {
      margin-bottom: 0;
    }

    .md-content ul, .md-content ol {
      margin: 6px 0 10px;
      padding-left: 22px;
    }

    .md-content li {
      margin-bottom: 4px;
    }

    .md-content a {
      color: var(--accent);
      text-decoration: underline;
    }

    .md-content hr {
      border: none;
      border-top: 1px solid var(--border);
      margin: 12px 0;
    }

    .md-content blockquote {
      margin: 10px 0;
      padding: 8px 12px;
      border-left: 3px solid var(--accent);
      background: var(--primary-soft);
      border-radius: 0 8px 8px 0;
      color: var(--primary);
      font-size: 13.5px;
    }

    .md-content code {
      padding: 1px 5px;
      border-radius: 4px;
      background: #f1f5f9;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.92em;
    }

    .sources-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px dashed var(--border);
    }

    .sources-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 8px;
    }

    .sources-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .source-card {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 8px;
      border: 1px solid #cbd9e8;
      background: #f4f8fc;
      color: var(--primary);
      font-size: 12.5px;
      text-decoration: none;
      line-height: 1.35;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .source-card:hover {
      background: #e5eff9;
      border-color: var(--accent);
    }

    .source-card.no-link {
      cursor: default;
      background: #f3f4f6;
      border-color: var(--border);
      color: var(--text-muted);
    }

    .msg-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
    }

    .copy-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: #f8fafc;
      color: var(--text-muted);
      font-size: 12px;
      line-height: 1.3;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .copy-btn:hover {
      background: var(--primary-soft);
      border-color: #cbd9e8;
      color: var(--primary);
    }

    .copy-btn.copied {
      background: #ecfdf5;
      border-color: #a7f3d0;
      color: #065f46;
    }

    .typing {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--text-muted);
      font-size: 13.5px;
    }

    .dots {
      display: inline-flex;
      gap: 4px;
    }

    .dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      animation: bounce 1.2s infinite ease-in-out;
    }

    .dots span:nth-child(2) { animation-delay: 0.2s; }
    .dots span:nth-child(3) { animation-delay: 0.4s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }

    .composer-wrap {
      flex-shrink: 0;
      background: var(--surface);
      border-top: 1px solid var(--border);
      padding: ${isEmbed ? '10px 12px 10px' : '12px 22px 12px'};
    }

    .composer {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      max-width: 760px;
      margin: 0 auto;
    }

    .input-box {
      flex: 1;
      display: flex;
    }

    textarea {
      display: block;
      width: 100%;
      height: 44px;
      min-height: 44px;
      max-height: 132px;
      padding: 10px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      font: inherit;
      font-size: 14.5px;
      line-height: 22px;
      resize: none;
      overflow-y: hidden;
      outline: none;
      background: #ffffff;
      color: var(--text);
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(44, 110, 145, 0.14);
    }

    .send-btn {
      flex-shrink: 0;
      height: 44px;
      padding: 0 20px;
      border: none;
      border-radius: 12px;
      background: var(--primary);
      color: #ffffff;
      font-size: 14.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, opacity 0.15s ease;
    }

    .send-btn:hover:not(:disabled) {
      background: var(--primary-hover);
    }

    .send-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      max-width: 760px;
      margin: 6px auto 0;
      font-size: 11px;
      color: #94a3b8;
    }

    .disclaimer {
      line-height: 1.4;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .char-count {
      display: none;
      flex-shrink: 0;
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }

    .char-count.visible {
      display: inline;
    }

    @media (max-width: 640px) {
      header {
        padding: 11px 14px;
      }
      .header-top {
        align-items: center;
        gap: 8px;
      }
      .brand-title {
        display: flex;
        flex-direction: column;
        gap: 2px;
        white-space: normal;
        overflow: visible;
        text-overflow: unset;
      }
      .brand-org {
        font-size: 15.5px;
        font-weight: 700;
        line-height: 1.25;
      }
      .brand-sep {
        display: none;
      }
      .brand-app {
        font-size: 12px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.9);
        line-height: 1.3;
      }
      .brand-sub {
        display: none;
      }
      .header-actions {
        gap: 6px;
      }
      .btn-ghost {
        padding: 5px 10px;
        font-size: 12px;
      }
      .btn-site-full {
        display: none;
      }
      .btn-site-short {
        display: inline;
      }
      main {
        padding: 14px 12px;
      }
      .composer-wrap {
        padding: 10px 12px;
      }
    }
  </style>
</head>
<body>
  <div class="app">
    <header>
      <div class="header-top">
        <div class="brand">
          <div class="brand-title">
            <span class="brand-org">香港性文化學會</span><span class="brand-sep">｜</span><span class="brand-app">性文化資料庫 AI 問答助手</span>
          </div>
          <div class="brand-sub">Hong Kong Sex Culture Society · 公開文章與研究資料庫檢索</div>
        </div>
        <div class="header-actions">
          <button id="resetBtn" type="button" class="btn-ghost" title="清除目前對話重新提問">新對話</button>
          <a class="btn-ghost" href="https://blog.scs.org.hk/" target="_blank" rel="noopener noreferrer">
            <span class="btn-site-full">前往學會網站 ↗</span><span class="btn-site-short">學會網站 ↗</span>
          </a>
        </div>
      </div>
    </header>

    <main id="chatScroll">
      <section id="welcomeCard" class="welcome">
        <h1>歡迎使用香港性文化學會 AI 問答助手</h1>
        <p>
          你可以用自然語言查詢香港性文化學會的公開文章、專題研究調查、性教育資源、立場聲明及講座邀約資訊。每則回覆均會附上學會原文出處以便進一步閱讀。
        </p>
        <div class="starter-label">試試點選以下常見問題：</div>
        <div id="starterGrid" class="starter-grid"></div>
      </section>

      <div id="messages" class="messages" aria-live="polite"></div>
    </main>

    <div class="composer-wrap">
      <form id="chatForm" class="composer">
        <div class="input-box">
          <textarea
            id="questionInput"
            rows="1"
            maxlength="500"
            placeholder="輸入你想查詢的問題"
            aria-label="輸入問題"
          ></textarea>
        </div>
        <button id="sendBtn" type="submit" class="send-btn">發問</button>
      </form>
      <div class="meta-row">
        <div class="disclaimer">AI 回答僅供參考，詳情請以學會原文為準</div>
        <div id="charCount" class="char-count">0 / 500</div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const STARTERS = ${starterJson};
      const chatScroll = document.getElementById('chatScroll');
      const welcomeCard = document.getElementById('welcomeCard');
      const starterGrid = document.getElementById('starterGrid');
      const messagesEl = document.getElementById('messages');
      const chatForm = document.getElementById('chatForm');
      const inputEl = document.getElementById('questionInput');
      const sendBtn = document.getElementById('sendBtn');
      const resetBtn = document.getElementById('resetBtn');
      const charCount = document.getElementById('charCount');

      let history = [];
      let isLoading = false;

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function formatInline(escapedText) {
        let s = escapedText;
        // Markdown links [text](https://...)
        s = s.replace(/\\[([^\\]]+)\\]\\((https?:\\/\\/[^\\s)]+)\\)/g, function (_, label, href) {
          return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
        });
        // Inline code \`code\`
        s = s.replace(/\`([^\`]+)\`/g, '<code>$1</code>');
        // Bold **text**
        s = s.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
        // Bare URLs not already inside href=""
        s = s.replace(/(^|[\\s（(])(https?:\\/\\/[^\\s<）)]+)/g, function (_, prefix, url) {
          return prefix + '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
        });
        return s;
      }

      function renderMarkdown(rawText) {
        const lines = String(rawText || '').replace(/\\r\\n/g, '\\n').split('\\n');
        const html = [];
        let listType = null;

        function closeList() {
          if (listType) {
            html.push('</' + listType + '>');
            listType = null;
          }
        }

        for (let i = 0; i < lines.length; i++) {
          const rawLine = lines[i];
          const trimmed = rawLine.trim();

          if (!trimmed) {
            closeList();
            continue;
          }

          if (/^---+$/.test(trimmed)) {
            closeList();
            html.push('<hr>');
            continue;
          }

          const quoteMatch = trimmed.match(/^>\\s?(.*)$/);
          if (quoteMatch) {
            closeList();
            html.push('<blockquote>' + formatInline(escapeHtml(quoteMatch[1])) + '</blockquote>');
            continue;
          }

          const headingMatch = trimmed.match(/^(#{1,4})\\s+(.+)$/);
          if (headingMatch) {
            closeList();
            const level = Math.min(headingMatch[1].length + 1, 4);
            html.push('<h' + level + '>' + formatInline(escapeHtml(headingMatch[2])) + '</h' + level + '>');
            continue;
          }

          const ulMatch = trimmed.match(/^[-*•]\\s+(.+)$/);
          if (ulMatch) {
            if (listType !== 'ul') {
              closeList();
              listType = 'ul';
              html.push('<ul>');
            }
            html.push('<li>' + formatInline(escapeHtml(ulMatch[1])) + '</li>');
            continue;
          }

          const olMatch = trimmed.match(/^\\d+[.)、]\\s+(.+)$/);
          if (olMatch) {
            if (listType !== 'ol') {
              closeList();
              listType = 'ol';
              html.push('<ol>');
            }
            html.push('<li>' + formatInline(escapeHtml(olMatch[1])) + '</li>');
            continue;
          }

          closeList();
          html.push('<p>' + formatInline(escapeHtml(trimmed)) + '</p>');
        }

        closeList();
        return html.join('');
      }

      function scrollToBottom() {
        chatScroll.scrollTop = chatScroll.scrollHeight;
      }

      function autoResize() {
        inputEl.style.height = '44px';
        if (inputEl.value.length > 0 && inputEl.scrollHeight > 44) {
          var nextH = Math.min(inputEl.scrollHeight, 132);
          inputEl.style.height = nextH + 'px';
          inputEl.style.overflowY = inputEl.scrollHeight > 132 ? 'auto' : 'hidden';
        } else {
          inputEl.style.overflowY = 'hidden';
        }
        var len = inputEl.value.length;
        charCount.textContent = len + ' / 500';
        charCount.classList.toggle('visible', len > 300);
      }

      async function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return;
        }
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      function appendUserMessage(text) {
        const row = document.createElement('div');
        row.className = 'msg-row user';
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.textContent = text;
        row.appendChild(bubble);
        messagesEl.appendChild(row);
        scrollToBottom();
      }

      function appendLoadingBubble() {
        const row = document.createElement('div');
        row.className = 'msg-row ai';
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.innerHTML =
          '<div class="typing"><div class="dots"><span></span><span></span><span></span></div><span>正在檢索香港性文化學會資料庫並整理回覆…</span></div>';
        row.appendChild(bubble);
        messagesEl.appendChild(row);
        scrollToBottom();
        return row;
      }

      function appendAiMessage(answer, sources, isError) {
        const row = document.createElement('div');
        row.className = 'msg-row ai' + (isError ? ' error' : '');
        const bubble = document.createElement('div');
        bubble.className = 'bubble';

        const content = document.createElement('div');
        content.className = 'md-content';
        content.innerHTML = isError ? '<p>' + escapeHtml(answer) + '</p>' : renderMarkdown(answer);
        bubble.appendChild(content);

        if (Array.isArray(sources) && sources.length > 0) {
          const srcBox = document.createElement('div');
          srcBox.className = 'sources-box';

          const srcTitle = document.createElement('div');
          srcTitle.className = 'sources-title';
          srcTitle.textContent = '參考文章出處（點擊閱讀原文）：';
          srcBox.appendChild(srcTitle);

          const list = document.createElement('div');
          list.className = 'sources-list';

          sources.forEach(function (src) {
            if (src.url) {
              const a = document.createElement('a');
              a.className = 'source-card';
              a.href = src.url;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              a.textContent = src.title + ' ↗';
              list.appendChild(a);
            } else {
              const span = document.createElement('span');
              span.className = 'source-card no-link';
              span.textContent = '📄 ' + src.title;
              list.appendChild(span);
            }
          });

          srcBox.appendChild(list);
          bubble.appendChild(srcBox);
        }

        if (!isError && answer) {
          const actions = document.createElement('div');
          actions.className = 'msg-actions';

          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'copy-btn';
          copyBtn.textContent = '複製回覆';
          copyBtn.addEventListener('click', function () {
            copyText(answer).then(function () {
              copyBtn.textContent = '✓ 已複製';
              copyBtn.classList.add('copied');
              setTimeout(function () {
                copyBtn.textContent = '複製回覆';
                copyBtn.classList.remove('copied');
              }, 2000);
            }).catch(function () {
              copyBtn.textContent = '複製失敗';
              setTimeout(function () {
                copyBtn.textContent = '複製回覆';
              }, 1500);
            });
          });

          actions.appendChild(copyBtn);
          bubble.appendChild(actions);
        }

        row.appendChild(bubble);
        messagesEl.appendChild(row);
        scrollToBottom();
      }

      async function sendQuestion(rawText) {
        const text = String(rawText || '').trim();
        if (!text || isLoading) return;

        welcomeCard.style.display = 'none';
        isLoading = true;
        sendBtn.disabled = true;
        inputEl.value = '';
        autoResize();

        appendUserMessage(text);
        const loadingRow = appendLoadingBubble();

        try {
          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: text,
              history: history.slice(-12),
            }),
          });

          const data = await res.json().catch(function () { return {}; });
          loadingRow.remove();

          if (!res.ok) {
            appendAiMessage(data.error || '系統暫時未能回應，請稍後再試。', [], true);
          } else {
            appendAiMessage(data.answer, data.sources || [], false);
            history.push({ role: 'user', text: text });
            history.push({ role: 'model', text: data.answer });
            if (history.length > 12) {
              history = history.slice(-12);
            }
          }
        } catch (err) {
          loadingRow.remove();
          appendAiMessage('網絡連線失敗，請檢查網絡後再試。', [], true);
        } finally {
          isLoading = false;
          sendBtn.disabled = false;
          inputEl.focus();
        }
      }

      // 初始化範例問題按鈕
      STARTERS.forEach(function (q) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'starter-btn';
        btn.textContent = q;
        btn.addEventListener('click', function () {
          sendQuestion(q);
        });
        starterGrid.appendChild(btn);
      });

      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        sendQuestion(inputEl.value);
      });

      inputEl.addEventListener('input', autoResize);
      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          sendQuestion(inputEl.value);
        }
      });

      resetBtn.addEventListener('click', function () {
        if (isLoading) return;
        history = [];
        messagesEl.innerHTML = '';
        welcomeCard.style.display = '';
        inputEl.value = '';
        autoResize();
        inputEl.focus();
      });
    })();
  </script>
</body>
</html>`;
}

/**
 * 一行式浮動氣泡嵌入腳本（供日後貼入 blog.scs.org.hk）
 */
export function renderEmbedScript(workerOrigin) {
  const safeOrigin = JSON.stringify(workerOrigin);

  return `(function () {
  if (window.__HKSCS_AI_WIDGET_LOADED__) return;
  window.__HKSCS_AI_WIDGET_LOADED__ = true;

  var ORIGIN = ${safeOrigin};
  var IFRAME_URL = ORIGIN + '/?embed=1';

  var style = document.createElement('style');
  style.textContent = [
    '#hkscs-ai-launcher {',
    '  position: fixed; right: 20px; bottom: 20px; z-index: 2147483000;',
    '  display: inline-flex; align-items: center; gap: 8px;',
    '  height: 54px; padding: 0 18px; border: none; border-radius: 999px;',
    '  background: #1b365d; color: #ffffff; cursor: pointer;',
    '  font-family: -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans TC", sans-serif;',
    '  font-size: 14px; font-weight: 600;',
    '  box-shadow: 0 6px 20px rgba(27, 54, 93, 0.35);',
    '  transition: transform 0.18s ease, background 0.18s ease;',
    '}',
    '#hkscs-ai-launcher:hover { background: #132847; transform: translateY(-2px); }',
    '#hkscs-ai-panel {',
    '  position: fixed; right: 20px; bottom: 86px; z-index: 2147483001;',
    '  width: 410px; max-width: calc(100vw - 32px); height: 640px; max-height: calc(100vh - 110px);',
    '  border-radius: 16px; overflow: hidden; background: #ffffff;',
    '  box-shadow: 0 14px 44px rgba(15, 23, 42, 0.25);',
    '  border: 1px solid #d5dde8; display: none; flex-direction: column;',
    '}',
    '#hkscs-ai-panel.open { display: flex; }',
    '#hkscs-ai-close {',
    '  position: absolute; top: 10px; right: 10px; z-index: 2;',
    '  width: 30px; height: 30px; border-radius: 50%; border: none;',
    '  background: rgba(0, 0, 0, 0.25); color: #ffffff; font-size: 18px;',
    '  line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center;',
    '}',
    '#hkscs-ai-close:hover { background: rgba(0, 0, 0, 0.45); }',
    '#hkscs-ai-iframe { width: 100%; height: 100%; border: none; }',
    '@media (max-width: 640px) {',
    '  #hkscs-ai-panel {',
    '    inset: 0; width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh;',
    '    border-radius: 0; border: none;',
    '  }',
    '  #hkscs-ai-launcher { right: 14px; bottom: 14px; height: 48px; padding: 0 14px; font-size: 13px; }',
    '}'
  ].join('\\n');
  document.head.appendChild(style);

  var panel = document.createElement('div');
  panel.id = 'hkscs-ai-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '香港性文化學會 AI 問答助手');

  var closeBtn = document.createElement('button');
  closeBtn.id = 'hkscs-ai-close';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '關閉問答視窗');
  closeBtn.textContent = '×';

  var iframe = document.createElement('iframe');
  iframe.id = 'hkscs-ai-iframe';
  iframe.title = '香港性文化學會 AI 問答助手';

  panel.appendChild(closeBtn);
  panel.appendChild(iframe);

  var launcher = document.createElement('button');
  launcher.id = 'hkscs-ai-launcher';
  launcher.type = 'button';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = '<span>💬</span><span>詢問學會 AI 助手</span>';

  var loaded = false;
  function toggle(forceOpen) {
    var open = typeof forceOpen === 'boolean' ? forceOpen : !panel.classList.contains('open');
    if (open && !loaded) {
      iframe.src = IFRAME_URL;
      loaded = true;
    }
    panel.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  launcher.addEventListener('click', function () { toggle(); });
  closeBtn.addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) toggle(false);
  });

  document.body.appendChild(panel);
  document.body.appendChild(launcher);
})();
`;
}
