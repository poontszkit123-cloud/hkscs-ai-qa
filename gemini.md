# GEMINI.md — 香港性文化學會（HKSCS）獨立版 AI 資料庫問答系統規格書

> 本文件為專案開發與部署指南，供 **Google Antigravity** 直接讀取並分階段實作、實測與部署。

## 1. 專案目標與設計原則

為「香港性文化學會（Hong Kong Sex Culture Society）」建立一套**無需網站後台權限、極致輕量、接近零固定月費**的獨立版 AI 問答系統：

- **知識庫來源**：自動抓取公開網站 `https://blog.scs.org.hk/` 的文章（現有約 2,090 篇）與靜態頁面（關於我們、立場聲明、邀約聚會、支持我們、聯絡我們），以及本專案 `custom_docs/` 資料夾內手動放入的 PDF／Markdown／TXT 檔案。
- **核心技術棧**：
  - **資料同步**：Node.js（20+）腳本 + GitHub Actions（每日定時增量同步）
  - **RAG 知識庫與模型**：Gemini API File Search Tool（`@google/genai` SDK）+ `gemini-2.5-flash-lite`（預設最省錢，可用環境變數切換至 `gemini-3.5-flash-lite`）
  - **後端與前端託管**：Cloudflare Workers（免費方案每日 100,000 次請求）
- **交付形態**：
  1. 獨立問答網頁（`https://<worker-subdomain>.workers.dev/`），無需原站權限即可公開測試與分享。
  2. 一行式浮動氣泡嵌入腳本（`https://<worker-subdomain>.workers.dev/embed.js`），留待日後取得網站後台權限時直接貼入 `blog.scs.org.hk`。

## 2. 已驗證的資料來源 API

所有以下端點均已實測可公開存取，毋須登入或 Token：

| 用途 | 端點 URL | 備註 |
| :--- | :--- | :--- |
| **文章主力 API** | `https://public-api.wordpress.com/rest/v1.1/sites/blog.scs.org.hk/posts/?number=100` | 回傳 `found`（約 2,090 篇）、`posts[]`（含 `ID`、`title`、`date`、`modified`、`URL`、`content`、`categories` 中文名稱物件）及 `meta.next_page` |
| **靜態頁面 API** | `https://public-api.wordpress.com/rest/v1.1/sites/blog.scs.org.hk/posts/?type=page&number=100` | 抓取「關於我們」「支持我們」「邀約聚會」「聯絡我們」等機構資訊 |
| **翻頁方式** | 在查詢參數加上 `page_handle=<encodeURIComponent(meta.next_page)>` | 持續翻頁直至 `meta.next_page` 為空 |
| **備援 API** | `https://blog.scs.org.hk/wp-json/wp/v2/posts?per_page=100` | 僅當 WordPress.com Public API 異常時作為備援 |

## 3. 專案目錄結構

```text
hkscs-ai-qa/
├── GEMINI.md                    # 本規格書
├── README.md                    # 給學會同工閱讀的簡明操作與維護手冊（繁體中文）
├── package.json                 # 根目錄腳本與共用設定（Node 20+ ESM）
├── .env.example                 # 本機環境變數範本
├── .gitignore                   # 忽略 .env、node_modules、暫存檔
├── custom_docs/                 # 學會額外自訂資料（放 .pdf / .md / .txt，會一併自動同步）
│   └── README.txt               # 說明如何放入額外文件
├── sync/
│   ├── sync.mjs                 # 主同步腳本（支援 --limit N / --all / --pages-only）
│   ├── html-to-md.mjs           # 清理 WordPress HTML（移除 inline span/style/img）轉乾淨 Markdown
│   └── sync-state.json          # 追蹤已同步文件（id -> modified, documentName, title, url）
├── worker/
│   ├── wrangler.toml            # Cloudflare Workers 設定檔
│   ├── package.json
│   └── src/
│       ├── index.js             # Workers 路由：/ (網頁)、/embed.js、/api/chat、/api/health
│       ├── gemini.js            # 呼叫 Gemini REST API + File Search Tool + 解析 groundingChunks
│       ├── rate-limit.js        # 基於 Cache API 或記憶體的輕量 IP 限流（零額外付費）
│       ├── prompt.js            # 香港性文化學會專用 System Prompt 與安全閾值設定
│       └── ui.js                # 獨立版繁體中文問答網頁 HTML/CSS/JS 與 /embed.js 浮動小工具
└── .github/
    └── workflows/
        └── sync.yml             # GitHub Actions 每日香港時間凌晨 03:00 自動增量同步並提交 sync-state.json
```

