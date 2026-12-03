# peca12968｜軟體工程作品集

目前收錄 **10** 個可從原始碼重跑的工程作品。每個專案附繁中說明，下面的完整清單連到通過 CI 的實作與測試版本。

需要操作範例時，可從 [GitHub Demo 工作台](https://peca-github-demo.peca12968.chatgpt.site/#projects) 依專案開啟線上試玩。總站為私人預覽，收錄操作演練、可重跑結果與已部署的網頁程式。

履歷專案欄可從後端、資料與前端各選一則。[繁中履歷專案摘錄](resume-projects.md)

## 合併後的維護入口

- 工程發布與可靠性。[發布與測試](https://github.com/peca12968/ci-impact-planner/tree/main) · [服務觀測](https://github.com/peca12968/ci-impact-planner/tree/main/modules/slo-window)
- 營運交班與知識檢索。[交班與排班](https://github.com/peca12968/handoff-desk/tree/main) · [手冊檢索](https://github.com/peca12968/handoff-desk/tree/main/modules/handbook-search)
- 文件與媒體處理。[媒體處理](https://github.com/peca12968/take-splice/tree/main) · [文件轉 HTML](https://github.com/peca12968/take-splice/tree/main/modules/document-to-html)

作品清單中的舊提交與 CI 連結對應當時的驗證版本。

## 依職缺挑一個作品開始

- **AI 品質評測**　固定題庫和評讀條件，逐題檢查改版是否造成退步。用合成資料重現「總通過數增加，單題卻退步」的發布閘門。[離線評測實作與重跑](examples/assistant-eval/README.md) · [私人線上試用](https://peca-app-demos.peca12968.chatgpt.site/assistant-eval/)
- **原生圖形與效能**　用 C++20 重跑 Aevrynd 的網格射線測試，觀察共用網格的 BVH 如何建立、重用及清除後重建。[原生 BVH 實測與重跑](examples/aevrynd-bvh/README.md) · [網格射線線上試用](https://peca-app-demos.peca12968.chatgpt.site/aevrynd-bvh/)
- **後端工程**　以批號查各品項的期限、已出貨量、保留量及可用庫存。用兩個 FastAPI 實例競爭 SQLite 寫入鎖，核對整批取消前後的數量及時間。[Stockroom Reservations](https://github.com/peca12968/hey-table/blob/70f83c0e8c1253d7f0ee5481524d9fc04ee981ca/modules/stockroom-reservations/README.md) 到期交班可預覽批次續期，重現同事先更新時的整批退回，並找回中斷的收據。從到期清單可開啟單筆異動，以同一份 SQLite 快照核對續期、減量與到期釋回，也可依台灣實際回收日核對各 SKU 釋回總量，從任一頁匯出查詢期間的完整 CSV 明細。[到期交班線上試玩](https://peca-app-demos.peca12968.chatgpt.site/stockroom-expiry/)
- **前端工程**　用兩個瀏覽器分頁重現交班衝突，檢查合併後的鍵盤焦點和儲存結果。[交班紀錄與衝突合併](https://github.com/peca12968/handoff-desk)
- **瀏覽器端影像處理**　選三張商品圖，預覽裁切和浮水印，再下載含成品及 UTF-8 CSV 清單的 ZIP。Canvas 轉檔與封裝在瀏覽器完成。[商品圖工作台線上試用](https://peca-digital-tools-12968.peca12968.chatgpt.site/studio/)
- **全文檢索與 WebAssembly**　選取 Markdown 檔案或資料夾，以 SQLite FTS5 搜尋中英文手冊，核對原文及行號。[手冊全文檢索線上試用](https://peca-app-demos.peca12968.chatgpt.site/handbook-search/)
- **時刻表查詢**　匯入跨午夜班表與異動，在瀏覽器執行原本的 Python 查詢，比較抵達期限與轉乘餘裕。[轉乘規劃線上試用](https://peca-app-demos.peca12968.chatgpt.site/transfer-clock/)
- **瀏覽器端文件轉換**　選取 PDF 頁面，下載保留影像、可選文字與列印版面的離線 HTML。[PDF 轉 HTML 線上試用](https://peca-app-demos.peca12968.chatgpt.site/document-to-html/)
- **瀏覽器端 .NET**　原有 C# 六語詞庫與禮貌模式以 WebAssembly 在瀏覽器執行，測試核對 36 組語言方向及句型變數。[聲譯線上試用](https://peca-app-demos.peca12968.chatgpt.site/voice-translator/) · [CI](https://github.com/peca12968/VoiceTranslator/actions/runs/46961852212)
- **資料與實驗工程**　從同一份曝光紀錄逐人核對版本並檢查分流比例。[功能分流與曝光稽核](https://github.com/peca12968/ci-impact-planner/tree/main/modules/rollout-lab)
- **平台與可靠性工程**　在持續寫入的庫存服務取得 SQLite 備份，用實際還原核對已提交的狀態。[庫存復原演練](https://github.com/peca12968/hey-table/tree/main/modules/sqlite-recovery-drill)

## 完整作品清單

| 作品 | 使用技術 | 可重現的情境 | 驗證 |
| --- | --- | --- | --- |
| [禾日食堂｜點餐、營運與倉庫](https://github.com/peca12968/hey-table) | React、Workers、D1、TapPay、FastAPI、SQLite、Kubernetes、MQTT、gRPC | 自取與內用共用每日供應份數。未付線上單保留 15 分鐘，到期回收份數並保護進行中的付款。店員可模擬全額退款，未交餐時一併取消、釋回份數，已交餐則保留紀錄。交班可按退款日查閱、列印及下載退款明細，也可按餐號查沒有退款時間的舊單。送單和查單逾時時會保留原餐單，可手動查回原收據。同一瀏覽器的多分頁可接續同一桌或自取餐單的送單結果。結帳時付款方式下線可改選，付款環境變更則須重新確認。尚未開始付款的已成立線上單可在原收據改用現場付款。顧客可從原查單頁下載餐單明細及示範退款收據，核對品項、金額與付款狀態。自取顧客可回報到店，接單台會優先列出已備妥且到店的餐單，交班可依到店日比較實際等候時間，也可依付款方式與金流環境核對已交餐單。從待核對餐號可查回較早的結單、補登現金並回到原日期報表。查詢金流會直接顯示本次核對結果或需重試的原因。付款請求回覆中斷時，顧客可在原收據查回交易再繼續。查明無付款紀錄後才重新開放送出。Demo 總站可手動切換兩種斷線情境，核對同一餐號、送出次數與已建立的付款筆數。店員可依工具、環境與狀態篩選跨日待核對的線上付款，並下載相同擷取結果的篩選匯總。匯入上一班摘要後，可在瀏覽器核對相同條件下各付款分組的筆數與金額變化。店員可從最早的付款嘗試查起，並從餐單明細返回相同篩選。店員可對付款嘗試留下交班備註，結案或重試後仍可在餐單明細查閱。歷次付款嘗試可逐筆核對狀態及時間，並開啟該次的備註。Demo 總站可演練跨日付款核對、斷線重送及結案後查閱原備註。預約報表依取餐日統計備妥準時率，並可從異常餐號開啟原預約。餐點備妥後，顧客可分享有效 30 分鐘的 QR 代取連結，並可隨時撤銷。親友可在代取頁回報到店，首次時間同步到原收據與接單台。製作延誤時，店員可在顧客原收據更新預計備妥時間。顧客可確認收到目前版次，接單台會同步顯示；改發新時間會重新等待確認。接單台可按預計備妥時間查看尚未確認的延誤，標示已過預計時間，並在顧客確認或店員撤回時更新清單。店員可從歷史餐單查看每版延誤通知的發布、預計備妥、確認及撤回時間。每日摘要依台灣發布日統計通知與跨日確認，列出擷取時已到預計時間仍待確認的餐單，並可開啟歷程、列印或下載同一份快照。內用餐單換桌會同步到分站、收據與小票。支援店員代建與斷線找回自取單，與自助點餐共用限量。電話代建與線上自取可預約 7 天內的時段，按取餐日共用餐點限量。跨日改期先核對目的日的餐點份數，並可尋找下一個可用日期與時段。確認後同步轉移時段與日限量。顧客與店員切回改期表單或恢復連線時會重查時段，容量不足時保留原預約。備料單可按日期查看。Prep Sheet 可按餐單順序核對現有庫存能先做哪些餐點、各單原料缺口及可沿用的批次餘量。店員可在備料頁選取食譜和庫存 JSON，即時查看原料缺口與備料順序。可輸入多項預計到貨量，依原餐單順序重算，核對轉為可做與轉為缺料的餐單。可下載到貨比較報告，供接班同事匯入原盤點結果、到貨量和重算結果。採購缺口按目前餐單共用半成品批次與盤點庫存，可在同一備料頁選取供應商目錄，比價整包採購與運費，再下載驗收程式接受的報告。總站可切換一般詢價、限制囤貨、缺貨與包裝超限四種示範。到貨時可在備料頁選取採購單狀態，核對實收、待收和取消包數，再下載 SQLite 驗收草稿。可匯入同一筆 SQLite 讀取交易擷取的盤點庫存、在途採購與已領料餐單，依現貨排備料，並在計算採購缺口時扣除在途量。可展開各張採購單核對待收包數，勾選來源後即時更新採購缺口與匯出內容。重新匯入試算報告時會核對日期、分站、品項份數與餐單狀態。七天總覽比較每日預約與時段容量，可依取餐日查閱未完成備料份數，並下載同一份快照的 CSV。自取預約清單按時段顯示餐號、份數和付款狀態，可列印指定時段或整日。點餐號即可開啟單張預約並按餐單狀態處理。現場收銀可保存應收、實收和找零，防止重複登記。店員可附原因更正實收，顧客收據同步更新，已保存的日結可查回原版。現金日結按登記日核對收款與盤點差額，標出交餐後登記，並可從當天更正回到原收款日查閱。同日盤點版本可逐餐單核對新增收款、更正與錢櫃差額。盤點可保存、重試及下載歷史版本。每日摘要分列自取與內用的已交餐份數，可匯出 CSV 或列印交班摘要。備料單可列出各分站的待接單與製作中份數，按同一次擷取列印或匯出所選分站的未完成品項。分站看板可核對並整批回報 2 至 20 張餐單，任何一張已變更時整批保留原狀。斷線重整後可查回原批次結果，查無紀錄時可重送同一批。交班可按台灣回報日期、分站與餐號查批次，並在另一台店員裝置開啟同一查詢。可從批次或接單台查閱歷史餐號的品項、付款狀態和進度。顧客可跨手機分享餐點清單，接收端依目前供應預覽加入份數，保留原有備註與付款選擇。掃描桌牌後可貼入分享清單，預覽與送單沿用目前桌號。清單也可顯示或下載 QR 碼，掃描後會先核對可加入份數。店員可按原收據試算部分退餐，查看不同單點與套餐的實付單價，並保存試算紀錄供其他店員接續。誤登可附原因撤銷，恢復該筆原本的份數與實付金額。交班可按台灣異動日期核對登記、撤銷和淨額，列印或匯出同一份結果。核對後可確認報表並留備註，新增異動後會提示重新核對，可開啟先前確認的逐筆報表並下載或列印。確認紀錄依日期每頁列出 10 筆，從封存報表可返回同一頁。Demo 總站可切換早班確認、跨日撤銷和封存版，核對原版金額及備註。限量品項可按新增份數補貨，手機斷線可重送原操作。補貨紀錄可按日期與品項查詢並分頁匯出。店員可比較兩天的供應上限，勾選品項後整批複製。供應歷程整合手動儲存、跨日複製、補貨及還原，可按品項查閱與匯出。誤設上限可核對既有占用後，從紀錄還原並保留新版。顧客餐單可在供應不足時預覽減量或換成同類餐點，核對新合計後再套用。替代餐點售罄會要求重新核對，可在 Demo 總站操作到重選與取得示範收據。線上自取與店員代建會重查所選時段，也可在供應不足時尋找下個可用日期，保留餐點、備註與付款選擇。店員可預覽並批次調整同日的多個時段，也可暫停整日的新預約及改入。店員可比較兩天的時段上限和占用，勾選差異後跨日複製。交班可按取餐日核對變更前後值、複製來源，並預覽還原。既有餐單與時段上限保留。收據可下載取餐行事曆，改期與取消沿用原事件識別碼。倉庫可按盤點場次整批入帳或沖回多品項差異，並按批號查各品項狀態與庫存，也可按截止時間查即將到期的保留單與已回收紀錄，選定多張後整批續期，也可按保留編號核對續期歷程。出貨前可按 SKU 查同一次擷取的實體、可用及保留件數，並分開核對無期限的舊單。Demo 總站可演練續頁、到期釋回與出貨。跨單減量會一起核對剩餘保留量，成功後可按批號重取收據。客服可按保留編號分頁查減量，可先預覽整批到期餘量與各品項缺口，再重新保留。正式送出時會再次核對庫存，任一品項缺貨時整批退回。整車交運前可試算各箱保留餘量、缺件數及重複箱號。已部分出貨時可用同一箱單重排剩餘箱，並核對已登記與規劃件數。雙包裝台可各自並行處理一張單，示範由 Stockroom 核對單台出 9 件及雙台準時出 10 件，第二台延後開工時重新計算可交運件數和台別。可設定每台保養或交班的暫停時段，整張訂單須連續包完。示範第二台暫停時將 C 單改到第一台，仍準時出 10 件。若訂單指定專用設備所在的包裝台，排程會依台別重算，並說明缺少指定台或趕不上期限。包裝完成後可選單交運，由 Stockroom 在同一筆交易驗證時窗與箱件。網路中斷可用固定批號查回原收據，服務端截止後會拒絕新增出貨。錯過裝車時會重新抓取 Stockroom 快照，將仍保留的箱件排入下一車。原車計畫仍可按批號查回下一車的收據。交班可用一次 Stockroom 快照對帳多車箱號，重排箱只計一次，另列計畫間及計畫與庫存紀錄的件數差異。交班可比較兩份快照，查出新增出貨、退回和已處理的件數差異，並核對範圍異動。裝車可匯出箱件條碼並核對掃描紀錄，漏掃、錯箱、重複掃描或件數不符會阻止交運。退貨驗收沿用原出貨條碼，核對每箱的可退量後整批入庫並保存原收據。合格商品回庫，受損件另記隔離並共用各箱可退額度。隔離品複驗可批次回庫或報廢，保存原因與剩餘件數。工作台支援手機核對、斷線後重試與下載複驗收據。食堂付款交班可設追蹤時間並篩選到期案件，同時改期時會核對版次。親友代取時會在交餐交易內重新核對 QR 碼的版次和期限。自取預約交班可篩選逾時未回報與到店久候，並下載同一份擷取結果。接單台把自取久候、跨日待核對付款與已交餐現金缺登整成同一次 D1 擷取，可從餐號直達處理。Stockroom 工作台可預覽到期餘量與多品項缺口，庫存不足會整批退回。斷線後以原請求重試並取回同一份收據。到期的付款追蹤優先列入交班，並帶到該次付款嘗試的備註。改期後返回原交班日期。整車交運工作台可預覽逐箱保留量，處理並行出貨衝突，斷線後按原批號重送或取回收據。親友代取頁可在有效期限內顯示店員已登記的交餐時間，雙手機可核對掃碼及重新整理的結果。裝車掃碼核對可匯出多張排程訂單供交運工作台載入，保留原批號及各單時窗，從 CLI 或網頁可取回同一收據。店家取消餐單時可選擇原因，顧客收據、下載明細與店員查單同步顯示。倉庫人員可在瀏覽器掃描出貨條碼、整批驗收並把隔離品直接交給複驗。顧客可在原收據更新備註，接單台會提醒店員核對最新版本。倉庫可從待複驗清單按 SKU 查詢跨批隔離件數，並直接開啟原驗收批。店員可在斷線後取回同桌交餐原收據，下載交餐時間與餐號。退貨歷程從原收據串起各箱初驗、複驗回庫與報廢原因，可按箱查閱並匯出。店員可按台灣交餐日、桌號或餐號查驗同桌交餐批次與匯出明細。倉庫盤點可在手機預覽多品項實點差異，複點後整批入帳並取回原收據。交班會跨日列出待確認的自取延誤，店員可用餐號定位接單台，並下載同次擷取的待辦。顧客可從原收據撤回誤按到店並重新回報，接單台同步更新，店員可查撤回時間。顧客重整或換分頁後可查回原撤回結果，請求未送達時可手動重送原操作。倉庫交班可按台灣日期與 SKU 查盤點批次，從清單開啟原盤點與沖回收據。庫存盤點可從原收據預覽並整批沖回，畫面列出受保留量限制的品項。自取額滿時可比較同日與後續日期的可用時段，選擇後會重新核對供應。顧客和店員也能比較既有預約的改期選項，名額變動時可重選，直到改期成功才釋放原時段。改期時斷線可重開原頁查回該次結果，區分未送達與已改期，並顯示目前預約。顧客收據和店員預約可查每次改期，取消後仍可查看，下載餐單明細也會附上歷程。Stockroom 可用瀏覽器核對多品項庫存並整批保留，斷線後按原批號查回收據。 | 批次收據可查閱最新的保留、出貨、釋回與 SKU 庫存。手機測試核對部分出貨、到期、取消、重新擷取失敗時保留上次快照，以及下載檔對應原收據或現況。交班可在瀏覽器匯入同批次的舊現況 JSON，逐項核對保留、出貨、釋回、期限與庫存。手機測試從實際下載檔重建基準，核對部分出貨、到期、整批取消，並驗證錯批和無法判定先後的快照不會覆蓋基準。SKU 工作台從 SQLite 快照列出全 SKU 的保留量與無期限舊單，可依游標翻頁、從清單開啟批次、回到原查詢及下載原始回應。手機測試重現續頁前到期釋回與本頁匯出。到期交班支援固定截止時間續頁、跨單續期衝突整批回滾、斷線後查回原收據，以及下載回收紀錄。 自取與付款交班可匯入上一班快照，比對同日各組總筆數與餐單進出。舊檔有截尾時會保留不確定標記。[實作](https://github.com/peca12968/hey-table/blob/bc6ec4f7b309df24a859bcc93a82f06a87829609/modules/stockroom-reservations/README.md) · [測試](https://github.com/peca12968/hey-table/blob/bc6ec4f7b309df24a859bcc93a82f06a87829609/qa/stockroom-workbench.spec.mjs) · [CI](https://github.com/peca12968/hey-table/actions/runs/46999621112) |
| [轉乘規劃與離線地圖](https://github.com/peca12968/transfer-clock) | Python、C#、時刻表、球面近鄰、PMTiles、HTTP Range | 跨午夜的門到門正查與反查支援定向月台步行、額外轉乘緩衝、延誤停駛與無階梯路徑。範例驗證延誤後可留 60 秒緩衝，多一秒就無法準時抵達。下車後重規劃將目前月台接到第一段步行，沿用定向、無階梯與服務異動，並驗證晚一秒後改搭接駁車或已無可行班次。另支援單車還車與離線地圖。 瀏覽器以同一組條件比較班次異動前後的最佳路線與時間差。 | [實作](https://github.com/peca12968/transfer-clock/blob/17fdba34239e0f7b632341443ecbb3c711917fc0/README.md) · [測試](https://github.com/peca12968/transfer-clock/blob/17fdba34239e0f7b632341443ecbb3c711917fc0/web/planner.test.mjs) · [CI](https://github.com/peca12968/transfer-clock/actions/runs/46989390245) |
| [媒體處理與檔案交付](https://github.com/peca12968/take-splice) | C#、Python、JavaScript、WAVE、WebVTT、ZIP、校驗分片、SHA-256 | 將對時音訊與字幕打包成可重現的 ZIP，並從已驗收的交付包逐幀取出複核片段、重算字幕時碼。另支援受損封存的區間還原。 網頁版可用自己的 PCM WAV 和 TSV 逐幀剪輯，四種格式的輸出與 CLI 逐位元組相符。 瀏覽器可在成品逐接點核對 PCM、試聽並下載實際 WAV 片段。 | [實作](https://github.com/peca12968/take-splice/blob/210cbaf55885bfb95b43138ddaa88af188b1133c/README.md) · [測試](https://github.com/peca12968/take-splice/blob/210cbaf55885bfb95b43138ddaa88af188b1133c/web/wave.test.mjs) · [CI](https://github.com/peca12968/take-splice/actions/runs/46990863565) |
| [資料回溯與品質查核](https://github.com/peca12968/price-as-of) | DuckDB、SQL、Parquet、Apache Iceberg、PostgreSQL、SQLite、HyperLogLog | 比較兩個資料截止點的 SKU 價格生效區間，追查改期、撤回與同價換版。另可固定舊訂單範圍並匯出 Parquet 稽核明細，完整歷程可列出登錄後尚未被採用的價格修訂。DuckDB 在同一查詢巡檢多個 SKU，逐微秒核對缺價與歧義區間、保留候選來源，並重現 Windows exFAT 同名並行匯出防覆寫。瀏覽器也能逐批重播單筆訂單的價格歷程，結果與 DuckDB 逐微秒核對。 可在瀏覽器按區間追查兩次查核各修訂的採用理由，也能載入訂單 CSV 核對同一批舊單的 SKU 增減額並下載明細。 | [實作](https://github.com/peca12968/price-as-of/blob/7b02287fe40f09f307a9d1b235daa4d07f999566/README.md) · [測試](https://github.com/peca12968/price-as-of/blob/7b02287fe40f09f307a9d1b235daa4d07f999566/web/schedule.test.mjs) · [CI](https://github.com/peca12968/price-as-of/actions/runs/47003012927) |
| [交班與排班工作台](https://github.com/peca12968/handoff-desk) | JavaScript、ASP.NET Core、SQLite、HTTP ETag、Playwright、iCalendar、CP-SAT | 在同一分頁接續三方合併。另一位值班者寫入新版時，只沿用仍相符的衝突選項。另支援定位歷史引文、跨時區排班與 iCalendar 匯出。 私人網頁版可跨分頁編輯，同一 ETag 的並行寫入只接受一筆，並保留逐版歷史。 固定任一歷史版本作為對照，逐行核對兩側差異，並分享指向兩個原始版次的唯讀網址。 | [實作](https://github.com/peca12968/handoff-desk/blob/84a8059623f01990f8064cdbc2f21699075f7d1f/README.md) · [測試](https://github.com/peca12968/handoff-desk/blob/84a8059623f01990f8064cdbc2f21699075f7d1f/tests/history.spec.js) · [CI](https://github.com/peca12968/handoff-desk/actions/runs/47006749067) |
| [知識檢索與工單派送](https://github.com/peca12968/handbook-search) | SQLite FTS5、BM25、Faiss、TF-IDF、ONNX Runtime、Python | 在瀏覽器保留 BM25 排名與原引用，比對兩版 Markdown 的行號與 SHA-256，篩選並匯出已確認的引用，可在日後載入報告與新版手冊再次複核。同庫支援工單模型上線檢查。 | [實作](https://github.com/peca12968/handbook-search/blob/fd0a5780b0bf98ce91b82ea23f1073e4e4c46527/README.md) · [測試](https://github.com/peca12968/handbook-search/blob/fd0a5780b0bf98ce91b82ea23f1073e4e4c46527/web/citations.test.mjs) · [CI](https://github.com/peca12968/handbook-search/actions/runs/47008285710) |
| [服務觀測與執行可靠性](https://github.com/peca12968/slo-window) | React、TypeScript、.NET、OpenTelemetry、JFR、Go、PostgreSQL | 按路由拆解錯誤預算，以 BigInt 核對超額、餘額與整體差額。另可在相同 UTC 截止日比較 2 天與 7 天的消耗，保留缺日與零流量狀態。 可在瀏覽器匯入 CSV 並下載同一份含逐日觀測及路由差額的 JSON 報表。 可用每日總數核對路由明細，將未對到路由的流量納入服務預算，並匯出整期與超額區段的差額。 | [實作](https://github.com/peca12968/slo-window/blob/180b611a73593fb7c76880481c0be17b534d484a/README.md) · [測試](https://github.com/peca12968/slo-window/blob/180b611a73593fb7c76880481c0be17b534d484a/browser-tests/dashboard.spec.ts) · [CI](https://github.com/peca12968/slo-window/actions/runs/47004357173) |
| [工程發布與測試工具](https://github.com/peca12968/ci-impact-planner) | Git、Node.js、Python、JUnit XML、OpenAPI、Playwright、ICU、Go | 從 Git 變更選出下游測試，再按相依順序列出所需建置。只改網頁時，範例建置 4 個專案，並執行 2 個專案的測試。完工回報綁定計畫指紋與 Git 比較資訊，可攔下漏跑、失敗及過早啟動，並用兩個實際提交驗證同測試範圍的舊回報會被拒絕。 網頁版可用自訂相依與變更路徑計算計畫，並用相同的指紋核對回報。發布查核可用線上部署清單和 GitHub Actions，比對候選提交、歷史分岔與最新一輪 CI，並要求同一次嘗試的指定作業逐項通過。 可從建置及測試階段追查選中原因和相依路徑。 | [實作](https://github.com/peca12968/ci-impact-planner/blob/603e96637db0bd2fc2c9f5400fa8846764ce09f2/README.md) · [測試](https://github.com/peca12968/ci-impact-planner/blob/603e96637db0bd2fc2c9f5400fa8846764ce09f2/test/browser-plan.test.js) · [CI](https://github.com/peca12968/ci-impact-planner/actions/runs/47001446987) |
| [離線文件轉 HTML](https://github.com/peca12968/document-to-html) | Python、PDFium、Pillow、OpenCV、HTML、Playwright | 桌面與命令列可指定來源頁碼，輸出可搜尋的圖片版或結構化 HTML。保留來源頁碼與 OCR 提醒，並在真實瀏覽器驗證只列印選取頁面。網頁可把搜尋命中頁與手動勾選合併成一份離線 HTML。 | [實作](https://github.com/peca12968/document-to-html/blob/fa7ee675d1d46b4f938d98b3721749b1ff54ee42/README.md) · [測試](https://github.com/peca12968/document-to-html/blob/fa7ee675d1d46b4f938d98b3721749b1ff54ee42/tests/test_page_selection.py) · [CI](https://github.com/peca12968/document-to-html/actions/runs/47005539315) |
| [聲譯 VoiceTranslator](https://github.com/peca12968/VoiceTranslator) | C#、.NET WebAssembly、Unicode、Web Speech API | 在瀏覽器執行六語詞庫、句型變數和禮貌模式。核對 36 組語言方向、全形字元及依語氣套用本機譯文修正。 | [實作](https://github.com/peca12968/VoiceTranslator/blob/2fd810c13cc9a8aaa37d3122b04b619b338fe954/web-demo/README.md) · [測試](https://github.com/peca12968/VoiceTranslator/blob/2fd810c13cc9a8aaa37d3122b04b619b338fe954/web-demo/check.mjs) · [CI](https://github.com/peca12968/VoiceTranslator/actions/runs/46961852212) |

## 履歷連結稽核

可在瀏覽器執行相同驗證器，用站內擷取的資料或 GitHub 即時查證，並匯出 JSON。[開啟私人履歷證據查證](https://peca-app-demos.peca12968.chatgpt.site/evidence-audit/) · [操作與重跑](examples/evidence-audit/README.md)

在本機登入 GitHub CLI 後執行 `python verify.py`。想把各項結果交給別的工具處理，可執行 `python verify.py --json`。報告列出每個專案的 CI 執行編號、CI 實際測試的提交、兩個檔案的提交及存在狀態，以及發現的問題。

稽核先確認 CI 已成功完成，並核對受測提交是否就是履歷所連的版本。如果 GitHub 截斷整棵目錄樹，程式只沿著需要核對的兩條路徑向下查找。已完成稽核但有落差時結束碼為 1。文件格式有誤或 API 無法確認時為 2。當 CI 或提交不符合時，報告以 `null` 表示尚未查核的檔案。

## 面試展示路線

**地圖與離線讀取**　在 Return Radius 執行換日線範例，說明兩個鄰近站點為何分別落在第 65535 欄與第 0 欄，以及四張圖磚的預算如何決定縮放層級。接著執行 Tile Satchel 的換版測試，展示區段讀取途中回傳新版內容時，既有離線地圖仍可使用。

**模型部署**　用 Ticket Triage 匯出已訓練模型，比對 41 筆工單在 Python 與 ONNX Runtime 的各類分數和派送決策。再用 Batch Parity 重現分類標籤相同、分數卻從 4.0 降至 0.8 的案例，說明部署測試為什麼需要逐類核對分數。

**AI 檢索工程**　先用 Vector Sieve 比較不同版本的 recall@5，再用 Handbook Search 檢查實際回傳的兩段原文。前者衡量近似索引能否找回精確近鄰；後者能回答另一個面試問題：找到的段落是否真是適用版本的答案？

**可靠性與延遲**　用 Access Log Rollup 從兩組輪替日誌產生延遲直方圖，再用 Bucket Verdict 判定 80% 的請求能否在 120 毫秒內完成。檢查兩組原始資料，一組達標、一組失敗，卻產生完全相同的彙總。這個例子可用來解釋何時需要把分桶邊界設在服務承諾的時間點。

**實驗與發布品質**　先用 Exposure Audit 說明如何從整體對半的資料找出平台分流異常。再用 Rollout Lab 示範另一種故障：即使人數符合計畫，個別帳號仍可能收到錯誤版本。兩份合成案例可分別展示統計檢定與確定性重算。

**後端與平台工程**　從 Stockroom 的限量商品下單開始，解釋資料庫交易如何維持可用庫存。接著打開 Relay Job Queue 的並行測試，分別展示「送件重試建立幾筆工作」與「同一筆工作可嘗試幾次」。前者由請求鍵去重，後者由有期限的租約管理。這兩個作品使用各自的資料庫，可獨立操作。

**全端與資料工具**　用 Access Log Rollup 對同一批輪替日誌產生兩份報表，依序在 SLO Window 匯入。第一份逐行計數，畫面顯示 7 個請求與 57.143% 可用率。第二份按請求 ID 去重，顯示 5 個請求與 60.000%。展開逐日數值可看到 5 月 3 日仍缺資料。兩份報表都由固定版本的 CLI 產生並由瀏覽器測試核對。

**資料一致性與開發工具**　執行 Payout Ledger 的兩次對帳，在第二次加入 `--explain`。沿著入帳 ID 檢查哪三筆新增、哪一筆從來源消失，再核對它們如何合計為 7 美元的變動。CI Impact Planner 則可用一份相依圖展示如何避免漏測下游套件，適合討論測試策略與建置流程。

**跨服務互通**　在 Overlap Hours 查詢台北與紐約的 45 分鐘交班，再用 Slot Calendar 選取台北 21:30 的候選。打開匯出的行事曆，核對紐約 08:30 與三位出席者，再執行整合測試，觀察兩個看似相同的紐約 01:00 如何因夏令時間回撥而對應不同時刻。

**搜尋與品質評估**　在 Handbook Search 用同一份索引查「背景執行者當機由誰接手」，分別執行預設查詢與詞彙表查詢。打開第一筆結果的原文行號核對答案，再執行評估，比較每題找回多少相關段落，以及第一個相關段落排第幾。

各專案附繁中執行說明、合成資料或可重現的測試情境。這些作品使用 AI 輔助開發。上列數字來自示範與自動化測試。
