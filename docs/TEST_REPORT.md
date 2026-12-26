# BiliCDN_TW v2.4.7 完整驗證報告

## 驗收結論

**[v2.4.7 已正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.7)。** 五階段開發及發行前驗收通過，公開更新檔已核對。[首次安裝查證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v247-install-check)時仍載入前版。[更新後實測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v247-iab-r1)確認新版執行，兩種倍速的順播及拖曳通過。控制中心停用原因的實站顯示與備站試切仍缺樣本。

本版精簡起播選站、修正跨分頁讀取失敗與恢復倒數，並改善單站停用的說明。固定輸入的 15 站起播，速度彙總從 60 次減至 15 次，派送順序相同。計算次數不能推算真實起播延遲、節省流量或拖曳耗時。選站途中若最後一筆速度過期且仍入選，單站測速上限會增加。

保留 [v2.4.6 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-完整正文保存2026-12-26)、[2× 跳位調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)與 [v2.4.2 外拖逾時](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)的原始判定。掉幀研究及既有實站窗口維持停止。

## 自動驗證

2026-12-26 以 [`2666b43`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/2666b4340f43dcfef9f303f70b8afb17362fef18) 為開發基準。工作區 Node 24.24.0 為 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`，npm CLI 11.21.3 為 `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`。以指定 Node 執行 npm CLI，只調整當次程序 PATH。

| 項目 | 實際結果 |
| --- | --- |
| 原版 `npm test` | 受限環境無法建立所需的檔案連結或啟動 Git Bash，五個工具案例失敗，退出 1。相同工具在正常本機環境重跑退出 0，2,985 案通過，171 條業務契約。 |
| 目標回歸 | `npm test -- --name '^V247 '` 退出 0，新增 106 案。以 10 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)連到各組案例。 |
| 修正舊斷言 | 首輪完整測試有 23 案共用的 403 助手讀取已移除的畫面欄位，型別與測試均退出 1。改在真實選路事件依決策 ID 驗證原因，保留主機、權限及派送斷言。四個檔案格式檢查初次退出 1，已依專案格式修正。 |
| 完整回歸 | `npm test` 退出 0，18 套共 **3,091 案**，對應 **181 條業務契約**。沒有失敗、跳過、取消或待辦。各項選案包含在此總數內。 |
| 型別、架構與格式 | `npm run typecheck`、`npm run architecture`、`npm run format:check` 各退出 0。126 個執行期模組，沒有循環匯入。 |
| 建置與成品 | `npm run build` 退出 0。先前直接執行 `npm run test:artifact` 預設尋找尚未封裝的發行檔，退出 1，未執行案例。指定 `--artifact dist/BiliCDN_TW.user.js --sha256` 與下列建置雜湊後退出 0，**165 個成品案例**全數通過。 |

本版腳本 716,224 bytes，SHA-256 `e4df2af559e290c9b09c0a172d7b2f6ce428197d11ff26e52e5a6c5ed153ccde`。比前版少 879 bytes。產品權限、執行期依賴、持久儲存鍵與預設設定均未增加。

`npm run verify` 及 `git diff --check` 退出 0。驗證含兩次一致建置、語法、v2 來源、文件、公開封存、暫存封裝、校驗表及上述成品案例。首次 `npm run docs:check` 因 TODO 的版本欄名退出 1，修正後完整驗證通過。文件檢查保留七筆既有不可變失效連結及 716 筆原址已封存引用，18 筆私有證據未核對，外部連結未逐筆連線。

### 受控案例

下列時間來自受控時鐘。讀取失敗、跨分頁及同步重設由儲存替身重現，沒有測量其在真實網站出現的頻率。

#### 第一階段　量測預約與恢復

- [量測資料](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/measurement/measurement-metadata.ts)的首批 16 案有 5 案在舊實作失敗。模擬別頁將游標推至 8，鎖內讀取失敗時舊實作會寫成 1。修正後保留 8，健康測速不派送並進入十分鐘冷卻，起播維持原三筆派送。確定有紀錄才從 8 到 9，確定沒有才初始化為 1。另三案在寫入前最後一次讀取觸發重設，修正前均誤寫，修正後舊工作不能更新或歸還他頁的預約。共 19 案通過，含第二階段固定模式。
- [播放結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playback/restore-closed-loop.ts)與[重載時機](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playback/rescue-timing.ts)新增 30 案，修正前 16 案失敗，修正後全過。1×、2× 皆在第一次有效前進後保留進度，第二次連續前進才算成功。晚到拒絕不能覆寫進度，十五秒未持續前進判失敗，真正暫停仍顯示暫停。
- 同一故障起點第 3 秒，失效核心約剩 1 秒，起播已回補緩衝而未前進約剩 27 秒。分別核對 4、12、30 秒前 1 毫秒和到期時的命令、網路保護與額度。沒有影片採樣時不顯示確切秒數。

#### 第二階段　起播與選站

[起播與預覽](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v247-startup.ts)17 案中，原實作未通過兩種需求跨界及輕量預檢共三案。修正後全數通過。另以開發基準調查中的相同合成輸入重跑 22 組情境，計數器僅在離線記憶體建置中加入，未寫入產品。

| 相同輸入與計數範圍 | 原實作 | v2.4.7 | 另核對的結果 |
| --- | ---: | ---: | --- |
| 原站加 14 個內建站，預檢及正式排名彙總速度 | 60 | 15 | 同三站、同順序 |
| 只用 14 個內建站，預檢及正式排名彙總速度 | 56 | 14 | 只派送內建站 |
| 後來的請求加入同一輪，合計彙總速度 | 90 | 15 | 加入者不再計算，等待者可個別取消 |
| 自動模式單筆影片區間請求解析網址 | 29 | 15 | 資源排除表有資料時仍精確核對 |
| 只用內建站的同一區間請求解析網址 | 46 | 27 | 仍拒絕受限及不相容的配對 |
| 無須排名的備站預覽解析網址 | 43 | 13 | 跳過禁用站，補足一主五備 |
| 嚴格固定 60 次通知讀取量測協調資料 | 181 | 0 | 取鎖 60 次變 0 次，兩版一般探測均為 0，斷線仍只試連指定站 |

內建站最後一筆速度年齡為 299,999 或 300,000 毫秒時，兩種需求都用 16 KiB 試連。到 300,001 毫秒，及從列舉到正式排名才過期的情境，入選站在一般與高需求下分別用 256 與 512 KiB，上限增加 240 與 496 KiB。沒有額外加站、先試連再重測或重開期限。16 KiB 只確認可達。速度學習仍須至少 64 KiB 和有效的內容、區間及計時。沒有其他合格近期樣本才會因最後一筆過期改用較大上限。

#### 第三階段　播放清單與控制中心

[播放清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playurl/v2213-native-sources.ts)12 案原有 10 案失敗，修正後全過。變動 getter 的 AVC、1080、MP4 識別及寫回一致，分段網址從四次讀取降為一次。129 筆影片在讀取成員前拒絕。欄位拋錯、無效混合資料、換片或換代不提交部分結果。

[候選限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/ui/control-center-capacity.ts)及[狀態文字](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/ui/control-center-status-presentation.ts)共 21 案原有 20 案失敗，修正後全過。自動與只用內建站各停用 0、1、2、3、6、10 站，依完整決策列出最多五筆受限候選，保留同站不同權限及多重原因。固定、隔離、畫質確認及快照不可變均有覆蓋。主線容量獨立核算。畫面已無法重建舊前十二名與起播逐站結果，派送、時限與結算改由實際行為驗證。

#### 第四階段　傳輸判斷與主線權限

[傳輸分類](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v2216-admission.ts)與[拖曳及網站備站](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v241-seek-route.ts)等 143 個選路案例在拆分前後均通過。403 鎖定與合法精確備站、404／410 配對排除、500 不建立配對及原生授權失效分開處理。網站備站只可留下合格實傳。拖曳試用須符合原意圖、完成交付並重查身分才能切換主線。保留取消、過期、回復原方案與已消耗額度。

#### 第五階段　介面、順序與整體回歸

- [架構案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/architecture-tests.mts)新增三案，原檢查未攔下兩個越界呼叫，更新後共 55 案通過。恢復介面移除 `currentTime`、`reload`、`seek`、`setRate` 四項要求。實際播放器與原生補正仍保留。
- 核對正式來源的 TypeScript 識別碼，以及測試和工具引用。原 40 個候選中，38 個型別或介面轉為檔內使用，舊排名摘要型別移除，`EARLY_RETRY_STATES` 改由九個字串值的聯合型別表達。執行期原因核對保留。重構後另有 `RoutingEvidenceReader` 只供同檔使用，已收回匯出。沒有仍須跨檔使用的原候選。
- [來源順序](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/state/v247-source-order.ts)三案在修改前後皆通過。四站全部 24 種排列共 96 筆角色及識別一致，縮至三站時原四個識別全部撤銷。原站不可選、MPD 缺原始索引零時均不提升備站。
- 完整回歸涵蓋 100 毫秒拖曳提醒及略過、Fetch 單一讀取器與取消原因、XHR 重用與逾時、影音隔離、換片、整體停用及區間和長度核對。沒有改動站方校正位置的行為。

## 安全差異

本次只審查 [開發基準](https://github.com/YUIAOI7592/BiliCDN_TW/tree/2666b4340f43dcfef9f303f70b8afb17362fef18) 至本版的產品、測試、工具與版號差異。78 個檔案，204,808 bytes，SHA-256 `8a1bfe3ad423542b5e13767d57488990d1dedbaed8ebf6cc82b46dd2fbe3d3a6`。未涵蓋文件、發行快照或安裝操作。先前取消的全專案掃描維持停止。

Codex Security 固定差異風險評估核對 Git 物件、實際呼叫路徑及十項邊界的正反案例，建議可整合。共用影音派送和跨頁持久狀態使潛在影響高，回歸可能性中等，建議人工審查（`human_review_required`）。本次另行核對了精確來源授權、嚴格固定、取消、等待後重查、寫入失敗和恢復所有權。評估記錄通過結構與一致性驗證，驗證器退出 0。

[儲存與網路限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md)保留。平台未提供 Web Locks 時無法保證跨頁序列化。正式儲存介面能回報讀取失敗，只有 `get()` 的相容介面無法辨別被吞掉的讀取錯誤。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.6 的五份原件與 [`cc05e86`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/cc05e8619e15ce9686249e41682a25cbe6b5fe5c) 及封存前工作樹逐位元組一致。[公開封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.6-2026-12-26.tar.gz) 為 198,827 bytes，SHA-256 `a463ec58769f6d286eeb440a8b9b57cc35716b0ef3b8ec76e77b266afd241118`。全量獨立解壓後 `npm run archive:check -- --restore-root .work/archive246-247/restored --json` 退出 0，29 包共 696 個成員，含 667 份檔案，108 組校驗表共 474 列。核對後才移除前版散件。未操作私有封存。

<a name="v247-release"></a>

### v2.4.7 公開交付核對（2026-12-26）

五階段通過後執行 `npm run package`，退出 0。正式目錄只有五份檔案，腳本、建置清單、變更紀錄、驗收報告與封裝前輸入逐位元組相符，四列 SHA-256 校驗全部一致。登記後 `npm run test:artifact` 直接測試正式檔，165 案全過。再跑 `npm run verify` 及 `git diff --cached --check` 均退出 0。

推送當下遠端 main 和 [v2.4.7 標籤](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.7)同指 [`c480c4a`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/c480c4a868053660b548ad767d2a3f221a52e4a2)。GitHub 於 `2026-12-26T02:30:11Z` 發布，列為最新正式版。唯一附件為 `BiliCDN_TW.user.js`。[公開 latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，版本 2.4.7，716,224 bytes，SHA-256 `e4df2af559e290c9b09c0a172d7b2f6ce428197d11ff26e52e5a6c5ed153ccde`。附件雜湊一致，下載內容與正式檔逐位元組相符。此節為交付後追加，不回寫發行快照。

## 來源隔離與實際安裝

正式來源為 `src-v2/`。自動檢查確認建置不引入歷史 v1、舊診斷標記或 Worker 攔截。未另開瀏覽器來源隔離案例。舊版發行檔只供還原驗證，未啟動上游比較。

<a name="v247-install-check"></a>

### v2.4.7 安裝前置查證（2026-12-26）

**更新未完成，當時實際載入的是 v2.4.6。** 10:32 至 10:36（台北時間），以乾淨的 [`480bd6f`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/480bd6f6701a654af2d6324a46d667e0fd33e260) 及上列正式檔案為基準。Codex 內建瀏覽器先開啟公開 latest 入口，另從 GitHub 正式版點擊指定版本的附件連結。兩種途徑都到達 Tampermonkey 安裝中繼頁，可操作的分頁及對話框均沒有更新確認按鈕。

I-ID 首次核對未符合指定版本。兩種途徑各在 BV1tFZZBQE57 第一集的新文件中，以文件指標與影片原生尋位、倍速事件監聽器定位腳本。扣除管理器包裝後，兩次都是 717,103 bytes，SHA-256 `544cf5e0bcf393553a1bb2f3e1cd12f4e20565dcaf870d6962672ed60513a547`，符合 [v2.4.6 發行檔](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-公開交付核對2026-12-25)。沒有據此推論管理器保存副本或新版接線。

清理通過。每次只開一個自有分頁，導覽後立即對真正影片靜音並確認暫停。查證後解除監聽與觀察、釋放遠端物件、關閉除錯及自有分頁。沒有切換播放倍速、改 CDN 設定或變更權限。靜音確認前不算播放驗收。

**前置查證當時尚未執行新版功能。** 這兩次查證未開始控制中心單站限制與還原、1× 和 2× 各 60 秒順播、各一次緩衝內外拖曳及放開後十秒觀察，也未判定新版的 100 毫秒提醒、補發與試切。

<a name="v247-iab-r1"></a>

### v2.4.7 更新後實站驗收（2026-12-26）

**新版已載入。1×、2× 順播和四次拖曳通過，100 毫秒檢查四次都執行，其中兩次實際補發。** 控制中心成功停用並還原一站，主線容量正確。該站未進入這次影片排名，缺少實站顯示停用原因的樣本。兩次緩衝外拖曳均沒有符合條件的備站可供試切。這兩項證據不足，整輪不列為全數通過。

使用者於台北時間 10:38 回報更新。以乾淨的 [`c9cbfb3`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/c9cbfb331a14ee8f507d80daa116b4df839c09db) 續行原定案例，10:53 完成清理。Codex 內建瀏覽器搭配 Tampermonkey，只開一個自有分頁，未切換前景或重裝。沿用 `BV1tFZZBQE57` 第一集，畫質自動，實際為 3840 × 2160。導覽後第 1,548 毫秒確認真實影片已靜音，之前的區段不計入驗收。未強制切換畫質或注入故障，沒有追加實站窗口。

#### 載入與控制中心

- **I-ID 通過。** 前後從文件指標與影片事件監聽器定位執行中腳本，移除管理器包裝後均為 2.4.7、716,224 bytes，SHA-256 `e4df2af559e290c9b09c0a172d7b2f6ce428197d11ff26e52e5a6c5ed153ccde`，與[正式附件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v247-release)相符。確認同一腳本接上 Fetch、XHR 的 `open`、`setRequestHeader`、`send`、`abort` 以及指標、尋位和變速監聽器。另以派送及拖曳事件確認實際行為。未核實管理器保存副本、唯一實例或每種 XHR 路徑。
- **I-C 設定與主線容量通過。** 自動選路、允許原生來源、14 個內建站均勾選。用控制中心暫停使用 `upos-sz-mirroraliov.bilivideo.com`，確認只有該值改變。新請求後重新展開詳情，影片主線仍是 `upos-sz-mirrorcosov.bilivideo.com`。容量讀值 15.5771 Mbps，畫面顯示 15.58 Mbps，需求 14.55 Mbps，餘裕 1.07 倍。還原後逐項核對，16 項設定與原值相同。
- **I-C 停用原因顯示證據不足。** 停用期間讀到的影片決策有 18 筆，沒有目標站，也沒有受限列。詳情沒有顯示「候選限制」。還原後，41 次影片排名輸入均為 13 個內建站、共 18 筆，不含目標站。32 次音訊輸入均為 14 個內建站、共 19 筆，含目標站。音訊無法代證影片。先前的主機配對排除原因未確認，無法認定是特定 HTTP 錯誤或介面漏顯。

[建立候選清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/routing/candidate-planning.ts)時會先排除對該影片無效或不相容的主機。[畫面摘要](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/routing/route-projection.ts)只列出當前決策中的前五筆受限候選。[詳細狀態](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/ui/status-summary.ts)在清單為空時省略該列。另以既有 [UI 測試環境](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/ui/control-center-resources.ts)做兩個本機查證，從有該站的影片清單出發。直接停用時，決策含 16 筆候選，詳情列出該站「已在設定中停用」。以合成的 404 先排除該配對再停用時，剩 15 筆，沒有該列。兩案通過，僅說明顯示條件，不回填實站判定。

#### 起播與順播

從各段當時位置起播，約每 250 毫秒記錄一次。首筆前進從呼叫播放至首次觀察到位置和總畫格都增加，包含採樣等待。每段含起始值共採樣 241 次，另讀取結尾值。兩段的每次位置與畫格採樣都前進，沒有連續兩秒停滯、非預期暫停、尋位、變速、核心重載或媒體錯誤。

| 案例 | 首筆前進 | 實測時長 | 影片位置（秒） | 最大採樣間隔 | 總畫格增量 | 掉幀增量 | 結果 |
| --- | ---: | ---: | --- | ---: | ---: | ---: | --- |
| I-P1 · 1× | 287.3 ms | 60035.5 ms | 1591.004 → 1650.979 | 264.9 ms | 3,608 | 5 | PASS |
| I-P2 · 2× | 283.8 ms | 60026.3 ms | 2546.890 → 2666.849 | 265.5 ms | 7,195 | 3,638 | PASS |

2× 約前進 119.96 秒，本段沒有非手動跳位。播放器同段記錄 3,638 個掉幀，占總增量約 50.6%。順播判定只涵蓋進度與中斷，無法據此保證畫面流暢、判斷掉幀成因或認定舊跳位問題已修復。掉幀研究維持暫緩。

#### 拖曳與 100 毫秒提醒

以播放器可見進度條操作，四次均收到可信的按下、放開與原生尋位事件，腳本均接手該次拖曳。用放開時的緩衝範圍和原生尋位實際落點判定內外。下表時間從放開算起，約每 100 毫秒採樣。確認連續前進以原生 `seeked` 後位置和總畫格連續兩次增加為準，包含採樣延遲。

| 案例 | 緩衝範圍（秒） | 落點（秒） | 原生尋位完成 | 確認連續前進 | 放開後觀察 | 結果 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| I-S1i · 1× 內 | 1645.658–1725.006 | 1682.552 | 167.0 ms | 370.5 ms | 10010.3 ms | PASS |
| I-S1o · 1× 外 | 1682.681–1767.772 | 2538.555 | 1717.0 ms | 1844.0 ms | 10026.7 ms | PASS |
| I-S2i · 2× 內 | 2660.659–2745.750 | 2698.710 | 270.5 ms | 416.5 ms | 10028.9 ms | PASS |
| I-S2o · 2× 外 | 2710.713–2795.804 | 1367.764 | 1501.0 ms | 1703.4 ms | 10032.3 ms | PASS |

**I-R 提醒及補發判斷通過。** 下表除計時器本身的間隔外，時間均相對放開。腳本在處理原生尋位時排定檢查。到期時仍在尋位且沒有新影音派送才補發。兩次實際補發都有腳本執行點與對應的非原生 `seeking` 事件，每次拖曳最多補發一次。緩衝內外本身不決定是否補發。

| 案例 | 原生 seeking | 排定至到期 | 到期時刻 | 首次分段派送 | 補發時刻或略過原因 |
| --- | ---: | ---: | ---: | ---: | --- |
| I-S1i | 60.7 ms | 105.7 ms | 165.8 ms | 64.7 ms | 已有新分段 |
| I-S1o | 52.7 ms | 100.3 ms | 152.7 ms | 156.5 ms | 153.0 ms |
| I-S2i | 53.8 ms | 100.7 ms | 154.2 ms | 355.3 ms | 154.4 ms |
| I-S2o | 55.2 ms | 100.2 ms | 155.1 ms | 103.3 ms | 已有新分段 |

**試切與沿用證據不足。** 兩次緩衝外拖曳都進入選路比較，可試用的替代站都是零。四次均未記錄試切、升為主線、網站備站派送或核心重載。1× 緩衝外在原生尋位後 100.3 毫秒補發，再過 3.5 毫秒記錄到分段派送。2× 緩衝外在原生尋位後 48.1 毫秒已有派送。兩者都恢復播放，單次觀察無法推估補發節省的時間。

#### 紀錄完整性與清理

以不暫停程式的方式記錄事件及採樣共 4,421 筆，沒有溢出。Network 在設定還原期間曾有一次截斷，該段不能用於完整傳輸歸因。六個計時區段內均未截斷。事後按主機、區間長度與 10 毫秒內的送出時點核對，影片 78 筆、音訊 75 筆均唯一配對到完成的 HTTP 206 回應。1× 緩衝內另有兩筆中斷請求，缺少可配對的區間長度，不推定來源或取消原因。這些記錄無法證明每一筆資料均已解碼。

**E 清理通過。** 保持靜音並暫停，還原 1× 和原位置 1,405.000742 秒，核對原生讀值及播放器狀態。移除採樣、事件監聽、條件記錄點和靜音觀察器，釋放遠端物件並關閉除錯及網路觀察。確認唯一自有測試分頁已關閉。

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