## 4. 各模組詳細規格

### 4.1 資料清洗與同步腳本（`sync/sync.mjs`）

1. **環境變數**：
   - `GEMINI_API_KEY`（必填）
   - `FILE_SEARCH_STORE_DISPLAY_NAME`（預設：`hkscs-knowledge-base`）
2. **Store 初始化**：
   - 使用 `@google/genai` 的 `ai.fileSearchStores.list()` 尋找符合 `displayName` 的 Store；若不存在則呼叫 `ai.fileSearchStores.create({ config: { displayName } })` 建立，並把 `store.name`（格式如 `fileSearchStores/xxx`）輸出到終端機及記錄於 `sync-state.json`。
3. **文章清洗格式（Markdown）**：
   - 移除所有 `<span style="...">`、`<img>`、`<script>`、WordPress caption 雜訊與多餘空白，保留標題、段落與內文外部超連結。
   - 每篇文章轉為獨立 `.md` 暫存檔，開頭強制加入結構化標頭，方便模型準確引述：
     ```markdown
     # <文章標題>
     - 類型：文章（或 機構頁面）
     - 發佈日期：<YYYY-MM-DD>
     - 最後更新：<YYYY-MM-DD>
     - 分類：<中文分類清單，排除 Uncategorized>
     - 原文網址：<URL>

     <清洗後的正文>
     ```
4. **增量比對與上傳**：
   - 讀取 `sync/sync-state.json`：
     - 若某文章 `ID` 不存在，或 `modified` 時間戳記比紀錄新，才執行上傳。
     - 若為更新文章，先刪除舊的 File Search Document（若存在），再呼叫 `ai.fileSearchStores.uploadToFileSearchStore(...)` 上傳新版，並輪詢 `ai.operations.get({ operation })` 至 `operation.done === true`。
     - 上傳 `config.displayName` 建議包含文章標題與網址或唯一鍵（例如 `post-<ID> | <標題>`），並將 `url`、`title`、`category`、`date` 寫入 `customMetadata`，方便檢索後在前端還原原文連結。
   - 同時掃描 `custom_docs/` 內的 `.pdf`、`.md`、`.txt`（跳過 `README.txt`），以檔案 SHA-256 雜湊比對是否需要上傳或更新。
5. **穩定性要求**：
   - 並行上傳上限設為 **3–5 個**（避免觸發 API 限流）。
   - 遇到 HTTP `429` 或 `503` 時實作指數退避重試（最多重試 4 次，間隔 2s → 4s → 8s → 16s）。
   - 每處理完 20 篇就寫入一次 `sync-state.json`（斷點續傳，避免全站 2,090 篇中途斷線要重頭來過）。
   - 支援指令參數：
     - `node sync/sync.mjs --limit 20`（測試模式：只抓最新 20 篇文章 + 重要靜態頁面）
     - `node sync/sync.mjs --all`（完整同步模式）

### 4.2 Cloudflare Workers 後端（`worker/src/`）

1. **環境變數與 Secrets**：
   - Secret（透過 `wrangler secret put` 設定，絕不寫死在程式碼）：`GEMINI_API_KEY`
   - 一般變數（`wrangler.toml` `[vars]`）：
     - `FILE_SEARCH_STORE_NAME`（填入同步後取得的 `fileSearchStores/...`）
     - `GEMINI_MODEL`（預設 `gemini-2.5-flash-lite`）
     - `ALLOWED_ORIGINS`（預設 `*`，日後正式嵌入時可改為 `https://blog.scs.org.hk,https://www.scs.org.hk`）
     - `RATE_LIMIT_PER_HOUR`（預設 `25`）
