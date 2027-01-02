import { APPLE_PHD_FAVICON_DATA_URI, renderApplePhdSvg } from './logo.js';
import { MODEL_PRICING_USD_PER_1M, USD_TO_HKD } from './pricing.js';

function sanitizeNonce(nonce) {
  return String(nonce || '').replace(/[^A-Za-z0-9+/=_-]/g, '');
}

function buildNonceAttr(nonce) {
  const safe = sanitizeNonce(nonce);
  return safe ? ` nonce="${safe}"` : '';
}

function renderAdminHead({ nonceAttr }) {
  return `<!DOCTYPE html>
<html lang="zh-Hant-HK">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>同工管理後台｜香港性文化學會 AI 性博士</title>
  <link rel="icon" type="image/svg+xml" href="${APPLE_PHD_FAVICON_DATA_URI}" />
  <script${nonceAttr}>
    (function () {
      try {
        var saved = localStorage.getItem('hkscs-theme');
        if (saved === 'dark' || saved === 'light') {
          document.documentElement.setAttribute('data-theme', saved);
        }
      } catch (e) {}
    })();
  </script>`;
}

const ADMIN_SHARED_STYLES = `  <style>
    :root {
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

      --color-primary-50:  #eef8fc;
      --color-primary-100: #d9f0f9;
      --color-primary-200: #a4e5f7;
      --color-primary-300: #82daf2;
      --color-primary-500: #1c8db5;
      --color-primary-600: #0d7496;
      --color-primary-700: #0a5f7d;
      --color-primary-800: #084a63;
      --color-primary-950: #12232b;

      --color-warning-50:  #fff8eb;
      --color-warning-600: #b45309;
      --color-warning-800: #78350f;
      --color-warning-950: #2b1d08;
      --color-warning-300: #fcd34d;

      --color-error-50:    #fdf1f0;
      --color-error-600:   #b91c1c;
      --color-error-800:   #8f1717;
      --color-error-950:   #2e1110;
      --color-error-300:   #fca5a5;

      --color-paper-white: #fffdf9;

      --bg-canvas:           var(--color-neutral-50);
      --bg-surface:          var(--color-paper-white);
      --bg-surface-alt:      var(--color-neutral-100);
      --text-primary:        var(--color-neutral-900);
      --text-secondary:      var(--color-neutral-700);
      --text-muted:          var(--color-neutral-600);
      --border-subtle:       var(--color-neutral-200);
      --border-control:      var(--color-neutral-500);
      --cta-bg:              var(--color-primary-600);
      --cta-bg-hover:        var(--color-primary-700);
      --cta-bg-active:       var(--color-primary-800);
      --cta-text:            var(--color-paper-white);
      --accent-soft:         var(--color-primary-50);
      --accent-soft-hover:   var(--color-primary-100);
      --accent-border:       var(--color-primary-200);
      --link-color:          var(--color-primary-600);
      --focus-ring:          var(--color-primary-500);
      --disabled-bg:         var(--color-neutral-200);
      --disabled-text:       var(--color-neutral-400);
      --badge-personal-bg:   var(--color-warning-50);
      --badge-personal-fg:   var(--color-warning-800);
      --badge-personal-bd:   var(--color-warning-600);
      --badge-handoff-bg:    var(--color-error-50);
      --badge-handoff-fg:    var(--color-error-800);
      --badge-handoff-bd:    var(--color-error-600);
      --badge-offtopic-bg:   #F3F0FA;
      --badge-offtopic-fg:   #5B3E96;
      --badge-offtopic-bd:   #B8A3E3;
      --badge-inject-bg:     #FFF0F0;
      --badge-inject-fg:     #9E1C1C;
      --badge-inject-bd:     #DC6B6B;
      --badge-fb-up-bg:      #EEF8F2;
      --badge-fb-up-fg:      #145334;
      --badge-fb-up-bd:      #4EA374;
      --badge-fb-down-bg:    #FDF1F0;
      --badge-fb-down-fg:    #8F1717;
      --badge-fb-down-bd:    #DC6B6B;
      --badge-src-fu-bg:     #EEF8FC;
      --badge-src-fu-fg:     #0A5F7D;
      --badge-src-fu-bd:     #7CCCE6;
      --badge-src-st-bg:     #F5F2EA;
      --badge-src-st-fg:     #5C5045;
      --badge-src-st-bd:     #C9BCA8;
      --shadow:              0 2px 12px rgba(42, 33, 27, 0.06);
      --shadow-lg:           0 12px 36px rgba(42, 33, 27, 0.18);
      --radius:              14px;
    }

    [data-theme="dark"] {
      --bg-canvas:           var(--color-neutral-950);
      --bg-surface:          var(--color-neutral-800);
      --bg-surface-alt:      var(--color-primary-950);
      --text-primary:        var(--color-neutral-50);
      --text-secondary:      var(--color-neutral-300);
      --text-muted:          var(--color-neutral-350);
      --border-subtle:       rgba(255, 255, 255, 0.10);
      --border-control:      var(--color-neutral-500);
      --cta-bg:              var(--color-primary-300);
      --cta-bg-hover:        var(--color-primary-200);
      --cta-bg-active:       var(--color-primary-100);
      --cta-text:            var(--color-neutral-950);
      --accent-soft:         var(--color-primary-950);
      --accent-soft-hover:   rgba(255, 255, 255, 0.08);
      --accent-border:       rgba(255, 255, 255, 0.16);
      --link-color:          var(--color-primary-300);
      --focus-ring:          var(--color-primary-300);
      --disabled-bg:         var(--color-neutral-750);
      --disabled-text:       var(--color-neutral-400);
      --badge-personal-bg:   var(--color-warning-950);
      --badge-personal-fg:   var(--color-warning-300);
      --badge-personal-bd:   var(--color-warning-300);
      --badge-handoff-bg:    var(--color-error-950);
      --badge-handoff-fg:    var(--color-error-300);
      --badge-handoff-bd:    var(--color-error-300);
      --badge-offtopic-bg:   rgba(147, 112, 219, 0.16);
      --badge-offtopic-fg:   #D6C2FF;
      --badge-offtopic-bd:   rgba(196, 173, 255, 0.55);
      --badge-inject-bg:     rgba(220, 60, 60, 0.2);
      --badge-inject-fg:     #FFB4B4;
      --badge-inject-bd:     rgba(255, 130, 130, 0.6);
      --badge-fb-up-bg:      #0E261A;
      --badge-fb-up-fg:      #86E0B0;
      --badge-fb-up-bd:      rgba(134, 224, 176, 0.55);
      --badge-fb-down-bg:    #2E1110;
      --badge-fb-down-fg:    #FCA5A5;
      --badge-fb-down-bd:    rgba(252, 165, 165, 0.55);
      --badge-src-fu-bg:     rgba(73, 185, 223, 0.16);
      --badge-src-fu-fg:     #8CE0FA;
      --badge-src-fu-bd:     rgba(130, 218, 242, 0.5);
      --badge-src-st-bg:     rgba(255, 255, 255, 0.08);
      --badge-src-st-fg:     #E5DCCF;
      --badge-src-st-bd:     rgba(255, 255, 255, 0.24);
      --shadow:              0 4px 20px rgba(0, 0, 0, 0.35);
      --shadow-lg:           0 16px 48px rgba(0, 0, 0, 0.55);
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: var(--bg-canvas);
      color: var(--text-primary);
      font-family: -apple-system, BlinkMacSystemFont, "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", "Segoe UI", sans-serif;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
      transition: background-color 0.2s ease, color 0.2s ease;
    }

    .hidden { display: none !important; }

    button:focus-visible,
    a:focus-visible,
    input:focus-visible {
      outline: 2.5px solid var(--focus-ring);
      outline-offset: 2px;
    }

    .logo-halo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: var(--color-paper-white);
      border: 1px solid var(--border-subtle);
      overflow: hidden;
      flex-shrink: 0;
    }

    .logo-halo.hdr { width: 38px; height: 38px; padding: 2px; }
    .logo-halo.login { width: 64px; height: 64px; padding: 4px; margin-bottom: 12px; }
    .logo-svg { width: 100%; height: 100%; display: block; }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: 10px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      line-height: 1.25;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .btn-primary {
      background: var(--cta-bg);
      color: var(--cta-text);
      border: 1px solid transparent;
    }
    .btn-primary:hover:not(:disabled) { background: var(--cta-bg-hover); }
    .btn-primary:active:not(:disabled) { background: var(--cta-bg-active); }
    .btn-primary:disabled {
      background: var(--disabled-bg);
      color: var(--disabled-text);
      cursor: not-allowed;
    }

    .btn-ghost {
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid var(--border-control);
    }
    .btn-ghost:hover:not(:disabled) {
      background: var(--accent-soft);
      color: var(--text-primary);
    }
    .btn-ghost:disabled {
      background: var(--disabled-bg);
      color: var(--disabled-text);
      border-color: var(--border-subtle);
      cursor: not-allowed;
    }

    .btn-staff {
      background: var(--accent-soft);
      color: var(--link-color);
      border: 1px solid var(--accent-border);
    }
    .btn-staff:hover:not(:disabled) {
      background: var(--accent-soft-hover);
      color: var(--text-primary);
    }
    .btn-staff:disabled {
      background: var(--disabled-bg);
      color: var(--disabled-text);
      border-color: var(--border-subtle);
      cursor: not-allowed;
    }

    .btn-danger-ghost {
      background: transparent;
      color: var(--badge-handoff-fg);
      border: 1px solid var(--badge-handoff-bd);
    }
    .btn-danger-ghost:hover:not(:disabled) {
      background: var(--badge-handoff-bg);
    }
    .btn-danger-ghost:disabled {
      background: var(--disabled-bg);
      color: var(--disabled-text);
      border-color: var(--border-subtle);
      cursor: not-allowed;
    }

    .btn-danger {
      background: var(--color-error-600);
      color: var(--color-paper-white);
      border: 1px solid transparent;
    }
    .btn-danger:hover:not(:disabled) {
      background: var(--color-error-800);
    }

    .totp-input {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 18px;
      letter-spacing: 0.25em;
      text-align: center;
    }

    .audit-item {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .audit-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      color: var(--text-muted);
    }

    .audit-detail {
      font-size: 12.5px;
      color: var(--text-secondary);
      word-break: break-word;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }

    .btn-theme { min-width: 36px; padding: 7px 10px; }

    /* Login screen */
    .login-wrap {
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px 16px;
    }

    .login-card {
      width: 100%;
      max-width: 400px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 18px;
      padding: 28px 24px;
      box-shadow: var(--shadow);
      text-align: center;
    }

    .login-card h1 {
      margin: 0 0 6px;
      font-size: 19px;
      color: var(--text-primary);
    }

    .login-card p {
      margin: 0 0 20px;
      font-size: 13.5px;
      color: var(--text-muted);
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
      text-align: left;
    }

    .field-label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 4px;
      display: block;
    }

    .input {
      width: 100%;
      height: 40px;
      padding: 8px 12px;
      border-radius: 10px;
      border: 1.5px solid var(--border-control);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 14px;
    }

    .input::placeholder { color: var(--text-muted); }

    .login-error {
      padding: 9px 12px;
      border-radius: 8px;
      background: var(--badge-handoff-bg);
      border: 1px solid var(--badge-handoff-bd);
      color: var(--badge-handoff-fg);
      font-size: 13px;
    }

    .login-footer {
      margin-top: 16px;
      display: flex;
      justify-content: center;
      gap: 12px;
      font-size: 12.5px;
    }

    /* Dashboard shell */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
      padding: 12px 20px;
    }

    .topbar-inner {
      max-width: 1180px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .brand-title {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.25;
      color: var(--text-primary);
    }

    .brand-sub {
      font-size: 12px;
      color: var(--text-muted);
    }

    .top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .container {
      max-width: 1180px;
      margin: 0 auto;
      padding: 20px 20px 40px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    /* Stat cards */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }

    .stat-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      padding: 16px 18px;
      box-shadow: var(--shadow);
    }

    .stat-label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .stat-value {
      font-size: 26px;
      font-weight: 700;
      line-height: 1.2;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }

    .stat-sub {
      margin-top: 4px;
      font-size: 12px;
      color: var(--text-secondary);
    }

    /* Filter toolbar */
    .toolbar {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      padding: 14px 16px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .toolbar-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 10px;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      min-width: 140px;
    }

    .filter-group.grow {
      flex: 1;
      min-width: 220px;
    }

    .quick-tabs {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 6px;
      padding-top: 10px;
      border-top: 1px solid var(--border-subtle);
      overflow-x: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .quick-tabs::-webkit-scrollbar { display: none; }

    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface-alt);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      line-height: 1.25;
      white-space: nowrap;
      flex-shrink: 0;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .tab-btn:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--text-primary);
    }

    .tab-btn.active {
      background: var(--cta-bg);
      color: var(--cta-text);
      border-color: transparent;
      box-shadow: 0 2px 8px rgba(13, 116, 150, 0.22);
    }

    /* Mobile tag filter bar */
    .mobile-filter-bar {
      display: none;
      align-items: center;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }

    .btn-tag-trigger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid var(--border-control);
      background: var(--bg-surface-alt);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .btn-tag-trigger:hover {
      background: var(--accent-soft);
      border-color: var(--link-color);
    }
    .btn-tag-trigger.has-active {
      background: var(--accent-soft);
      border-color: var(--link-color);
      color: var(--link-color);
    }

    .tag-dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 999px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
    }

    .active-tag-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 8px 5px 12px;
      border-radius: 999px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-size: 12.5px;
      font-weight: 600;
    }

    .active-tag-clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      padding: 0;
      border: none;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.22);
      color: inherit;
      font-size: 11px;
      line-height: 1;
      cursor: pointer;
    }
    [data-theme="dark"] .active-tag-clear {
      background: rgba(26, 21, 17, 0.22);
    }

    /* Token + cost stacked cell */
    .cell-token {
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .token-nums {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.3;
    }
    .token-cost {
      display: inline-block;
      margin-top: 3px;
      padding: 1px 6px;
      border-radius: 6px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      font-size: 11px;
      font-weight: 600;
      color: var(--link-color);
      line-height: 1.35;
      cursor: help;
    }
    .token-cost.is-free {
      background: var(--bg-surface-alt);
      border-color: var(--border-subtle);
      color: var(--text-muted);
    }

    /* Bottom sheet & Export modal polish */
    .sheet-handle {
      width: 38px;
      height: 4px;
      border-radius: 999px;
      background: var(--border-control);
      opacity: 0.45;
      margin: 9px auto 0;
      display: none;
    }

    .tag-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .tag-group-title {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--text-muted);
      letter-spacing: 0.03em;
    }
    .tag-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .sheet-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.14s ease;
    }
    .sheet-chip:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--text-primary);
    }
    .sheet-chip.active,
    .sheet-chip.selected {
      background: var(--cta-bg);
      color: var(--cta-text);
      border-color: transparent;
      box-shadow: 0 2px 8px rgba(13, 116, 150, 0.22);
    }
    .sheet-chip .chip-check {
      display: none;
      font-size: 11px;
      font-weight: 800;
    }
    .sheet-chip.selected .chip-check {
      display: inline;
    }

    /* Export modal sections */
    .exp-section {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .exp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .exp-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .exp-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .exp-link-btn {
      background: none;
      border: none;
      padding: 0;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      color: var(--link-color);
      cursor: pointer;
      text-decoration: underline;
    }
    .seg-group {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      padding: 4px;
      border-radius: 11px;
      background: var(--bg-surface-alt);
      border: 1px solid var(--border-subtle);
    }
    .seg-btn {
      padding: 7px 6px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.14s ease;
    }
    .seg-btn:hover { color: var(--text-primary); }
    .seg-btn.active {
      background: var(--bg-surface);
      color: var(--link-color);
      box-shadow: 0 1px 4px rgba(42, 33, 27, 0.10);
    }
    [data-theme="dark"] .seg-btn.active {
      background: var(--accent-soft);
      color: var(--color-primary-300);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
    }
    .exp-pane {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 12.5px;
      color: var(--text-secondary);
    }
    .exp-date-row {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 8px;
    }
    .exp-quick-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .mini-chip {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface-alt);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.12s ease;
    }
    .mini-chip:hover {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--link-color);
    }
    .match-toggle-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--bg-surface-alt);
      border: 1px dashed var(--border-control);
      font-size: 12px;
      color: var(--text-secondary);
    }
    .match-pills {
      display: inline-flex;
      gap: 4px;
      background: var(--bg-surface);
      padding: 2px;
      border-radius: 8px;
      border: 1px solid var(--border-subtle);
    }
    .match-btn {
      padding: 4px 10px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .match-btn.active {
      background: var(--cta-bg);
      color: var(--cta-text);
    }
    .exp-summary-box {
      padding: 9px 12px;
      border-radius: 9px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      font-size: 12.5px;
      color: var(--text-primary);
      line-height: 1.5;
    }
    .modal-footer-split {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 18px;
      border-top: 1px solid var(--border-subtle);
      background: var(--bg-surface);
    }
    .modal-footer-note {
      font-size: 11.5px;
      color: var(--text-muted);
    }
    .modal-footer-btns {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Table & mobile cards */
    .panel {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .panel-head {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .table-wrap {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }

    thead th {
      text-align: left;
      padding: 11px 14px;
      font-size: 12px;
      font-weight: 700;
      color: var(--text-muted);
      background: var(--bg-surface-alt);
      border-bottom: 1px solid var(--border-subtle);
      white-space: nowrap;
    }

    tbody tr {
      border-bottom: 1px solid var(--border-subtle);
      cursor: pointer;
      transition: background-color 0.12s ease;
    }

    tbody tr:last-child { border-bottom: none; }
    tbody tr:hover { background: var(--accent-soft); }

    tbody td {
      padding: 12px 14px;
      vertical-align: top;
    }

    .cell-time {
      white-space: nowrap;
      font-size: 12.5px;
      color: var(--text-secondary);
      font-variant-numeric: tabular-nums;
    }

    .cell-question {
      max-width: 420px;
      font-weight: 500;
      color: var(--text-primary);
    }

    .cell-answer {
      max-width: 340px;
      font-size: 12.5px;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      border: 1px solid transparent;
      white-space: nowrap;
    }

    .badge-normal {
      background: var(--bg-surface-alt);
      color: var(--text-secondary);
      border-color: var(--border-subtle);
    }

    .badge-personal {
      background: var(--badge-personal-bg);
      color: var(--badge-personal-fg);
      border-color: var(--badge-personal-bd);
    }

    .badge-handoff {
      background: var(--badge-handoff-bg);
      color: var(--badge-handoff-fg);
      border-color: var(--badge-handoff-bd);
    }

    .badge-offtopic {
      background: var(--badge-offtopic-bg);
      color: var(--badge-offtopic-fg);
      border-color: var(--badge-offtopic-bd);
    }

    .badge-injection {
      background: var(--badge-inject-bg);
      color: var(--badge-inject-fg);
      border-color: var(--badge-inject-bd);
    }

    .badge-staff {
      background: rgba(13, 116, 150, 0.14);
      color: var(--link-color);
      border-color: var(--accent-border);
    }

    .badge-public {
      background: var(--bg-surface-alt);
      color: var(--text-muted);
      border-color: var(--border-subtle);
    }

    .badge-fb-up {
      background: var(--badge-fb-up-bg);
      color: var(--badge-fb-up-fg);
      border-color: var(--badge-fb-up-bd);
    }

    .badge-fb-down {
      background: var(--badge-fb-down-bg);
      color: var(--badge-fb-down-fg);
      border-color: var(--badge-fb-down-bd);
    }

    .badge-src-followup {
      background: var(--badge-src-fu-bg);
      color: var(--badge-src-fu-fg);
      border-color: var(--badge-src-fu-bd);
    }

    .badge-src-starter {
      background: var(--badge-src-st-bg);
      color: var(--badge-src-st-fg);
      border-color: var(--badge-src-st-bd);
    }

    .mobile-list {
      display: none;
      flex-direction: column;
    }

    .m-card {
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
    }

    .m-card:last-child { border-bottom: none; }
    .m-card:hover { background: var(--accent-soft); }

    .m-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--text-muted);
    }

    .m-q {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .m-a {
      font-size: 12.5px;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .empty-state {
      padding: 40px 16px;
      text-align: center;
      color: var(--text-muted);
      font-size: 14px;
    }

    .pagination {
      padding: 12px 16px;
      border-top: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    /* Thread modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: rgba(15, 12, 10, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .modal-card {
      width: 100%;
      max-width: 720px;
      max-height: 86dvh;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .modal-head {
      padding: 14px 18px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .modal-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .modal-sub {
      font-size: 11.5px;
      color: var(--text-muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      word-break: break-all;
    }

    .modal-body {
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: var(--bg-canvas);
    }

    .turn-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .turn-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      color: var(--text-muted);
    }

    .turn-q {
      padding: 9px 12px;
      border-radius: 10px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      white-space: pre-wrap;
    }

    .turn-a {
      font-size: 13.5px;
      color: var(--text-secondary);
      white-space: pre-wrap;
    }

    .turn-sources {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding-top: 6px;
      border-top: 1px dashed var(--border-subtle);
    }

    .turn-sources a {
      font-size: 12px;
      color: var(--link-color);
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      padding: 3px 9px;
      border-radius: 6px;
      text-decoration: none;
    }

    @media (max-width: 900px) {
      .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 680px) {
      .topbar { padding: 10px 12px; }
      .container { padding: 14px 12px 28px; }
      .quick-tabs { display: none; }
      .mobile-filter-bar { display: flex; }
      .table-wrap { display: none; }
      .mobile-list { display: flex; }
      .stat-value { font-size: 22px; }
      .modal-backdrop { padding: 0; align-items: flex-end; }
      .modal-card { max-height: 92dvh; border-radius: 18px 18px 0 0; }
      .sheet-handle { display: block; }
      .seg-group { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .exp-date-row { grid-template-columns: 1fr; }
      .exp-date-sep { display: none; }
      .modal-footer-split { flex-direction: column; align-items: stretch; }
      .modal-footer-btns { justify-content: flex-end; }
    }
  </style>`;

