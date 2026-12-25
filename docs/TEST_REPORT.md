# BiliCDN_TW v2.4.1 完整驗證報告

## 驗收結論

本版處理兩件事。拖到緩衝區外時，首筆合格影片請求可以在網站送出前試用較快的 CDN。Fetch 底層已中止且網站不再拉取資料時，腳本能解除該筆忙碌。保留原作者的 100 毫秒補發條件。**2× 非手動跳位仍未修復，實站等待改善尚未證實。** [前版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)及[實機失敗紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)保留原判。

<a name="v241-investigation"></a>

## 修復依據與跳位限制

2026-12-25 在 Codex 內建瀏覽器以 Tampermonkey 載入 v2.4.0、樣片 BV1tFZZBQE57 P1、Auto 畫質進行第二輪定位。以下為前版量測。補發與影片派送自原生尋位起算，等待自放開至畫面前進。

| 情境 | 補發 | 影片派送 | 等待 |
| --- | ---: | ---: | ---: |
| 1× 緩衝內 | 無 | 4.7 ms | 330.3 ms |
| 1× 緩衝外 | 103.2 ms | 105.8 ms | 1,220.3 ms |
| 2× 緩衝內 | 無 | 3.2 ms | 187.0 ms |
| 2× 緩衝外，舊請求尚忙 | 無 | 34.1 ms | 5,245.1 ms |
| 2× 緩衝外，無在途請求 | 105.2 ms | 107.8 ms | 757.8 ms |

等待最長的這筆在放開時已有下載，到尋位後 1.6 ms 才中止，因此未啟動補發計時器。網站自行派送首段後，約 13.76 MB 的影片傳輸占 5.002 秒，收完後約 3.6 ms 交給媒體緩衝。原生中止後的忙碌殘留可獨立重現，未證明它導致這筆長等待。更早一輪超過十秒的失敗缺少完整傳輸紀錄，無法反推同一原因。

另一次 2× 往回拖曳並恢復順播後，影像預載跨過舊音訊起點 1455.011833 秒。網站把位置從 1421.420707 秒寫到該起點加 0.2 秒，跳過 33.791126 秒。預測落點與實際寫入吻合。站方應付長時間停滯的 0.5 秒跳轉屬另一條路徑。

同日檢查相同站方程式，SHA-256 為 `e580b64f3ceaea5308e7c01493d1030b3569b5443a2691a885c5c46a79de9d7e`。影音共用的播放控制器未提供這項啟播校正的待執行旗標或單獨撤銷操作。`playbackSeekAsked` 未傳目標或原因，回傳值亦無法阻止內部寫入。依核准範圍暫緩這項防護，保留正常續播、手動尋位、章節、重載及半秒救援。未攔截通用位置寫入，未在事後強制拉回。

## 自動驗證

基準為 `main` 的 `c5988c0`，v2.4.0 標籤為 `f5e60ba`。當次工作區 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`），npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`）。只調整當次程序 PATH。Windows 沙箱內的檔案連結及 Shell 啟動器共五案失敗，原樣改在沙箱外執行後，工具套件 337 案通過。

| 項目 | 重現與驗證 |
| --- | --- |
| Fetch 終止 | 修改前排隊的中止、錯誤與正常關閉均可能卡住。核對單一讀取器、網站原始取消原因、取消尚未結算、只結算一次、其他在途活動及網站讀到 EOF 才確認交付。 |
| 選路 | 兩站各須有五分鐘內兩筆不同的同組、同計時方式影片實傳，單筆至少 64 KiB。排除探測、分組缺失、固定主機、到期資料、已足夠的原站及無法滿足當前倍速的候選。核對保守吞吐提高至少 25% 及預估完成時間縮短至少 20% 的邊界。 |
| 派送與完成 | 1×、2× 的 Fetch 和 XHR 分測。不等計時器，僅首筆合格影片可試用。預先開啟的 XHR 仍保留 Range 及正數逾時。並行片段在試用成功前維持原站。完整、直接、可信的 206 通過保存後重算仍合格才換站，30 秒換站及 60 秒回切限制保留。 |
| 失敗與操作異動 | 核對中止、截斷、錯誤、逾時、重導、重複與亂序終止、新操作、倍率、核心、表示、授權或網路變更。儲存期間同目標填入緩衝或落地可確認。試用變慢或原站已恢復則不換站。故障須符合原有歸因，慢速不建立故障。 |
| 完整腳本 | v2.4.0 正式成品在新增六案中有四案仍使用原站，兩案不可信尋位對照符合預期。新版模擬第 34 ms 的首筆改派、第 50 ms 的並行維持原站，第 400 ms 只在成功後沿用。無額外下載或補發。第 99、100 ms 邊界另由契約核對。 |

