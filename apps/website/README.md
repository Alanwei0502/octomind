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
| `npm run e2e` | 用瀏覽器測試正式版，要先 build；第一次要先執行 `npx playwright install chromium` |

## 要改東西，去哪裡找

| 想改的內容 | 位置 |
|---|---|
| 公司名稱、統編、外部連結 | `src/config/site.ts` |
| 服務、網站步驟、選單文字 | `src/content/` |
| 各區塊的標題與版面 | `src/components/*Section.tsx` |
| 顏色與排版 | `src/app/globals.css` |
| 鏡頭位置、每個場景的天色 | `src/features/world/scenes.ts` |
| 島嶼地形 | `src/features/world/terrain.ts` |
| 房子、商店、燈塔 | `src/features/world/buildings.ts` |
| 章魚 | `src/features/world/octopus.ts` |

## 像素字型

完整的中文字型有 2.7 MB。`npm run dev` 和 `npm run build` 會先掃描 `src` 用到的字，只留下那些字（約 16 KB），輸出到不進版控的 `src/generated`。開發途中新增的標題字會先以一般字型顯示，重新執行 `npm run fonts` 就會補上。

字型是 [Cubic 11](https://github.com/ACh-K/Cubic-11)，授權見 `assets/fonts/OFL.txt`。

## 還沒做

聯絡表單沒有接後端，按送出不會傳出資料。部署、資料庫與寄信見 [開發規劃](../../docs/plan.md)。