export function renderAdminLoginPage({ nonce = '', totpEnabled = false } = {}) {
  const nonceAttr = buildNonceAttr(nonce);
  const loginLogo = renderApplePhdSvg({ size: 56, idSuffix: 'adm-login', className: 'logo-svg' });
  const totpFieldHtml = totpEnabled
    ? `
        <div>
          <label class="field-label" for="adminTotp">兩步驗證碼（Google Authenticator）</label>
          <input id="adminTotp" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" class="input totp-input" placeholder="6 位數驗證碼" required />
        </div>`
    : '';

  return `${renderAdminHead({ nonceAttr })}
${ADMIN_SHARED_STYLES}
</head>
<body>
  <section id="loginView" class="login-wrap">
    <div class="login-card">
      <div class="logo-halo login" aria-hidden="true">${loginLogo}</div>
      <h1>香港性文化學會｜同工後台</h1>
      <p>${totpEnabled ? '請輸入管理密碼及 Google Authenticator 6 位數驗證碼。' : '請輸入管理密碼以檢視匿名問答紀錄與匯出報表。'}</p>
      <form id="loginForm" class="login-form">
        <div>
          <label class="field-label" for="adminPassword">管理密碼</label>
          <input id="adminPassword" type="password" class="input" autocomplete="current-password" placeholder="請輸入同工管理密碼" required />
        </div>${totpFieldHtml}
        <div id="loginError" class="login-error hidden" role="alert"></div>
        <button id="loginSubmit" type="submit" class="btn btn-primary" style="height:42px;width:100%;">登入後台</button>
      </form>
      <div class="login-footer">
        <a href="/" class="btn btn-ghost">返回 AI 性博士</a>
        <button type="button" class="btn btn-ghost btn-theme theme-toggle-btn" title="切換深色／淺色模式">🌙</button>
      </div>
    </div>
  </section>

  <script${nonceAttr}>
    (function () {
      var loginForm = document.getElementById('loginForm');
      var passwordInput = document.getElementById('adminPassword');
      var totpInput = document.getElementById('adminTotp');
      var loginError = document.getElementById('loginError');
      var loginSubmit = document.getElementById('loginSubmit');

      function syncThemeButtons() {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.querySelectorAll('.theme-toggle-btn').forEach(function (btn) {
          btn.textContent = isDark ? '☀️' : '🌙';
          btn.setAttribute('title', isDark ? '切換至淺色模式' : '切換至深色模式');
        });
      }
      document.querySelectorAll('.theme-toggle-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          try { localStorage.setItem('hkscs-theme', next); } catch (e) {}
          syncThemeButtons();
        });
      });
      syncThemeButtons();
      if (passwordInput) passwordInput.focus();

      if (totpInput) {
        totpInput.addEventListener('input', function () {
          totpInput.value = totpInput.value.replace(/[^0-9]/g, '').slice(0, 6);
        });
      }

      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        loginError.classList.add('hidden');
        var totpVal = totpInput ? totpInput.value.replace(/[^0-9]/g, '').trim() : '';
        if (totpInput && totpVal.length !== 6) {
          loginError.textContent = '請輸入 6 位數兩步驗證碼。';
          loginError.classList.remove('hidden');
          totpInput.focus();
          return;
        }
        loginSubmit.disabled = true;

        try {
          var payload = { password: passwordInput.value };
          if (totpInput) payload.totpCode = totpVal;
          var res = await fetch('/api/admin/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload),
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            loginError.textContent = data.error || '登入失敗，請確認密碼與驗證碼。';
            loginError.classList.remove('hidden');
            if (totpInput) totpInput.value = '';
            return;
          }
          passwordInput.value = '';
          if (totpInput) totpInput.value = '';
          window.location.replace('/admin');
        } catch (err) {
          loginError.textContent = '網絡連線失敗，請稍後再試。';
          loginError.classList.remove('hidden');
        } finally {
          loginSubmit.disabled = false;
        }
      });
    })();
  </script>
</body>
</html>`;
}

