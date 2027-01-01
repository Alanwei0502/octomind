# Octomind 官網

Next.js（App Router）+ TypeScript + three.js。需要 Node.js 22 以上。

```bash
npm install
npm run dev
```

打開 http://localhost:3000 。

| 指令 | 用途 |
|---|---|
| `npm run lint` | 檢查程式風格與常見錯誤 |
| `npm run typecheck` | 檢查型別 |
| `npm test` | 單元測試 |
| `npm run build` | 產生正式版 |
| `npm start` | 在本機開啟 build 出來的正式版 |
| `npm run e2e` | 用瀏覽器測試正式版，要先 build；第一次要先執行 `npx playwright install chromium` |

## 要改東西，去哪裡找

| 想改的內容 | 位置 |
|---|---|
| 公司名稱、統編、外部連結 | `src/config/site.ts` |
| 服務項目、合作流程、成效指標、常見問題、選單文字 | `src/content/` |
| 各區塊的標題與版面 | `src/components/*Section.tsx` |
| 分頁圖示、手機主畫面圖示 | `src/app/favicon.ico`、`src/app/apple-icon.png` |
| 顏色與排版 | `src/app/globals.css` |
| 鏡頭位置、每個場景的天色 | `src/features/world/scenes.ts` |
| 島嶼地形 | `src/features/world/terrain.ts` |
| 房子、商店、燈塔 | `src/features/world/buildings.ts` |
| 章魚 | `src/features/world/octopus.ts` |

## 部署

網站是純靜態檔，放在 GitHub Pages：https://alanwei0502.github.io/octomind/ 。合併到 `main` 後，`.github/workflows/website.yml` 會先跑完所有檢查，通過才部署。

GitHub Pages 把網站放在 `/octomind` 這層路徑下，所以 build 時用環境變數 `BASE_PATH` 告訴 Next.js。要在本機重現：

```bash
BASE_PATH=/octomind npm run build
BASE_PATH=/octomind npm start
```

圖片請放在 `src/assets` 並用 `import` 引入，Next.js 才會自動補上這層路徑。換成自己的網域後，路徑會自動變回根目錄，不用改程式。

## 還沒做

聯絡表單沒有接後端，按送出不會傳出資料，畫面上也有註明。GitHub Pages 只能放靜態檔，要收表單得另外準備後端，見 [開發規劃](../../docs/plan.md)。