2. **呼叫 Gemini API（`worker/src/gemini.js`）**：
   - 在 Cloudflare Workers 環境直接使用標準 `fetch()` 呼叫 Gemini REST API（`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`），確保零 Node.js polyfill 相容性問題。
   - 請求 Payload 帶入 `tools: [{ file_search: { file_search_store_names: [storeName] } }]`（請 Antigravity 實測時依最新 Gemini REST API 欄位格式確認 camelCase / snake_case 並驗證回傳成功）。
   - 解析回應中的 `candidates[0].content.parts` 與 `candidates[0].groundingMetadata.groundingChunks`，整理出不重複的參考文章清單（含標題與 `https://blog.scs.org.hk/...` 原文連結）回傳給前端。
3. **System Prompt 與安全過濾設定（`worker/src/prompt.js`）**：
   - **語言與語氣**：一律使用**香港繁體中文**作答（除非訪客明確以英文提問），語氣客觀、理性、友善、具教育意義。
   - **嚴格根據資料庫作答**：只根據檢索到的香港性文化學會文章、頁面及自訂文件回答；若資料庫未涵蓋相關問題，誠實說明「學會資料庫暫未收錄這方面的直接文章」，並建議聯絡學會（`info@scs.org.hk`／WhatsApp `5200 1161`），絕不憑空捏造學會立場或文章。
   - **必附出處**：回答結尾或對應段落標示引用的文章標題與連結，鼓勵讀者點擊閱讀原文。
   - **安全過濾調整**：由於學會資料庫涵蓋性教育、色情成癮戒斷、跨性別議題、墮胎倫理等學術與教育字眼，請在 API 請求中將 `HARM_CATEGORY_SEXUALLY_EXPLICIT`、`HARM_CATEGORY_HATE_SPEECH`、`HARM_CATEGORY_HARASSMENT` 等安全閾值設為 `BLOCK_ONLY_HIGH`（或 API 允許的最合適教育檢索設定），避免正常性教育查詢被誤擋；同時在 System Prompt 明確界定「本系統為學術與性教育資料庫檢索助手，拒絕生成任何色情描寫或仇恨攻擊內容」。
4. **防濫用限流（`worker/src/rate-limit.js`）**：
   - 限制單次問題長度上限（例如 500 字）、對話歷史最多保留最近 6 輪（避免單次請求 Token 暴增）。
   - 針對訪客 IP（`CF-Connecting-IP`）做每小時查詢次數上限保護，超額時回傳友善繁中提示（HTTP 429）。

### 4.3 獨立問答網頁與嵌入小工具（`worker/src/ui.js`）

- **獨立網頁（`GET /`）**：
  - 簡潔、現代、支援手機與桌面版面（RWD），採用溫和沉穩的學術／社福機構色調（深藍／暖灰配白底）。
  - 頂部顯示「香港性文化學會｜性文化資料庫 AI 問答助手」及「前往學會網站」連結。
  - 首頁提供 4 個一鍵試問範例按鈕（例如：「學會最新『AI 情人』中學生調查有什麼重點？」「色情成癮可以怎樣自我檢測和戒斷？」「怎樣邀請學會到學校或教會主領講座？」「如何奉獻支持香港性文化學會？」）。
  - 每則 AI 回覆下方以卡片或標籤形式列出可點擊的「參考文章出處」連結，並在頁尾附簡短免責聲明（由 AI 根據學會公開資料庫整理，詳情請以原文為準）。
- **一行嵌入碼（`GET /embed.js`）**：
  - 在宿主網頁右下角注入一個浮動圓形按鈕，點擊後展開 `iframe` 載入獨立問答頁，支援手機全螢幕展開與關閉，完全不干擾原站 CSS。

