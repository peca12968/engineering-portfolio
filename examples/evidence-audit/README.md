# 履歷證據查證

在[私人查證頁](https://peca-app-demos.peca12968.chatgpt.site/evidence-audit/) 可用已擷取的 GitHub 資料重跑作品集驗證，也可重新向 GitHub 查證。欄位取自原本的 Python 驗證器，包括成功的 CI、實際測試的提交與同一提交中的實作和測試檔。可使用站內文件或選取自己修改的兩個 Markdown 檔，並下載含資料來源及結果的 JSON。

頁面使用 Pyodide 在瀏覽器執行原本的 `verify.py`。站內資料會從公開 CI 及檔案樹擷取，頁面標示擷取時間和作品集版本。點「向 GitHub 重新查證」時，瀏覽器只查吻合 `peca12968` 下公開 CI 與提交檔案樹的 GitHub REST 路徑。Markdown 本文留在頁面。若資料無法讀取，結果會標示該筆未查證。GitHub 可能限制未登入的查詢，可改用已擷取的資料。每次可查證最多 40 個作品，單一 Markdown 上限 512 KiB。

使用 Node.js 24、Python 3.12 和已登入的 GitHub CLI。從作品集根目錄執行：

```sh
npm --prefix examples/evidence-audit ci --ignore-scripts
npm --prefix examples/evidence-audit run build -- working
npm --prefix examples/evidence-audit test
python -m http.server 8000 --bind 127.0.0.1 --directory examples/evidence-audit/dist
```

發布時以完整 Git 提交 SHA 取代 `working`。自動測試會逐欄比對 Python 與 WebAssembly 的查證結果，另外檢查版本不符、缺檔、資料不可用、混合大小寫儲存庫及大型檔案樹。