正式範圍為 18 套共 2,755 案、162 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)，另有 108 個完整腳本案例。發行檢查使用 `npm run verify`，包含型別、架構、全部測試、格式、文件、公開封存、兩次一致建置與暫存封裝。正式封裝及其公開核對分開記錄。

## 安全差異

人工核對本次資料用途與提交邊界。只讀取既有網路分組及影片實傳，無新端點、權限或儲存欄位。首筆試用沿用精確 Native 授權、Catalog、禁止與冷卻規則，無新增網址索引。先前取消的 Daybreak 與 Codex Security 掃描維持停止，未計入自動驗證。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.0 的五項原件共 820,852 bytes，核對原標籤及四列校驗後，封存為 192,700 bytes 的[公開包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.0-2026-12-25.tar.gz)，SHA-256 為 `e0a5558189e6ee9efd421dc0e37c7b4c629f451d8f338ac8b273999a9ef5e3fb`。23 包、637 個內容檔及 23 份索引均已獨立解壓核對。前版含發布及安裝結果的 26,879 bytes 完整正文已逐位元組追加保存。新版封裝快照截至發行前，後續交付紀錄見[現行驗收報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md)。

### v2.4.1 公開交付核對（2026-12-25）

[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.1) 於 12:20:36（Asia/Taipei）發布為 latest，無草稿或預發行標記。交付時遠端 main 與標籤 v2.4.1 均指向 [41d8327](https://github.com/YUIAOI7592/BiliCDN_TW/commit/41d83276828a00860bb1b6051e5391c0db8318f0)。唯一附件為 `BiliCDN_TW.user.js`。未登入的[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) 回應 HTTP 200，標頭版本 2.4.1，715,079 bytes，SHA-256 為 `2b66f701d1d899fa3e6a55c327a07f678001500484a8f8828518ee53d03d6c1e`。與 GitHub 附件摘要、兩次建置和本機封裝一致，下載內容已逐位元組比對。

正式封裝前與五項原件登記後，`npm run verify` 均退出 0。18 套共 2,755 案、162 條業務契約及 108 個成品案例通過，兩輪名稱與順序一致。無略過、取消或待辦。另指定 SHA-256 對正式附件執行 108 案全部通過，137 個建置輸入、四列校驗、工作樹與暫存差異檢查通過。封裝後的文件檢查保留 7 個不可改寫的歷史壞連結，716 個舊址引用已封存，未讀取 18 項私有證據及 1,140 個外部連結。

## 來源隔離與實際安裝

2026-12-25 約 12:10 至 12:12（Asia/Taipei），在 Codex 內建瀏覽器使用自有同源 HTTP、合成資料及隔離宿主。首次沙箱內連線逾時，未啟動任何案例。相同服務於沙箱外只監聽本機後，以一個執行頁完成原生對照三案及本版 Fetch 來源四案，**7/7 通過**。未使用站方或正式 GM 資料。

- 原生對照確認 8 KiB 首塊後中止仍傳遞同一原因物件、正常讀完 128 KiB 及讀取器取消後關閉。
- 載入本版來源後，網站端尚未讀取、底層已收到 8 KiB 時中止，只讀一次且釋放該筆活動。有第二筆時仍忙碌，直到它完成 128 KiB。另核對正常交付和明確取消。五次原生呼叫各一讀取器、各一次結算，零未處理拒絕，服務退出時零活動連線。

封裝時尚未確認新版 Tampermonkey 安裝、本體、實際掛鉤及站方播放。實站效益要求同片、同畫質、同區間，每種倍速緩衝外 20 對、緩衝內 5 對。兩種倍速均需緩衝外等待中位數改善至少 100 毫秒、P90 不惡化，且緩衝內零補發。缺少安全切換還原或完整配對時維持證據不足。

<a name="v241-install-check"></a>

### v2.4.1 發布後首次安裝查證（2026-12-25）

12:23 至 12:25（Asia/Taipei），在 `52a7557` 工作樹以同一個內建瀏覽器測試分頁核對。直接開啟公開更新連結及從正式發行頁點擊，均顯示 Tampermonkey 安裝中繼頁，工具未取得管理器的更新確認畫面。未變更權限或直接寫入擴充套件資料。

第一次開啟入口後，以新文件檢查 BV1tFZZBQE57 P1。導覽後立即將實際影片靜音、讀回並暫停。由 Fetch 及 XHR 的 open、send、setRequestHeader 四個即時函式追至同一管理器包裝來源。內含腳本為 **v2.4.0**，699,771 bytes，SHA-256 為 `ee51b4404ff8dfd48e0b084655b6c83c2337ceb0bfda0363919801c40e646a1a`，與前版正式附件完全相符。這項證據只適用該文件。結束時影片已靜音暫停，自有監聽、觀察器及除錯資源均已釋放。

本次未確認 v2.4.1 實際載入，因此新版的 1×、2× 順播及緩衝內外拖曳窗口均未啟動。未取得安全的互換及還原條件，配對效益證據不足。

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
