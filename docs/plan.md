# Octomind 官網開發規劃

狀態：2026-12-31。框架是 Next.js，視覺是方塊風格的 3D 海島世界（見 [ADR 0001](adr/0001-voxel-world.md)），兩者都由 Alan 選定，首頁已在 `apps/website`。目前部署到 GitHub Pages（見 [ADR 0002](adr/0002-github-pages.md)），取代下面的 Cloudflare 建議；資料庫與寄信還沒實作。

## 目標

讓潛在客戶看懂 Octomind 做什麼，並留下聯絡資料。主力是數位行銷與廣告投放，網站製作與 Point Pro 是次要服務。

## 網站範圍

| 頁面 | 內容 |
|---|---|
| `/` 首頁 | 定位、主要服務、聯絡入口 |
| `/services` 服務 | 廣告投放（Meta、Instagram、Threads、Google、YouTube、LINE）、社群經營、口碑操作、網站製作 |
| `/about` 關於 | 公司介紹 |
| `/contact` 聯絡 | 表單、信箱、電話、地址 |
| `/privacy` 隱私權政策 | 表單會收集個資，上線前必須有 |

- Point Pro 不做產品頁，直接連到 https://alanwei0502.github.io/Point-Pro/ 。網址只寫在一個設定檔，改名或換正式網址時改一處。
- 第一版只做繁體中文，不做會員、後台與部落格。
- 案例頁等有可以公開的真實案例再加。

## 技術選型

| 項目 | 建議 | 理由 |
|---|---|---|
| 框架 | Next.js 16（App Router）+ TypeScript | Alan 選定。和 Point Pro 相同，學習集中在一套工具 |
| 元件 | 預設 Server Component，需要互動的區塊才用 Client Component | 官網多半是不變的內容，減少送到瀏覽器的 JavaScript |
| 樣式 | 一般 CSS（`src/app/globals.css`） | 直接沿用設計稿的樣式；目前只有一頁，之後頁面變多再評估 Tailwind CSS 4 |
| 部署 | Cloudflare Workers，用 OpenNext 轉接 | 可以商用，前後端放在同一個專案，見下方說明 |
| 表單資料 | Cloudflare D1（SQLite） | 寄信失敗時，客戶留的資料還在 |
| 寄信通知 | Resend | 免費方案每月 3,000 封、每日 100 封，夠官網使用 |
| 防機器人 | Cloudflare Turnstile | 避免表單被灌垃圾訊息 |
| 測試 | Vitest、Playwright | 和 Point Pro 相同 |

### Next.js 怎麼部署到 Cloudflare

Next.js 建置出來的伺服器程式是給 Node.js 執行的，Cloudflare Workers 的執行環境不同，中間需要轉接。有三種做法：

| 做法 | 優點 | 代價 |
|---|---|---|
| **OpenNext（建議）** | 用原本的 `next build`，行為和 Point Pro 最接近；支援 Next.js 16 與 Route Handler | 頁面請求會經過 Worker，計入用量 |
| vinext | Cloudflare 文件目前預設推薦 | 文件標示為 beta，用 Vite 重新實作 Next.js，部分功能只有部分支援 |
| 靜態輸出（`output: "export"`） | 頁面都是靜態檔，請求免費且不限量 | 不支援 POST 的 Route Handler，表單後端要另外寫一個 Worker |

**費用**：Workers 免費方案每天 100,000 次請求，每次最多 10 毫秒 CPU 時間。Next.js 經過 OpenNext 後是否每次都在 10 毫秒內還沒有實測，階段 1 會用空白首頁量測。如果超過，有兩條路：升級付費方案（每月最低 5 美元），或改用靜態輸出。

### 為什麼不用 Vercel 或 GitHub Pages

- Vercel：免費的 Hobby 方案條款限個人或非商業用途，公司官網要付費方案，Pro 每月 20 美元。
- GitHub Pages：只能放靜態檔，聯絡表單沒有後端可以處理。

