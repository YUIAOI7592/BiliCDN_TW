# BiliCDN_TW v2.3.2 完整驗證報告

## 驗收結論

本版調整 Auto 影片普通請求。兩組快速回切均由 A → A → B → A 變為四次留在 A。11 組動態模型合計換站由 13 次降至 7 次，累計停滯兩版同為 20.7 秒。等待第二筆實傳證據會消耗部分緩衝，不能據此推論真實播放一定改善。前次指定樣片未重現使用者的卡頓，現場成因仍未確認。[前版完整報告及片頭調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v231-完整正文保存2026-12-13)

## 自動驗證

使用工作區 Node 24.24.0、npm CLI 11.21.3。基準 `73e5f23` 先通過完整 `npm run verify`，共 18 個正式套件、2,417 案、144 條業務契約與另計的 76 個成品案例。沙箱限制建立連結及 Shell 子程序，改在沙箱外以相同 Runtime 重驗。

修改來源前，兩組模型在 Native 開／關、XHR 終止／Fetch 消費計時交叉下，重疊請求合計八案得到 AABA，無重疊另八案得到 AABB。正常速度及倍率作對照。另以具名失敗案例固定冷卻、拒派、回切、緩衝與畫面契約。後續測試又重現同步訂閱者接手後，舊請求拒派仍留下錯誤請求主機的問題，已補正。另於安全審查補驗巢狀拒派，修正後 application 899 案通過。

| 驗證面向 | 具名契約涵蓋 |
| --- | --- |
| 固定緩衝 | 需求 10 Mbps、14 秒、短段 8 與 12 Mbps，以及本片碼率 1,092,509 bps、35 秒、短段 2.72 與 2.74 Mbps，對照 1× 與 2×。僅判斷選路順序。 |
| 容量與時鐘 | 兩筆獨立實傳、7.99 與 8 Mbps、足速與不足速收益、可比完成時間、無請求大小、緩衝平坦或過期、30 與 60 秒邊界。 |
| 緊急改選 | 三筆下降趨勢、5.99 與 6 秒、優先第三站、受限回切、額度重取。回切新證據在提交邊界供給，未假定一般六小時探索會在一分鐘內開放。 |
| 派送與安全 | 原生拒派、Promise 拒絕、重開、同步重入、失效所有權、政策變更、逾時暫避與故障逃離。沿用固定模式、提前重試限制、共同斷網與影音隔離契約。 |
| 控制中心 | 總覽與 CDN 頁共用觀察、冷卻及緊急狀態。背景測速與已確認供片分開顯示。 |

v2.3.2 的完整 `npm run verify` 通過 2,497 案、149 條業務契約及另計的 76 個成品案例。逐套件比對成功案例名稱，原有案例與契約 ID 全部保留，新增 80 案與五條業務契約。無失敗、取消、略過或待辦。型別、架構、格式、文件、公開封存、決定性建置、語法、v2 來源隔離、校驗及暫存封裝均通過。`git diff --check` 通過。

## 離線受控對照

兩版使用相同輸入、隔離儲存、假時鐘與各自的 RouteCoordinator。Auto、Native 關閉、2×、XHR 終止計時、首位元組 20 ms。每秒採樣，經過時間消耗可播緩衝，按序完成的資料補回緩衝。一般模型 15 段，每段 2,000,000 bytes，門檻波動使用 340,000 bytes，重疊模型四次派送。沒有網站自動畫質、解碼、重載或競爭探測。表中依序列出 v2.3.1 → v2.3.2，速度為模型有效供片 Mbps，時間為秒。

| 情境 | 換站次數 | 有效供片 | 最低緩衝 | 累計停滯 |
| --- | ---: | ---: | ---: | ---: |
| 足速 | 0 → 0 | 20 → 20 | 13.2 → 13.2 | 0 → 0 |
| 2.72／2.74 波動 | 1 → 0 | 14.05 → 2.73 | 34 → 34 | 0 → 0 |
| 交替掉速 | 1 → 0 | 7.83 → 7.83 | 10.67 → 11.33 | 0 → 0 |
| 5 → 8，已有壓力 | 1 → 1 | 8 → 8 | 7 → 7 | 0 → 0 |
| 5 → 5.5，改善不足 | 0 → 0 | 5 → 5 | 0 → 0 | 11 → 11 |
| 5 → 20 | 1 → 1 | 16.67 → 14.29 | 10.8 → 9.6 | 0 → 0 |
| 3 → 20 | 1 → 1 | 14.52 → 11.39 | 8.67 → 5.33 | 0 → 0 |
| 冷卻中低緩衝 | 2 → 2 | 12 → 10.50 | 4 → 2 | 0 → 0 |
| HTTP 503，僅餘慢站 | 2 → 2 | 5.25 → 5.25 | 0 → 0 | 9.7 → 9.7 |
| 需求 10，重疊 | 2 → 0 | 23.38 → 23.38 | 13 → 13 | 0 → 0 |
| 本片需求，重疊 | 2 → 0 | 6.94 → 6.94 | 32.5 → 32.5 | 0 → 0 |

5 → 8 兩版均立即改善。5 → 20 從 3.2 秒延至 6.4 秒，3 → 20 從 5.33 秒延至 10.67 秒。緊急案例在 0 秒改選 B，至 C 的時間從 4 秒延至 8 秒。HTTP 503 兩版同在 0.9 秒逃離，各一次熔斷。其餘情境均無熔斷。整體停滯沒有增加，低緩衝餘量縮減是本輪確認的取捨。