export function renderAdminDashboardPage({ nonce = '' } = {}) {
  const nonceAttr = buildNonceAttr(nonce);
  const headerLogo = renderApplePhdSvg({ size: 36, idSuffix: 'adm-hdr', className: 'logo-svg' });

  return `${renderAdminHead({ nonceAttr })}
${ADMIN_SHARED_STYLES}
</head>
<body>
  <div id="dashboardView">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="logo-halo hdr" aria-hidden="true">${headerLogo}</div>
          <div>
            <div class="brand-title">香港性文化學會｜同工管理後台</div>
            <div class="brand-sub">AI 性博士匿名問答紀錄與轉介監察（香港時間 HKT）</div>
          </div>
        </div>
        <div class="top-actions">
          <button id="enterStaffChatBtn" type="button" class="btn btn-staff" title="免輸入通行碼，直接以同工模式開啟 AI 性博士">🔑 同工模式 AI</button>
          <button id="exportBtn" type="button" class="btn btn-primary">匯出 Excel (.xlsx)</button>
          <button id="auditLogBtn" type="button" class="btn btn-ghost" title="檢視登入、匯出與安全操作稽核紀錄">📋 稽核日誌</button>
          <button id="revokeAllBtn" type="button" class="btn btn-danger-ghost" title="立即令所有裝置的後台與同工登入失效">🚪 踢出全部裝置</button>
          <button type="button" class="btn btn-ghost btn-theme theme-toggle-btn" title="切換深色／淺色模式">🌙</button>
          <a href="/" class="btn btn-ghost">返回問答頁</a>
          <button id="logoutBtn" type="button" class="btn btn-ghost">登出</button>
        </div>
      </div>
    </header>

    <main class="container">
      <!-- 4 張數據卡片 -->
      <section class="stats-grid" aria-label="數據總覽">
        <div class="stat-card">
          <div class="stat-label">總提問次數</div>
          <div id="statTotal" class="stat-value">–</div>
          <div class="stat-sub">累計匿名紀錄</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">過去 7 日提問次數</div>
          <div id="statLast7" class="stat-value">–</div>
          <div class="stat-sub">近期活躍度</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">屬個人問題次數</div>
          <div id="statPersonal" class="stat-value">–</div>
          <div id="statPersonalRatio" class="stat-sub">佔比 –</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">已觸發轉介同工</div>
          <div id="statHandoff" class="stat-value">–</div>
          <div class="stat-sub">含第 6 條及危機即時提示</div>
        </div>
      </section>

      <!-- 篩選工具列 -->
      <section class="toolbar" aria-label="搜尋與篩選">
        <form id="filterForm" class="toolbar-row">
          <div class="filter-group grow">
            <label class="field-label" for="searchInput">關鍵字搜尋（問題內容）</label>
            <input id="searchInput" type="search" class="input" placeholder="例如：AI 情人、成癮、失眠…" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="fromDate">開始日期 (HKT)</label>
            <input id="fromDate" type="date" class="input" />
          </div>
          <div class="filter-group">
            <label class="field-label" for="toDate">結束日期 (HKT)</label>
            <input id="toDate" type="date" class="input" />
          </div>
          <button type="submit" class="btn btn-primary" style="height:40px;">篩選</button>
          <button id="resetFilterBtn" type="button" class="btn btn-ghost" style="height:40px;">重設</button>
        </form>
        <div class="quick-tabs" role="tablist" aria-label="快速篩選">
          <button type="button" class="tab-btn active" data-filter="all">全部</button>
          <button type="button" class="tab-btn" data-filter="personal">個人問題</button>
          <button type="button" class="tab-btn" data-filter="handoff">已轉介同工</button>
          <button type="button" class="tab-btn" data-filter="guardrail">離題／誘導攔截</button>
          <button type="button" class="tab-btn" data-filter="public">公眾</button>
          <button type="button" class="tab-btn" data-filter="staff">同工</button>
          <button type="button" class="tab-btn" data-filter="feedback_down">👎 待改善</button>
          <button type="button" class="tab-btn" data-filter="feedback_up">👍 有幫助</button>
          <button type="button" class="tab-btn" data-filter="source_followup">↳ 延伸追問</button>
          <button type="button" class="tab-btn" data-filter="source_starter">⚡ 常見問題</button>
        </div>
        <div class="mobile-filter-bar" aria-label="手機標籤篩選">
          <button id="openTagFilterBtn" type="button" class="btn-tag-trigger">
            <span>🏷️ 標籤篩選</span>
            <span id="mobileTagCount" class="tag-dot hidden">1</span>
          </button>
          <span id="mobileActiveTagChip" class="active-tag-chip hidden">
            <span id="mobileActiveTagLabel"></span>
            <button id="clearMobileTagBtn" type="button" class="active-tag-clear" aria-label="清除標籤篩選">✕</button>
          </span>
        </div>
      </section>

      <!-- 紀錄列表 -->
      <section class="panel" aria-label="問答紀錄列表">
        <div class="panel-head">
          <span id="resultSummary">載入中…</span>
          <span>點擊任一筆紀錄可查看完整對話串</span>
        </div>

        <div id="statusMsg" class="empty-state hidden"></div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>時間 (HKT)</th>
                <th>身份</th>
                <th>回合</th>
                <th>用戶問題</th>
                <th>AI 回覆摘要</th>
                <th>狀態標記</th>
                <th>Token (入/出) · 約費用</th>
                <th>模型</th>
              </tr>
            </thead>
            <tbody id="logsTableBody"></tbody>
          </table>
        </div>

        <div id="mobileLogsList" class="mobile-list"></div>

        <div class="pagination">
          <button id="prevPageBtn" type="button" class="btn btn-ghost" disabled>← 上一頁</button>
          <span id="pageInfo">第 1 / 1 頁</span>
          <button id="nextPageBtn" type="button" class="btn btn-ghost" disabled>下一頁 →</button>
        </div>
      </section>
    </main>
  </div>

  <!-- 完整對話串彈窗 -->
  <div id="threadModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-card">
      <div class="modal-head">
        <div>
          <div id="modalTitle" class="modal-title">完整匿名對話串</div>
          <div id="modalSessionId" class="modal-sub"></div>
        </div>
        <button id="closeModalBtn" type="button" class="btn btn-ghost">關閉 ✕</button>
      </div>
      <div id="modalBody" class="modal-body"></div>
    </div>
  </div>

  <!-- 操作稽核日誌彈窗 -->
  <div id="auditModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="auditModalTitle">
    <div class="modal-card">
      <div class="modal-head">
        <div>
          <div id="auditModalTitle" class="modal-title">安全與操作稽核日誌</div>
          <div id="auditModalMeta" class="modal-sub">最近 50 筆後台安全事件（不存明文 IP）</div>
        </div>
        <button id="closeAuditBtn" type="button" class="btn btn-ghost">關閉 ✕</button>
      </div>
      <div id="auditModalBody" class="modal-body"></div>
    </div>
  </div>

  <!-- 手機版標籤篩選抽屜 -->
  <div id="tagFilterModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="tagFilterModalTitle">
    <div class="modal-card" style="max-width:480px;">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="modal-head">
        <div>
          <div id="tagFilterModalTitle" class="modal-title">🏷️ 標籤篩選</div>
          <div class="modal-sub" style="font-family:inherit;">點選一項立即篩選紀錄</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="sheetResetTagBtn" type="button" class="btn btn-ghost">重設</button>
          <button id="closeTagFilterBtn" type="button" class="btn btn-ghost">關閉 ✕</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="tag-group">
          <div class="tag-group-title">總覽</div>
          <div class="tag-grid">
            <button type="button" class="sheet-chip active" data-sheet-filter="all">全部紀錄</button>
          </div>
        </div>
        <div class="tag-group">
          <div class="tag-group-title">對象與狀態</div>
          <div class="tag-grid">
            <button type="button" class="sheet-chip" data-sheet-filter="personal">個人問題</button>
            <button type="button" class="sheet-chip" data-sheet-filter="handoff">已轉介同工</button>
            <button type="button" class="sheet-chip" data-sheet-filter="guardrail">離題／誘導攔截</button>
            <button type="button" class="sheet-chip" data-sheet-filter="public">公眾</button>
            <button type="button" class="sheet-chip" data-sheet-filter="staff">同工</button>
          </div>
        </div>
        <div class="tag-group">
          <div class="tag-group-title">用戶回饋</div>
          <div class="tag-grid">
            <button type="button" class="sheet-chip" data-sheet-filter="feedback_down">👎 待改善</button>
            <button type="button" class="sheet-chip" data-sheet-filter="feedback_up">👍 有幫助</button>
          </div>
        </div>
        <div class="tag-group">
          <div class="tag-group-title">提問來源</div>
          <div class="tag-grid">
            <button type="button" class="sheet-chip" data-sheet-filter="source_followup">↳ 延伸追問</button>
            <button type="button" class="sheet-chip" data-sheet-filter="source_starter">⚡ 常見問題</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 進階匯出 Excel 彈窗 -->
  <div id="exportModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="exportModalTitle">
    <div class="modal-card" style="max-width:600px;">
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="modal-head">
        <div>
          <div id="exportModalTitle" class="modal-title">匯出 Excel 報表 (.xlsx)</div>
          <div class="modal-sub" style="font-family:inherit;">自訂月份、特定時段與多選篩選條件</div>
        </div>
        <button id="closeExportBtn" type="button" class="btn btn-ghost">關閉 ✕</button>
      </div>
      <div class="modal-body">
        <div class="exp-section">
          <div class="exp-head">
            <span class="exp-title">1. 時間範圍（香港時間 HKT）</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="匯出時間範圍模式">
            <button type="button" class="seg-btn active" data-export-mode="current">套用目前條件</button>
            <button type="button" class="seg-btn" data-export-mode="month">指定月份</button>
            <button type="button" class="seg-btn" data-export-mode="range">特定時段</button>
            <button type="button" class="seg-btn" data-export-mode="all_time">全部時間</button>
          </div>

          <div id="exportPaneCurrent" class="exp-pane">
            <div id="exportCurrentSummary" class="exp-summary-box"></div>
          </div>

          <div id="exportPaneMonth" class="exp-pane hidden">
            <div>
              <label class="field-label" for="exportMonth">選擇月份</label>
              <input id="exportMonth" type="month" class="input" />
            </div>
            <div class="exp-quick-row">
              <button type="button" class="mini-chip" data-month-offset="0">本月</button>
              <button type="button" class="mini-chip" data-month-offset="-1">上月</button>
              <button type="button" class="mini-chip" data-month-offset="-2">前月</button>
            </div>
          </div>

          <div id="exportPaneRange" class="exp-pane hidden">
            <div class="exp-date-row">
              <div>
                <label class="field-label" for="exportFrom">開始日期</label>
                <input id="exportFrom" type="date" class="input" />
              </div>
              <span class="exp-date-sep" style="padding-top:20px;color:var(--text-muted);">至</span>
              <div>
                <label class="field-label" for="exportTo">結束日期</label>
                <input id="exportTo" type="date" class="input" />
              </div>
            </div>
            <div class="exp-quick-row">
              <button type="button" class="mini-chip" data-range-preset="7d">近 7 日</button>
              <button type="button" class="mini-chip" data-range-preset="30d">近 30 日</button>
              <button type="button" class="mini-chip" data-range-preset="ytd">今年以來</button>
            </div>
          </div>

          <div id="exportPaneAll" class="exp-pane hidden">
            <div class="exp-summary-box">將會匯出全部時間範圍內符合篩選條件的紀錄（上限 5,000 筆）。</div>
          </div>
        </div>

        <div id="exportFiltersSection" class="exp-section">
          <div class="exp-head">
            <span class="exp-title">2. 特定篩選項目（可多選）</span>
            <div class="exp-meta">
              <span id="exportSelectedCount">未勾選（匯出全部項目）</span>
              <button id="clearExportFiltersBtn" type="button" class="exp-link-btn hidden">清除已選</button>
            </div>
          </div>
          <div class="tag-grid">
            <button type="button" class="sheet-chip" data-export-filter="personal"><span class="chip-check">✓</span>個人問題</button>
            <button type="button" class="sheet-chip" data-export-filter="handoff"><span class="chip-check">✓</span>已轉介同工</button>
            <button type="button" class="sheet-chip" data-export-filter="guardrail"><span class="chip-check">✓</span>離題／誘導攔截</button>
            <button type="button" class="sheet-chip" data-export-filter="public"><span class="chip-check">✓</span>公眾</button>
            <button type="button" class="sheet-chip" data-export-filter="staff"><span class="chip-check">✓</span>同工</button>
            <button type="button" class="sheet-chip" data-export-filter="feedback_down"><span class="chip-check">✓</span>👎 待改善</button>
            <button type="button" class="sheet-chip" data-export-filter="feedback_up"><span class="chip-check">✓</span>👍 有幫助</button>
            <button type="button" class="sheet-chip" data-export-filter="source_followup"><span class="chip-check">✓</span>↳ 延伸追問</button>
            <button type="button" class="sheet-chip" data-export-filter="source_starter"><span class="chip-check">✓</span>⚡ 常見問題</button>
          </div>
          <div id="exportMatchToggleBox" class="match-toggle-box hidden">
            <span>多選組合方式（同類項目如公眾／同工會自動取聯集）</span>
            <div class="match-pills" role="group" aria-label="多選條件組合方式">
              <button type="button" class="match-btn active" data-export-match="and">同時符合 (AND)</button>
              <button type="button" class="match-btn" data-export-match="or">符合任一 (OR)</button>
            </div>
          </div>
        </div>

        <div id="exportKeywordSection" class="exp-section">
          <label class="field-label" for="exportKeyword" style="margin-bottom:0;">3. 關鍵字（選填，搜尋問題內容）</label>
          <input id="exportKeyword" type="search" class="input" placeholder="留空表示不限關鍵字…" />
        </div>

        <div id="exportError" class="login-error hidden" role="alert"></div>
      </div>
      <div class="modal-footer-split">
        <span class="modal-footer-note">上限 5,000 筆 · 含「估算費用 (HKD)」欄位</span>
        <div class="modal-footer-btns">
          <button id="cancelExportBtn" type="button" class="btn btn-ghost">取消</button>
          <button id="confirmExportBtn" type="button" class="btn btn-primary">下載 Excel (.xlsx)</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 強制踢出全部裝置確認彈窗 -->
  <div id="revokeModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="revokeModalTitle">
    <div class="modal-card" style="max-width:460px;">
      <div class="modal-head">
        <div id="revokeModalTitle" class="modal-title">強制踢出全部裝置？</div>
        <button id="closeRevokeBtn" type="button" class="btn btn-ghost">關閉 ✕</button>
      </div>
      <div class="modal-body">
        <p style="margin:0;font-size:13.5px;color:var(--text-secondary);line-height:1.6;">
          確認後，系統會立即推進 Session 版本號，令<strong>所有裝置</strong>上的同工後台登入及由後台進入的「同工模式 AI」憑證即時失效（包括你目前正在使用的裝置）。所有裝置皆須重新通過密碼與驗證碼登入。
        </p>
        <div id="revokeError" class="login-error hidden" role="alert"></div>
      </div>
      <div class="modal-actions">
        <button id="cancelRevokeBtn" type="button" class="btn btn-ghost">取消</button>
        <button id="confirmRevokeBtn" type="button" class="btn btn-danger">確定踢出全部裝置</button>
      </div>
    </div>
  </div>

  <script${nonceAttr}>
    (function () {
      var logoutBtn = document.getElementById('logoutBtn');
      var exportBtn = document.getElementById('exportBtn');
      var enterStaffChatBtn = document.getElementById('enterStaffChatBtn');
      var auditLogBtn = document.getElementById('auditLogBtn');
      var revokeAllBtn = document.getElementById('revokeAllBtn');
      var auditModal = document.getElementById('auditModal');
      var auditModalMeta = document.getElementById('auditModalMeta');
      var auditModalBody = document.getElementById('auditModalBody');
      var closeAuditBtn = document.getElementById('closeAuditBtn');
      var revokeModal = document.getElementById('revokeModal');
      var closeRevokeBtn = document.getElementById('closeRevokeBtn');
      var cancelRevokeBtn = document.getElementById('cancelRevokeBtn');
      var confirmRevokeBtn = document.getElementById('confirmRevokeBtn');
      var revokeError = document.getElementById('revokeError');

      var statTotal = document.getElementById('statTotal');
      var statLast7 = document.getElementById('statLast7');
      var statPersonal = document.getElementById('statPersonal');
      var statPersonalRatio = document.getElementById('statPersonalRatio');
      var statHandoff = document.getElementById('statHandoff');

      var filterForm = document.getElementById('filterForm');
      var searchInput = document.getElementById('searchInput');
      var fromDate = document.getElementById('fromDate');
      var toDate = document.getElementById('toDate');
      var resetFilterBtn = document.getElementById('resetFilterBtn');

      var resultSummary = document.getElementById('resultSummary');
      var statusMsg = document.getElementById('statusMsg');
      var logsTableBody = document.getElementById('logsTableBody');
      var mobileLogsList = document.getElementById('mobileLogsList');
      var prevPageBtn = document.getElementById('prevPageBtn');
      var nextPageBtn = document.getElementById('nextPageBtn');
      var pageInfo = document.getElementById('pageInfo');

      var threadModal = document.getElementById('threadModal');
      var modalSessionId = document.getElementById('modalSessionId');
      var modalBody = document.getElementById('modalBody');
      var closeModalBtn = document.getElementById('closeModalBtn');

      var openTagFilterBtn = document.getElementById('openTagFilterBtn');
      var mobileTagCount = document.getElementById('mobileTagCount');
      var mobileActiveTagChip = document.getElementById('mobileActiveTagChip');
      var mobileActiveTagLabel = document.getElementById('mobileActiveTagLabel');
      var clearMobileTagBtn = document.getElementById('clearMobileTagBtn');
      var tagFilterModal = document.getElementById('tagFilterModal');
      var sheetResetTagBtn = document.getElementById('sheetResetTagBtn');
      var closeTagFilterBtn = document.getElementById('closeTagFilterBtn');

      var exportModal = document.getElementById('exportModal');
      var closeExportBtn = document.getElementById('closeExportBtn');
      var cancelExportBtn = document.getElementById('cancelExportBtn');
      var confirmExportBtn = document.getElementById('confirmExportBtn');
      var exportError = document.getElementById('exportError');
      var exportCurrentSummary = document.getElementById('exportCurrentSummary');
      var exportPaneCurrent = document.getElementById('exportPaneCurrent');
      var exportPaneMonth = document.getElementById('exportPaneMonth');
      var exportPaneRange = document.getElementById('exportPaneRange');
      var exportPaneAll = document.getElementById('exportPaneAll');
      var exportMonth = document.getElementById('exportMonth');
      var exportFrom = document.getElementById('exportFrom');
      var exportTo = document.getElementById('exportTo');
      var exportKeyword = document.getElementById('exportKeyword');
      var exportFiltersSection = document.getElementById('exportFiltersSection');
      var exportKeywordSection = document.getElementById('exportKeywordSection');
      var exportSelectedCount = document.getElementById('exportSelectedCount');
      var clearExportFiltersBtn = document.getElementById('clearExportFiltersBtn');
      var exportMatchToggleBox = document.getElementById('exportMatchToggleBox');

      var MODEL_PRICING = ${JSON.stringify(MODEL_PRICING_USD_PER_1M)};
      var FX_USD_TO_HKD = ${JSON.stringify(USD_TO_HKD)};
      var FILTER_LABELS = {
        all: '全部',
        personal: '個人問題',
        handoff: '已轉介同工',
        guardrail: '離題／誘導攔截',
        public: '公眾',
        staff: '同工',
        feedback_down: '👎 待改善',
        feedback_up: '👍 有幫助',
        source_followup: '↳ 延伸追問',
        source_starter: '⚡ 常見問題',
      };

      var state = {
        q: '',
        from: '',
        to: '',
        filter: 'all',
        page: 1,
        pageSize: 20,
        totalPages: 1,
      };

      var exportState = {
        mode: 'current',
        filters: new Set(),
        match: 'and',
      };

      // 深淺模式同步
      function syncThemeButtons() {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.querySelectorAll('.theme-toggle-btn').forEach(function (btn) {
          btn.textContent = isDark ? '☀️' : '🌙';
          btn.setAttribute('title', isDark ? '切換至淺色模式' : '切換至深色模式');
        });
      }
      document.querySelectorAll('.theme-toggle-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          try { localStorage.setItem('hkscs-theme', next); } catch (e) {}
          syncThemeButtons();
        });
      });
      syncThemeButtons();

      function escapeHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function formatHkt(iso) {
        if (!iso) return '';
        var d = new Date(iso);
        if (isNaN(d.getTime())) return String(iso);
        return new Intl.DateTimeFormat('zh-HK', {
          timeZone: 'Asia/Hong_Kong',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(d);
      }

      function buildQueryParams(includePage) {
        var p = new URLSearchParams();
        if (state.q) p.set('q', state.q);
        if (state.from) p.set('from', state.from);
        if (state.to) p.set('to', state.to);
        if (state.filter && state.filter !== 'all') p.set('filter', state.filter);
        if (includePage) {
          p.set('page', String(state.page));
          p.set('pageSize', String(state.pageSize));
        }
        return p.toString();
      }

      function isSafeHttpUrl(raw) {
        if (typeof raw !== 'string') return false;
        return /^https?:\\/\\//i.test(raw.trim());
      }

      function showLogin() {
        window.location.replace('/admin');
      }

      function getModelPricingClient(modelName) {
        var raw = String(modelName || '').trim().toLowerCase();
        if (!raw || raw.indexOf('guardrail:') === 0) {
          return { input: 0, output: 0, isFree: true };
        }
        var norm = raw.replace(/^models\\//, '');
        if (Object.prototype.hasOwnProperty.call(MODEL_PRICING, norm)) {
          return { input: MODEL_PRICING[norm].input, output: MODEL_PRICING[norm].output, isFree: false };
        }
        var keys = Object.keys(MODEL_PRICING);
        for (var i = 0; i < keys.length; i += 1) {
          if (norm.indexOf(keys[i]) === 0) {
            return { input: MODEL_PRICING[keys[i]].input, output: MODEL_PRICING[keys[i]].output, isFree: false };
          }
        }
        return { input: 0.30, output: 2.50, isFree: false };
      }

      function estimateCost(row) {
        var inp = Math.max(0, Number(row.input_tokens) || 0);
        var out = Math.max(0, Number(row.output_tokens) || 0);
        var p = getModelPricingClient(row.model_used || '');
        var usd = (inp / 1000000) * p.input + (out / 1000000) * p.output;
        var hkd = usd * FX_USD_TO_HKD;
        return { usd: usd, hkd: hkd, pricing: p };
      }

      function formatHkdCost(hkd) {
        var v = Number(hkd) || 0;
        if (v <= 0) return 'HK$0';
        if (v < 0.0001) return '< HK$0.0001';
        if (v < 0.01) return '≈ HK$' + v.toFixed(4);
        if (v < 1) return '≈ HK$' + v.toFixed(3);
        return '≈ HK$' + v.toFixed(2);
      }

      function formatCostTooltip(cost) {
        if (!cost || cost.pricing.isFree) {
          return '零 Token 防護攔截（無呼叫模型，免費）';
        }
        return '估算約 US$' + cost.usd.toFixed(5) + '（付費參考：入 $' + cost.pricing.input.toFixed(2) + ' / 出 $' + cost.pricing.output.toFixed(2) + ' per 1M tokens；匯率 ' + FX_USD_TO_HKD + '）';
      }

      function formatTokenPair(row) {
        var inp = Math.max(0, Number(row.input_tokens) || 0);
        var out = Math.max(0, Number(row.output_tokens) || 0);
        return inp.toLocaleString('en-US') + ' / ' + out.toLocaleString('en-US');
      }

      function renderTokenCellHtml(row) {
        var cost = estimateCost(row);
        var freeCls = cost.hkd <= 0 ? ' is-free' : '';
        return (
          '<div class="token-nums">' + escapeHtml(formatTokenPair(row)) + '</div>' +
          '<span class="token-cost' + freeCls + '" title="' + escapeHtml(formatCostTooltip(cost)) + '">' + escapeHtml(formatHkdCost(cost.hkd)) + '</span>'
        );
      }

      function renderTierBadge(row) {
        if (row.user_tier === 'staff') {
          return '<span class="badge badge-staff">🔑 同工</span>';
        }
        return '<span class="badge badge-public">公眾</span>';
      }

      function renderBadges(row) {
        var parts = [];
        if (row.guardrail_flag === 'injection_attempt') {
          parts.push('<span class="badge badge-injection">🛡 疑似誘導攔截</span>');
        } else if (row.guardrail_flag === 'off_topic') {
          parts.push('<span class="badge badge-offtopic">🚫 離題拒答</span>');
        }
        if (row.is_personal) {
          parts.push('<span class="badge badge-personal">個人問題 (' + Number(row.personal_turn_count || 0) + ')</span>');
        } else if (row.guardrail_flag !== 'injection_attempt' && row.guardrail_flag !== 'off_topic') {
          parts.push('<span class="badge badge-normal">一般查詢</span>');
        }
        if (row.handoff_triggered) {
          parts.push('<span class="badge badge-handoff">⚠ 已轉介同工</span>');
        }
        if (row.feedback === 'up') {
          parts.push('<span class="badge badge-fb-up">👍 有幫助</span>');
        } else if (row.feedback === 'down') {
          parts.push('<span class="badge badge-fb-down">👎 待改善</span>');
        }
        if (row.question_source === 'followup') {
          parts.push('<span class="badge badge-src-followup">↳ 延伸追問</span>');
        } else if (row.question_source === 'starter') {
          parts.push('<span class="badge badge-src-starter">⚡ 常見問題</span>');
        }
        return '<div class="badges">' + parts.join('') + '</div>';
      }

      function renderLogs(rows, pagination) {
        logsTableBody.innerHTML = '';
        mobileLogsList.innerHTML = '';

        state.page = pagination.page;
        state.totalPages = pagination.totalPages;
        var pageCostHkd = 0;
        (rows || []).forEach(function (r) {
          pageCostHkd += estimateCost(r).hkd;
        });
        resultSummary.textContent =
          '符合條件：' + pagination.totalFiltered + ' 筆紀錄' +
          ((rows && rows.length > 0) ? (' · 本頁 ' + formatHkdCost(pageCostHkd)) : '');
        pageInfo.textContent = '第 ' + pagination.page + ' / ' + pagination.totalPages + ' 頁';
        prevPageBtn.disabled = pagination.page <= 1;
        nextPageBtn.disabled = pagination.page >= pagination.totalPages;

        if (!rows || rows.length === 0) {
          statusMsg.textContent = '目前篩選條件下沒有符合的問答紀錄。';
          statusMsg.classList.remove('hidden');
          return;
        }
        statusMsg.classList.add('hidden');

        rows.forEach(function (row) {
          var rowCost = estimateCost(row);
          var tr = document.createElement('tr');
          tr.innerHTML =
            '<td class="cell-time">' + escapeHtml(formatHkt(row.created_at)) + '</td>' +
            '<td>' + renderTierBadge(row) + '</td>' +
            '<td class="cell-time">#' + Number(row.turn_number || 1) + '</td>' +
            '<td class="cell-question">' + escapeHtml(row.question || '') + '</td>' +
            '<td><div class="cell-answer">' + escapeHtml(row.answer_summary || '') + '</div></td>' +
            '<td>' + renderBadges(row) + '</td>' +
            '<td class="cell-token">' + renderTokenCellHtml(row) + '</td>' +
            '<td class="cell-time">' + escapeHtml(row.model_used || '–') + '</td>';
          tr.addEventListener('click', function () {
            openThread(row.session_id);
          });
          logsTableBody.appendChild(tr);

          var card = document.createElement('div');
          card.className = 'm-card';
          card.innerHTML =
            '<div class="m-top"><span>' + escapeHtml(formatHkt(row.created_at)) + '</span><span>' + renderTierBadge(row) + ' 回合 #' + Number(row.turn_number || 1) + '</span></div>' +
            '<div class="m-q">' + escapeHtml(row.question || '') + '</div>' +
            '<div class="m-a">' + escapeHtml(row.answer_summary || '') + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;">' +
              renderBadges(row) +
              '<span class="cell-time" style="font-size:11.5px;" title="' + escapeHtml(formatCostTooltip(rowCost)) + '">' + escapeHtml(formatTokenPair(row)) + ' tok · ' + escapeHtml(formatHkdCost(rowCost.hkd)) + '</span>' +
            '</div>';
          card.addEventListener('click', function () {
            openThread(row.session_id);
          });
          mobileLogsList.appendChild(card);
        });
      }

      async function loadLogs() {
        resultSummary.textContent = '載入中…';
        try {
          var res = await fetch('/api/admin/logs?' + buildQueryParams(true), {
            credentials: 'same-origin',
          });
          if (res.status === 401) {
            showLogin();
            return;
          }
          var data = await res.json();
          if (!res.ok) {
            statusMsg.textContent = data.error || '讀取紀錄失敗。';
            statusMsg.classList.remove('hidden');
            return;
          }

          var s = data.stats || {};
          statTotal.textContent = String(s.total ?? 0);
          statLast7.textContent = String(s.last7Days ?? 0);
          statPersonal.textContent = String(s.personalCount ?? 0);
          statPersonalRatio.textContent = '佔比 ' + (s.personalRatio ?? 0) + '%';
          statHandoff.textContent = String(s.handoffCount ?? 0);

          renderLogs(data.logs || [], data.pagination || { totalFiltered: 0, page: 1, totalPages: 1 });
        } catch (err) {
          statusMsg.textContent = '網絡連線失敗，請稍後再試。';
          statusMsg.classList.remove('hidden');
        }
      }

      async function openThread(sessionId) {
        modalSessionId.textContent = 'Session ID: ' + sessionId;
        modalBody.innerHTML = '<div class="empty-state">正在載入完整對話串…</div>';
        threadModal.classList.remove('hidden');

        try {
          var res = await fetch('/api/admin/logs?session_id=' + encodeURIComponent(sessionId), {
            credentials: 'same-origin',
          });
          if (res.status === 401) {
            threadModal.classList.add('hidden');
            showLogin();
            return;
          }
          var data = await res.json();
          if (!res.ok) {
            modalBody.innerHTML = '<div class="empty-state">' + escapeHtml(data.error || '載入對話串失敗。') + '</div>';
            return;
          }

          var msgs = data.messages || [];
          if (msgs.length === 0) {
            modalBody.innerHTML = '<div class="empty-state">找不到該對話的紀錄。</div>';
            return;
          }

          modalBody.innerHTML = '';
          msgs.forEach(function (m) {
            var card = document.createElement('div');
            card.className = 'turn-card';

            var srcHtml = '';
            if (Array.isArray(m.sources) && m.sources.length > 0) {
              srcHtml = '<div class="turn-sources">' + m.sources.map(function (s) {
                var title = escapeHtml(s.title || s.url || '引用文章');
                if (isSafeHttpUrl(s.url)) {
                  return '<a href="' + escapeHtml(s.url.trim()) + '" target="_blank" rel="noopener noreferrer">' + title + ' ↗</a>';
                }
                return '<span>' + title + '</span>';
              }).join('') + '</div>';
            }

            var mCost = estimateCost(m);
            card.innerHTML =
              '<div class="turn-meta">' +
                '<span title="' + escapeHtml(formatCostTooltip(mCost)) + '"><strong>第 ' + Number(m.turn_number || 1) + ' 回合</strong> · ' + renderTierBadge(m) + ' · ' + escapeHtml(formatHkt(m.created_at)) + ' · ' + escapeHtml(formatTokenPair(m)) + ' tok · ' + escapeHtml(formatHkdCost(mCost.hkd)) + ' · ' + escapeHtml(m.model_used || '–') + '</span>' +
                renderBadges(m) +
              '</div>' +
              '<div class="turn-q">' + escapeHtml(m.question || '') + '</div>' +
              '<div class="turn-a">' + escapeHtml(m.answer_summary || '（無摘要）') + '</div>' +
              srcHtml;

            modalBody.appendChild(card);
          });
        } catch (err) {
          modalBody.innerHTML = '<div class="empty-state">網絡連線失敗，無法載入對話串。</div>';
        }
      }

      function closeModal() {
        threadModal.classList.add('hidden');
      }

      closeModalBtn.addEventListener('click', closeModal);
      threadModal.addEventListener('click', function (e) {
        if (e.target === threadModal) closeModal();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          if (threadModal && !threadModal.classList.contains('hidden')) closeModal();
          if (auditModal && !auditModal.classList.contains('hidden')) auditModal.classList.add('hidden');
          if (revokeModal && !revokeModal.classList.contains('hidden')) revokeModal.classList.add('hidden');
          if (tagFilterModal && !tagFilterModal.classList.contains('hidden')) tagFilterModal.classList.add('hidden');
          if (exportModal && !exportModal.classList.contains('hidden')) exportModal.classList.add('hidden');
        }
      });

      var AUDIT_ACTION_LABELS = {
        login_success: '登入成功',
        login_failed_password: '密碼錯誤',
        login_failed_totp: '兩步驗證失敗',
        login_locked: '觸發鎖定攔截',
        logout: '登出後台',
        export_excel: '匯出 Excel 報表',
        enter_staff_mode: '進入同工模式 AI',
        view_thread: '檢視完整對話串',
        revoke_all_sessions: '強制踢出全部裝置',
      };

      function formatAuditDetail(action, detail) {
        if (!detail || typeof detail !== 'object') return '';
        if (action === 'export_excel') {
          var rangePart = detail.month
            ? '月份 ' + detail.month
            : (detail.from || detail.to)
              ? (detail.from || '起初') + ' 至 ' + (detail.to || '現在')
              : '全部時間';
          var filterPart = Array.isArray(detail.filters) && detail.filters.length > 0
            ? detail.filters.map(function (k) { return FILTER_LABELS[k] || k; }).join(detail.match === 'or' ? ' 或 ' : ' ＋ ')
            : (FILTER_LABELS[detail.filter] || '全部');
          return '範圍：' + rangePart + '｜篩選：' + filterPart + '｜匯出 ' + Number(detail.rowCount || 0) + ' 筆' + (detail.hasKeyword ? '（含關鍵字）' : '');
        }
        if (action === 'enter_staff_mode') {
          return '身份標籤：' + (detail.label || '同工') + '｜Session v' + Number(detail.sessionVersion || 1);
        }
        if (action === 'view_thread') {
          return '對話前綴：' + (detail.sessionPrefix || '–') + '…（共 ' + Number(detail.messageCount || 0) + ' 則）';
        }
        if (action === 'revoke_all_sessions') {
          return '已推進至 Session v' + Number(detail.newSessionVersion || 1);
        }
        if (action === 'login_success') {
          return (detail.totpUsed ? '已通過 2FA 驗證' : '僅密碼驗證') + '｜Session v' + Number(detail.sessionVersion || 1);
        }
        if (action === 'login_failed_totp') {
          return detail.replayed ? '偵測到重放已使用之驗證碼' : '6 位數驗證碼錯誤';
        }
        if (action === 'login_locked') {
          return (detail.scope === 'global' ? '全站總計' : '單一來源') + '錯誤次數達 ' + Number(detail.failures || 0) + ' 次';
        }
        return '';
      }

      async function openAuditModal() {
        auditModalBody.innerHTML = '<div class="empty-state">正在載入稽核日誌…</div>';
        auditModal.classList.remove('hidden');
        try {
          var res = await fetch('/api/admin/audit?limit=50', { credentials: 'same-origin' });
          if (res.status === 401) {
            auditModal.classList.add('hidden');
            showLogin();
            return;
          }
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            auditModalBody.innerHTML = '<div class="empty-state">' + escapeHtml(data.error || '載入稽核日誌失敗。') + '</div>';
            return;
          }
          auditModalMeta.textContent =
            '目前 Session v' + (data.sessionVersion || '–') +
            ' · 兩步驗證：' + (data.totpEnabled ? '已啟用 (TOTP)' : '未啟用') +
            ' · 最近 ' + ((data.logs && data.logs.length) || 0) + ' 筆紀錄';

          var logs = Array.isArray(data.logs) ? data.logs : [];
          if (logs.length === 0) {
            auditModalBody.innerHTML = '<div class="empty-state">暫無稽核紀錄。</div>';
            return;
          }

          auditModalBody.innerHTML = '';
          logs.forEach(function (ev) {
            var item = document.createElement('div');
            item.className = 'audit-item';
            var label = AUDIT_ACTION_LABELS[ev.action] || ev.action;
            var statusCls =
              ev.status === 'success'
                ? 'badge-fb-up'
                : ev.status === 'blocked'
                  ? 'badge-injection'
                  : 'badge-handoff';
            var statusText = ev.status === 'success' ? '成功' : ev.status === 'blocked' ? '攔截' : '失敗';
            var detailStr = formatAuditDetail(ev.action, ev.detail);
            item.innerHTML =
              '<div class="audit-top">' +
                '<span><strong>' + escapeHtml(label) + '</strong> <span class="badge ' + statusCls + '">' + statusText + '</span></span>' +
                '<span>' + escapeHtml(formatHkt(ev.created_at)) + (ev.ip_hash ? ' · 來源 #' + escapeHtml(String(ev.ip_hash).slice(0, 8)) : '') + '</span>' +
              '</div>' +
              (detailStr ? '<div class="audit-detail">' + escapeHtml(detailStr) + '</div>' : '');
            auditModalBody.appendChild(item);
          });
        } catch (err) {
          auditModalBody.innerHTML = '<div class="empty-state">網絡連線失敗，無法載入稽核日誌。</div>';
        }
      }

      if (auditLogBtn) auditLogBtn.addEventListener('click', openAuditModal);
      if (closeAuditBtn) closeAuditBtn.addEventListener('click', function () { auditModal.classList.add('hidden'); });
      if (auditModal) {
        auditModal.addEventListener('click', function (e) {
          if (e.target === auditModal) auditModal.classList.add('hidden');
        });
      }

      function closeRevokeModal() {
        if (revokeModal) revokeModal.classList.add('hidden');
        if (revokeError) revokeError.classList.add('hidden');
      }

      if (revokeAllBtn) {
        revokeAllBtn.addEventListener('click', function () {
          if (revokeError) revokeError.classList.add('hidden');
          revokeModal.classList.remove('hidden');
        });
      }
      if (closeRevokeBtn) closeRevokeBtn.addEventListener('click', closeRevokeModal);
      if (cancelRevokeBtn) cancelRevokeBtn.addEventListener('click', closeRevokeModal);
      if (revokeModal) {
        revokeModal.addEventListener('click', function (e) {
          if (e.target === revokeModal) closeRevokeModal();
        });
      }
      if (confirmRevokeBtn) {
        confirmRevokeBtn.addEventListener('click', async function () {
          confirmRevokeBtn.disabled = true;
          confirmRevokeBtn.textContent = '處理中…';
          revokeError.classList.add('hidden');
          try {
            var res = await fetch('/api/admin/revoke-all', {
              method: 'POST',
              credentials: 'same-origin',
            });
            if (res.status === 401) {
              showLogin();
              return;
            }
            var data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              revokeError.textContent = data.error || '執行失敗，請稍後再試。';
              revokeError.classList.remove('hidden');
              return;
            }
            showLogin();
          } catch (err) {
            revokeError.textContent = '網絡連線失敗，請稍後再試。';
            revokeError.classList.remove('hidden');
          } finally {
            confirmRevokeBtn.disabled = false;
            confirmRevokeBtn.textContent = '確定踢出全部裝置';
          }
        });
      }

      // 登出（同時清除後台與同工模式 Cookie 並重載回登入頁）
      logoutBtn.addEventListener('click', async function () {
        await fetch('/api/admin/auth', { method: 'DELETE', credentials: 'same-origin' }).catch(function () {});
        showLogin();
      });

      function syncFilterControls() {
        document.querySelectorAll('.tab-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-filter') === state.filter);
        });
        document.querySelectorAll('[data-sheet-filter]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-sheet-filter') === state.filter);
        });
        var isActive = state.filter && state.filter !== 'all';
        if (openTagFilterBtn) openTagFilterBtn.classList.toggle('has-active', isActive);
        if (mobileTagCount) mobileTagCount.classList.toggle('hidden', !isActive);
        if (mobileActiveTagChip) mobileActiveTagChip.classList.toggle('hidden', !isActive);
        if (mobileActiveTagLabel && isActive) {
          mobileActiveTagLabel.textContent = FILTER_LABELS[state.filter] || state.filter;
        }
      }

      function applyFilter(nextFilter) {
        state.filter = nextFilter || 'all';
        state.page = 1;
        syncFilterControls();
        loadLogs();
      }

      // 篩選與分頁
      filterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.q = searchInput.value.trim();
        state.from = fromDate.value;
        state.to = toDate.value;
        state.page = 1;
        loadLogs();
      });

      resetFilterBtn.addEventListener('click', function () {
        searchInput.value = '';
        fromDate.value = '';
        toDate.value = '';
        state.q = '';
        state.from = '';
        state.to = '';
        applyFilter('all');
      });

      document.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyFilter(btn.getAttribute('data-filter') || 'all');
        });
      });

      // 手機版標籤篩選抽屜
      if (openTagFilterBtn) {
        openTagFilterBtn.addEventListener('click', function () {
          syncFilterControls();
          tagFilterModal.classList.remove('hidden');
        });
      }
      if (clearMobileTagBtn) {
        clearMobileTagBtn.addEventListener('click', function () {
          applyFilter('all');
        });
      }
      if (closeTagFilterBtn) {
        closeTagFilterBtn.addEventListener('click', function () {
          tagFilterModal.classList.add('hidden');
        });
      }
      if (sheetResetTagBtn) {
        sheetResetTagBtn.addEventListener('click', function () {
          tagFilterModal.classList.add('hidden');
          applyFilter('all');
        });
      }
      if (tagFilterModal) {
        tagFilterModal.addEventListener('click', function (e) {
          if (e.target === tagFilterModal) tagFilterModal.classList.add('hidden');
        });
      }
      document.querySelectorAll('[data-sheet-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var next = btn.getAttribute('data-sheet-filter') || 'all';
          tagFilterModal.classList.add('hidden');
          applyFilter(next);
        });
      });
      syncFilterControls();

      prevPageBtn.addEventListener('click', function () {
        if (state.page > 1) {
          state.page -= 1;
          loadLogs();
        }
      });

      nextPageBtn.addEventListener('click', function () {
        if (state.page < state.totalPages) {
          state.page += 1;
          loadLogs();
        }
      });

      // 一鍵以同工模式開啟 AI 性博士
      if (enterStaffChatBtn) {
        enterStaffChatBtn.addEventListener('click', async function () {
          var originalLabel = enterStaffChatBtn.textContent;
          enterStaffChatBtn.disabled = true;
          enterStaffChatBtn.textContent = '進入中…';
          try {
            var res = await fetch('/api/admin/enter-staff', {
              method: 'POST',
              credentials: 'same-origin',
            });
            if (res.status === 401) {
              showLogin();
              return;
            }
            var data = await res.json().catch(function () { return {}; });
            if (!res.ok) {
              statusMsg.textContent = data.error || '無法切換至同工模式，請稍後再試。';
              statusMsg.classList.remove('hidden');
              return;
            }
            window.location.href = data.redirect || '/';
          } catch (err) {
            statusMsg.textContent = '網絡連線失敗，請稍後再試。';
            statusMsg.classList.remove('hidden');
          } finally {
            enterStaffChatBtn.disabled = false;
            enterStaffChatBtn.textContent = originalLabel;
          }
        });
      }

      function getHktDatePartsNow() {
        var parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Hong_Kong',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(new Date());
        var m = {};
        parts.forEach(function (p) { m[p.type] = p.value; });
        return { y: Number(m.year), m: Number(m.month), d: Number(m.day) };
      }

      function formatYmd(y, m, d) {
        return String(y) + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      }

      function getOffsetMonthStr(offsetMonths) {
        var now = getHktDatePartsNow();
        var dt = new Date(Date.UTC(now.y, now.m - 1 + offsetMonths, 1));
        return String(dt.getUTCFullYear()) + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0');
      }

      function getOffsetDateStr(offsetDays) {
        var now = getHktDatePartsNow();
        var dt = new Date(Date.UTC(now.y, now.m - 1, now.d + offsetDays));
        return formatYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
      }

      function syncExportModalUI() {
        document.querySelectorAll('[data-export-mode]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-export-mode') === exportState.mode);
        });
        exportPaneCurrent.classList.toggle('hidden', exportState.mode !== 'current');
        exportPaneMonth.classList.toggle('hidden', exportState.mode !== 'month');
        exportPaneRange.classList.toggle('hidden', exportState.mode !== 'range');
        exportPaneAll.classList.toggle('hidden', exportState.mode !== 'all_time');

        var isCurrent = exportState.mode === 'current';
        exportFiltersSection.classList.toggle('hidden', isCurrent);
        exportKeywordSection.classList.toggle('hidden', isCurrent);

        if (isCurrent) {
          var parts = [];
          if (state.from || state.to) {
            parts.push('時段：' + (state.from || '起初') + ' 至 ' + (state.to || '現在'));
          } else {
            parts.push('時段：全部時間');
          }
          parts.push('篩選標籤：' + (FILTER_LABELS[state.filter] || '全部'));
          parts.push('關鍵字：' + (state.q ? '「' + state.q + '」' : '不限'));
          exportCurrentSummary.textContent = '將直接按後台目前顯示條件匯出｜' + parts.join(' · ');
        }

        var count = exportState.filters.size;
        exportSelectedCount.textContent = count > 0 ? ('已選 ' + count + ' 項') : '未勾選（匯出全部項目）';
        clearExportFiltersBtn.classList.toggle('hidden', count === 0);
        exportMatchToggleBox.classList.toggle('hidden', count < 2);

        document.querySelectorAll('[data-export-filter]').forEach(function (b) {
          var key = b.getAttribute('data-export-filter');
          b.classList.toggle('selected', exportState.filters.has(key));
        });
        document.querySelectorAll('[data-export-match]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-export-match') === exportState.match);
        });
      }

      function openExportModal() {
        exportError.classList.add('hidden');
        exportState.mode = 'current';
        exportState.match = 'and';
        exportState.filters = new Set();
        if (state.filter && state.filter !== 'all') {
          exportState.filters.add(state.filter);
        }
        exportMonth.value = getOffsetMonthStr(0);
        exportFrom.value = state.from || getOffsetDateStr(-29);
        exportTo.value = state.to || getOffsetDateStr(0);
        exportKeyword.value = state.q || '';
        syncExportModalUI();
        exportModal.classList.remove('hidden');
      }

      function closeExportModal() {
        exportModal.classList.add('hidden');
        exportError.classList.add('hidden');
      }

      exportBtn.addEventListener('click', openExportModal);
      if (closeExportBtn) closeExportBtn.addEventListener('click', closeExportModal);
      if (cancelExportBtn) cancelExportBtn.addEventListener('click', closeExportModal);
      if (exportModal) {
        exportModal.addEventListener('click', function (e) {
          if (e.target === exportModal) closeExportModal();
        });
      }

      document.querySelectorAll('[data-export-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          exportState.mode = btn.getAttribute('data-export-mode') || 'current';
          exportError.classList.add('hidden');
          syncExportModalUI();
        });
      });

      document.querySelectorAll('[data-month-offset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var off = Number(btn.getAttribute('data-month-offset')) || 0;
          exportMonth.value = getOffsetMonthStr(off);
        });
      });

      document.querySelectorAll('[data-range-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var preset = btn.getAttribute('data-range-preset');
          var today = getOffsetDateStr(0);
          if (preset === '7d') {
            exportFrom.value = getOffsetDateStr(-6);
            exportTo.value = today;
          } else if (preset === '30d') {
            exportFrom.value = getOffsetDateStr(-29);
            exportTo.value = today;
          } else if (preset === 'ytd') {
            var now = getHktDatePartsNow();
            exportFrom.value = formatYmd(now.y, 1, 1);
            exportTo.value = today;
          }
        });
      });

      document.querySelectorAll('[data-export-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-export-filter');
          if (!key) return;
          if (exportState.filters.has(key)) exportState.filters.delete(key);
          else exportState.filters.add(key);
          syncExportModalUI();
        });
      });

      if (clearExportFiltersBtn) {
        clearExportFiltersBtn.addEventListener('click', function () {
          exportState.filters.clear();
          syncExportModalUI();
        });
      }

      document.querySelectorAll('[data-export-match]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          exportState.match = btn.getAttribute('data-export-match') === 'or' ? 'or' : 'and';
          syncExportModalUI();
        });
      });

      if (confirmExportBtn) {
        confirmExportBtn.addEventListener('click', async function () {
          exportError.classList.add('hidden');
          var p = new URLSearchParams();

          if (exportState.mode === 'current') {
            if (state.q) p.set('q', state.q);
            if (state.from) p.set('from', state.from);
            if (state.to) p.set('to', state.to);
            if (state.filter && state.filter !== 'all') p.set('filter', state.filter);
          } else {
            if (exportState.mode === 'month') {
              var mv = (exportMonth.value || '').trim();
              if (!/^\\d{4}-(0[1-9]|1[0-2])$/.test(mv)) {
                exportError.textContent = '請選擇有效的月份（YYYY-MM）。';
                exportError.classList.remove('hidden');
                return;
              }
              p.set('month', mv);
            } else if (exportState.mode === 'range') {
              var fv = (exportFrom.value || '').trim();
              var tv = (exportTo.value || '').trim();
              if (!fv && !tv) {
                exportError.textContent = '請至少選擇開始日期或結束日期。';
                exportError.classList.remove('hidden');
                return;
              }
              if (fv && tv && fv > tv) {
                exportError.textContent = '開始日期不可遲於結束日期。';
                exportError.classList.remove('hidden');
                return;
              }
              if (fv) p.set('from', fv);
              if (tv) p.set('to', tv);
            }

            if (exportState.filters.size > 0) {
              p.set('filters', Array.from(exportState.filters).join(','));
              p.set('match', exportState.match);
            }
            var kw = (exportKeyword.value || '').trim();
            if (kw) p.set('q', kw);
          }

          var origLabel = confirmExportBtn.textContent;
          confirmExportBtn.disabled = true;
          confirmExportBtn.textContent = '正在產生 Excel…';

          try {
            var res = await fetch('/api/admin/export?' + p.toString(), {
              credentials: 'same-origin',
            });
            if (res.status === 401) {
              closeExportModal();
              showLogin();
              return;
            }
            if (!res.ok) {
              var errData = await res.json().catch(function () { return {}; });
              exportError.textContent = errData.error || '匯出失敗，請稍後再試。';
              exportError.classList.remove('hidden');
              return;
            }

            var blob = await res.blob();
            var cd = res.headers.get('Content-Disposition') || '';
            var fnMatch = cd.match(/filename="?([^";]+)"?/i);
            var filename = fnMatch ? fnMatch[1] : 'hkscs-qa-logs.xlsx';
            var blobUrl = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 2000);
            closeExportModal();
          } catch (err) {
            exportError.textContent = '網絡連線失敗，無法下載報表。';
            exportError.classList.remove('hidden');
          } finally {
            confirmExportBtn.disabled = false;
            confirmExportBtn.textContent = origLabel;
          }
        });
      }

      // 伺服器端已完成驗證，直接載入紀錄
      loadLogs();
    })();
  </script>
</body>
</html>`;
}

export function renderAdminPage({ authenticated = false, nonce = '', totpEnabled = false } = {}) {
  return authenticated
    ? renderAdminDashboardPage({ nonce })
    : renderAdminLoginPage({ nonce, totpEnabled });
}
