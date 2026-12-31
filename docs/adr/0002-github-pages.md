# ADR 0002：先部署到 GitHub Pages

日期：2026-12-31　狀態：採用，取代規劃中的 Cloudflare Workers

## 決定

Alan 選擇部署到 GitHub Pages。Next.js 用 `output: 'export'` 產生純靜態檔，合併到 `main` 後由 GitHub Actions 檢查並部署。

目前只有一頁，內容在 build 時就固定，不需要伺服器，所以靜態檔就夠用。

## 限制

- **沒有後端**：聯絡表單不能直接在這裡收資料或寄信，需要另外的服務。
- **repo 要公開，或帳號要有 GitHub Pro**：免費帳號的私有 repo 不能使用 Pages。不論哪一種，部署出來的網站任何人都看得到。
- **商業用途有限制**：GitHub 的[使用規定](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)不允許用 Pages 經營線上生意、電商，或主要用來促成商業交易的網站。適合拿來預覽；正式對外當公司官網前，要再評估是否搬到允許商用的主機。

## 之後要搬家

輸出是一般的靜態檔，可以直接放到其他主機。如果改用需要伺服器的功能，拿掉 `output: 'export'` 即可。
