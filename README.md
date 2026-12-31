# Octomind

章魚腦有限公司（Octomind）的程式碼。

- [apps/website](apps/website)：公司官網
- [docs/plan.md](docs/plan.md)：開發規劃
- [docs/adr](docs/adr)：重要決定與理由

## 合併到 main

`main` 只能透過 PR 更新，而且 `check` 這項自動檢查要通過。規則存在 [.github/rulesets/protect-main.json](.github/rulesets/protect-main.json)，要修改時在 GitHub 的 Settings → Rules → Rulesets 重新匯入。這個檔案只是紀錄，改了不會自動生效。
