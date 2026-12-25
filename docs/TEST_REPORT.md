# BiliCDN_TW v2.4.5 完整驗證報告

## 驗收結論

**[v2.4.5 已正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.5)，公開更新網址已核驗。**

**本版整合原作者的 [SeekKick](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/UPSTREAM_MANIFEST.md#v151-與-v240)。** 從最新一次原生 `seeking` 開始計時。100 毫秒後若同一影片仍在尋位，且期間沒有送出影音分段，腳本只補發一次 `seeking`。連續操作只保留最後一次計時。補發與拖曳選路各自判斷。

[安裝後實站驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v245-iab-r1)確認六次原生尋位都啟動計時。1× 緩衝外拖曳補發一次，其餘五次已送出影音分段，均未重複提醒。保留[既有的 2× 非手動跳位調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及[緩衝外超時紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。

## 自動驗證

開發起點為 main 的 `3317b63`。工作區使用 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）和 npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`），只調整當次程序 PATH。

修改前在無指標操作的案例重現應補發一次、實際零次。修正後，18 套共 **2,892 個正式案例**通過，涵蓋 **171 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)**。打包腳本的 **152 個成品案例**涵蓋 20 個尋位補發案例、38 個拖曳選路案例及其餘 94 個案例。發行前使用 `npm run verify` 檢查型別、架構、正式測試、格式、文件、公開封存、建置及暫存封裝。

### 受控案例

| 情境 | 驗證結果 |
| --- | --- |
| 1×、2×，仍在拖曳或放開時才開始尋位 | 以原生事件起算，99 毫秒尚未補發，100 毫秒補發一次，放開後不重複 |
| 1.5×，沒有指標事件 | 仍可補發，位置與倍速不變 |
| 目標已在緩衝內 | 已落地不補發，仍在尋位且沒有新分段時補發 |
| 舊 XHR 在途，或 Fetch 等待派送 | 不會擋住本次提醒 |
| 開始尋位後送出影音 Fetch 或 XHR | 不再補發，已完成的短請求也算 |
| 再次尋位、換片、停用或攔截失效 | 舊計時不會送出事件，合成事件不會再排程 |
| 首筆影片選路 | 保留原有拖曳資格、精確來源限制及交付確認，補發不授予換站權 |

[播放器測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playback/v240-seek.ts)與[完整腳本測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/v240-cases.mts)使用受控時鐘。舊 XHR 案例從尋位開始記錄副作用，排除先前由該筆 XHR 觸發的啟動測速。測試期間沒有由提醒直接發起的下載、重載或播放位置寫入。

## 安全差異

人工核對[播放器事件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/adapters/player/player-controls.ts)、[計時與取消](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/playback/recovery-controller.ts)和[傳輸紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/adapters/transport/transport-context.ts)。只由可信原生事件啟動。Fetch／XHR 共用記憶體內的派送序號，不保存網址或內容。保留單讀取器、原生取消原因、XHR 重用、整體停用和[網路權限](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md#網路權限)。沒有新增端點、權限、儲存鍵或執行期依賴。Daybreak 及 Codex Security 掃描依指示維持停止。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.4 五個原件共 848,662 bytes，已完成[公開封存](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.4-2026-12-25.tar.gz)與獨立還原。壓縮包共 198,623 bytes，SHA-256 `c2477d873987a725b06d2b2911d83bae91f894ad9da9c1e5c735dbaa6a8092e6`。27 個公開包共 657 個內容檔和 27 份索引。[前版完整驗收正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)共 34,897 bytes，已追加保存。

### v2.4.5 公開交付核對（2026-12-25）

封裝前及登記五個正式檔案後的 `npm run verify` 均通過。正式腳本另以 `npm run test:artifact` 驗證 152 案全數通過。核對五件原件、建置清單、兩份文件快照、四列校驗及更新網址。推送時遠端 main 與 v2.4.5 同指向 [`1b668f1`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/1b668f1f0c7637674a3990eb10ff3b8e5d8876bb)。本節為發布後追加，標籤和發行快照保持原樣。

[正式版](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.5)於 `2026-12-25T12:15:17Z` 發布，唯一附件為 `BiliCDN_TW.user.js`。[公開 latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，版本 2.4.5，共 715,736 bytes，SHA-256 `c2731b52fc94fe67bad0e54cad1455cd4f6c8d611734cd517193226857686601`。公開下載內容、標籤及本機正式檔案一致。

## 來源隔離與實際安裝

發行前驗證限於本專案 v2 來源及受控測試環境。下列安裝驗收於發布後執行。

<a name="v245-iab-r1"></a>

### v2.4.5 安裝後 SeekKick 實站驗證（2026-12-25）

**六次尋位的判斷均符合預期。** 1× 緩衝外拖曳時，計時器回呼仍在尋位、尚未送出影音分段。腳本於 121.7 毫秒補發一次 `seeking`，影片收到一個非原生事件，沒有重複排程。首筆影音 Fetch 於 125.5 毫秒派送，Network 約在 126 毫秒觀察到請求。事件的先後順序無法單獨證明補發縮短了等待。

#### 測試環境與方法

使用乾淨 main `f5c2bf3`，直接在 Codex 內建瀏覽器的單一自有分頁查證 Tampermonkey 已安裝版本。I-ID 通過。從本文件載入來源分離包裝後，完整腳本 715,736 bytes，版本 2.4.5，SHA-256 與[正式發行檔](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v245-公開交付核對2026-12-25)相同。實際影片的 `seeking`、`seeked` 監聽器與 Fetch、XHR send 均指向這份腳本。未另作管理器或全域唯一實例認證。

沿用 [BV1tFZZBQE57 P1](https://www.bilibili.com/video/BV1tFZZBQE57/)，自動畫質選到 3840 × 2160。導覽後立即對真實影片靜音並讀回，確認前不計入。四次進度條操作均記錄到可信指標按下、拖曳開始與放開。另兩次直接設定影片 `currentTime` 產生原生尋位，未模擬鍵盤或直接呼叫補發函式。

#### 觸發時序

全程以原生 `seeking` 為零點，表內時間單位為毫秒。定時器排定延遲為 100 毫秒，瀏覽器實際執行回呼的時間會受排程影響。六次回呼時影片都還在尋位。分段派送以本版腳本進入原生傳輸前的紀錄為準。

| 案例 | 操作 | 開始計時 | 回呼 | 首筆影音派送 | 實際補發 | seeked | playing | 判定 |
| --- | --- | ---: | ---: | ---: | --- | ---: | ---: | --- |
| I-K1i | 1× 緩衝內拖曳 | 0.3 | 100.7 | 4.5 | 0 次 | 118.0 | 119.2 | PASS |
| I-K1o | 1× 緩衝外拖曳 | 0.4 | 121.5 | 125.5 | 1 次，121.7 | 650.2 | 651.4 | PASS |
| I-K1n | 1× 直接跳轉 | 0.4 | 110.9 | 34.0 | 0 次 | 769.6 | 770.2 | PASS |
| I-K2i | 2× 緩衝內拖曳 | 0.4 | 100.7 | 3.4 | 0 次 | 431.9 | 432.9 | PASS |
| I-K2o | 2× 緩衝外拖曳 | 0.2 | 107.3 | 34.0 | 0 次 | 1,335.8 | 1,337.0 | PASS |
| I-K2n | 2× 直接跳轉 | 0.3 | 109.6 | 34.0 | 0 次 | 1,749.5 | 1,750.3 | PASS |

2× 三次尋位都已在回呼前派送，因此正確略過補發。2× 符合補發條件時的實站表現仍為**證據不足**。六次都收到 `seeked` 和 `playing`，其後至少觀察 500 毫秒，均有進度且未出現重複補發。未測長時間順播、站方非手動跳位或提速幅度。

#### 證據與清理

台北時間 20:18:33 開始準備，20:20:36 至 20:21:11 執行六次操作及觀察。以 CDP 不暫停的紀錄點和原生事件監聽器共記錄 324 筆，未溢出，均為同一影片。Network 在首案及部分操作間的續讀曾回報截斷，首案不判定外部網路紀錄完整性。後五案各自於操作前排空事件，窗口內未回報截斷。首案可由腳本實際派送、回呼與影片事件獨立判定。

清理通過。已靜音暫停、還原 1×、撤除 11 個紀錄點、計時器、事件監聽及靜音觀察者，解除 Network 和 Debugger 後關閉自有分頁。未注入網路故障、停用其他腳本或修改產品。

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