另用真實 MeasurementController 和 RouteCoordinator 獨立比較 6 組受控量測。先給 20、20、5、5 Mbps，25 個監測節拍，模擬完整 206 及 5 Mbps。兩版在 10／20 Mbps 需求下，11.99 秒緩衝均無額外下載，14 秒一輪兩站共 786,432／1,572,864 bytes，35 秒一輪三站共 1,179,648／2,359,296 bytes。最高並行一筆，第二控制器受共同冷卻限制，測速未改親和或新增熔斷。

兩組暫存模型逐版重跑並逐項比對結果，保留模型與輸入 SHA-256 供識別。正式順序契約見 [v232-auto](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v232-auto.ts) 及 [v232-capacity](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v232-capacity.ts)。

| 模型 | 程式 SHA-256 | 輸入 SHA-256 |
| --- | --- | --- |
| 動態緩衝 | `47d973b202706b0189d28ccb68b777e04f786836fca3ad83d36910dac051f41c` | `4a1589683c2d756be0b6c6ff6ef9ce58cbc35e7b351a03025d40c0bcf35ccb41` |
| 探測額度 | `97eb3a91ea11365b5c683b787a8146d004c5246127e694903a16bd0b236840ab` | `6860adc29880bb14b8b411a85ee58d70d3500cd2f07666b05814696420a45d45` |

## 安全差異

Codex Security 差異模式未能辨識本機 Git 工作樹，改用標準模式審查 `73e5f23..c35ca0d` 的固定匯出及直接相依來源。差異涵蓋 29 檔，SHA-256 為 `84685e76dc1ca7a68f337032bf0a724f3eb155d5618af1a4100d791bf6fd3efd`。

審查指出同一暫定決策若內層拒派，可能使外層成功時漏記冷卻。控制器兩案均先失敗。現在只復原同決策及路線修訂的直接外層，保護生效時清除整串。外層成功、雙拒派與晚到結果均已通過離線契約。另以相同方式複查 `c35ca0d..efb87e9` 兩檔，差異 SHA-256 為 `4c163b0c5031cbde07e35938c32e2e5cbe26cd06a2b265e1b320c625c85158d8`。兩次來源審查均未發現需通報的安全問題。此結論限受控派送及相依來源，未實測瀏覽器重入或原生 XHR 轉址。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.3.1 的五項原件共 741,341 bytes，完成原始提交、標籤、校驗清單及獨立還原核對。公開包 SHA-256 為 `3299c9e95b387130b05e30ad8d443de702d7422f2fedfe2f58b0db6f620904cf`。19 個公開包獨立還原檢查共 589 項、617 份內容，無異常。此段為封裝前狀態，公開交付另記。

## 來源隔離與實際安裝

建置來源與成品契約不能證明瀏覽器已載入相同本體。封裝時尚未執行本版安裝驗收。

<a name="v232-installed-auto"></a>

### v2.3.2 公開交付與安裝查證（2026-12-13）

**公開交付 PASS**　發布時遠端 `main` 與 `v2.3.2` 均為 `23583136778a62438316425e5b58237a50ee5d08`。[正式發行](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.3.2) 僅有一個上傳附件 `BiliCDN_TW.user.js`。[公開 latest](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) 下載版本 2.3.2、639,056 bytes，SHA-256 為 `e709d6832439f7db6bfab73a7fe31743831fe86a711ef7745901f326539170df`，與本機封裝、完整驗證及遠端附件摘要一致。新舊原件登記後，封存檢查核對 214 份不變檔案、99 份校驗清單及 438 列。

**I-232-ID 實際載入 FAIL**　單一背景 IAB 分頁先由公開 latest 導覽，再以專案首頁「安裝／更新腳本」連結核對。兩條路徑都停在 Tampermonkey 安裝中繼頁，可用分頁中沒有更新確認控制。每次都在[指定樣片 BV1hNHxzhEDv P1](https://www.bilibili.com/video/BV1hNHxzhEDv/) 新文件中，從實際 Fetch 及 XHR send 函式位置辨認同一份載入來源。兩份文件剝離包裝後均為 **2.3.1**、625,753 bytes，SHA-256 均為 `fc67c6f45c720f824ff49772522421b454fc40153eb99b507ba7172d0f7f563d`，與前版標籤的正式原件相符。第一份文件的腳本事件有截斷，直接取得函式所屬來源後完成比對。未確認管理器保存內容或更新受阻成因。此項只判定當時執行版本。

**I-232-PLAY 未執行**　導覽後立即對影片靜音及暫停，兩份文件均讀回靜音、暫停與 1×，網站 Auto 顯示 1080P 高碼率，媒體尺寸 1920 × 1080。未將首次靜音確認前的區間計入驗收。因本體不符，未切換 2×，沒有啟動 120 秒窗口。無本版編碼、選路模式、影音請求與探測分流、換站時間線、故障、緩衝、冷卻、緊急改選、掉幀或停滯統計。沒有清除學習或設定，沒有故障注入。此結果無法判定新版播放是否改善。

**I-232-CLEAN PASS**　台北時間 04:08:38 起算，取證截止 04:33:38，清理截止 04:38:38。04:10:38 已關閉自有分頁，約 129 秒時以單調時鐘複核已收尾。關閉前媒體靜音、暫停、原倍率 1×，無媒體錯誤。已釋放偵錯物件群組，停用本次 Network 與 Debugger 觀察，確認 IAB 自有分頁數為零。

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
