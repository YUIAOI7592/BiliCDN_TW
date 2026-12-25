# BiliCDN_TW v2.4.0 完整驗證報告

## 驗收結論

本版整合網路分組、智慧動態緩衝及原作者的 100 毫秒尋位檢查，保留現有的連續緩衝判定。已完成離線驗證及正式發布。[更新後實機驗收](#v240-iab-r1)確認載入正式腳本及 1× 連續播放。2× 順播與緩衝外拖曳未通過，實際加速效益尚未確認。[前版完整報告與公開交付核對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)

## 自動驗證

基準為 `main` 的 `5527201`，v2.3.4 標籤指向 `40999c9`。執行環境為 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）與 npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`）。只調整當次程序 PATH。連結與 Git Bash 測試在沙箱內遇到權限限制，取得相應執行權限後重驗。

| 項目 | 驗證方式與結果 |
| --- | --- |
| 緩衝修剪 | 第 10 秒至 45 秒的連續片段在 1×、2× 分別可播 35、17.5 秒。第 12 秒後有缺口時只計 2、1 秒。空緩衝仍有進度不誤報，停滯可辨識。故意改採末段及漏除倍速的隔離反例分別失敗兩案及一案。保留既有計算。 |
| 分組 | 兩站 80 與 5 Mbps 互換的合成案例中，預熱後 A → B → A 的首選錯誤次數從關閉時的 2/3 降到開啟時的 0/3。驗證最多四組、過期、停用、清除、跨頁同步、查詢撤銷和晚到結果。故障隔離不隨分組重設。 |
| 智慧緩衝 | 模擬網站原值 20 秒、4 Mbps，先調至 35 秒，最高 140 秒，再還原 20 秒。原值 70 秒，各碼率有新樣本時，4、6、12.18、24 Mbps 對應 180、150、105、70 秒。240 MB 總量及額外 60 MB 用於估算調高上限。另測網站覆寫、容量事件、換核心與寫入失敗。 |
| 拖曳加速 | 舊候選腳本在兩種倍速、兩種事件順序下均未補發。改用原生尋位起算，1×、2× 皆在第 99 毫秒無動作，第 100 毫秒符合條件才補發一次。先尋位再於第 25 毫秒放開時，餘下等待為 75 毫秒。放開先到時仍從原生事件起算。 |
| 整合與撤銷 | 同時核對播放位置、可見性、倍速、影格、核心、內容和攔截權。已緩衝、按住逾時、非可信事件、切網、舊世代、恢復中、待送或在途的影音及期間完成的短請求均不得喚醒。第 100 毫秒同時發生的請求按先後順序處理。第 101 毫秒才出現的請求無法提前觀測。 |

正式範圍為 18 套共 2,676 案、157 條業務契約，完整腳本另計 102 案。以 `npm run verify` 核對專案配置、型別、架構、格式、文件、封存、測試、兩次建置的一致性、語法、來源隔離、暫存封裝與校驗。要求零失敗、略過、取消與待辦。開發副本的 88 案已包含在新版成品範圍內，不重複計數。

### 短暫降速的離線對照

本機控制頁在內建瀏覽器連線逾時。另以 4 Mbps、已緩衝 20 秒、150 個一秒步長的離線模型，比較固定與動態目標。供片速度以 18、30、24 Mbps 循環，在第 70 秒降至 1 Mbps 共 30 秒。1× 推算停滯由 2.5 秒降至 0 秒，下載量由 73.75 增至 95.125 MB。2× 推算停滯由 16.25 秒降至 0 秒，下載量由 133.75 增至 186 MB。穩速 24 Mbps 和持續低速 1 Mbps 兩組對照均無改善。模型按目標連續細分下載，未模擬解碼、分段、變動碼率或容量限制。提早離開可能浪費額外流量。

## 安全差異

人工核對本次新增的資料流與副作用。分組只查詢固定 B 站端點，省略憑證與來源頁，拒絕轉址、超限或無效回應。獨立儲存開關、世代、分組摘要與有界效能資料，不保存 IP、原始地區或業者。摘要可能關聯相同環境。分組不授予任何影音路線權限。緩衝只還原同一核心仍由腳本持有的值。拖曳只補發事件，不自行發送分段、改變進度或重載。先前取消的 Daybreak 和 Codex Security 掃描未恢復。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

前版五項原件共 770,451 bytes，已比對 v2.3.4 標籤、校驗清單及獨立還原結果。公開封存的 22 包、632 個內容檔及 446 列校驗通過核對。

### v2.4.0 公開交付核對（2026-12-25）

[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.0) 已設為 latest，沒有草稿或預發行標記。交付時遠端 main 與 v2.4.0 標籤同指向 [f5e60ba](https://github.com/YUIAOI7592/BiliCDN_TW/commit/f5e60ba69725bed6d27757f763ee0e2f03a67840)。唯一附件為 `BiliCDN_TW.user.js`。未登入的[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)實際下載標頭為 `2.4.0`，699,771 bytes，SHA-256 為 `ee51b4404ff8dfd48e0b084655b6c83c2337ceb0bfda0363919801c40e646a1a`。與 GitHub 附件摘要、正式封裝及兩次驗證建置一致。

正式封裝前及五項原件登記後的 `npm run verify` 均退出 0。兩次的 2,676 個正式案例和 102 個成品案例名稱、順序、結果相同，157 條業務契約均有通過的案例。正式檔另經雜湊指定的 102 案全數通過，136 個建置輸入與四列封裝校驗均一致。`git diff --check` 及暫存區差異檢查通過。文件檢查保留七個不可改寫的歷史壞連結，716 個舊址引用已封存，未查 18 項私有證據，未連網檢查 1,127 個外部連結。

## 來源隔離與實際安裝

[原作者 v1.5.1 的計時機制](https://github.com/jiyunshi/Bilibili-CDN-TW/blob/de3362760c18353bae5ee8dd8ea366a5f1a28cbc/bilibili-cdn-tw.user.js#L879-L918)在 v2 模組內實作。正式建置與測試不匯入歷史 v1。沿用 Fetch／XHR 活動觀察與取消防護，依指示取消額外的網站內部排程證明。

開發時從 B 站頁面確認省略憑證的分組查詢直接回應 200，具備所需欄位。歷史基準 BV1tFZZBQE57 只讀取播放器能力，導覽後已對實際媒體靜音並讀回。三項目標原值均為 20 秒，未寫入。管理器頁面當時受瀏覽器網址政策限制，沒有替換腳本。這些觀察不計入 v2.4.0 安裝驗收。封裝當時，實際載入、切網、緩衝寫入與還原、資源用量、1× 與 2× 拖曳配對均未執行。

<a name="v240-iab-r1"></a>

### v2.4.0 更新後實機驗收（2026-12-25）

**整體未通過。** 安裝身分、分組開關、1× 連續播放及兩種倍速的緩衝內拖曳通過。2× 連續播放出現非手動跳位與等待，2× 緩衝外拖曳在十秒內未恢復。實測未能確定原因，也未取得兩版配對效益。

使用者回報已更新後，在 `46bfbdd` 的乾淨工作樹核對 v2.4.0。單一 Codex 內建瀏覽器分頁搭配 Tampermonkey，沿用歷史基準 BV1tFZZBQE57 P1，Auto，先 1× 再 2×。以下時間為 Asia/Taipei。10:43:46 建立單調計時基準，10:44:49 對實際影片讀回靜音，當時 readyState 為 0。確認前不計時。沒有改畫質、切換前景、改網路或注入故障。

#### 安裝與設定

- **I-ID 通過。** 實際 Fetch、XHR open、send 和 addEventListener 四個掛鉤來自同一份執行來源。自包裝的 UTF-8 位元組偏移 671 取出 699,771 bytes，版本 2.4.0，SHA-256 與上列正式附件完全相符。四者共用 TransportContext，傳輸與量測共用 RouteCoordinator。依實際原型核對，傳輸適配器及上下文、選路、播放器適配器、監測、恢復、動態緩衝、網路分組、量測、Runtime 和控制中心各一個實例。未重裝或另行讀取管理器保存副本。
- **I-G 同頁操作通過。** 從播放器設定進入控制中心，顯示 v2.4.0。可信鍵盤操作讓分組從開啟切到關閉，再恢復開啟。固定查詢回應 200，資源計時約 87 毫秒。結束時已啟用且有一個有效分組。沒有自然切網，未驗證跨網學習及重載保存。
- **I-B 部分觀察。** 實際緩衝起點在 1× 從 2725.729 前進到 2795.804 秒，前方連續影片 53.247～69.806 秒。2× 前方 0～32.991 秒，面板顯示 0～16.3 秒可播時間。三個 SDK 目標在 1× 窗口均為 70 秒，2× 窗口均為 30 秒。兩窗間沒有寫入者紀錄，無法把變更歸因於腳本。暫停後確認腳本未持有欄位。實機主動調高、還原、容量事件、流量和記憶體峰值均證據不足。

#### 播放窗口

同一影片與核心，實際解析度均為 3840×2160。兩個窗口各 241 筆，取樣間隔目標 250 毫秒。均維持靜音，無暫停、倍率變更或媒體錯誤。

| 案例 | 開始及實測秒數 | 媒體位置（秒） | 最大取樣間隔 | 掉幀／總幀 | 結果 |
| --- | --- | --- | --- | --- | --- |
| I-P1，1× | 10:46:45.514，60.0001 | 2746.812 → 2806.812 | 252.9 毫秒 | 0／3,597 | PASS，沒有等待、尋位或兩秒停滯 |
| I-P2，2× | 10:50:18.469，60.0008 | 2590.800 → 2724.521，含跳位 | 259.5 毫秒 | 643／7,065（9.10%） | FAIL，沒有連續順播 |

2× 窗口內沒有操作進度條。第 16.943 秒出現原生 `seeking`，相鄰取樣的播放位置從 2624.305 跳到 2645.206 秒，第 18.209 秒回到播放。另一次 `waiting` 至 `playing` 為第 23.989～26.093 秒，共 2.104 秒。取樣直接觀察到同一位置維持 1.998 秒，含不確定邊界的上限約 2.246 秒。因此能確認等待事件超過兩秒，無法確認完全靜止達兩秒。未取得全程分段時序，不能把掉幀或跳位歸因於 CDN 或特定腳本。

#### 進度條拖曳

每種倍速先拖到當前連續緩衝的前方中點附近，再拖到片長的 65%（1×）或 35%（2×）。每案確認可信按下、進度條啟用及放開。計時從放開至目標附近兩個相繼前進畫格的第二次回呼，十秒截止。每格位置由實際播放器決定。四案均未看到合成 `seeking`。

| 案例 | 開始 | 首次原生尋位目標（秒） | 放開至畫面前進 | 結果 |
| --- | --- | --- | --- | --- |
| I-S1 緩衝內 | 10:49:38.964 | 2935.261 | 320.9 毫秒 | PASS，零補發 |
| I-S1 緩衝外 | 10:49:43.510 | 2543.157 | 6,110.3 毫秒 | 十秒內恢復，另一次原生尋位前移 0.5 秒，原因未明 |
| I-S2 緩衝內 | 10:51:22.051 | 2747.493 | 193.7 毫秒 | PASS，零補發 |
| I-S2 緩衝外 | 10:51:26.644 | 1366.843 | 超過 10 秒 | FAIL，截止仍在尋位，稍後自行恢復 |

1× 緩衝外在原生尋位後約 34 毫秒已有 CDN Fetch，該筆約 5.71 秒完成。2× 緩衝外也有第二次原生尋位前移 0.5 秒。放開後 10.052 秒仍無緩衝、readyState 為 1，10:51:40.971 複查已播放至 1370.149 秒。未量得確切恢復時刻。拖曳期間的資源觀察只涵蓋部分 CDN 網域，未涵蓋後續面板所見的其他網域。沒有命中紀錄不能當作沒有請求，亦不能確認重複下載或中止次數。

[拖曳喚醒](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.0/src-v2/adapters/player/player-controls.ts#L709-L721)只補發合成事件。另有[核心重載後的位置還原](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.0/src-v2/application/playback/recovery-controller.ts#L789-L795)，使用保存的目標。收尾時重載額度剩兩次，無法僅憑終值反推每一時點。原生事件本身不能辨識觸發者。這一輪未觀察到補發，沒有實站加速幅度或與舊版相比的效益結論。

#### 限制與清理

額外核對閉包時工具逾時。重連確認文件時間基準、媒體與頁內取樣器連續，取回原始 1× 完整窗口，沒有拼接或重跑。之後以序列讀取完成接線核對。未具備同一環境安全切換並還原兩版本及連續網路證據，未開始兩版交替配對或受控降速，沒有把四次獨立拖曳併計為配對。

10:53:43 清理完成。分組已恢復開啟，實際影片靜音、暫停、1×，頁內位置還原至初始 2647 秒。未檢查伺服器端觀看紀錄。靜音確認後無解除紀錄。已移除自有觀察、計時和事件監聽，釋放除錯物件並關閉唯一自有測試分頁。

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