### 4.4 GitHub Actions 自動同步（`.github/workflows/sync.yml`）

- 排程：`cron: '0 19 * * *'`（每日香港時間凌晨 03:00）+ `workflow_dispatch`（支援手動一鍵觸發，並可輸入 `limit` 參數）。
- 使用 GitHub Repository Secrets：`GEMINI_API_KEY`。
- 同步完成後若 `sync/sync-state.json` 有變更，自動以 `github-actions[bot]` 提交並推回預設分支。

## 5. 分階段執行與驗收流程（請 Antigravity 嚴格按順序執行）

### 階段一：建立專案與小規模實測同步（20 篇）
1. 建立上述完整目錄與所有程式碼檔案，執行 `npm install`。
2. 提示使用者在 `.env` 填入 `GEMINI_API_KEY`（若尚未存在）。
3. 執行 `node sync/sync.mjs --limit 20`，驗證能成功抓取 `blog.scs.org.hk` 最新 20 篇文章與靜態頁面、建立 File Search Store 並完成索引，且 `sync/sync-state.json` 正確寫入。

### 階段二：本機啟動 Workers 並端對端實測
1. 將階段一取得的 `FILE_SEARCH_STORE_NAME` 填入 `worker/wrangler.toml`，並在 `worker/.dev.vars` 寫入 `GEMINI_API_KEY`。
2. 執行 `npx wrangler dev` 啟動本機伺服器，以實測請求（或內建瀏覽器）測試以下 3 條問題：
   - 測試 A（最新調查）：「學會關於中學生 AI 情人的調查有什麼主要發現？」
   - 測試 B（性教育敏感字眼防誤擋）：「A片看太多怎麼辦？學會文章有什麼戒斷建議？」
   - 測試 C（機構靜態頁面）：「怎樣聯絡香港性文化學會或奉獻支持？」
3. 驗收標準：三題均正常以香港繁體中文回答、無誤觸安全過濾、答案內容與原文一致，且下方正確顯示可點擊的 `blog.scs.org.hk` 參考連結。若有任何 API 格式或解析錯誤，當場修正至全部通過。

### 階段三：部署上線與全站同步準備
1. 協助使用者執行 `npx wrangler login`、`npx wrangler secret put GEMINI_API_KEY` 與 `npx wrangler deploy`，取得正式公開網址並於線上再測一次。
2. 確認 `.gitignore` 已排除 `.env` 與 `.dev.vars`（絕不可把 API Key 推上 GitHub）。
3. 指導使用者推送到 GitHub、在 GitHub Secrets 設定 `GEMINI_API_KEY`，並在確認無誤後由使用者決定何時執行 `node sync/sync.mjs --all`（或在 GitHub Actions 手動觸發全站 2,090 篇同步）。

## 跨裝置交接工作流
- 當我輸入「收工交接」時：
  1. 在專案根目錄建立或更新 HANDOVER.md，簡潔記錄：本次改動與涉及檔案、目前運作／部署狀態、待解決問題、下一步 1 至 3 項優先任務，以及有無新增環境變數。
  2. 執行 git status 確認沒有包含 .env、.dev.vars 或任何金鑰檔。
  3. 先 git add 並以清晰訊息 commit 本地變更，再執行 git pull --rebase origin main（以整合 GitHub Actions 每日自動更新的 sync/sync-state.json），確認無衝突後 git push origin main。
  4. 回報最新 commit hash 與推送結果。

- 當我輸入「開工接手」時：
  1. 先執行 git status 檢查本機是否有未提交改動（若有先停下詢問我），乾淨後執行 git pull origin main。
  2. 檢查根目錄 package.json 與 worker/package.json 是否有更新，按需要自動安裝缺少的依賴套件。
  3. 閱讀 gemini.md 與 HANDOVER.md，用 5 點以內向我簡報最新進度、是否需要補填環境變數，以及建議先執行的下一步。

