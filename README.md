# 香港性文化學會（HKSCS）AI 資料庫問答系統

這套系統為「香港性文化學會」建立獨立運作的公開資料庫 AI 問答服務：
- 自動抓取 `https://blog.scs.org.hk/` 公開文章與靜態機構頁面（關於我們、支持我們、邀約聚會、聯絡我們等）。
- 支援同工在 `custom_docs/` 資料夾手動放入額外 `.pdf` / `.md` / `.txt` 文件一併納入知識庫。
- 使用 **Gemini API File Search Tool** 進行檢索增強生成（RAG），回覆會自動附上可點擊的學會原文連結。
- 前端與後端 API 託管於 **Vercel（鎖定新加坡節點 `sin1`）**，確保香港用戶無須 VPN 亦可直連存取並由新加坡節點呼叫 Gemini API，配合 **GitHub Actions** 每日凌晨自動增量同步。

---

## 一、系統架構一覽

| 模組 | 位置 | 功用 |
| :--- | :--- | :--- |
| 資料同步腳本 | `sync/sync.mjs`、`sync/html-to-md.mjs` | 抓取 `blog.scs.org.hk` 文章／頁面與 `custom_docs/` 檔案，增量同步至 Gemini File Search Store |
| 同步狀態紀錄 | `sync/sync-state.json` | 追蹤每篇文章更新時間與文件 ID，支援斷點續傳與增量更新 |
| AI 問答網站與 API | `worker/src/` | 提供獨立問答網頁（`/`）、浮動嵌入小工具（`/embed.js`）、問答 API（`/api/chat`）與健康檢查（`/api/health`） |
| 每日自動同步 | `.github/workflows/sync.yml` | 每日香港時間凌晨 03:00 自動檢查新文章並更新知識庫 |

---

## 二、本機安裝與測試步驟

### 1. 安裝相依套件（需 Node.js 20 以上）

```bash
npm install
npm --prefix worker install
```

### 2. 設定 Gemini API Key

複製 `.env.example` 為 `.env`，填入你的 `GEMINI_API_KEY`（可於 [Google AI Studio](https://aistudio.google.com/apikey) 申請）：

```bash
cp .env.example .env
```

### 3. 同步資料至 Gemini File Search Store

- **小規模測試（最新 20 篇文章 + 全部靜態頁面 + 自訂文件）**：
  ```bash
  npm run sync:test
  ```
- **全站完整同步（約 2,090 篇文章，支援斷點續傳）**：
  ```bash
  npm run sync:all
  ```

同步完成後，終端機會顯示類似以下的知識庫代碼：

```text
FILE_SEARCH_STORE_NAME=fileSearchStores/hkscs-knowledge-base-xxxxxxxx
```

### 4. 本機啟動問答網站測試

1. 打開 `worker/wrangler.toml`，將取得的 `fileSearchStores/...` 填入 `FILE_SEARCH_STORE_NAME`。
2. 建立 `worker/.dev.vars`（不會上傳到 GitHub），寫入：
   ```dotenv
   GEMINI_API_KEY=你的_GEMINI_API_KEY
   ```
3. 啟動本機伺服器：
   ```bash
   npm run worker:dev
   ```
4. 打開瀏覽器前往終端機顯示的 `http://127.0.0.1:8787` 即可互動測試。

---

## 三、如何新增額外自訂文件（PDF / MD / TXT）

1. 把檔案放入專案根目錄的 `custom_docs/` 資料夾（支援 `.pdf`、`.md`、`.txt`，系統會自動略過 `README.txt`）。
2. 提交並推送到 GitHub；GitHub Actions 會於每日香港時間凌晨 03:00 自動增量上傳。
3. 如需立即生效，可在本機執行 `npm run sync:all`（或到 GitHub Actions 頁面手動按 **Run workflow**）。

---

## 四、如何切換 Gemini 模型

打開 `worker/wrangler.toml`，修改 `GEMINI_MODEL` 變數後重新執行 `npm run worker:deploy` 即可：

- 預設最省錢且現行支援模型：`GEMINI_MODEL = "gemini-3.5-flash-lite"`（註：`gemini-2.5-flash-lite` 已被 Google 停用，不再提供新用戶使用）
- 如需更強推理能力可改為：`GEMINI_MODEL = "gemini-4-hydrogen"`

---

## 五、正式部署與日常維護

### 部署到 Cloudflare Workers

```bash
cd worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

部署成功後會取得專屬網址（例如 `https://hkscs-ai-qa.<subdomain>.workers.dev`），可直接分享給同工及公眾使用。

### 設定 GitHub Actions 每日自動同步

1. 將專案推送至 GitHub（`.gitignore` 已自動排除 `.env` 與 `worker/.dev.vars`，絕不會洩漏金鑰）。
2. 在 GitHub 儲存庫進入 **Settings → Secrets and variables → Actions**，新增 Repository Secret：
   - Name：`GEMINI_API_KEY`
   - Secret：你的 Gemini API Key
3. 之後每日香港時間凌晨 03:00 會自動增量同步新文章；亦可隨時在 **Actions → Sync HKSCS Knowledge Base → Run workflow** 手動觸發全站同步。

---

## 六、日後嵌入 `blog.scs.org.hk` 的一行式程式碼

待日後取得網站後台權限時，只需在網站頁尾（`</body>` 之前）貼上以下一行即可顯示右下角「詢問學會 AI 助手」浮動按鈕：

```html
<script src="https://<你的-worker-網址>/embed.js" defer></script>
```

> 建議正式嵌入官網後，將 `worker/wrangler.toml` 的 `ALLOWED_ORIGINS` 由 `*` 收窄為 `"https://blog.scs.org.hk,https://www.scs.org.hk"` 並重新部署。
