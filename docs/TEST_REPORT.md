# BiliCDN_TW v2.4.9 完整驗證報告

## 驗收結論

**14 站都沒有紀錄時，一次排名的耗時中位數由 6.49 降至 3.61 微秒。** 此為同一台電腦的離線量測。已有近期資料的排名及整份播放清單都未測得超過本輪波動的時間差。無法據此推算起播、拖曳或下載速度。

兩項必要改動完成，四項候選採用三項。僅在主機紀錄為 `null` 時省略空統計。拖曳配對共用未滿 100 毫秒的期限，原生尋位後的 100 毫秒補發仍獨立計時。傳輸歸因保留原來的四次主機解析，原因見[候選取捨](#候選取捨)。

[前版完整紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v248-完整正文保存2026-12-31)保留 v2.4.8 的實站結果。當時沒有合格試切備站。兩版的實站樣本各自判定。

[更新後實站驗收](#v249-iab-r1)通過兩段順播與四次拖曳。兩次緩衝外都補發一次，兩次緩衝內都已先派送。2× 實測為自動選擇的 720p。沒有合格備站，實際試切及沿用未獲驗證。

## 成品統計

以 [v2.4.8 發行檔](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/Release/v2.4.8/BiliCDN_TW.user.js)與本版建置結果計算 UTF-8 大小和實體行數。計入標頭、包裝、註解與空行，檔尾換行不另加一行。兩版沿用相同建置、格式與未壓縮設定。

| 範圍 | v2.4.8 | v2.4.9 | 淨變化 |
| --- | ---: | ---: | ---: |
| 127 份產品 TypeScript，含宣告檔 | 25,283 行 | 25,293 行 | +10 行 |
| 產品 TypeScript 位元組 | 893,365 | 893,655 | +290 |
| 成品腳本 | 15,417 行 | 15,424 行 | +7 行 |
| 成品腳本位元組 | 710,100 | 710,271 | +171 |

下表列出八個改動模組。成品按建置器的模組註解分段，包含該段空白行。原先只含型別的播放契約，首次因共用期限而出現在成品。

| 模組 | 來源行數 | 來源位元組差 | 成品行數 | 成品位元組差 |
| --- | ---: | ---: | ---: | ---: |
| `player-controls.ts` | 1,375 → 1,376 | +43 | 782 → 782 | +18 |
| `recovery-contracts.ts` | 131 → 134 | +141 | 0 → 3 | +91 |
| `recovery-controller.ts` | 1,155 → 1,156 | +43 | 712 → 712 | +18 |
| `route-coordinator.ts` | 4,745 → 4,745 | −84 | 2,744 → 2,746 | −96 |
| `transport-result.ts` | 254 → 249 | −180 | 118 → 118 | −141 |
| `evidence.ts` | 161 → 173 | +437 | 93 → 95 | +338 |
| `routing.ts` | 198 → 196 | −96 | 99 → 99 | −43 |
| `url-policy.ts` | 112 → 112 | −14 | 75 → 75 | −14 |

## 自動驗證

2026-12-31 以 [`3c949d7`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/3c949d709b5435b0f53092cf90d3894b6af900d1) 為基準。使用工作區 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）執行 npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`），僅在本次程序前置該 Node 目錄。版本檔同步至 2.4.9，未改依賴、儲存結構、使用者設定或權限。

- **修改前。** 原版 `npm test` 在 Windows 沙箱退出 1。17 套 2,762 案通過，工具套件有兩個連結建立案例遭拒，三個 Git Shell 案例無法正常啟動。沙箱外以同一 Node 執行 `npm test -- tooling`，337 案全過，退出 0。
- **先驗證契約。** 新增案例先在對應的原實作通過，再逐項修改和回歸。一次指定多個套件的命令退出 2，改成每次一個。計速測試初稿在同一時間戳取最後一筆，兩案讀到健康樣本。改用分開的時刻確認三種來源，各自核對保存或略過，五個案例在改動前後均通過。
- **正式測試。** `npm test` 退出 0，18 套共 **3,120 案**，含新增 21 案及 [181 條業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)的具名案例核對，無失敗、跳過、取消或待辦。分項重跑不累加。
- **成品。** `npm run build` 和 `npm run test:artifact -- dist/BiliCDN_TW.user.js --sha256` 加下列雜湊均退出 0，165 個成品案例通過。SHA-256 為 `cc96dd8d590c27872b805ea81865fbeea9ad98493e0187de34ddb538320c8876`。

封裝前的 `npm run verify` 與 `git diff --check` 均退出 0。完整驗證包括型別、架構、測試、格式、文件、公開封存、重複建置的一致性、語法、v2 來源、暫存封裝及成品測試。以上案例數不因重跑而增加。

### 受控案例

重播 62 個舊研究情境，每個檢查值連續核對三次。涵蓋清單 5、選路 15、播放 12、傳輸 5、控制中心 7、整合流程 8、其他邊界 9、完整腳本啟動 1。完整腳本驗證只在記憶體調整測試的預期版本。清單、排名、啟動、派送、取消、結算、恢復及清理均核對相應輸出。這些離線情境與正式測試分開計算。

舊研究另有一項排名驗證，直接傳入產品不會建立的非空 `hostLocked` 集合。原驗證在舊版通過，在新版少了人為加入的 `host-lock`，原斷言失敗。保留研究原件，於獨立驗證中改指定候選以外的合法固定站，兩版均得到原來的五項限制順序。沒有把刪除的內部輸入視為仍相容。

- **主機證據。** 384 組影音、計時基礎、五分鐘與一天時效、重複樣本、隔離及重驗狀態相符。無紀錄時以同一公式計算唯讀預設值，每次提供獨立副本。已有紀錄但無樣本時仍判斷隔離及重驗。480 組排名保持順序及限制，含 52 組固定站被拒。30 組起播情境及預檢失效案例相符。
- **拖曳配對。** 正式新增 12 案，分 1×、2×，指標放開與原生尋位各自先到，測試 99、100、101 毫秒。其餘條件合格時只有 99 毫秒可提案。另重播 44 組間隔，核對資格、回呼清理及合成補發時間。指標配對兩處共用 `SEEK_ROUTE_PAIRING_MS`，保留各自讀取時鐘與身分重查的位置。已派送新影音或已完成尋位時，不補發才是正確結果。

### 候選取捨

| 項目 | 決定與收益 | 代價與保留的行為 |
| --- | --- | --- |
| 移除排名空集合 | 採用。移除兩個產品建構處、六個測試輸入與逐站查詢 | 僅移除排名輸入，固定站、403 串流限制及精確原生備站仍分別判斷。歷史選路及期限評估工具繼續提供舊版需要的集合 |
| 共用成功樣本計速 | 採用。實傳與健康探測的門檻及 Mbps 公式由兩處集中到一處 | 健康探測傳遞小型數值物件。實傳維持原來的短路讀取順序。起播可整筆略過，健康成功可只保存可達性，失敗歸因、首位元組與寫入重驗維持獨立 |
| 去除重複 URL 建構 | 採用。1,078 組來源與目標，294 組可改寫，建構從 1,190 次降至 896 次，輸出摘要一致 | 僅修改本次解析產生的私有 URL。核對 HTTPS、埠、編碼路徑、重複參數及主備順序。呼叫端拒絕非內建目標。若解析器改成共用物件，須重驗所有權 |
| 單次請求主機解析由四次降至兩次 | 保留四次。一般情境一致，兩種簡化在同步重入時都可能改變派送 | 在讀取主機時觸發政策失效，提前取值的方式可能送出原本會被拒絕的請求。另一方式省略的讀取也可能承載回呼。此為受控反例，未證實實站發生率或越權 |

計速在 65,535 位元組、耗時為零或明確不允許時不給速度信用。65,536 位元組於 100 毫秒完成，允許計速或未指定時均為 5.24288 Mbps。早於正式排名的預檢不延長速度時效。

`npm run evaluate:routing` 與加上 `-- --deadlines` 的期限模型在排名變更前後均退出 0，兩份合成報表各自逐位元組相同。前者基準 `048b0f9`，輸入 SHA-256 為 `41783c5c6cd5c0f38e4b259325fd2b36027b255741f6cb69cc024fea18e68a05`。後者基準 `304c631`，輸入 SHA-256 為 `e6523280ae5214137a99434f65fbea37a8c3c76dc972c70a0a205237e33dc5a2`。沒有重開提前重試效益研究。

## 效能量測

基準與入選的五項改動均以相同測試輸入打包。先比對完整輸出，另行計數，耗時計量不含計數器。首次匯入時多做一次空統計，後續 14 站均無紀錄時仍查詢 14 次，空統計 14 → 0。14 站各有兩筆近期紀錄時，實際統計維持 14 次。8 影 3 音清單的空統計 198 → 0，仍呼叫改寫 165 次，額外 URL 副本 165 → 0。

每個情境先比較兩份原版估計波動，再交替執行原版與新版。各預熱 4 對、計量 30 對，每種順序 15 對。表列時間為單次操作的批次平均值再取中位數。節省量取每對差額的中位數，百分比取每對相對差的中位數，與直接相減略有不同。

| 情境 | 每批次數 | 原版 μs | 新版 μs | 節省 μs | 同版絕對差 p95 μs | 新版較快 | 判定 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 14 站無紀錄 | 3,806 | 6.492 | 3.609 | 2.871 | 0.619 | 30／30 | 局部耗時減少 44.58% |
| 14 站有近期紀錄 | 1,173 | 12.347 | 12.165 | 0.239 | 2.245 | 21／30 | 波動內 |
| 8 影 3 音清單 | 13 | 1,852.838 | 1,753.965 | 76.950 | 340.245 | 26／30 | 波動內 |

判定耗時改善或退步須同時超過本輪同版波動，達排名 1 微秒或清單 50 微秒的最低差額，至少 24 對同向，兩種順序的中位差同向且批次中位耗時至少 1 毫秒。未採用重複主機解析改動，未執行其正式計時。以上是離線工程判準，不能推算使用者等待時間、CPU 或網路流量下降幅度。

## 安全差異

Codex Security 針對開發基準至本版的 8 份產品檔、9 份測試與對照檔、3 份版本檔做唯讀審查。固定差異 28,713 位元組，SHA-256 為 `5a1dc46d6373647539e886062cd3b556bf2b7000bb4c74ccd5c20bff48eb0c7a`。已確認與工作樹對應檔案一致，未涵蓋文件、封存、發行快照與瀏覽器。

精確 Native 授權、內建站與 403 限制、空紀錄隔離、成功計速及拖曳計時五項均有程式與測試依據。未發現需修訂的差異。審查建議合併，因涉及共用網路派送路徑而保留人工審查建議。審查當時未計入後續完整驗證或實站結果。風險報告格式驗證退出 0。先前取消的全庫掃描維持停止。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.8 五份原件與[原標籤](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.8)、四列校驗及保護清單一致。原件共 846,547 位元組，[公開封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.8-2026-12-31.tar.gz)為 200,482 位元組，SHA-256 為 `fbbe2dc4a40fe7eb2b273d994ea28c4109614d145ffed09b2d43632b40c2a421`。31 包獨立解壓後，677 份原件、31 份索引與 110 份校驗表的 482 列通過核對。先驗證搬移後的清單才移除舊散件，正式樹 `npm run archive:check -- --restore-root` 指定還原根後退出 0。未處置私有資料。

<a name="v249-release"></a>

### v2.4.9 公開交付核對

2026-12-31 11:39:24（臺北時間）發布 [v2.4.9 正式版](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.9)。發布時的遠端 `main` 與 `v2.4.9` 標籤同指 [`6335de8`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/6335de88ae7bbaa5e098e24bd9234132c2ed7a72)。GitHub 將本版列為 latest，草稿與預發行均為否。唯一附件為 `BiliCDN_TW.user.js`。

- `npm run package` 退出 0。[五份原件](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.9/Release/v2.4.9)、四列校驗、建置清單的 134 個輸入、兩份文件快照、兩個更新網址與保護登記均已核對。
- 登記後的完整 `npm run verify`、`git diff --check` 與 `git diff --cached --check` 均退出 0。再以還原根驗證封存，原有 677 份檔案相符，納入新原件後共 111 份校驗表、486 列，無異常。
- [公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)未帶登入憑證下載，HTTP 200，標頭版本 `2.4.9`。公開檔與正式腳本逐位元組一致。附件、受測成品與下載檔均為 710,271 位元組，SHA-256 均為 `cc96dd8d590c27872b805ea81865fbeea9ad98493e0187de34ddb538320c8876`。

## 來源隔離與實際安裝

<a name="v249-iab-r1"></a>

### v2.4.9 更新後實站驗收

**首次更新查證（2026-12-31 11:42 至 11:44，臺北時間）。** 公開下載已是 v2.4.9。Codex 內建瀏覽器經公開更新入口到達 Tampermonkey 的安裝中繼頁。該頁沒有更新控制項，工具也沒有列出可操作的管理器確認頁或對話框。

- **I-UPD 無法完成確認。I-ID 版本核對 FAIL。** 在基準片 `BV1tFZZBQE57` 第 1 集新文件，透過 CDP 的 `Debugger.scriptParsed` 與 `Debugger.getScriptSource` 取得當頁完整使用者腳本。去除頭尾 632、221 個 UTF-16 碼元的包裝後，標頭為 `2.4.8`，15,417 行、710,100 個 UTF-8 位元組。SHA-256 為 `b3a501b2f73b82df296a69bb26196d9b0216612a9f16a824bf5a669b541f6b9f`，與[舊版正式檔](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/Release/v2.4.8/BiliCDN_TW.user.js)相符。僅能判定當時文件載入舊版，未讀取管理器保存副本。
- **首次查證時，六段新版播放測試均未執行。** 未採用舊版播放結果，不判定新版有播放缺陷。導覽後已對真正影片元素靜音並讀回。靜音確認前的區間不計。結束時已確認靜音與暫停，移除監聽及觀察器、停止偵錯並關閉自有樣片頁。未另做瀏覽器來源隔離測試。

**更新後結論（2026-12-31）。** 兩段順播與四次拖曳均通過。緩衝外在 1×、2× 各補發一次，緩衝內兩次都已先派送影片，均未補發。兩次緩衝外都進入比速判斷，合格備站數皆為 0，實際試切及成功後沿用的證據不足。Auto 畫質在 1× 緩衝外拖曳後由 4K 降至 720p，2× 結果只涵蓋 720p。

#### 實際載入與觀察範圍

使用者於臺北時間 11:47 確認更新。沿用同一輪及既定截止，直接查證新文件。接續時工具曾指向先前已關閉的分頁，無法讀回該次靜音，已關閉該頁。當時尚未開始六段觀察。重新綁定自有分頁後，在文件計時約 1.36 秒讀回真正影片元素已靜音，測試前後再次核對。靜音確認前的區間不計入結果，也不宣稱全程無聲。

- **I-ID 通過。** 在 Codex 內建瀏覽器的同一份 `BV1tFZZBQE57` 第 1 集文件，取回 271 筆腳本解析事件，未截斷。唯一符合本產品的 Tampermonkey 腳本長 704,590 個 UTF-16 碼元。辨別頭尾 631、221 個碼元的包裝後，本體 15,424 行、710,271 個 UTF-8 位元組。六段驗收前後的版本均為 `2.4.9`，兩次 SHA-256 均與[正式發行檔](#v249-release)一致。
- **接線通過。** 前後核對 Fetch、XHR 的 `open`、`setRequestHeader`、`send`、`abort` 及指標、尋位、變速監聽器，均指向同一腳本。這只涵蓋所查的接線，沒有驗證管理器保存副本、唯一實例或所有請求分支。
- **一輪六段。** 11:51:42 至 11:56:36 間依序完成，固定觀察合計 160 秒。每段只取一次，準備及段間操作另計。用同一文件的單調時鐘記錄，速率、媒體身分及靜音均維持。CDP 的 Media 指令不可用，改由同一播放器的媒體資訊、影片尺寸與 Auto 選項核對格式。未強制畫質。

#### 順播

每段約每 250 毫秒觀察一次。兩段皆無非預期暫停、尋位、倒退、媒體錯誤或連續兩秒無進度。末筆取達到 60 秒後的第一個樣本。

| 案例 | 倍速 | 實際解析度 | 樣本 | 經過 ms | 最長間隔 ms | 前進秒數 | 總畫格增量 | 掉幀 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-1P | 1× | 3840 × 2160 | 241 | 60021.5 | 274.1 | 59.514 | 3,855 | 0 |
| I-2P | 2× | 1280 × 720 | 241 | 60026.2 | 269.6 | 119.971 | 3,597 | 2 |

1× 使用 AV1，播放器回報 59.935 fps。2× 使用 HEVC，回報 29.969 fps。音訊均為 AAC。2× 的 2 幀掉幀都落在最初 269.6 毫秒內，其後未增加。相鄰樣本的影片時間前進 0.458 至 0.537 秒，未觀察到異常跳位。本輪沒有 2× 4K 樣本，也沒有做跨版本或同畫質比較。

#### 四次拖曳與恢復

每次使用真實指標拖曳，以可信放開事件當下的緩衝範圍和可信原生 `seeking` 落點分類。四次都是放開先到，配對間隔皆未滿 100 毫秒。下表從放開起算，單位為毫秒，緩衝及落點使用影片秒數。「持續前進」取可信 `seeked` 之後，播放位置和總畫格連續兩次增加的確認時刻。此值受約 100 毫秒的取樣間隔影響。

| 案例 | 放開時緩衝（秒） | 落點（秒） | 配對間隔 | 首筆影片派送 | 尋位完成 | 持續前進 | 補發次數 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-1IN | 1520.524–1600.610 | 1560.134 | 5.4 | 9.1 | 468.7 | 715.7 | 0 |
| I-1OUT | 1570.578–1665.679 | 1985.374 | 5.1 | 112.5 | 1629.3 | 1915.1 | 1 |
| I-2IN | 2106.618–2196.697 | 2167.620 | 8.5 | 12.6 | 18.5 | 212.1 | 0 |
| I-2OUT | 2186.687–2276.783 | 2592.860 | 3.3 | 162.8 | 511.8 | 813.1 | 1 |

四次均完整觀察 10 秒，依表列順序取得 102、102、102、101 個樣本，最長取樣間隔 140 毫秒。沒有額外可信尋位或媒體錯誤。1× 緩衝外在放開後約 7.81 秒首次採到 720p，此前已恢復播放。

#### 100 毫秒補發與試切

補發從腳本收到最新可信原生尋位開始計時。下表各欄仍列放開後的毫秒數，方便核對先後。「合成派送」為腳本發送補發事件的位置，「合成接收」為同一影片實際收到非可信尋位事件的時間。影片派送、原生傳輸接受與網路成功分開記錄。

| 案例 | 原生尋位入口 | 計時回呼 | 合成派送 | 合成接收 | 影片派送獲接受 | 首筆音訊派送 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-1IN | 5.2 | 106.6 | 無 | 無 | 9.3 | 914.5 |
| I-1OUT | 4.9 | 105.9 | 106.0 | 106.1 | 112.7 | 114.2 |
| I-2IN | 8.1 | 未觀察到 | 無 | 無 | 12.8 | 315.4 |
| I-2OUT | 3.2 | 154.4 | 154.5 | 154.5 | 162.8 | 164.4 |

- **緩衝內兩案通過。** 從原生尋位入口算，1×、2× 分別經 3.9、4.5 毫秒已派送影片。1× 計時回呼到達時，雖然仍在尋位，已有新影片請求。2× 在放開後 18.5 毫秒已完成尋位。兩次均正確略過補發。
- **緩衝外兩案通過。** 從原生尋位入口到合成派送分別為 101.1、151.3 毫秒。當時都仍在尋位且沒有新的影音派送，腳本各補發一次。2× 計時回呼較晚。100 毫秒是最早符合條件的時間，實測沒有保證準時執行。
- **等待分布。** 補發至首筆影片派送相隔 6.5、8.3 毫秒。首筆影片派送至尋位完成另經 1,516.8、349.0 毫秒。兩次較長的等待都在派送後，無法據此區分網路、解碼和播放器排程各自的耗時，也不能推算省下的時間。
- **提案與首筆合格影片通過。** 緩衝外於放開後 5.4、3.7 毫秒提案，5.6、3.8 毫秒獲選路端受理。兩次都能建立比較，符合優勢及資格條件的候選皆為零。首筆合格影片的派送序號分別是 122、245，原生傳輸均已接受，主機及決策與先前相同。
- **試切及沿用證據不足。** 沒有合格試切、試切成功結算或改選後的沿用樣本。沒有為此追加拖曳。

#### 傳輸與量測限制

每段從獨立的 Network 游標連續讀取，無截斷或超量。篩選帶 Range 或符合媒體副檔名的 GET、HEAD 請求。下表的「候選」按上述條件計數，包含可能有其他用途的請求。HTTP 206、完成與失敗為不同事件，一筆請求可能先收到回應再失敗。各欄不可相加推算供片成功率。

| 案例 | Fetch 影／音／XHR 筆數 | 原生接受 | 候選 | Range | HTTP 206 | 完成 | 失敗 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-1P | 未取得 | 未取得 | 27 | 27 | 26 | 24 | 3 |
| I-1IN | 8／8／0 | 16 | 16 | 16 | 16 | 16 | 0 |
| I-1OUT | 10／9／4 | 23 | 27 | 23 | 23 | 22 | 4 |
| I-2P | 27／27／0 | 54 | 55 | 54 | 54 | 54 | 1 |
| I-2IN | 12／12／0 | 24 | 24 | 24 | 24 | 24 | 0 |
| I-2OUT | 19／19／0 | 38 | 38 | 38 | 38 | 38 | 0 |

I-1P 的條件記錄點未取得腳本派送，保留獨立的媒體及 Network 觀察。改用同一文件的 `defaultView` 接收記錄，在自然分段確認訊號後才繼續。其餘五段各自的派送與原生接受種類、數量及順序相符。沒有重跑 I-1P。

共 8 筆失敗事件，另有 1 筆在該段內未見終態。事後整段回讀已截斷，只從保留資料另核對到 I-2OUT 首筆 Range Fetch 在放開後約 162.9 毫秒發出，HTTP 206 且完成。其餘失敗未能逐筆確認用途或原因，不能直接歸因為 CDN 故障。

**清理通過。** 已移除自有條件記錄點、觀察器、計時與事件監聽，停用本輪偵錯和網路觀察。讀回 1×、原位置 1390.118238 秒、靜音、暫停、無尋位及媒體錯誤。11:57:34 關閉自有樣片頁，確認沒有遺留測試分頁。

<a name="v248-release"></a>

[v2.4.8 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v248-release)

<a name="v248-iab-r1"></a>

[v2.4.8 更新後實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v248-iab-r1)

<a name="v247-release"></a>

[v2.4.7 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-release)

<a name="v247-install-check"></a>

[v2.4.7 更新前置查證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-install-check)

<a name="v247-iab-r1"></a>

[v2.4.7 更新後實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)

<a name="v246-公開交付核對2026-12-25"></a>

[v2.4.6 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-公開交付核對2026-12-25)

<a name="v246-iab-r1"></a>

[v2.4.6 安裝後實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)

<a name="v245-公開交付核對2026-12-25"></a>

[v2.4.5 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v245-公開交付核對2026-12-25)

<a name="v245-iab-r1"></a>

[v2.4.5 安裝後 SeekKick 實站驗證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v245-iab-r1)

<a name="v244-iab-r1"></a>

[v2.4.4 安裝與實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v244-iab-r1)

<a name="v244-更新查證2026-12-25"></a>

[v2.4.4 更新查證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v244-更新查證2026-12-25)

<a name="v244-公開交付核對2026-12-25"></a>

[v2.4.4 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v244-公開交付核對2026-12-25)

<a name="估時模型獨立對照"></a>

[v2.4.3 估時模型紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)

<a name="v243-iab-r1"></a>

[v2.4.3 安裝與實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)

<a name="v243-公開交付核對2026-12-25"></a>

[v2.4.3 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-公開交付核對2026-12-25)

<a name="v242-iab-r1"></a>

[v2.4.2 安裝與實站驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)

<a name="v242-公開交付核對2026-12-25"></a>

[v2.4.2 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-公開交付核對2026-12-25)

<a name="v241-iab-r2"></a>

[v2.4.1 更新後實機驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-iab-r2)

<a name="v241-install-check"></a>

[v2.4.1 發布後首次安裝查證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-install-check)

<a name="v241-公開交付核對2026-12-25"></a>

[v2.4.1 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-公開交付核對2026-12-25)

<a name="v241-investigation"></a>

[v2.4.1 修復依據與跳位限制原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)

<a name="v240-iab-r1"></a>

[v2.4.0 更新後實機驗收原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)

<a name="v240-公開交付核對2026-12-25"></a>

[v2.4.0 公開交付核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-公開交付核對2026-12-25)

<a name="v232-installed-auto"></a>

[v2.3.2 公開交付與安裝查證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v232-installed-auto)

<a name="v231-auto-2x"></a>

[前版片頭 2× 調查原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v231-auto-2x)。

<a name="v230-已更新補驗"></a>

[v2.3.0 已更新補驗](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v230-已更新補驗)。

<a name="v2228-更新後安裝抽驗"></a>

[v2.2.28 更新後安裝抽驗](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-更新後安裝抽驗)。

<a name="v2227-更新後安裝抽驗"></a>

[v2.2.27 更新後安裝抽驗](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2227-更新後安裝抽驗)。

<a name="v2226-r1-安裝驗收與供片調查"></a>

[v2.2.26 R1 安裝驗收與供片調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-r1-安裝驗收與供片調查)。

<a name="v2226-r1-自然逾時改派"></a>

[v2.2.26 自然逾時改派](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-r1-自然逾時改派)。

<a name="v2225-r1-安裝驗收與供片調查"></a>

[v2.2.25 R1 安裝驗收與供片調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-r1-安裝驗收與供片調查)。

<a name="v2224-r1-安裝驗收與供片調查"></a>

[v2.2.24 R1 安裝驗收與供片調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-r1-安裝驗收與供片調查)。

<a name="v2223-r1-安裝驗收-2026-11-19"></a>

[v2.2.23 R1 安裝結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-r1-安裝驗收-2026-11-19)。

<a name="v2222-r1-安裝驗收-2026-11-19"></a>

[v2.2.22 R1 安裝結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-r1-安裝驗收-2026-11-19)。

## 歷史驗證導覽

<a name="v2220-安裝身分與變更接線重新判定2026-11-13"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-安裝身分與變更接線重新判定2026-11-13)。

<a name="驗收門檻檢討2026-11-13"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#驗收門檻檢討2026-11-13)。

<a name="管理器探索禁令撤銷註記2026-11-13"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#管理器探索禁令撤銷註記2026-11-13)。

<a name="v2218-r1-安裝身分與設定頁2026-11-12"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-r1-安裝身分與設定頁2026-11-12)。

<a name="文件與測試清查整理2026-11-12"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#文件與測試清查整理2026-11-12)。

<a name="斷言審核與精簡2026-11-12"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#斷言審核與精簡2026-11-12)。

<a name="全量逐案語意審核與最終精簡2026-11-12"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#全量逐案語意審核與最終精簡2026-11-12)。

<a name="v2217-r1-採樣與抑制專項2026-11-11"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

<a name="v2217-r2-低緩衝與額度受控補驗2026-11-11"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r2-低緩衝與額度受控補驗2026-11-11)。

<a name="v2216-r1-載入身分與選路提交接線2026-11-09"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-r1-載入身分與選路提交接線2026-11-09)。

<a name="v2215-r1-載入身分與模組初始化2026-11-09"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

<a name="v2219-r1-安裝身分與變更接線2026-11-12"></a>

[v2.2.19 原始發行與 R1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-完整正文保存2026-11-12)。

版本、議題、日期由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 維護；以下錨點只作相容導引。

<a name="v2214-載入身分驗證2026-11-08"></a>

[原版載入身分與 R1／R2 限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2214-載入身分驗證2026-11-08)。

<a name="v2212-r1-三頁與刷新專項2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-r1-三頁與刷新專項2026-11-08)。

<a name="v2211-r1-熔斷安裝驗收2026-11-06"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r1-熔斷安裝驗收2026-11-06)。

<a name="v2211-r2-受控熔斷與安裝接線2026-11-06"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r2-受控熔斷與安裝接線2026-11-06)。

<a name="v2210-r1-安裝版驗收2026-11-05"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r1-安裝版驗收2026-11-05)。

<a name="v2210-r2-補驗能力確認2026-11-05"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r2-補驗能力確認2026-11-05)。

<a name="v2210-r3-補驗2026-11-05"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r3-補驗2026-11-05)。

<a name="v2210-r4-正數-timeout-專項2026-11-05"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r4-正數-timeout-專項2026-11-05)。

<a name="v228-r2-專項完成2026-11-0304"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v228-r2-專項完成2026-11-0304)。

<a name="v224-r1-安裝驗收2026-11-01"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v224-r1-安裝驗收2026-11-01)。

<a name="v223-r1-安裝驗收2026-11-01"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v223-r1-安裝驗收2026-11-01)。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。

<a name="v225-r1-安裝驗收2026-11-01"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v225-r1-安裝驗收2026-11-01)。

<a name="三十五項閉環對照"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#三十五項閉環對照)。

<a name="v226-r1-安裝驗收2026-11-02"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v226-r1-安裝驗收2026-11-02)。

<a name="驗證階段與證據範圍"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#驗證階段與證據範圍)。

<a name="v2213-r1-選路黑名單與來源驗收2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r1-選路黑名單與來源驗收2026-11-08)。

<a name="v2213-r2-本版變更接線補驗2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r2-本版變更接線補驗2026-11-08)。

<a name="v2213-r3-更新確認與實機觀察2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r3-更新確認與實機觀察2026-11-08)。

<a name="v2213-r4-自主接線補驗2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r4-自主接線補驗2026-11-08)。

<a name="v2213-r5-受控真實-api-接線2026-11-08"></a>

[原版結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r5-受控真實-api-接線2026-11-08)。

<a name="公開交付核對2026-11-06"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#公開交付核對2026-11-06)。

<a name="研究項目完成對照"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#研究項目完成對照)。

<a name="v228-r1-正數-timeout-專項2026-11-03"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v228-r1-正數-timeout-專項2026-11-03)。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)。

<a name="公開交付"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#公開交付)。

<a name="修復結果與證據邊界"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#修復結果與證據邊界)。

<a name="發布與安裝限制"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#發布與安裝限制)。

<a name="2026-10-30up141-安裝版實測"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)。

<a name="2026-10-31更新後安裝核對"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31更新後安裝核對)。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31六十分鐘驗證計畫執行結果)。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31iab-可用但持續靜音前提受阻)。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31依使用者更正靜音方法續行與下載工具超時)。

<a name="2026-10-31補測與單分頁重測"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31補測與單分頁重測)。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31一次授權的單分頁缺口補測)。

<a name="v220-安裝驗收-r12026-11-01"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v220-安裝驗收-r12026-11-01)。

<a name="澄清後在原期限內續行"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#澄清後在原期限內續行)。

<a name="auto-2-倍補充與本次驗收結案"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#auto-2-倍補充與本次驗收結案)。

<a name="v221-r1-安裝驗收2026-11-01"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-r1-安裝驗收2026-11-01)。

<a name="全文閱讀覆蓋清單"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#全文閱讀覆蓋清單)。

<a name="發布後公開核對2026-11-01"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#發布後公開核對2026-11-01)。

<a name="固定合成模型對照"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#固定合成模型對照)。

<a name="發布後公開核對2026-11-03"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#發布後公開核對2026-11-03)。

<a name="v227-r1-基本安裝驗收2026-11-03"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v227-r1-基本安裝驗收2026-11-03)。

<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v227-xhr-timeout-起播分支調查2026-11-03)。

<a name="政策映射與契約保留"></a>

[原始紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#政策映射與契約保留)。
