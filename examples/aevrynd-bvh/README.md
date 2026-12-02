# Aevrynd 原生網格 BVH

這份實測以 Aevrynd 指定提交的 C++20 查詢路徑為準。上游基準在 128×128 格子的合成地形上，讓八個場景物件共用同一份網格，並以 512 條向下射線驗證命中。MSVC 19.44 x64 的樣本中，每份網格有 32,768 個三角形，每條射線平均檢查 16 個候選三角形、23 個 BVH 節點。基準驗證整批只建立一次索引。

## 私人線上 Demo

在[Aevrynd 網格射線查詢](https://peca-app-demos.peca12968.chatgpt.site/aevrynd-bvh/) 可點選地形或輸入射線座標、方向和距離。場景有兩個使用同一份網格的物件，其中之一有旋轉與非等比縮放。每次操作都會用 BVH 和逐三角形掃描各查一次，顯示命中位置、檢查量與索引建立次數。清除索引後可觀察下一次查詢重建。

網頁用 WebAssembly 執行固定版本的 Aevrynd C++ 網格索引、節點巡覽及射線相交函式。建置會核對上游檔案的 SHA-256，再取出所需的程式段落。網頁版使用單執行緒快取，桌面版的 DirectX 12 渲染可使用原始引擎。

本機需 Node.js 24 與 [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html) 4.0.23。環境中可執行 `em++` 後，從作品集根目錄執行：

```sh
node examples/aevrynd-bvh/web/build.mjs
node --test examples/aevrynd-bvh/web/engine.test.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory examples/aevrynd-bvh/web/dist
```

開啟 `http://127.0.0.1:8000/`。測試會重跑下方的三個快取階段，並在四種網格大小檢查傾斜射線、距離限制與未命中結果。

## 觀察共用索引

`BvhProbe.cpp` 直接呼叫引擎的 `Scene3D::Raycast`，用另一份 8,192 個三角形的網格量測三個階段。

| 階段 | 命中物件 | 建立索引 | 候選三角形 | BVH 節點 |
| --- | ---: | ---: | ---: | ---: |
| 第一次查詢 | 0 | 1 次 | 64 | 27 |
| 變換後的共用網格 | 1 | 0 次 | 32 | 25 |
| 清除後再查詢 | 0 | 1 次 | 64 | 27 |

上表是 [sample.json](sample.json) 的本機擷取結果。不同編譯器或標準函式庫可能影響同值三角形的分割，所以 CI 核對固定輸入、命中、候選量門檻與索引狀態。耗時受機器與當下負載影響。

## 用 Windows 重跑

需要 Windows、PowerShell 7、Git，以及含 C++ x64 工具與 Windows SDK 的 Visual Studio 或 Build Tools。將 Aevrynd 的乾淨工作樹切到 `sample.json` 所列的提交，再從作品集根目錄執行。

```powershell
./examples/aevrynd-bvh/capture.ps1 -EngineRoot ../Aevrynd
```

加入 `-OutputFile ./examples/aevrynd-bvh/sample.json` 可更新樣本。腳本會編譯並執行原生 Smoke、Benchmark 與補充探針，輸出索引建立次數及快取前後的位元組數。

[上游基準程式](https://github.com/peca12968/Aevrynd/blob/6833d0a2a6d74322c150f4293dd5f681aaf5dee0/engine/native/tests/MeshRaycastBvhBenchmark.cpp) · [上游 Smoke](https://github.com/peca12968/Aevrynd/blob/6833d0a2a6d74322c150f4293dd5f681aaf5dee0/engine/native/tests/MeshRaycastBvhSmoke.cpp) · [專用 Windows 驗證](../../.github/workflows/aevrynd-bvh.yml)
