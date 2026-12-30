import { HOLIDAY_GREETING_CLIENT_CODE } from './holidays.js';
import {
  APPLE_PHD_FAVICON_DATA_URI,
  renderApplePhdArchiveSvg,
  renderApplePhdBookshelfSvg,
  renderApplePhdIdeaSvg,
  renderApplePhdLaptopSvg,
  renderApplePhdReadingSvg,
  renderApplePhdSvg,
} from './logo.js';

const STARTER_SETS = [
  [
    '學會最新「AI 情人」中學生調查有什麼重點？',
    '色情成癮可以怎樣自我檢測和戒斷？',
    '怎樣邀請學會到學校或教會主領講座？',
    '如何奉獻支持香港性文化學會？',
  ],
  [
    '子女沉迷手機或接觸不良資訊，家長可以怎樣傾談？',
    '父母怎樣按年齡和孩子展開自然健康的性教育？',
    '青少年拍拖或面對同輩性壓力時，有什麼原則可參考？',
    '學會對中學生使用社交媒體與色情內容有什麼研究？',
  ],
  [
    '婚前性行為對伴侶關係和婚姻長遠有什麼影響？',
    '夫妻在親密關係或育兒階段出現磨擦可以怎樣處理？',
    '香港性文化學會的成立宗旨與核心立場是什麼？',
    '學會有哪些性教育書籍、教案或網上資源可供老師和教會使用？',
  ],
];

const compactSvg = (svg) =>
  svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();

