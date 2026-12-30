import { APPLE_PHD_FAVICON_DATA_URI, renderApplePhdSvg } from './logo.js';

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
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .tab-btn {
      padding: 6px 13px;
      border-radius: 999px;
      border: 1px solid var(--border-control);
      background: transparent;
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .tab-btn:hover { background: var(--accent-soft); color: var(--text-primary); }

    .tab-btn.active {
      background: var(--cta-bg);
      color: var(--cta-text);
      border-color: transparent;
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
      .table-wrap { display: none; }
      .mobile-list { display: flex; }
      .stat-value { font-size: 22px; }
      .modal-backdrop { padding: 0; align-items: flex-end; }
      .modal-card { max-height: 92dvh; border-radius: 16px 16px 0 0; }
    }
  </style>`;

export function renderAdminLoginPage({ nonce = '' } = {}) {
  const nonceAttr = buildNonceAttr(nonce);
  const loginLogo = renderApplePhdSvg({ size: 56, idSuffix: 'adm-login', className: 'logo-svg' });

  return `${renderAdminHead({ nonceAttr })}
${ADMIN_SHARED_STYLES}
</head>
<body>
  <section id="loginView" class="login-wrap">
    <div class="login-card">
      <div class="logo-halo login" aria-hidden="true">${loginLogo}</div>
      <h1>香港性文化學會｜同工後台</h1>
      <p>請輸入管理密碼以檢視匿名問答紀錄與匯出報表。</p>
      <form id="loginForm" class="login-form">
        <div>
          <label class="field-label" for="adminPassword">管理密碼</label>
          <input id="adminPassword" type="password" class="input" autocomplete="current-password" placeholder="請輸入同工管理密碼" required />
        </div>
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

      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        loginError.classList.add('hidden');
        loginSubmit.disabled = true;

        try {
          var res = await fetch('/api/admin/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ password: passwordInput.value }),
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            loginError.textContent = data.error || '登入失敗，請確認密碼。';
            loginError.classList.remove('hidden');
            return;
          }
          passwordInput.value = '';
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
          <button type="button" class="tab-btn" data-filter="personal">僅看個人問題</button>
          <button type="button" class="tab-btn" data-filter="handoff">僅看已觸發轉介同工</button>
          <button type="button" class="tab-btn" data-filter="guardrail">僅看離題／疑似誘導攔截</button>
          <button type="button" class="tab-btn" data-filter="public">僅看公眾</button>
          <button type="button" class="tab-btn" data-filter="staff">僅看同工</button>
          <button type="button" class="tab-btn" data-filter="feedback_down">👎 僅看待改善</button>
          <button type="button" class="tab-btn" data-filter="feedback_up">👍 僅看有幫助</button>
          <button type="button" class="tab-btn" data-filter="source_followup">↳ 僅看延伸追問</button>
          <button type="button" class="tab-btn" data-filter="source_starter">⚡ 僅看常見問題</button>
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
                <th>Token (入/出)</th>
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

  <script${nonceAttr}>
    (function () {
      var logoutBtn = document.getElementById('logoutBtn');
      var exportBtn = document.getElementById('exportBtn');
      var enterStaffChatBtn = document.getElementById('enterStaffChatBtn');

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

      var state = {
        q: '',
        from: '',
        to: '',
        filter: 'all',
        page: 1,
        pageSize: 20,
        totalPages: 1,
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

      function formatTokenPair(row) {
        var inp = Math.max(0, Number(row.input_tokens) || 0);
        var out = Math.max(0, Number(row.output_tokens) || 0);
        return inp.toLocaleString('en-US') + ' / ' + out.toLocaleString('en-US');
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
        resultSummary.textContent = '符合條件：' + pagination.totalFiltered + ' 筆紀錄';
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
          var tr = document.createElement('tr');
          tr.innerHTML =
            '<td class="cell-time">' + escapeHtml(formatHkt(row.created_at)) + '</td>' +
            '<td>' + renderTierBadge(row) + '</td>' +
            '<td class="cell-time">#' + Number(row.turn_number || 1) + '</td>' +
            '<td class="cell-question">' + escapeHtml(row.question || '') + '</td>' +
            '<td><div class="cell-answer">' + escapeHtml(row.answer_summary || '') + '</div></td>' +
            '<td>' + renderBadges(row) + '</td>' +
            '<td class="cell-time">' + escapeHtml(formatTokenPair(row)) + '</td>' +
            '<td class="cell-time">' + escapeHtml(row.model_used || '–') + '</td>';
          tr.addEventListener('click', function () {
            openThread(row.session_id);
          });
          logsTableBody.appendChild(tr);

          var card = document.createElement('div');
          card.className = 'm-card';
          card.innerHTML =
            '<div class="m-top"><span>' + escapeHtml(formatHkt(row.created_at)) + '</span><span>' + renderTierBadge(row) + ' 回合 #' + Number(row.turn_number || 1) + ' · ' + escapeHtml(formatTokenPair(row)) + ' tok</span></div>' +
            '<div class="m-q">' + escapeHtml(row.question || '') + '</div>' +
            '<div class="m-a">' + escapeHtml(row.answer_summary || '') + '</div>' +
            renderBadges(row);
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

            card.innerHTML =
              '<div class="turn-meta">' +
                '<span><strong>第 ' + Number(m.turn_number || 1) + ' 回合</strong> · ' + renderTierBadge(m) + ' · ' + escapeHtml(formatHkt(m.created_at)) + ' · ' + escapeHtml(formatTokenPair(m)) + ' tok · ' + escapeHtml(m.model_used || '–') + '</span>' +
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
        if (e.key === 'Escape' && !threadModal.classList.contains('hidden')) {
          closeModal();
        }
      });

      // 登出（同時清除後台與同工模式 Cookie 並重載回登入頁）
      logoutBtn.addEventListener('click', async function () {
        await fetch('/api/admin/auth', { method: 'DELETE', credentials: 'same-origin' }).catch(function () {});
        showLogin();
      });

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
        state.filter = 'all';
        state.page = 1;
        document.querySelectorAll('.tab-btn').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-filter') === 'all');
        });
        loadLogs();
      });

      document.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.filter = btn.getAttribute('data-filter') || 'all';
          state.page = 1;
          document.querySelectorAll('.tab-btn').forEach(function (b) {
            b.classList.toggle('active', b === btn);
          });
          loadLogs();
        });
      });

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

      // 一鍵匯出 Excel
      exportBtn.addEventListener('click', function () {
        var url = '/api/admin/export?' + buildQueryParams(false);
        window.location.href = url;
      });

      // 伺服器端已完成驗證，直接載入紀錄
      loadLogs();
    })();
  </script>
</body>
</html>`;
}

export function renderAdminPage({ authenticated = false, nonce = '' } = {}) {
  return authenticated
    ? renderAdminDashboardPage({ nonce })
    : renderAdminLoginPage({ nonce });
}