## 資料夾結構

repo 是給公司使用，所以官網放在 `apps/website`，之後有其他專案可以並列，配置方式也和 Point Pro 一致。

```
octomind/
├── apps/website/
│   ├── src/
│   │   ├── app/            路由、共用外框與 SEO，api/contact/route.ts 是表單的後端
│   │   ├── components/     畫面元件
│   │   ├── content/        服務與公司文案，和畫面分開
│   │   ├── features/contact/  表單的驗證、儲存與通知
│   │   ├── config/site.ts  公司資料與外部連結
│   │   └── styles/         設計 token
│   ├── next.config.ts
│   ├── open-next.config.ts OpenNext 設定
│   ├── wrangler.jsonc      Cloudflare 設定
│   ├── migrations/         D1 資料表
│   └── e2e/
├── docs/
│   ├── plan.md
│   └── adr/                重要決定與理由
└── .github/workflows/
```

文案和畫面分開，是因為設計還沒定案：現在可以先整理內容，換版面時不用重寫。

## 聯絡表單的流程

```
瀏覽器送出表單
  → POST /api/contact
  → 檢查欄位格式        不合格回 400
  → 驗證 Turnstile      失敗回 403
  → 寫入 D1             失敗回 500，請客戶改用電話或信箱
  → 用 Resend 通知公司  失敗只記錄，客戶仍看到成功
  → 回 201
```

先存再寄。寄信依賴外部服務，它出問題時不能讓詢問消失。瀏覽器的欄位檢查只是方便使用者，伺服器一定要再檢查一次，因為任何人都能跳過畫面直接呼叫 API。

## 開發步驟

| 階段 | 內容 | 完成條件 | 會學到 | 需要範本 |
|---|---|---|---|---|
| 1 骨架與自動部署 | 專案設定、CI、一頁空白首頁上線到測試網址 | PR 會跑檢查，合併後自動部署，並量出 CPU 時間、決定用免費或付費方案 | CI/CD、環境與 secret 管理 | 否 |
| 2 內容與 SEO | 各頁文案、標題描述、sitemap、結構化資料 | 沒有樣式也讀得懂每一頁 | 靜態產生與伺服器渲染的差別、語意化 HTML | 否 |
| 3 聯絡表單 | 上面的完整流程與測試 | 測試涵蓋成功與每一種失敗 | API 設計、資料庫 migration、驗證、外部服務失敗的處理 | 否 |
| 4 視覺與動畫 | 依範本建立 token、元件與動畫 | Alan 確認設計 | 設計系統、效能 | **是** |
| 5 上線 | 網域、DNS、隱私權政策、流量分析、錯誤通知 | 正式網域可用，表單實測收到信 | DNS、HTTPS、監控 | 是 |

階段 1 到 3 不用等範本。每個階段拆成小 PR，後端部分會附上觀念說明。

## 需要 Alan 提供

| 項目 | 最晚何時需要 |
|---|---|
| 同意開始寫程式 | 階段 1 開始前 |
| Cloudflare 帳號 | 階段 1 部署時 |
| 確認服務細項，目前的細項是 Claude 草擬 | 階段 2 |
| 公司信箱、電話、地址 | 階段 2 |
| 收詢問通知的信箱、Resend 帳號 | 階段 3 |
| 網站範本 | 階段 4 |
| logo 向量檔與深色底用的反白版 | 階段 4 |
| 正式網域 | 階段 5；寄信網域驗證也需要它 |

## 參考資料

- [Cloudflare：Next.js 部署方式](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare)
- [Next.js 靜態輸出的限制](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Workers 價格](https://developers.cloudflare.com/workers/platform/pricing/)、[靜態檔計費](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
- [免費主機方案比較](https://flaviocopes.com/hosting-free-tiers/)：Cloudflare 免費方案可商用的依據，2026 年 9 月查核的第三方整理
- [Vercel 條款](https://vercel.com/legal/terms)
- [Resend 價格](https://resend.com/pricing)