export function renderStandalonePage({ isEmbed = false } = {}) {
  const starterSetsJson = JSON.stringify(STARTER_SETS);
  const headerLogo = renderApplePhdSvg({ size: 44, idSuffix: 'hdr', className: 'logo-svg' });
  const heroLogo = renderApplePhdSvg({ size: 136, idSuffix: 'hero', className: 'mascot-svg is-idle', animated: true });
  const thinkingBookLogoJson = JSON.stringify(
    compactSvg(renderApplePhdReadingSvg({ size: 72, idSuffix: 'think-tpl', className: 'mascot-svg is-thinking is-thinking-book' }))
  );
  const thinkingShelfLogoJson = JSON.stringify(
    compactSvg(renderApplePhdBookshelfSvg({ width: 92, height: 72, idSuffix: 'think-tpl', className: 'mascot-svg is-thinking is-thinking-shelf' }))
  );
  const thinkingLaptopLogoJson = JSON.stringify(
    compactSvg(renderApplePhdLaptopSvg({ width: 92, height: 72, idSuffix: 'think-tpl', className: 'mascot-svg is-thinking is-thinking-laptop' }))
  );
  const thinkingArchiveLogoJson = JSON.stringify(
    compactSvg(renderApplePhdArchiveSvg({ size: 72, idSuffix: 'think-tpl', className: 'mascot-svg is-thinking is-thinking-archive' }))
  );
  const thinkingIdeaLogoJson = JSON.stringify(
    compactSvg(renderApplePhdIdeaSvg({ size: 72, idSuffix: 'think-tpl', className: 'mascot-svg is-thinking is-thinking-idea' }))
  );

  return `<!DOCTYPE html>
<html lang="zh-Hant-HK">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>香港性文化學會｜AI 性博士</title>
  <meta name="description" content="香港性文化學會（HKSCS）AI 性博士：以客觀友善的方式檢索學會公開文章、研究調查、性教育資源與機構服務資訊。" />
  <link rel="icon" type="image/svg+xml" href="${APPLE_PHD_FAVICON_DATA_URI}" />
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('hkscs-theme');
        if (saved === 'dark' || saved === 'light') {
          document.documentElement.setAttribute('data-theme', saved);
        }
      } catch (e) {}
    })();
  </script>
  <style>
    /* === Layer 1: Primitive Scale Tokens（方案 B：宣紙暖紙 × Logo 絲帶淺藍）=== */
    :root {
      /* 暖紙中性色骨架（混入暖胡桃底蘊，非 S=0% 死灰） */
      --color-neutral-50:  #f8f5ef;
      --color-neutral-100: #f1ebe1;
      --color-neutral-200: #e5dccf;
      --color-neutral-300: #d1c5b4;
      --color-neutral-350: #b0a395;
      --color-neutral-400: #9a8d80;
      --color-neutral-500: #827366;
      --color-neutral-600: #6b5d51;
      --color-neutral-700: #5c5045;
      --color-neutral-750: #332a24;
      --color-neutral-800: #251e19;
      --color-neutral-900: #2a211b;
      --color-neutral-950: #1a1511;

      /* 天空淺藍主色（呼應「AI 性博士」Logo 雙層藍絲帶 #49B9DF / #82DAF2） */
      --color-primary-50:  #eef8fc;
      --color-primary-100: #d9f0f9;
      --color-primary-200: #a4e5f7;
      --color-primary-300: #82daf2;
      --color-primary-400: #49b9df;
      --color-primary-500: #1c8db5;
      --color-primary-600: #0d7496;
      --color-primary-700: #0a5f7d;
      --color-primary-800: #084a63;
      --color-primary-950: #12232b;

      /* 語意狀態色 */
      --color-success-50:  #eef8f2;
      --color-success-600: #1f7a4d;
      --color-success-800: #145334;
      --color-success-950: #0e261a;
      --color-success-300: #86e0b0;

      --color-error-50:    #fdf1f0;
      --color-error-600:   #b91c1c;
      --color-error-800:   #8f1717;
      --color-error-950:   #2e1110;
      --color-error-300:   #fca5a5;

      --color-paper-white: #fffdf9;

      /* === Layer 2: Semantic Role Tokens — Light Mode（預設）=== */
      --bg-canvas:           var(--color-neutral-50);
      --bg-surface:          var(--color-paper-white);
      --bg-surface-alt:      var(--color-neutral-100);
      --text-primary:        var(--color-neutral-900); /* 對 canvas 14.49:1 AAA */
      --text-secondary:      var(--color-neutral-700); /* 對 surface 7.69:1 AAA */
      --text-muted:          var(--color-neutral-600); /* 對 surface 6.25:1 AA */
      --border-subtle:       var(--color-neutral-200);
      --border-control:      var(--color-neutral-500); /* 對 surface 4.50:1 AA */
      --cta-bg:              var(--color-primary-600); /* 柔白字 6.87:1 AA */
      --cta-bg-hover:        var(--color-primary-700); /* 柔白字 9.02:1 AAA */
      --cta-bg-active:       var(--color-primary-800); /* 柔白字 11.65:1 AAA */
      --cta-text:            var(--color-paper-white);
      --accent-soft:         var(--color-primary-50);
      --accent-soft-hover:   var(--color-primary-100);
      --accent-border:       var(--color-primary-200);
      --link-color:          var(--color-primary-600); /* 對 surface 6.87:1 AA */
      --focus-ring:          var(--color-primary-500); /* 對 canvas 4.88:1 AA */
      --disabled-bg:         var(--color-neutral-200);
      --disabled-text:       var(--color-neutral-400); /* 對 disabled-bg 2.38:1 */
      --logo-halo-bg:        var(--color-paper-white);
      --logo-halo-border:    var(--color-neutral-200);
      --status-success-bg:     var(--color-success-50);
      --status-success-border: var(--color-success-600);
      --status-success-text:   var(--color-success-800);
      --status-error-bg:       var(--color-error-50);
      --status-error-border:   var(--color-error-600);
      --status-error-text:     var(--color-error-800);
      --radius:              14px;
      --shadow:              0 2px 12px rgba(42, 33, 27, 0.06);
      --line-height-body:    1.65;
    }

    /* === Layer 2: Semantic Role Tokens — Dark Mode === */
    [data-theme="dark"] {
      --bg-canvas:           var(--color-neutral-950);
      --bg-surface:          var(--color-neutral-800);
      --bg-surface-alt:      var(--color-primary-950);
      --text-primary:        var(--color-neutral-50);  /* 對 canvas 16.12:1 AAA */
      --text-secondary:      var(--color-neutral-300); /* 對 surface 9.67:1 AAA */
      --text-muted:          var(--color-neutral-350); /* 對 surface 6.66:1 AA */
      --border-subtle:       rgba(255, 255, 255, 0.10);
      --border-control:      var(--color-neutral-500); /* 對 surface 3.59:1 AA */
      --cta-bg:              var(--color-primary-300); /* 深字 8.16:1 AAA */
      --cta-bg-hover:        var(--color-primary-200); /* 深字 10.51:1 AAA */
      --cta-bg-active:       var(--color-primary-100); /* 深字 13.31:1 AAA */
      --cta-text:            var(--color-neutral-950);
      --accent-soft:         var(--color-primary-950);
      --accent-soft-hover:   rgba(255, 255, 255, 0.08);
      --accent-border:       rgba(255, 255, 255, 0.16);
      --link-color:          var(--color-primary-300); /* 對 surface 7.40:1 AAA */
      --focus-ring:          var(--color-primary-300); /* 對 surface 7.40:1 AAA */
      --disabled-bg:         var(--color-neutral-750);
      --disabled-text:       var(--color-neutral-400); /* 對 disabled-bg 4.34:1 */
      --logo-halo-bg:        var(--color-paper-white);
      --logo-halo-border:    rgba(255, 255, 255, 0.22);
      --status-success-bg:     var(--color-success-950);
      --status-success-border: var(--color-success-300);
      --status-success-text:   var(--color-success-300);
      --status-error-bg:       var(--color-error-950);
      --status-error-border:   var(--color-error-300);
      --status-error-text:     var(--color-error-300);
      --shadow:              0 4px 20px rgba(0, 0, 0, 0.35);
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      background: var(--bg-canvas);
      color: var(--text-primary);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", "Segoe UI", sans-serif;
      line-height: var(--line-height-body);
      -webkit-font-smoothing: antialiased;
      transition: background-color 0.2s ease, color 0.2s ease;
    }

    .app {
      display: flex;
      flex-direction: column;
      height: 100dvh;
      max-width: ${isEmbed ? '100%' : '880px'};
      margin: 0 auto;
      background: var(--bg-canvas);
      ${isEmbed ? '' : 'border-left: 1px solid var(--border-subtle); border-right: 1px solid var(--border-subtle);'}
    }

    /* 安靜負空間導覽列（Ground） */
    header {
      padding: ${isEmbed ? '10px 14px' : '12px 22px'};
      background: var(--bg-surface);
      color: var(--text-primary);
      border-bottom: 1px solid var(--border-subtle);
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
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .logo-halo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: transparent;
      border: none;
      box-shadow: none;
      overflow: visible;
    }

    .logo-halo.hdr {
      width: ${isEmbed ? '38px' : '44px'};
      height: ${isEmbed ? '38px' : '44px'};
    }

    .logo-svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    [data-theme="dark"] .logo-halo.hdr .logo-svg {
      filter: drop-shadow(0 1px 6px rgba(255, 253, 249, 0.16));
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .brand-title {
      font-size: ${isEmbed ? '15px' : '16.5px'};
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.3;
      color: var(--text-primary);
      ${isEmbed ? 'display: flex; flex-direction: column; gap: 1px;' : ''}
    }

    .brand-app {
      color: var(--link-color);
    }

    .speech-title .brand-app {
      font-size: inherit;
      font-weight: inherit;
      line-height: inherit;
      color: var(--link-color);
    }

    ${
      isEmbed
        ? `.brand-sep { display: none; }
    .brand-title .brand-app { font-size: 12.5px; font-weight: 600; }`
        : ''
    }

    .brand-sub {
      font-size: 12px;
      color: var(--text-muted);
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
      justify-content: center;
      gap: 4px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid var(--border-control);
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      line-height: 1.25;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .btn-ghost:hover {
      background: var(--accent-soft);
      color: var(--text-primary);
    }

    .btn-ghost:active {
      background: var(--accent-soft-hover);
      transform: scale(0.98);
    }

    .btn-theme {
      min-width: 34px;
      padding: 6px 9px;
      font-size: 14px;
    }

    .btn-site-short {
      display: none;
    }

    /* 統一鍵盤無障礙焦點環（禁止移除 outline） */
    .btn-ghost:focus-visible,
    .starter-btn:focus-visible,
    .starter-shuffle-btn:focus-visible,
    .followup-chip:focus-visible,
    .feedback-btn:focus-visible,
    .source-card:focus-visible,
    .copy-btn:focus-visible,
    .retry-btn:focus-visible,
    .cancel-query-btn:focus-visible,
    .send-btn:focus-visible,
    .speech-bubble:focus-visible,
    textarea:focus-visible,
    .md-content a:focus-visible {
      outline: 2.5px solid var(--focus-ring);
      outline-offset: 2px;
    }

    main {
      flex: 1;
      overflow-y: auto;
      padding: ${isEmbed ? '16px 14px' : '24px 22px'};
      background: var(--bg-canvas);
      scroll-behavior: smooth;
    }

    .welcome {
      max-width: 680px;
      margin: ${isEmbed ? '6px auto 16px' : '20px auto 16px'};
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      padding: ${isEmbed ? '20px 16px' : '28px 26px'};
      box-shadow: var(--shadow);
    }

    .welcome-hero {
      display: flex;
      flex-direction: ${isEmbed ? 'column' : 'row'};
      align-items: center;
      gap: ${isEmbed ? '14px' : '20px'};
      text-align: left;
      margin-bottom: 20px;
    }

    .mascot-stage {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: ${isEmbed ? '124px' : '136px'};
      height: ${isEmbed ? '124px' : '136px'};
      background: transparent;
    }

    .mascot-stage .mascot-svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    [data-theme="dark"] .mascot-stage .mascot-svg,
    [data-theme="dark"] .thinking-mascot .mascot-svg {
      filter: drop-shadow(0 2px 10px rgba(255, 253, 249, 0.14));
    }

    [data-theme="dark"] .mascot-svg .mascot-shadow {
      fill: rgba(0, 0, 0, 0.35);
    }

    .mascot-svg .mascot-shelf-back {
      fill: #EADCC8;
      transition: fill 0.25s ease;
    }

    [data-theme="dark"] .mascot-svg .mascot-shelf-back {
      fill: #2B2722;
    }

    .mascot-svg .mascot-laptop-screen {
      fill: #EBF8FC;
      transition: fill 0.25s ease;
    }

    .mascot-svg .mascot-laptop-row-bg {
      fill: #FFFFFF;
      transition: fill 0.25s ease;
    }

    .mascot-svg .mascot-laptop-row-line {
      stroke: #B8D2E0;
      transition: stroke 0.25s ease;
    }

    .mascot-svg .mascot-laptop-base {
      fill: #CBD5E1;
      transition: fill 0.25s ease;
    }

    .mascot-svg .mascot-laptop-edge {
      fill: #94A3B8;
      transition: fill 0.25s ease;
    }

    .mascot-svg .mascot-archive-rim {
      stroke: #49B9DF;
      transition: stroke 0.25s ease;
    }

    .mascot-svg .mascot-f-bulb-glow {
      fill: rgba(250, 204, 21, 0.42);
      transition: fill 0.25s ease;
    }

    [data-theme="dark"] .mascot-svg .mascot-laptop-screen {
      fill: #172A3A;
    }

    [data-theme="dark"] .mascot-svg .mascot-laptop-row-bg {
      fill: #20384D;
    }

    [data-theme="dark"] .mascot-svg .mascot-laptop-row-line {
      stroke: #5D8AA8;
    }

    [data-theme="dark"] .mascot-svg .mascot-laptop-base {
      fill: #64748B;
    }

    [data-theme="dark"] .mascot-svg .mascot-laptop-edge {
      fill: #475569;
    }

    [data-theme="dark"] .mascot-svg .mascot-archive-rim {
      stroke: #82DAF2;
    }

    [data-theme="dark"] .mascot-svg .mascot-f-bulb-glow {
      fill: rgba(253, 224, 71, 0.34);
    }

    .speech-bubble {
      position: relative;
      flex: 1;
      width: 100%;
      background: var(--accent-soft);
      border: 1.5px solid var(--accent-border);
      border-radius: 18px;
      padding: ${isEmbed ? '15px 16px' : '18px 20px'};
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    .speech-bubble::before {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      background: var(--accent-soft);
      transform: rotate(45deg);
      transition: background-color 0.2s ease, border-color 0.2s ease;
      ${
        isEmbed
          ? `left: 50%; top: -8px; margin-left: -7px; margin-top: 0;
      border-left: 1.5px solid var(--accent-border);
      border-top: 1.5px solid var(--accent-border);`
          : `left: -8px; top: 50%; margin-top: -7px;
      border-left: 1.5px solid var(--accent-border);
      border-bottom: 1.5px solid var(--accent-border);`
      }
    }

    .welcome h1.speech-title {
      margin: 0 0 8px;
      font-size: ${isEmbed ? '17.5px' : '20px'};
      color: var(--text-primary);
      line-height: 1.35;
      min-height: 1.35em;
    }

    .holiday-greeting {
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
      margin-left: 8px;
      padding: 0;
      font-size: 13px;
      font-weight: 600;
      line-height: 1.3;
      letter-spacing: 0.01em;
      color: #8A5200;
      background: transparent;
      border: none;
      white-space: nowrap;
      transition: opacity 0.28s ease, transform 0.28s ease, color 0.2s ease;
    }

    .holiday-greeting.is-hidden {
      opacity: 0;
      transform: translateY(2px);
    }

    [data-theme="dark"] .holiday-greeting {
      color: #F7D488;
      background: transparent;
      border: none;
    }

    .welcome p.speech-body {
      margin: 0;
      font-size: 14px;
      line-height: 1.6;
      color: var(--text-secondary);
      min-height: ${isEmbed ? '6.4em' : '4.8em'};
    }

    /* === AI 性博士純 SVG 微動畫 === */
    .mascot-svg .mascot-mouth-open {
      opacity: 0;
    }

    .mascot-svg .mascot-mouth-smile {
      opacity: 1;
    }

    .mascot-svg .mascot-shadow {
      transform-box: fill-box;
      transform-origin: center;
    }

    .mascot-svg .mascot-eyes {
      transform-origin: 200px 181px;
    }

    .mascot-svg .mascot-right-arm {
      transform-origin: 294px 208px;
    }

    .mascot-svg .mascot-tassel {
      transform-origin: 0px 0px;
    }

    .mascot-svg .mascot-tilt {
      transform-origin: 200px 260px;
    }

    /* 待機狀態（idle）：輕微呼吸浮動 + 每 4.6 秒自然眨眼 */
    .mascot-svg.is-idle .mascot-float,
    .mascot-svg.is-talking .mascot-float {
      animation: mascot-breathe 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-idle .mascot-shadow,
    .mascot-svg.is-talking .mascot-shadow {
      animation: mascot-shadow-breathe 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-idle .mascot-eyes {
      animation: mascot-blink 4.6s ease-in-out infinite;
    }

    /* 說話狀態（is-talking）：每 160ms 微笑／張口交替 + 卷軸揮動 + 流蘇輕晃 */
    .mascot-svg.is-talking .mascot-mouth-smile {
      animation: mascot-smile-talk 0.32s steps(1, end) infinite;
    }

    .mascot-svg.is-talking .mascot-mouth-open {
      animation: mascot-open-talk 0.32s steps(1, end) infinite;
    }

    .mascot-svg.is-talking .mascot-right-arm {
      animation: mascot-wave-scroll 0.65s ease-in-out infinite;
    }

    .mascot-svg.is-talking .mascot-tassel {
      animation: mascot-sway-tassel 0.65s ease-in-out infinite;
    }

    /* 思考狀態 A（is-thinking-book）：方案 A 捧書翻頁動畫 */
    .mascot-svg .mascot-a-right-arm {
      transform-origin: 292px 232px;
    }

    .mascot-svg .mascot-a-page-flip-1,
    .mascot-svg .mascot-a-page-flip-2,
    .mascot-svg .mascot-a-page-shade-1,
    .mascot-svg .mascot-a-page-shade-2 {
      transform-origin: 200px 286px;
    }

    .mascot-svg .mascot-a-sparkle-1 {
      transform-origin: 122px 236px;
    }

    .mascot-svg .mascot-a-sparkle-2 {
      transform-origin: 278px 222px;
    }

    .mascot-svg.is-thinking-book .mascot-a-float {
      animation: mascot-a-float 2.4s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-shadow {
      animation: mascot-a-shadow 2.4s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-tilt {
      animation: mascot-a-nod 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-eyes {
      animation: mascot-a-eyes 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-tassel {
      animation: mascot-a-tassel 2.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-right-arm {
      animation: mascot-a-arm-turn 1.8s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-page-flip-1,
    .mascot-svg.is-thinking-book .mascot-a-page-flip-2 {
      animation: mascot-a-page-flip 1.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-page-flip-2 {
      animation-delay: -0.9s;
    }

    .mascot-svg.is-thinking-book .mascot-a-page-shade-1,
    .mascot-svg.is-thinking-book .mascot-a-page-shade-2 {
      animation: mascot-a-page-shade 1.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-page-shade-2 {
      animation-delay: -0.9s;
    }

    .mascot-svg.is-thinking-book .mascot-a-sparkle-1 {
      animation: mascot-a-sparkle 2.1s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-book .mascot-a-sparkle-2 {
      animation: mascot-a-sparkle 2.1s ease-in-out infinite;
      animation-delay: -1.05s;
    }

    /* 思考狀態 B（is-thinking-shelf）：方案 B 書櫃找書動畫 */
    .mascot-svg .mascot-b-pull-book {
      transform-origin: 185px 190px;
    }

    .mascot-svg .mascot-b-top-peek {
      transform-origin: 132px 104px;
    }

    .mascot-svg .mascot-b-left-arm {
      transform-origin: 126px 226px;
    }

    .mascot-svg .mascot-b-right-arm {
      transform-origin: 292px 212px;
    }

    .mascot-svg.is-thinking-shelf .mascot-tilt {
      animation: mascot-b-lean 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-eyes {
      animation: mascot-b-eyes 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-tassel {
      animation: mascot-b-tassel 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-b-pull-book {
      animation: mascot-b-book-slide 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-b-top-peek {
      animation: mascot-b-top-peek 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-b-left-arm {
      animation: mascot-b-arm-reach 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-b-right-arm {
      animation: mascot-b-mag-scan 3.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-shelf .mascot-b-shadow {
      animation: mascot-b-shadow 3.6s ease-in-out infinite;
    }

    /* 思考狀態 C（is-thinking-laptop）：方案 C 筆電檢索文獻動畫 */
    .mascot-svg .mascot-c-left-hand {
      transform-origin: 214px 252px;
    }

    .mascot-svg .mascot-c-right-hand {
      transform-origin: 294px 218px;
    }

    .mascot-svg.is-thinking-laptop .mascot-tilt {
      animation: mascot-c-lean 2.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-eyes {
      animation: mascot-c-eyes 2.8s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-tassel {
      animation: mascot-c-tassel 2.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-c-left-hand {
      animation: mascot-c-tap 0.58s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-c-right-hand {
      animation: mascot-c-tap 0.58s ease-in-out infinite;
      animation-delay: -0.29s;
    }

    .mascot-svg.is-thinking-laptop .mascot-c-feed-track {
      animation: mascot-c-scroll 3.2s linear infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-c-lens-glint {
      animation: mascot-c-glint 2.4s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-laptop .mascot-c-shadow {
      animation: mascot-c-shadow 2.6s ease-in-out infinite;
    }

    /* 思考狀態 E（is-thinking-archive）：方案 E 翻查索引檔案盒動畫 */
    .mascot-svg .mascot-e-right-arm {
      transform-origin: 292px 228px;
    }

    .mascot-svg.is-thinking-archive .mascot-e-float {
      animation: mascot-e-bob 2.8s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-e-shadow {
      animation: mascot-e-shadow 2.8s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-tilt {
      animation: mascot-e-nod 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-eyes {
      animation: mascot-e-eyes 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-tassel {
      animation: mascot-e-tassel 2.4s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-e-card-1 {
      animation: mascot-e-card-1 3.2s cubic-bezier(0.38, 0, 0.22, 1) infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-e-card-2 {
      animation: mascot-e-card-2 3.2s cubic-bezier(0.38, 0, 0.22, 1) infinite;
    }

    .mascot-svg.is-thinking-archive .mascot-e-right-arm {
      animation: mascot-e-arm 1.6s ease-in-out infinite;
    }

    /* 思考狀態 F（is-thinking-idea）：方案 F 托腮思考＋靈感小燈泡動畫 */
    .mascot-svg .mascot-f-chin-arm {
      transform-origin: 112px 236px;
    }

    .mascot-svg .mascot-f-bulb-glow {
      transform-origin: 322px 82px;
    }

    .mascot-svg .mascot-f-bulb-rays {
      transform-origin: 322px 80px;
    }

    .mascot-svg.is-thinking-idea .mascot-f-float {
      animation: mascot-f-float 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-shadow {
      animation: mascot-f-shadow 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-tilt {
      animation: mascot-f-tilt 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-eyes {
      animation: mascot-f-eyes 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-tassel {
      animation: mascot-f-tassel 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-chin-arm {
      animation: mascot-f-chin-tap 1.6s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-dot-1 {
      animation: mascot-f-dot-1 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-dot-2 {
      animation: mascot-f-dot-2 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-bulb-glow {
      animation: mascot-f-glow 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-bulb-body {
      animation: mascot-f-bulb 3.2s ease-in-out infinite;
    }

    .mascot-svg.is-thinking-idea .mascot-f-bulb-rays {
      animation: mascot-f-rays 3.2s ease-in-out infinite;
    }

    @keyframes mascot-breathe {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    @keyframes mascot-shadow-breathe {
      0%, 100% { transform: scaleX(1); opacity: 1; }
      50% { transform: scaleX(0.92); opacity: 0.85; }
    }

    @keyframes mascot-blink {
      0%, 91%, 98%, 100% { transform: scaleY(1); }
      94%, 95.5% { transform: scaleY(0.1); }
    }

    @keyframes mascot-smile-talk {
      0%, 49.9% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }

    @keyframes mascot-open-talk {
      0%, 49.9% { opacity: 0; }
      50%, 100% { opacity: 1; }
    }

    @keyframes mascot-wave-scroll {
      0%, 100% { transform: rotate(0deg); }
      35% { transform: rotate(-8deg); }
      70% { transform: rotate(4deg); }
    }

    @keyframes mascot-sway-tassel {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(7deg); }
    }

    @keyframes mascot-b-lean {
      0%, 100% { transform: rotate(-2deg) translateX(0px); }
      28% { transform: rotate(-7deg) translateX(-7px); }
      52% { transform: rotate(-5.5deg) translateX(-4px); }
      74% { transform: rotate(-2deg) translateX(0px); }
    }

    @keyframes mascot-b-eyes {
      0%, 100% { transform: translate(-4.5px, -3px); }
      25% { transform: translate(-5px, 1px); }
      50% { transform: translate(-3.5px, 2px); }
      75% { transform: translate(-4.5px, -5px); }
    }

    @keyframes mascot-b-tassel {
      0%, 100% { transform: rotate(-4deg); }
      30% { transform: rotate(9deg); }
      60% { transform: rotate(-6deg); }
    }

    @keyframes mascot-b-book-slide {
      0%, 14% { transform: translateX(0px) rotate(0deg); }
      34% { transform: translateX(38px) rotate(8deg); }
      58% { transform: translateX(38px) rotate(8deg); }
      78%, 100% { transform: translateX(0px) rotate(0deg); }
    }

    @keyframes mascot-b-top-peek {
      0%, 62%, 100% { transform: translateY(0px) rotate(0deg); }
      74% { transform: translateY(-7px) rotate(-4deg); }
      86% { transform: translateY(0px) rotate(0deg); }
    }

    @keyframes mascot-b-arm-reach {
      0%, 14% { transform: rotate(0deg) translateX(0px); }
      34% { transform: rotate(22deg) translateX(-14px); }
      58% { transform: rotate(16deg) translateX(-8px); }
      78%, 100% { transform: rotate(0deg) translateX(0px); }
    }

    @keyframes mascot-b-mag-scan {
      0%, 100% { transform: rotate(-10deg) translateY(0px); }
      32% { transform: rotate(-22deg) translateY(-10px); }
      60% { transform: rotate(-4deg) translateY(6px); }
    }

    @keyframes mascot-a-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }

    @keyframes mascot-a-shadow {
      0%, 100% { transform: scaleX(1); opacity: 1; }
      50% { transform: scaleX(0.93); opacity: 0.85; }
    }

    @keyframes mascot-a-nod {
      0%, 100% { transform: rotate(-1.5deg) translateY(0px); }
      50% { transform: rotate(1.8deg) translateY(2px); }
    }

    @keyframes mascot-a-eyes {
      0% { transform: translate(-3.5px, 4.5px); }
      38% { transform: translate(3.5px, 4.5px); }
      50% { transform: translate(-3.2px, 5.2px); }
      88% { transform: translate(3.5px, 5.2px); }
      100% { transform: translate(-3.5px, 4.5px); }
    }

    @keyframes mascot-a-tassel {
      0%, 100% { transform: rotate(-5deg); }
      50% { transform: rotate(7deg); }
    }

    @keyframes mascot-a-arm-turn {
      0%, 100% { transform: rotate(0deg); }
      28% { transform: rotate(-11deg); }
      52% { transform: rotate(-4deg); }
      75% { transform: rotate(2deg); }
    }

    @keyframes mascot-a-page-flip {
      0% { transform: scaleX(1) skewY(0deg) translateY(0px); opacity: 0; }
      10% { transform: scaleX(1) skewY(0deg) translateY(0px); opacity: 1; }
      35% { transform: scaleX(0.45) skewY(-12deg) translateY(-4px); opacity: 1; }
      50% { transform: scaleX(0.06) skewY(-16deg) translateY(-6px); opacity: 0.96; }
      66% { transform: scaleX(-0.45) skewY(12deg) translateY(-4px); opacity: 1; }
      90% { transform: scaleX(-0.98) skewY(0deg) translateY(0px); opacity: 1; }
      100% { transform: scaleX(-0.98) skewY(0deg) translateY(0px); opacity: 0; }
    }

    @keyframes mascot-a-page-shade {
      0%, 12% { opacity: 0; }
      48% { opacity: 0.22; }
      82%, 100% { opacity: 0; }
    }

    @keyframes mascot-a-sparkle {
      0%, 100% { opacity: 0; transform: scale(0.4) translateY(4px) rotate(0deg); }
      50% { opacity: 0.95; transform: scale(1) translateY(-5px) rotate(18deg); }
    }

    @keyframes mascot-b-shadow {
      0%, 100% { transform: scaleX(1); opacity: 1; }
      35% { transform: scaleX(1.04) translateX(-4px); opacity: 0.92; }
    }

    @keyframes mascot-c-lean {
      0%, 100% { transform: rotate(2deg) translateY(0px); }
      50% { transform: rotate(5deg) translateY(2px); }
    }

    @keyframes mascot-c-eyes {
      0%, 100% { transform: translate(4.5px, -1px); }
      35% { transform: translate(5.5px, 2.2px); }
      70% { transform: translate(4.5px, -3px); }
    }

    @keyframes mascot-c-tassel {
      0%, 100% { transform: rotate(-5deg); }
      50% { transform: rotate(7deg); }
    }

    @keyframes mascot-c-tap {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(6px); }
    }

    @keyframes mascot-c-scroll {
      0% { transform: translateY(0px); }
      100% { transform: translateY(-108px); }
    }

    @keyframes mascot-c-glint {
      0%, 60%, 100% { opacity: 0.35; }
      75% { opacity: 1; }
      90% { opacity: 0.55; }
    }

    @keyframes mascot-c-shadow {
      0%, 100% { transform: scaleX(1); }
      50% { transform: scaleX(1.03); }
    }

    @keyframes mascot-e-bob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }

    @keyframes mascot-e-shadow {
      0%, 100% { transform: scaleX(1); opacity: 1; }
      50% { transform: scaleX(0.95); opacity: 0.88; }
    }

    @keyframes mascot-e-nod {
      0%, 100% { transform: rotate(-1.2deg); }
      50% { transform: rotate(1.8deg); }
    }

    @keyframes mascot-e-eyes {
      0%, 100% { transform: translate(-2.5px, 4.8px); }
      35% { transform: translate(0px, 3.8px); }
      68% { transform: translate(3.5px, 4.2px); }
    }

    @keyframes mascot-e-tassel {
      0%, 100% { transform: rotate(-5deg); }
      50% { transform: rotate(6deg); }
    }

    @keyframes mascot-e-card-1 {
      0%, 8% { transform: translateY(0px) rotate(0deg); }
      24%, 42% { transform: translateY(-36px) rotate(-2deg); }
      56%, 100% { transform: translateY(0px) rotate(0deg); }
    }

    @keyframes mascot-e-card-2 {
      0%, 48% { transform: translateY(0px) rotate(0deg); }
      64%, 82% { transform: translateY(-34px) rotate(2.5deg); }
      95%, 100% { transform: translateY(0px) rotate(0deg); }
    }

    @keyframes mascot-e-arm {
      0%, 100% { transform: rotate(0deg); }
      38% { transform: rotate(-13deg); }
      65% { transform: rotate(-4deg); }
    }

    @keyframes mascot-f-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }

    @keyframes mascot-f-shadow {
      0%, 100% { transform: scaleX(1); opacity: 1; }
      50% { transform: scaleX(0.92); opacity: 0.85; }
    }

    @keyframes mascot-f-tilt {
      0%, 100% { transform: rotate(-3deg); }
      45% { transform: rotate(-8deg); }
      72% { transform: rotate(-2deg); }
    }

    @keyframes mascot-f-eyes {
      0%, 100% { transform: translate(2px, -3.5px); }
      45% { transform: translate(4.5px, -5.5px); }
      78% { transform: translate(3.5px, -4.5px); }
    }

    @keyframes mascot-f-tassel {
      0%, 100% { transform: rotate(-4deg); }
      45% { transform: rotate(9deg); }
      78% { transform: rotate(-6deg); }
    }

    @keyframes mascot-f-chin-tap {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-3.5deg); }
    }

    @keyframes mascot-f-dot-1 {
      0%, 12%, 100% { opacity: 0.2; transform: translateY(3px) scale(0.8); }
      38%, 68% { opacity: 0.95; transform: translateY(-2px) scale(1); }
    }

    @keyframes mascot-f-dot-2 {
      0%, 24%, 100% { opacity: 0.15; transform: translateY(4px) scale(0.75); }
      48%, 74% { opacity: 0.95; transform: translateY(-3px) scale(1.05); }
    }

    @keyframes mascot-f-glow {
      0%, 36%, 100% { opacity: 0.08; transform: scale(0.72); }
      62%, 78% { opacity: 0.95; transform: scale(1.12); }
    }

    @keyframes mascot-f-bulb {
      0%, 36%, 100% { fill: #FFF3C4; }
      62%, 78% { fill: #FDE047; }
    }

    @keyframes mascot-f-rays {
      0%, 40%, 100% { opacity: 0; transform: scale(0.65); }
      62%, 78% { opacity: 1; transform: scale(1.08); }
    }

    .thinking-mascot {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .thinking-mascot.is-book,
    .thinking-mascot.is-archive,
    .thinking-mascot.is-idea {
      width: 72px;
      height: 72px;
    }

    .thinking-mascot.is-shelf,
    .thinking-mascot.is-laptop {
      width: 92px;
      height: 72px;
    }

    .thinking-mascot .mascot-svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
    }

    @media (prefers-reduced-motion: reduce) {
      .mascot-svg *,
      .dots span {
        animation: none !important;
        transition: none !important;
      }
      .reply-extras {
        transition: none !important;
        transform: none !important;
      }
      .mascot-svg .mascot-mouth-open,
      .mascot-svg .mascot-a-page-flip-1,
      .mascot-svg .mascot-a-page-flip-2,
      .mascot-svg .mascot-a-sparkle-1,
      .mascot-svg .mascot-a-sparkle-2,
      .mascot-svg .mascot-f-bulb-rays,
      .mascot-svg .mascot-f-bulb-glow {
        opacity: 0 !important;
      }
      .mascot-svg .mascot-mouth-smile {
        opacity: 1 !important;
      }
    }

    .starter-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .starter-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 0;
      letter-spacing: 0.04em;
    }

    .starter-shuffle-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.3;
      white-space: nowrap;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .starter-shuffle-btn:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--link-color);
    }

    .starter-shuffle-btn:active {
      transform: scale(0.97);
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
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 13.5px;
      line-height: 1.45;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.15s ease;
    }

    .starter-btn:hover {
      background: var(--accent-soft-hover);
      transform: translateY(-1px);
    }

    .starter-btn:active {
      transform: scale(0.99);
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
      background: var(--cta-bg);
      color: var(--cta-text);
      border-bottom-right-radius: 4px;
      white-space: pre-wrap;
    }

    .msg-row.ai .bubble {
      background: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-bottom-left-radius: 4px;
      width: 100%;
      max-width: 100%;
    }

    .msg-row.error .bubble {
      background: var(--status-error-bg);
      color: var(--status-error-text);
      border: 1px solid var(--status-error-border);
    }

    .error-banner {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .error-icon {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.4;
      flex-shrink: 0;
    }

    .error-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .retry-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid var(--status-error-border);
      background: var(--bg-surface);
      color: var(--status-error-text);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      line-height: 1.3;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.12s ease;
    }

    .retry-btn:hover {
      background: var(--status-error-bg);
    }

    .retry-btn:active {
      transform: scale(0.98);
    }

    .retry-btn.is-secondary {
      border-color: var(--border-control);
      color: var(--text-secondary);
      font-weight: 500;
    }

    .retry-btn.is-secondary:hover {
      background: var(--accent-soft);
      color: var(--text-primary);
    }

    .md-content .stream-pending {
      display: none !important;
    }

    .msg-row.ai .bubble.is-streaming {
      cursor: pointer;
    }

    .stream-footer {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }

    .skip-stream-btn {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11.5px;
      line-height: 1.4;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
    }

    .skip-stream-btn:hover {
      color: var(--link-color);
      border-color: var(--accent-border);
      background: var(--accent-soft);
    }

    .reply-extras.is-pending {
      display: none;
    }

    .reply-extras.is-entering {
      opacity: 0;
      transform: translateY(8px);
    }

    .reply-extras.is-visible {
      opacity: 1;
      transform: translateY(0);
      transition: opacity 300ms ease, transform 300ms ease;
    }

    .md-content h2, .md-content h3, .md-content h4 {
      margin: 12px 0 6px;
      color: var(--link-color);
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
      color: var(--link-color);
      text-decoration: underline;
    }

    .md-content hr {
      border: none;
      border-top: 1px solid var(--border-subtle);
      margin: 12px 0;
    }

    .md-content blockquote {
      margin: 10px 0;
      padding: 9px 13px;
      border-left: 3px solid var(--link-color);
      background: var(--accent-soft);
      border-radius: 0 8px 8px 0;
      color: var(--text-primary);
      font-size: 13.5px;
    }

    .md-content code {
      padding: 1px 5px;
      border-radius: 4px;
      background: var(--bg-surface-alt);
      color: var(--text-primary);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.92em;
    }

    .md-table-wrap {
      overflow-x: auto;
      margin: 10px 0;
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      -webkit-overflow-scrolling: touch;
    }

    .md-content table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
      line-height: 1.5;
    }

    .md-content th,
    .md-content td {
      padding: 7px 10px;
      text-align: left;
      border-bottom: 1px solid var(--border-subtle);
      vertical-align: top;
    }

    .md-content th {
      background: var(--bg-surface-alt);
      font-weight: 700;
      color: var(--text-primary);
      white-space: nowrap;
    }

    .md-content tbody tr:last-child td {
      border-bottom: none;
    }

    .sources-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px dashed var(--border-subtle);
    }

    .sources-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--text-secondary);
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
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--link-color);
      font-size: 12.5px;
      font-weight: 500;
      text-decoration: none;
      line-height: 1.35;
      transition: background-color 0.15s ease;
    }

    .source-badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 5px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.35;
      background: var(--bg-surface);
      border: 1px solid var(--accent-border);
      color: var(--text-secondary);
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .source-card:hover {
      background: var(--accent-soft-hover);
    }

    .source-card.no-link {
      cursor: default;
      background: var(--bg-surface-alt);
      border-color: var(--border-subtle);
      color: var(--text-muted);
    }

    .followups-box {
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px dashed var(--border-subtle);
    }

    .followups-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 7px;
    }

    .followups-list {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .followup-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--link-color);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      line-height: 1.35;
      text-align: left;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.12s ease;
    }

    .followup-chip:hover {
      background: var(--accent-soft-hover);
      transform: translateY(-1px);
    }

    .followup-chip:active {
      transform: scale(0.98);
    }

    .msg-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    .feedback-group {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .feedback-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid var(--border-subtle);
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 12px;
      line-height: 1.3;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .feedback-btn:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--text-primary);
    }

    .feedback-btn.is-active-up {
      background: var(--status-success-bg);
      border-color: var(--status-success-border);
      color: var(--status-success-text);
      font-weight: 600;
    }

    .feedback-btn.is-active-down {
      background: var(--status-error-bg);
      border-color: var(--status-error-border);
      color: var(--status-error-text);
      font-weight: 600;
    }

    .feedback-thanks {
      font-size: 11.5px;
      color: var(--text-muted);
    }

    .copy-btn {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid var(--border-control);
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12px;
      line-height: 1.3;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .copy-btn:hover {
      background: var(--accent-soft);
      color: var(--text-primary);
    }

    .copy-btn.copied {
      background: var(--status-success-bg);
      border-color: var(--status-success-border);
      color: var(--status-success-text);
    }

    .typing {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      color: var(--text-secondary);
      font-size: 13.5px;
    }

    .typing-status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      line-height: 1.45;
    }

    .typing-stage-text {
      transition: opacity 0.18s ease;
    }

    .typing-stage-text.is-fading {
      opacity: 0.35;
    }

    .cancel-query-btn {
      margin-left: 4px;
      padding: 2px 9px;
      border-radius: 999px;
      border: 1px solid var(--border-control);
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 12px;
      line-height: 1.35;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
    }

    .cancel-query-btn:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--text-primary);
    }

    .dots {
      display: inline-flex;
      gap: 4px;
    }

    .dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--link-color);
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
      background: var(--bg-surface);
      border-top: 1px solid var(--border-subtle);
      padding: ${isEmbed ? '10px 12px calc(10px + env(safe-area-inset-bottom, 0px))' : '12px 22px calc(12px + env(safe-area-inset-bottom, 0px))'};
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
      border: 1.5px solid var(--border-control);
      border-radius: 12px;
      font: inherit;
      font-size: 14.5px;
      line-height: 22px;
      resize: none;
      overflow-y: hidden;
      background: var(--bg-surface);
      color: var(--text-primary);
      transition: border-color 0.15s ease, background-color 0.2s ease;
    }

    textarea::placeholder {
      color: var(--text-muted);
    }

    .send-btn {
      flex-shrink: 0;
      height: 44px;
      padding: 0 20px;
      border: none;
      border-radius: 12px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-family: inherit;
      font-size: 14.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.1s ease;
    }

    .send-btn:hover:not(:disabled) {
      background: var(--cta-bg-hover);
    }

    .send-btn:active:not(:disabled) {
      background: var(--cta-bg-active);
      transform: scale(0.98);
    }

    /* 禁用態採獨立實色 Token，不使用 opacity: 0.5 */
    .send-btn:disabled {
      background: var(--disabled-bg);
      color: var(--disabled-text);
      cursor: not-allowed;
    }

    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      max-width: 760px;
      margin: 6px auto 0;
      font-size: 12px;
      color: var(--text-muted);
    }

    .disclaimer {
      line-height: 1.45;
    }

    /* 轉介學會同工卡片 & 緊急危機支援卡片 */
    .handoff-card {
      margin-top: 14px;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1.5px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--text-primary);
      font-size: 13.5px;
      line-height: 1.6;
    }

    .handoff-card.is-crisis {
      border-color: var(--status-error-border);
      background: var(--status-error-bg);
      color: var(--status-error-text);
    }

    .handoff-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 6px;
      color: var(--link-color);
    }

    .handoff-card.is-crisis .handoff-title {
      color: var(--status-error-text);
    }

    .handoff-desc {
      margin: 0 0 10px;
      color: var(--text-primary);
    }

    .handoff-card.is-crisis .handoff-desc {
      color: var(--status-error-text);
    }

    .handoff-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .handoff-list li {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px;
    }

    .handoff-card a {
      color: var(--link-color);
      font-weight: 600;
      text-decoration: underline;
    }

    .handoff-card.is-crisis a {
      color: var(--status-error-text);
    }

    .handoff-hotlines {
      margin: 0 0 12px;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--status-error-border);
      background: var(--bg-surface);
      color: var(--text-primary);
    }

    .handoff-hotlines-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--status-error-text);
      margin-bottom: 6px;
    }

    .handoff-divider {
      margin: 10px 0 8px;
      font-size: 12.5px;
      font-weight: 600;
      opacity: 0.9;
    }

    .char-count {
      display: none;
      flex-shrink: 0;
      color: var(--text-secondary);
      font-variant-numeric: tabular-nums;
    }

    .char-count.visible {
      display: inline;
    }

    .char-count.is-over {
      color: var(--status-error-text);
      font-weight: 600;
    }

    .staff-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 12px;
      font-size: 12px;
      color: var(--link-color);
      background: var(--accent-soft);
      border-bottom: 1px solid var(--accent-border);
    }

    .staff-bar.hidden,
    .staff-modal.hidden,
    .staff-err.hidden {
      display: none;
    }

    .staff-bar-exit {
      background: transparent;
      border: 1px solid var(--accent-border);
      color: var(--link-color);
      border-radius: 6px;
      padding: 2px 8px;
      font-size: 11.5px;
      font-family: inherit;
      cursor: pointer;
    }

    .staff-bar-exit:hover {
      background: var(--accent-soft-hover);
    }

    .staff-modal {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(20, 18, 16, 0.48);
    }

    .staff-modal-card {
      width: 100%;
      max-width: 380px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      padding: 18px;
      box-shadow: var(--shadow);
      color: var(--text-primary);
    }

    .staff-modal-title {
      font-size: 16px;
      font-weight: 700;
      margin: 0 0 6px;
    }

    .staff-modal-desc {
      font-size: 13px;
      line-height: 1.5;
      color: var(--text-secondary);
      margin: 0 0 12px;
    }

    .staff-input {
      width: 100%;
      padding: 9px 12px;
      border-radius: 8px;
      border: 1px solid var(--border-control);
      background: var(--bg-canvas);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 14px;
    }

    .staff-err {
      margin-top: 8px;
      font-size: 12.5px;
      color: var(--status-error-text);
    }

    .staff-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 14px;
    }

    @media (max-width: 640px) {
      header {
        padding: 10px 12px;
      }
      .header-top {
        align-items: center;
        gap: 8px;
      }
      .brand {
        gap: 8px;
      }
      .logo-halo.hdr {
        width: 38px;
        height: 38px;
      }
      .thinking-mascot.is-book,
      .thinking-mascot.is-archive,
      .thinking-mascot.is-idea {
        width: 64px;
        height: 64px;
      }
      .thinking-mascot.is-shelf,
      .thinking-mascot.is-laptop {
        width: 80px;
        height: 63px;
      }
      .typing {
        gap: 10px;
      }
      .brand-title {
        display: flex;
        flex-direction: column;
        gap: 1px;
        white-space: normal;
        overflow: visible;
        text-overflow: unset;
      }
      .brand-org {
        font-size: 14px;
        font-weight: 700;
        line-height: 1.25;
      }
      .brand-sep {
        display: none;
      }
      .brand-title .brand-app {
        font-size: 12px;
        font-weight: 600;
        line-height: 1.25;
      }
      .brand-sub {
        display: none;
      }
      .header-actions {
        gap: 5px;
      }
      .btn-ghost {
        padding: 5px 9px;
        font-size: 12px;
      }
      .btn-theme {
        min-width: 30px;
        padding: 5px 7px;
        font-size: 13px;
      }
      .btn-site-full {
        display: none;
      }
      .btn-site-short {
        display: inline;
      }
      main {
        padding: 10px 12px;
      }
      .welcome {
        margin: 8px auto 12px;
        padding: 14px 14px;
      }
      .welcome-hero {
        flex-direction: column;
        gap: 10px;
        margin-bottom: 12px;
      }
      .mascot-stage {
        width: 92px;
        height: 92px;
      }
      .speech-bubble {
        padding: 12px 14px;
      }
      .speech-bubble::before {
        left: 50%;
        top: -8px;
        margin-left: -7px;
        margin-top: 0;
        border-left: 1.5px solid var(--accent-border);
        border-top: 1.5px solid var(--accent-border);
        border-bottom: none;
      }
      .welcome h1.speech-title {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 6px;
        font-size: 18px;
        margin-bottom: 5px;
      }
      .holiday-greeting {
        margin-left: 0;
        margin-top: 2px;
        padding: 0;
        font-size: 12.5px;
        line-height: 1.25;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .welcome.has-holiday {
        margin: 4px auto 8px;
        padding: 11px 13px;
      }
      .welcome.has-holiday .welcome-hero {
        gap: 6px;
        margin-bottom: 8px;
      }
      .welcome.has-holiday .mascot-stage {
        width: 80px;
        height: 80px;
      }
      .welcome.has-holiday .speech-bubble {
        padding: 10px 12px;
      }
      .welcome.has-holiday h1.speech-title {
        font-size: 17px;
        margin-bottom: 4px;
      }
      .welcome.has-holiday p.speech-body {
        font-size: 13px;
        line-height: 1.46;
        min-height: 4.38em;
      }
      .welcome.has-holiday .starter-header {
        margin-bottom: 6px;
      }
      .welcome.has-holiday .starter-label {
        margin-bottom: 0;
      }
      .welcome.has-holiday .starter-grid {
        gap: 6px;
      }
      .welcome.has-holiday .starter-btn {
        padding: 8px 11px;
        font-size: 13px;
        line-height: 1.32;
      }
      .welcome p.speech-body {
        font-size: 13.5px;
        line-height: 1.55;
        min-height: 4.65em;
      }
      .starter-header {
        margin-bottom: 8px;
      }
      .starter-label {
        margin-bottom: 0;
      }
      .starter-grid {
        gap: 8px;
      }
      .starter-btn {
        padding: 9px 12px;
        font-size: 13.5px;
        line-height: 1.38;
      }
      .composer-wrap {
        padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
      }
      textarea {
        font-size: 16px;
        line-height: 22px;
        padding: 9px 14px;
      }
      .staff-input {
        font-size: 16px;
      }
    }
  </style>
</head>
<body>
  <div class="app">
    <header>
      <div class="header-top">
        <div class="brand">
          <div class="logo-halo hdr" aria-hidden="true">${headerLogo}</div>
          <div class="brand-text">
            <div class="brand-title">
              <span class="brand-org">香港性文化學會</span><span class="brand-sep">｜</span><span class="brand-app">AI 性博士</span>
            </div>
            <div class="brand-sub">Hong Kong Sex Culture Society · 公開文章與研究資料庫檢索</div>
          </div>
        </div>
        <div class="header-actions">
          <button id="staffModeBtn" type="button" class="btn-ghost btn-theme" aria-label="同工模式" title="同工模式">🔑</button>
          <button id="themeToggle" type="button" class="btn-ghost btn-theme" aria-label="切換深色或淺色模式" title="切換深色／淺色模式">🌙</button>
          <button id="resetBtn" type="button" class="btn-ghost" title="清除目前對話重新提問">新對話</button>
          <a class="btn-ghost" href="https://blog.scs.org.hk/" target="_blank" rel="noopener noreferrer">
            <span class="btn-site-full">前往學會網站 ↗</span><span class="btn-site-short">學會網站 ↗</span>
          </a>
        </div>
      </div>
    </header>
    <div id="staffBar" class="staff-bar hidden" role="status" aria-live="polite">
      <span id="staffBarText">🔑 同工模式</span>
      <button id="staffExitBtn" type="button" class="staff-bar-exit">退出</button>
    </div>

    <main id="chatScroll">
      <section id="welcomeCard" class="welcome">
        <div class="welcome-hero">
          <div class="mascot-stage" id="heroMascotWrap">${heroLogo}</div>
          <div id="speechBubble" class="speech-bubble" role="button" tabindex="0" title="點擊氣泡可立即顯示完整文字" aria-label="AI 性博士歡迎訊息（點擊立即顯示全文）">
            <h1 id="welcomeHeading" class="speech-title">你好，我是 <span class="brand-app">AI 性博士</span>！</h1>
            <p id="welcomeIntro" class="speech-body">你可以用自然語言向我查詢香港性文化學會的公開文章、專題研究調查、性教育資源、立場聲明及講座邀約資訊。每則回覆均會附上學會原文出處以便進一步閱讀。</p>
          </div>
        </div>
        <div class="starter-header">
          <div class="starter-label">試試點選以下常見問題：</div>
          <button id="shuffleStartersBtn" type="button" class="starter-shuffle-btn" aria-label="換一批常見問題">🔄 換一批</button>
        </div>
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
            maxlength="1200"
            placeholder="輸入你想查詢的問題"
            aria-label="輸入問題"
          ></textarea>
        </div>
        <button id="sendBtn" type="submit" class="send-btn">發問</button>
      </form>
      <div class="meta-row">
        <div class="disclaimer">AI 回答僅供參考，詳情請以學會原文為準。請勿輸入真實姓名或聯絡電話。</div>
        <div id="charCount" class="char-count">0 / 600</div>
      </div>
    </div>
  </div>

  <div id="staffModal" class="staff-modal hidden" role="dialog" aria-modal="true" aria-labelledby="staffModalTitle">
    <div class="staff-modal-card">
      <h2 id="staffModalTitle" class="staff-modal-title">同工模式驗證</h2>
      <p class="staff-modal-desc">輸入學會同工專用 Key 後，可解鎖每日 150 次查詢、單次 2,500 字上限及深度檢索（<code>top_k: 7</code>）。</p>
      <form id="staffKeyForm">
        <input id="staffKeyInput" type="password" class="staff-input" placeholder="輸入同工專用 Key" autocomplete="off" />
        <div id="staffError" class="staff-err hidden"></div>
        <div class="staff-modal-actions">
          <button id="staffCancelBtn" type="button" class="btn-ghost">取消</button>
          <button id="staffSubmitBtn" type="submit" class="send-btn" style="height:36px;padding:0 16px;font-size:13px;">驗證啟用</button>
        </div>
      </form>
    </div>
  </div>

  <div id="resetModal" class="staff-modal hidden" role="dialog" aria-modal="true" aria-labelledby="resetModalTitle">
    <div class="staff-modal-card">
      <h2 id="resetModalTitle" class="staff-modal-title">開始新對話？</h2>
      <p class="staff-modal-desc">目前對話已有多輪紀錄，確定要清除畫面上的對話並開始全新提問嗎？</p>
      <div class="staff-modal-actions">
        <button id="resetCancelBtn" type="button" class="btn-ghost">取消</button>
        <button id="resetConfirmBtn" type="button" class="send-btn" style="height:36px;padding:0 16px;font-size:13px;">確定清除</button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const STARTER_SETS = ${starterSetsJson};
      let starterSetIdx = 0;
      const THINKING_VARIANTS = [
        { key: 'book', cls: 'is-book', tpl: ${thinkingBookLogoJson} },
        { key: 'shelf', cls: 'is-shelf', tpl: ${thinkingShelfLogoJson} },
        { key: 'laptop', cls: 'is-laptop', tpl: ${thinkingLaptopLogoJson} },
        { key: 'archive', cls: 'is-archive', tpl: ${thinkingArchiveLogoJson} },
        { key: 'idea', cls: 'is-idea', tpl: ${thinkingIdeaLogoJson} },
      ];
      let thinkingBag = [];
      let lastThinkingKey = null;

      function pickNextThinkingVariant() {
        if (thinkingBag.length === 0) {
          thinkingBag = THINKING_VARIANTS.slice();
          for (var i = thinkingBag.length - 1; i > 0; i -= 1) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = thinkingBag[i];
            thinkingBag[i] = thinkingBag[j];
            thinkingBag[j] = tmp;
          }
          if (thinkingBag.length > 1 && lastThinkingKey && thinkingBag[0].key === lastThinkingKey) {
            var swapIdx = 1 + Math.floor(Math.random() * (thinkingBag.length - 1));
            var swapTmp = thinkingBag[0];
            thinkingBag[0] = thinkingBag[swapIdx];
            thinkingBag[swapIdx] = swapTmp;
          }
        }
        var next = thinkingBag.shift();
        lastThinkingKey = next.key;
        return next;
      }
      const chatScroll = document.getElementById('chatScroll');
      const welcomeCard = document.getElementById('welcomeCard');
      const heroMascotWrap = document.getElementById('heroMascotWrap');
      const speechBubble = document.getElementById('speechBubble');
      const welcomeHeading = document.getElementById('welcomeHeading');
      const welcomeIntro = document.getElementById('welcomeIntro');
      const starterGrid = document.getElementById('starterGrid');
      const shuffleStartersBtn = document.getElementById('shuffleStartersBtn');
      const messagesEl = document.getElementById('messages');
      const chatForm = document.getElementById('chatForm');
      const inputEl = document.getElementById('questionInput');
      const sendBtn = document.getElementById('sendBtn');
      const resetBtn = document.getElementById('resetBtn');
      const themeToggle = document.getElementById('themeToggle');
      const charCount = document.getElementById('charCount');

      const CHAT_STATE_KEY = 'hkscs-chat-state-v1';
      let history = [];
      let transcript = [];
      let isLoading = false;
      let thinkSeq = 0;
      let personalTurnCount = 0;
      let activeAbortController = null;
      let activeLoadingCleanup = null;

      // === 匿名 Session ID（嚴格 UUID v4，僅存於 sessionStorage，按「新對話」時重置）===
      function generateSessionId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID();
        }
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
          var bytes = new Uint8Array(16);
          window.crypto.getRandomValues(bytes);
          bytes[6] = (bytes[6] & 0x0f) | 0x40;
          bytes[8] = (bytes[8] & 0x3f) | 0x80;
          var hex = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          var r = (Math.random() * 16) | 0;
          return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
        });
      }

      function getOrCreateSessionId() {
        try {
          var existing = sessionStorage.getItem('hkscs-session-id');
          if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) {
            return existing.toLowerCase();
          }
          var created = generateSessionId();
          sessionStorage.setItem('hkscs-session-id', created);
          return created;
        } catch (e) {
          return generateSessionId();
        }
      }

      function resetSessionId() {
        var created = generateSessionId();
        try {
          sessionStorage.setItem('hkscs-session-id', created);
        } catch (e) {}
        return created;
      }

      function saveChatState() {
        try {
          var payload = {
            sessionId: sessionId,
            personalTurnCount: personalTurnCount,
            history: history.slice(-12),
            transcript: transcript.slice(-30),
          };
          sessionStorage.setItem(CHAT_STATE_KEY, JSON.stringify(payload));
        } catch (e) {}
      }

      function clearChatState() {
        try {
          sessionStorage.removeItem(CHAT_STATE_KEY);
        } catch (e) {}
      }

      let sessionId = getOrCreateSessionId();

      // === 節慶自動祝福語（香港時間 Asia/Hong_Kong，支援 ?previewDate=YYYY-MM-DD）===
      ${HOLIDAY_GREETING_CLIENT_CODE}

      function resolveHolidayGreeting() {
        try {
          var params = new URLSearchParams(window.location.search);
          var preview = (params.get('previewDate') || '').trim();
          if (/^\\d{4}-\\d{2}-\\d{2}$/.test(preview)) {
            return getHolidayGreeting(preview);
          }
        } catch (e) {}
        return getHolidayGreeting(new Date());
      }

      const HOLIDAY_TEXT = resolveHolidayGreeting();
      if (HOLIDAY_TEXT && welcomeCard) {
        welcomeCard.classList.add('has-holiday');
      }

      // === 歡迎對話氣泡打字機效果與 SVG 狀態同步 ===
      const HEADING_SEGMENTS = [
        { text: '你好，我是 ', cls: '' },
        { text: 'AI 性博士', cls: 'brand-app' },
        { text: '！', cls: '' },
      ];
      const INTRO_TEXT =
        '你可以用自然語言向我查詢香港性文化學會的公開文章、專題研究調查、性教育資源、立場聲明及講座邀約資訊。每則回覆均會附上學會原文出處以便進一步閱讀。';
      const REDUCED_MOTION =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let introTimer = null;

      function setHeroMascotState(state) {
        var svg = heroMascotWrap ? heroMascotWrap.querySelector('svg') : null;
        if (!svg) return;
        svg.classList.remove('is-idle', 'is-talking', 'is-thinking');
        svg.classList.add(state);
      }

      function createHolidayBadge(hidden) {
        if (!HOLIDAY_TEXT) return null;
        var badge = document.createElement('span');
        badge.className = 'holiday-greeting' + (hidden ? ' is-hidden' : '');
        badge.textContent = HOLIDAY_TEXT;
        return badge;
      }

      function renderHeadingFull() {
        welcomeHeading.textContent = '';
        HEADING_SEGMENTS.forEach(function (seg) {
          if (seg.cls) {
            var span = document.createElement('span');
            span.className = seg.cls;
            span.textContent = seg.text;
            welcomeHeading.appendChild(span);
          } else {
            welcomeHeading.appendChild(document.createTextNode(seg.text));
          }
        });
        var badge = createHolidayBadge(false);
        if (badge) {
          welcomeHeading.appendChild(badge);
        }
      }

      function finishIntroImmediately() {
        if (introTimer) {
          clearInterval(introTimer);
          introTimer = null;
        }
        renderHeadingFull();
        welcomeIntro.textContent = INTRO_TEXT;
        setHeroMascotState('is-idle');
      }

      function startIntroTypewriter() {
        if (introTimer) {
          clearInterval(introTimer);
          introTimer = null;
        }
        if (REDUCED_MOTION) {
          finishIntroImmediately();
          return;
        }

        // 預先建立標題節點，確保「AI 性博士」在打字期間即呈現淺藍色
        welcomeHeading.textContent = '';
        var headingNodes = HEADING_SEGMENTS.map(function (seg) {
          var node = document.createTextNode('');
          if (seg.cls) {
            var span = document.createElement('span');
            span.className = seg.cls;
            span.appendChild(node);
            welcomeHeading.appendChild(span);
          } else {
            welcomeHeading.appendChild(node);
          }
          return { node: node, text: seg.text, len: seg.text.length };
        });
        var holidayBadge = createHolidayBadge(true);
        if (holidayBadge) {
          welcomeHeading.appendChild(holidayBadge);
        }

        welcomeIntro.textContent = '';
        var headingTotal = headingNodes.reduce(function (acc, item) {
          return acc + item.len;
        }, 0);
        var totalChars = headingTotal + INTRO_TEXT.length;
        var pos = 0;

        setHeroMascotState('is-talking');

        introTimer = setInterval(function () {
          pos += 1;
          if (pos <= headingTotal) {
            var remaining = pos;
            for (var i = 0; i < headingNodes.length; i += 1) {
              var segItem = headingNodes[i];
              var take = Math.max(0, Math.min(segItem.len, remaining));
              segItem.node.nodeValue = segItem.text.slice(0, take);
              remaining -= take;
            }
            if (pos === headingTotal && holidayBadge) {
              holidayBadge.classList.remove('is-hidden');
            }
          } else {
            if (pos === headingTotal + 1) {
              headingNodes.forEach(function (segItem) {
                segItem.node.nodeValue = segItem.text;
              });
              if (holidayBadge) {
                holidayBadge.classList.remove('is-hidden');
              }
            }
            welcomeIntro.textContent = INTRO_TEXT.slice(0, pos - headingTotal);
          }

          if (pos >= totalChars) {
            finishIntroImmediately();
          }
        }, 21);
      }

      speechBubble.addEventListener('click', finishIntroImmediately);
      speechBubble.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          finishIntroImmediately();
        }
      });

      // 深色／淺色手動切換（預設淺色，記憶於 localStorage）
      function syncThemeButton() {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        themeToggle.setAttribute('title', isDark ? '切換至淺色模式' : '切換至深色模式');
        themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }

      themeToggle.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try {
          localStorage.setItem('hkscs-theme', next);
        } catch (e) {}
        syncThemeButton();
      });

      syncThemeButton();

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

      function splitTableCells(line) {
        var trimmed = String(line || '').trim();
        if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
        if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
        return trimmed.split('|').map(function (cell) {
          return cell.trim();
        });
      }

      function isTableSeparator(line) {
        var trimmed = String(line || '').trim();
        if (trimmed.indexOf('|') === -1) return false;
        var cells = splitTableCells(trimmed);
        if (cells.length < 2) return false;
        return cells.every(function (cell) {
          return /^:?-{3,}:?$/.test(cell);
        });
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

          if (trimmed.indexOf('|') !== -1 && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
            const headers = splitTableCells(trimmed);
            if (headers.length >= 2) {
              closeList();
              const colCount = headers.length;
              html.push('<div class="md-table-wrap"><table><thead><tr>');
              for (let c = 0; c < colCount; c++) {
                html.push('<th>' + formatInline(escapeHtml(headers[c])) + '</th>');
              }
              html.push('</tr></thead><tbody>');
              i += 2;
              while (i < lines.length) {
                const rowTrimmed = lines[i].trim();
                if (!rowTrimmed || rowTrimmed.indexOf('|') === -1) {
                  i -= 1;
                  break;
                }
                const cells = splitTableCells(rowTrimmed);
                html.push('<tr>');
                for (let c = 0; c < colCount; c++) {
                  html.push('<td>' + formatInline(escapeHtml(cells[c] || '')) + '</td>');
                }
                html.push('</tr>');
                i += 1;
              }
              html.push('</tbody></table></div>');
              continue;
            }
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

      let activeStreamCleanup = null;

      function isNearBottom(threshold) {
        var gap = chatScroll.scrollHeight - chatScroll.scrollTop - chatScroll.clientHeight;
        return gap <= (threshold || 64);
      }

      function scrollToBottom() {
        chatScroll.scrollTop = chatScroll.scrollHeight;
      }

      function revealExtras(extrasEl, instant) {
        if (!extrasEl) return;
        extrasEl.classList.remove('is-pending');
        if (instant || REDUCED_MOTION) {
          extrasEl.classList.remove('is-entering');
          extrasEl.classList.add('is-visible');
          return;
        }
        extrasEl.classList.add('is-entering');
        void extrasEl.offsetHeight;
        extrasEl.classList.remove('is-entering');
        extrasEl.classList.add('is-visible');
      }

      function animateAiReveal(contentEl, bubbleEl, extrasEl, initialStickToBottom) {
        if (activeStreamCleanup) {
          activeStreamCleanup(true);
        }

        if (REDUCED_MOTION) {
          revealExtras(extrasEl, true);
          if (initialStickToBottom) scrollToBottom();
          return;
        }

        var entries = [];
        var walker = document.createTreeWalker(contentEl, NodeFilter.SHOW_TEXT, null);
        var node;
        var totalChars = 0;
        while ((node = walker.nextNode())) {
          var fullText = node.nodeValue || '';
          if (fullText.length === 0) continue;
          var chars = Array.from(fullText);
          entries.push({
            node: node,
            fullText: fullText,
            chars: chars,
            revealed: false,
          });
          totalChars += chars.length;
          node.nodeValue = '';
        }

        if (totalChars === 0) {
          revealExtras(extrasEl, false);
          if (initialStickToBottom) scrollToBottom();
          return;
        }

        var allEls = contentEl.querySelectorAll('*');
        for (var i = 0; i < allEls.length; i++) {
          allEls[i].classList.add('stream-pending');
        }

        var BASE_CHARS_PER_SEC = 165;
        var MIN_DURATION_MS = 250;
        var MAX_DURATION_MS = 3800;
        var targetDuration = Math.min(
          MAX_DURATION_MS,
          Math.max(MIN_DURATION_MS, Math.round((totalChars / BASE_CHARS_PER_SEC) * 1000))
        );

        var stickToBottom = initialStickToBottom !== false;
        var finished = false;
        var rafId = null;
        var startTime = performance.now();
        var shownCount = 0;
        var entryIdx = 0;
        var charOffset = 0;

        var streamFooter = document.createElement('div');
        streamFooter.className = 'stream-footer';
        var skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.className = 'skip-stream-btn';
        skipBtn.textContent = '顯示全文';
        streamFooter.appendChild(skipBtn);
        bubbleEl.appendChild(streamFooter);
        bubbleEl.classList.add('is-streaming');

        function revealElementChain(textNode) {
          var el = textNode.parentElement;
          while (el && el !== contentEl) {
            el.classList.remove('stream-pending');
            var prev = el.previousElementSibling;
            if (prev && prev.tagName === 'HR') {
              prev.classList.remove('stream-pending');
            }
            el = el.parentElement;
          }
        }

        function onScroll() {
          if (!isNearBottom(64)) {
            stickToBottom = false;
          } else if (isNearBottom(36)) {
            stickToBottom = true;
          }
        }

        function onSkipClick(e) {
          e.stopPropagation();
          finishReveal(true);
        }

        function onBubbleClick(e) {
          if (e.target && e.target.closest && e.target.closest('a, button')) {
            return;
          }
          var sel = window.getSelection ? window.getSelection() : null;
          if (sel && String(sel).length > 0) {
            return;
          }
          finishReveal(true);
        }

        function finishReveal(instant) {
          if (finished) return;
          finished = true;
          if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          chatScroll.removeEventListener('scroll', onScroll);
          bubbleEl.removeEventListener('click', onBubbleClick);
          skipBtn.removeEventListener('click', onSkipClick);
          bubbleEl.classList.remove('is-streaming');
          if (streamFooter.parentNode) {
            streamFooter.parentNode.removeChild(streamFooter);
          }
          if (activeStreamCleanup === finishReveal) {
            activeStreamCleanup = null;
          }

          for (var j = 0; j < entries.length; j++) {
            entries[j].node.nodeValue = entries[j].fullText;
          }
          for (var k = 0; k < allEls.length; k++) {
            allEls[k].classList.remove('stream-pending');
          }

          revealExtras(extrasEl, Boolean(instant));
          if (stickToBottom) {
            scrollToBottom();
          }
        }

        function step(now) {
          if (finished) return;
          var elapsed = Math.max(0, now - startTime);
          var targetCount = Math.min(
            totalChars,
            Math.max(1, Math.floor((elapsed / targetDuration) * totalChars))
          );

          while (shownCount < targetCount && entryIdx < entries.length) {
            var entry = entries[entryIdx];
            if (!entry.revealed) {
              entry.revealed = true;
              revealElementChain(entry.node);
            }
            var remainingInNode = entry.chars.length - charOffset;
            var take = Math.min(remainingInNode, targetCount - shownCount);
            charOffset += take;
            shownCount += take;
            entry.node.nodeValue = entry.chars.slice(0, charOffset).join('');
            if (charOffset >= entry.chars.length) {
              entry.node.nodeValue = entry.fullText;
              entryIdx += 1;
              charOffset = 0;
            }
          }

          if (stickToBottom) {
            scrollToBottom();
          }

          if (shownCount >= totalChars || elapsed >= targetDuration) {
            finishReveal(false);
            return;
          }

          rafId = requestAnimationFrame(step);
        }

        chatScroll.addEventListener('scroll', onScroll, { passive: true });
        skipBtn.addEventListener('click', onSkipClick);
        bubbleEl.addEventListener('click', onBubbleClick);
        activeStreamCleanup = finishReveal;
        rafId = requestAnimationFrame(step);
      }

      let maxQuestionChars = 600;
      const staffModeBtn = document.getElementById('staffModeBtn');
      const staffBar = document.getElementById('staffBar');
      const staffBarText = document.getElementById('staffBarText');
      const staffExitBtn = document.getElementById('staffExitBtn');
      const staffModal = document.getElementById('staffModal');
      const staffKeyForm = document.getElementById('staffKeyForm');
      const staffKeyInput = document.getElementById('staffKeyInput');
      const staffError = document.getElementById('staffError');
      const staffCancelBtn = document.getElementById('staffCancelBtn');
      const staffSubmitBtn = document.getElementById('staffSubmitBtn');

      function applyQuotaState(quota) {
        if (!quota || typeof quota !== 'object') return;
        if (typeof quota.maxChars === 'number' && quota.maxChars > 0) {
          maxQuestionChars = quota.maxChars;
          inputEl.setAttribute('maxlength', String(maxQuestionChars * 2));
        }
        if (quota.tier === 'staff') {
          var lbl = quota.label ? String(quota.label) + ' · ' : '';
          var rem = typeof quota.remaining === 'number' ? quota.remaining : '–';
          var lim = typeof quota.dailyLimit === 'number' ? quota.dailyLimit : 150;
          staffBarText.textContent = '🔑 同工模式（' + lbl + '今日剩餘 ' + rem + ' / ' + lim + ' 次）';
          staffBar.classList.remove('hidden');
          staffModeBtn.setAttribute('title', '同工模式（已啟用）');
        } else {
          staffBar.classList.add('hidden');
          staffModeBtn.setAttribute('title', '同工模式');
        }
        autoResize();
      }

      async function loadQuotaStatus() {
        try {
          var res = await fetch('/api/auth/staff-key', { credentials: 'same-origin' });
          if (!res.ok) return;
          var data = await res.json().catch(function () { return null; });
          applyQuotaState(data);
        } catch (e) {}
      }

      function closeStaffModal() {
        staffModal.classList.add('hidden');
        staffError.classList.add('hidden');
        staffKeyInput.value = '';
      }

      staffModeBtn.addEventListener('click', function () {
        staffError.classList.add('hidden');
        staffModal.classList.remove('hidden');
        setTimeout(function () { staffKeyInput.focus(); }, 20);
      });

      staffCancelBtn.addEventListener('click', closeStaffModal);
      staffModal.addEventListener('click', function (e) {
        if (e.target === staffModal) closeStaffModal();
      });

      staffKeyForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var keyVal = String(staffKeyInput.value || '').trim();
        if (!keyVal) {
          staffError.textContent = '請輸入同工專用 Key。';
          staffError.classList.remove('hidden');
          return;
        }
        staffSubmitBtn.disabled = true;
        staffError.classList.add('hidden');
        try {
          var res = await fetch('/api/auth/staff-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ key: keyVal }),
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            staffError.textContent = data.error || '驗證失敗，請確認 Key 是否正確。';
            staffError.classList.remove('hidden');
            return;
          }
          applyQuotaState(data);
          closeStaffModal();
        } catch (err) {
          staffError.textContent = '網絡連線失敗，請稍後再試。';
          staffError.classList.remove('hidden');
        } finally {
          staffSubmitBtn.disabled = false;
        }
      });

      staffExitBtn.addEventListener('click', async function () {
        try {
          var res = await fetch('/api/auth/staff-key', {
            method: 'DELETE',
            credentials: 'same-origin',
          });
          var data = await res.json().catch(function () { return null; });
          applyQuotaState(data || { tier: 'public', maxChars: 600 });
        } catch (e) {}
      });

      loadQuotaStatus();

      function isMobileOrTouchDevice() {
        try {
          if (typeof window.matchMedia === 'function') {
            if (window.matchMedia('(pointer: coarse)').matches) return true;
            if (window.matchMedia('(hover: none)').matches) return true;
          }
          if (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) {
            return true;
          }
        } catch (e) {}
        return false;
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
        var isOver = len > maxQuestionChars;
        charCount.textContent = isOver
          ? '問題請勿超過 ' + maxQuestionChars + ' 字（' + len + ' / ' + maxQuestionChars + '）'
          : len + ' / ' + maxQuestionChars;
        charCount.classList.toggle('visible', len > 300 || isOver);
        charCount.classList.toggle('is-over', isOver);
      }

      async function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return;
        }
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      function formatSourceBadge(src) {
        if (!src || typeof src !== 'object') return '';
        if (src.type === 'page') return '學會資訊';
        if (src.type === 'custom') return '學會文件';
        if (typeof src.date === 'string') {
          var ymMatch = src.date.match(/^(\\d{4}-\\d{2})/);
          if (ymMatch) return ymMatch[1];
          var yMatch = src.date.match(/^(\\d{4})/);
          if (yMatch) return yMatch[1];
        }
        return '';
      }

      function formatCopyPayload(answer, sources) {
        var base = String(answer || '').trim();
        if (!Array.isArray(sources) || sources.length === 0) {
          return base;
        }
        var lines = sources.map(function (src) {
          var badge = formatSourceBadge(src);
          var prefix = badge ? '[' + badge + '] ' : '';
          var title = String(src.title || '學會文章').trim();
          var line = '• ' + prefix + title;
          if (src.url) {
            line += '\\n  ' + src.url;
          }
          return line;
        });
        return base + '\\n\\n參考文章出處（香港性文化學會）：\\n' + lines.join('\\n');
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
        return row;
      }

      function appendLoadingBubble(onCancel) {
        var variant = pickNextThinkingVariant();
        thinkSeq += 1;
        var thinkSvg = variant.tpl.replace(/think-tpl/g, 'think-' + thinkSeq);
        const row = document.createElement('div');
        row.className = 'msg-row ai';
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.innerHTML =
          '<div class="typing"><span class="thinking-mascot ' +
          variant.cls +
          '" aria-hidden="true">' +
          thinkSvg +
          '</span><span class="typing-status"><div class="dots"><span></span><span></span><span></span></div><span class="typing-stage-text">正在檢索香港性文化學會資料庫…</span><button type="button" class="cancel-query-btn" aria-label="取消查詢">取消</button></span></div>';
        row.appendChild(bubble);
        messagesEl.appendChild(row);
        scrollToBottom();

        var stageEl = bubble.querySelector('.typing-stage-text');
        var cancelBtn = bubble.querySelector('.cancel-query-btn');
        var stageTimers = [];
        var cleaned = false;

        function scheduleStage(delayMs, nextText) {
          var t = setTimeout(function () {
            if (cleaned || !stageEl) return;
            stageEl.classList.add('is-fading');
            var swapT = setTimeout(function () {
              if (cleaned || !stageEl) return;
              stageEl.textContent = nextText;
              stageEl.classList.remove('is-fading');
            }, 180);
            stageTimers.push(swapT);
          }, delayMs);
          stageTimers.push(t);
        }

        scheduleStage(3500, '已找到相關文章，AI 性博士正在整理重點…');
        scheduleStage(7000, '內容較豐富，正在核對出處連結…');
        scheduleStage(12000, '資料庫檢索稍花時間，請再稍候片刻…');

        function handleCancelClick() {
          if (typeof onCancel === 'function') {
            onCancel();
          }
        }

        if (cancelBtn) {
          cancelBtn.addEventListener('click', handleCancelClick);
        }

        function cleanup() {
          if (cleaned) return;
          cleaned = true;
          stageTimers.forEach(function (id) {
            clearTimeout(id);
          });
          stageTimers = [];
          if (cancelBtn) {
            cancelBtn.removeEventListener('click', handleCancelClick);
          }
        }

        return { row: row, cleanup: cleanup };
      }

      function buildHandoffCard(handoff) {
        if (!handoff || (handoff.type !== 'staff' && handoff.type !== 'crisis')) {
          return null;
        }
        var isCrisis = handoff.type === 'crisis';
        var card = document.createElement('div');
        card.className = 'handoff-card' + (isCrisis ? ' is-crisis' : '');
        card.setAttribute('role', isCrisis ? 'alert' : 'note');

        if (isCrisis) {
          card.innerHTML =
            '<div class="handoff-title"><span aria-hidden="true">🆘</span><span>如你正面對即時危機，請立即尋求 24 小時免費專業支援</span></div>' +
            '<p class="handoff-desc">你並不孤單，現在就可以聯絡受過訓練的專業輔導人員傾談：</p>' +
            '<div class="handoff-hotlines">' +
            '<div class="handoff-hotlines-title">香港 24 小時緊急支援熱線</div>' +
            '<ul class="handoff-list">' +
            '<li><strong>撒瑪利亞防止自殺會：</strong><a href="tel:23892222">2389 2222</a></li>' +
            '<li><strong>社會福利署熱線：</strong><a href="tel:23432255">2343 2255</a></li>' +
            '</ul>' +
            '</div>' +
            '<div class="handoff-divider">香港性文化學會同工聯絡方式：</div>' +
            '<ul class="handoff-list">' +
            '<li><strong>電話：</strong><a href="tel:31651858">3165 1858</a>（辦公時間：星期一至五 上午 9:00 – 下午 6:00）</li>' +
            '<li><strong>WhatsApp：</strong><a href="https://wa.me/85252001161" target="_blank" rel="noopener noreferrer">5200 1161 ↗</a></li>' +
            '<li><strong>電郵：</strong><a href="mailto:info@scs.org.hk">info@scs.org.hk</a></li>' +
            '<li><strong>聯絡頁面：</strong><a href="https://blog.scs.org.hk/%E8%81%AF%E7%B5%A1%E6%88%91%E5%80%91/" target="_blank" rel="noopener noreferrer">前往學會聯絡我們 ↗</a></li>' +
            '</ul>';
        } else {
          card.innerHTML =
            '<div class="handoff-title"><span aria-hidden="true">🤝</span><span>歡迎與香港性文化學會同工聯絡</span></div>' +
            '<p class="handoff-desc">感受到你對這個議題有很多深入的思考與關心。AI 的回覆始終有限，如果你希望有真人同行、進一步傾談或尋求合適支援，歡迎直接聯絡香港性文化學會的同工：</p>' +
            '<ul class="handoff-list">' +
            '<li><strong>電話：</strong><a href="tel:31651858">3165 1858</a>（辦公時間：星期一至五 上午 9:00 – 下午 6:00）</li>' +
            '<li><strong>WhatsApp：</strong><a href="https://wa.me/85252001161" target="_blank" rel="noopener noreferrer">5200 1161 ↗</a></li>' +
            '<li><strong>電郵：</strong><a href="mailto:info@scs.org.hk">info@scs.org.hk</a></li>' +
            '<li><strong>聯絡頁面：</strong><a href="https://blog.scs.org.hk/%E8%81%AF%E7%B5%A1%E6%88%91%E5%80%91/" target="_blank" rel="noopener noreferrer">前往學會聯絡我們 ↗</a></li>' +
            '</ul>';
        }
        return card;
      }

      function appendAiMessage(answer, sources, isError, handoff, options) {
        var shouldAnimate =
          !isError &&
          Boolean(answer) &&
          (!options || options.animate !== false) &&
          !REDUCED_MOTION;
        var stickToBottom =
          options && typeof options.stickToBottom === 'boolean'
            ? options.stickToBottom
            : isNearBottom(80);

        const row = document.createElement('div');
        row.className = 'msg-row ai' + (isError ? ' error' : '');
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        let contentEl = null;

        if (isError) {
          const errWrap = document.createElement('div');
          errWrap.className = 'error-banner';
          const icon = document.createElement('span');
          icon.className = 'error-icon';
          icon.setAttribute('aria-hidden', 'true');
          icon.textContent = '⚠';
          const msg = document.createElement('div');
          msg.textContent = answer;
          errWrap.appendChild(icon);
          errWrap.appendChild(msg);
          bubble.appendChild(errWrap);

          if (options && options.retryText) {
            const errActions = document.createElement('div');
            errActions.className = 'error-actions';
            const retryText = String(options.retryText);

            if (options.allowRetry !== false) {
              const retryBtn = document.createElement('button');
              retryBtn.type = 'button';
              retryBtn.className = 'retry-btn';
              retryBtn.textContent = '🔄 重新發送';
              retryBtn.addEventListener('click', function () {
                if (isLoading) return;
                if (row.parentNode) row.parentNode.removeChild(row);
                sendQuestion(retryText, {
                  skipUserBubble: true,
                  source: options.retrySource || 'manual',
                });
              });
              errActions.appendChild(retryBtn);
            }

            const restoreBtn = document.createElement('button');
            restoreBtn.type = 'button';
            restoreBtn.className = 'retry-btn is-secondary';
            restoreBtn.textContent = '放回輸入框';
            restoreBtn.addEventListener('click', function () {
              inputEl.value = retryText;
              autoResize();
              inputEl.focus();
            });
            errActions.appendChild(restoreBtn);
            bubble.appendChild(errActions);
          }
        } else {
          contentEl = document.createElement('div');
          contentEl.className = 'md-content';
          contentEl.innerHTML = renderMarkdown(answer);
          bubble.appendChild(contentEl);
        }

        const extras = document.createElement('div');
        extras.className = 'reply-extras' + (shouldAnimate ? ' is-pending' : '');
        let hasExtras = false;

        if (Array.isArray(sources) && sources.length > 0) {
          hasExtras = true;
          const srcBox = document.createElement('div');
          srcBox.className = 'sources-box';

          const srcTitle = document.createElement('div');
          srcTitle.className = 'sources-title';
          srcTitle.textContent = '參考文章出處（點擊閱讀原文）：';
          srcBox.appendChild(srcTitle);

          const list = document.createElement('div');
          list.className = 'sources-list';

          sources.forEach(function (src) {
            var badgeText = formatSourceBadge(src);
            var cardEl;
            if (src.url) {
              cardEl = document.createElement('a');
              cardEl.className = 'source-card';
              cardEl.href = src.url;
              cardEl.target = '_blank';
              cardEl.rel = 'noopener noreferrer';
            } else {
              cardEl = document.createElement('span');
              cardEl.className = 'source-card no-link';
            }
            if (badgeText) {
              var badgeEl = document.createElement('span');
              badgeEl.className = 'source-badge';
              badgeEl.textContent = badgeText;
              cardEl.appendChild(badgeEl);
            } else if (!src.url) {
              cardEl.appendChild(document.createTextNode('📄 '));
            }
            var labelText = document.createElement('span');
            labelText.textContent = src.title + (src.url ? ' ↗' : '');
            cardEl.appendChild(labelText);
            list.appendChild(cardEl);
          });

          srcBox.appendChild(list);
          extras.appendChild(srcBox);
        }

        if (!isError && handoff) {
          var handoffCard = buildHandoffCard(handoff);
          if (handoffCard) {
            hasExtras = true;
            extras.appendChild(handoffCard);
          }
        }

        if (!isError && options && Array.isArray(options.followUps) && options.followUps.length > 0) {
          hasExtras = true;
          const fuBox = document.createElement('div');
          fuBox.className = 'followups-box';

          const fuTitle = document.createElement('div');
          fuTitle.className = 'followups-title';
          fuTitle.textContent = '你可以繼續追問：';
          fuBox.appendChild(fuTitle);

          const fuList = document.createElement('div');
          fuList.className = 'followups-list';

          options.followUps.slice(0, 2).forEach(function (q) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'followup-chip';
            chip.textContent = '↳ ' + q;
            chip.addEventListener('click', function () {
              sendQuestion(q, { source: 'followup' });
            });
            fuList.appendChild(chip);
          });

          fuBox.appendChild(fuList);
          extras.appendChild(fuBox);
        }

        if (!isError && answer) {
          hasExtras = true;
          const actions = document.createElement('div');
          actions.className = 'msg-actions';

          const fbToken = options && typeof options.feedbackToken === 'string' ? options.feedbackToken : '';
          if (fbToken) {
            const fbGroup = document.createElement('div');
            fbGroup.className = 'feedback-group';
            let currentFb =
              options && (options.feedback === 'up' || options.feedback === 'down')
                ? options.feedback
                : null;
            let fbBusy = false;

            const upBtn = document.createElement('button');
            upBtn.type = 'button';
            upBtn.className = 'feedback-btn';
            upBtn.textContent = '👍 有幫助';
            upBtn.setAttribute('aria-label', '這則回覆有幫助');

            const downBtn = document.createElement('button');
            downBtn.type = 'button';
            downBtn.className = 'feedback-btn';
            downBtn.textContent = '👎 待改善';
            downBtn.setAttribute('aria-label', '這則回覆未能解答或有待改善');

            const thanksEl = document.createElement('span');
            thanksEl.className = 'feedback-thanks';
            thanksEl.setAttribute('aria-live', 'polite');

            function syncFbUi(val, statusText) {
              upBtn.classList.toggle('is-active-up', val === 'up');
              downBtn.classList.toggle('is-active-down', val === 'down');
              upBtn.setAttribute('aria-pressed', val === 'up' ? 'true' : 'false');
              downBtn.setAttribute('aria-pressed', val === 'down' ? 'true' : 'false');
              thanksEl.textContent = statusText !== undefined ? statusText : (val ? '多謝回饋！' : '');
            }

            syncFbUi(currentFb);

            function submitFeedback(clickedVal) {
              if (fbBusy) return;
              const prevVal = currentFb;
              const nextVal = prevVal === clickedVal ? null : clickedVal;
              currentFb = nextVal;
              fbBusy = true;
              syncFbUi(nextVal);
              if (options && options.transcriptEntry) {
                options.transcriptEntry.feedback = nextVal;
                saveChatState();
              }

              fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: fbToken, feedback: nextVal }),
              })
                .then(function (res) {
                  if (!res.ok) throw new Error('HTTP ' + res.status);
                })
                .catch(function () {
                  currentFb = prevVal;
                  if (options && options.transcriptEntry) {
                    options.transcriptEntry.feedback = prevVal;
                    saveChatState();
                  }
                  syncFbUi(prevVal, '回饋暫未儲存');
                })
                .finally(function () {
                  fbBusy = false;
                });
            }

            upBtn.addEventListener('click', function () {
              submitFeedback('up');
            });
            downBtn.addEventListener('click', function () {
              submitFeedback('down');
            });

            fbGroup.appendChild(upBtn);
            fbGroup.appendChild(downBtn);
            fbGroup.appendChild(thanksEl);
            actions.appendChild(fbGroup);
          }

          const hasSources = Array.isArray(sources) && sources.length > 0;
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'copy-btn';
          copyBtn.textContent = '複製回覆';
          copyBtn.setAttribute('title', hasSources ? '複製回覆內容及參考原文連結' : '複製回覆內容');
          copyBtn.addEventListener('click', function () {
            var payloadText = formatCopyPayload(answer, sources);
            copyText(payloadText).then(function () {
              copyBtn.textContent = hasSources ? '✓ 已複製（含出處）' : '✓ 已複製';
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
          extras.appendChild(actions);
        }

        if (hasExtras) {
          bubble.appendChild(extras);
        }

        row.appendChild(bubble);
        messagesEl.appendChild(row);

        if (shouldAnimate && contentEl) {
          animateAiReveal(contentEl, bubble, hasExtras ? extras : null, stickToBottom);
        } else {
          if (hasExtras) {
            extras.classList.add('is-visible');
          }
          if (stickToBottom) {
            scrollToBottom();
          }
        }
      }

      function clearOldFollowUps() {
        var oldBoxes = messagesEl.querySelectorAll('.followups-box');
        for (var i = 0; i < oldBoxes.length; i += 1) {
          if (oldBoxes[i].parentNode) {
            oldBoxes[i].parentNode.removeChild(oldBoxes[i]);
          }
        }
        transcript.forEach(function (item) {
          if (item && item.role === 'ai' && Array.isArray(item.followUps) && item.followUps.length > 0) {
            item.followUps = [];
          }
        });
      }

      function restoreChatState() {
        try {
          var raw = sessionStorage.getItem(CHAT_STATE_KEY);
          if (!raw) return false;
          var saved = JSON.parse(raw);
          if (
            !saved ||
            saved.sessionId !== sessionId ||
            !Array.isArray(saved.transcript) ||
            saved.transcript.length === 0
          ) {
            return false;
          }
          history = Array.isArray(saved.history) ? saved.history.slice(-12) : [];
          personalTurnCount = Math.max(0, Number(saved.personalTurnCount) || 0);
          transcript = saved.transcript.slice(-30);

          finishIntroImmediately();
          welcomeCard.style.display = 'none';
          transcript.forEach(function (item, idx) {
            if (!item || typeof item !== 'object') return;
            if (item.role === 'user' && typeof item.text === 'string') {
              appendUserMessage(item.text);
            } else if (item.role === 'ai' && typeof item.answer === 'string') {
              const isLast = idx === transcript.length - 1;
              appendAiMessage(item.answer, item.sources || [], false, item.handoff || null, {
                animate: false,
                stickToBottom: false,
                followUps: isLast && Array.isArray(item.followUps) ? item.followUps : [],
                feedbackToken: typeof item.feedbackToken === 'string' ? item.feedbackToken : '',
                feedback: item.feedback === 'up' || item.feedback === 'down' ? item.feedback : null,
                transcriptEntry: item,
              });
            }
          });
          scrollToBottom();
          return true;
        } catch (e) {
          return false;
        }
      }

      async function sendQuestion(rawText, options) {
        const text = String(rawText || '').trim();
        if (!text || isLoading) return;
        if (text.length > maxQuestionChars) {
          charCount.textContent =
            '問題請勿超過 ' + maxQuestionChars + ' 字（目前 ' + text.length + ' 字）';
          charCount.classList.add('visible', 'is-over');
          inputEl.focus();
          return;
        }

        if (activeStreamCleanup) {
          activeStreamCleanup(true);
        }
        clearOldFollowUps();
        welcomeCard.style.display = 'none';
        isLoading = true;
        sendBtn.disabled = true;
        inputEl.value = '';
        autoResize();
        if (isMobileOrTouchDevice() && document.activeElement === inputEl) {
          inputEl.blur();
        }

        const skipUserBubble = Boolean(options && options.skipUserBubble);
        const questionSource =
          options && (options.source === 'starter' || options.source === 'followup')
            ? options.source
            : 'manual';
        const userRow = skipUserBubble ? null : appendUserMessage(text);
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        activeAbortController = controller;

        const loadingCtrl = appendLoadingBubble(function () {
          if (controller) {
            controller.abort();
          }
        });
        activeLoadingCleanup = loadingCtrl.cleanup;

        try {
          const fetchOpts = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: text,
              history: history.slice(-12),
              sessionId: sessionId,
              clientPersonalCount: personalTurnCount,
              questionSource: questionSource,
            }),
          };
          if (controller) {
            fetchOpts.signal = controller.signal;
          }
          const res = await fetch('/api/chat', fetchOpts);

          const data = await res.json().catch(function () { return {}; });
          var keepBottom = isNearBottom(80);
          loadingCtrl.cleanup();
          loadingCtrl.row.remove();

          if (data && data.quota) {
            applyQuotaState(data.quota);
          }

          if (!res.ok) {
            var isDailyQuotaExhausted =
              res.status === 429 && data && data.quota && data.quota.remaining === 0;
            var allowRetry =
              !isDailyQuotaExhausted && res.status !== 400 && res.status !== 413;
            appendAiMessage(data.error || '系統暫時未能回應，請稍後再試。', [], true, null, {
              animate: false,
              stickToBottom: keepBottom,
              retryText: text,
              retrySource: questionSource,
              allowRetry: allowRetry,
            });
          } else {
            if (typeof data.personalTurnCount === 'number') {
              personalTurnCount = data.personalTurnCount;
            }
            if (data.sessionId) {
              sessionId = data.sessionId;
              try {
                sessionStorage.setItem('hkscs-session-id', sessionId);
              } catch (e) {}
            }
            const followUpsList = Array.isArray(data.followUps) ? data.followUps.slice(0, 2) : [];
            const feedbackTokenStr =
              typeof data.feedbackToken === 'string' ? data.feedbackToken : '';
            const aiEntry = {
              role: 'ai',
              answer: data.answer,
              sources: data.sources || [],
              handoff: data.handoff || null,
              followUps: followUpsList,
              feedbackToken: feedbackTokenStr,
              feedback: null,
            };
            history.push({ role: 'user', text: text });
            history.push({ role: 'model', text: data.answer });
            if (history.length > 12) {
              history = history.slice(-12);
            }
            transcript.push({ role: 'user', text: text });
            transcript.push(aiEntry);
            if (transcript.length > 30) {
              transcript = transcript.slice(-30);
            }
            saveChatState();
            appendAiMessage(data.answer, data.sources || [], false, data.handoff || null, {
              animate: true,
              stickToBottom: keepBottom,
              followUps: followUpsList,
              feedbackToken: feedbackTokenStr,
              feedback: null,
              transcriptEntry: aiEntry,
            });
          }
        } catch (err) {
          loadingCtrl.cleanup();
          loadingCtrl.row.remove();
          if (err && err.name === 'AbortError') {
            if (userRow && userRow.parentNode) {
              userRow.parentNode.removeChild(userRow);
            }
            if (messagesEl.children.length === 0) {
              welcomeCard.style.display = '';
            }
            if (!inputEl.value.trim()) {
              inputEl.value = text;
              autoResize();
            }
          } else {
            appendAiMessage('網絡連線失敗，請檢查網絡後再試。', [], true, null, {
              animate: false,
              retryText: text,
              retrySource: questionSource,
              allowRetry: true,
            });
          }
        } finally {
          if (activeAbortController === controller) {
            activeAbortController = null;
          }
          if (activeLoadingCleanup === loadingCtrl.cleanup) {
            activeLoadingCleanup = null;
          }
          isLoading = false;
          sendBtn.disabled = false;
          if (!isMobileOrTouchDevice()) {
            inputEl.focus();
          }
        }
      }

      function renderStarters() {
        starterGrid.innerHTML = '';
        const list = STARTER_SETS[starterSetIdx] || STARTER_SETS[0];
        list.forEach(function (q) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'starter-btn';
          btn.textContent = q;
          btn.addEventListener('click', function () {
            sendQuestion(q, { source: 'starter' });
          });
          starterGrid.appendChild(btn);
        });
      }

      renderStarters();

      if (shuffleStartersBtn) {
        shuffleStartersBtn.addEventListener('click', function () {
          starterSetIdx = (starterSetIdx + 1) % STARTER_SETS.length;
          renderStarters();
        });
      }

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

      const resetModal = document.getElementById('resetModal');
      const resetCancelBtn = document.getElementById('resetCancelBtn');
      const resetConfirmBtn = document.getElementById('resetConfirmBtn');

      function closeResetModal() {
        if (resetModal) resetModal.classList.add('hidden');
      }

      function performReset() {
        closeResetModal();
        if (activeStreamCleanup) {
          activeStreamCleanup(true);
        }
        history = [];
        transcript = [];
        personalTurnCount = 0;
        sessionId = resetSessionId();
        clearChatState();
        messagesEl.innerHTML = '';
        welcomeCard.style.display = '';
        inputEl.value = '';
        autoResize();
        startIntroTypewriter();
        chatScroll.scrollTop = 0;
        if (!isMobileOrTouchDevice()) {
          inputEl.focus();
        }
      }

      resetBtn.addEventListener('click', function () {
        if (isLoading) return;
        if (history.length >= 4 && resetModal) {
          resetModal.classList.remove('hidden');
          if (resetCancelBtn) resetCancelBtn.focus();
          return;
        }
        performReset();
      });

      if (resetCancelBtn) {
        resetCancelBtn.addEventListener('click', closeResetModal);
      }
      if (resetConfirmBtn) {
        resetConfirmBtn.addEventListener('click', performReset);
      }
      if (resetModal) {
        resetModal.addEventListener('click', function (e) {
          if (e.target === resetModal) closeResetModal();
        });
      }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && resetModal && !resetModal.classList.contains('hidden')) {
          closeResetModal();
        }
      });

      if (!restoreChatState()) {
        startIntroTypewriter();
      }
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
  const fabLogo = JSON.stringify(
    renderApplePhdSvg({ size: 26, idSuffix: 'fab' })
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim()
  );

  return `(function () {
  if (window.__HKSCS_AI_WIDGET_LOADED__) return;
  window.__HKSCS_AI_WIDGET_LOADED__ = true;

  var ORIGIN = ${safeOrigin};
  var IFRAME_URL = ORIGIN + '/?embed=1';
  var FAB_LOGO = ${fabLogo};

  var style = document.createElement('style');
  style.textContent = [
    '#hkscs-ai-launcher {',
    '  position: fixed; right: 20px; bottom: 20px; z-index: 2147483000;',
    '  display: inline-flex; align-items: center; gap: 9px;',
    '  height: 54px; padding: 0 18px 0 12px; border: none; border-radius: 999px;',
    '  background: #0d7496; color: #fffdf9; cursor: pointer;',
    '  font-family: -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans TC", sans-serif;',
    '  font-size: 14px; font-weight: 600;',
    '  box-shadow: 0 6px 20px rgba(13, 116, 150, 0.30);',
    '  transition: transform 0.18s ease, background-color 0.18s ease;',
    '}',
    '#hkscs-ai-launcher:hover { background: #0a5f7d; transform: translateY(-2px); }',
    '#hkscs-ai-launcher:focus-visible { outline: 2.5px solid #1c8db5; outline-offset: 2px; }',
    '#hkscs-ai-launcher-icon {',
    '  display: inline-flex; align-items: center; justify-content: center;',
    '  width: 32px; height: 32px; border-radius: 999px; background: #fffdf9; padding: 2px; flex-shrink: 0;',
    '}',
    '#hkscs-ai-launcher-icon svg { width: 100%; height: 100%; display: block; }',
    '#hkscs-ai-panel {',
    '  position: fixed; right: 20px; bottom: 86px; z-index: 2147483001;',
    '  width: 410px; max-width: calc(100vw - 32px); height: 640px; max-height: calc(100vh - 110px);',
    '  border-radius: 16px; overflow: hidden; background: #fffdf9;',
    '  box-shadow: 0 14px 44px rgba(42, 33, 27, 0.25);',
    '  border: 1px solid #e5dccf; display: none; flex-direction: column;',
    '}',
    '#hkscs-ai-panel.open { display: flex; }',
    '#hkscs-ai-close {',
    '  position: absolute; top: 8px; right: 8px; z-index: 2;',
    '  width: 28px; height: 28px; border-radius: 50%; border: 1px solid #827366;',
    '  background: #fffdf9; color: #2a211b; font-size: 16px;',
    '  line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center;',
    '  box-shadow: 0 2px 6px rgba(42, 33, 27, 0.14);',
    '}',
    '#hkscs-ai-close:hover { background: #eef8fc; }',
    '#hkscs-ai-close:focus-visible { outline: 2.5px solid #1c8db5; outline-offset: 2px; }',
    '#hkscs-ai-iframe { width: 100%; height: 100%; border: none; }',
    '@media (max-width: 640px) {',
    '  #hkscs-ai-panel {',
    '    inset: 0; width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh;',
    '    border-radius: 0; border: none;',
    '  }',
    '  #hkscs-ai-launcher { right: 14px; bottom: 14px; height: 48px; padding: 0 14px 0 10px; font-size: 13px; }',
    '  #hkscs-ai-launcher-icon { width: 28px; height: 28px; }',
    '}'
  ].join('\\n');
  document.head.appendChild(style);

  var panel = document.createElement('div');
  panel.id = 'hkscs-ai-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '香港性文化學會｜AI 性博士');

  var closeBtn = document.createElement('button');
  closeBtn.id = 'hkscs-ai-close';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '關閉 AI 性博士視窗');
  closeBtn.textContent = '×';

  var iframe = document.createElement('iframe');
  iframe.id = 'hkscs-ai-iframe';
  iframe.title = '香港性文化學會｜AI 性博士';

  panel.appendChild(closeBtn);
  panel.appendChild(iframe);

  var launcher = document.createElement('button');
  launcher.id = 'hkscs-ai-launcher';
  launcher.type = 'button';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = '<span id="hkscs-ai-launcher-icon" aria-hidden="true">' + FAB_LOGO + '</span><span>詢問 AI 性博士</span>';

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
