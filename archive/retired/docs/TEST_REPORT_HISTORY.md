# 歷史驗證報告

<a name="bilicdn_tw-v2118-release-verification--2026-10-11"></a>

# BiliCDN_TW v2.1.18 BR-09 修復與發布驗證 — 2026-10-11

基準 v2.1.17／`7ad32efb6fba09300f61c333812642efc6acb6f5`；保留原有未提交的驗收文件。**BR-09 修復與 v2.1.18 正式發布通過**：正式契約、整合 verify、Chrome 來源隔離、安全差異及公開更新產物核對全部完成。更新後完整 v2.1.18 執行本體及同片 Auto1／2 基本回歸通過，與原生來源因果矩陣分列。詳見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR09_FIX_REPORT.md)。

## 先紅後綠與自動驗證

| 項目 | 本輪實際結果 |
| --- | --- |
| 原五正式契約，修改來源前 | 2 fail／3 pass；原失敗紀錄保留 |
| 新增 BR-09 正式回歸 | 25／25 通過，由既有 application 明確登記 |
| application／adapters | 256／256、102／102 通過 |
| npm run typecheck | 通過 |
| npm run architecture | 44 個 runtime 模組通過 |
| npm test | 19 套件／741 項通過；0 fail／skip／todo／cancelled |
| npm run verify v2.1.18 | 退出 0；741 契約、確定性建置、語法、v2-only、封裝及校驗通過 |
| git diff --check／staged check | 發行提交前退出 0；後續純文件變更另重查 |

工具 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2。私有證據 `.work/functional-fixes/br09/2026-10-11-7ad32ef/` 保存 before-contracts、expanded-contracts、all-tests、typecheck、architecture 與原生來源矩陣。修復前紅燈不計入完整測試綠燈，正式套件不匯入調查目錄。

## Chrome 來源隔離

真正 Chrome 原生媒體／WAV Blob，在自有 iframe 分開核對實際 playbackRate 1／2；未知正值→0、未知正值、公用 seek 到 0 及未改變目標，每速各四項，共 **8／8 通過**。四項原生邊界另 **4／4 通過**。SDK／核心／時鐘為受控模型，媒體 getter 保持原生，並未以此宣稱安裝 singleton 故障驗收。較早未明確設 defaultPlaybackRate 的校準紀錄保留；最終採 `chrome-source-rates.json`。iframe、影片及 Blob 清理，沒有 CDN 探測或學習寫入。見 [瀏覽器紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.18_ACCEPTANCE.md)。

## 獨立安全差異審查

Codex Security `ad0243d6-46b4-4245-a78e-1a1e8cc58f9c` 於 **2026-10-10T19:07:25.298326Z** 封存，**3／3 來源／測試差異項、0 候選／0 發現**。覆蓋 PlayerAdapter 所有實際差異、25 案 fixture 及正式登記；獨立架構模型與 Recovery／Monitor／Routes／Vault／儲存／診斷邊界作支持，不宣稱全儲存庫審查。

凍結三檔 SHA-256 保存於私有安全摘要；後續版本／文件／產物變更與此範圍分列，發布前重查三檔雜湊。安全審查不包含於 verify，機器封存不公開個人絕對路徑。

## 發布與安裝判定

[v2.1.18 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.18) 於 **2026-10-10T19:13:23Z／2026-10-11 03:13:23（Asia/Taipei）** 發布。發行提交、發布時遠端 main 及 peeled tag 均為 **`1de7851a3ae5499423e34390dd0a7ebdc6f278bc`**；annotated tag ref **`6e9cd1fc334aa12193cca8cbbbe41f87618743d4`**。後续純文件提交使 main 前進，不改發行標籤與 Release 快照。

唯一附件 **BiliCDN_TW.user.js，334,747 bytes**；SHA-256 **`812fa114b1b99d0a38f4d1df9622bce416147b05c048693d68ce4b24b16831c9`**。**2026-10-10T19:13:46.8251059Z** 無認證公開 latest 下載核對 v2.1.18、大小、雜湊及完整產物相同（exact=true）。封裝時的 TEST_REPORT 保存發布前快照，不回寫。

發布後首輪 **19:14:49.220Z** 仍 exact v2.1.17 的不通過（版本前提）保留。使用者更新後，同一指定影片 **2026-10-10T19:17:48.347Z** 完整 v2.1.18 IIFE **328,497 字元**與發行本體相符，matchingScripts=1、無截斷／未讀事件。唯讀實際 Hook 閉包／prototype 查詢確認 Runtime／ControlCenter／PlayerAdapter 各 1；沒有新增公開橋接或更換控制器。

**新版正常 Auto1／2 基本回歸通過**：各自時間與影格前進、UI 暫停／恢復及公用 SDK 約 5 秒短 seek 後繼續播放，reloadCount=0／recovering=false／無 mediaError。1 倍初次速度由實際 SDK 設定（原 UI locator timeout 保留為工具紀錄），2 倍選單由真正 UI 選擇；兩速皆補齊 UI 暫停／恢復。短 seek 是實際網站 SDK，不冒充可信指標／鍵盤操作或故障中所有權矩陣。原缺陷的原生 Blob 因果矩陣仍是來源隔離；沒有在網站 singleton 製造完整未知目標歸零故障。

BR-01 v2.1.17 [整體不通過判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)保留，本輪不重跑全部 BR-01 或把其餘證據空缺當已修程式缺陷。

## 限制與歷史導覽

完全在兩次觀察之間完成、沒有 SDK 或媒體事件可見的原生位置往返，不能由有限採樣可靠辨識。未知目標只撤銷位置還原、不取得 userRevision、不延長原期限。Auto／ABR、15／30／15 秒、route／Vault 權限、影音隔離及 schema 2 保持既有契約；原 87.785 秒自然網路起因獨立未定位。

<a name="bilicdn_tw-v2117-release-verification--2026-10-11"></a>
<a name="bilicdn_tw-v2117-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2116-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2115-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2114-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>
<a name="歷史驗證導覽"></a>

- [v2.1.17 完整正文與最後二元判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2117-release-verification--2026-10-11)
- [v2.1.16 及更早完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)
- [BR-09 原始失敗報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.17_BR09_UNINITIALIZED_SEEK.md)

## 2026-10-11 換版保存：v2.1.17 完整正文及 BR-09 原失敗

以下保留換版前完整正文、原日期、數值、錨點、發布與安裝限制。換行依文件工具處理；原始位元組副本 SHA-256 `30e8496681b5235931ba0bef478bdb817def575bac2746a098e8a2a264ee2537` 另存本輪私有證據，不宣稱封存檔逐位元組相同。

<a name="bilicdn_tw-v2117-release-verification--2026-10-11"></a>
<a name="bilicdn_tw-v2117-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.17 修復與發行驗證 — 2026-10-11

**同版最後安裝判定：BR-01整體不通過，本輪判定完成。** [完整二元矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)記錄Auto2完整15／30／重載後15秒通過、單次實際重載及退出後不重試；Auto1完整期限與其他不通過項目的前提／證據原因分列。新版實際XHR與原生8／8對照通過，6／6自有描述子還原、訂閱／timer／攔截清理，123個已分類受控ID記憶體／持久零匹配。BR-09未修；本輪僅瀏覽器、文件及私有證據，不重新執行716套件或verify，不增加新的安全核准。下文是發布及較早續測的原始證據，未定用語只描述其當時狀態。

**同版續測新增未修復 P2 [BR-09](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.17_BR09_UNINITIALIZED_SEEK.md)：** 未初始化媒體的歸零目標可能被舊保存位置覆寫。獨立Node2 fail／3 pass，Chrome原生Blob來源隔離1個正確契約失敗／3個正常對照通過；不是正式716案例的重新執行或修復綠燈。來源、正式登記及Release未變，本輪沒有新增verify／安全核准。安裝版Auto1／2延遲子集与未定网站回退、完整矩陣剩餘範圍見[最新安裝紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.17_ACCEPTANCE.md#2026-10-11-續測與-br-09)。下文發布驗證保持原始事實。

基準 **v2.1.16／1e376978c757c0a1e622668fd04fdaad658dc7ef**，開始時工作目錄乾淨。本輪 v2.1.17 **修復、必要整合檢查、安全差異審查及 Chrome 來源隔離已通過，00:31:14（Asia/Taipei）正式發布；實際新版正常 Auto 1／2 倍及自有重載恢復取得部分通過，完整安裝驗收仍未完成**。修復 [BR-01 自有 reload 過渡與操作所有權](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)，不改 Auto／ABR、15／30／15 秒、重載額度、breaker、影音隔離及 schema 2。

## 修復前因果證據

實際 v2.1.16 PlayerAdapter.reload 的 Auto 1／2 倍受控 SDK 方法窗口均觀察到同步原生 pause、同一媒體 coreId=0，之後新核心初始化、自行整秒 seek 並 play。這是手動呼叫方法的語意校準，**沒有 Recovery token 或故障注入，不能算自動救援驗收**。Auto 2 首批 Network 截斷保留；Auto 1 另有完整連續方法窗口。BODY 可信 Space 的 pause／resume 已改變 paused，但 userRevision 都未改變。

新正式端到端六契約使用真正 Adapter／Monitor／Recovery／Runtime／Routes／Vault：修來源前 **3 fail／3 pass**。網站原先約 19～20 秒提前 pause／外部換核心仍只證明舊意圖撤銷，不能拿來宣稱完整逾時失敗或修改外部核心政策。原 87.785 秒自然網路起因保持待定位。

## 自動驗證與先行紅燈

| 證據 | 已保存結果 |
| --- | --- |
| 新紅燈前既有完整基準 | **637／637**；只代表 v2.1.16 基準 |
| 原正式六契約，執行期來源未改 | **3 fail／3 pass、退出 1**，sourceBefore／After 相同 |
| BODY 操作原 30 契約，Player 未改 | **10 fail／20 pass、退出 1** |
| 擴充 owned proof 紅燈 | **15 fail／28 pass**，含上述 30 項，不重複加總 |
| 方法邊界追加 | **3 fail／1 pass**：描述子／繼承清理、then getter 回傳相容 |
| 準備同步重入追加 | **3 fail／0 pass**：新使用者命令與舊讀取不得覆寫新 owner |
| 進度所有權追加 | **1 fail／1 pass**：已完成 seek 不算實際播放前進 |
| 終止後 SDK resume 追加 | **1 fail／1 pass**：同操作無進度不得重新建立救援 |
| Player 本輪局部修復 | 新增 **50／50** 正式案例；當次 adapters **102／102**、typecheck 及 diff 檢查通過 |
| application 最終交叉 | **231／231**，包括來源反證的正式修復契約 |
| 最終 typecheck／architecture | **通過**；architecture 檢查 **44 個 runtime 模組** |
| 最終 npm test | **19 套件／716 項全部通過**；沒有 only／skip／todo／cancelled 或預期失敗 |
| 最終 npm run verify（v2.1.17） | **退出 0**；完整契約、確定性建置、語法、儲存命名空間及封裝校驗通過 |
| 最終 git diff --check | **退出 0** |

修復前失敗是正確契約紅燈，不能加進完整測試通過。具名 node:test、testScope、FakeClock、deferred 與型別化 DOM／SDK 模型均在正式套件；沒有把調查目錄作測試輸入。Node 可信事件替身只建立派送模型，真正可信輸入另由 Chrome 驗證。

私有證據目錄 `.work/functional-fixes/br01-followthrough/2026-10-10-1e37697/`，包括 application/formal-red、progress-owner-red、late-sdk-resume-red、player/各階段紅燈與 evidence/CAUSAL_REPORT.md；`tests-final.txt`、`verify-final.txt` 保存最終整合結果。工具基準 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2。本輪最終結果為 716 項，不沿用 v2.1.16 的 637 項；發行產物與公開 latest 已核對，實際安裝結果另列。

## Chrome 來源隔離

首輪 `source/time-boundaries-first.json` 在自有 iframe 的合成媒體／FakeClock，**1 倍與 2 倍均符合** 14,999／15,000、29,999／30,000、重載後 14,999／15,000 ms；每段一次備援、一次重載、reload-timeout 釋放，後續三 tick 沒有再重載。沒有來源網路請求，非安裝 singleton，也不等於網站 Auto／ABR 端到端。

首輪 `source/restore-first.json` 發現：SDK 初始化 seek 後已有實際時間／影格前進，等待確認時再多一次路線備援。另一獨立反證發現第一個有效進度在 owned lease 到期前、第二個跨到期時會被舊 seekRevision 撤銷。**兩項同範圍缺口均已補正式契約並修復，最後來源矩陣通過；原未通過記錄保留。**

最後來源隔離 **22／22 通過**：**12 個控制模型、10 個真正可信輸入**。自有 iframe 使用合成媒體／FakeClock；真正可信 BODY Space、ArrowDown、指標、seek 及 editable 排除與模型結果分列。指標按住 31 秒是模型時間，不能計為安裝網站實際 31 秒故障窗口。原「owner-replace」預期經校準屬合法第一核心採用，該窗口不計失敗；以 `final-second-core` 驗證第二核心替換撤銷。不得把原生 SDK 手動方法窗口與 Controller 自動救援合併計分。

來源 bundle SHA-256 **`6c8d1caca5c0c1d23a406c5ec54b1dada4ddecde7b66106b8b05593cd938536e`**。最後清理讀回 timers=0、rootRemoved；自有來源分頁已關閉，127.0.0.1 驗證 helper 已停止。沒有安裝 singleton 或真 CDN 故障驗收，來源隔離不能替代新版安裝矩陣。

## 獨立安全差異審查

Codex Security 差異掃描 **`39e2743e-185d-4c7d-a04d-f6580e61385a`** 已封存：**11／11 檔案覆蓋、0 候選、0 發現**。範圍涵蓋 own reload／核心／使用者所有權、同步重入、授權／政策重查、晚到 Promise、可信輸入及方法／計時器清理；安全結果與 npm run verify 分開。

最終四份 runtime 雜湊與掃描時一致。宿主曾回報工作目錄變動，故不宣稱整體 snapshot 始終不變。三份版本 JSON 在掃描後更新為 v2.1.17，屬安全掃描外的版本變更，由主代理另行核對；配置後四份 runtime 雜湊再讀回一致。機器報告保留私有，不公開個人絕對路徑。既有 v2.1.16 安全掃描不作本輪結果。

安全宿主的 `codex_rollout` 工具統計涵蓋5個執行緒：total 16,413,173 tokens、input 16,348,140（其中cached input 15,788,416）、output 65,033（其中reasoning output 14,919）。快取數包含於輸入，不另加總；這是工具回傳的執行緒統計，不推算成單次掃描新增用量或費用。

## 發布與實際安裝驗收

[v2.1.17 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.17) 於 **2026-10-10T16:31:14Z** 發布，即 **2026-10-11 00:31:14（Asia/Taipei）**。發行提交及遠端 peeled tag 均為 **`1b87d3f759e479e67650e291b5a8d8f107102145`**，發布時遠端 main 相同；annotated tag ref 為 `87109266a5044055dffae653000f376ca6f0c80c`。

Release 唯一附件 **`BiliCDN_TW.user.js`，332,575 bytes**，SHA-256 **`4bb4601a91e5e752595a5a8ec1b4d8905036954f299d578ca93209c059ce6a06`**。**16:31:40Z** 無認證公開 latest 核對 v2.1.17、大小、雜湊及完整產物相符（exact=true）。v2.1.16 產物與 v2.1.17 發布前封裝快照不回寫；發布後現行文件提交可使 main 前進，發行標籤仍指向上述發行提交。

**16:32:42.615Z** 指定同片仍 exact v2.1.16 的原觀察保留。更新後 **16:34:48.957Z／00:34:48.957（Asia/Taipei）** 已核對 v2.1.17 實際完整 IIFE（329,134 字元）與 Release 執行本體相符，唯一 Runtime／ControlCenter；版本身分與公開下載核對分開取得。

新版已開始部分驗收，只使用指定風景影片 Auto 1／2 倍；完整狀態見 [v2.1.17 Chrome／Tampermonkey 驗收紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.17_ACCEPTANCE.md)。

| 實際新版子項 | 取得的證據與限制 |
| --- | --- |
| 正常 Auto 1／2 倍 | BODY Space 暫停／恢復、鍵盤短 seek 均取得新使用者修訂，後續時間與影格前進；沒有將正常 ABR 調整判成缺陷 |
| Auto 2 自有重載恢復 | 後段獨立停滯由 Recovery 自動 reload 一次，累計 reloadCount=1；同步 native pause／null 後接納標記核心、rate2／play、實際進度後 recovered。保存1516.967991，SDK新目標1516，Adapter.seek=0 |
| Auto 1 自有重載恢復 | 另一停滯由 Recovery 自動 reload 一次，累計 reloadCount=2；SDK新目標1836，未回寫保存1836.172853，rate1／play、實際進度後 recovered。直接方法／core事件有效；歷史 everDropped 與 Network 截斷不計完整故障時序 |
| 原 Auto 2 受控長窗口 | 網站先 pause／外部核心替換撤銷；之後一般播放及更晚自有重載分開，不回填完整15／30／post15。Network 未連續pump、未知分類放行及後段覆蓋缺口保留 |
| Auto 1 兩次12秒嘗試 | 一次未提交 seek，一次進度列 locator timeout；均不計受控延遲通過 |
| 最終清理／受控樣本 | 12／12 工具描述子持有且完整還原、timer清除、live XHR=0／observerFaults=0／held=0／patterns空；已知2,027 request ID記憶體／持久零匹配、unclassified=0，四分類hook持有。startup／challenge均0，historical everDropped保留，不補未知／未觀測歷史 |

以上沒有確認新功能缺陷，亦不等於 BR-01 全面結案。有效完整15／30／重載後15秒失敗釋放、12秒 video-only、真正 hidden、真正 pending singleton gate、新操作／晚到 SDK 完成及拒絕、生命週期／政策／影音隔離完整矩陣仍待取得。控制方法 Promise 邊界、原生媒體進度與學習零匹配分列；網站提前 pause／error／外部換核心、截斷窗口及缺少自然前提不能算完整通過。

私有安裝證據包括 `installed-v217-identity.json`、`installed-normal-auto2-*`、`installed-normal-auto1-controls.json`、`installed-auto1-sdk-followthrough.json`、兩個12秒窗口與 `installed-review/auto2-long-stall/`。觀察器單一游標、真正ID學習抑制及包裝所有權的限制保留，沒有修改產品 getter／clock／controller 製造前提。

`installed-cleanup.json` 保存 **16:56:37.369Z** 清理及原 postcheck 因錯讀 `deps.runtime` 的 TypeError；這是工具查詢錯誤，不刪除或冒充產品例外。`installed-cleanup-postcheck.json` 在 **16:57:30.601Z** 另行正確核對觀察器 entry 不存在、generation1／epoch0、Auto1／readyState4／paused=false／位置2225.339652。最後風景截圖 `installed-final-auto1.png` 的控制列隱藏，Auto／倍速由獨立 DOM 讀回支持。

<a name="歷史驗證導覽"></a>

## 歷史與剩餘限制

原自然網路原因、真背景工具限制、同片自然內容生命週期／實際 singleton gate 前提與其餘完整產品驗收仍獨立。沒有有效 cid 及共同路徑時維持保守重設。不能用無限制放行 paused、猜測 SDK 取整位置或延長所有 lease 來掩蓋所有權。

上一版完整正文逐位元組保留，原日期、錨點、發布校驗、部分安裝結果與 Network／observer 缺口不改寫。原 SHA-256 `829ec0af4b26d95be2f16176aaa816bc8cd645f3e32143a99a97863d35040228`，正文 11,474 bytes，歷史檔只新增、不刪舊內容。

<a name="bilicdn_tw-v2116-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2115-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2114-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>

- [v2.1.16 完整正文與部分安裝驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2116-release-verification--2026-10-10)
- [v2.1.15 完整正文與 BR-08 調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2115-release-verification--2026-10-10)
- [v2.1.14 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2114-release-verification--2026-10-10)
- [v2.1.13 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2113-release-verification--2026-10-10)
- [其餘歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

---

本文件於 2026-10-06 自 `docs/TEST_REPORT.md` 搬入 v2.0.2～v2.1.7 的十二個主要紀錄區塊，包括發行前模組化驗證。英文正文、順序、日期、數值與當時的 pending 敘述保留；僅按位置調整 Markdown 連結。原文的 current release、first section 等用語保留其原報告脈絡；歷史狀態只適用於記錄當時，不構成目前待辦。

現行入口：[最新版驗證報告](../../../docs/TEST_REPORT.md)、[文件索引](../../../docs/INDEX.md)、[工作狀態](../../../docs/TODO.md)。封存配置見 [封存索引](../README.md)。


## 2026-10-10 換版保存：v2.1.16 完整正文與部分安裝驗收

以下原文保留 v2.1.16 日期、原錨點、637 正式案例、發布校驗、部分安裝驗收及原始限制；「本輪未確認新缺陷」只描述當時的驗收範圍。後續 BR-01 自有 reload／BODY 操作因果複核及修復見 [最新版報告](../../../docs/TEST_REPORT.md)。歷史 Release 與安全封存不改寫。

<a name="bilicdn_tw-v2116-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.16 修復與發行驗證 — 2026-10-10

基準 **v2.1.15／f0c2d39**，開始時工作目錄乾淨。BR-08 完整拖曳契約已完成本機修復：進度列外層及其子節點取得立即保護，私有手勢核對指標／媒體／播放器／內容所有權；可信失焦與真正 hidden 在既有事件 guard 阻擋前通知 PlayerAdapter。Monitor 三個救援入口與 Recovery token 建立均拒絕 dragging，提交前重查最新資格。Auto、15／30／15 秒、重載額度、breaker、影音隔離、公開 API／應用層快照與 schema 2 保持原契約。

**BR-08 修復與 v2.1.16 發布完成；正式／安全／Chrome 來源隔離及公開產物核對通過。新版完整本體與 singleton 已核對，Auto 1／2 倍拖曳保護、正常播放及約 12 秒延遲恢復取得安裝證據；BR-01 完整安裝矩陣仍未完成。** 詳見 [修復對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR08_FIX_REPORT.md)、[新版安裝矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.16_ACCEPTANCE.md)。v2.1.15 原失敗及歷史 Release 保留，不將舊版或模型結果計為新版安裝通過。

## 自動驗證與先行失敗契約

| 項目 | 結果 |
| --- | --- |
| 原七個正式契約，未改執行期 | **3 fail／4 pass、退出碼 1**；原紅燈與來源 SHA-256 另存，不計入通過 |
| 擴充 application 紅燈 | 28 個：21 fail／7 pass；最終 controls 同步重入補充為 2 fail／0 pass |
| adapters 紅燈 | 25 個：16 fail／9 pass；早期指標重入補充為 2 fail／2 pass |
| 最終 BR-08 正式案例 | **63／63 通過**：application 34、adapters 29；原七個包含於其中，不重複加總 |
| typecheck／architecture | 通過；**44 個執行期模組** |
| npm test | **19 套件／637 個正式案例通過**，無 only／skip／todo／cancelled／預期失敗 |
| 最終 npm run verify（v2.1.16） | 通過：637 案例、確定性建置、語法、v2-only、暫存封裝 checksum |
| git diff --check | 通過；發布文件整理後再核對 |

具名契約由既有 application／adapters 明確匯入 functional-races/br08.ts／br08-player.ts，使用 testScope、FakeClock、deferred 及型別完整的指標／事件邊界。closest 只搜尋祖先；可見性整合包含真正 VisibilityAdapter guard。正式測試不匯入 .work/。其他套件與 BR-02～07 交叉回歸包含於全套，沒有另增測試登記。

證據目錄 .work/functional-fixes/br08/2026-10-10-f0c2d39/；初始提交 f0c2d39fc9af64eecdc67b2b734b956905bae482，Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2。無效的多套件 CLI 呼叫退出碼 2 單列，不算測試失敗或通過。紅燈、局部綠燈、整合與最終版本 verify 分開保存。

## 獨立安全差異審查

最終 Codex Security 差異掃描 **25cfd1fe-bfd4-425c-a105-2976799c04b8** 已於 **2026-10-10T12:54:19.753947Z** 完成、封存並讀回。不可變快照摘要 eb363339baed391b074ba8ab6e995e058c7ec69d72cf205c1780ac06b3b7ca0c，**14／14 差異面完整覆蓋、0 可報告發現、無未處理候選或延後面**。兩個獨立工作者分工來源／測試，主代理核對版本設定、架構及相關授權／生命週期邊界。三項 preflight 通過；Daybreak Blue granted，模型 gpt-6.1-sol／ultra。

涵蓋可信輸入、同步重入、通知／手勢與恢復所有權、清理、資料輸出。政策 resolver 誤報既有根目錄不存在；直接讀 root SECURITY.md 並確認沒有巢狀政策後完成。保留既有 VisibilityAdapter 描述子還原限制，不宣稱本輪擴修。最終六份封存檔逐檔 SHA-256 相同匯出至本輪 security/final/；封存原件不修改。

較早的 9c437e78-50d0-4748-aba5-7d500aed2a4a 掃描已完成，但其後追加早期指標重入防護，**不是最終差異核准**；上列第二次完整掃描才對應最終來源。安全審查與 verify、瀏覽器證據分列。

## Chrome 來源隔離

最終修復來源在 Chrome 自有 iframe 取得 **31 個有效通過、0 有效失敗**。原始記錄共 33 份，2 個輸入校準窗口無效並明列理由，不加總通過。Debugger 完整已載入 bundle SHA-256 為 9c77ba0fa7bf7c5f0283f78e8d7f00ebe48d15dddf23d91796e56be0372bf0f1，與本機建置相同，沒有截斷。

真正可信滑鼠／觸控涵蓋 wrapper 自身／子節點、inner、舊版、slider、區域外排除；1／2 倍模型按住 31 秒無救援，放開位置 0 重新取得精確 15／30／15 秒並觀察三 tick 不重試；冷起播按住不消耗嘗試，釋放沿用原 firstMediaAt；舊 token 撤銷、雙指標取代與舊指標釋放、真正 lostpointercapture、原有 blur guard 前通知及失敗 listener 隔離、放開移出命中區與所有權替換。

媒體與 FakeClock **僅在自有 iframe**；Route／Measurement 使用受控介面，沒有 GM、學習資料或真實 CDN 探測。這是修復來源組合，不是網站 Auto／ABR 或安裝 singleton。真正 hidden、任意同步 getter／nested 邊界的完整證據仍為正式契約，沒有冒充現場通過。兩個無效校準分別為第一次 CDP touchEnd 結束錯誤指標與滑鼠未產生捕捉遺失前提；真正雙觸控及可信觸控 lostcapture 的新前提案例通過。

清理核對 timer 0、subscription 0、方法及 hidden／visibility 描述子還原、自有 DOM／API／iframe 移除、來源分頁關閉、本機伺服器停止。私有 source/chrome-results.json、chrome-summary.json、chrome-loaded-identity.json、chrome-proof.png 分列結果、身分與清理；不代表安裝版故障過濾／樣本清理。

## 發布與安裝版

v2.1.16 於 **2026-10-10T13:05:38Z（Asia/Taipei 21:05:38）** [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.16)。發行提交／peeled tag `ff0cb07063032aeb49a9e52ccc630685bec46cf8`，標籤物件 `0dc8c0590ad3a63282c029fdc0d2e3ab56c1bbbe`；發布時遠端 main 一致。唯一附件 `BiliCDN_TW.user.js`，**320,794 bytes**，SHA-256 `5eaeb8444503886244b06f81cb24a81081720a0ea5dcb978c284c776eb05e8d4`。**13:06:11.073Z** 無登入公開 latest 讀回版本、大小與雜湊匹配。發布後文件更新不改發行標籤或 Release 快照。

[新版安裝矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.16_ACCEPTANCE.md) 於 **13:11:07.331Z** 核對已載入的完整 body 與 v2.1.16 匹配、沒有截斷，ControlCenter／Runtime 各 1，實際 Fetch／XHR hooks 與共用控制器／ID 來源一致。只用指定風景影片 Auto 1／2 倍；每次同片刷新重新取得身分。

| 新版實際安裝項目 | 證據與結果 |
| --- | --- |
| wrapper／inner × Auto 1／2 | 四窗主連續記錄 32.116～32.212 秒；初始 nonpaused seeking／低緩衝，已命中手勢全採樣 dragging=true，無新增 route／core action，reloadCount 0，可信釋放 false |
| 正常播放／暫停恢復／短 seek | 1／2 倍分開，實際時間與影格前進、無核心重載；正常 Auto 解析度變化不列缺陷 |
| 約 12 秒 video-only | 1 倍窗口 hold 12.215 秒＋20 秒連續尾段，2347.898058→2361.768725 秒／24540→25439 影格、healthy／recovered；2 倍 hold 12.129 秒＋15 秒連續尾段取得進度、獨立後續觀察 recovered；audio 通行，各有一次合法 15 秒備援、兩窗重載 0 |
| 學習與記錄完整性 | 主窗口沒有截斷／dropped／pump errors；四拖曳窗確認 IDs 24／24／24／12，延遲窗累積 10，memory／persisted 0 匹配、unclassified 0；沒有受控 startup／challenge 工作，不冒充真 gate 樣本驗收 |
| 既有原線對照控制 | false→true→false 精確復原、generation／epoch 不變、播放時間前進／重載 0；無有效 token，不計帶動作政策撤銷 |
| 實際 XHR／原生 Blob 對照 | **33／33 對通過**、66 次執行／588 完整事件；BR-02 原生所有權、例外、同步／終止事件重入及 text/json 子集；首次 32／33 的原生同錯測試期待校準保留，非產品缺陷 |
| 最終工具清理 | 14:09:11.153Z body／singleton／共用控制器再核對；patterns 空、held 0、方法完整描述子還原、timer／live XHR observers 0、observer 遮蔽移除；10 個受控 IDs 記憶體及持久零匹配，設定精確復原 |

四拖曳窗網站在約 19～20 秒 paused／外部核心替換，不能計完整 30 秒重載與重載後 15 秒退出。前三窗 32 秒後有 42～50 秒 Network 讀取空檔，不宣稱整段持續處理；第四窗 12 個 start 中只保存 11 個腳本 completion，最後一筆以原生 Network canceled 收束，不補造腳本事件。2 倍延遲的首次進度與後續 recovered 間 Network 空檔 73.179 秒、重接首批 truncated=true，僅後續獨立媒體狀態可用，不計完整連續窗口。詳列原始檔、逐窗限制及清理於安裝矩陣，不因工具清理倒寫歷史缺口。

<a name="歷史驗證導覽"></a>

## 剩餘限制與歷史

BR-08 修復與發布完成，安裝矩陣已有上述部分通過。13:07:51.193Z 更新前舊版身分仍保留於 installed/update-prerequisite.json；13:11:07.331Z 起使用實際新版計分，兩者分列。完整 15／30／15、新操作／晚到 SDK 與位置還原、帶 token 的生命週期／政策／影音隔離仍待有效前提。真正背景工具阻塞，原生 hidden=false 不算背景；實際 singleton gate 因網站顯式 XHR timeout 而 skipped，不能算 BR-04／05 pending gate。網站提前 pause／error／外部換核心、事件截斷或缺失只證明列明的撤銷，不算完整期限，沒有新前提不重複同樣失效窗口。原 87.785 秒自然網路起因、缺少有效 cid 且無共同路徑時的保守重設及其他產品完整驗收仍獨立。本輪安裝窗口未確認新功能缺陷。

另有一次 Auto 新表示附近位置 2913.218677→0.307 秒的未定位觀察，距原線對照復原 174.648 秒，沒有新腳本恢復／重載、core 或 epoch 改變。這不是已證實政策／腳本缺陷，亦不能用即時模式旗標復原代替完整播放相容。長時間後 observer 採樣達 2000 列上限，淘汰旗標為 true，關鍵事件仍保存；因果及 Network 缺口在安裝報告明列，不補算整段完整觀察。最後清理的 Network readback 截斷亦保留，不能回填先前時序。Blob 原生對照的資源清理與安裝故障觀察器清理各自保存，虛擬政策／媒體歸因／pending gate／cid 等子項沒有因此通過。

<a name="bilicdn_tw-v2115-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2114-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>

- [v2.1.15 完整正文與 BR-08 原始調查追加](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2115-release-verification--2026-10-10)
- [v2.1.14 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2114-release-verification--2026-10-10)
- [v2.1.13 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2113-release-verification--2026-10-10)
- [其餘歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

---


---




## 2026-10-10 換版保存：v2.1.15 完整正文與 BR-08 調查追加

以下原文保留 v2.1.15 日期、原錨點、發布讀回及原始失敗；「BR-08 未修復」僅描述當時。現行修復與發布狀態見 [最新版報告](../../../docs/TEST_REPORT.md)。

<a name="bilicdn_tw-v2115-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.15 修復與發行驗證 — 2026-10-10

基準 **v2.1.14／9d98d09**。本輪修復 BR-07：網站右方向鍵在可信 keyup 派送才尋位，原 keydown 候選已失效，導致新命令沿用舊救援期限。PlayerAdapter 改為分別觀察 keydown／keyup，每次可信派送中的實際新 seek 取得一次使用者修訂；重複觀察去重，不建立按住狀態或延遲關聯窗口。Auto、15／30／15 秒、BR-01～06、schema 2 及公開 API 保持原契約。詳見 [修復對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR07_FIX_REPORT.md)。

**BR-07 修復與 v2.1.15 發布完成；實際安裝版已有部分通過，新增 BR-08 未修、完整 BR-01 未結案。** 正式契約、最終 verify、獨立安全差異及 Chrome 來源隔離通過，發布時遠端 main／標籤／唯一附件與公開 latest 核對完成。使用者更新後，11:04:00Z 完整 v2.1.15 執行本體匹配、singleton 1；正常 Auto 1／2 倍鍵盤及新 15 秒寬限有證據。續測確認 [BR-08 進度列外層拖曳漏辨](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md)，依新缺陷報告退出條件收尾，沒有擴修或宣稱全面驗收。原 v2.1.14 及更新前中途觀察保留。

## 自動驗證

| 項目 | 本輪結果 |
| --- | --- |
| 原五正式契約，修改執行期前 | **2 fail／3 pass，退出碼 1**；保存原紅燈紀錄，不計入通過 |
| 最小修復後原五契約 | **5／5 通過** |
| 擴充鍵盤／派送／控制器回歸 | **BR-06／BR-07 100／100**，分別 40／60 個正式案例 |
| typecheck／architecture | 通過；**44 個執行期模組**架構檢查通過 |
| npm test | **19 套件、574 個正式案例通過** |
| verify（升版前） | 通過；設定版本 **v2.1.14**，包括全套、確定性建置、語法、v2-only 及暫存封裝 checksum |
| verify（最終 v2.1.15） | 通過；574 案例、確定性建置、語法、v2-only 與 checksum 均通過 |
| diff check | 發布後文件差異檢查通過；13 份現行文件／新報告的 278 連結及 33 顯式錨點核對無錯誤，未新增執行期測試宣稱 |

正式回歸沿用 application 明確匯入的 functional-races/br06.ts；不匯入調查目錄，也不新增測試登記。替身分開建模事件種類與網站提交階段；可信事件模型不能替代 Chrome 原生輸入。最終正式執行不得留下 only／skip／todo／cancelled／預期失敗。

新證據目錄：.work/functional-fixes/br07/2026-10-10-9d98d09/。開始時提交 9d98d09d86f2a719556efccb7852c2e0e62d751e、工作目錄乾淨；Node 26.8.1／npm 11.19.0。原紅燈、最小修復、100 個鍵盤契約、整合 574 個及 verify-preversion 分開保存，沒有 only／skip／todo／cancelled／預期失敗。

## 獨立安全差異審查

Codex Security 差異掃描 **3e3d133e-7f39-4bf8-a0ba-d22d188a639a** 已於 **2026-10-10T10:51:13Z** 封存並讀回，兩個來源／測試差異檔及相關所有權邊界完整覆蓋，**0 可報告發現、無未處理候選**。三項 preflight 通過，Daybreak Blue granted；模型 gpt-6.1-sol／ultra，獨立審查約 10 分鐘。涵蓋可信派送、重入、腳本來源抑制、生命週期／動作所有權、清理及資料輸出。政策 resolver 誤報既有根目錄不存在，直接核對可讀 root SECURITY.md 且無巢狀政策後完成，不構成差異覆蓋缺口。封存原件不修改，逐檔雜湊相同的匯出位於本輪私有 security/。安全與 verify 分列，沒有宣稱安裝版通過。

## Chrome 來源隔離與安裝版

Chrome 修復來源隔離 **40／40 個有效案例通過**：真正可信 keydown／keyup、BODY／播放器焦點及 Auto 1／2 倍模型、八種 keyup、直接／停止傳播尋位、keydown／keyup 各自新 seek、位置 0、排除／方法相容、腳本還原、Event.NONE 延後及合成輸入、15／30／15 精確邊界與失敗後不重試。使用自有 iframe 的合成媒體／FakeClock，沒有修改網站 getter／控制器，不代替實際 Tampermonkey singleton。

`source/chrome-results.json` 共 42 份記錄，40 份有效 pass=true；初始校準觀察及 timer 尚未完成的無效觀察不列通過，後者已由 timer 收束的有效列替代，沒有確認新缺陷。800 ms 持鍵只產生 keydown／keyup 兩事件，**未證明原生 auto-repeat**；IME、nested 派送及媒體／播放器替換仍為正式模型證據，未宣稱完整 Chrome 覆蓋。清理後 browser／synthetic timer pending 均 0、seek／reload wrapper 已還原、自有 root 移除、iframe 殘留 0。

[v2.1.15 安裝矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.15_ACCEPTANCE.md) 已取得實際完整 body／singleton 1；317,487 bytes 與公開 Release SHA-256 一致。更新前 10:59:19Z 仍 v2.1.14 的紀錄 installed/update-prerequisite.json 保留為歷史中途觀察，使用者完成手動更新後重新取身分，沒有操作或繞過擴充介面。正常 Auto 1／2 倍 BODY／播放器 Right／Left 各新增一次 userRevision，播放／暫停恢復有實際時間及影格進度；1 倍最後一次 player Left 保存時仍 seeking，未補算 settled。

約 12 秒 video-only 窗口，1／2 倍的實際 seek→release 為 12.075／12.169 秒，首次有效進度 17.863／21.985 秒；各一次合法 video fallback、核心重載 0、audio 通行。故障舊段後新可信 Right keyup，1／2 倍在新操作後 15.427／15.310 秒各一次備援；2 倍 30.309 秒一次自有重載。1 倍網站先外部換核心，2 倍重載後 paused，均未形成完整重載後 15 秒無進度退出／不重試前提。實際 BR-02 Blob／native 與本地 HTTPDNS 拒絕所有權子集通過；BR-03 及共用 startup gate BR-04／05 待驗收（實際 startup.state=skipped、reason=preflight-skipped:xhr-explicit-timeout、candidates=0、delayed=false；沒有重建 gate）。晚到 SDK 由網站先換核心、尚未到實際方法回傳；真正 hidden 387 採樣皆 false，必要前提未形成。

**新 BR-08，P2、未修復：** 10 px 功能性 wrapper 外圈未命中 4 px inner selector，可信按住期間 dragging=false，15.079 秒啟動一次影片備援；inner 故障按住超過 16 秒保持 dragging=true 且無動作。私有七個正確契約 **3 fail／4 pass、退出碼 1** 是未修來源的缺陷證據，與發布前 **574 正式通過**分列；30 秒拖曳重載僅模型證據，未宣稱現場成立。

最終 installed/final-cleanup.json 讀回 107 受控 IDs 記憶體／持久匹配前後皆 0、相符活 XHR 空、自有 observer／pointer／SDK API 已移除、send／證據包裝已還原、自有 iframe 0、held requests 0／patterns 已清，Network／Debugger／Runtime 觀察已關閉。SDK 繼承方法的工具草稿遮蔽另已清理，hasOwnReload=false／方法等於原型；未列為產品缺陷。清理前 Auto 2 倍實際 1979.88 秒／35714 frames；交接由網站原生控制暫停於 **2042.773843 秒、Auto 1 倍**。最終事件對帳有 98 starts／96 completions，11 IDs 缺 completion（9 無 start、2 有 start），不能宣稱 107／107 傳輸完成；歷史捕捉缺口未由最後活請求空值重建。晚到 tail 的截斷不作完整期限證據。

## 發布與公開更新核對

v2.1.15 於 **2026-10-10T10:57:18Z（Asia/Taipei 18:57:18）** [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.15)。發行提交／peeled tag `3f7c73335a58dd89d4bc8a4209b7ecf3c70acaf8`，標籤物件 `d838c3a804d4a5a55f4b7b931cdaf15f8476b745`；發布時遠端 main 一致。唯一附件 `BiliCDN_TW.user.js`，**317,487 bytes**，SHA-256 `affedbeef854462c60fd5fd68947fc4c37ef7ddb7bd2922e72fed6cca6b342bf`。**10:57:38Z** 無登入公開 latest 下載核對版本、大小及雜湊全部匹配，更新網址維持原位。發布後補驗收文件不改寫發行標籤或 Release 快照。

<a name="歷史驗證導覽"></a>

## 剩餘限制與歷史

每次 keydown、repeat 或 keyup 若各自造成新 seek，各自取得一次身分；沒有實際位置變化則不計數。同一派送結束後的 Promise／timer／網站重試不取得使用者身分，網站／Auto 的單純 seekRevision 重綁仍保留期限。pendingSeek 保守抑制腳本還原；無法可靠辨識來源時撤銷過期還原，但不猜測新使用者命令。

工具截斷、網站提前 pause／error／外部換核心只證明相應撤銷，不計完整逾時通過。原 87.785 秒自然網路起因、沒有有效 cid 或共同路徑的保守重設及其他產品完整驗收不因此結案。

<a name="bilicdn_tw-v2114-release-verification--2026-10-10"></a>
<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>

- [v2.1.14 完整正文與 BR-07 調查追加](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2114-release-verification--2026-10-10)
- [v2.1.13 完整正文與 BR-06 調查追加](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2113-release-verification--2026-10-10)
- [其餘歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

---

## 2026-10-10 換版保存：v2.1.14 完整正文與 BR-07 調查追加

以下原文保留 v2.1.14 的日期、原錨點、發布讀回、安裝失敗與限制；「BR-07 未修復」只描述當時。現行修復與發布狀態見 [最新版報告](../../../docs/TEST_REPORT.md)。

<a name="bilicdn_tw-v2114-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.14 發行驗證 — 2026-10-10

基準 v2.1.13／45a442071c93f20fa7aeb7dcecfb67c6ba66f526。本輪修復 BR-06 同一 keydown 派送內的鍵盤 seek 所有權；Auto、15／30／15、BR-01～05、schema 2 不變。**v2.1.14 已發布並核對實際安裝本體；右鍵 keyup 提交入口確認 BR-07，安裝版驗收未通過，完整 BR-01 未結案。** [修復對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR06_FIX_REPORT.md) 與 [BR-07 詳細報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md) 分列原驗證範圍及新證據。

## 自動驗證

Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。原五正式契約先得到 2 fail／3 pass、退出碼 1，保存未修來源紀錄。最終 BR-06 40／40，全套 19 套件／514 正式案例，44 執行期模組與 43 非入口匯入純度通過；typecheck、architecture、npm test、verify、diff check 已通過。版本遞增後的最終 verify／封裝與 checksum 紀錄另存。沒有 only／skip／todo／cancelled／預期失敗。證據位於 .work/functional-fixes/br06/2026-10-10-45a4420/。

Node EventTarget 派送邊界與 Chrome 不同，替身已明確建模，校準失敗輪保留而不計入通過。正式 suite 不匯入調查目錄。原始 v2.1.13 未提交驗收文件已保留，上一版 TEST_REPORT 完整原文加入歷史報告。

## 獨立安全差異審查

Codex Security 60289fdb-632c-49af-9c37-e55c21464f59 已封存：7 個變更來源／測試檔完整覆蓋、0 可報告發現、0 未決候選。Digest：codex-security-snapshot/v1:sha256:dfa2dc8b2b4d27a3c3cc6b6910910255ee3d9757adfcb4b8de2a915ca4925028。獨立架構複核確認可信同派送關聯、媒體／生命週期、真正可見性、路線／核心／token 與清理控制。Windows 政策 resolver 失敗，根 SECURITY.md 已手動解析，沒有其他嵌套政策。來源保持受審 SHA-256；之後版本／文件變更不屬該安全快照，由主代理另核對。插件報告累計度量 5,628,537 tokens，含 5,312,128 cached input、3 threads；不是本次新增推理用量。與 verify 分開，不能擴大為全產品無漏洞保證。

## Chrome 來源隔離

15／15：真正 trusted BODY 按鍵、監聽器間原生 microtask（eventPhase 1）保留候選、1／2 倍模型的 15／30／15 邊界與不重試、直接 seek、停止傳播、Home 到 0、editable／Ctrl／合成／忽略／例外／腳本還原／hidden／lifecycle／派送後 timer 排除。使用修復来源、合成 media 狀態与 FakeClock；**不是網站 30 秒故障或實際 Tampermonkey singleton 驗收**。所有合成 getter 僅在自有 iframe；網站 getter 未修改。iframe／計時器／監聽器已清理，指定風景片主頁一個 video，來源 raw JSON 與截圖另存。

## 發布與安裝版

v2.1.14 已依 AGENTS.md 常設授權封裝／提交／推送／正式 Release，只附 BiliCDN_TW.user.js。發布時公開 main／peeled tag／唯一附件／latest 版本、大小與 SHA-256 讀回完成，數值見下方發布紀錄。後續驗收文件提交不改版本標籤或發行產物。

實際新版 body／singleton 已核對，Auto 1／2 倍完整矩陣見 [安裝驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.14_ACCEPTANCE.md)。正常播放、左鍵與短 seek 有通過證據；右鍵未取得新期限。重載後完整 15 秒無進度、不重試、故障新操作、真正 hidden、晚到 SDK 邊界與交叉失效／影音隔離仍待有效取證；網站提前 pause／error／外部換核心只證明撤銷。

## 剩餘限制與歷史

沒有派送期間可觀察 seek 的鍵盤命令不猜測使用者歸因；派送後網站重試保留期限，只撤銷舊還原。既有外部核心因果觀察限制、原 87.785 秒自然網路原因與其餘產品完整驗收不因此結案。沒有有效 cid 或共同路徑的同片仍保守重設。持久鍵、公開 API、依賴與更新 URL 不變。

<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>

- [v2.1.13 完整正文與 BR-06 調查追加](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2113-release-verification--2026-10-10)
- [其餘歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

## 2026-10-10T07:55:30Z 發布讀回

**BR-06 修復與 v2.1.14 發布完成。** 發布提交／peeled tag 056d1a4a9607ed8e96dda45880ec4f82522230a2，遠端 main 核對一致。唯一附件 BiliCDN_TW.user.js，317,276 bytes；無登入公開 latest API／下載核對 2.1.14、大小及 SHA-256 fc2a38d182fd94b3c2ffc786510e858f99f41d702ed279a6c88da7edc0d6c02a，2026-10-10T07:56:00Z 完成。最終 v2.1.14 verify／封裝／提交差異檢查均通過。提交前新契約檔尾空白另清理，不改受審執行期；該非語意測試空白差異與版本／文件在原安全快照之外。既有 Release 快照與原調查保留。

GitHub CLI 一般沙箱讀不到有效 keyring，提升至系統金鑰圈後已核對有效登入並正常發布。發布初期 Chrome 仍完整載入 v2.1.13；工具禁止擴充功能頁面，沒有操作或繞過。使用者手動更新後，07:59:37Z 已核對 v2.1.14 完整執行本體、singleton 1，重連後亦再核對；安裝前提已成立。

## 2026-10-10 安裝續測：BR-07 已重現、未修復

實際指定風景片 Auto 1／2 倍，右方向鍵於 keyup 才改變位置，原 keydown 已為 phase 0，userRevision 不變。新右鍵後 6.995／7.673 秒便備援，1 倍 21.994 秒重載；左鍵於 keydown 更新一次修訂作正常對照。有效故障窗口未截斷；舊 2 倍游標與重跑更晚收尾的淘汰尾段不作完整逾時證據。詳細前提、時序、根因及修正方向見 [BR-07](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md)。

本輪私有正確契約 **2 fail／3 pass，退出碼 1**，明列為缺陷證據；私有 TypeScript 檢查通過。既有正式 BR-06 **40／40** 再跑通過，但模型把左右鍵都放在 keydown，沒有覆蓋真實右鍵入口。沒有修改執行期或正式測試，沒有重跑或宣稱新的全套 verify／安全掃描；前述 514 案例及 15／15 來源隔離保留發布時範圍。

兩輪請求、攔截、觀察器、包裝與計時器已清理；172 個保守收集 ID 及重跑 41 個受控 ID 的記憶體／持久樣本匹配均為 0。依批准計畫交付新缺陷報告，不自動擴大修復。BR-01 完整矩陣與原自然網路起因仍未結案。

---

## 2026-10-10 換版保存：v2.1.10 完整正文與 BR-03 本機交付

以下全文保留換版前固定入口的版本、日期、原錨點與限制；「未發布」只描述當時。現行發布狀態見 [最新版報告](../../../docs/TEST_REPORT.md)。

<a name="br03-local-fix-verification--2026-10-10"></a>

# BR-03 本機修復驗證 — 2026-10-10，未發布

基準 `c836a17818cd4ae86195e41b1e1c0933cff8cab0`，設定版本仍為 **2.1.10**。BR-03 已改用請求所屬 cid 優先、有界父目錄集合備援；相同清單排列不再誤增 epoch，真正換片仍同步撤銷舊工作。完整來源／案例對照、原始紅燈紀錄、重跑入口與限制見 [BR-03 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR03_FIX_REPORT.md)，目前工作見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

| 驗證 | 本輪結果 |
| --- | --- |
| `npm run typecheck` | 來源／測試通過 |
| `npm run architecture` | 44 個執行期模組通過、無循環 |
| `npm test` | 19 套件、382 個具名案例通過；新增 43 個，沒有 only／skip／todo／cancelled |
| `npm run verify` | 382 案例、43 個非入口匯入純度、確定性建置、語法、v2-only 與暫存封裝校驗全部通過 |
| 獨立 Codex Security | `a9c3fb49-d46b-4a8e-81ee-29856ab3e908` 完成封存；14 個變更來源／測試檔完整覆蓋，0 可報告發現、0 待驗證候選 |
| Chrome 修復來源隔離 | BR-03 31／31、BR-02 相容性 31／31；成功輪 Request 事件未截斷，hooks restored；工具失敗輪作廢並另列限制 |
| Chrome 既有安裝版 | 指定同片暫停／續播、4K↔1080P、獨立 seek 正常，恢復 4K 並暫停；這是舊 v2.1.10，沒有安裝 BR-03 修復 |
| 文件／差異檢查 | 連結、錨點、`git diff --check` 與來源／Release 雜湊結果保存在本輪證據目錄 |

證據保存於 `.work/functional-fixes/br03/2026-10-10-c836a17/`。Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2，無工具版本變更。修復前的原四契約 2 通過／2 失敗、擴充失敗結果均單獨保存，不混算通過。安全快照 digest 為 `codex-security-snapshot/v1:sha256:31543372cedbba943e0f4de533b3d34d68790794e4c471de11ee123284685033`；安全封存後只補交付文件與重跑說明，受審來源／測試保持雜湊一致。

**沒有提交、推送、升版或發布；Tampermonkey BR-03 修復版仍待驗收。** schema 2、持久鍵及既有 Release 不變。沒有有效 cid 也沒有共同路徑時仍保守重設。BR-01、真正 startup gate 與 R04 完整故障隔離未結案；來源隔離或短程播放不能替代安裝版矩陣。

以下完整保留 **v2.1.10 發布及修復前驗收正文**；其中「BR-03 尚未修復」「本輪僅文件」均指原日期的那次工作，不描述上方本機修復。版本未變更，因此未搬移本版正文；Release 快照不回寫。

---

<a name="bilicdn_tw-v2110-release-verification--2026-10-09"></a>

# BiliCDN_TW v2.1.10 發行驗證 — 2026-10-09

本版從 `b177f76b824b3ef2027023afd933a252939d1ca5` 修復 BR-02 XHR failed open 所有權問題。使用者在完成本機修復後授權推送更新，本版已於 2026-10-09 20:58（Asia/Taipei）發布；標籤對應提交 `49995fbc29ee638739487b3a27aa5c4a662a8741`，公開 latest 下載校驗一致。完整變更與契約見 [BR-02 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR02_FIX_REPORT.md)，現行工作見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 修復與相容性

open 先完成一次參數轉換，暫存新 metadata 供同步回呼使用。原生成功後才撤銷舊所有權；失敗時只還原仍由候選持有的物件，較新的巢狀請求不被覆蓋。舊監聽器先驗證身分，避免事件及觀察污染。Chrome 非法 Window 同步選項造成 UNSENT 時，只重新準備尚未原生送出的 waiting 請求，保留選項／headers 並重查政策；已送出工作不重播。

只新增內部狀態，未新增公開 API、設定或持久欄位。schema 2、Vault 唯一授權、嚴格影音隔離、Fetch 單讀取器及 Worker 不介入保持原狀。BR-01 畫質切換停滯沒有併入本修復。

## 自動發行驗證

工具版本：Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。v2.1.10 已通過獨立 typecheck、architecture、npm test 與完整 verify，所有命令退出碼為 0。

| 命令 | 結果 |
| --- | --- |
| `npm run typecheck` | 來源及測試通過 |
| `npm run architecture` | 43 個執行期模組通過，無匯入循環 |
| `npm test` | 19 個套件、339 個具名案例通過；新增 40 個 BR-02 契約，native-transport 共 89 個 |
| `npm run verify` | 型別、架構、339 案例、42 個非入口模組匯入純度、確定性建置、語法、v2-only 及暫存封裝校驗全部通過 |

沒有 only、skip、todo 或 cancelled。失敗契約先於來源修復建立，修復前 77 個傳輸案例中 17 個失敗，Chrome UNSENT 邊界也先建立失敗證據；紅燈紀錄不計入通過。發行證據另存本機 `.work/release-v2.1.10/`。

## 獨立安全審查

BR-02 固定差異的 Codex Security 掃描 `574bdde1-ec2c-470e-8119-23423ff96a1e` 已封存，兩個來源／測試檔完整覆蓋，0 個可報告的新安全發現、0 個待驗證候選。快照 digest 為 `codex-security-snapshot/v1:sha256:0eb35c75c23262e74f4b477f0d49b5c9f5a6d928a480b3c9e3488d205672a629`，preflight ready；Daybreak granted／Daybreak Blue。

升版沒有再次修改受審 xhr-hook.ts 或正式契約；其他執行期檔案相對基準只有 metadata 版本變更。發布前重新比對受審雜湊及版本差異，沿用此已完成的安全審查，不宣稱另跑新掃描。它不代表全專案或 BR-01 全面無漏洞；原始安全產物不回寫。

## 封裝與更新

正式產物為 `Release/v2.1.10/BiliCDN_TW.user.js`，**293,972 bytes**，SHA-256 為 `f30464996ee9da7e3b655e029746693e3db1c8b547ea70ed44a794d00a04acf8`。GitHub Release 僅上傳使用者腳本；報告、CHANGELOG、BUILD_MANIFEST 與 SHA256SUMS 留在儲存庫。既有 Release 不覆寫；公開 latest 下載已核對相同版本、大小及 SHA-256。

更新 URL 維持 [最新使用者腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)。版本、依賴鎖根版本與 metadata 一致；沒有新增執行期依賴或 CI/CD。

## 發布確認

2026-10-09 20:58（Asia/Taipei）完成 [v2.1.10 正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.10)。main 與標籤已推送，唯一附件為 BiliCDN_TW.user.js。20:58 的公開 latest 讀回確認版本 2.1.10、293,972 bytes 及上述 SHA-256 一致。此後僅補寫現行發布狀態，不回寫封裝報告或 Release 快照。

## Chrome／Tampermonkey 狀態

BR-02 修復來源已在真實 Chrome 154 的隔離頁通過 31／31 個案例，使用原生 XHR、Blob 及受控合成輸入。HTTPDNS 先設定精確 Request 攔截及頁面 CSP，捕捉窗口未截斷、目標 requestPaused 為 0；hook、監聽器、Blob、攔截及測試伺服器已清理。

以上是發行時的來源隔離證據。**2026-10-09～10 已實際載入 Tampermonkey v2.1.10 進行部分驗收：68 個 XHR 案例執行通過**，含原生對照；真正 startup gate 的 failed open 交錯尚未觸發，不能用隔離或 Node 結果替代。

指定 [BV1tFZZBQE57](https://www.bilibili.com/video/BV1tFZZBQE57/) 取得播放、88.2 秒暫停／續播與一次 8K→4K 正常對照；另一次切換加 seek 停滯 87.8 秒後以 1080p 恢復，BR-01 根因仍待定位。新確認的 **BR-03** 是相同 DASH 清單排列誤增 epoch，來源契約 2 通過／2 失敗，實際安裝版 2→3、正常對照 4→4；尚未修復。完整證據與剩餘範圍見 [v2.1.10 安裝版紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.10_ACCEPTANCE.md) 及 [BR-03 詳細報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.10_BR03_CONTENT_EPOCH.md)。

本輪依「找到問題並撰寫詳細報告」條件交付，沒有宣稱全套驗收完成。僅新增證據／文件，未修改來源、正式測試、Release 或版本，未提交／推送。本輪未重新執行完整 npm 發行驗證或安全掃描，上方 339 個正式案例及安全结果保持原執行日期；獨立失敗契約不混算。

## 歷史驗證導覽

<a name="bilicdn_tw-v219-release-verification--2026-10-09"></a>

- [v2.1.9 完整歷史驗證與當時瀏覽器狀態](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v219-release-verification--2026-10-09)

v2.1.8 的完整正文於 2026-10-09 移入歷史報告，保留原始數值、日期、發布及瀏覽器限制。舊錨點導引如下：

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

- [v2.1.8 發行驗證 — 2026-10-04](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)

<a name="reproduction-and-implementation"></a>

- [v2.1.8 重現與實作](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#reproduction-and-implementation)

<a name="automated-verification"></a>

- [v2.1.8 自動驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#automated-verification)

<a name="separate-security-and-browser-evidence"></a>

- [v2.1.8 安全與瀏覽器證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#separate-security-and-browser-evidence)

<a name="publication-confirmation"></a>

- [v2.1.8 發布確認](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#publication-confirmation)

<a name="chrome--tampermonkey-observations-after-standard-update"></a>

- [v2.1.8 Chrome／Tampermonkey 觀察](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#chrome--tampermonkey-observations-after-standard-update)

更早十二個區塊於 2026-10-06 移入 [歷史驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)，正文保留原文與當時限制。原主要標題錨點保留為導引；歷史「待完成」不構成目前工作，現行工作見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。文件搬移與本次檢查另見 [文件維護歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)。

<a name="published-bilicdn_tw-v217-test-report"></a>

- [v2.1.7 已發布驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#published-bilicdn_tw-v217-test-report)

<a name="historical-modularization-verification--before-release"></a>

- [發行前模組化驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-modularization-verification--before-release)

<a name="historical-v216-test-report"></a>

- [v2.1.6 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v216-test-report)

<a name="historical-v215-test-report"></a>

- [v2.1.5 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v215-test-report)

<a name="historical-v214-test-report"></a>

- [v2.1.4 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v214-test-report)

<a name="historical-v213-test-report"></a>

- [v2.1.3 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v213-test-report)

<a name="historical-v212-test-report"></a>

- [v2.1.2 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v212-test-report)

<a name="historical-v211-test-report"></a>

- [v2.1.1 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v211-test-report)

<a name="historical-v210-test-report"></a>

- [v2.1.0 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v210-test-report)

<a name="historical-v204-test-report"></a>

- [v2.0.4 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v204-test-report)

<a name="historical-v203-test-report"></a>

- [v2.0.3 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v203-test-report)

<a name="historical-v202-verification-unchanged-scope"></a>

- [v2.0.2 歷史驗證（當時範圍不變）](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v202-verification-unchanged-scope)

<!-- 2026-10-10 換版保存：以下為 v2.1.12 最新正文，含原未提交 Auto 調查追加；原始日期與限制不變。 -->

<a name="bilicdn_tw-v2112-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.12 發行驗證 — 2026-10-10

基準 v2.1.11／f27b3a26db04196dbe6cf96dfaa7eaf560cfba8e；本輪只修 BR-04／BR-05。**修復、v2.1.12 發布與兩項實際安裝版驗收完成；BR-01 與其餘完整驗收未結案。** 正式契約、來源隔離、獨立安全審查、公開產物與安裝版結果分列。完整對照見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR04_BR05_FIX_REPORT.md)。

## 自動驗證

Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。v2.1.12 的 typecheck、architecture 及 npm test 通過；44 個執行期模組、19 套件、448 個具名案例，沒有 failed／only／skipped／todo／cancelled。新增 19 個 BR-04 與 47 個 BR-05。未修來源的 native-transport 115 pass／23 fail、measurement-state 4 pass／28 fail 單獨保留，不混算通過。

完整 npm run verify 已通過：型別、架構、448 案例、43 個非入口匯入純度、確定性建置、語法、v2-only 及暫存封裝 checksum。git diff --check 通過；證據位於 .work/functional-fixes/br04-br05/2026-10-10-f27b3a2/。

## 獨立安全審查

最終凍結差異的 Codex Security **9ceb91f0-9690-4372-9e86-8e07ea29c11b** 已封存：12 個變更來源／測試／版本設定檔完整覆蓋、0 可報告發現、0 待驗證候選、沒有快照漂移警告。Snapshot digest 為 codex-security-snapshot/v1:sha256:4ae67faaca413f0591719ff73b61c0d6f30c000a19f0d23fc22cd66ed6a0d213。封存前核對 10 個獨立複核來源／測試的最終 SHA-256，全部一致；另外審查兩份版本設定，只有版本變更。完整報告與 receipt 由 Codex Security 管理保存，與一般 verify 分開。首輪漂移報告保留，未當作最終快照。 安全不屬於 npm run verify，也不是全儲存庫無漏洞保證。

## Chrome 來源隔離

Chrome 155 原生 Fetch／XHR／RangeProbe，36／36 通過，75 次合成直接 206 探測與 39 次 media 回應；真正共用 gate 完成 measured。BR-02、BR-03 各 31／31。有效攔截窗口沒有截斷、沒有合成請求外送，無未處理拒絕，hooks 已還原；作廢工具輪與清理詳見修復報告。這是修復來源＋記憶體儲存，**不是 Tampermonkey singleton 驗收**。

## 產物與發布

2026-10-10 04:24:04（Asia/Taipei）[發布 v2.1.12](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.12)。來源提交 cdbb10b3e9ce8f56485dd427dd38d10e848ba005，遠端 main 及標籤 peeled commit 一致，annotated tag 物件 67d1d2a8ba6134b279769b2929400659ad67aaba。使用者腳本 298,785 bytes，SHA-256 c3874efbf718a3eebcc64cf2591d1a328d7ddde1aac40b7d91faf593f7c6e28d。GitHub Release 唯一附件為 BiliCDN_TW.user.js；04:24:40 未認證的公開 latest API／下載回傳 200，版本、大小與 SHA-256 全部一致。更新 URL 保持 [公開 latest](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)。發布後只補現行文件，不覆寫 Release 快照或重封裝產物。

## Tampermonkey 與剩餘限制

實際 Tampermonkey 已自動更新 v2.1.12，Debug source 的完整程式 body 與發布附件相同。**35／35 通過**：2 原生 XHR、5 安裝版 XHR 共用 gate 重入／abort／replace、9 原生 Fetch reason、18 安裝版預取消／等待取消、1 未取消的共用 Fetch 正常對照。真 singleton／probe 未替换，gate measured；合成請求精確送出前攔截，3 Range 206、2 CORS OPTIONS、3 media 200，沒有外送或事件截斷。有效輪執行前後完整 routeEvidence 相同，合成樣本／cursor 寫入只在本輪以實例掛鉤抑制並清理；測試邊界詳見 [安裝版紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.12_ACCEPTANCE.md)。

同一支指定風景影片的播放前進、暫停穩定、恢復及短程方向鍵 seek 通過；seeked 約 317 ms、無 mediaError，之後持續播放。沒有切換影片、修改 Chrome 設定或停用其他腳本。作廢輪因測試攔截器缺少 CORS 回應，正常 XHR 對照失敗，不計通過；其錯誤樣本抑制也造成三筆合成學習樣本及退避，已依精確 owned IDs／時間清理。最多三筆可能被有界保留淘汰的先前樣本無法重建，不宣稱完整復原歷史資料。BR-01 長 seek 政策／原網路起因、background／SDK 自然故障及其餘完整產品驗收見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 2026-10-10 BR-01 Auto 調查追加

本次在 main／c924b0216fe0a8f7a624f391d44b36660daca433，核對實際 Tampermonkey v2.1.12 body 與上述產物一致。以 Auto 為主要場景，11:57 的有效影片受控延遲 seek **28.133 秒**，解除攔截後正常對照 **1.555 秒**；epoch 維持 1，沒有腳本核心重載，網路事件沒有截斷。原 87.785 秒自然故障起因未證實，未把 Auto 正常降畫質判為缺陷。完整事件、救援缺口、作廢輪與清理限制見 [BR-01 Auto 深度調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.12_BR01_AUTO_INVESTIGATION.md)。

本輪重新執行 typecheck、architecture（44 模組）、npm test（19 套件、448 具名案例）通過。獨立調查重現 **3 pass／3 fail／退出碼 1** 另存，兩個有界恢復候選斷言尚待政策，未登記正式套件；不能算作修復通過。沒有修改執行期來源／正式測試／版本／Release，沒有新 verify 或安全掃描／發布；既有發行結果保持其原日期。新證據在 .work/functional-review/br01/2026-10-10-c924b02/，BR-01 修復及其餘完整驗收仍未完成。

## 歷史驗證導覽

<a name="bilicdn_tw-v2111-release-verification--2026-10-10"></a>

- [v2.1.11 完整發布與續測正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2111-release-verification--2026-10-10)
- [v2.1.10 完整歷史正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2110-release-verification--2026-10-09)
- [其餘歷史導覽](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

- [v2.1.8 原錨點與完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)


---

<a name="bilicdn_tw-v219-release-verification--2026-10-09"></a>

# BiliCDN_TW v2.1.9 發行驗證 — 2026-10-09

**目前另有 BR-02 本機修復、未發布。** 新增 40 個正式契約與 31 個 Chrome 來源隔離案例；最新自動／安全結果及安裝版待驗收狀態見 [BR-02 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR02_FIX_REPORT.md)。以下 v2.1.9 發行數字與當時安裝版觀察保持原紀錄，不將本機建置當成已發布版本。

本報告記錄以 `71f7ddd6f7cb5e538244419e801925e1a7d1ab10` 為基準的 17 項功能與競態修復，包含嚴格影音隔離。使用者在完成本機修復後授權推送 GitHub 以提供更新；本版已於 2026-10-09 發布，標籤對應提交 `7ef87c0ec456f13895a0ba770a5b7a54baab52a7`。現行指南見 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md)，逐項來源、契約與剩餘限制見 [修復對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/FUNCTIONAL_FIX_REPORT.md)。

## 修復與相容性

涵蓋 R01–R04、A01–A03、B1–B5 及 C-01–C-05。修復內容週期撤銷、播放器採樣與恢復、漸進式簽名刷新、政策版本、跨執行環境樣本 ID、鎖後量測資格、XHR 取消與重用、單節點設定合併及過期 UI 回呼。修改執行期前先建立失敗契約，調查證據與正式回歸分開保留。

schema 2、持久鍵、舊樣本讀取、完整 Catalog 候選池、Vault 唯一授權、Fetch 單讀取器及 Worker 不介入維持不變。不新增同世代 API 逆序回應、清除學習屏障或原生 GM 通知競合政策；沒有 Web Locks 的既有限制仍在，不宣稱恢復歷史遺失樣本。

## 自動發行驗證

2026-10-09 在版本 2.1.9 上重新執行下列命令，全部通過：

| 命令 | 結果 |
| --- | --- |
| `npm run typecheck` | 通過 |
| `npm run architecture` | 43 個執行期模組，通過分層與所有權規則 |
| `npm test` | 19 個登記套件、299 個具名案例全部通過；無 only、skip、todo、cancelled |
| `npm run verify` | 通過型別、架構、測試、42 個非入口模組匯入純度、確定性建置、語法、v2-only 與暫存封裝校驗 |

工具版本：Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。發行記錄保存在本機 `.work/release-v2.1.9/`，不作 Release 附件。此次 299 案例與 v2.1.8 的歷史斷言數、後來工具遷移的 215 案例具有不同計數脈絡，不互相換算。

## 獨立安全差異審查

Codex Security 掃描 `7038b1e4-687a-4df3-b492-2cf73065727e` 已於 2026-10-09 完成封存。審閱全部 41 個變更來源檔，覆蓋狀態 `complete`，未完成審查項目 0，可回報發現 0。範圍包括 Vault 授權刷新、政策失效、舊工作提交及 XHR 狀態攔截；獨立於 npm verify。

受審快照摘要：`codex-security-snapshot/v1:sha256:041ddddd42903006c268b668cac1562a53f5c690108c095e31de695d9ee43b14`。發行前比較 45 個來源檔，44 個保持受審雜湊，唯一變更為 metadata 的版本 2.1.8→2.1.9；未再修改執行期邏輯。掃描結果不保證不存在漏洞，也不代表瀏覽器驗收通過。

## 封裝與更新

v2.1.9 使用者腳本為 **292,728 bytes**，SHA-256 **`051066c36a2e90aa19507671de75483667beb9757502b54f44522e4390b07f55`**。版本化封裝保存發行前報告、變更紀錄、建置資訊清單與校驗值；GitHub Release 只上傳 `BiliCDN_TW.user.js`。發布後的讀回狀態只更新現行文件，舊版及本版已發布快照不回寫。

`@updateURL` 與 `@downloadURL` 維持 [最新 Release 使用者腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)。版本化封裝內保存發布前的驗證快照，以下為發布後另行讀回的結果。

## 發布確認

2026-10-09 15:42:33（Asia/Taipei）正式發布 [v2.1.9](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.9)。GitHub latest API 確認為最新、非草稿、非預發行，只有一個附件 `BiliCDN_TW.user.js`。遠端標籤解析至 `7ef87c0ec456f13895a0ba770a5b7a54baab52a7`，發布時 main 亦為此提交；後續只補入發布文件，不修改已發布產物。

15:43:07 從實際 latest 更新網址取得 HTTP 200，下載結果的 `@version` 為 2.1.9、大小 292,728 bytes，SHA-256 與本機已驗證產物及 GitHub 附件摘要三者一致。讀回紀錄保存在本機 `.work/release-v2.1.9/published-readback.json`。217 個歷史 Release 檔案未改動，v2.1.8 正文已搬移保留；本版封裝校驗及 `git diff --check` 通過。

## Chrome／Tampermonkey 狀態

**2026-10-09 已執行部分真實瀏覽器驗收，尚未全面通過。** Chrome 154.0.0.0 的實際分頁診斷確認載入 2.1.9；使用者截圖顯示 Tampermonkey 5.5.0，並與 Bilibili Evolved 2.11.4 共存。18 個原生 XHR 合成輸入案例、真實 Web Locks 下的 R02／R03 控制中心操作，以及指定展示影片的部分播放／seek／畫質情境通過。

第一輪 8K→4K 曾在 seeking 狀態停滯至少約 2 分 24 秒，乾淨分頁第二輪切換正常；原因仍待定位，不計為已確認程式缺陷，也不能列為整項通過。最終回到正常 4K／AV1／2 倍速，完整設定讀回與初始一致。實測資料、異常及尚未覆蓋範圍見 [v2.1.9 Chrome 紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.9_ACCEPTANCE.md)；原始步驟見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/FUNCTIONAL_FIX_REPORT.md#chrome-與-tampermonkey-待驗收步驟)。本輪未修改執行期來源、瀏覽器設定或 Release；未重新宣稱自動測試或安全掃描結果。

**同日晚間續測已確認未修復的 BR-02。** failed open 會使本地等待的 XHR 遺失 error／loadend，或使虛擬 DONE 倒退；Chrome 新矩陣兩個正常對照通過、六個情境失敗，額外不同 Blob 對照也通過。獨立來源重現為 9 案例、2 通過／7 預期失敗、退出碼 1，沒有加入正式套件或當作整體通過。詳見 [BR-02 問題報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.9_BR02_XHR_FAILED_OPEN.md)。本次完成使用者設定的「找到問題並撰寫詳細報告」條件，未完成的驗收仍保留。

v2.1.8 的合法 MP4 試片／公開 DASH 觀察、完整公開 MP4／FLV 覆蓋限制及其安全報告標記均保留於歷史正文。v2.1.6 驗收仍為已批准結案，不因本版修復重新開啟。

---

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

# BiliCDN_TW v2.1.8 發行驗證 — 2026-10-04

本報告記錄已發布的 MP4／FLV 修復；v2.1.7 及更早證據見下方[歷史導覽](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#歷史驗證導覽)。依使用者要求，v2.1.8 先發布再執行新的 Chrome 回歸，讓 Tampermonkey 使用既有更新 URL。於 2026-10-04（Asia/Taipei）發布 [v2.1.8](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.8)，標籤／提交為 `b6e2ff11ef53ce3a338cc197c90edecdf0bb2b60`。先前 `Release/v*/` 快照保持原樣。現行指南見 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md)。

<a name="reproduction-and-implementation"></a>

## 重現與實作

原目標頁面的 playurl 請求回傳 HTTP 200／上游 `code` 0，包含一個 MP4 `durl` 分段。舊適配器只辨識 DASH，因此拒絕結果；Fetch 攔截輸出本機 HTTP 503／`code` -1，未提供可播放資料。當時尚未啟動媒體 CDN 請求，不能據此宣稱全部 Catalog 主機失敗。修改執行期程式前，契約測試已重現解析器拒絕及 Fetch 503。

修復接納 MP4／FLV 分段與已辨識的混合 DASH 分支，保留分段順序及非 URL 中繼資料；必要分段全部規劃後才寫回 URL。資料格式錯誤、容量不足或無可用輸出時，嚴格漸進式回應整份拒絕。Vault 管理的來源不透明識別碼用於同段內建節點清單（Catalog）輸出；精確原生簽名路線（Native）授權仍有界且獨立。完整 Catalog 資格及排名保留，起播探測共用最多三個候選／三秒窗口。無明確結果時不提交測速贏家，送出依當前完整合法候選池判斷。固定主機、Catalog 及原生來源設定變更會失效計畫、取消腳本探測／恢復。最近 playurl 診斷只含有界格式／數量／狀態／`code`／原因欄位。

<a name="automated-verification"></a>

## 自動驗證

2026-10-04 的 `npm run typecheck`、`npm run architecture`、`npm test` 及 `npm run verify` 均通過。結果為 **891 項功能斷言**、**18 項架構斷言**、**42 個執行期模組**，以及 **41 個非入口模組**的匯入純度檢查。verify 通過確定性建置、JavaScript 語法、僅含 v2 的打包產物及暫存封裝／校驗值，未覆寫已發布 Release 產物。`git diff --check` 通過。一般沙盒阻止 esbuild 讀取上層目錄；使用經審核的執行權限後，相同 `npm test`／`verify` 命令通過。

四個新獨立套件涵蓋漸進式解析／生命週期／授權／容量（139 項斷言）、完整候選池選路及起播／固定設定競態（58）、MP4 Fetch／XHR 整合（15）、安全型別化 playurl 摘要（49）。既有 DASH、四種模式、設定、來源授權、影片／音訊、Fetch 讀取器／取消／正規化及 XHR 相容契約仍通過。另有狀態層斷言區分僅使用 Catalog 來源材料與 Native 授權。

<a name="separate-security-and-browser-evidence"></a>

## 分開記錄的安全與瀏覽器證據

最終 Codex Security 差異掃描 `447fbcd6-b672-4e0f-a572-e7805ef97e45` 已完成，並封存為不可變更的產物。權威變更程式清單的 **30 個項目**全部完成審閱，沒有合理候選或可報告問題。最終語意提交已結案所有來源面，但工具仍保留一筆已被取代的中途待審紀錄，因此正式覆蓋狀態仍為 **`partial`（部分覆蓋）**。該紀錄列出九個其後已審閱、以 `no_issue_found` 結案的 Vault／playurl／傳輸（`transport`）檔案；這是保留的檢查點限制，不代表來源未審閱。已封存且不可變更的產物保持原樣。不可變受審工作樹摘要雜湊為 `07ca765f6c2faae011f89cbf0e27dac032e98f3193a120a9e95570b2ef7efa8a`，基準為 `fa3946ec2807360c8a2b84291c213d624ef4142d`。此結果是靜態變更程式審閱，不是全儲存庫稽核或瀏覽器驗收。

封裝前，**43 個建置資訊清單輸入**均符合已驗證雜湊。v2.1.8 使用者腳本為 **285,037 bytes**，SHA-256 為 **`c2bda1e0be4b086e7622e34d3fba0a6cdfdd5eb612afea700289758112c9eb4f`**。後續修改只涉及發布證據及文件，應用層執行期程式不變。掃描目標工具記錄 723,436 tokens（模型詞元）及 1,174 秒（19 分 34 秒）；這是其目標計數，不是帳單。

發布後，使用者完成 Tampermonkey 標準更新。DevTools 確認安裝版本 **2.1.8**，包含漸進式解析器。下方真實瀏覽器觀察與自動、安全證據分開。FLV 目前只有自動覆蓋，沒有建立合法現場樣本。

已封存且不可變更的發現項目 SHA-256 為 `efdc076ba573da8e9437295c83f80cf46366c28cd83e0ae468e676440330fd8a`；覆蓋狀態 SHA-256 為 `8ebb2dd034a43582c872fe71d5581309e17fcea229e905e919fbfdd5af123542`。

<a name="publication-confirmation"></a>

## 發布確認

2026-10-04 的 GitHub 讀回確認 v2.1.8 為最新非草稿、非預發行版本，只有一個附件：`BiliCDN_TW.user.js`，285,037 bytes，GitHub 附件摘要雜湊與上方已驗證 SHA-256 一致。遠端 `main` 與 `refs/tags/v2.1.8` 當時都指向 `b6e2ff11ef53ce3a338cc197c90edecdf0bb2b60`。使用者在遠端 README 的修改已合併，未強制推送；最新 Release 更新 URL 提供此修復。版本化封裝保存發布前驗證快照，後續發布／瀏覽器狀態只記在現行文件。

發布後另外開啟新的 Chrome 目標分頁。最初 DevTools 確認**安裝版本仍為 2.1.7**，沒有漸進式解析器，頁面仍顯示 `code` -1；這不是 v2.1.8 測試結果。使用者完成正常 Tampermonkey 更新後，DevTools 才確認 v2.1.8。瀏覽器工具政策禁止控制擴充功能管理頁；使用者指定正常 Release 更新後，未嘗試本機檔案匯入或繞過政策。

<a name="chrome--tampermonkey-observations-after-standard-update"></a>

## 標準更新後的 Chrome／Tampermonkey 觀察

於 2026-10-04（Asia/Taipei）在獨立 Chrome 分頁觀察，沿用網站既有倍速（初始化後為 2x）。未變更播放偏好或帳號權益。只記錄有界中繼資料、實際回應主機／狀態及影片時間／錯誤值；未持久化簽名媒體 URL、路徑、查詢字串、權杖或原始資料內容。截圖僅涵蓋影片標題與播放器，排除登入帳號資訊。

| 案例 | 播放觀察 | 實際網路面板（Network）觀察 |
| --- | --- | --- |
| 原始 [MP4 目標](https://www.bilibili.com/video/BV1Xwa96pE7g/) — 僅授權試片 | playurl HTTP 200／`code` 0，`format: mp4`，一個 `durl` 分段。13:48:26.878 至 13:48:43.315 UTC 的九個樣本：目前播放時間 0.799119 → 4.525805 → 8.623854 → 12.716896 → 16.827735 → 20.922018 → 25.011643 → 29.098042 → 試片結束 30.296938 秒。無媒體錯誤；`readyState`（就緒狀態） 4，持續播放至試片結束。連續進度觀察超過 12 秒實際經過時間。 | HTTPS `upos-sz-mirrorali.bilivideo.com`，直接 **206 媒體回應（`Media`）**，無磁碟快取或媒體轉址。此窗口事件擷取未截斷。 |
| 替代公開 [DASH 影片](https://www.bilibili.com/video/BV1YgT26qETR/) — 使用者回報原片改會員限定後選用 | 伺服器端渲染（SSR）播放資訊 `code` 0，18 個 DASH 影片媒體表示、3 個音訊媒體表示，沒有 `durl`。上游 `format: flv720` 標籤不表示此為漸進式 FLV 樣本。13:54:46.966 至 13:54:59.103 UTC 的七個穩定樣本：365.202979 → 369.262146 → 373.316104 → 377.346458 → 381.420513 → 385.440562 → 389.501470 秒。全部正在播放、`readyState`（就緒狀態） 4、無媒體錯誤。 | 影片及音訊請求與各自同串流媒體表示路徑的比對只在記憶體進行。實際目的地為 Catalog 主機 `upos-sz-mirrorali.bilivideo.com` 及 `upos-sz-mirroraliov.bilivideo.com`，直接 HTTPS **206**；未截斷的擷取中未觀察到媒體轉址。 |

較早 DASH 窗口在約 95.95 秒時短暫停留 `readyState`（就緒狀態） 2，之後恢復播放。部分網路事件回報 DNS 失敗及取消請求；本紀錄不宣稱每個 Catalog 主機成功或全程無緩衝。後續穩定窗口確認連續進度達 12.137 秒實際經過時間。

原上傳者已將 MP4 目標改為會員限定。成功觀察只涵蓋網站合法 30 秒試片，**不涵蓋完整會員內容**。依使用者指示，後續正常播放回歸採替代公開 DASH 影片。完整公開漸進式 MP4 及合法現場 FLV 樣本尚未建立；這些是覆蓋限制，不是新的實作待辦，也不代表全部格式均經瀏覽器驗收。本機裁切截圖保存在 `.work/v2.1.8-mp4-chrome-2026-10-04.png` 及 `.work/v2.1.8-dash-chrome-2026-10-04.png`，屬私有證據，不是 Release 附件。未匯出 HAR 或簽名回應資料內容。

上述觀察後，九份現行文件同步發布／更新／瀏覽器狀態。當時這些文件的 **103 個本機連結及錨點**與 `git diff --check` 均通過。該次文件檢查未重跑執行期測試、未變更應用層程式，也未改動封裝 Release 快照。

**v2.1.6 驗收維持已批准、已結案。** v2.1.8 發布已完成，自動／安全與新瀏覽器證據各自記錄。

---

# Published BiliCDN_TW v2.1.7 test report

> Current release evidence is summarized in the first section. All later version/pre-release sections are dated historical records; their pending or unpublished language describes that time, not the current backlog. Document status is indexed in [docs/INDEX.md](../../../docs/INDEX.md). Packaged `Release/v*/` reports remain immutable snapshots.

## Release scope

Released on 2026-10-03 (Asia/Taipei) as [v2.1.7](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.7), commit `03beb91a5fdc34c8bcaf6f623783bfc411737d0e`, from baseline `307f9a6f38b5a559e05e32c50c5b3f8ca1636257`, after the completed modularization implementation documented below. Settings schema/defaults, the Catalog roster, Native-source opt-in, original comparison and UI/diagnostic semantics remain compatible with v2.1.6.

## Final automated verification

On 2026-10-03 (Asia/Taipei), `npm run typecheck`, `npm run architecture`, `npm test` and `npm run verify` all passed for v2.1.7. The architecture check covers 41 runtime modules; tests retain 626 functional assertions and add 18 architecture assertions plus import-purity checks for all 40 non-entry modules. Verify passed deterministic double build, JavaScript syntax, v2-only bundle and package/checksum validation in a temporary directory. `git diff --check` also passed.

The production userscript is **273,691 bytes**, SHA-256 **`6cc8d1bdcc1afd76859a7831c3b467d9d7f5fddf4f238df47a4a28c475f2e405`**. Formal release packaging uses these same build inputs and retains the packaged script, report, changelog, manifest and checksum list under `Release/v2.1.7/`.

## Security evidence and browser status

The final implementation diff was reviewed in Codex Security scan `650fe466-dc70-4427-be60-b8da85b84e0b`: all 53 changed review items were examined with zero reportable findings. The sealed coverage document retains one stale intermediate deferred entry even though both runtime and script/test surfaces are closed as `no_issue_found`; the canonical partial-coverage limitation remains explicit in the implementation record below. A readback for this release confirmed the same sealed result. Before release metadata changes, all 38 `src-v2/` inputs in the verified build manifest matched their current SHA-256 hashes. Subsequent release edits update version metadata, release documentation and packaging inclusion only; no application runtime body was changed after the scan.

**v2.1.6 Chrome/Tampermonkey acceptance remains passed and closed.** No new real-browser v2.1.7 result is claimed by this release; any later browser regression record applies to the new release difference.

## Publication contract

The GitHub Release contains only `BiliCDN_TW.user.js`. Changelog, test report, build manifest and checksums stay in the repository under `Release/v2.1.7/`; prior release directories and unrelated user documentation remain preserved.

Publication readback confirmed v2.1.7 as the latest non-draft/non-prerelease, exactly one uploaded userscript asset, the remote tag matching the release commit, and asset size/SHA-256 matching the verified package above. Current repository documentation can subsequently receive maintenance edits without rewriting the packaged release report.

## First post-release archive verification — 2026-10-03

Historical documents and completed local tools/evidence were moved into `archive/retired/`; current source, tests, tool scripts, configuration, attribution baseline and all Release snapshots retain their locations. Before link adjustments, all 604 relocated files matched their pre-move SHA-256. Subsequent checks confirmed all 592 relocated local files and 327 protected files remain byte-identical. The 11 relocated Markdown files changed relative link targets only; the acceptance screenshot is unchanged. The selective Git ignore rules expose curated archival documentation while retaining private artifacts and the relocation manifest as ignored local data.

All 128 local links/anchors across 25 public Markdown files passed. `npm run verify` passed typecheck, architecture, 626 functional assertions, 18 architecture assertions, 40 non-entry import-purity checks, deterministic build, syntax and temporary packaging/checksums. The initial sandboxed attempt failed because esbuild could not read an ancestor directory; the same command passed with appropriate permissions and no tool/runtime edits. `git diff --check` passed. This is an automated layout regression record, not a new security scan or Chrome/Tampermonkey acceptance. The published v2.1.7 userscript and immutable packaged reports are unchanged.

## Root-document consolidation verification — 2026-10-03

Five active documents were consolidated under `docs/`, and the upstream checksum list moved to `baseline/SHA256SUMS.txt` without changing its contents. Root Markdown files are now README, AGENTS and SECURITY. Packaging retains its versioned output names and reads changelog/report from their new locations. The archive index's accidentally concatenated duplicate project-context block was removed; the authoritative project context remains in `docs/PROJECT_CONTEXT.md`.

All 129 local links/anchors across 25 public Markdown files passed. Baseline checksum validation and `git diff --check` passed. `npm run verify` completed with the same 626 functional/18 architecture assertions and 40-module import-purity coverage, plus deterministic build, syntax and temporary packaging/checksum validation. All source, tests, released artifacts and archived raw evidence remain unchanged; the packaging script changes only its two document input paths. The rebuilt userscript SHA-256 remains the published hash recorded above. No new security scan or real-browser acceptance is claimed.

---

# Historical modularization verification — before release

> This is the 2026-10-02 pre-release record. Its then-current v2.1.6 metadata and unpublished status were superseded by the v2.1.7 publication section above; the original evidence is retained.

## Scope and completed stages

Verified on 2026-10-02 against baseline `307f9a6f38b5a559e05e32c50c5b3f8ca1636257`. This working-tree refactor completes the four-stage modularization plan. The configured version remains **v2.1.6**; no release was published and existing `Release/` artifacts were not changed. Pre-existing `PROJECT_CONTEXT.md` and CDN/Chrome documents were preserved.

1. Split the original test program into independent suites, made domain URL resolution accept an explicit base URL, and replaced import-pattern checks with TypeScript AST dependency/ownership rules and import-purity tests.
2. Added navigation, scheduler and play-intent ports; centralized application settings/reset/fallback orchestration and typed UI commands; moved measurement metadata into its own state store and playurl registration/epoch handling into an application controller.
3. Extracted pure route eligibility/output planning, independent Fetch/XHR hooks with a shared send-time policy context, and the shared bounded Range probe adapter. Route affinity, active probe initiation and player reload remain owned by their respective controllers; retained signed URLs remain in `SignedRouteVault`.
4. Added explicit readonly snapshots and minimum controller interfaces, removed dependency-bypassing `as never` casts, and verified isolated suite state and resource cleanup. Settings schema/defaults, Catalog hosts, UI capabilities and diagnostic field meanings are preserved.

## Contract reproduction and automated results

Failure-first contracts reproduced browser-global-dependent domain classification, a disposed lifecycle applying queued page data, already-aborted/mid-read-aborted probe behavior, and a stale startup waiter writing measurement metadata after reset. The corresponding runtime fixes pass. The original **556 assertions** remain covered in seven extracted behavioral suites; four new suites add **70 assertions**, for **626 functional assertions** total.

| Verification | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run architecture` | Passed: 41 runtime modules, AST layer/ownership rules and no cycles |
| `npm test` | Passed: 626 functional assertions, 18 architecture assertions and import-purity checks for all 40 non-entry modules |
| `npm run verify` | Passed: all preceding gates, deterministic double build, JavaScript syntax, v2-only bundle and package/checksum validation |
| `git diff --check` | Passed |

Every suite runs in a separate process and restores its owned globals, hooks, subscriptions and timers in `finally`. Regression coverage includes Catalog-only/Native/comparison/disabled modes, settings synchronization, SPA/trusted promotion, generation and setting races, video/audio isolation, Catalog 403, Fetch single-reader/cancellation/Request normalization, and XHR text/json/reuse/timeout/abort/send-time checks. Verification packages into a temporary `dist/verify-package-*` directory and checks cleanup containment, so running `verify` does not overwrite a published release. Explicit `npm run package` retains its release-writing behavior.

## Final security diff scan

Codex Security scan `650fe466-dc70-4427-be60-b8da85b84e0b` completed and sealed the immutable final source diff. The review covered **53 of 53 changed source/config/test items with zero reportable findings**: 28 runtime paths and 25 build/test paths, with supporting authority, restriction, generation, privacy and baseline-extraction tracing. No source changes followed the scan; this verification record was added afterward.

**Canonical coverage-record limitation:** after the final draft was successfully submitted with `completeness: complete` and an empty deferred list, the sealed readback still reports `completeness: partial` and retains the earlier `scripts-tests-review` deferred entry. The same sealed document contains the completed 25-file review surface marked `no_issue_found`, and the workbench reports 53/53 reviews closed. The independent script/test reviewer completed all 25 paths and returned no candidates. This is a discrepancy in the saved coverage record, not an unperformed review; a canonical zero-deferred result is therefore **not claimed**. The supported tool does not permit modifying sealed scans, so the immutable artifacts were preserved and this limitation is recorded explicitly.

Canonical local report: `C:\Users\qwe15\.codex\state\plugins\codex-security\scans\BiliCDN_TW_Codex_Handoff\307f9a6f38b5a559e05e32c50c5b3f8ca1636257_20261002T150214Z_yekz7bna\report.md`.

The scan tool reported **12,472,914 total tokens**, including **11,789,824 cached input tokens**, across four threads (`codex_rollout` accounting). This is the tool's measured accounting, not a billing estimate. Static source review and automated contracts do not establish actual Chrome Network destinations.

## Browser acceptance and delivery

**The user's v2.1.6 Chrome/Tampermonkey acceptance remains passed and closed.** This unreleased refactor has no new browser-acceptance claim and does not reopen the accepted work. If a later release is requested, browser regression evidence should cover that new diff separately. This delivery consists of reviewable working-tree changes and verification records; versioning and publication remain separately arranged.

---

# Historical v2.1.6 test report

## Scope

Predecessor: v2.1.5. This update adds a persisted, default-off option to consider Bilibili-provided Native sources in normal routing. With the option off, script-transformed playurl output and intercepted media dispatch use only safely generated built-in Catalog routes, or block before dispatch if none is legal. The per-tab original comparison mode remains an explicit exception; disabling the script still passes website requests through.

## Contract tests and local verification

On 2026-09-29, `npm run typecheck`, `npm run architecture`, `npm test` (**556 assertions**) and `npm run verify` passed. Verify includes deterministic double build, JavaScript syntax, a v2-only bundle check and package checksum validation; it does not run a security scan. Targeted contracts reproduced concrete failures before their fixes, and the full suite verifies completed behavior. It covers schema-2 defaults, save/sync/reset including a future timestamp across tabs and a delayed settings lock; Catalog-only video/audio choices, output, startup probes, 403 and recovery; preserved backup path/query and same-Host Catalog provenance; opaque, unreplaceable, oversized and non-GET blocking; known PCDN suffixes; Fetch/XHR final destination and redirect observations; page playinfo synchronous handoff, existing values, dynamic getters and unsupported formats; nested Dolby/FLAC audio; mode changes, old player backups including exhausted provenance indexes, SPA generation, in-flight Fetch while disabling the script, XHR partial and stale playurl responses, async results and reused playurl objects across epochs. Native-enabled and per-tab original comparison behavior remain covered separately.

## Security review

Interim Codex Security working-tree diff scan `d3b45965-0037-41aa-b2b9-283d13552e84` identified three low-severity snapshot issues: stale XHR playurl data after SPA, non-monotonic cross-tab reset, and old-object/new-epoch identity reuse. Contracts reproduced them and the source was repaired. A later pre-fix scan `fd6494c2-0a4b-49e4-be68-be8793bbfe44` found that bounded output indexes could omit an emitted external Native backup; a red cap-exhaustion contract led to pruning any output the strict hook could not later recognize. The final post-fix Codex Security diff scan `8e87267d-ecf7-40c8-990b-b9c19ec0b411` covered all 17 changed review items with **zero reportable findings and zero deferred items**. This is source-level review, not real Chrome Network acceptance or proof that browser-owned redirects and unhooked requests use Catalog.

## Chrome/Tampermonkey acceptance

**User approved on 2026-10-01: acceptance passed and is closed.** The user explicitly confirmed that acceptance must not be counted as unfinished work. The coverage limits below remain factual records and do not create pending acceptance, retesting or investigation tasks.

Real Chrome/Tampermonkey acceptance was performed on 2026-09-30 and continued in new user-authorized Chrome tabs on 2026-10-01 (Asia/Taipei), with installed v2.1.6 confirmed. Observed cases cover Catalog-only output/traffic, Native on-to-off synchronization, seek, 720P/2x playback, SPA, fresh fixed Catalog, per-tab original comparison and its exit on reload, whole-script disable/re-enable, settings reset/synchronization, and no-legal-Catalog dispatch blocks with a displayed reason. Two complete fresh-document blocking traces contained zero media requests; an earlier reload interval contained two Native cosov requests whose attribution was not preserved, so that interval remains **unexplained**. Browser coverage did not establish dedicated Fetch/non-GET/opaque cases, active probes, 403/redirect/fallback/core recovery or background/resume; these are recorded coverage limits of the approved acceptance. Chrome reported full version 154.0.8037.58; the tool blocked access to Tampermonkey's version page. Settings were restored to the initial defaults, and one paused test tab was left open. See [archive/retired/docs/CHROME_v2.1.6_ACCEPTANCE.md](CHROME_v2.1.6_ACCEPTANCE.md) for exact counts, limits and the final screenshot. No signed media URLs or HAR exports were retained. This later browser record does not replace the immutable test report packaged with the release.

---

# Historical v2.1.5 test report

## Baseline and scope

Predecessor: published v2.1.4 commit `09f04e82ffaac5276ed220f89d742cbe03ce0ec5`. This update changes fallback attribution and diagnostics only. It does not add Catalog hosts, change route selection or switching timing, increase probe cost, or change the player-core reload threshold.

## Contract reproduction and verification

New contracts were written before their corresponding runtime changes. A fake-clock incident replay covers brief progress inside the old buffer, 11 zero-byte aborts, a separate timeout, a second fallback with matching video `206`, and two progressing player ticks beyond the buffer boundary. The first fallback never claims takeover. Counterexamples cover wrong host or decision, stale epoch or authority, audio, redirect or changed response URL, HTTP `200`, empty `206`, pause, seek, disabled/comparison mode and lifecycle change. Additional cases verify speed-demand labels, report privacy and 96 KiB export under oversized evidence. A red contract also exposed that oversized report pruning attempted to mutate a frozen snapshot; the repaired path is covered.

Final verification on 2026-09-26: `npm run typecheck`, `npm run architecture`, `npm test` (**349 assertions**) and `npm run verify` all passed. Verify includes deterministic double build, syntax, v2-only bundle and package checksum validation. The Codex Security diff scan is separate from `verify`.

## Security review

Final source and test working-tree diff scan `73db4cdb-1f96-4ec4-930a-e4b3b2b5f844` covered all eight changed TypeScript files and completed with **zero reportable security findings**. It checked route identity, transport response URL metadata, diagnostic privacy and bounded output. This static result does not establish browser playback or the absence of every fault.

## Chrome/Tampermonkey acceptance

Post-release acceptance on 2026-09-26 (Asia/Taipei) used a new public Bilibili video tab in Chrome with Tampermonkey. The script's diagnostic report displayed `current.version: "2.1.5"`, confirming that the updated userscript was running. The player showed 1080P high bitrate, AV1 and the user's existing 2x speed. From 01:38:12 to 01:41:26 local time, the same video played continuously for 3 minutes 13 seconds: sampled playback position advanced from 664.9 to 1051.4 seconds, `paused` remained false, and `readyState` remained 4. No black screen was observed at the sampled checks. Chrome Network showed media XHR `206` responses from `upos-hz-mirrorakam.akamaized.net`; the captured Network events do not establish a complete video/audio request inventory or redirect history.

After that video ended, Bilibili automatically opened the next video. In the new video, pause succeeded, a seek moved playback from about 1213 to 261 seconds, playback resumed with `readyState` 4, and a second pause succeeded. The diagnostic report was opened to verify the version before the timed playback; it was not re-inspected after the pause and seek. Chrome and Tampermonkey version numbers were not captured. The user's 2026-09-26 approval formally accepts the observed v2.1.5 normal-playback validation. The transport fault did not recur, so actual black-screen fallback recovery remains **contract-tested, real-browser pending**; no real fallback takeover is claimed.

---

# Historical v2.1.4 test report

## Baseline and scope

Immutable predecessor: v2.1.3 commit `6322c06`. This release addresses three findings from Codex Security scan `cf49b015-ecb4-48d8-91f9-2b61adb709f4`: a Fetch checked/sent destination mismatch, lower-trust Native route contamination, and active probe redirects. It also closes the same Fetch boundary after startup waiting and clears provisional route invalidation when trusted playurl takes authority. CDN ranking, playback speed, Codec selection and measurement budgets are unchanged.

## Automated reproduction and verification

New contract cases first reproduced a provisional invalid-host flag suppressing a newly trusted exact URL, a mutable Fetch URL and method being sent after an SPA generation change, and a prohibited original host being sent from the same stale-generation branch. Each failed before its corresponding runtime fix. The completed suite passes **311** domain/controller/adapter assertions. Existing and new cases cover forged `Request.href`, string/URL/Request input, GET/POST and `init.method`, streaming body, abort and single-reader behavior, hint/API ordering and handle revocation, stale plans/probe results, direct 206 Range acceptance and same-/cross-host redirect rejection.

`npm run typecheck`, `npm run architecture`, `npm test` and `npm run verify` passed on 2026-09-24. Architecture check covered 28 TypeScript modules with no import cycle. Verify includes deterministic double build, syntax, v2-only bundle checks, package equality and SHA-256. It does **not** include Codex Security.

## Security verification

An interim v2.1.4 working-tree diff scan (`724a180d-130a-43a1-9247-5f62d5447a02`) found the startup-wait/SPA branch still dispatched the original mutable Fetch input. That finding was reproduced by a failing contract test and fixed; no release was made from that snapshot. The final Codex Security diff scan (`dc9c0242-05a9-46cf-bc69-feb8136055ab`) reviewed 11 changed source/config/test/release items and completed with **zero reportable findings**. This is a static diff-scan result, not a Chrome Network result.

The three findings from the original scan were checked individually against the current source and passing contracts:

- `csf_593a2c7f450a4906aaf271ca` — **fixed**: enabled Fetch constructs one platform `Request`, reads its URL/method/signal and sends that Request or a rewrite built from it; forged `href`, method override, mutable input after preflight, HTTPDNS and forbidden media cases pass.
- `csf_39f7c70dad56927d52424c3e` — **fixed**: trusted API promotion revokes provisional Native handles, plans, invalid state and authority; later hints and old async results cannot reinstate candidates or update health. Hint/API ordering, cross-key exact URL and stale-result cases pass.
- `csf_f11ae85718c76268b449316e` — **fixed**: startup and healthy probes set `redirect: 'error'`; only a direct, same-host HTTPS `206` response can create a valid sample. Redirect, mismatched-host and absent-response-URL cases pass; failed active probes do not create a playback circuit.

These verdicts establish source-level remediation and preserved ordinary Request/Catalog/probe behavior. Whether Bilibili's real Chrome media entry points follow the tested hooks remains part of post-update acceptance.

## Chrome/Tampermonkey

No current-version Chrome acceptance is claimed. Following the user's requested order, publish first, then the user updates Tampermonkey, then use an extra Chrome tab to compare actual media request URLs, response hosts and redirects with the script's bounded diagnostics. Source-level contract tests cannot prove that every browser media entry point is intercepted.

---

# Historical v2.1.3 test report

## Scope

Only user-facing wording in the control center and player setting panel changed. Internal route, transport, measurement and recovery state machines, the CDN roster, settings values and the machine-readable diagnostic report remain unchanged. The v2.1.2 release artifact is not overwritten.

## Automated verification

On 2026-09-24, `npm run verify` passed: TypeScript typecheck, architecture boundaries, all 264 domain/controller/adapter assertions, deterministic double build, JavaScript syntax, v2-only bundle checks, package equality and SHA-256 validation. The test runner's first sandboxed invocation could not resolve its temporary esbuild entry because Windows denied access to the temporary directory; rerunning the same command with the permitted environment passed all 264 assertions. This was a test-environment failure, not a functional assertion failure.

## Chrome/Tampermonkey

The new wording cannot be inspected in the user's installed Tampermonkey script until v2.1.3 is published and installed. Chrome UI inspection is therefore pending after update; no playback or CDN behavior is claimed to have been verified by this copy-only change. No Code Security scan was run.

---

# Historical v2.1.2 test report

## Baseline and scope

Immutable predecessor: v2.1.1 commit `305244d57119799b94b5971aabc37c1df991a757`; packaged userscript SHA-256 `20414a4e33cc124db7a0b52c60dcfcc104e69de4ad6ecf1cea5a2051421f08f7`.

This release adds host-level playurl-to-segment lineage, stream-specific Catalog incompatibility, fallback after-state correlation and a per-tab original signed-URL comparison mode. It does not change the CDN roster, scoring formula, player speed, Codec preference or measurement budget. No Code Security scan was run.

## Automated reproduction and verification

The added contracts first failed for four concrete gaps: an original backup promoted after a prohibited primary still had the blocked primary's plan; a same-host unrelated decision could impersonate fallback after-state; a later no-alternative recovery left an older fallback looking current; and an exact signed URL with an unrecognized path lost its playurl output lineage. After repair, the suite passes 264 domain/controller/adapter assertions. It also checks actual native Fetch/XHR dispatch, strict prohibited-host handling, Catalog 403 avoidance in later ranking, probe-result isolation, fallback plan versus later request/response, and original mode without preflight or automatic recovery.

Passed on 2026-09-24: `npm run typecheck`, `npm run architecture` (28 TypeScript modules, no import cycles), and `npm test` (264 assertions). `npm run verify` additionally checks deterministic double build, JavaScript syntax, v2 bundle invariants, package equality and SHA-256. The packaged SHA-256 list is the authority for the release artifact.

## Chrome/Tampermonkey evidence and pending acceptance

An additional Chrome test tab on the previously installed script produced actual Network `206` media responses from `upos-sz-mirroraliov.bilivideo.com` and `upos-hz-mirrorakam.akamaized.net` during playback/seek. The event buffer was truncated, so this does **not** prove complete first-request interception, fallback, or v2.1.2 behavior. A later computer-use attempt stopped because the Windows browser URL could not be determined confidently; no further browser action was taken. Only hosts/status were retained, not signed URLs, paths or queries.

Per the user-requested order, formal v2.1.2 Chrome Network acceptance follows push, Release and the user's Tampermonkey update. In an extra tab, compare a newly delivered playurl host and a later segment's actual Chrome Request URL, script RequestId/DecisionId, response host and status; then check a real legal fallback's subsequent request and the per-tab original comparison mode. If no real fallback occurs naturally, report that case as unverified in Chrome rather than fabricate a failure. Browser redirects or non-Fetch/XHR entry points remain a known boundary.

---

# Historical v2.1.1 test report

## Baseline and observed browser evidence

Immutable predecessor: v2.1.0 commit `f62cb5e18974b58e6d9b3d3741beeb4e52c8bb86`; packaged userscript SHA-256 `2403f7021c98b7b4f4b2303a05c5b85bd58c4c677c73ec0db8b3a2124e962137`.

Before the code change, an additional Chrome/Tampermonkey video tab showed the BiliCDN v2 player-panel entry and actual Network media XHR traffic. After a reload, the retained Network events included seven GET media requests to `upos-sz-mirroraliov.bilivideo.com` and `upos-hz-mirrorakam.akamaized.net`, each with a 206 response at the same host. The earliest Network events were evicted (`truncated=true`), so this capture does not establish the first-request/preflight timing. A subsequent seek capture was not truncated: eight GET/XHR requests to those two hosts received 206 responses. All eight URLs had a media suffix and `/upgcxcode/`, so they do **not** reproduce the missing-suffix case. Network alone did not establish video versus audio for each request, and no natural fallback occurred. No HAR, signed URL, path, query or token was saved to the repository or report. This is a limited v2.1.0 baseline, not post-update v2.1.1 acceptance.

## Reproductions and automated verification

New tests first failed on a current-epoch, suffix-less exact signed URL being rejected by the Vault, and on non-GET requests to a prohibited media host reaching the native transport. The repaired suite has 231 passing assertions. New contracts cover exact opaque observation without Native selection or probe, strict host blocking on opaque and non-GET Fetch/XHR, legal exact opaque backups in playurl output, Fetch `Request` dispatch to the chosen host, explicit XHR timeout labeling, partial hook-install rollback, and distinct hook/recognition/native-call/response diagnostic stages. Existing tests cover GET replacement, XHR revalidation at `send()`, abort, reuse, Fetch cancellation and one-reader behavior.

Passed on 2026-09-23: `npm run typecheck`, `npm run architecture`, `npm test` (231 assertions) and `npm run verify`. The verifier completed deterministic double build, JavaScript syntax, v2-only bundle checks, package equality and SHA-256 validation. The packaged SHA list is authoritative. No Code Security scan was run.

## Chrome/Tampermonkey acceptance after update

Publication precedes formal Chrome acceptance per user instruction. After installing v2.1.1, use an extra test tab to compare each script-observed RequestId/DecisionId, method, media kind, original/target/response hosts and status with Chrome Network. During the measured interval, newly dispatched media requests to a prohibited host must be zero; a claimed host rewrite must match the browser's actual Request URL. Repeat first play, seek and a real fallback. If a request remains unmatched, retain only a sanitized initiator classification and continue investigating. Source-level passing tests do not prove coverage of Worker-initiated traffic or browser redirects.

---

# Historical v2.1.0 test report

## Automated scope

Baseline: published v2.0.4 commit `363d527136c876a162d06c78d77e8663ce2a62cc`. New tests first reproduced first-Catalog cold selection, unattributed first-request rewrite, abort-triggered probing, missing no-failure startup rescue and missing bounded deadline; runtime was then changed.

The source-level suite has 206 passing assertions. New contracts cover legal original pass-through before preflight, exact signed backup versus synthesized Catalog URL, measured Catalog victory, low-confidence original fallback, a shared three-second deadline with hanging probes, previously aborted requests starting no probe, current-stream 16 KiB Catalog compatibility, stream-scoped Catalog 403 exclusion, strict blacklist admission, actual Fetch/XHR native dispatch after the gate, XHR abort and explicit-timeout semantics, sequential fair challengers, 15-second no-progress fallback and a single first-start core reload. Existing restriction, Native group isolation, host-lock, disabled, Fetch single-reader/cancel, XHR and incident tests remain included.

Verification commands and reproducible build/checksums are recorded by `npm run verify` and the packaged build manifest. This report does not equate source-level fake transport/player contracts with real Chrome playback. No Code Security scan was run.

## Real Chrome / Tampermonkey

Pending publication and user update, per the requested order. In an additional test tab, compare the first browser media request's true dispatch time and target/response hosts with the preflight's three-second window and result; then check automatic quality, seek, SPA, background return, 2x as a user selection and no healthy-probe-induced switch. A naturally occurring 6006 or dead core is not claimed to have been reproduced in Chrome.

Unsupported entries—including synchronous XHR, XHR with an explicit finite timeout, unknown/unmatched media, Worker-initiated media and URL shapes that cannot be safely rewritten—are not held by preflight; diagnosis must mark them as such. A probe predicts only the sampled URL and interval, not later CDN availability.

---

# Historical v2.0.4 test report

## Current release

Immutable predecessor: v2.0.3 commit `28b1cf57a3c3eaeafc30c282f9f5ec67a8406c0a`, userscript SHA-256 `667476a1a8b04c75437410c35ac15b5d52f568682d7d3934f55e22650507a19d`.

Before changing runtime logic, the new source-level test failed because a default-unavailable Catalog media URL with `os=mcdn` passed unchanged. A separate no-file controller reproduction showed that an audio-blacklisted host remained eligible for ungrouped media. The previous control-center button stored user blacklists as video-only; a regression reproducing an existing stored row failed for audio before the compatibility fix.

The functional suite now has 166 passing assertions. New contracts cover default-unavailable PCDN/live/resource pass-through, unrestricted live preservation, blocked playurl primary/backup, user-wide black against matched audio, ungrouped audio-black eligibility, black/dead special-media rejection, native Fetch/XHR refusal and enable-between-XHR-open/send revalidation. Existing video/audio recovery, Native exact URL, host-lock, disabled mode, cancellation and single-reader tests remain included.

Automated verification passed on 2026-09-22: `npm run typecheck`, `npm run architecture`, `npm test` (166 assertions) and `npm run verify` (deterministic double build, JavaScript syntax, v2 bundle invariants, package equality and checksums). No Code Security scan.

Real Chrome/Tampermonkey v2.0.4 acceptance: pending publication and user update. No current-version playback or absence of black-screen regression is claimed. A userscript cannot retroactively prevent a browser redirect or intercept media initiated outside its playurl and page Fetch/XHR paths; if Bilibili issues those requests, browser network initiator evidence is needed to evaluate coverage.

---

# Historical v2.0.3 test report

## Current release

Immutable predecessor: v2.0.2 commit `7739d5ada141d4d35192dc6ae06693ace25f7d13`, script SHA-256 `d36b1271af5107b14c3820d7afc55ea56ba0ec0f307643b2b1c2471792745ea8`.

The installed v2.0.2 report showed repeated zero-byte Catalog aborts followed by successful Akamai fallbacks in multiple groups. This does not establish why the browser aborted. The same report had playing media but stale pause-armed recovery state.

Before changing runtime logic, separate source-level contracts failed for (1) a new quality retaining its cold Catalog plan after observed Native affinity, and (2) healthy short resume retaining pause-armed. Both now pass.

The suite has 148 passing assertions. Additional checks cover different-quality exact Native URL, no fabricated observed affinity, missing Native capability, explicit fixed mode, and a newly blacklisted affinity host. Existing v2.0.2 restriction, backup, responseHost, incident, playback-rate and cancellation tests remain included.

Passed on 2026-09-21: `npm run verify` completed types, architecture, all 148 assertions, deterministic double build, syntax, package equality and checksums. No Code Security or independent security suite.

Chrome/Tampermonkey acceptance of v2.0.3 is pending user installation. The supplied v2.0.2 report is user runtime evidence, not a v2.0.3 real-browser test. No natural dead-core reproduction is required for publication. Historical black-screen causes remain unconfirmed. See `archive/retired/docs/POST_RELEASE_v2.0.2.md` for the evidence trail.

Deliverables: `Release/v2.0.3/` script, changelog, report, manifest, SHA-256; GitHub Release attaches only the script. No previous release directory is overwritten.

---

# Historical v2.0.2 verification (unchanged scope)

## Baseline and evidence

Immutable baseline: v2.0.1 commit `66f7c36dd3605933342ec0536892753f5bfe8cca`, userscript SHA-256 `ec2be1e39cea70ddfb04241b26b23b7f787d63896bea100bcb5e12cc8d3ef279`.

The submitted report establishes an uninitialized video core and no reload, not a proven connection to prohibited cosov. Recorded successful video was rewritten to mirrorali; the last video terminal was an abort. The root cause of the historical black screen remains unconfirmed.

## Reproductions and functional verification

Before runtime fixes, new assertions reproduced: empty response URL inventing a host, prohibited original retained in playurl backups, a player backup rewritten to primary, paused dead core failing to create an incident, and a challenger selecting default-unavailable cosov.

The complete source-level functional suite now has 140 passing assertions, including:

- Existing evidence/ranking, limits, cancellation, XHR JSON, disabled behavior, rate preservation, core restore and safe measurement contracts.
- Default-unavailable output removal; independent black/dead cases against cached fallback, fixed CDN and playurl output.
- Native XHR open target; restriction added between open and send; single native send; no-alternative XHR/Fetch local blocking; disabled original pass-through.
- Permitted Catalog backup adoption and subsequent group affinity plan; weak query match cannot claim backup role.
- Exact Native audio backup, video-affinity isolation, invalid Native exclusion on request/output and generation cleanup.
- Host-lock cannot restore a dead root; no-alternative player output contains neither prohibited primary nor backups.
- Missing response URL stays null; target-host network failure still opens the appropriate circuit; latest abort does not erase last successful video observation.
- Sustained dead paused core captures evidence without reload; timer gaps and initial startup do not falsely count as continuous prior-healthy death.
- First paused-tick play observer, original return preservation, untrusted calls rejected, trusted long-pause intent while paused, one reload, reset restores owned method.
- Late manual mark and 1,000 subsequent successes preserve the frozen core incident; 128 KiB recorder and 96 KiB report checks.

These are source-level fake-player/transport contracts, not real Chrome playback. Passing assertions are not claimed to exhaust all browser-specific URL or player lifecycle variants.

## Release verification

Passed on 2026-09-21: `npm run verify` completed all 140 assertions, strict types, architecture, deterministic build, syntax, bundle/package and checksum checks with Node 26.8.1, TypeScript 7.0.2 and esbuild 0.28.2.

Run `npm run verify` for strict TypeScript, architecture/cycles, all functional assertions, deterministic double build, JavaScript syntax, bundle invariants, package equality and SHA-256. The release checksum list is authoritative. No Code Security scan or independent security suite is run.

## Real Chrome / Tampermonkey: pending after installation

Per user instruction, publish first, then perform targeted acceptance after the user updates. No preserved failed/paused tab was operated during this code repair. No v2.0.2 Chrome pass is claimed here.

Use an additional tab: compare native outbound/response hosts with the report; check legal backup behavior, prohibited-host absence, fixed/automatic mode, user-selected speed, one seek/quality/SPA/background-return sequence, and incident marking. Natural dead-core reproduction is not a publication gate. Do not infer consumed media or a black-screen cause solely from a route plan or host label.

## Deliverables

`Release/v2.0.2/`: userscript, CHANGELOG, TEST_REPORT, manifest and SHA-256 list. GitHub Release attaches only `BiliCDN_TW.user.js`. Existing v2 storage is preserved; no history patches, CI, remote code or telemetry are added.


<a name="bilicdn_tw-v2111-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.11 發行驗證 — 2026-10-10

以 `c836a17818cd4ae86195e41b1e1c0933cff8cab0` 為基準，納入 BR-03 內容識別修復。使用者已授權直接提交、升版、推送與發布，並要求將此預設交付規則保存於 [AGENTS](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/AGENTS.md#release-rules)。本報告是 **v2.1.11 現行發布報告**；已於 2026-10-10 01:52（Asia/Taipei）正式發布，01:53 公開 latest 下載讀回一致。修復前後對照見 [BR-03 報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR03_FIX_REPORT.md)，目前待驗收範圍見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 修復與相容性

可信 playurl 的所屬請求 cid 優先識別內容；同 cid 的排列、畫質或編碼清單完全換組均保留 epoch，不同 cid 即使共用路徑也重設。缺少 cid 時以有界完整父目錄集合備援，影片 128／音訊 64，忽略主機、查詢與順序，重疊保留歷史。低信任提示不能更新基準，Fetch／XHR metadata 保持請求 context 所有權，真正換片仍同步撤銷舊工作。

沒有有效 cid 也沒有共同路徑時採保守重設。不新增 API 逆序回應政策、公開橋接、持久鍵或 schema；schema 2、Vault 唯一授權、MP4／FLV 簽名刷新、嚴格影音隔離、Fetch 單讀取器及 Worker 不介入保持原契約。

## 自動發行驗證

Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。在 2.1.11 版本設定重新執行必要命令；執行結果與封裝校驗存入本機 `.work/release-v2.1.11/`。

| 命令 | 結果 |
| --- | --- |
| `npm run typecheck` | 來源／測試通過 |
| `npm run architecture` | 44 個執行期模組、無循環 |
| `npm test` | 19 套件、382 個具名案例通過；新增 43 個 BR-03，沒有 only／skip／todo／cancelled |
| `npm run verify` | 型別、架構、382 案例、43 個非入口匯入純度、確定性建置、語法、v2-only 與暫存封裝校驗通過 |

修復前的原四契約 2 通過／2 失敗與擴充紅燈紀錄保留在修復證據目錄，不混算通過；正式測試不匯入調查目錄。文件連結／錨點、受審雜湊、歷史產物與 `git diff --check` 另行核對。

## 獨立安全差異審查

BR-03 Codex Security 掃描 `a9c3fb49-d46b-4a8e-81ee-29856ab3e908` 已於 2026-10-10 01:09:35（Asia/Taipei）封存。完整覆蓋 14 個變更來源／測試檔，0 個可報告發現、0 個待驗證候選。快照 digest：`codex-security-snapshot/v1:sha256:31543372cedbba943e0f4de533b3d34d68790794e4c471de11ee123284685033`。

此次發行只變更版本設定、metadata 版本與交付文件；受審 14 檔保持 SHA-256 一致，其他執行期邏輯未再修改，因此沿用該已完成差異審查，沒有宣稱重新掃描。安全封存產物不回寫；這不是全儲存庫安全保證。

## 封裝與更新

正式產物為 `Release/v2.1.11/BiliCDN_TW.user.js`，**296,341 bytes**，SHA-256 為 `9b84b4702d3c272d59f85421fa65a6a2401be59cad7790392318ff4e87bf99b9`。GitHub Release 僅上傳此腳本；CHANGELOG、TEST_REPORT、BUILD_MANIFEST、SHA256SUMS 留在儲存庫。更新 URL 維持 [最新使用者腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)，發布後核對版本、大小與 SHA-256。舊 Release 與原始調查文件保持雜湊一致。

## 發布確認

2026-10-10 01:52（Asia/Taipei）完成 [v2.1.11 正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.11)。修復提交 `d3d1bc3185d51b62891920135b4126441e059696` 與 annotated tag 已推送，標籤指向該提交；唯一附件為 BiliCDN_TW.user.js。01:53 無登入的公開 latest API 與下載 URL 讀回確認版本 2.1.11、296,341 bytes 及上述 SHA-256 一致，現有 Tampermonkey 更新網址已提供新版；不宣稱使用者裝置已自動安裝。

發布前檢查 18 份 Markdown、319 個本機／儲存庫連結與 91 個錨點，0 錯誤；82 個來源／測試檔與 14 個受審檔雜湊一致，262 個歷史 Release 檔及兩份原始調查文件不變。上一版完整報告已保存。封裝的報告與 CHANGELOG 是發布前準備快照；此後只更新現行文件，Release 快照不回寫。

## Chrome／Tampermonkey

**2026-10-10 03:02–03:36 新目標續測追加：調查交付完成，整體產品驗收尚未全通過。** 正常原生 4K／8K seek 約 2.393／2.398 秒，長暫停與畫質分步操作正常；受控 27.829 秒長 seek 及安裝版 Monitor 90 秒時鐘對照定位到持續 seeking 抑制救援，原始網路起因未證實。42 個新增受控恢復／R04／鎖／生命週期案例通過，真 gate 邊界與真正 SDK 核心替換另有實測；真正 background 未取得 hidden 前提，SDK 自然拒絕等不冒稱通過。新增 BR-05 取消原因遺失在 Chrome／安裝版確認，獨立 Node 為 3 control pass／4 contract fail、exit 1，**不是正式套件通過結果**。完整分層證據與限制見 [剩餘驗收報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.11_REMAINING_ACCEPTANCE.md) 與 [BR-05](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.11_BR05_FETCH_ABORT_REASON.md)。BR-04／05 未修復；來源、正式套件及 Release 未改，本輪不新增完整 verify 或安全掃描結果。下文保留之前各輪的時間點。

**2026-10-10 02:58 續測追加：BR-04 已由 Node 疑點升為真正 Chrome 155／v2.1.11 安裝版確認缺陷。** 真正 3 候選起播 gate 中，SyntaxError 正常對照完成一次；二次同步限制重入使原生 UNSENT、metadata sent、終止事件遺失，並產生未處理 InvalidStateError。完整事件及攔截窗口未截斷，已清理並達成找問題／詳細報告的替代完成條件；沒有修復或宣稱全面驗收。見 [BR-04 報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.11_BR04_XHR_REENTRANT_PREPARE.md)。下方發行及中途暫停文字保留其時間點。

2026-10-10 修復輪的真正 Chrome 154 **來源隔離** BR-03 31／31、BR-02 對照 31／31 通過。成功輪合成請求於送出前攔截，事件未截斷、hooks restored；作廢輪與清理限制見 [BR-03 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR03_FIX_REPORT.md)。本次發行不新增瀏覽器執行證據。

**2026-10-10 v2.1.11 Tampermonkey 安裝版部分驗收完成，依使用者要求暫停。** 實際產物一致；BR-03 31 個有效案例、BR-02 42 個原生對照通過，真正 startup gate 與 R04 取得部分證據，同片畫質及網站播放器入口 seek 正常。新增暫定 BR-04 在獨立 Node 契約重現，Chrome 複核尚未執行，不能算確認的 Chrome 缺陷或正式套件結果。完整證據、作廢輪與清理限制見 [中途報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.11_PROGRESS.md)。網站僅使用指定 [風景影片](https://www.bilibili.com/video/BV1tFZZBQE57/)；BR-01 原 87.8 秒停滯、完整 gate／恢復／R04 矩陣保持待定位／驗收，不宣稱整體通過。

## 歷史驗證導覽

<a name="br03-local-fix-verification--2026-10-10"></a>

- [BR-03 發行前本機完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#br03-local-fix-verification--2026-10-10)

<a name="bilicdn_tw-v2110-release-verification--2026-10-09"></a>

- [v2.1.10 完整發布／修復前驗收正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2110-release-verification--2026-10-09)

上一版完整正文已按日期移入 [歷史驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)，保留原始限制與錨點導引。現行行為見 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md)，歷史待完成不自動成為目前待辦。

<a name="bilicdn_tw-v219-release-verification--2026-10-09"></a>

- [v2.1.9 完整歷史驗證與當時瀏覽器狀態](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v219-release-verification--2026-10-09)

v2.1.8 的完整正文於 2026-10-09 移入歷史報告，保留原始數值、日期、發布及瀏覽器限制。舊錨點導引如下：

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

- [v2.1.8 發行驗證 — 2026-10-04](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)

<a name="reproduction-and-implementation"></a>

- [v2.1.8 重現與實作](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#reproduction-and-implementation)

<a name="automated-verification"></a>

- [v2.1.8 自動驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#automated-verification)

<a name="separate-security-and-browser-evidence"></a>

- [v2.1.8 安全與瀏覽器證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#separate-security-and-browser-evidence)

<a name="publication-confirmation"></a>

- [v2.1.8 發布確認](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#publication-confirmation)

<a name="chrome--tampermonkey-observations-after-standard-update"></a>

- [v2.1.8 Chrome／Tampermonkey 觀察](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#chrome--tampermonkey-observations-after-standard-update)

更早十二個區塊於 2026-10-06 移入 [歷史驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)，正文保留原文與當時限制。原主要標題錨點保留為導引；歷史「待完成」不構成目前工作，現行工作見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。文件搬移與本次檢查另見 [文件維護歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)。

<a name="published-bilicdn_tw-v217-test-report"></a>

- [v2.1.7 已發布驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#published-bilicdn_tw-v217-test-report)

<a name="historical-modularization-verification--before-release"></a>

- [發行前模組化驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-modularization-verification--before-release)

<a name="historical-v216-test-report"></a>

- [v2.1.6 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v216-test-report)

<a name="historical-v215-test-report"></a>

- [v2.1.5 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v215-test-report)

<a name="historical-v214-test-report"></a>

- [v2.1.4 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v214-test-report)

<a name="historical-v213-test-report"></a>

- [v2.1.3 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v213-test-report)

<a name="historical-v212-test-report"></a>

- [v2.1.2 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v212-test-report)

<a name="historical-v211-test-report"></a>

- [v2.1.1 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v211-test-report)

<a name="historical-v210-test-report"></a>

- [v2.1.0 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v210-test-report)

<a name="historical-v204-test-report"></a>

- [v2.0.4 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v204-test-report)

<a name="historical-v203-test-report"></a>

- [v2.0.3 歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v203-test-report)

<a name="historical-v202-verification-unchanged-scope"></a>

- [v2.0.2 歷史驗證（當時範圍不變）](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#historical-v202-verification-unchanged-scope)


## 2026-10-10 換版保存：v2.1.13 完整正文與 BR-06 調查追加

以下原文保存換版前未提交驗收文件、版本、日期與限制；現行狀態見最新版報告。

<a name="bilicdn_tw-v2113-release-verification--2026-10-10"></a>

# BiliCDN_TW v2.1.13 發行驗證 — 2026-10-10

基準 v2.1.12／c924b0216fe0a8f7a624f391d44b36660daca433。本輪修復 BR-01 A／B／C，Auto 是主要使用場景，不鎖畫質或修改 ABR。**修復與發布完成；實際新版部分安裝版驗收已有有效證據，完整矩陣未結案。** [修復對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_FIX_REPORT.md) 分開記錄自動、來源隔離、安全及實際安裝版。

## 自動驗證

Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。先登記原三個缺陷與三個正常對照，未修來源為 3 pass／3 fail／退出碼 1，失敗紀錄獨立保存。最終完整 verify 通過：44 執行期模組、19 套件、474 正式案例（新增 22 控制器及 4 適配器）、43 非入口模組匯入純度、型別／架構、確定性建置、語法、v2-only 與暫存封裝 checksum；沒有 failed／only／skip／todo／cancelled。git diff --check 通過。證據位於 .work/functional-fixes/br01/2026-10-10-c924b02/。

## 獨立安全審查

Codex Security 6aa22069-fc37-4842-a30c-2727ece75b37 已封存：17 個變更來源／測試檔完整覆蓋，0 可報告發現、0 待驗證候選，封存時無快照漂移。Digest：codex-security-snapshot/v1:sha256:87e2a78798ea66c638e2e5f8bcd2c4a748469536bd2b046c39f482655c9b1911。7 個執行期來源保持受審 SHA-256；其後只有四個補充適配器契約、版本及文件修改，另由主代理核對，不屬於原安全快照。完整報告由插件管理，與 verify 分開。不是全儲存庫無漏洞保證。

## Chrome 來源隔離

22／22：1 倍／2 倍的 15／30／15 秒邊界、每段一次備援／重載、核心替換、無進度終止、正常短 seek 和清理，另有原生 Blob Fetch／XHR 對照。實際適配器／控制器搭配合成 DOM 狀態、記憶體儲存與 FakeClock，**不是實際經過 12／30 秒的網站延遲或 Tampermonkey 安裝版**。首輪失敗找出首次進度沒有釋放停滯段，已修正；作廢輪證據保留。隔離 iframe 已移除。

## 發布與安裝版

v2.1.13 於 2026-10-10T05:07:23Z／台北 13:07:23 [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.13)，來源／標籤提交 fc2b3b5ed58e307d8c87e2326769cfa8a390cf46，main／peeled tag 核對一致。唯一附件 BiliCDN_TW.user.js：314,188 bytes，SHA-256 646515874ea4088b11830907826c5d1275f823c155a5fb1523999a9755ffa816；無登入公開 latest API 與下載核對版本／大小／雜湊完成。Chrome 實際執行 body 完整包含該腳本，singleton 一個。發布後現行文件另追加讀回與驗收結果，Release 快照不覆寫。

新版 Auto 1／2 倍速、分開的 12 秒影片延遲已取得有效恢復證據，音訊通行且有效窗口無 Fetch／Network 事件截斷。1 倍尋位 16.772 秒，一次備援／零重載；2 倍尋位 34.395 秒，一次備援／一次核心重載，之後時間及影格恢復。65 秒影片持有輪由網站約第 24 秒提前暫停／外部核心替換，腳本撤銷且未持續重試；因此安裝版「重載後完整 15 秒無進度退出」仍待取得前提，不能用本輪或來源隔離代替。故障期間新操作、真正 hidden／晚到提交等完整矩陣亦未結案。受控 98 個 IDs 沒有記憶體／持久樣本，schema 2 保持；全部攔截／觀察器已清理。詳見 [安裝版證據及續行](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.13_ACCEPTANCE.md)。

## 剩餘限制

**2026-10-10 約 13:45–13:57 續測確認 BR-06，未修復。** 在同一指定風景片、實際 v2.1.13 Auto 1／2 倍，新可信 BODY 方向鍵 seek 只更新 seekRevision，userRevision 未增加；分別 8.205／6.986 秒便觸發備援。滑鼠故障對照取得新修訂及寬限，三個窗口無事件截斷；獨立正確契約 2 fail／3 pass、退出碼 1，型別檢查通過。既有正式 BR-01 application 22／22、adapter 4／4 重跑通過，未覆蓋此入口，不能把新失敗算入通過。62 個受控 IDs 無記憶體／持久樣本，自有攔截及觀察器已清理。已達成「找到問題並交付報告」的自主目標，完整安裝版驗收未通過；來源、正式測試、版本與 Release 不變，沒有新的安全或完整 verify 宣稱。詳見 [BR-06 根因與證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.13_BR06_KEYBOARD_SEEK_OWNERSHIP.md)。

原 87.785 秒自然網路起因未定位，其他完整產品驗收仍見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。控制觀察不能認證頁面核心；自有 reload 等待中、未經可觀察 reload 方法的外部替換，不能完全辨識因果。沒有有效 cid 或共同路徑的同片仍保守重設。schema 2、持久鍵、公開設定、依賴及更新 URL 不變。

## 歷史驗證導覽

<a name="bilicdn_tw-v2112-release-verification--2026-10-10"></a>

- [v2.1.12 完整正文及 Auto 調查追加](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2112-release-verification--2026-10-10)
- [其餘歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

<a name="bilicdn_tw-v2111-release-verification--2026-10-10"></a>

- [v2.1.11 原錨點](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2111-release-verification--2026-10-10)

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

- [v2.1.8 原錨點](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)


<a name="bilicdn_tw-v2119-release-verification--2026-10-11"></a>

# BiliCDN_TW v2.1.19 BR-01 空媒體鍵盤修復驗證 — 2026-10-11

基準 v2.1.18／953ffeaebff686eaaffe27ef2fe622bb97fa1b95，開始時工作目錄乾淨。詳見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_NATIVE_KEYBOARD_FIX_REPORT.md)。本機必要驗證通過；完整實際安裝 BR-01 尚未記為通過。

| 項目 | 本輪證據 |
| --- | --- |
| 修改執行期前正式正確契約 | 4 fail／7 pass；原失敗記錄保留 |
| 新正式回歸 | 14 項，既有 application 明確匯入 |
| typecheck／architecture | 通過；44 執行期模組 |
| npm test | 19 套件／755 項；0 fail／skip／todo／cancelled |
| 最終 npm run verify v2.1.19 | 退出 0；755 契約、確定性建置、語法、v2-only、校驗 |
| Chrome 原生可信鍵盤來源隔離 | 30／30；原生空 video，1／2 倍，不覆寫 getter |
| Codex Security 差異 | 已封存，2／2 凍結來源／測試項，0 候選／0 發現 |

Node26.8.1／npm11.19.0／TypeScript7.0.2／esbuild0.28.2。私有證據 .work/functional-fixes/br01-final/2026-10-11-953ffea/ 保存修復前後、正式結果、Chrome 原生入口及檢查點。來源 Chrome SDK／核心／時鐘是自有模型，不代表實際 Tampermonkey。

## 安全範圍

掃描 d3d31ada-7afb-4e77-9fb4-e0378a0db1d2 於 2026-10-10T19:50:51.270579Z 封存。PlayerAdapter／br06.ts 全差異與控制器／Vault 消費邊界覆蓋，獨立架構確認。完成工具曾因草稿缺欄失敗；補齊真正覆蓋後成功封存並重新讀取，不將錯誤記為通過。policy helper 無法看見根目錄，人工確認根 SECURITY.md 是唯一適用政策並完整閱讀。版本／文件／產物於掃描封存後獨立核對。

## 發布與安裝

v2.1.19 於 2026-10-10T19:56:06Z 正式發布；發行提交／發布時 main／peeled tag 為 ee48076c0ae031dcaed0c2cec0b875cd07f6ddf6，tag ref 為 8352b52d2f5a9aab8de29fe17e2aeac444fd988a。唯一 BiliCDN_TW.user.js 附件 335,996 bytes，SHA-256 d51be6e17ca8263052b1022b465f4f8247f358eaa654be8ec1f128579b2354d1；19:56:35.988Z 無認證公開 latest 完整相同。發布通過，Release 快照不回寫。完整安裝驗收須重新確認本體／singleton，Auto1／2、15／30／15、不重試、新操作／晚到 SDK、拖曳、真正背景、政策／影音／傳輸／內容／gate 各自取得有效證據。原 v2.1.18 新键盤窗口證明本次缺口；Network 校準缺口不能算完整期限。沒有有效前提與證據者判為不通過。

19:58:35Z 新載入指定影片的完整本體 exact v2.1.18、非 v2.1.19。公開更新網址已實際開啟 Tampermonkey 使用者腳本更新頁；瀏覽器工具因 chrome-extension 協定安全政策拒絕操作，禁止替代通道繞過。此時安裝新版前提不通過，已請使用者完成該頁更新，不再次要求發布授權。

原 87.785 秒自然網路起因獨立未定位，不作本次修復門檻。公開 API、schema2、Auto／ABR及網路授權不變。

## 歷史導覽

- [v2.1.18 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2118-release-verification--2026-10-11)
- [v2.1.17 BR-01 二元判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)
- [更早完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)


<a name="bilicdn_tw-v2120-release-verification--2026-10-11"></a>

# BiliCDN_TW v2.1.20 BR-01 新意圖位置保存驗證 — 2026-10-11

## 2026-10-11 IAB 第 6 輪：非 BR-01 TODO 與 BR-10

以 `f8f6f87` 為基準，只使用內建瀏覽器繼續 P 項，**已確認 BR-10 控制中心鍵盤衝突，尚未修復**。原生 Tab／Enter／Space 的自有封閉 Shadow DOM 能力校準通過；實際 v2.1.20 設定按鈕的可信 keydown 被取消，Enter 將焦點移至彈幕輸入框。未修改 UI 來源的隔離頁取得 2 個正常對照通過、2 個缺陷情境失敗，見 [BR-10／第 6 輪報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_BR10_CONTROL_CENTER_KEYBOARD.md)。

BR-01 沒有恢復、既有通過案例未重測。P01／P02 無新自然 gate 前提，沒有反覆載入；P04 延後命令與 P05 完整 UI 報告／複製在新缺陷出現後未執行，不能補算通過。實際完整本體及唯一 singleton 核對；8 個方法包裝、7 個 listener 還原，設定未改，pending／observer timer 為零；來源頁 listener／timer 清理、記憶體儲存鍵零，最終 IAB 分頁為零。沒有故障攔截或受控學習樣本。

自有來源模型型別檢查與保存證據 7 組一致性檢查通過；這不代表 BR-10 契約通過。產品來源、正式套件、版本與 Release 不變，沒有新的完整 npm／verify 或安全掃描，也沒有升版／發布。

## 2026-10-11 使用者決定跳過 BR-01

使用者要求停止繼續投入 BR-01；剩餘專項驗收已移出現行待辦，不再自主續測或作為其他工作／發布門檻。歷次通過、無效與未執行結果原樣保留，跳過不改記為通過；既有正式回歸不刪除。只有使用者明確要求才恢復 BR-01。P01～P05 保持獨立範圍，現況見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。本次只改文件，沒有新增執行期、瀏覽器或安全驗證。

## 2026-10-11 IAB 收集器修復與第 5 輪

以 `f5f26e3` 為基準，[第 5 輪](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_COLLECTOR_R5_2026-10-11.md) **收集器修復、7 個新增正式契約及 IAB loopback 隔離通過；完整 tooling 30／30、typecheck 通過。** 新增 B02 第二次滑鼠 seek 1 倍的 30 秒尾段通過：新修訂後 16.459 秒備援一次、31.460 秒實際 reload 一次，保存最新目標。P03 兩個自然 API 均與原請求 cid 相符，epoch 維持 0，限定同片安裝子項通過。

B02 播放器焦點／滑鼠 2 倍在新操作後約 19.7 秒由網站換核心並暫停；B03 1 倍修正命中後 dragging 成立，但 22.596 秒後前提中斷。B06 空核心期間的新按鍵未取得修訂，無產品判定；沒有反覆開相同失效窗口。最終 3 文件、20 個包裝及 timer／訂閱清理，held／patterns／分頁為零，107 個受控 request 樣本零匹配。B03 cleanup 的 4 筆取消／放行競合錯誤保留，不補算通過。沒有新確認的產品缺陷，固定矩陣未完整通過；缺口見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。只改測試工具、契約與文件，未改產品來源、升版、完整 verify 或安全封存。

## 2026-10-11 IAB 第 4 輪

以 `14ea6a5` 為基準，[TODO 第 4 輪](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_TODO_R4_2026-10-11.md) **新增實際安裝／原生 XHR timeout 2 案，以及內建瀏覽器來源隔離格式與 hook 資源 17 項通過，沒有新確認的產品缺陷。** 前 3 輪有效結果沿用。B02 播放器焦點 2 倍的未觀察尾段嘗試兩次，均在新按鍵前被收集器中斷，不算產品通過或失敗；未再跑無新前提的背景、gate 或既知無效故障窗口。

逾時採非阻塞啟動與連續游標，完整 DONE→timeout→loadend，無截斷；來源隔離的 12 個合成 API 均先攔截再回應，GM 不存在、記憶體寫入 0。獨立 B02 收集器的最小對照證實跨呼叫變數重設未更新舊閉包，下次須先隔離驗證工具。最終 7 個觀察包裝還原、timer／訂閱釋放、攔截空、5 個受控 request 樣本零匹配；實際分頁為零、服務停止，C01 通過。原工具錯誤頁與第一窗網路缺口保留歷史紀錄，不補算案例。保存證據斷言、自有模型型別檢查、5 份文件 GFM／連結與 diff 檢查另存；未改正式來源、重跑完整 npm／verify／安全掃描或發布新版。累計缺口見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 2026-10-11 IAB 第 3 輪

依使用者要求，只用內建瀏覽器續做可執行 TODO，沿用既有通過結果。以 `783ece1` 為基準完成 [TODO 第 3 輪](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_TODO_R3_2026-10-11.md)：**新增 XHR 同步／abort／本地終止 10 案、雙分頁 Catalog 合併／GM 同步與診斷讀取子項通過；沒有新確認的產品缺陷，本輪未取得完整通過。** timeout 子項因事件截斷及工具逾時無產品判定，B06 新晚到成功窗口被網站在實際 SDK 前換核心／暫停而作廢，停止重複嘗試。

三個文件實例的完整 v2.1.20／Tampermonkey 5.5.1 身分與唯一 singleton 均核對。兩頁設定已精確復原，受控 31 個 request 的記憶體／持久樣本零匹配，6 個 SDK／證據包裝及 4 個設定 listener 清理，自有分頁為 0。只更新瀏覽器證據與文件，沒有改執行期來源、完整 npm／verify／安全重跑或新 Release。具體再開前提及未執行項見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

保存證據的 12 個一致性斷言、5 份文件的 GFM／16 表格／142 連結與 `git diff --check` 通過。這些檢查不代替新的執行期測試。

## 2026-10-11 IAB 第 2 輪

依使用者指示，先提交／推送第 1 輪文件為 `24dcdfd`，再完成 [BR-01 內建瀏覽器第 2 輪](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_BR01_R2_2026-10-11.md)。**新增播放器焦點／滑鼠 seek、inner 長按、2 倍晚到 SDK 拒絕及 pending 政策撤銷子項通過；沒有新確認的產品缺陷，固定矩陣仍未取得完整通過。** 第 1 輪有效核心期限沿用。真背景校準沒有 hidden 轉換、原生 repeat／cancel 能力不足、部分安裝交錯沒有成立；具體原因見新報告。

獨立 P01 的原生／實際安裝 XHR 子集 **24／24**；最終 Network 無截斷，所有本地拒絕請求未到達送出前攔截層。14 個保存證據的一致性斷言通過；沒有重跑完整 npm／verify／安全掃描，來源與版本未變。最終包裝還原、受控樣本零匹配、自有分頁為 0、服務停止；第一個影片實例失去連線時逐一 dispose 未被觀察，歷史限制明列。累計缺口見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)，不把 P02–P05 或自然網路起因加為 BR-01 門檻。

## 2026-10-11 IAB 第 1 輪

使用者另行要求重啟後，以 v2.1.20／`0d036f4` 執行並收束 [BR-01 內建瀏覽器第 1 輪](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_BR01_R1_2026-10-11.md)。**核心 15／30／15 秒救援在 Auto 1／2 倍均通過；固定矩陣未取得完整通過，沒有新確認的產品缺陷。** 正常播放、12 秒延遲、wrapper 故障長按與音訊隔離另有有效安裝證據。背景前提、原生特殊輸入、晚到 SDK 操作矩陣及部分未執行子項的具體原因見該報告，不以來源隔離代替安裝結果。

本輪來源隔離最終 S03 為 74 個情境通過，自有新模型型別檢查及 8 個證據複核斷言通過；未重跑完整 npm／verify／安全掃描。正式來源與發布產物未修改，沒有升版、提交或推送。自有測試頁／服務已收束，設定復原，受控樣本零匹配；工具錯誤頁的自動關閉尚未觀察，單獨列明。當前狀態以 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 為準。

## 先前的環境與文件工作

2026-10-11 使用者停止自主故障測試後，另授權的 [內建瀏覽器 Tampermonkey 可用性重新驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_TAMPERMONKEY_CAPABILITY_2026-10-11.md) 確認完整 v2.1.20、唯一實例、可信輸入、控制中心及合成 Fetch／XHR 攔截通過。背景窗口因實際切換與 getter 未充分校準而無效，已撤回背景能力失敗判定；selectedTab 2→3→2 與 prototype getter=false／Runtime visible=true 保留為觀察。今後瀏覽器測試只使用內建瀏覽器＋Tampermonkey，BR-01 自主目標保持停止；本次環境確認沒有重跑 npm 或修改發布快照，也不增加 BR-01 通過項目。

## 2026-10-11 文件方案更新

依使用者最新指示，新增 [IAB_TESTING](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_TESTING.md)，統一來源隔離、安裝版與環境校準；禁止改用外部瀏覽器。新矩陣尚未整輪執行，本次沒有重跑程式、自動測試、安全掃描或故障注入，也沒有升版／發布。當前工作與啟動狀態見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

下方數字保留 **v2.1.20 發布與當時 Chrome 證據**，不轉算為內建瀏覽器完整通過。整理前的完整正文另存 [指南快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/IAB_GUIDES_BEFORE_2026-10-11.md#docs-test-report-md)，歷史 Release 與安全封存不回寫。

## v2.1.20 修復時驗證

基準v2.1.19／ff725e918793531cb39bd9aa7d506779360c754e，開始時乾淨。修正新paused-transition保存SDK舊位置，見 [修正報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_NATIVE_POSITION_FIX_REPORT.md)。必要本機門檻通過；發布核對另記於下節，完整實際安裝矩陣未通過。

| 項目 | 本輪結果 |
| --- | --- |
| 執行期未修改時正確契約 | 12 fail／4 pass |
| 最終型別正確契約＋不可變原來源重建 | 12 fail／29 pass，含既有25正常案；不回滾來源 |
| 新正式回歸 | 16／16；application286／286 |
| npm test／最終verify | 19套件／771／771；0 fail／skip／todo／cancelled |
| typecheck／architecture | 通過，44個執行期模組 |
| npm run verify v2.1.20 | 退出0；確定性建置、語法、v2-only及封裝校驗通過 |
| Chrome原生HAVE_NOTHING位置讀取 | 自有iframe真正空video6／6，無getter覆寫 |
| Chrome Adapter／Recovery模型 | 自有iframe受控媒體／FakeClock6／6；不是安裝singleton |
| Codex Security差異 | 已封存2／2，0候選／0發現；封存後test-only参数修正另審查驗證 |

Node26.8.1／npm11.19.0／TypeScript7.0.2／esbuild0.28.2。證據與重跑入口存於 .work/functional-fixes/br01-native-position/2026-10-11-ff725e9/。Chrome ownVideos=0、iframe移除；沒有修改網站媒體getter、控制器或起播預算。

## 安全範圍

掃描2661c0e4-d1dc-44cc-b4a6-089883858759於2026-10-11T05:02:52.273269Z封存，獨立架構及位置／恢復／路線消費邊界完成。runtime SHA-256 417fdbdcd229e47a5d7e7f75584fb8cfe55eac0e57b24859e62b4a142d0afa28封存後不變。原封存br09.ts的一個armRouteFailure參數錯誤由typecheck抓到；改為傳入真正VideoSnapshot後，父代理另審查單行test-only差異與重新驗證，不冒充原封存測試雜湊。根SECURITY.md人工解析，因工具錯報Windows目錄不存在；舊安全產物不回寫。新try只保證native讀取邊界，不宣稱所有既有getter安全。

## 發布與實際安裝

v2.1.20於2026-10-11T05:09:46Z（Asia/Taipei13:09:46）[正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.20)。發布時遠端main與peeled tag均為18f0c4f1923e62692ee4a52bac18f475ad837e15，tag ref為11a0c3784dd7fc937f0a9065cfbab704b35669f6。唯一BiliCDN_TW.user.js附件336,219 bytes，SHA-256 b8e5bd4744737537f348fcc7d9fb9f258fd41bc5e60327e5f4259560dcd5b54e；05:10:16.111Z無認證公開latest版本／大小／SHA-256完全一致。封裝前diff檢查通過，Release快照不回寫；後續純文件提交另推main。

05:12:19.828Z指定影片完整執行本體exact v2.1.19，非v2.1.20；Debugger身分事件無截斷或未排空。新版安裝前提不通過，已請使用者完成必要Tampermonkey手動更新，工具不能操作擴充功能更新介面。這是實際載入阻塞，不是發布授權；沒有以舊版或來源結果計入新版通過。

使用者更新後05:17:15.659Z，完整本體 exact v2.1.20、Runtime／ControlCenter各唯一1，身分事件未截斷且排空。實際 Auto1 新目標與 Auto2 有效0保存修正通過；正常播放／短seek／12秒影片延遲、31秒拖曳及可信 pointercancel／lostpointercapture、可信控制撤銷後晚到拒絕取得有效子項。自然 Auto2 stall 的一次實際重載及9秒後 recovered 有完整媒體／動作紀錄，但長歷史Network截斷，不計完整合併窗口。當輪完整同版失敗退出與其餘矩陣**未取得完整通過**；當時持續執行的目標其後已由使用者停止。詳見 [實際v2.1.20續測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CHROME_v2.1.20_BR01_ACCEPTANCE.md)。更新前載入阻塞已解除；本輪沒有新的來源變更或完整自動重跑。

以下為更新前 v2.1.19 的歷史結果：完整本體／唯一singleton已確認。正常Auto1／2、播放中12秒video延遲及Auto1完整15／30／post15＋不重試取得有效子項；新意圖保存舊SDK位置不通過，由本版修正。Auto2完整停滯、晚到SDK全矩陣、真正hidden、自然pending gate及其他剩餘項未取得全部有效證據，**BR-01整體不通過**。見 [實際續測二元判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.19_INSTALLED_CONTINUATION.md)。v2.1.20實際安裝前提未成立時，不計新版通過；須核對body／唯一singleton後重跑本輪缺口及剩餘矩陣。原87.785秒自然網路起因獨立未定位。

<a name="歷史驗證導覽"></a>

## 歷史導覽

- [v2.1.19完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2119-release-verification--2026-10-11)
- [v2.1.17二元判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)
- [更早完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

<a name="bilicdn_tw-v2121-release-verification--2026-10-11"></a>

# BiliCDN_TW v2.1.21 BR-10 驗證報告

日期：2026-10-11～12（台北時間）。基準 v2.1.20／`55ae4b0`，開始時乾淨。本版修復控制中心 Enter／Space 被頁面快捷鍵取消；不新增焦點循環、不更改 API／設定／schema 2。詳見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR10_FIX_REPORT.md)。

## 正式與來源驗證

| 層級 | 結果 |
| --- | --- |
| 未改執行期的正確契約 | 9 pass／2 fail；兩個正常按鍵對照通過、兩個頁面干擾案失敗 |
| 修復後 control-center | 17／17，新增 10 案、保留原 7 案 |
| npm test | 19 套件、788／788，無 fail／skip／todo／cancelled |
| typecheck／architecture | 通過；44 個執行期模組，無循環 |
| 最終 npm run verify | 通過，退出 0；確定性建置、語法、v2-only 與暫存封裝校驗通過 |
| 獨立 Codex Security 差異 | 完成，2／2 表面、0 候選／0 發現；與 verify 分開 |
| IAB 自有頁 | Enter／Space 正常及外部冒泡快捷鍵對照 4／4 通過 |
| IAB 指定影片來源 UI | Enter／Space 2／2 通過，焦點保持控制中心、沒有正式設定寫入 |

工具為 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。證據與重跑入口在 `.work/functional-fixes/br10/2026-10-11-55ae4b0/`。來源 UI 只接記憶體依賴，控制器未啟動；兩個驗證分頁的 listener／timer 已清理並關閉。

## 安全與限制

掃描 `b73a3463-a58f-47ec-8eba-c1b79bfe5b93` 於 `2026-10-11T15:23:21.723484Z` 封存，涵蓋 UI 與正式測試差異。可信事件、命令權限、同步重入、清理與輸出沒有可報告發現。Windows 指南解析問題以直接讀取 SECURITY.md 補足。後續文件／版本／封裝不冒充該不可變掃描內容。

ShadowRoot 冒泡隔離不能撤銷外層 capture 已做的取消；本輪指定影片的實際事件環境通過，不能推論所有第三方 capture handler。Node 事件模型不代替原生輸入；來源驗證不代替實際安裝。

## 發布與安裝

v2.1.21 已於 `2026-10-11T15:33:58Z` [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.21)。發布時 main 與 peeled tag 均為 `6f843536103b191d322d0b515bf4e700430b3fff`，tag ref 為 `35603a6d221ec394d03b7f3fd86dee639e12f870`。唯一附件 `BiliCDN_TW.user.js` 為 337,000 bytes，SHA-256 `09b1c36fd9f8da578189fd5360481127552f4277585ede83e00aa526c344884b`。15:34:29Z 未帶憑證的公開 latest 版本、大小與 SHA-256 均一致；證據為 RELEASE_IDENTITY.json。Release 快照保留封裝時狀態，不回寫發布後紀錄。

代理已在內建瀏覽器開啟公開更新網址，後續新指定影片文件載入 Tampermonkey 5.5.1／腳本 v2.1.21；撤回先前「必須手動更新」判斷。完整執行來源 333,559 字元，IIFE 330,750 字元，SHA-256 `e35ddb7f73a38d495c01e7f02736f3787bfc177165eadfb7e5e349c2ede1eb22` 與 Release 同段一致，RuntimeController／ControlCenter 各一個實例。

| 新版安裝子項 | 結果 |
| --- | --- |
| BR-10 Auto 1／2 倍 Enter／Space | 4／4 通過；設定頁正常開啟，焦點留在控制中心 |
| P04 關閉／切頁後完成 | 2／2 通過；真實 UI／命令只延後回傳，舊回呼未重開或覆蓋視圖，設定及命令包裝已復原 |
| P05 完整報告 | 通過；80,653 字元與當次結果相同，10 個 readModel 欄位完整；probe／reload／學習及儲存寫入觀察均為 0，已列敏感模式未命中 |
| P05 複製 | 驗證未通過；原生啟動後工具讀到空內容，進一步 GM／原生剪貼簿校準逾時，未確認產品根因 |

實際安裝共 7 個上述通過案例；複製未計通過。`show()`／focus 與倍速、暫停屬準備，命令由原生按鍵啟動，不冒稱滑鼠入口或播放驗收。P04 僅改 fixedHost 並復原 null，其他設定欄位核對不變（updatedAt 除外）。剪貼簿空文字已復原，但空項目集合的原始表示未能由工具精確重建。自有兩個分頁已明確關閉、IAB 清單為空、loopback 31993 已停止；剩餘觀察包裝隨文件銷毀，不宣稱逐一原位還原。

安裝證據為工具返回觀察的摘要，完整本體及安裝截圖匯出逾時未列為產物。只在剪貼簿通道校準成功後重跑 P05 複製一次；已通過子項不重測。本輪 UI 安裝矩陣未全部通過，具體事件與清理見修復報告。

## 2026-10-12 P05 讀回通道調查

基準 v2.1.21／`99dd071`，開始時工作目錄乾淨。只做環境校準，不重跑上述安裝案例。自有頁的 61 字元中文多行文字經真正 Ctrl+C／Ctrl+V 完整相符，IAB 剪貼簿 API 也逐字相符；隔離層外 PowerShell `Get-Clipboard -Raw` 在 5,057 ms／47 次讀取中仍得到原本 3 字元文字，Windows 序號維持 557。這是本輪共同讀回通道不成立的證據，不是 P05 產品缺陷；隔離層內的空讀值另因原生剪貼簿存取被拒而無效。

依停止條件沒有執行實際「複製報告」、重新取得安裝身分或修改執行期；產品成敗無新判定。Windows 原文字及七種格式確認未變，保存程序與服務已停止。IAB 原剪貼簿沒有可復原備份，保留合成文字；校準頁已關閉，錯誤頁因 URL 政策不能顯式關閉，只能由回合自動清理，未補算清理通過。版本維持 v2.1.21，沒有封裝或新 Release。本次只執行文件檢查，不產生新的 Node／安全／安裝通過數；完整證據與再開條件見 [調查報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/P05_COPY_CHANNEL_REPORT_2026-10-12.md)。

BR-01 依使用者決定保持跳過。其他已通過結果沿用，沒有新前提的 P01／P02 不重跑；目前範圍見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 2026-10-12 P05 IAB 真正貼上與讀回

基準 `99b3308`、v2.1.21，開始時乾淨。使用者改採 IAB 讀回門檻後，完整保存原項目及格式，64 字元合成文字的真正複製／貼上與 API 逐字相符，快照復原及原內容真正貼上確認通過。重新取得完整 v2.1.21 本體、Tampermonkey 5.5.1 與唯一 RuntimeController／ControlCenter 身分；沒有重測既有通過項目。

**實際 P05 不通過：** 真實 UI 的可信複製事件後，當次完整報告 18,150 字元，而 IAB API 及真正 Ctrl+V 均為原文字 61 字元，全文不符。另行批准的單次 GM 純文字校準正常返回並收到完成回呼，原生 Clipboard API、工具讀回及貼上仍未變。不能把完成通知當成成功，也沒有證據支持只補格式能修復；產品根因仍未定位。

原剪貼簿完整保留、原內容只留記憶體，兩個自有分頁及 loopback 31995 已清理，Debugger／觀察器釋放。沒有產品、正式測試、設定、版本或 Release 修改；本次只新增瀏覽器證據及文件檢查，不重跑自動契約或安全掃描。BR-01 保持跳過，沒有新前提時不重複同樣窗口。全文比較、來源位置、工具限制及續查條件見 [本輪報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/P05_COPY_IAB_RESULT_2026-10-12.md)。

<a name="bilicdn_tw-v2120-release-verification--2026-10-11"></a>
<a name="歷史驗證導覽"></a>

## 歷史導覽

- [v2.1.20 完整原報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2120-release-verification--2026-10-11)
- [BR-10 原始調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/IAB_v2.1.20_BR10_CONTROL_CENTER_KEYBOARD.md)
- [更早完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)

<a name="bilicdn_tw-v2122-release-verification--2026-10-12"></a>

# BiliCDN_TW v2.1.22 P05 驗證報告

日期：2026-10-12（台北時間）。基準 v2.1.21／`f534838`，開始時乾淨。只修診斷複製；公開 API、應用層介面、GM 權限及 schema 2 不變。BR-01 跳過，已通過 UI 項目不重測。

| 層級 | 結果 |
| --- | --- |
| 未修來源契約 | 20 fail／17 pass，保留原結果 |
| 修復後 control-center | 37／37；新增 20 案 |
| 全套正式測試 | 19 套件、808／808，無 only／skip／todo／cancelled |
| typecheck／architecture | 通過 |
| 最終 verify | 通過，退出 0；確定性建置、語法、v2-only 與暫存封裝校驗通過 |
| 獨立 Codex Security 差異 | 3／3 檔案、0 候選／0 發現，已封存 |
| IAB 原生通道 | 可信 writeText、API 讀回、真正 Ctrl+V 與完整原內容復原通過 |
| 指定影片修復來源 | 3,392 字元全文讀回／貼上相符，GM／播放器呼叫及正式持久寫入 0；自有 UI 清理通過 |
| 公開更新產物 | v2.1.22 已發布；唯一附件及未帶憑證的 latest 版本／大小／SHA-256 一致 |
| 實際新版 P05 | 通過；31,204 字元報告完整讀回與真正 Ctrl+V 一致，原剪貼簿與資源復原通過 |

工具：Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。修復以原生優先、GM 不可用備援與單一 pending 寫入處理；不宣稱定位或修復 Tampermonkey GM 通道。

安全掃描 `70b8d2c4-2c21-4465-a8c8-47eee5ba09d1` 於 `2026-10-12T13:48:17.943313Z` 封存。審查可信入口、完整報告、原生 receiver、例外、同步重入、過期視圖及重複寫入。不可變範圍為 UI／型別／正式測試三檔；後續版本與文件交付不冒充掃描範圍。工具回報 usage 2,339,563 tokens（來源 codex_rollout、2 threads，包含同任務累計 context，非修復的增量成本）。

證據在 `.work/functional-fixes/p05-copy-native/2026-10-12-f534838/`；全文對照、重跑入口、發布與實際安裝見 [P05 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/P05_COPY_FIX_REPORT.md)。原剪貼簿與貼上內容只留記憶體，檔案只保存長度／雜湊／比較與清理狀態。

## 發布核對

v2.1.22 於 `2026-10-12T13:57:43Z` [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.22)。發布時 main／peeled tag 均為 `d1056ba1d67d571bf6f43b80c5accf3ab695cac8`，tag ref `33365b1a5e8ab706042301c984e613001710b8d5`。唯一附件 338,653 bytes，SHA-256 `7a4411c594385a65489a2b294df543ebe479d49ec8e8c37a797118a79f980508`；`2026-10-12T13:58:14Z` 公開 latest 核對一致。既有忽略規則排除新 Release 目錄，封裝快照於後續 `5ae9d6b` 提交 main；標籤及附件未改寫。

## 實際安裝

初始公開更新入口沒有載入新版，舊本體觀察保留在 INSTALLED_PRECONDITION.json；使用者更新後該阻塞解除。Tampermonkey 5.5.1／v2.1.22 完整本體 335,100 字元，完整 IIFE 332,291 字元、SHA-256 `7de1d31f1f7298275eee71a3b9c68b5612e70f515efce4aa1edf3160df7113de` 與發行同段一致，唯一 RuntimeController／ControlCenter 各 1，事件無截斷。

實際可見入口的指標操作開啟 UI，再以真正 Tab／Enter 啟動診斷及複製。**31,204 字元**當次報告，API 讀回與真正 Ctrl+V 逐字相符，SHA-256 `a2a456e87fa3d7886d5497274273b1099bcadf3d8a607180fae6231efc45e646`。只提交一次，pending 已收束，報告不變、焦點保持。全部原剪貼簿項目／格式／文字與真正貼上復原相符；沒有保存原內容或報告本文。

原生 Escape 關閉 UI，自有觀察器／屬性、Debugger 及 object group 清理，paste sink 清空，自有分頁 0、loopback 31996 listener 0。INSTALLED_COPY.json、CLEANUP.json 與無報告本文的成功提示截圖保存證據。BR-01 仍跳過，其他已通過案例不重測；GM 根因不因原生成功而宣稱修復。

## 2026-10-13 文件結案補記

依使用者批准完成 [TODO 證據核對與結案](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO_CLOSURE_2026-10-13.md)。只讀既有紀錄、核對來源差異並更新文件，沒有新增自動測試、安全掃描或瀏覽器驗收。

- P01 第 2～4 輪的 24＋10＋2 個案例沿用；真 installed pending gate 的 bounded prepare 與 P02 等待者交錯前提未成立，限制封存，不判通過或產品失敗。
- P03 同片自然 API 安裝子項沿用；本版原 808／808 紀錄中的 43 個具名 BR-03 案例核對成功。IAB 第 4 輪格式／hook 17 案沿用，舊 Chrome 154 來源隔離 31／31 保留原版本／環境，不轉算 IAB；完整內容週期交錯的 IAB 來源證據缺口明列限制，不增加安裝門檻。
- P04、P05、BR-10 已完成且不重測；BR-01 與原自然停滯原因保持跳過。沒有已批准的自主接續測試項目。

本次文件結案不表示完整產品矩陣全部通過。版本維持 v2.1.22，只有文件提交與 main 推送；既有發行標籤、附件及 Release 快照保持原狀。

## 2026-10-13 整體程式碼調查補記

其後依使用者批准，以 v2.1.22／`c4e7de4` 執行完整來源閱讀與新疑點驗證，見 [整體程式碼檢查報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CODE_REVIEW_2026-10-13.md)。46 個來源檔有覆蓋紀錄；確認 CR-01～05 共 5 個新缺陷，均未修復。另 3 個 XHR 疑點只具靜態與 Node 模型結果，缺 IAB 原生對照，不計確認。

既有發布來源雜湊及來源／正式測試／建置差異核對一致，**沿用原 808／808 而未重跑**。新私有契約共 21 案：12 pass／9 fail，所有分區重現型別檢查通過。這些 fail 是未修來源的正確契約失敗，不能算完整測試通過；9 次失敗對應 5 個確認根因及 3 個尚缺原生證據的根因，其中 CR-02 兩個症狀合併。

沒有新安裝驗收或 Codex Security 掃描。IAB 原生隔離在校準前因連線及 URL 政策受阻，兩個本機服務已停止，錯誤分頁的明確關閉未獲確認。BR-01 專項仍跳過，P01／P02 封存窗口與既有通過案例沒有重測。產品、正式測試、版本及 Release 未改；本次只交付本機調查證據與文件，不提交、推送或發布。此前 P05 安裝通過與歷史證據仍描述其原範圍，不因本輪診斷狀態新缺陷而被改寫。

<a name="bilicdn_tw-v2121-release-verification--2026-10-11"></a>

## 歷史導覽

- [v2.1.21 完整原報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2121-release-verification--2026-10-11)
- [原 P05 失敗與 GM 校準](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/P05_COPY_IAB_RESULT_2026-10-12.md)
- [更早完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)


<a name="bilicdn_tw-v2123-release-verification--2026-10-13"></a>

# BiliCDN_TW v2.1.23 修復驗證報告

日期：2026-10-13。基準 v2.1.22／c4e7de4，保留五份原調查文件。修復 CR-01～05 與原生確認的 S-01／S-03，共七項；S-02 未確認且沒有修改。公開 API、GM 權限、設定、schema 2 及執行期依賴不變。

| 層級 | 結果 |
| --- | --- |
| 未修 CR 正式契約 | 12 案、6 fail／6 pass；原紀錄保留 |
| 修復後全部正式測試 | 19 套件、841／841；新增 33 案；0 fail／skip／todo／cancelled |
| 型別／架構 | 通過；44 個 runtime 模組 |
| Codex Security 差異 | 23／23 檔、0 候選／0 發現；獨立封存 |
| IAB XHR 原生來源 | 11 組／22 筆觀察相符，包含七種跨 realm body；自有資源已清理 |
| 最終 verify | 通過，退出 0；841 契約、確定性建置、語法、v2-only 與暫存封裝／校驗通過 |
| 封裝／公開產物 | 正式發布；遠端 main／標籤、唯一附件、公開 latest 版本／大小／SHA-256 全部一致 |
| v2.1.23 實際安裝身分 | 使用者更新後，完整 IIFE 與附件逐字相同；唯一 RuntimeController／ControlCenter 及新版 Fetch／XHR hooks 核對通過 |

工具：Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。分批 progressive-routing 29、orchestration 38、measurement-state 40、diagnostics 16、native-transport 147 均通過。正式契約及正常對照見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CR01_CR05_FIX_REPORT.md)。

安全掃描 54077ae0-1f99-479d-bbea-e66e08f57e31 於 2026-10-13T15:07:25.758289Z 完成，固定差異摘要 85faf012e78350492acb676cadf2e7faacb7b124f0eec3468f6563e4c5bf5252。工具回報 8,709,858 tokens（codex_rollout、3 threads，含累計 context，非修復增量成本）。後續版本／文件／封裝不冒充安全審查範圍。

S-02 原生定位因工具單次呼叫耗時 389.4255 秒而達整體時限；只有送出前攔截控制，沒有相對 URL／base 結論。raw SharedArrayBuffer 亦未列本輪原生 body 通過。BR-01 保持跳過；P01／P02 安裝窗口限制封存；其他已通過瀏覽器案例未重測。這些限制不改記通過。

私有證據：.work/functional-fixes/cr01-cr05/2026-10-13-c4e7de4/。安全 canonical 與一般 verify 分開保存。

## 發布與安裝核對

v2.1.23 於 2026-10-13T15:14:37Z [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.23)。當時 main／peeled tag 同為 f219caa93b93c7f468e71cf2efdabe8bb8e33673；唯一附件 343,834 bytes，SHA-256 ae68637fd73599d6561ca396249246c64f070491030a5e106260d597ceb41f2a。公開 latest 未带憑證下載逐字一致。封裝快照已隨發布提交保存，後續文件不回寫 Release。

首次公開更新入口沒有確認按鈕，指定影片仍執行完整 v2.1.22；沒有用舊版驗收新版。使用者更新後，實際完整本體 340,281 字元，內含與 v2.1.23 附件逐字相同的 337,472 字元 IIFE，該段 SHA-256 9e97abd7dbab28eb633b46f1774a7b381c562d41109a8dcd994600145f05589f。RuntimeController／ControlCenter 各 1；Fetch／XHR hooks 為新版。事件無截斷，object group、Debugger 與自有分頁均清理。

這是安裝身分通過，不是整份安裝功能矩陣通過。因果回歸仍分列 Node／IAB 來源，不重測已通過案例、不重開 BR-01／P01／P02。原始前提與更新後證據見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CR01_CR05_FIX_REPORT.md#發布與安裝)。

<a name="bilicdn_tw-v2122-release-verification--2026-10-12"></a>

## 歷史報告

<a name="歷史驗證導覽"></a>

上一版 v2.1.22 全文（含 2026-10-13 結案與原調查補記）已原樣封存至 [歷史驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2122-release-verification--2026-10-12)。其他版本由 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md) 追溯；原 Release 快照及失敗紀錄不回寫。

<a name="bilicdn_tw-v2124-release-verification--2026-10-14"></a>

# BiliCDN_TW v2.1.24 救援政策重評與修復驗證

日期：2026-10-14（Asia/Taipei），基準 v2.1.23／c3f1a49，開始工作目錄乾淨。本輪確認並修復可信播放按鈕未進入既有長暫停救援的入口缺陷；**保留 15／30／15 秒**。不重開歷史整份 BR-01 或 P01／P02，原自然停滯原因沒有新結論。

| 層級 | 結果 |
| --- | --- |
| 未修來源正式契約 | 原 8 案：2 fail／6 pass，失敗紀錄保留 |
| 修復後正式契約 | 新增 14 案；adapters 116／116、application 286／286 |
| 完整自動驗證 | 19 套件 855／855；0 fail／skip／todo／cancelled |
| 型別／架構 | 通過，44 runtime 模組 |
| 最終 verify | 通過：型別、架構、完整契約、確定性建置、語法、v2-only、暫存封裝與校驗 |
| Codex Security 差異 | 完成，4／4 來源／測試檔與 README 名稱核對；0 候選／0 發現 |
| IAB 來源隔離 | 原版可信 click 未建立意圖；修復版建立意圖、單次重載、有限退出、正常進度零重載；自有 iframe 清理通過 |
| 公開更新產物 | main／標籤、唯一附件、公開 latest 版本／大小／SHA-256 全部相符 |
| 實際 v2.1.24 安裝 | 完整本體及唯一實例相符；Auto 1／2 倍正常播放入口通過；最新尋位位置保護不通過、尚未修復，故障傳輸窗口限制分列 |
| 安裝後新調查契約 | 位置遺失 1 fail／2 pass、獨立型別通過；不計入已發布正式 855 案 |

工具：Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。修復／政策／案例對照見 [本輪報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md)。

安全掃描 89c38d47-f92f-411b-8d1a-8b3e869da0da 於 2026-10-13T16:28:11Z 完成；凍結摘要 f4abf3c9ef5e09c011b1e610f57c2234f3c354e78fbc17fe28faf578baf34379。後續版本／文件／封裝不冒充該安全審查範圍。

發布前 v2.1.23 Auto 2 倍延遲窗有實際恢復，但含取消／放行競合與觀察限制；當時後續 1 倍起始狀態已失效，正常比較作廢。更新後的 v2.1.24 正常 1／2 倍另行執行並通過。來源進度模型不等於真影片恢復，有限退出也不等於恢復成功。私有證據 .work/functional-fixes/br01-policy/2026-10-13-c3f1a49/。

<a name="bilicdn_tw-v2123-release-verification--2026-10-13"></a>
<a name="歷史驗證導覽"></a>

## 歷史報告

上一版 v2.1.23 完整正文原樣追加至 [歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2123-release-verification--2026-10-13)。歷史 Release、原失敗與安全封存不回寫。

## 公開產物核對與續行狀態

v2.1.24 於 2026-10-13T16:34:31Z [正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.24)。發布時 main／peeled tag 同為 73d339e1e923ed1fc5d6606871f08a22a78d9947；唯一附件 345,540 bytes，SHA-256 9a58836ab79b56ca8b4a4741a3236011df19aade872baea19d8e56066cef7e3d。公開 latest 未帶憑證下載逐字一致。後續文件不回寫 Release 快照。

**v2.1.24 已載入並核對完整本體與唯一實例。Auto 1／2 倍正常長暫停後播放通過；BR-01 整體不通過。** 新版可信播放入口已生效，但另確認失效媒體重設後遺失使用者尋位目標，尚未修復；獨立契約 1 fail／2 pass。故障窗口的傳輸收集限制與局部媒體證據分列，不擴大通過範圍。詳見 [位置遺失報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md)。本輪停止重跑，未作後續執行期修改。


---

<a name="bilicdn_tw-v2125-release-verification--2026-10-14"></a>

# BiliCDN_TW v2.1.25 模組化與標準化驗證

日期：2026-10-14 實作／發布，2026-10-15 安裝紀錄（Asia/Taipei）。基準 v2.1.24／85196df，正式來源 src-v2。分階段提交工具遷移、格式、靜態規則、依賴契約與三組執行期拆分，保持既有產品行為。完整責任與來源案例見 [實作報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/MODULARIZATION_v2.1.25_REPORT.md)。

**BR-01 位置遺失未修復，歷史整份矩陣與 P01／P02 封存不重開。** 正常播放與模組化驗證不代替故障位置保護；原 [位置缺陷](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md) 保留。

| 層級 | 結果 |
| --- | --- |
| 完整正式契約 N | 19 套件 889／889，新增 34 案；0 fail／skip／todo／cancelled |
| 型別／格式／架構 N | 來源／測試／工具嚴格型別、唯讀 format:check、98 個模組與循環檢查通過；架構套件 37 案，工具 34 案 |
| verify N | 通過：格式、型別、架構、全部正式契約、確定性建置、JS 語法、v2-only、暫存封裝與校驗 |
| Codex Security | 固定差異 193／193，0 候選／0 發現、完整覆蓋與封存完成；與 verify 分開 |
| IAB 原生校準 E | 自有 Fetch／XHR 精確攔截、合成回應與解除通過；沙箱內服務不可達後改由主機 loopback 服務 |
| IAB 來源隔離 S | 17／17 傳輸／選路／所有權案例通過；來源 UI、播放器讀取／包裝與資源清理通過；無正式 GM 寫入 |
| 公開更新產物 | 已發布 v2.1.25：main／標籤、唯一附件與公開 latest 的版本／大小／SHA-256 核對一致；安裝紀錄另提交 main，標籤與快照不回寫 |
| 實際安裝 I | 本輪正常回歸範圍 PASS：Tampermonkey 5.5.1／完整 v2.1.25 執行本體、Runtime／ControlCenter 各 1、Fetch／XHR hooks；指定影片 Auto 1／2 倍播放／暫停／恢復／短 seek 及控制中心操作通過 |

工具保持 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2；只新增開發用 Prettier 3.9.10。16 個維護工具使用原生 ESM .mts，生成的 JS 情境／產物仍保留。格式變更獨立提交；本輪不要求重構後 JS 文字與舊版一致，確定性在同一新版來源驗證。

本輪 v2.1.25 已另行執行 format:check、typecheck、architecture、npm test 與 verify，全部通過。封裝使用者腳本 368,486 bytes，SHA-256 `2cdf191565668fb1c63bd815fedec1fd227b7e476885a6102c83c530e8657aa6`；原更新網址維持。2026-10-14T15:10:20Z 發布的唯一附件與 2026-10-15 再取的公開 latest，版本／大小／雜湊皆相同；版本標籤 peeled commit 為 6916e0523a9aa4906d761598943333fecebac57a。

## 發布後實際安裝

公開更新入口先停在 Tampermonkey 中繼頁，工具不能操作管理器確認頁，影片仍為舊本體；該次不作新版功能判定。使用者確認更新後，2026-10-15 重新載入指定 BV1tFZZBQE57 才取得有效 v2.1.25 窗口。管理器外包裝與 metadata 以外的完整可執行 IIFE 為 366,528 bytes、SHA-256 `a85809d70a3bc8a711de6df57f2120c44ff0c6b8fdf51c160ed0a08f5d8b340d`，與封裝同段一致；整份公開附件雜湊另列於上文。

Auto 1 倍：9.866 秒內媒體時間 +9.860 秒、影格 +592；Auto 2 倍：15.105 秒內時間 +30.208 秒、影格 +1,811。兩窗各完成可信暫停／恢復及 Right 短 seek，之後 readyState 4、seeking false 且持續播放，核心 reloadRevision／reloadCount 均 0。概覽／設定／診斷操作通過；Enter／Space 未改變 userRevision／seekRevision，32,213 字元報告 readonly、版本正確且無原始 URL。未重跑歷史故障、背景、gate 或剪貼簿矩陣。

控制中心關閉，斷點／Debugger／object group、自有分頁及 loopback 服務已清理；自有攔截／包裝／頁面 timer／訂閱均 0，沒有設定或剪貼簿寫入，倍速恢復原本 2 倍。原始安全摘要與畫面位於 .work/iab-testing/2026-10-14-v2.1.25-modularization/；細項與判定邊界見實作報告。本輪範圍通過，BR-01 整體仍不通過。

發布後文件檢查：15 份現行文件、32 個 GFM 表格、356 個本機／儲存庫連結，Markdown／表格／連結錯誤 0；上一版完整報告仍原樣保存在歷史，git diff --check 通過。只提交 main 的後續文件，不重新封裝或改寫版本標籤／Release／安全封存。

## 安全範圍與計量

scan f1e3f151-b556-4e63-a9d7-25d68992a0ff 於 2026-10-14T14:59:24Z 完成；固定範圍 85196df1c176cef0e373dba8450a3dd5efc4e376..e5a9c403bac83859bd5540f78716522c1f52d1c6。封存 snapshot digest 為 codex-security-snapshot/v1:sha256:78f8a4cad039280f44b9d0be1fbc83009365a63918f613b85fd2caad9c143191。後續版本／文件／封裝變更不冒充該審查範圍。

前置能力就緒、獨立架構模型與交叉區域審查完成。Windows 政策解析 helper 的路徑錯誤另記，直接讀取固定修訂的根 SECURITY.md，未把政策當成缺失。安全工具回報彙總 13,294,781 tokens（其中快取輸入 13,011,712；來源 codex_rollout）；此為工具彙總計量，不代表獨立漏洞數或瀏覽器證據。

## 來源隔離與限制

合成 MP4／FLV／mixed／invalid-mixed 在真正 Fetch／XHR text／json 中核對 Catalog 輸出、分段 metadata／身分、重讀與拒絕；原生描述子還原、重複安裝、保留較新包裝共 17 案。自有請求／timer／listener 皆 0，正式持久寫入 0。控制中心完整 readonly 報告 3,391 bytes、不含原始 URL；可信鍵盤與播放器 SDK 回傳／MPD 投影／快取／包裝還原分列於實作報告。

第一個傳輸窗口因工具間隔超過自有期限作廢，修正連續服務後唯一重跑才計 PASS；UI 欠缺合成 GM_info 的診斷窗口也作廢，補齊環境後重跑才取得完整視圖。不得以這些合成來源替代 Tampermonkey 安裝證據。未重開歷史背景、故障注入、gate、剪貼簿或位置矩陣。

<a name="bilicdn_tw-v2124-release-verification--2026-10-14"></a>
<a name="歷史驗證導覽"></a>

## 歷史報告

上一版 v2.1.24 完整正文原樣追加至 [歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2124-release-verification--2026-10-14)。[文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md) 導向歷次結果；原 Release／失敗調查及安全封存不回寫。

# BiliCDN_TW v2.1.26 四階段模組收斂驗證

**2026-10-16 發布後 BR-01 調查補記（ccf947a，產品未變）：** 第一輪含批准等待的 65127.7786 秒不得判執行超時，原判斷已撤回。第二輪私有 369 案為 362 pass／7 fail、退出 1；產品單元 195／195、整合 26／4、工具／判定器 127／127、證據重播 14／3。來源六案 4 pass／2 fail，Auto 1／2 倍各完成 20 分鐘自然窗口，起因仍未定位；受控 1 倍僅傳輸／清理通過，2 倍未完整通過，首次 1 倍隔離缺口保留。工具資源已清理，BR-01 未修復。詳見 [第二輪根因與修復規格](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_RCA_R2_2026-10-16.md)、[第一輪更正](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_RCA_2026-10-16.md)。正式 930 案基準沿用同一來源，調查不併入正式案例；下方原發布正文及 Release 快照不回寫。

<a name="bilicdn_tw-v2126-release-verification--2026-10-16"></a>

日期：2026-10-16（Asia/Taipei）。乾淨基準 a716369／v2.1.25，唯一正式來源 src-v2。四階段提交 93074b7（契約／視圖）、91507a2（XHR）、fdb59ae（選路）、8242e8f（播放器／恢復）後才統一升版。保持對外介面、設定、儲存 schema、事件順序、期限及狀態所有權。[完整實作](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/CONVERGENCE_v2.1.26_REPORT.md)。

**BR-01 位置遺失未修復；歷史故障、背景、gate、剪貼簿及 P01／P02 矩陣不恢復。** 既有正式回歸仍執行；[位置調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md) 的獨立 1 fail／2 pass 不轉算本輪正式套件。

| 層級 | 結果 |
| --- | --- |
| 正式契約 N | 19 套件 930／930，新增 41 案；0 fail／skip／todo／cancelled |
| 型別／格式／架構 N | 三專案嚴格型別、唯讀格式、99 模組／循環與唯一寫入權責通過；架構套件 37 案、工具 34 案 |
| v2.1.26 最終自動驗證 N | 升版後 format:check、typecheck、architecture、npm test（930／930）、verify 全通過；確定性建置、JS 語法、v2-only、暫存封裝與校驗通過 |
| Codex Security | 新固定差異 28／28 正式項目（含 3 個刪除契約）及 5 份文件完成交叉審查；0 候選／0 發現，完整覆蓋與封存完成 |
| IAB 原生校準 E | 自有 Fetch／XHR 各一次精確送出前合成回應，2 個事件、無截斷、held／patterns 歸零 |
| IAB 來源隔離 S | 傳輸／選路／所有權 23／23；播放器可信輸入／SDK／清理、控制中心設定／診斷／鍵盤邊界通過；正式 GM 寫入 0 |
| 公開更新產物 | v2.1.26 已發布；main／peeled tag、唯一腳本附件與公開 latest 的版本／372,448 bytes／SHA-256 一致；後續安裝文件另提交 main，標籤／快照不回寫 |
| 實際安裝 I | 本輪範圍 PASS：Tampermonkey 5.5.1／完整 v2.1.26 本體、Runtime／ControlCenter 各 1、Fetch／XHR hooks；指定影片 Auto 1／2 倍、pause／resume／短 seek、控制中心及鍵盤邊界通過 |

工具維持 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2、Prettier 3.9.10，未新增依賴、CI/CD 或執行期載入。三個小契約合併後加入各有用途的 XHR／選路／純進度助手，最終 99 模組；不以模組數或行數驗收，沒有第二個狀態所有者。

v2.1.26 封裝為 372,448 bytes，SHA-256 `107d345c557e18769e0d2e8876e3d046107c051e795228c69f72c97bcfbdaea0`，唯一公開附件與未帶憑證取得的公開 latest 全文相同。第一階段同版腳本與基準逐位元組相同：368,486 bytes、SHA-256 `2cdf191565668fb1c63bd815fedec1fd227b7e476885a6102c83c530e8657aa6`。後續重構保持行為，不要求新舊 JS 文字相同。

## 行為契約與整合

XHR 新 20 案先由舊實作通過，原生 getter／receiver／readyState／responseType／例外順序及模式快取重置留在 hook。助手只轉換當筆狀態；metadata WeakMap、open／send／abort／派送／安裝還原不搬動。保留 JSON 身分、重讀一次轉換、拒絕、同步重入及 reopen，沒有新增 in-flight sentinel。

選路新 9 案先由舊實作通過，涵蓋來源分支／ID、事件重入、完成→證據保存→確認、政策失效、Catalog 403／Native 失效及影音隔離。既有模式／固定／禁止／精確 Native／晚到契約照常執行。協調器仍保存計畫、發事件、寫 Vault／親和，等待後重查目前資格。

播放器新 9 行為案先由舊實作通過；加強影格 getter 同步 reset 讀序後，以 esbuild onLoad 在記憶體載入固定 fdb59ae 的三個舊模組再次 9／9，不反覆改寫 tracked runtime。另有 3 個純領域案。註冊與反向清理、SDK receiver／參數／回傳／例外、首次／缺影格／0.05 秒、修訂／重入／晚到 Promise／reset／釋放保持。Monitor 的 available 資格與兩者首次樣本政策不強行統一；Recovery 的兩輪終止及逐副作用所有權檢查保持。

各階段 verify 為 889／909／918／930 案，模組 95／96／98／99；受影響套件及工具問題分列於 [工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md)。

## 新安全差異與計量

scan `701c41d6-b599-407e-91bd-5df887f01f2d` 於 2026-10-15T17:26:13Z 完成；固定 a716369b14bd211795f2c60cc57da5e7370df773..8242e8f4b94996dd47fa787bcfdd6f487ed895d5。snapshot digest：`codex-security-snapshot/v1:sha256:5efc8fba89eafedce19783dac36d168df0b03a968d6fa6f1d184c66aa1840e10`。後續版本／文件／封裝不冒充該執行期差異範圍。

前置能力 3／3、獨立 fresh-context 架構與 38 個引用檔範圍核對完成。XHR 作者審契約／選路 15 項，播放器作者審 XHR 3 項，選路作者審播放器 6 項，主代理審 4 個測試入口及 5 份文件。0 候選，無需候選驗證／攻擊路徑階段；既有平台、來源標籤及 BR-01 限制不誤列新發現。根 SECURITY 舊版標頭在後續現行指南修正，固定模型保留原觀察。

工具 coverage=complete、source=codex_rollout：總 16,245,432 tokens、輸入 16,191,177、快取輸入 15,908,992；此彙總不是漏洞數、獨立審查次數或瀏覽器證據。掃描目標計量 538,337 tokens、15 分 7 秒，口徑不同。canonical manifest／findings／coverage、threatmodel、report 與 SARIF 已由工具封存，前版安全產物不回寫。

## 合成來源與清理

同一 Codex IAB、自有 loopback、記憶體 FakeStorage／合成資料，無正式 GM 接線。MP4／FLV／mixed／invalid-mixed × Fetch／XHR text／json 共 12 次送出前回應；文字 getter 交替順序、一次轉換、JSON 身分及原生 responseText 例外保持。另核對完成→保存→確認，事件／保存期間政策失效阻止舊提交，每組與整體還原，共 23 案。

播放器自有空 video 的可信 SDK-play／Right 取得原 `sdk-return`、1 次意圖、seekRevision 1、userRevision 2、target 5；資訊清單只轉換一次、額外欄位丟棄、零面積快取保留，play／seek／reload 描述子還原。控制中心 Enter 設定／返回、空白鍵診斷的 6 個可信事件沒有觸發外層 handler 或取消預設；唯讀報告 3,383 字元、來源版本正確、無原始 URL、儲存鍵 0，沒有剪貼簿寫入。

最終來源 SHA-256：transport `547d06e006a848ebecc08ff4403172e5a038cab362bc6c1187585f5e1ae7b1fd`；UI `acc4daca63c15b685873a35ef17620ff1de0ac657bf31846ea367a9c2a8b1d6c`；player `2273d0a4018354868036d24b52b0cbf79273739f7f7216680fd53b2ded98c927`。傳輸在最終 runtime 重建全文相同，沒有用舊版或無效窗口補算。

自有請求、held／patterns、timer、storage listener 皆 0；Fetch／XHR 與 SDK 還原、UI 監聽器移除，自有分頁全關閉、loopback 31996 停止且 listener 0。私有證據 .work/v2126/iab/；S 層不代替 Tampermonkey 安裝驗收。

## 正式發布與實際安裝

2026-10-15T17:34:04Z [正式發布 v2.1.26](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.26)，發布時遠端 main／peeled tag 同為 bf536c5e1c2f9bdcf1954857686c6770ccdfd6f8。唯一 BiliCDN_TW.user.js 附件的 GitHub digest、公開 latest 與本機封裝版本／大小／SHA-256 一致，四個封裝輸入的校驗亦通過。後續僅補發布後文件至 main，不回寫已發布快照或標籤。

先嘗試公開 latest 更新入口，實際停在 Tampermonkey 中繼頁，工具不能操作管理器確認頁；該影片的完整執行 IIFE 仍與 v2.1.25 相同（366,528 bytes／a85809d70a3bc8a711de6df57f2120c44ff0c6b8fdf51c160ed0a08f5d8b340d），所以沒有作新版功能判定。使用者確認更新後，原工具分頁失效、分頁清單為空；在同一 IAB 新建指定影片文件，取得 Tampermonkey 5.5.1／script 2.1.26。完整可執行 IIFE 為 370,490 bytes、SHA-256 `43597d8e9302a044e5b32a70e8db84811f7e8cf48a7a991e2e055cbfadae01df`，與封裝同段一致；RuntimeController／ControlCenter 各 1，Fetch／XHR hooks installed。管理器包裝與 metadata 不混入 IIFE 雜湊，整份公開附件另核對。

Auto 1 倍窗口：28.8784 秒內媒體時間 +28.882920 秒、影格 +1,731；Auto 2 倍：35.7705 秒內時間 +71.543344 秒、影格 +4,288。兩窗分別完成可信暫停／恢復、Right 約 5 秒短 seek；seek 收束後才開始採樣，結束 readyState 4、seeking false、正常播放，coreId 保持、reloadRevision／reloadCount 均 0，畫質始終 Auto，沒有強制品質或網站故障注入。

控制中心概覽、Enter 設定／返回與空白鍵診斷通過；鍵盤前後 userRevision 14、seekRevision 6 皆不變。32,665 字元診斷報告 readonly、版本正確且無原始 URL，未寫入剪貼簿或設定。Escape 關閉後，Debugger／斷點解除、object group 釋放、所有自有分頁關閉；自有請求／攔截／包裝／timer／訂閱 0，原本 2 倍速及 Auto 保留。已安裝產品 hooks 不作工具包裝清理。

本輪有限安裝範圍 PASS 並結案，BR-01 整體仍不通過。私有 INSTALLED.json、CLEANUP_INSTALLED.json 及 installed-v26-diagnostics.png 與來源證據分開保存；沒有恢復歷史矩陣或留下自主續測項目。文件 GFM／連結／完整歷史保存及 git diff --check 另檢查，不將後續文件更新計為新的執行期測試。

發布後文件檢查通過：16 份現行文件、33 個 GFM 表格、369 個本機／儲存庫連結，格式／表格／連結錯誤 0；v2.1.25 完整正文保存、原 Release 未變及 git diff --check 通過。後續只有文件 main 提交，不重新封裝。

<a name="bilicdn_tw-v2125-release-verification--2026-10-14"></a>
<a name="bilicdn_tw-v2124-release-verification--2026-10-14"></a>
<a name="歷史驗證導覽"></a>

## 歷史報告

v2.1.25 完整正文（含發布後安裝、原限制及導引）原樣追加至 [歷史驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2125-release-verification--2026-10-14)。[v2.1.24](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2124-release-verification--2026-10-14) 與 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/INDEX.md) 保存更早結果；既有 Release／調查／安全封存不回寫。

## v2.1.27 完整報告（2026-10-17）

# BiliCDN_TW v2.1.27 BR-01 救援修復驗證

**2026-10-17 結案範圍補記：使用者明確指示跳過控制中心入口點擊。該項不作本輪驗收或結案阻塞，不安排續測；下列原始觀察仍保留，未轉算通過。** 本補記僅更新現行文件，不修改測試、產品或已發布快照。

main 的後續文件與開發工具驗證另見 [工具日誌](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-10-20-工作區歸檔與獨立重跑)；下列 1134 案仍描述 v2.1.27 發布時結果，不改成維護工作樹的新增工具案例數。

2026-10-17 結案後已另做完整文件核對，結果見 [維護紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#docs-closeout-v2127-20261017)。下列執行期與瀏覽器數字仍是原始實測結果，沒有因文件整理重跑或增加案例。

日期：2026-10-17（Asia/Taipei）。基準 ccf947a／v2.1.26；產品三階段 d6982c7、1402390、97d598b 完成後統一升版。可信未完成目標保護、有條件初始化還原及一般停滯加速已完成；[完整修復紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_RESCUE_FIX_v2.1.27.md)。自然起因暫緩，不開安裝故障窗口，歷史矩陣／FAIL／私有證據不回寫。

| 層級 | 實際結果與邊界 |
| --- | --- |
| 正式契約 N | 19 套件 1134／1134；基準 930 加產品單元 110、產品整合 58、純驗收工具 36；0 fail／skip／todo／cancelled |
| 分階段驗證 N | verify 1038／1060／1134；受影響套件、格式、嚴格型別、99 模組架構、確定性建置、語法、v2-only、封裝與 diff 檢查通過 |
| 升版後最終 N | v2.1.27 verify 退出0：格式、嚴格型別、99模組架構、1134案例、確定性建置、JS語法、v2-only、暫存封裝／校驗全部通過 |
| Codex Security | 固定 ccf947a..97d598b，27／27 正式項目、0 候選／0 發現、coverage complete，無延期；已封存 |
| IAB 來源 S | 最終97d598b，I-P01／02／03／I-R03 × 1／2 倍，共8／8；真實可信鍵盤／按鈕，自有媒體／SDK／FakeClock，無正式 GM |
| 來源證據重播 | 私有嚴格型別、node:test 8／8，退出0，與正式1134分開；首輪 blur FAIL 及中間產物保留 |
| 公開交付 | v2.1.27 已發布；main／peeled tag 523a093、唯一腳本附件與公開 latest 全文一致，382934 bytes，SHA-256 1b2ec2175ba2f1193509b0dea3e2f295ea8275b022ccb5a76e77d55c954f3795；後續安裝文件另提交 main |
| 實際安裝 I | Tampermonkey 5.5.1、完整 v2.1.27 本體、Runtime／ControlCenter 各1、Fetch／XHR hooks；指定影片 Auto1／2 倍正常操作及各15秒播放通過；控制中心視圖／關閉通過，入口與返回限制分列 |
| 安裝證據重播 | 私有 node:test 6／6、退出0，含正常播放、有效 UI 序列、清理及「限制不可轉算通過」紀錄核對；不把6項說成6個產品功能通過 |

工具保持 Node26.8.1／npm11.19.0／TypeScript7.0.2／esbuild0.28.2／Prettier3.9.10，無新增依賴、設定、持久欄位、CI/CD 或執行期載入。99個執行期模組，狀態與副作用所有者不變。

## 先紅後綠、單元及整合

修改前位置16案中 I-P01／I-P04 ×兩倍速真實4 fail；另固定ccf947a初始化四案全fail。期限新14案12 fail／2 pass。後續死核心4秒、還原跳躍、同步失效的play拒絕、子元素blur及暫停未知移位均保存紅色紀錄後修復，不改成預期失敗、不skip、不改寫歷史瀏覽器資料。

新產品單元：Observer46、Visibility2、Recovery52、Monitor10。相依服務使用 satisfies 最小替身；DOM事件替身屬Node契約，不充當瀏覽器可信輸入證據。新整合：位置／初始化20、時序12、Runtime26；真實Observer／Adapter／Recovery，及必要Monitor／Runtime共同執行，外部SDK／媒體／路線維持替身。驗收判定工具36單獨分類。

涵蓋非零／真正零、A→B、完成後使用目前位置、未知／換所有者撤銷、可信播放交接、位置與倍速各讀一次及捕獲後重查；首個自有初始化、第二seek／核心／期限／新操作撤銷；seek→rate→play逐項最多一次與邊界重入；舊Promise resolve／reject、reset、資源釋放及終止後120tick不重載。完整恢復另驗兩個有效樣本與後續15個一秒區段，位置誤差≤1秒（按經過時間／倍速校正），保存與seek目標差≤0.000001秒。尾段停滯、影格／身分／倍速／額度改變與缺尾段均使驗收失敗。

同一事件腳本舊／新1／2倍比較：15000／30000／45000ms → 6000／12000／27000ms；一秒監控的250ms相位偏移在27250ms終止。一般升為長seek保留起點、同段不降級，表示／網站seek／通知合併不補額度。此結果只證明指定事件時序與正常對照，不量測真實網站誤介入率。

## 新安全差異

scan 6cd20a95-d167-4f23-8f59-2856849ee830，固定 ccf947a0d70086247691cb7cb8da18586af059c4..97d598ba415d65698c062cc5db04efa74af55082，2026-10-16T22:28:58.781986Z完成。snapshot digest：codex-security-snapshot/v1:sha256:292aa572d0f5bda2d325b9d18de997f5a11ff9f20c2b04220bec24e3a67b579a。

前置3／3；Observer／Adapter／Visibility七項、Recovery與契約七項由兩個唯讀子代理分工，主代理審Monitor／入口／測試與工具十三項。無存活候選，無需候選驗證或攻擊路徑階段；opaque proof不授予Native路線、GM或新網路權限，SDK因果標記不是認證。canonical manifest／findings／coverage／threatmodel／report／SARIF由Codex Security工具封存於 scanId 對應目錄；沒有普通檔案工具寫入封存區。

工具計量 coverage=complete、source=codex_rollout、threadCount=3：total7295105 tokens、input7268873、cachedInput6886656、output26232、reasoningOutput8035。這是工具回報的串流彙總，非獨立審查次數、測試數或瀏覽器證據。掃描模型gpt-6.1-sol／xhigh；不推定為主代理實際模型。

## 來源、清理與證據入口

最終來源JS SHA-256：55df86a4e9bc96db42736ec466a662f2a486687d803b8f0221e3dd32a8fa7741，未修改97d598b產品來源；診斷插樁產物不納入驗收。I-P01歸零／I-P02不歸零均保存2811.002824，I-P03真正零保存0，I-R03初始化到3844後仍還原2811.002824與指定倍速，再驗有效進度與15秒尾段，各1／2倍分列。

每案訂閱／控制器／Adapter先釋放，再核對timer0、SDK方法還原，最後釋放FakeClock；頁面工具監聽器解除／隨分頁關閉釋放。沒有建立transport攔截或受控學習；held／patterns／breakpoints均0，自有分頁0、loopback31999停止且主機連線拒絕。無正式GM，沒有讀寫或清空使用者資料。

私有證據 .work/br01-fix/2026-10-17-v2.1.27-ccf947a/：FORMAL-CASES.json（逐案ID／來源SHA／狀態／退出）、FORMAL-OUTCOME.json（完整結果）、TIMING-COMPARISON.json、SOURCE-RESULT／MANIFEST／CLEANUP／REPLAY、來源JS／map及截圖、各階段紅綠／verify紀錄。舊 [r2調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_RCA_R2_2026-10-16.md) 的FAIL與隔離缺口保留；批准等待不能算執行超時的更正仍有效。

## 發布與安裝邊界

必要自動、安全及來源通過後統一封裝，GitHub只發布BiliCDN_TW.user.js。發布後先嘗試公開latest入口，再核對Tampermonkey、完整本體、singleton及hooks；當次入口實際受阻才請必要手動更新。v2.1.26完整正文及調查補記已原樣追加至 [歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2126-release-verification--2026-10-16)，既有Release／安全封存不回寫。

本輪沒有自然故障起因調查或安裝故障注入；正常安裝回歸通過也不代表這些項目通過。後續發布／安裝實測只追加main現行報告，不回寫已發布快照。

## 發布後實際安裝與限制

2026-10-16T22:36:22Z 正式發布 [v2.1.27](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.27)。公開 Release 僅 BiliCDN_TW.user.js；GitHub 附件 digest、無憑證公開 latest 全文與本地封裝一致。標籤 peeled commit 523a093744dd81beaee07a739173b3fd6b0342ea；main 後續只增加安裝／文件紀錄，標籤及封裝不回寫。第一個發行 Git 操作因自動批准審查未在期限內完成而未執行，工具允許的一次重試成功；該等待間隔不稱為 Git 執行耗時。

公開更新入口當次停在 Tampermonkey 中繼頁，完整本體仍等於 v2.1.26；使用者確認更新後才取得有效新文件。完整可執行 IIFE（不含 metadata／管理器外包裝）380977 bytes，SHA-256 c97b1e15c57f43f2db7ccd2434d3dc8490badae6040eae465b71155865d16188，與封裝同段一致。管理器5.5.1、版本2.1.27、Runtime／ControlCenter 各1、Fetch／XHR installed 均通過；hooks 是腳本觀察，不當作 Chrome Network 目的地確認。

Auto1倍：15.0104秒內影片時間+15.011336秒、影格+899；Auto2倍：15.0096秒內時間+30.018192秒、影格+1800。兩窗分別完成暫停／恢復、Right短seek，16個樣本均保持同一媒體、Auto及指定倍速，非seeking／paused／error／ended，逐段時間與影格前進，reloadCount為0。瀏覽器時間僅作正常播放觀察，精確救援毫秒期限仍由FakeClock契約判定。

控制中心入口被網站設定覆蓋層擋住，原生Enter／空白鍵未開啟；工具也不能點擊closed Shadow DOM。自動批准審查拒絕直接呼叫show，使用者明確批准「僅開啟既有控制中心」後才執行，未重建控制器或修改設定。概覽、原生Tab／Enter進入設定及診斷、Escape關閉通過；有效設定導覽序列的userRevision14／seekRevision6保持不變，設定內容雜湊前後相同。診斷21865字元、readonly、版本2.1.27、無原始URL。跨呼叫後返回鍵盤序列焦點未確立，未算通過；入口點擊、返回及剪貼簿寫入不宣稱通過，也沒有重開其歷史矩陣。

第一筆UI觀察誤用不存在的ControlCenter.deps.player，CDP返回例外，該筆作廢；改由Runtime.player讀取並嚴格檢查exceptionDetails／Error／實際value後，以單一有界序列重驗，才採用上列修訂／設定結果。原始限制與工具錯誤保存在INSTALLED-NORMAL.json，不以undefined相等當作通過。

控制中心關閉、恢復原2倍與播放後關閉自有分頁；Debugger／斷點解除、5個遠端物件參照釋放。自有held／patterns／請求／timer／listener／subscription／wrapper及分頁皆0，來源服務已停止；未安裝故障攔截或受控學習。INSTALLED-IDENTITY／NORMAL、PUBLIC-RELEASE／VERIFICATION、BROWSER-REPLAY及DELIVERY-AUDIT.json與截圖保存於本輪私有目錄。來源重播8／8與安裝重播6／6各自判定，均不改正式1134數量。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

舊 Release 的 v2.1.8 入口導向 [當版完整歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)，不表示該版證據屬於目前版本。

上一版 v2.1.26 的完整驗證正文及發布後 BR-01 調查補記已原樣保存在 [v2.1.26 歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2126-release-verification--2026-10-16)；更早的 v2.1.25 見 [當版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2125-release-verification--2026-10-14)。其餘版本由 [文件索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md#版本) 追溯。歷史結果、Release 快照及安全封存不回寫；本節亦保留舊報告連往「歷史驗證導覽」的入口。

## v2.1.28 完整報告（2026-10-23）

# BiliCDN_TW v2.1.28 唯讀緩衝趨勢驗證

日期：2026-10-23（Asia/Taipei）。功能基準 8e410b7／v2.1.27，執行期完成提交 34672b0237d2ef1afd32254fe57f58ce27920d01；其後僅升版、文件、固定比較原件路徑及封裝維護。使用者另行指示發布，取代本功能原先只作本機交付的範圍。

## 驗證結果

| 層級 | 結果與界線 |
| --- | --- |
| 原始實作 N | 19 套件 1456／1456；基準 1297 加 143 單元、16 整合，0 fail／skip／todo／cancelled |
| 升版驗證 N | 完整 verify 退出 0：格式、型別、101 模組架構、1456 案、確定性建置、語法、v2-only 與暫存封裝校驗通過 |
| Codex Security | 固定 8e410b7..34672b0，25／25 正式項目，連同其餘 14 個變更檔案審查；0 候選／0 發現，coverage complete，無延期 |
| 乾淨來源 N | 644 個公開輸入，npm ci 及完整 verify 退出 0；1456 案、輸入雜湊零變更，403700 bytes 本體逐位元組一致；專用暫存副本已清除 |
| 來源瀏覽器 S | 本輪未執行，Node 模型不代替可信瀏覽器或網站驗收 |
| 實際安裝 I | Tampermonkey 5.5.1、完整 v2.1.28 本體、唯一實例與 hooks 通過；指定影片 Auto 1／2 倍正常操作及各十五秒播放通過，詳見下節 |
| 公開交付 | 已正式發布；main／peeled tag 4ea26c11b9225c42303b49e280ce5c1a8e873b74、唯一腳本附件與 public latest 全文相符；後續僅驗收文件提交 main |

工具版本、依賴、設定與持久 schema 均不變。本功能只輸出診斷，沒有啟用預測救援；一般 6／12／15 秒、長 seek 15／30／15 秒與原有所有權、額度保持。

## 行為契約與非干預

[完整功能報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BUFFER_TREND_2026-10-23.md) 與 [逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_TREND_2026-10-23.json) 保存來源集合摘要 aac2698251764f46c51eee5dca7940829099393174ef90f77f16dafdaa559d0a、全部具名案例及十二個 1／2 倍合成窗口。發布不改寫其中原先的未發布身分、結果或限制。

驗證完整八秒窗口、1.5 秒空隙、僅內插、倍速校正、下降兩秒與低緩衝十秒門檻、時間／影格前進、資格失效、完成傳輸去重及上限。資料不足 candidate 為 null，不能當健康。正常播放、兩秒抖動、五秒停頓及突發回補不產生候選；兩組下降情境各倍速首次候選為 8000 ms，沒有新增控制副作用。

真實 Monitor／Runtime／Recorder 與必要 Routes／Recovery／記憶體儲存整合，核對事件、決策、親和、計畫、SDK 與寫入軌跡不變。既有精確期限、零／非零位置、倍速、初始化、新操作、晚到 Promise、兩樣本 recovered、後續十五秒播放及終止後 120 tick 契約維持。資源由所屬元件釋放後先核對，再釋放 FakeClock。

診斷只輸出有限數值、布林及列舉；32 筆／8 KiB 趨勢、Recorder 128 KiB、匯出 96 KiB 上限及優先縮減契約通過。沒有 URL、請求／內容識別或核心物件輸出；沒有新增 UI、設定、持久鍵、網路或計時器。

## 本輪安全差異

Codex Security scan b66acf88-7651-4fd7-b044-2c32e18ff44d，完成於 2026-10-23T05:40:04.394817Z。固定範圍為 8e410b797a4195dfec9060e0af36872491131b3f..34672b0237d2ef1afd32254fe57f58ce27920d01；snapshot digest 為 codex-security-snapshot/v1:sha256:fb3cc62c693bbf564c85523a04ad0b899f48c2c19b33e5a2045b942910495638。主代理審查維護／保護差異，兩位獨立審查者分別檢查 Monitor／Runtime／領域及診斷輸出鏈，未發現可報告安全候選。

canonical findings SHA-256 dc80d86ff553bd12f57ec2167a29cc7ff2d6829999ab36061d79e3addc2c5465；coverage SHA-256 e86e0657ef5af51caf2062b7bbb6e1923920de86d16cef9589ee2bd7b35fb6e4。工具管理的原件保持原位。工具提供的使用量為部分歷史彙整，含 rollout_unavailable，不能作本次純增量成本；不將使用量不完整誤稱掃描覆蓋不足。

## 封裝原件

v2.1.28 完整腳本為 403700 bytes，SHA-256 8b3ec29aa2b26cb0b9708a91aed65e2d6411e09875e2ac87c70436f0eeec418d。版本設定以 release.json 為準；舊 v2.1.27 五項原件已按原 bytes／SHA 移至封存，其完整現行報告追加保存。修改保護適用範圍前保存 [原清單快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-23_34672b0.json)，沒有改寫原始雜湊。

## 發布後實際安裝

公開 latest 回應 200、版本 2.1.28、403700 bytes，SHA-256 與封裝一致；GitHub 只有 BiliCDN_TW.user.js 附件，API digest 相符，非 draft／prerelease。公開入口當次停在 Tampermonkey 中繼頁，完整舊本體仍等於 v2.1.27；使用者完成更新後才核對新版文件。

完整執行 IIFE（不含 metadata／管理器外包裝）401743 bytes，SHA-256 0d8b9e9c629c9432a605fa2994fd876d5f36ad31435863e93931471aab4ea3d1，與封裝同段一致；管理器 5.5.1、版本 2.1.28、Runtime／ControlCenter 各一個，Fetch／XHR installed。hooks 屬腳本觀察，不當作 Network 目的地確認。

Auto 1 倍有效窗口：15012.7 ms 內位置增加 14.971896 秒、影格增加 901；Auto 2 倍：15008.2 ms 內增加 30.017074 秒、影格增加 1800。各 16 筆樣本、十五個區段均保持同媒體、Auto、指定倍速、非 paused／seeking／ended／error，時間增加 >0.05 秒且影格增加，reloadCount 為 0。兩倍速均完成原生暫停／恢復；各次 Right 短 seek 的 userRevision 與 seekRevision 恰增一次，目標前進約五秒。

真實診斷輸出 28315 bytes，bufferTrend schemaVersion 1／algorithm buffer-window-v1、14 筆／7736 bytes，沒有原始 URL。此為唯讀報告檢查，沒有開啟控制中心或寫剪貼簿。私有安裝證據重播 node:test 五項全部通過、退出 0，與正式 1456 案分開；只證明已收集資料符合指定判定。

初始參照／結果綁定錯誤未取得有效採樣；切換倍速時浮動小窗的不可見控制項不算產品失敗。首次 2 倍系列起點仍 seeking，保留但不計持續播放；確認 seek 結束後才開始獨立完整窗口，沒有拼接。觀察均在單次呼叫完整 await，沒有跨呼叫背景 Promise。最後恢復原 2 倍播放、解除斷點／Debugger、釋放遠端物件群並關閉自有分頁；自有攔截、請求、timer、listener、subscription、wrapper 及分頁均零。本輪未安裝故障注入。

## 發布與安裝限制

本輪沒有量測真實網站卡頓率、誤介入率或 CPU／記憶體開銷。完成傳輸 bytes 不等於即時頻寬；影子候選不授予換線、探測或重載權限。自然起因、安裝版故障注入、背景／gate／剪貼簿寫入及歷史矩陣不重開。控制中心入口點擊沿用使用者跳過決定，不作阻塞。

外部連結未自動連網，私有證據未載入；精確歷史斷鏈／搬移網址限制由文件檢查分列，不宣稱全部連結有效。公開封存不讀取本機私有 payload，本輪沒有私有搬移。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

仍被不可變 Release 引用的 v2.1.8 入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版完整正文已原樣追加至 [v2.1.27 歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2127-完整報告2026-10-17)。其他版本由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯；舊 1134 案、實際安裝與原始限制不回寫。

## v2.1.29 完整報告（2026-10-24）

# BiliCDN_TW v2.1.29 緩衝候選 v3 驗證

日期：2026-10-23（Asia/Taipei）。發布前來源基準為 4ce7195，功能實作為 a268bab。舊版完整報告原文先追加保存，再更新本固定入口；原件及歷史結果不回寫。

## 驗證結果

| 層級 | 結果與界線 |
| --- | --- |
| 已完成的功能來源 N | 1773／1773 通過，較凍結基準新增 241 案；詳見下列原始功能證據 |
| 效用整合 N | 100 次執行全部有效且通過，含兩倍速各自的固定與保留情境 |
| 功能乾淨來源 N | 662 公開輸入，npm ci／verify／效用命令均退出 0，輸入雜湊零變更 |
| v2.1.29 升版驗證 N | 型別、101 模組架構、1773／1773、格式、文件／公開封存、完整 verify 通過；無略過或取消 |
| v2.1.29 乾淨來源 N | 669 公開輸入；npm ci、verify 1773 案及效用 100 案全部退出 0，輸入雜湊零變更；效用 JSON 與主工作區逐位元組一致 |
| 本輪安全差異 | 依風險不另開 Codex Security，理由見下節；舊掃描不作本次證據 |
| 來源瀏覽器 S | 本輪未執行 |
| 實際安裝 I | 使用者更新後，完整本體、管理器、唯一實例／hooks 及 Auto 1／2 倍正常操作與十五秒播放通過；故障救援未執行 |
| 公開交付 | main、v2.1.29 標籤、唯一腳本附件及公開 latest 完整位元組核對一致；實際資料見下列交付證據 |

## 行為契約與非干預

[完整 v3 功能報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BUFFER_CANDIDATE_V3_2026-10-23.md) 及 [逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CANDIDATE_V3_2026-10-23.json) 保存來源／情境雜湊、紅色契約、預期／實際及清理。產品修改前 58 個新契約為 26 通過／32 失敗，修正後全部通過；撤回 v2 原型的 FAIL 保持。

八秒窗口、下降至少兩秒、目前校正緩衝不超過十秒維持。首次成立從零確認，後續創低區間累計兩秒才成立；回補／持平當下撤銷顯示，未補回基準保留有界證據，完整補回、資格失效、八秒未創低及所有者變更清除。

每倍速的兩秒抖動、突發回補、低緩衝鋸齒各零候選；慢／快耗盡提前十八／三秒，兩種微量回補耗盡均提前五秒。短持平及極小回補正常對照仍各有兩段、合計四秒候選，不宣稱消除全部多餘候選或量得真實網站誤報率。

一般 6／12／15 秒、長 seek 15／30／15 秒及既有額度、冷卻、兩樣本 recovered、十五秒持續播放與終止後不重載契約維持。PlayerMonitor 唯一保存確認狀態；Runtime 只轉交、Recorder 只驗證複製輸出。診斷為 schemaVersion 3／buffer-window-v3，舊版本分開解析，內部證據與身分不輸出。容量與清理保持，沒有新增設定、持久鍵、依賴、計時器、網路工作或提前備援。

## 本輪安全差異

執行期差異限純數值確認、Monitor 自有記憶體狀態及既有診斷白名單版本，不擴大可信操作、Native 授權、網路、儲存或複製權限。Runtime、Routes、Recovery、Measurement 與控制觀察者來源不變，依專案風險規則不要求新增安全掃描。版本／原因白名單、去敏、副本隔離、有界性、重入及非干預由正式契約核對；這是風險判斷，不是新的掃描結論。

## 封裝與公開交付

v2.1.28 五項原件按原 bytes／SHA-256 歸檔，原成本比較只更新封存路徑，仍載入原 v2.1.27／v2.1.28 腳本。[升版前清單快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-23_4ce7195.json) 保存舊保護資料，不更新原件雜湊掩蓋變更。

確定性建置為 407926 bytes，SHA-256 為 e0c178987111d99ae69762287fe3769cc1af722a1ee6e586d125ce0ba8b2e9b4；版本為 v2.1.29。正式五檔封裝完成，四筆 checksum 與原始保護均核對；封裝後的完整 verify 再次通過。Release 只上傳 BiliCDN_TW.user.js；封裝後的快照不回寫，公開交付等後續結果只更新本現行報告。

[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.29) 已發布。發布提交為 f962bd0ce5678cb413cc861db0ea15fe22270c36，公開 main 與標籤當時均指向該提交；後續 main 文件提交不移動標籤。唯一附件名稱、大小、GitHub digest 及不使用登入憑證的公開 latest HTTP 200 全文均與本機原件一致。[交付與安裝逐項 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CANDIDATE_V3_DELIVERY_2026-10-23.json) 保存核對時間、雜湊、乾淨來源與原始正常取樣，與舊效用證據分開。

## 發布與安裝限制

本輪公開更新入口實際停在 Tampermonkey 中繼頁，新載入影片當時完整本體仍等同 v2.1.28；使用者完成必要手動更新後重新核對。Tampermonkey 5.5.1／腳本 2.1.29、完整可執行本體 405968 bytes／8b5778ed48ba542c43ef972ba3fdc1b6e109937502e22879ee38e388bc97f627（移除 metadata 與管理器外層包裝），與已發布本體一致。Runtime／ControlCenter 各一，Fetch／XHR 均為 installed、fetch-and-xhr-verified。

指定影片 BV1tFZZBQE57 維持 Auto，當次實際 3840×2160；1／2 倍分別以完整 await 的十五秒取樣驗證十五個一秒區段，每段時間增加大於 0.05 秒且影格增加，無 paused／seeking／error／ended。兩倍速的真實按鈕暫停／恢復、鍵盤短 seek 與倍速操作均有媒體狀態對照。沒有強制畫質或以標題宣稱 8K 通過；原 2 倍設定恢復，取樣計時器、斷點、除錯參照及自有分頁已清理。這是正常回歸，不能代替候選效用窗口或安裝版故障救援。

自然起因、故障注入、背景／gate／剪貼簿及歷史矩陣不重開；既有六組五十秒樣片仍為工具阻塞／未執行，不轉算通過。正常安裝另記，控制中心入口沿用跳過決定。

沒有量測真實網站卡頓率、救援成功率或瀏覽器純功能成本。傳輸 bytes 不等於即時頻寬，影子候選不授予控制權。外部文件連結未自動連網、私有 payload 未讀取；歷史斷鏈與搬移限制分列。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版完整報告見 [v2.1.28 歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2128-完整報告2026-10-23)，其他版本見 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。舊發布時 1456 案及安裝結果不回寫。

## v2.1.30 完整報告（2026-10-24）

# BiliCDN_TW v2.1.30 周期候選與診斷成本驗證

日期：2026-10-24（Asia/Taipei）。功能基準 60de147／v2.1.29，執行期實作 ff22213，效用證據 a8713c6。上一版完整正文已先追加保存，原發布產物與歷史結果不回寫。

## 驗證結果

功能來源完整 verify 1834／1834 通過，較本輪基準 1795 新增三十九案；相對已發布版 1773 新增六十一案。型別、102 模組架構、格式、文件／公開封存、確定性建置與封裝契約通過，無略過、取消或待實作。升版後完整 verify 同為 1834 案通過。乾淨公開來源 687 項輸入，先以 npm ci 安裝鎖定依賴，verify 1834 案及功能 100／周期 72 案均退出 0；檢查後輸入雜湊零變更，兩組逐案結果與主工作區完全相同。

[完整功能報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BUFFER_CANDIDATE_V4_2026-10-24.md) 與 [逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CANDIDATE_V4_2026-10-24.json) 保存來源／輸入雜湊、紅色契約、七十二次新整合、一百次原情境與四十八次成本比較，均有效且通過。紅色階段六十次為三十通過／三十失敗，修復後轉綠，舊證據不回寫。

兩倍速的兩秒周期 75% 回補耗盡均提前六十八秒出現候選，最後候選距耗盡兩秒；六秒完整回補正常對照由四十秒候選縮為首周期兩秒。共同前綴正常對照仍有五秒候選，不能預知未來回補。報告 schemaVersion 4／buffer-window-v4 增加有界 cycle 數值，短期趨勢與周期欠量分開解釋，候選不取得控制權。

## 行為契約與非干預

原一百組的情境雜湊、暖機／情境輸入、媒體軌跡及操作陣列與 v3 證據一致。一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻、生命週期兩次重載、兩樣本 recovered、十五秒持續播放及終止後一百二十 tick 契約維持。所有權、設定、持久欄位、依賴、計時器與網路工作不增加。

兩小時及傳輸情境保持樣本三十二／旁證一百二十八、趨勢三十二筆／8 KiB、Recorder 128 KiB／匯出 96 KiB 上限，清理核對通過。完整腳本本機配對成本每 tick 中位數約減少 31%，包含前輪 Recorder 容量優化；不能當作瀏覽器純功能開銷或真實播放改善。

## 本輪安全差異

Codex Security 掃描 d3b2242c-b346-4c59-9940-a04843cf492e 已完成，固定差異 67b45c4 至 ff22213，二十四項清單完成交叉審查，零可報告發現。範圍涵蓋投影、隔離、有界性與控制邊界；後續測試、原件搬移路徑與升版記帳另由自動檢查驗證，不冒稱同一掃描涵蓋全部後續提交。

## 交付與安裝狀態

v2.1.29 五項原件按原 bytes／SHA-256 搬入公開封存，原成本比較仍使用原始腳本。[升版前清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-24_a8713c6.json) 保留原保護資料。v2.1.30 本機確定性腳本 415345 bytes，SHA-256 124830e7d08e71ef34a2ba048c6624f578060276a09b01e0b9905c0f4175f03d。必要自動、安全與乾淨來源驗證已完成；[正式 v2.1.30 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.30) 已發布，發布提交 f4468f0a29bf97e5e359ae22020962f81a6ab3c4；遠端 main 當時與標籤解參照一致，後續文件提交不移動標籤。唯一附件名稱、大小與 digest，及無登入憑證的公開 latest HTTP 200 全文，均與本機一致。[交付與安裝 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CANDIDATE_V4_DELIVERY_2026-10-24.json) 分列完整證據；已發布五檔快照不回寫。

## 發布與安裝限制

本輪來源隔離未執行。公開更新入口當次停在 Tampermonkey 中繼頁，影片本體仍精確等同 v2.1.29；使用者完成必要手動更新後重新驗收通過。Tampermonkey 5.5.1／腳本 2.1.30、完整可執行本體 413387 bytes／fb14da950bcfff4e0a2951d494b7f474b0e24827518c595e18430f493e396ace 與已發布本體一致；Runtime／ControlCenter 各一，Fetch／XHR 均 installed、fetch-and-xhr-verified，即時報告為 schemaVersion 4／buffer-window-v4。

指定 BV1tFZZBQE57 維持 Auto，當次實際 3840×2160；1／2 倍各以完整 await 十五秒取得十六筆原生媒體樣本，十五個一秒區段時間增加大於 0.05 秒且影格增加，沒有 paused／seeking／error／ended。兩倍速真實按鈕暫停／恢復、綁定分頁原生鍵盤短 seek 均有實際狀態對照，重載計數為零；既有二倍設定恢復，自有計時器、斷點、來源參照及分頁已清理。locator.press 曾逾時、raw CDP Input 不支援，未作通過證據；使用有新能力前提的分頁原生按鍵完成。這是正常安裝回歸，不是候選效用或故障救援驗收。

原六組五十秒樣片維持工具阻塞／未執行，不拼接短窗口。自然起因、故障注入、背景／gate／剪貼簿及歷史矩陣不重開；控制中心入口沿用跳過決定。既有正常安裝結果只屬當時版本。

沒有量測真實網站誤報率、卡頓率或救援成功率；不啟用提前備援。外部文件連結未自動連網、私有證據未載入，歷史斷鏈／搬移限制分列。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.29 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2129-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。舊 1773 案及安裝結果保持。

## v2.1.31 完整報告（2026-10-24）

# BiliCDN_TW v2.1.31 可見性屬性還原所有權驗證

日期：2026-10-24（Asia/Taipei）。基準 f582069／v2.1.30，執行期修復 c65c506。上一版完整正文已原文追加保存；已發布五檔、歷史結果與安全原件不回寫。

## 驗證結果

新增三十五個具名契約：三十三個 VisibilityAdapter 單元案例、兩個真實 Runtime 整合案例（1／2 倍）。在未修改產品上，同一批斷言為十八通過／十七失敗，退出 1；修復後三十五案全部通過，退出 0。正常還原對照在紅色階段即通過。逐案名稱、來源雜湊、失敗與修復後結果見 [公開證據 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/VISIBILITY_OWNERSHIP_2026-10-24.json)。

功能來源及升版後完整 verify 均為 1869／1869，較 v2.1.30 增加三十五案；型別、102 模組架構、格式、文件／封存、確定性建置及封裝通過，無略過、取消或待實作。來源階段的乾淨副本有六百九十項輸入；加入 v2.1.31 封裝與公開證據後的新副本有六百九十七項。兩次 npm ci 與完整 verify 均退出 0，檢查前後輸入雜湊不變。最後報告與日誌補登只另跑文件、封存及差異核對，不冒稱新增執行期測試。

初次綠色執行有兩個整合案例錯把既有 Lifecycle reset 算成額外副作用；改以同一設定腳本的獨立正常對照核對，保留原失敗紀錄。初次嚴格型別檢查、受限工具程序的暫存 Git 權限，以及第一份乾淨副本的測試格式問題均已修正並重跑；不把這些失敗列為產品通過。

## 行為契約與非干預

每個成功安裝的屬性綁定原 document、完整原描述子及安裝 accessor；還原只在 getter、setter、enumerable、configurable 全部仍相符時執行。較新 getter／setter、資料屬性、刪除或旗標改動均保留。比對不呼叫屬性 getter；單項讀取／還原失敗不阻止其他清理，釋放後不重試。原有 setter、監聽器順序、真正可見性與 control-loss 訂閱生命週期保持。

Runtime 停用／啟用與獨立正常對照的 SDK 呼叫、reset 及三次設定寫入完全相同，沒有額外選路、探測、重載或寫入。整合案例先釋放所屬元件，再核對計時器、監聽器與儲存訂閱歸零；VisibilityAdapter 沒有新增計時器。

完整既有套件維持一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻、生命週期兩次重載、位置／倍速還原、新操作、晚到 Promise、兩樣本 recovered、十五秒持續播放及終止後一百二十 tick。候選 v4、設定、持久欄位、依賴及控制權不變。

## 本輪安全差異

Codex Security 掃描 42695205-75ca-42b8-b771-8fe7dc608187 已完成封存，固定差異 f58206939dde5507717ef24bf8efe84370acbd89 至 c65c5069d901bfa42045b05e886ec423c0f6e191。六項來源清單及三份變更指南完成審查，另由獨立架構審查交叉核對，零可報告發現、無待判定候選。這是指定差異審查，不是全儲存庫無漏洞保證；後續測試清理斷言與發布記帳由自動驗證承接，不宣稱同一掃描涵蓋全部後續提交。工具回報總 token 6,996,534，計量為 partial 且包含快取與共用歷史，不作本次純掃描用量。

## 來源隔離

IAB 自有 loopback 頁面載入實際 VisibilityAdapter 模組，在全新原生 iframe 分別驗證兩個屬性的正常繼承、accessor、資料描述子、較新 getter／setter、資料屬性、刪除、兩個旗標與重新啟用，共二十案通過。getter 執行數為零；不接正式 GM 儲存，結束 iframe 為零、來源服務及自有分頁已關閉。

第一次校準因 strict eval 的模組變數未暴露而失效，尚未執行產品斷言；改正取得模組方式並清理舊 iframe 後才重跑。首次工具呼叫送出至返回的 1340.5 秒僅為總間隔，批准等待與實際執行時間未分離，不據此宣稱執行超時。原失效紀錄保留。

## 交付與安裝狀態

v2.1.30 五項 Release 原件已按原 bytes／SHA-256 搬入公開封存；[升版前清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-24_c65c506.json) 保存保護資料。[v2.1.31 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.31) 已發布，發布提交 a4d5603abc98af8d76b90ae2007301a8b5abc854。當時遠端 main 與標籤解參照一致，唯一附件及無登入憑證的公開 latest HTTP 200 全文均為 415770 bytes／SHA-256 5461c534325ad2063007eb220576b2d4b5d9472cce9d3a00a773e23521dd2507，與本機逐位元組一致。後續文件提交不移動標籤，不回寫五項 Release 快照。

公開更新入口當次停在 Tampermonkey 中繼頁，影片本體仍精確等同 v2.1.30。使用者完成必要更新後，重新核對 Tampermonkey 5.5.1／v2.1.31、完整本體 413812 bytes／SHA-256 36e48b746b596638260c5821a87482e6ddde1331c0975b9d55920b228e725258，與已發布本體一致；Runtime／ControlCenter 各一，Fetch／XHR installed、fetch-and-xhr-verified。斷點只用於身分核對，已解除後才觀察播放。

指定影片保持 Auto，當次實際 3840×2160。1／2 倍真實按鈕暫停／恢復及分頁原生 Right 短 seek 均有狀態對照。有效窗口各以單次完整 await 取得十六筆樣本、十五個一秒區段；每段時間增加大於 0.05 秒且影格增加，倍速精確，沒有 paused／seeking／ended／error，reloadCount 為零。一倍經過 15049.1 ms、影片前進 15.0552 秒；二倍有效重跑經過 15125.6 ms、前進 30.247595 秒。

二倍首窗第十一個區段末出現 seeking，連續非尋位前提中斷且原收集器未記錄事件來源，判 INVALID／產品 verdict=null，不能作正常播放通過或新修復缺陷的證據。補上同窗 seeking／seeked 等媒體事件收集後只重跑一次，有效重跑沒有事件；原窗口完整保留，不拼接或覆寫。收尾斷言曾遇跨 realm 空陣列原型差異，改用事件數精確等於零驗證，產品期待不變。原有二倍設定恢復，自有 timer／listener、斷點、遠端物件參照及分頁均清理；三份乾淨來源暫存目錄已移除。

[交付與安裝 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/VISIBILITY_OWNERSHIP_DELIVERY_2026-10-24.json) 保存版本、雜湊、逐秒資料、逐案有效性與清理結果。正常安裝回歸與來源隔離分開，不替代故障救援驗收。

## 發布與安裝限制

所有權依可觀察描述子判斷，無法辨識完全相同描述子的重新安裝來源；未增加原生 getter 身分認證，既有取值失敗的保守行為保持。必要自動、安全、公開下載與安裝正常回歸均已分層記錄；一次無效安裝窗口保留，不等同已定位網站尋位起因。

本輪安裝回歸只涵蓋指定 BV1tFZZBQE57 的 Auto 1／2 倍正常播放、暫停／恢復、短 seek 及十五秒進度。控制中心入口沿用跳過決定。自然起因、故障注入、背景／gate／剪貼簿、六組五十秒樣片及歷史矩陣不重開。沒有量測真實網站誤報率、卡頓率或救援成功率；不啟用提前備援。外部文件連結不自動連網，私有證據及不可變歷史連結限制分列。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.30 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2130-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。舊版本結果保持。

## v2.1.32 完整報告（2026-10-24）

# BiliCDN_TW v2.1.32 量測中繼資料驗證

日期：2026-10-24（Asia/Taipei）。基準 ac44474／v2.1.31，執行期修復 5fa25f8。只改善量測中繼資料的驗證與既有鎖內提交，不新增設定、持久欄位、依賴或計時器。

## 驗證結果

新增三十五個具名契約：三十個單元、五個真實 Store／MeasurementController 整合案例。原產品首次三十一案為九通過／二十二失敗，退出 1；額外健康游標上限案例在修正前使三十五案為三十四通過／一失敗，退出 1；最終三十五案全部通過，退出 0。正常對照、原始失敗、各階段來源雜湊及逐案名稱保存在 [公開 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/MEASUREMENT_METADATA_2026-10-24.json)。

功能來源完整 verify 1904／1904，較 v2.1.31 增加三十五案；型別、102 模組架構、格式、文件／封存、確定性建置及封裝通過，沒有略過、取消或待實作。七百項輸入的乾淨來源副本 npm ci 與完整 verify 均退出 0，輸入雜湊不變，副本已清理。升版後完整 verify 再次 1904 案通過；含封裝的全新副本有 707 項輸入，npm ci／verify 均退出 0，輸入不變，副本已清理。最後補登交付結果只再執行文件／封存與差異核對，不宣稱新增執行期案例。

原工具程序的暫存 Git 權限失敗及測試型別／格式調整均保留在本機日誌，完成修正後重跑；不以失敗執行宣稱通過。新案例屬既有正式 measurement-state 套件，沒有獨立產品測試橋接。

## 行為契約與非干預

MeasurementMetaStore 只讀 schema 2 的自有資料描述子，拒絕陣列、繼承欄位、accessor 與數值強制轉換。catalogCursor 限非負安全整數；lastChallengeAt 限有限、非負且不晚於明確注入的目前時間，合法小數與真正零保留。非法欄位各自歸零，不連帶丟棄另一合法值。

get 重新讀取最新儲存，不寫入或遷移；update 以最新合法值合併，非法部分更新保留合法目前值，只寫 schema、catalogCursor、lastChallengeAt、updatedAt。未知歷史欄位只在明確更新時不再保存，不事後清空其他使用者資料。回傳副本互不影響；儲存 get／set／delete 例外保持原傳播語意。

起播選擇仍使用同步快照，不因等鎖延長起播期限。既有 withLock 回呼取得鎖後先核對標記、重讀目前游標，再核對標記及遞增；兩個等待者與外部更新不再被舊游標覆蓋。起播與健康量測游標達安全整數上限時歸零。健康計畫繼續在既有鎖內重新檢查資格、保存冷卻與安排工作。

只有 MeasurementController 啟動主動探測；路線、授權、親和、恢復、控制觀察與診斷所有權不變。完整既有契約維持一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻、生命週期兩次重載、位置／倍速、新操作、晚到 Promise、兩樣本 recovered、十五秒持續播放及終止後一百二十 tick；候選 v4 不變。

## 本輪安全差異

新的 Codex Security 掃描 b0be17ea-8c04-4dc4-b6c4-e8cf890c80a7 已完成封存，固定 ac4447451c22125931feb56535b1854ec86712e1 至 5fa25f82d675eef14bc177279d978ceb1b3030d1。六項來源清單與四份變更指南完成檢查，獨立架構審查交叉核對；零可報告發現、無待判定候選。這是指定差異審查，不是全案無漏洞保證。後續版本／文件／封裝記帳由自動核對承接，不宣稱掃描涵蓋所有後續提交。

工具回報總 token 5,780,067，coverage 為 partial，包含快取及共用歷史，另有缺失 thread；不作本次獨立掃描成本。

## 來源隔離

IAB 自有頁面載入真實 Store 與 MeasurementController，以記憶體儲存、模擬 probe 和原生 Web Locks 驗證八項：原生鎖可用、非法游標獨立預設、唯讀不遷移、四欄白名單、未知 getter 零執行、起播不等待被持有的 metadata 鎖、兩個排隊回呼保存最新游標及冷卻，以及清理。全部通過；自有 timer、活動鎖及儲存項目歸零。

單頁兩個控制器不是實際跨分頁 GM 驗收。未接正式 GM 或執行真實 CDN 探測；來源分頁及服務已關閉。第一次本機服務在受限程序中無法由 IAB 連線，沒有產品斷言；改用主機服務後完成。原錯誤分頁由使用者關閉，工具已核對不存在。

修正後工具呼叫送出至返回為 4014.3937 秒總間隔；實際執行、批准等待及其他等待沒有分離量測，均保留未知，不能據此判為執行超時。

## 發布與安裝狀態

v2.1.31 完整報告原文追加保存，五項 Release 依原 bytes／SHA-256 搬入公開封存。[升版前清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-24_5fa25f8.json) 保留原保護資料。[v2.1.32 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.32) 已發布，發布提交 30ffffd226c55f1a12207b14d5743d34beb4aa26。當時遠端 main 與標籤解參照一致；唯一附件及無登入憑證的公開 latest HTTP 200 全文均為 417076 bytes／SHA-256 156d4b0f80fc30c8e88a220bc39727c49b95408585e6c39bf7c9d193f8737e0d，與本機逐位元組一致。後續文件提交不移動標籤、不回寫五項 Release 快照。

公開更新入口首次停在 Tampermonkey 中繼頁，工具清單沒有可操作的管理器確認頁；新載入指定影片的完整本體仍為 413812 bytes／SHA-256 36e48b746b596638260c5821a87482e6ddde1331c0975b9d55920b228e725258，精確等同已發布 v2.1.31。當時 v2.1.32 安裝身分與 Auto 1／2 倍正常回歸記為工具阻塞／未執行，產品判定為 null；原紀錄保持，不以後續結果回寫。

首次嘗試未重複請求工作授權或使用者操作；發布交付完成後保留上述實際阻塞。自有更新與影片分頁已關閉，Debugger 已解除，未建立故障攔截或額外播放收集器。[交付 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/MEASUREMENT_METADATA_DELIVERY_2026-10-24.json) 保存公開校驗、完整本體及清理證據。

使用者確認完成更新後，於 2026-10-24 的新文件核對 Tampermonkey 5.5.1／v2.1.32，完整本體 415118 bytes／SHA-256 d0286eb6ef089cb5d89432cc0fef65fa59f35cfb948e880f452f52b9a5cb548e 與發布檔一致；重載後再次全文比對相同。Runtime／ControlCenter 各一，Fetch／XHR installed、fetch-and-xhr-verified。短暫 Debugger 只取得身分，斷點與暫停在操作及播放窗口前解除。

指定影片 BV1tFZZBQE57 保持 Auto，當次實際 3840×2160。1／2 倍各完成真實按鈕暫停／恢復與分頁原生 Right 約五秒短 seek，再各以單次完整 await 取得十六筆樣本、十五個一秒區段。每區段時間增加大於 0.05 秒且影格增加，倍速精確、同媒體與內容，沒有 paused／seeking／ended／error 或新可信輸入；同步媒體事件收集為零。1 倍經過 15018.8 ms、影片前進 15.017997 秒；2 倍經過 15011.9 ms、前進 30.021783 秒。兩窗首次即有效通過，recovery 保持 healthy，reloadCount 為零。

倍速選單前兩次定位把顯示文字當成 listitem 的無障礙名稱，未找到項目；依已觀察文字修正後成功。這是操作定位失敗，尚未開始播放窗口，不是產品失敗，也未用重跑挑選窗口。原二倍速已恢復，自有計時器、監聽器、斷點、遠端物件參照及分頁均清理。

[安裝版逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/MEASUREMENT_METADATA_INSTALLED_2026-10-24.json) 保存逐秒、操作前後、有效性及清理結果。另以五個具名 node:test 重播身分、兩倍速操作／進度、清理與五檔不變條件，全部通過；這五個證據檢查不加入正式 1904 案。本輪正常安裝回歸已完成，原中繼頁阻塞、來源隔離及實際安裝分開記錄。

## 發布與安裝限制

普通欄位讀取不執行 getter 或強制轉換，但 Object.getOwnPropertyDescriptor 仍可能觸發 Proxy trap；沒有承諾任意 Proxy／受損 GM 平台隔離。缺少 Web Locks 時沿用直接執行退化，不宣稱跨分頁互斥。get／update／clear 本身不另外加鎖。

時鐘非法時以零處理；時鐘倒退使原冷卻落在未來時，該欄失效歸零。沒有新增跨分頁單調時鐘；探測仍須通過原資格與額度。白名單是明確 metadata 更新的持久邊界，不是全儲存清理或安全沙箱。

本輪完成的安裝版只涵蓋管理器、完整本體、唯一實例、hooks 與指定影片 Auto 1／2 倍正常播放、暫停／恢復、短 seek 及十五秒進度。控制中心入口維持依指示跳過；自然起因、故障注入、背景／gate／剪貼簿、六組五十秒樣片與歷史矩陣不重開。不宣稱真實卡頓率或救援成功率改善，不啟用提前備援。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.31 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2131-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。舊結果保持。

## v2.1.33 完整報告（2026-10-24）

# BiliCDN_TW v2.1.33 緩衝候選到期驗證

日期：2026-10-24（Asia/Taipei）。基準 4e06eac／v2.1.32，執行期修復 d6197de。只修正唯讀周期確認額度的到期處理；不調整門檻、不啟用提前備援。

## 驗證結果

新增三十四個具名契約：三十個純領域單元、四個真實 Monitor／Runtime／Recorder 整合案例，1／2 倍各自登記。未修改產品為十八通過／十六失敗，退出 1；最小修復後同一批斷言三十四案全通過，退出 0。[逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CYCLE_RENEWAL_2026-10-24.json) 保存來源雜湊、紅綠結果、固定輸入、完整前後觀察與來源隔離。

首次綠色嘗試中，四案把報告 creditMs 誤當成專屬周期額度而失敗；該欄原本是短期及周期確認的最大值。修正測試語意後，在舊產品重新取得十八通過／十六失敗，再以相同斷言轉綠；沒有降低候選或確認時間的要求，原失敗仍保存。

功能來源完整 verify 1938／1938、tooling 398 案、型別、102 模組架構、格式、文件／封存、確定性建置及封裝全部通過。全新七百一十項輸入副本 npm ci／verify 退出 0，輸入雜湊不變，副本已清理。第一次乾淨副本因受限 Git 暫存失敗而漏入新測試，型別檢查失敗；修正環境後另開新副本重跑，原紀錄保留。升版後完整 verify 再次 1938 案通過；另以含封裝的 717 輸入全新副本執行 npm ci／verify，均退出 0、輸入不變且已清理。發布準備時尚未暫存搬移曾使文件檢查找不到舊 Release 路徑，更新索引後文件及完整驗證全通過，原日誌保留。

## 行為契約與非干預

根因是最近欠量超過八秒時，程式只清除欠量與時間戳；若同筆樣本結束回補並建立新欠量，後段便沿用先前 cycleCreditMs。現在到期分支同時撤銷該額度，新證據首次成立從零開始，1999 ms 不確認、2000 ms 才可確認。7999／8000 ms 尚有效，8001 ms 才到期；獨立且仍有效的短期證據保持原判定。

| 固定情境（各 1／2 倍） | 舊實作 | 修正後 |
| --- | --- | --- |
| 舊證據到期、單次下降後立即回補 | 第 17 秒多出一秒候選；合計兩段、兩秒 | 該段消失；只保留先前合法的一段、一秒 |
| 舊證據到期、新欠量持續下降 | 第 17 秒直接沿用舊確認；合計四秒 | 第 19 秒完成新的兩秒確認；合計兩秒 |

原有一百次功能情境及七十二次周期開發／保留情境在修復前後全部有效、通過，完整結果物件逐項相同，包含候選段、十五秒後續、首次／最後提前量、輸入、操作、副作用、容量與清理。兩小時情境仍在原容量限制內。這是指定離線模型的非干預及效用證據，不是網站誤報率或救援成功率。

PlayerMonitor 仍是唯一候選狀態所有者；純函式只回傳下一狀態，Runtime 轉交、Recorder 投影。沒有新增欄位、計時器、依賴、持久資料或網路工作。schemaVersion 4／buffer-window-v4 保持，屬既有到期契約修復；歷史 v4 結果仍以當時來源為準。

一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻及生命週期兩次重載維持。完整套件包含位置／倍速還原、新操作、晚到 Promise、兩樣本 recovered、十五秒持續播放及終止後一百二十 tick；既有路線、探測、親和、寫入與控制所有權不變。

## 本輪安全差異

本輪風險評估：執行期差異只有純領域到期分支撤銷既有數值狀態，沒有新增輸入、權限、資料輸出、網路、持久化或控制路徑。依既有按風險規則，不另執行 Codex Security 掃描；不把上一版掃描當成本輪安全通過。型別、架構、資料邊界及非干預由本輪自動契約覆蓋。

## 來源隔離

Codex IAB 自有 loopback 頁面載入實際 assessBufferTrend／observeBufferCycle 來源，以六十秒健康前置及固定合成時間執行四個 1／2 倍對照，全部通過；同時核對輸入未被修改。沒有接正式 GM、建立產品控制器、修改影片 getter 或注入故障。純函式沒有自有 timer／listener／subscription；分頁與服務已清理。這只證明瀏覽器中相同來源的計算，不是安裝版故障救援。

## 發布與安裝限制

v2.1.32 完整報告原文追加保存，五項 Release 按原 bytes／SHA-256 歸檔；[升版前清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/originals/PRE_RELEASE_2026-10-24_d6197de.json) 保留保護基準。本次執行期檔案不在 unchangedFiles 中，沒有解除或重算舊來源保護。

[v2.1.33 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.33) 已發布，發布提交 bbc4b27789a01eaf1f7d34a8d2fa4362c58cff30。當時遠端 main 與標籤解參照相同；唯一腳本附件與無登入憑證的公開 latest HTTP 200 全文均為 417110 bytes／SHA-256 892fb339625d4d2a241ce4387050c8d08201e224c6211844c5be5f0eaad5a761，與本機逐位元組一致。後續文件提交不移動標籤、不修改 Release 快照。

首次公開更新入口停在 Tampermonkey 中繼頁，工具沒有可操作的管理器確認頁。新載入指定影片的完整本體為 415118 bytes／SHA-256 d0286eb6ef089cb5d89432cc0fef65fa59f35cfb948e880f452f52b9a5cb548e，精確等同 v2.1.32；新版本應為 415152 bytes／SHA-256 febc3f34f91e834cf4ac05d162b754e259ddc4508a14a4362b6e83bc19de69e2。當時 v2.1.33 管理器／singleton／hooks 及 Auto 1／2 倍正常回歸均未執行、產品判定 null；原紀錄保持，不以後續結果回寫。

首次嘗試未重複要求發布或工作批准；當時後續安裝核對需要同一 IAB 的管理器實際完成更新。自有影片、更新分頁及 Debugger 已清理，沒有留下故障攔截或背景收集器。公開發布、來源驗證與文件交付已結案，安裝限制另列於 [交付 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CYCLE_RENEWAL_DELIVERY_2026-10-24.json)。

首次回補前的共同輸入仍可能產生候選；小幅回補、真正緩慢耗盡及真實網站節奏的取捨沒有被本次修復全面解決。診斷 creditMs 不能單獨解讀為候選已成立，仍須看 candidate、原因碼及資料品質。

控制中心入口依指示跳過；自然起因、安裝故障注入、背景／gate／剪貼簿、六組五十秒樣片及歷史矩陣不重開。不宣稱降低真實卡頓率，不啟用預測救援。

## 更新後的安裝版正常回歸

使用者確認完成更新後，於 2026-10-24 的新文件核對 Tampermonkey 5.5.1／v2.1.33；完整執行本體為 415152 bytes／SHA-256 febc3f34f91e834cf4ac05d162b754e259ddc4508a14a4362b6e83bc19de69e2，與已發布腳本一致，重載後再次全文比對相同。Runtime／ControlCenter 各一，Fetch／XHR installed、fetch-and-xhr-verified。Debugger 只用於身分檢查，斷點及暫停在操作與播放窗口開始前解除。

指定影片 BV1tFZZBQE57 保持 Auto，當次實際 3840×2160。1／2 倍各完成真實按鈕暫停／恢復、原生 Right 約五秒短 seek，再以單次完整 await 取得十六筆樣本、十五個一秒區段。每區段時間增加大於 0.05 秒且影格增加，倍速精確、同媒體與內容，沒有 paused／seeking／ended／error 或新可信輸入；同步媒體事件收集為零。

| 窗口 | 實際經過 ms | 影片前進秒數 | 影格增加 | 合格區段 |
| --- | ---: | ---: | ---: | ---: |
| 1 倍 | 15010.0 | 15.009813 | 900 | 15／15 |
| 2 倍 | 15007.9 | 30.015718 | 1799 | 15／15 |

兩個窗口首次即有效通過，Recovery 保持 healthy、reloadCount 為零。原二倍速已恢復；自有 timer、listener、subscription、斷點、遠端物件參照及分頁均歸零，未留下跨呼叫背景 Promise。

[安裝版逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CYCLE_RENEWAL_INSTALLED_2026-10-24.json) 保存操作前後、逐秒資料、有效性與清理結果。五個具名 node:test 重播身分、各倍速操作／進度、清理與五項 Release 原件不變條件，全部通過；這五個證據檢查不加入正式 1938 案。原中繼頁阻塞、來源隔離與更新後正常安裝分開記錄；後續僅提交文件，不改版本、標籤、附件或已發布快照。

本輪只證明正常安裝操作與這兩段連續播放；未測安裝版故障救援或真實候選效用，不將十五秒窗口補算為先前未執行的六組五十秒樣片。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.32 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2132-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。舊結果保持。

## v2.1.34 完整報告（2026-10-24）

# BiliCDN_TW v2.1.34 低緩衝候選驗證

日期：2026-10-24（Asia/Taipei）。基準 b4f997c／v2.1.33，執行期功能提交 a32cff3。新增唯讀低緩衝分支，補足慢下降及未補足周期漏報；不啟用提前備援，不改救援期限或狀態所有權。

## 驗證結果

先凍結來源、初始緩衝、六十秒健康前置、外部停滯標註及期待，再於未修改產品執行六十八案：二十二通過、四十六失敗，真實退出碼 1。修復後同批契約六十八案全通過，退出 0。主要二十案與獨立保留四十八案各自以 1／2 倍登記，不把多元件整合算成單元測試。

[逐案完整 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_LOW_V5_2026-10-24.json) 保存來源／情境雜湊、紅綠斷言、完整輸入／輸出、候選段、首次／最後提前量、最大空窗、十五秒後續、資料品質、操作軌跡及清理。固定輸入 SHA-256 為 9fd9fce86dc0e84736f6ae06a2acad26b5fce29c4311770ce00916690aef9e17。CLI 歷史基礎工具來源與本輪 b4f997c 比較基準分列，不重新解釋舊 candidate。

正式套件由 1938 增至 2175 案，新增 237 案；其中 tooling 410 案。功能來源完整 verify、型別、102 個執行期模組架構、格式、文件／封存、確定性建置及差異檢查通過。全新來源副本不帶既有 node_modules 或私有工作資料，npm ci、完整 verify 2175 案及低緩衝命令六十八案均退出 0。後續升版驗證另記於交付紀錄，不回寫 v2.1.33 發布時 1938 案。

初次原型曾因離線讀取器尚未接受 v5 證據而拒絕資料；另一次完整驗證的新投影斷言，錯將未發布的 reset 快照與 Recorder 上次資料比較。修正版本讀取器及只在完成發布的 tick 核對投影後，重跑固定期待全部通過；沒有放寬候選時間、正常上限或保留組。原失敗日誌保留。基準第一次在受限程序的 Git 工具情境遇權限失敗，主機環境重跑未修改產品 1938 案通過，兩次結果分開保存。

## 效用與正常對照

下表兩倍速分別取得相同結果；時間均為情境開始後的實際秒數，健康前置不計入。

| 固定耗盡情境 | 首次候選 | 提前量 | 正常配對 |
| --- | ---: | ---: | --- |
| 十二秒緩衝，每秒減少 0.1 秒 | 82 秒 | 38 秒 | 第 85 秒補回；一段、三秒候選 |
| 十二秒緩衝，每秒減少 0.2 秒 | 42 秒 | 18 秒 | 第 45 秒補回；一段、三秒候選 |
| 十二秒緩衝，每秒減少 0.249 秒 | 35 秒 | 14 秒 | 第 38 秒補回；一段、三秒候選 |
| 四秒緩衝，三秒周期補回 75% | 8 秒 | 6 秒 | 第 10 秒補回；一段、一秒候選 |
| 四秒緩衝，四秒周期補回 75% | 7 秒 | 4 秒 | 第 9 秒補回；一段、一秒候選 |

正常配對首次完整回補立即撤銷，觀察至至少 120 秒沒有再次候選。十個共同前綴契約確認耗盡／正常配對在事件分歧前逐樣本相同，產品沒有取得未來停滯標註。

獨立保留組涵蓋 4.5／5 秒、三／四秒周期與 60%／85%／95% 回補，七／十二秒的 0.125／0.175 秒慢下降，以及完整回補、兩秒抖動及不規則取樣；耗盡案至少提前三秒，完整回補及抖動無新增候選。原有一百次功能及七十二次周期情境全部有效通過：正常候選段數／總時間未增加，耗盡首次提前量未縮短、最大空窗未增加、最後候選符合原門檻。副作用、清理及情境雜湊一致。

## 行為契約與非干預

保留 v4 短期／周期結果優先；只有完整八秒有效窗口、校正緩衝不超過四秒，且持續嚴格下降或仍有有效周期欠量時，才啟動獨立低緩衝確認。首次累計為零，後續創低區間累計滿兩秒；回補、持平、未創低不顯示候選，完整補回或證據失效清除。證據類型改變不借用額度；到期與新證據同筆時先清除再從零開始。

PlayerMonitor 在既有候選狀態保存 lowConfirmation，重用樣本窗口；純函式接收明確時間及唯讀資料，Runtime 只轉交，Recorder 白名單投影。schemaVersion 5／buffer-window-v5 新增有界 lowBuffer 證據；離線工具分別接受 v1～v5。舊報告及原件不改。沒有新設定、持久欄位、依賴、網路、計時器或控制 API。

新契約涵蓋四秒與 1999／2000、7999／8000／8001、1500／1501 ms 邊界，重讀／倒退／非法值、進度／影格、證據切換、內容／核心／倍速／表示／路線／操作失效、重入與停止。診斷驗證版本／原因／證據一致、缺少證據拒絕 true、去敏、副本隔離、容量及清除。

真實 Routes／Recovery／Monitor／Runtime／Recorder 整合確認低緩衝候選不新增決策、親和、探測、SDK 或寫入。一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻與生命週期額度保持；完整既有契約涵蓋位置／倍速、新操作、晚到 Promise、兩個有效樣本 recovered、十五秒持續播放與終止後 120 tick。

兩小時、固定內容切換與傳輸旁證整合各倍速通過；新增長情境觀察到樣本最多九筆、完成旁證八筆、趨勢十五筆／7646 bytes、報告 21134 bytes，保持既有上限。既有超量、32 筆／8 KiB、Recorder 128 KiB／匯出 96 KiB 契約仍通過。所屬資源釋放後先核對 timer／subscription 歸零，再釋放 FakeClock。

## 本輪安全差異

新的 Codex Security 差異掃描 e8288ee7-8aed-4ed3-a944-8e038249ad55，固定範圍 b4f997c 至 a32cff3，已完成全部三十五個變更檔案與直接支援路徑審查，未發現可報告安全問題。使用新產生的儲存庫威脅模型與獨立交叉審查，未沿用舊版安全結果；範圍涵蓋低緩衝數值證據、診斷白名單、版本讀取、有界性及控制所有權。這是差異審查與本輪自動證據，不宣稱經過安裝版攻擊或故障測試。掃描識別及摘要另存於本輪交付證據，canonical 原件維持工具管理。

IAB 自有 loopback 隔離頁載入本輪實際純模型、診斷驗證器及評分器，六十八案通過，核對輸入不變與投影可接納；未接正式 GM，沒有產品控制操作。這不取代 Node 真實元件投影相等契約，也不是實際安裝播放證據。來源 bundle SHA-256 為 bf30cdd9ef1842d61cd7a8df6a127e6108e0ec51a568ea320bc62a622ce8abd2；自有分頁與服務均已關閉，未留下計時器、訂閱、攔截或跨呼叫背景工作。

## 發布與安裝限制

v2.1.33 完整報告原文追加，五項 Release 原始位元組歸檔；保留原封存清單快照與不可變合成證據。本輪執行期檔案沒有適用 unchangedFiles，未解除或重算舊來源保護。版本升為 v2.1.34，公開提交／標籤／唯一腳本附件與 latest 校驗待發布後另記；本快照不預先宣稱安裝版通過。

正常回補之前仍可能產生候選；共同前綴不可預知、下降後持平、突然失效與資料不足仍是限制。本輪補足指定模型的兩類漏報並維持既有成本上限，不代表量得真實網站誤報率或救援成功率。candidate 仍只供診斷，不啟用提前備援。

控制中心入口依指示跳過。自然起因、安裝版故障注入、六組五十秒樣片、背景／gate／剪貼簿及歷史矩陣均不恢復；來源隔離、正常安裝與公開發布分開記錄。

## 公開交付與當次安裝核對

[v2.1.34 正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.34) 已發布，發布提交 26171960a3eb151518caf8024f197b16c6be2529。當時遠端 main 與版本標籤解參照一致；唯一 BiliCDN_TW.user.js 附件及公開 latest HTTP 200 全文均為 420404 bytes／SHA-256 504f63ffa61cce2d974ef4722344919d63ecadb5e542e362aad87948c3608392，與本機逐位元組相同。

升版完整 verify 再次 2175 案通過；735 項輸入的全新來源副本 npm ci／verify／低緩衝命令全部退出 0，輸入雜湊不變。功能階段 728 項副本與本次副本均已移除，自有證據與日誌留在本機封存。第一次升版檢查發現報告缺少歷史引用的章節錨點，恢復原 Markdown 標題後重新封裝未發布快照、完整與乾淨驗證皆通過。正式發布後不回寫 Release。

文件檢查通過；仍保留七個不可變舊失效連結、430 個歸檔後歷史網址限制、十八個私有證據引用及 343 個未連網外部連結，不能稱為全部網址均可達。封存檢查通過 399 個搬移項目、五十六份閱讀版、286 筆校驗記錄。npm ci 提示三個既有開發依賴低風險 advisory；本輪沒有升級依賴或執行強制 audit 修正，不將差異安全審查視為完整依賴稽核。

當次公開更新入口停在 Tampermonkey 中繼頁，工具未取得可操作的管理器確認頁。新載入指定影片的完整執行本體為 415152 bytes／SHA-256 febc3f34f91e834cf4ac05d162b754e259ddc4508a14a4362b6e83bc19de69e2，精確等同 v2.1.33；新版預期本體為 418446 bytes／SHA-256 74ba2f9c35de15ed939a8359227979acee4b15f2eb0abf1f8a38b222b704dd59。因此新版管理器／唯一實例／hooks、Auto 1／2 倍正常操作及十五秒播放均未執行，判定 null，不能用舊版播放或來源隔離補算。

已提出必要的管理器手動更新；沒有重複詢問發布或既有工作授權。自有影片／更新分頁及 Debugger 已關閉，沒有斷點、故障攔截或背景收集器。發布與文件交付完成，安裝正常回歸待實際更新後另記；[交付 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_LOW_V5_DELIVERY_2026-10-24.json) 保存遠端、公開下載、安全識別、清理與未執行結果。

## 使用者更新後的實際安裝正常回歸

2026-10-24 使用者確認更新後，另開指定影片 BV1tFZZBQE57，核對 Tampermonkey 5.5.1／腳本 v2.1.34；完整執行本體 418446 bytes／SHA-256 74ba2f9c35de15ed939a8359227979acee4b15f2eb0abf1f8a38b222b704dd59 與發布原件的完整 IIFE 相同。Runtime／ControlCenter 各一個，Fetch／XHR hooks 均為 installed／fetch-and-xhr-verified；診斷實際為 schemaVersion 5／buffer-window-v5。初次更新入口受阻與舊版本體紀錄保持原判定，不以本次結果覆寫。

| 實際安裝項目 | 結果 |
| --- | --- |
| Auto 1 倍 | 暫停／恢復／約五秒短 seek 通過；十五秒窗口實際 15014.2 ms，十六個樣本、十五個區段均時間增加 >0.05 秒且影格增加 |
| Auto 2 倍 | 暫停／恢復／約五秒短 seek 通過；十五秒窗口實際 15054.4 ms，十六個樣本、十五個區段均時間及影格增加 |
| 身分及品質 | 兩窗同一媒體／內容、實際倍速固定、3840 × 2160；沒有 seeking／paused／ended／error 或新輸入中斷 |
| 救援與清理 | 兩窗沒有額外救援事件或 reload，結束為 healthy／reloadCount 0；自有 timer／listener／subscription／斷點／遠端參照組／分頁全數歸零 |

原始倍速為二倍，結束保持二倍；觀察使用既有快照及唯讀數值，未修改產品欄位、getter、GM 資料或建立控制器。每窗在單次有界呼叫內完整 await，finally 釋放資源。身分校準時曾見較早 route-failure 意圖已 recovered、reloadCount 0；發生於本次有效窗口之前，保留原讀值，不據此推斷自然起因或故障救援效果。

另以五個具名 node:test 重播真實證據，五項通過、零失敗／略過／取消；獨立於正式 2175 案。發布的五個原件再次逐檔校驗不變。[安裝證據 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_LOW_V5_INSTALLED_2026-10-24.json) 保存完整樣本、操作、完整本體身分與重播結果；畫面與收集原件留在本機私有封存。文件及封存檢查、git diff --check 通過後提交結案，發布標籤與附件不改。

本次只證明正常安裝回歸；不宣稱真實低緩衝漏報率、誤報率或故障救援成功率改善。控制中心入口仍依指示跳過，六組五十秒樣片、自然起因、安裝故障注入及歷史矩陣保持未執行／停止。交付及自有資源清理結案，沒有自主續跑中的瀏覽器窗口。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.33 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2133-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。


## v2.1.35 完整報告（2026-10-24）

# BiliCDN_TW v2.1.35 候選持續性與撤銷品質驗證

日期：2026-10-24（Asia/Taipei）。固定基準 f505704／v2.1.34，功能提交 5c5f982。新增每份有效部分周期證據最多一次的尾段補顯，僅供診斷；救援期限、動作額度與狀態所有權保持。

## 驗證結果

在未修改產品上先執行新整合契約：132 案中 110 通過、22 真實失敗，退出碼 1；另有純領域紅色契約 70 案中 38 通過、32 失敗。固定正常撤銷對照通過，沒有把十三秒累計候選誤寫成持平後殘留。修復後原批契約轉綠，擴充正式套件由 2175 增至 2595 案，新增 420 案；tooling 434 案。新增多元件案例明列整合，不算單元測試。

[完整逐案 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CONTINUITY_V6_2026-10-24.json) 保存基準與來源／情境雜湊、132 案紅色斷言與綠色完整輸入／輸出、240 案既有指標比較、候選段、十五秒後續、覆蓋品質、操作與清理。紅色完整原始輸出另留私有封存，公開記錄其 bytes／SHA-256 及全部逐案斷言。固定輸入雜湊為 586fef8f888dd53b7fa1def6745617356bf7c772e88f1505a66bcc02f3d9fa09。

功能階段完整 verify 2595 案、格式、型別、102 個執行期模組架構、文件／封存、確定性建置、語法及差異檢查通過。746 項輸入的乾淨來源副本未攜帶 node_modules、Git 或私有工作資料；npm ci、完整 verify 與 continuity 132 次執行均退出 0，輸入雜湊不變，暫存副本已清除。升版及公開交付結果另追加，不改寫 v2.1.34 發布時 2175 案。

升版後完整 verify 2595 案通過。最終 753 項輸入的乾淨來源 npm ci、完整 verify 及 continuity 132 次執行均退出 0，來源雜湊保持且暫存副本清除。首輪乾淨發布驗證因新公開 JSON 受既有忽略規則排除而失敗；精確加入該份合成證據後另開副本重跑，保留首輪失敗，不調整產品或斷言。

基準第一次完整驗證在受限程序遇六個 Git 暫存情境權限失敗；其餘產品案例通過，主機環境獨立重跑原 tooling 410 案通過，不能把第一次完整執行算成成功。開發中修正了指標測試的 owner/state 前提與 1500 ms 測試的同步時間戳；未調整固定候選時間、正常成本或停止門檻。原日誌保留。npm ci 回報三項既有低風險開發依賴 advisory，本輪不升級依賴或強制 audit 修正。

## 效用與撤銷品質

所有固定情境各自使用初始緩衝完成六十秒健康前置，1／2 倍分案。五組主要耗盡配對結果一致：

| 初始校正緩衝／四秒周期回補 | 耗盡 | v5 最後候選 | v6 最後候選 |
| --- | ---: | ---: | ---: |
| 4 秒／75% | 11 秒 | 7 秒 | 10 秒 |
| 4.5 秒／85% | 19 秒 | 15 秒 | 18 秒 |
| 4.5 秒／95% | 43 秒 | 39 秒 | 42 秒 |
| 5 秒／85% | 23 秒 | 19 秒 | 22 秒 |
| 5 秒／95% | 59 秒 | 55 秒 | 58 秒 |

首次提前量保持至少三秒；最後候選距耗盡四秒縮為一秒，末端 false 區間三秒縮為零。這兩個指標分開計算。新增正常配對在原耗盡時刻完整補回，最多新增一段、一秒候選；第一個有效回補樣本撤銷，後續沒有追加。64 個共同前綴契約核對耗盡／正常配對分歧前逐樣本相同。

新模式共 132 次版本執行，包含五組主要配對、4.25／4.75／5.25 秒 × 三／四／五秒周期 × 65%／90%／97.5% 回補配對、持平與微降反例，各兩倍速。矩陣曾參與唯讀評估，標為固定評估組，不冒稱未見過的保留組。微降反例只新增一個樣本；原無限補顯多出的六秒未出現。十二秒緩衝每秒下降 0.5 秒至三秒後持平，總候選維持十三秒，持平後殘留零。

原有 100 次功能、72 次周期、68 次低緩衝全部有效通過。逐項與 v5 比較：正常段數與總時間沒有增加，耗盡首次提前量未縮短、最大有效空窗及末端指標未退步；輸入雜湊與操作軌跡一致。只有上述五組耗盡、各兩倍速新增尾段訊號。

指標區分累計候選、首次／最後提前量、全程有效間隔、最後十五秒覆蓋、末端 false、缺資料及首次候選前／截尾後區段。null、空隙與所有者更換不拼接；跨截尾且沒有新候選時，末端及最後訊號未判定。撤銷從第一個有效可觀察持平／回補樣本起算。不規則取樣按實際毫秒，最多補顯一個有效區間；沒有獨立計時器，因此不宣稱牆鐘一秒撤銷保證。

## 行為契約與非干預

v5 true 與原原因優先且不消耗機會。只有 v5 false、完整八秒有效窗口、0 < 校正緩衝 ≤1 秒、前後同一已確認 2000 ms 的 partial-cycle 證據、最近至少 2000 ms 嚴格合格下降且未使用時才補顯。tailUsed 在原低緩衝證據保存；部分回補、持平、新低點與原 true 不重發。實際撤銷／重建才可重新從零確認；重讀不消耗或延長，不一致狀態撤銷。

PlayerMonitor 仍是唯一窗口與確認狀態所有者，純領域函式只回傳事實／下一狀態。Runtime 轉交，Recorder 驗證、複製、保存；清除診斷不重設 Monitor 或救援。schemaVersion 6／buffer-window-v6 僅新增白名單布林及兩個尾段原因碼，歷史 v1～v5 分版讀取，不重新解釋 candidate。沒有新設定、持久欄位、依賴、網路、訂閱或計時器。

正式契約涵蓋零／一秒、1999／2000、7999／8000／8001、1500／1501 ms，重讀／倒退／非法值、影格／時間進度、證據生命週期、內容／核心／表示／路線／倍速／控制修訂、同步重入及停止。診斷核對證據與原因一致、未知欄位不外洩、副本隔離、清除及容量。真實 Routes／Recovery／Monitor／Runtime／Recorder 整合確認候選不新增決策、事件、親和、探測、SDK 或儲存寫入；清除報告後已使用證據仍不能補顯。

一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻及生命週期兩次重載維持。完整原有契約保留位置／倍速、新操作、晚到 Promise、兩個有效樣本 recovered、十五秒持續播放及終止後 120 tick。

兩小時固定內容切換及完成旁證各倍速通過；觀察到樣本最多九筆、完成旁證八筆、趨勢十五筆／7609 bytes、報告 21466 bytes。32／128 筆、趨勢 32 筆／8 KiB、Recorder 128 KiB／匯出 96 KiB 上限及超量契約通過。所屬資源先釋放並核對 timer／subscription 歸零，再釋放 FakeClock。

## 本輪安全差異

Codex Security 新掃描 fe9dc246-ac41-4b03-a0bb-6fe3e9e59f16，固定 f505704 至 5c5f982，完成三十個變更來源及五個指南／資料檔審查。新威脅模型經獨立架構核對，產品與工具另行交叉審查，未發現可報告安全問題；未沿用舊版結論。保留診斷與控制權分離、任意 Proxy 非通用隔離邊界及瀏覽器收集器不同輸出契約的限制，不宣稱全庫／依賴稽核或安裝攻擊測試通過。canonical 報告維持工具管理；交付記錄保存識別與範圍。

工具 token 彙整為 8,679,803（含大量既有對話快取；coverage=partial、missingThreadCount=10），不是可獨立歸因本次掃描的淨用量。

## 發布與安裝限制

前版完整報告原文追加保存，五項 Release 依原始 bytes／SHA-256 歸檔；舊封存清單已保存，本輪變更來源沒有適用 unchangedFiles 保護，未用更新原始雜湊掩蓋修改。v2.1.35 自動、安全及離線效用已通過；公開發布與實際安裝結果分開追加，未執行項目不算通過。

IAB 自有 loopback 來源隔離 132 次執行通過，使用實際純領域模組與診斷投影、同一凍結輸入及 v5 原證據，核對尾段、正常成本、第一筆持平／回補撤銷、輸入不可變及額外敏感欄位排除。bundle SHA-256 為 d22e01d57422d14a5d8a6cd4babd772af186d507575d9eb1c58863ee7b0b9326。未接 GM，產品計時器、監聽器、訂閱、儲存寫入及網路工作均為零；結果回傳後自有分頁與來源服務已釋放。此層只證明瀏覽器中來源計算及投影，不代替完整安裝版。

candidate 仍只供診斷，不啟用提前備援。正常共同前綴不可預知、候選間斷、突然失效與缺資料仍為限制；本輪只證明指定模型的最後訊號與正常成本取捨，不代表全程連續或真實網站救援成功率改善。

控制中心入口依指示跳過。自然起因、安裝版故障注入、六組五十秒樣片、背景／gate／剪貼簿及歷史矩陣均不恢復。

### 公開交付與安裝結案

發布提交 48f82c4，遠端 main 與 v2.1.35 標籤於發布時一致；唯一附件及公開 latest 均為 422,022 bytes、SHA-256 7458f27610a0b2a9f13e07c1e087502198809dacb2a411f5112acf9aaf3b9cc3，完整下載逐位元組相同。[交付與安裝 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/BUFFER_CONTINUITY_V6_DELIVERY_2026-10-24.json) 保存來源隔離、乾淨驗證、初次更新阻塞及使用者確認後的正常回歸。

第一次公開入口停在 Tampermonkey 中繼頁，工具沒有管理器確認頁；新影片本體仍精確等同 v2.1.34，當次新版回歸未執行。使用者回覆已更新後，另開新文件核對完整 v2.1.35 執行本體 420,064 bytes、SHA-256 582353e62546a90a7bf6632dde7fb290b17eacbeb9f13967579aadb252a2da1a，重載後再核對相同；Tampermonkey 5.5.1、Runtime／ControlCenter 各一，Fetch／XHR hooks 正常，診斷為 schema 6／buffer-window-v6。

指定影片 Auto 實際 3840×2160，1／2 倍各一次暫停／恢復及可信鍵盤方向鍵短 seek 五秒，再完整 await 十五秒。兩窗各十六筆樣本、十五個連續區段，時間增加 >0.05 秒、影格增加，媒體／內容／控制身分與倍速一致；沒有等待、停滯、錯誤、新輸入或重載，Recovery 最終 healthy、reloadCount=0。原二倍速保持，自有 timer／listener／subscription、斷點、偵錯器參照與分頁歸零。五個具名 node:test 重播身分、各倍速操作／進度、清理及五個發布原件全部通過；這是證據重播，正式數仍為 2595。

本輪安裝正常回歸結案；未在安裝版製造耗盡或故障，不用上述正常播放補算尾段候選實際故障救援。發布快照維持封裝時原件，之後只提交文件及新證據，不改標籤或附件。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.34 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2134-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。

## v2.1.36 完整報告：2026-10-30

以下保存 v2.1.37 換版前的最新版完整正文；原日期、版本、未執行與歷史限制均保留。

# BiliCDN_TW v2.1.36 救援還原閉環與原生寫入所有權驗證

日期：2026-10-25（Asia/Taipei）。基準 20ba3b2／v2.1.35，最終執行期來源 c0bd053，接續檢查點 6b8d4c3。完整紅綠及效益紀錄見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/RESTORE_VERIFICATION_2026-10-25.md)，本頁保存本版完整驗證與交付結果。

## 驗證結果

SDK getter／呼叫期間的新操作撤銷舊原生備援。還原依序核對原生位置與 seeking、原生倍速，再 play 與兩個合格原生進度樣本；SDK 返回、Promise 完成或快取不能冒充成功。命令滿一秒、非 pending／seeking、原生值明確不符且仍有所有權，才允許位置與倍速各一次補正；與既有備援共用額度，失敗不重試。play 前另取原生進度基準，等待期間不算播放時間。

新增 117 案（61 單元、56 多元件整合），最終完整與乾淨 c0bd053 來源各 2842 案通過，tooling 564 案；零失敗、略過、待實作或取消。另含公開 JSON 的乾淨 staged tree b9f6358d5c95d2104e5915934349836a41647af0 亦 2842 案通過，792 個公開輸入雜湊保持。上述已通過證據沿用，沒有重跑已完成瀏覽器窗口。本版另外完成 typecheck、architecture、npm test 及 verify，完整各 2842 案通過；verify 的格式、文件／封存、可重現建置、語法、v2 標記與封裝校驗皆退出 0。

## 行為契約與非干預

真正 Observer／Adapter／Recovery 的正常與忽略 seek／rate／both 各 1／2 倍確認保存目標、補正次數、十五秒連續播放與清理。加入真正 Monitor／Runtime／Routes 的 978 秒目標在六個既有 tick 內 recovered；原生失敗保留原十五秒期限，終止後 120 tick 不重試。這些是合成整合情境，不是網站成功率或延遲量測。

候選 v6、一般 6／12／15 秒、長 seek 15／30／15 秒、死核心四秒、長暫停三十秒、九十秒冷卻與生命週期額度維持。沒有提前備援、產品新計時器／請求／設定／持久欄位／依賴。

## 本輪安全差異

沿用已完成的最終 Codex Security 掃描 1f186e41-b2b2-43b7-ac8d-bed33e5976cb，固定 20ba3b2→c0bd053，28 個面向完整覆蓋，無可報告發現。本次執行期來源逐檔無差異，沒有將初版只到 0c39818 的掃描替代最終範圍；canonical 報告仍由 Codex Security 管理。版本／文件與自有來源工具變更不擴張產品安全範圍，靜態審查不等於安裝攻擊驗證。

## IAB 來源隔離

本次新對話的 Page.getResourceTree、Runtime.evaluate 與事件讀取正常，沒有修改權限檔或沿用舊拒絕作結論。正常、忽略 seek、忽略倍速、同時忽略、延遲 SDK 與新可信操作各 1／2 倍，十二案 VALID＋PASS；另十三個具名證據重播通過。完整原生樣本、命令順序及逐案清理見 [來源證據 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/RESTORE_SOURCE_2026-10-25.json)。

正常一倍沿用凍結 bundle 7df49fbbdec6ec10080515e482c9d4d7394e944a505e55e8fc86f97cfa2e6d9a；其餘十一案使用修正錯速前提的工具 bundle 9edb372512f86589013db792cad655b8906910e5131448b34a1b72132f30650a（90802 bytes），完整載入本體已核對。修正只處理自有合成 SDK 的 load 重設倍速，正式產品保持 c0bd053。原正常一倍沒有重跑；正常二倍主機收集器參照問題以頁內未截斷完整緩衝從零游標回收，沒有拼接或補跑。

前十案核對原還原意圖 recovered、正確位置／倍速、兩個合格樣本及至少十五秒逐秒時間／影格進度；正常與延遲無補正，忽略項按需各一次且等待至少一秒。新可信操作兩案均撤銷舊意圖，保留暫停及新倍速，後續至少十六秒無 setRate、play 或補正。所有案例只有一次重載，清理確認 timer／timeout／listener／controller 歸零、SDK 方法還原及媒體來源釋放；分頁及服務已關閉，埠無監聽，事件無例外／截斷。

早先 invalid 片段、舊對話 CDP 拒絕與錯誤設定指引原文保留，沒有改寫為通過。本層使用真正 HTMLVideoElement 與原生媒體事實，但 SDK、可見性及監控節拍為自有模型，不代替 Tampermonkey 安裝版或網站故障救援。原十二個五分鐘窗口、自然起因及歷史矩陣保持停止。

## 發布與安裝限制

v2.1.35 完整正文已原文追加保存，五項原始封裝逐位元組歸檔；不回寫舊 Release。v2.1.36 必要自動、安全與來源門檻已通過；確定性完整腳本為 439664 bytes、SHA-256 3960ac923f1cbd61d197e1b713c2c0e620debfcb40df1111cfc5af7d8dab3ae7，封裝五項原件與校驗清單一致。公開交付、latest 校驗與更新後安裝正常回歸已完成，結果見下一節；[封裝當時的報告快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.1.36/Release/v2.1.36/TEST_REPORT_v2.1.36.md) 保留原先尚未執行的時間點，不回寫為發布後結果。控制中心入口依既有決定跳過，不恢復網站故障注入、背景、gate、剪貼簿或歷史矩陣。

### 公開交付與安裝結案

發布提交 110574f；發布時遠端 main 與 v2.1.36 標籤一致。正式 GitHub Release 僅有 BiliCDN_TW.user.js，版本附件與公開 latest 下載皆為 439664 bytes、SHA-256 3960ac923f1cbd61d197e1b713c2c0e620debfcb40df1111cfc5af7d8dab3ae7，與本機完整腳本逐位元組相同。[交付與安裝 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/RESTORE_DELIVERY_2026-10-25.json) 保存公開校驗、初次更新限制、使用者確認後的身分及完整正常回歸資料。

首次公開更新入口停在 Tampermonkey 中繼頁，指定影片實際仍精確包含 v2.1.35 完整本體，當時新版回歸未執行；原紀錄保留。使用者確認更新至 v2.1.36 後，另開新文件核對完整執行本體 437706 bytes、SHA-256 07dae8cec5ba86429093863f2a34bc5a2e3ddc9e00e7618127cf8b4ad9b6a4d3，重載後同樣完整相符。實際 Tampermonkey 5.5.1，Runtime／ControlCenter 各一，Fetch／XHR hooks 均 installed，設定未停用。

指定影片保持 Auto，實際 3840×2160；1／2 倍各完成可信暫停／恢復與方向鍵約五秒短 seek，再於 seeking 結束後完整觀察十五秒。每窗十六筆連續樣本，十五個區段均有時間及影格前進，倍速、媒體／核心與操作身分一致；沒有 waiting／stalled／seeking／pause／error／ended 事件，Recovery 始終 healthy、reloadCount=0。原二倍速保持；自有 timer／listener／subscription、斷點、偵錯物件群組及分頁已釋放。五個具名安裝證據重播通過，另核對五項發布原件保持，獨立於正式 2842 案與來源十三個重播。

本輪公開交付與安裝正常回歸結案；不把正常播放轉算為網站故障救援成功率。來源工具、原始證據、畫面及主機日誌收入本機私有封存；發布標籤、附件及五項封裝原件保持不變，後續只提交現行文件與新證據。

### 文件與封存檢查邊界

2026-10-25 後續另行授權調查：使用者確認將工作區根目錄權限套用到子資料夾後，普通權限正式本機封存驗證退出 0，10351 檔、69 份校驗清單／323 筆通過。原九十個 EPERM 與當時非零結果保留；九十檔仍符合原 bytes／SHA-256，原私有清單不變。修復動作與完整歸因限制見 [工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-10-25舊私有封存-eperm-調查與本機驗證)。這是後續環境驗證，不回寫發布快照或增加產品／瀏覽器案例。

以下段落保存上述權限修復前的發布結案檢查點；當時的本機封存限制已由後續結果解除，其他歷史／私有引用與外部連結限制仍依各自範圍保留。

結案 docs:check、公開 archive:check 與 git diff --check 通過，原三份日誌及還原報告的完整既有正文前綴保持。因本輪工具資料歸檔，另執行 archive:check -- --local：退出 1，既有 2026-10-20-cleanup 的 md-bold-audit/vendor 有九十個檔案因 EPERM 無法開啟；本機檢查報告列 10261 個檔案，不能宣稱完整私有封存驗證通過。本輪來源與安裝證據另有逐檔雜湊及重播，未修改舊私有檔案、權限或原清單以消除錯誤。七個不可變舊失效連結、430 個搬移後原址限制、十八個私有引用未核對及外部未連網連結仍分列。

本次文件狀態核對只檢查指南與既有證據的一致性，沒有重跑本節產品或瀏覽器案例。結果見 [文件維護紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-10-25文件狀態全面核對)。

## IR36 安裝版救援獨立結果

2026-10-25 另依使用者授權，以 9f8f435／v2.1.36、IAB＋Tampermonkey、指定影片 P1／Auto 執行八案固定範圍。結果為三案 INVALID、五案未執行，沒有 VALID＋PASS／FAIL，未施加有效網站故障或確認產品缺陷。loopback 校準與保留文件的完整本體／singleton／hooks 核對不能替代網站可信尋位；兩種進度區定位都超時後停止共用方法。完整前提、逐案時序、期限偏差與去敏 JSON 見 [本輪報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/INSTALLED_RESTORE_IR36_2026-10-25.md)。

S2 從主機啟動至收束 503.344 秒，超過五分鐘且事件截斷，維持無效；S1 第二次收集器參照遺失，缺受控 ID 尾端持久化稽核，C01 也為 INVALID。最終分頁／攔截／持有請求／自有服務退出、原倍速 2 與 IAB 隱藏狀態還原，但不據此補判完整清理通過。正常播放／Replay 改變的網站續播位置未聲稱還原。21 個輔助工具／證據重播通過，獨立於正式產品測試與原有來源、正常安裝回歸；本輪沒有執行期修改、升版或 Release，全部既有來源隔離及正常回歸證據與限制仍按原範圍保留。

### IR36 第二輪工具修正與原八案

2026-10-25 依另行授權完成可信尋位、文件內 registry、固定截止及受控尾端抑制工具修正，無 GM／登入資料的 loopback 校準後，維持原八案、指定影片 P1、既有 Auto 偏好及 1／2 倍。共十一次嘗試，八案全部 INVALID、C01 INVALID；沒有 VALID＋PASS／FAIL 或確認產品缺陷。B2 有一次合法重載，但原生倍速已等於保存值，不能忽略命令造出不符；其他相關窗口未見合法重載。U 未取得受控 SDK pending，條件式暫停／改速未執行。逐案前提、完整時序、原始失敗與校準限制見 [R2 報告與 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/INSTALLED_RESTORE_IR36_R2_2026-10-25.md)。

R2 首次的舊強制清理在一筆受控請求未完成時解除抑制，無法補證晚到提交未進學習；C01 不因最後資源退出而轉 PASS。後續工具已校準保留抑制直到文件卸載，但不回填早期缺口。所有自有分頁、攔截、服務與偵錯資源退出，原二倍與 IAB 顯示狀態還原；本輪含等待上界約七十九分鐘，各次嘗試／清理在原期限內，未恢復歷史矩陣。逐案 Auto 標籤、originalComparison 及部分精確十秒前置證據不足亦保留，不宣稱全範圍通過。

本輪定向工具二十八案，結案前再補 SDK pending／Recovery 尾端契約；最終正式完整 2883 案（tooling 599）通過，另完成型別與架構檢查。補充工具只做 Node 驗證，沒有新瀏覽器窗口。兩段不可變 Codex Security 工具差異審查無可報告發現；必要檢查與精確範圍見 [工具日誌](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md)。產品來源／版本／Release 未變，沒有自動修復、升版或發布。以上獨立於既有來源隔離與安裝正常回歸，原證據及全部限制保留。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.35 完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2135-完整報告2026-10-24)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。

## v2.1.37 完整報告（2026-10-30）

以下保留發布當時全文；2026-10-30 後續使用者將 v2.1.37 與下一版定位為測試版，現行結果由 TEST_REPORT 維護，原判定不回寫。

# BiliCDN_TW v2.1.37 上游 v1.4.1 改進吸收驗證

日期：2026-10-30（Asia/Taipei）。基準產品 v2.1.36／21322e2，A 候選 be8dc3e，後續正式子集移除未取得資格的三台香港候選。完整採用決策由 [本輪紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/UPSTREAM_V1_4_1_ADOPTION_2026-10-30.md) 追溯；本頁保存正式版本驗證及交付結果。

## 驗證結果

已完成 OGV 正片 playview 入口、Catalog-only 起播合格候選提早收束、有可靠大小的健康中段探測、實測足夠備援的家族排序，以及控制中心有界摘要。正式 Catalog 維持 11 台／4 台預設不可用，三台香港候選未取得實機門檻，排除於正式清單。

正式 HK 排除先以 UP141-ROUTE 取得 7 pass／2 fail 紅燈，再修改來源取得 9／9 通過。最終 v2.1.37 來源已在指定 Node 26.8.1／npm 11.19.0 下完成 verify：完整 2939 案通過，零失敗、略過、待實作或取消；型別、架構、格式、文件／封存、決定性建置、語法與封裝校驗均通過。普通沙箱的 tooling 暫存 Git 寫入失敗，改用正常權限重跑後通過；沒有改動期待或將權限失敗當成產品缺陷。

正式子集準備檢查：typecheck、104 個 runtime 模組的 architecture、format:check 通過；docs:check 通過 232 個 Markdown／2261 本機與儲存庫連結，archive:check 通過 414 搬移檔、三份只追加日誌、137 不變檔及 63 份 checksum／294 筆。七個不可變舊失效、430 個歷史原址限制、十八個私有引用未核對及 371 個外部未連網引用仍分列。普通 sandbox 的完整 npm test 退出 1，tooling 建立暫存 Git 儲存庫時無法寫入 .git/config；該次不能算全套通過，須以正常授權的可寫暫存環境完成最終驗證。

## 行為契約與非干預

起播維持每分頁一次、最多三候選、三秒共用期限。Catalog-only 首個安全吞吐達需求 1.35 倍的候選可提早釋放，快取候選須收滿 16 KiB；結果封存後晚到完成不新增學習或再次提交。固定慢尾端模型在 500 ms 釋放，相對原三秒等待減少 2500 ms；這是離線模型，未量測網站起播效益。

健康量測仍維持十分鐘跨分頁冷卻、最多三個依序候選、每候選三秒。中段只使用當前 Vault 來源 handle 的可靠大小，同輪共用範圍、跳過首 1 MiB、64 KiB 對齊；未知大小及起播／Native 從零開始。416 只撤銷大小，不加探測或播放斷路。主機家族只作有足夠證據路線間的排序，不保證物理機房隔離。

OGV pre/check/drm 原文通行，不改 Vault／epoch；API 入口、Fetch 單一讀取器及 XHR text／json／重用語意由契約核對。影片／音訊、原線對照、停用、Native 授權及禁止規則維持。一般 6／12／15、長 seek 15／30／15、核心恢復所有權及 bufferTrend v6 不變。

慢請求提前重試仍屬獨立原型；本版沒有其控制器、設定開關、timeout 控制或額外補送請求。未通過原生相容性、受控效用及自然故障完整門檻前，不納入正式版。

B 原型來源固定為 3cadfd8633fabbaa4dbe20226e2d1b87714edc8c，位於 [獨立分支](https://github.com/YUIAOI7592/BiliCDN_TW/tree/codex/upstream-141-early-retry)。原型完整測試 2977 案通過，但獨立 held-out 效用為 VALID／FAIL、退出 1：持續慢速可改善，正常突發恢復在 1／2 倍各產生不必要的 100,000 bytes 重下。原型與 [固定效用證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/codex/upstream-141-early-retry/archive/retired/docs/evidence/UPSTREAM_V1_4_1_EARLY_RETRY_EFFICACY_2026-10-30.json) 保留供重現，沒有調整期待或啟用正式控制。

## 本輪安全差異

Codex Security 掃描 e7524c92-b87d-4130-bef1-e780815fd314 已完成，固定 A 候選範圍三十個審查項全數覆蓋，無可報告發現；canonical 報告由 Codex Security 工作台管理。該掃描沒有覆蓋未合入正式版的 B 原型，也不冒充最終 HK 排除後的相同來源雜湊。另已逐行核對 be8dc3e 到正式子集的執行期差異：只移除 Catalog 與家族表中的三台 HK，沒有其他執行期改動或擴張權限；對應拒絕契約及完整 verify 通過。安全審查獨立於 npm run verify，不表示已完成安裝攻擊驗證。

B 另以 bab220b7-b1a7-409a-b11d-0de94e0955c1 審查固定 613632f..3cadfd8 的全部 26 項差異，無可報告發現。其來源安全結論不改變效用 FAIL、原型預設關閉或未採用狀態，也不補算延後的原生／安裝驗收。

B 的文件／封存重現補充另存 2a5851761d5a066cd3b54cb447b9da546a23187e，與安全掃描的 src-v2／tests-v2／scripts 共 301 個檔案完全相同；其完整 verify 亦 2977 案通過。效用退出 1 的獨立命令沒有納入 verify 改寫期待，仍保持失敗與不採用。

## 來源隔離與安裝結果

使用者於本輪明確要求暫緩 IAB／Tampermonkey 測試，先完成全部實作與必要自動／安全驗證再統一 Release。原計畫的 OGV 自然換集、起播對照、香港供片、提前重試自然窗口及安裝回歸均未執行，不填 PASS／FAIL，也不沿用 v2.1.36 的實機結果作為本版證據。此前已停止的 IR36、P01／P02 及其他歷史矩陣維持停止。

這次正式交付採用 A 的來源改進，實際網站效益及安裝相容性仍未驗證；香港候選與 B 控制能力維持原門檻，未因暫緩測試而啟用。

## 發布與安裝限制

v2.1.36 最新完整報告原文追加至歷史彙編，五項 Release 原件按原始位元組封存；已發布標籤與附件不回寫。v2.1.37 本機封裝使用已通過決定性驗證的完整腳本：451,802 bytes，SHA-256 1293587c8bd0c5133289a981feccc3ffa6c28297da06e4d6d9570d3895222ac4。這是本機產物身分，公開交付另須核對 main、標籤、唯一附件及 latest；不以本機封裝冒充遠端發布。

### 公開交付與安裝結案

2026-10-30 已完成 [正式 GitHub Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.37)。版本標籤解參照與發布時遠端 main 均為 624029dbaad2dc4418b43cd18da7d66b89bc83ca；唯一附件為 BiliCDN_TW.user.js，451,802 bytes。GitHub API digest 與直接下載的公開 latest 本體均為上述 SHA-256，版本標頭為 2.1.37；全部 74 個建置輸入亦與資訊清單一致。B 分支已推送至 2a5851761d5a066cd3b54cb447b9da546a23187e，沒有作為正式腳本附件發布。

後續 main 的本次交付紀錄提交僅修改文件，不移動版本標籤、不重寫 Release 快照或腳本附件。IAB／Tampermonkey 依使用者要求暫緩，沒有本版完整執行本體、singleton、hooks 或正常播放回歸證據。公開附件核對與安裝驗收分別記錄，不能以正式 Release 推論安裝通過；沒有安排自主補測。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

v2.1.8 相容入口導向 [當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版見 [v2.1.36 最新完整報告原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2136-完整報告2026-10-30)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。

## 隔離 B 分支原型驗證（2026-10-30）

執行期固定提交 3cadfd8633fabbaa4dbe20226e2d1b87714edc8c，基底為 613632fc33dd493a951a6b9942a870755ceab530。只在 `codex/upstream-141-early-retry` 保存，schema 2 的 earlyRetryEnabled 預設及缺值均為 false；沒有 B 正式 Release。固定設計、程式及結果見 [原型紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/codex/upstream-141-early-retry/archive/retired/docs/UPSTREAM_V1_4_1_EARLY_RETRY_PROTOTYPE_2026-10-30.md)，效用原始輸出見 [受保護 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/codex/upstream-141-early-retry/archive/retired/docs/evidence/UPSTREAM_V1_4_1_EARLY_RETRY_EFFICACY_2026-10-30.json)。分支連結描述未發布原型，不表示已推送或附件存在。

Node 26.8.1／npm 11.19.0 下，完整 npm test 2977 案通過，零失敗、略過、待實作或取消；其中 UP141-RETRY 應用契約 37 案、可信 UI 1 案。typecheck、110 模組 architecture、format:check、git diff --check、建置及 JavaScript 語法檢查通過。完整腳本 SHA-256 為 84da0795b7a3f896960960d82a976ac13d7b6f95f763856253f5f1373105b173；只屬未發布 B 原型，不能當作正式 A 附件。原型程式提交時的封存配置仍保護部分舊來源，後續只移除本次合法修改的十筆 unchangedFiles，先保存原配置 raw 快照。

補齊文件及封存後，完整 npm run verify 實際退出 0：2977 案、型別、110 模組架構、唯讀格式、文件、公開封存、兩次決定性建置、語法、v2-only 標記及暫存封裝校驗通過。使用一般使用者的正常可寫權限執行，沒有改工具設定、期待或隔離規則。沒有產生 B 的 Release 目錄，verify 僅使用自有暫存封裝並完成清理。最後補充另重跑 docs:check，通過 233 個 Markdown／2283 本機及儲存庫連結；archive:check 通過 414 搬移檔、三份完整前綴日誌、127 不變檔與 63 份 checksum／294 筆。七個舊不可變失效、430 歷史原址、十八個私有引用未核對及 375 外部未連網引用分列；git diff --check 通過。

獨立效用命令實際退出 1，valid=true、passed=false。兩個持續慢速模型分別減少 14000／16000 ms 停頓；兩個正常突發回補模型在 1／2 倍各發生一次不必要的 100000 bytes 重下。正常非干預門檻未通過，不降低期待、不啟用正式預設。政策 SHA-256 04e6ace222b3d6f945cd35c84ad1cc67f21293274bee95571ca697c8e9a1fd37，固定輸入 SHA-256 9130e0dd4af45496cbbd23dab07737060449b3b94629dfb33d0c986ffd740763。

B 的 Codex Security 掃描 bab220b7-b1a7-409a-b11d-0de94e0955c1 已完成，固定 613632f→3cadfd8 的二十六個審查項全數覆蓋，無可報告發現；canonical 報告由 Codex Security 工作台保管。文件／封存補充未改動該固定執行期、測試或工具來源。安全掃描不授予採用資格；有效效用失敗仍保留。原生瀏覽器相容、安裝受控故障及自然對照全部依使用者指示延後，未執行；Node 原生替身只作模型契約。維持既有停止矩陣，沒有 B 採用、自然故障改善率或安裝通過宣稱。

## v2.1.38 完整正文保存（2026-10-31）

以下為第二階段改版前的完整正文，含當版實機與永久禁令討論後的補充；不回寫原觀察。

# BiliCDN_TW v2.1.38 UP141 完整測試版驗證

日期：2026-10-30（Asia/Taipei）。本版定位為**測試版／實機待驗證**；v2.1.37 亦依使用者更正為測試定位。基準 main c3081113f1657a93c48e4df4a342811d19f76671，整合來源 273f8c3f29458221cca4dd898297389389324ae5，最終來源 4bcc29dc706778259befda3fb3e16cab39f6d3f8；B 固定來源 3cadfd8633fabbaa4dbe20226e2d1b87714edc8c，原分支、歷史 FAIL 及安全報告保持。正式採用方案留待實機結果。

## 功能與預設

| 能力 | 測試版狀態 |
| --- | --- |
| OGV 正片 playview | 包含、開啟；pre/check/drm 僅診斷，原文通行、不改 Vault／epoch |
| 起播提前放行 | 包含、預設開啟；獨立開關關閉後等全部候選或原三秒期限 |
| 健康中段探測 | 包含、預設開啟；獨立開關可對照首段，可靠大小驗證保持 |
| 備援家族分散 | 包含、預設開啟；獨立開關恢復原排序，最多五個及合法性不變 |
| 三台 HK | 全部包含、個別預設關閉；原四台預設不可用不變；Catalog 合計 14 台／7 台預設關閉 |
| 指定 HK 驗證 | 可信按鈕可安排已啟用主機；共用十分鐘跨分頁鎖、最多三台、每台三秒，不改親和 |
| 提前重試原型 | 完整包含、預設關閉；原生 timeout、網站自行重試、兩秒許可及原資格／額度保持 |
| 診斷 | 測試身分、有效設定、候選／探測狀態、提前重試階段及原因均可匯出；新事件最多十六筆 |

操作入口、如何確認生效、取證及清理集中於 [測試操作表](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/UP141_TEST_RELEASE_2026-10-30.md)。schema 2 缺值 A=true、B=false；明確 false 保留，關閉在儲存等待前抑制新動作。切換不取消網站請求、不重開起播或冷卻、不重設恢復期限。固定 CDN 勾選不能解除禁止，測試按鈕不接受任意 URL。

## 自動驗證

執行期變更先以具名契約重現。原 B 匯入 RED／37 案綠燈、HK 清單與開關 RED、timeout 觀察 RED、定向探測失敗／來源撤銷 RED 均保留本機工作日誌。新契約覆蓋設定鎖及遠端變更、冷卻／重複安排、白名單、禁止、晚到提交、首段對照、UI 可信輸入、診斷去敏／容量及 Runtime 訂閱清理；B 原生 setter 品牌、轉換、相同值、重入、重用、許可及正常流量契約保持。

指定 Node 26.8.1／npm 11.19.0 下，typecheck、architecture（111 個 runtime 模組，無循環）、完整 npm test 及 npm run verify 均通過 **2,999 案**，零失敗／取消／略過／待實作；verify 包含格式、文件、封存、決定性建置、語法及暫存封裝校驗。最後三項紅色契約重現探測取消後等待證據儲存鎖的晚到提交，修復後以固定 4bcc29d 重新跑完完整測試及 verify。完整測試使用可寫自有暫存 Git 的正常授權環境，未改測試期待。git diff --check 與已暫存差異檢查通過。

文件準備檢查通過 235 Markdown／2,343 本機及儲存庫連結；封存通過 419 搬移檔、三份只追加日誌、124 個適用不變檔、64 份 checksum／298 筆。七個不可變舊失效、430 個歷史原址限制、十八個私有引用未核對及 386 個外部未連網引用照實分列；這不是外部連結可用性證明。封裝後新增保護清單另行核對。獨立效用命令與安全掃描分開，不列為 verify 內的預期失敗。

## 獨立效用與已知限制

`npm run evaluate:early-retry -- --json` 重跑結果為 **VALID／FAIL，退出碼 1**。固定六案：持續慢速 1／2 倍改善停頓 14,000／16,000 ms；健康緩衝及近完成不介入；正常突發回補 1／2 倍各有不必要的 100,000 bytes 重下載。沒有修改輸入、門檻或期待；此結果允許交付預設關閉原型，不能支持正式採用或預設開啟。

本次原始 JSON 保存為 [UP141 測試版效用證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/UP141_TEST_EFFICACY_2026-10-30.json)。舊 B 原件仍在 [原分支固定證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/codex/upstream-141-early-retry/archive/retired/docs/evidence/UPSTREAM_V1_4_1_EARLY_RETRY_EFFICACY_2026-10-30.json)，不回寫。模型無法證明網站自然介入、原生相容或供片效益。

## 安全差異

新的 Codex Security 掃描 ca200567-14aa-49b2-8625-2b0842fc1c17 固定審查 c308111..273f8c3，完整覆蓋 48 項來源／設定／測試差異，涵蓋 HK 授權、定向探測、設定、診斷與 XHR 控制。後續掃描 55815894-6853-4c00-903c-98420e6782dd 固定審查 273f8c3..4bcc29d，完整覆蓋五檔晚到證據提交修復及固定診斷原因；兩次均完成、無可報告安全發現，無延後或未結案項目。兩份 canonical report、coverage、findings、threatmodel 與 SARIF 由插件管理保存，合起來覆蓋最終整合執行期來源。

掃描記錄模型為 gpt-6-astra／xhigh；這是安全掃描工具記錄，不推定主實作代理設定。Daybreak advisory 未授權不阻擋本輪，未修改設定或權限。舊 A／B 掃描只作歷史證據，不代替本輪。安全掃描與 verify 分開；沒有瀏覽器攻擊驗證，也不能據此宣稱不存在所有漏洞。

## 來源隔離與實際安裝

**發布時均未執行。** 當時使用者要求止於測試版發布與公開附件核對，IAB／Tampermonkey 安裝、OGV 自然換集、起播／中段／排序對照、HK 兩片兩倍速及提前重試正常／自然故障窗口全部延後。發布未消耗或重開原實機預算。後續明確啟動的當版實測見下節；不沿用舊版結果補算，不安排第三輪或恢復 IR36、P01／P02 等停止工作。

## 2026-10-30：UP141 安裝版實測

基準 HEAD `0b4d44173901817b4c0e7cbe522ffb10b5d03347`。本輪僅測試已發布 v2.1.38，沒有修改產品來源、版本或附件。A 自 20:58:01 開始，原清理／硬截止為 22:43:01／22:58:01（Asia/Taipei）；22:12 起提前進入清理及報告，22:15:51 收尾，約 77 分 50 秒。B 起點為 22:15:51，次日 00:00:51 轉清理、00:15:51 硬截止。兩輪各最多 120 分鐘，各保留十五分鐘清理額度，不挪用 A 餘額、不追加第三輪。

### 安裝、樣片與環境

由 IAB 既有公開 latest 使用者腳本入口更新；中繼頁沒有安裝確認按鈕，故不以該頁當作安裝證據。新影片文件實際取得 Tampermonkey 5.5.1、腳本 2.1.38，抽取完整已載入本體為 507,104 bytes，SHA-256 `6464ef5f6fd21ea849e045cf1b7efe93f6d2aa72626f50642b16770893991e73`，與公開附件相同。Runtime／ControlCenter 各一個，Fetch／XHR hooks 均 installed。後續新片、重載亦重新核對；其他腳本保持。

- S1：BV1tFZZBQE57，P1，時長 3,910 秒；標題宣稱 8K HDR／240 幀，當輪 Auto 實際 3840×2160、AV1。使用原歷史基準，不宣稱 8K／240 幀播放通過。
- S2：BV1BDVzzZEg4，P1，時長 3,700 秒；標題「地球上10,000个美丽的地方 60FPS 8K 超高清」。結果前由 S1 可見推薦固定候選，三分鐘校準完成後凍結：185 秒連續樣本、約 184 秒進度、41 筆影片 206、零核心重載，Auto 實際 3840×2160、AV1。沒有依測試結果換片。
- E04 **INVALID**：兩個無產品的自有控制頁實際切換，均未形成 false→true→false。使用者將本對話與 IAB 顯示後，visibility 已 true，但 Page.bringToFront／面板操作仍無可驗證的原生背景轉換。已用一次新前提重試，未繼續同方法重跑；健康／提前重試的完整前景相容性驗收因此不成立。
- 合成 loopback 直接 206／Content-Range 與跨呼叫收集器校準通過。早期收集器閉包未隨外層重新指定變數更新，原窗口保留 INVALID；改為單一狀態物件後在合成來源驗證。部分網站高流量或工具返回空隙仍造成 Network 截斷，逐窗保留，不以 Monitor 連續樣本補成完整網路時序。

### A 功能結果

| 案例 | 實際證據 | 判定／限制 |
| --- | --- | --- |
| A-ID | 完整已安裝本體、管理器、唯一 singleton、hooks 與測試身分一致 | 安裝身分 VALID／PASS |
| A-OGV | 港澳台可播放番劇「第二次被異世界召喚」自然下一集；實際 Fetch `/ogv/player/playview` 200、DASH accepted；第二至第三集 generation 3→4、epoch 各為 0，第三集 readyState 4／播放中／無媒體錯誤 | 自然正片入口及換集 VALID／PASS；未自然出現 pre/check/drm，該子項 insufficient；不宣稱一般 API 逆序已解決 |
| A-START | 開／關有效設定及新文件均核對；兩片自然 XHR 都為 `preflight-skipped:xhr-explicit-timeout` | 相容性略過有觀察；無可比較 gate，實機效益 insufficient，未改網站 timeout 或重開同分頁預算 |
| A-RANGE | S2 中段輪：已知大小，HK05 直接 206／相同區間，三秒未完成有效量測；關閉中段後首段輪：兩個請求均從零開始，直接 206／區間一致，HK05 有效安全吞吐 3.9112 Mbps | 首段／中段行為有完整 Network 證據；E04 限制仍在，不宣稱中段未快取或效益已證明 |
| A-HK-PROBE | 三台均勾選、可信按鈕排程；S1 低緩衝取消；S2 遵守跨分頁十分鐘冷卻與禁止，先後中段／首段輪，未增加額外 HEAD | HK05 首段 3.9112 Mbps < 當時 8 Mbps×1.35=10.8 Mbps，效用 FAIL；HK01 未取得有效吞吐；HK03 受限制未取得有效探測；取消不是主機故障 |
| A-BACKUP | 開／關可操作；關閉側自然新文件備援最多五個；恢復開啟並關閉 HK 後，輸出仍最多五個且不含關閉 HK | 缺相同授權與足夠家族證據的完整配對，分散效益 insufficient；沒有強制切換流暢親和 |
| A-DIAG | 實際控制中心呈現測試身分／有效設定／候選／探測，原生鍵盤可操作閉合 Shadow DOM；複製按鈕、選取全文複製、合成頁貼上三方一致，47,845 bytes | 功能 VALID／PASS；未含原始 URL／Range／cid／權杖／XHR，bufferTrend schema 6；剪貼簿原始空格式恢復限制另列 C01 |

### 香港候選逐條件結果

下表僅描述本次安裝版觀察，不能取代完整正式門檻。固定主機仍服從 circuit-open／禁止，未清除限制；成功音訊或其他主機接手不算指定 HK 影片成功。所有採樣窗口 reloadCount 均為 0。

| 主機尾碼 | S1／1 倍 | S1／2 倍 | S2／1 倍 | S2／2 倍 |
| --- | --- | --- | --- | --- |
| HK03 | 70 秒、網路完整；影片由 Bos／Ali 供應，指定主機不足 | 修正設定焦點後見兩筆 HK03 timeout；另有尋位與網路截斷，窗口 INVALID | 70 秒、網路完整；影片由 Ali 供應，指定主機不足 | 初次暫停 INVALID；恢復播放一次後仍由 Ali 供片且網路截斷，INVALID |
| HK05 | 80 秒、15 筆 HK05 影片成功；尾端網路截斷，INVALID，保留成功觀察 | 初次四筆成功後一筆 timeout／轉 Ali且網路截斷；收集器修正後 68 秒只由 Ali 供片，指定主機不足 | 70 秒、13 筆 HK05 影片成功、網路完整，超過 60 秒供片觀察 | 初次全程暫停 INVALID；恢復播放一次後 17 筆 HK05 成功，但網路截斷，INVALID |
| HK01 | 68 秒、直接 206 為音訊；影片已 circuit-open／由 Ali 接手，歸因工具欄位亦不完整，不能算影片通過 | 70 秒、兩筆 HK01 影片 timeout、Ali 接手，最低緩衝 0；網路完整，供片 FAIL | 70 秒、網路完整；影片由前主機及 Ali 供應，指定主機不足 | 70 秒、影片 Ali；末尾暫停與網路截斷，INVALID |

三台均未達兩片兩倍速探測／餘裕與正常供片全門檻。HK05 有局部成功供片，但有效探測不足需求，不能以片段成功推翻失敗或補足缺樣；HK01 有完整失敗窗口。測試版仍保留三台，維持預設關閉，不在本輪刪除、正式採用或另發新版。

### A 清理與證據範圍

A 三開關恢復 true、HK 三台 false、B false、fixedHost=null、Native=false、原線對照=false、腳本啟用；原四台預設不可用維持。香港沿用 catalogOverrides，清理留下三個明確 false，沒有整體 reset／清空學習／覆寫舊快照。原一倍速已由實際媒體值核對；新載入曾恢復網站儲存的二倍速，另經原生控制復原，不以 UI 標籤代替媒體讀值。

自有觀察器逐窗 finish／到期收束，registry 已移除；Network 已停用，沒有網站故障攔截、媒體 getter 修改或請求重播。自有 loopback 服務與凍結分頁暫留，明確交接 B 輪，最終再退出。

剪貼簿原始為零格式；IAB write([]) 拒絕，原生 write([]) 未清除既有文字。自有文字已清為空字串，但無法恢復「零格式」原狀，**C01 完整清理不能列 PASS**。產品匯出的後一次操作以可還原的空文字格式為基準並已復原；不以此抹除首次限制。

本機去敏 JSON、截圖及 SHA-256 清單保存於 `.work/iab-testing/2026-10-30-v2.1.38-0b4d441-up141/`；WINDOW-SUMMARY.json 由原件重算，保留所有失敗／無效嘗試與尾端旗標。沒有把先前文字進度報告當作證據來源；HK05／S1／1 倍最終按原始 truncated=true 更正為 INVALID。

### B 原生相容性、窗口及阻塞

原生無產品 loopback 頁與安裝版 S1 各建立五個自有、未送出的 XHR。七項對照一致：getter 品牌檢查、setter 品牌檢查先於轉換、單次轉換及相同值寫入、轉換例外身分、數值轉換、轉換期間重入 open、failed open 後重用。兩側 created=5／disposed=5／sent=0。這僅為 **原生基本相容性 VALID／PASS**，不代表已驗證提前 timeout 的寫入所有權、真實終止事件、網站重試或送出後交接。

受控故障 **INVALID／未注入**：E04 真實前景切換校準未成立，且當時沒有合格在途請求。未改網站 timeout、媒體 getter 或正式樣本來製造資格；沒有安裝網站攔截或重播請求。部分網站起播請求有明確 timeout，但本輪不能由此推定所有媒體請求均有網站 timeout。

結果前已保存八個正常窗口及十六個自然窗口的固定順序，每窗 180 秒。兩片、兩倍速及開／關交錯保持；關閉側控制器不提供完整反事實資格統計，因此「合格機會數」為不可量測，不填零。

| 窗口 | 已保存結果 | 判定／限制 |
| --- | --- | --- |
| B-N01：S1／1 倍／開 | 79.003 秒、79 筆樣本；觀測工具 lease 到期；網路截斷；15 筆影片 206、提前重試次數 0、核心重載 0 | INVALID，不能算完整三分鐘開啟側，未追加同條件重跑 |
| B-N02：S1／1 倍／關 | 完整 180 秒、180 筆樣本、進度 178.999591 秒；最大樣本間隔 1,004 ms；網路未截斷；36 筆影片 206；無暫停／seek／媒體錯誤；最低緩衝 29.936 秒、核心重載 0 | 正常供片觀察完整；只有關閉側，不能形成開／關效益或成本結論，亦不能補足 E04 |
| B-N03～N08 | 六個正常窗口尚未啟動 | 未執行：工具不可用 |
| B-F01～F16 | 十六個自然窗口尚未啟動 | 未執行：工具不可用；介入成功率、停頓改善與自然合格機會均無法計算 |

約 22:33（Asia/Taipei），切換至 S2 的準備期間，本對話工具更新明確移除 `mcp__cua_repl`；後續不能操作或讀取 IAB。S2 新分頁曾完成網站載入，但其新文件完整身分尚未核對，也沒有開始 N03。未改用 Chrome／Edge、獨立 CDP、Playwright 或其他介面繞過。剩餘二十二窗的純觀測時間為六十六分鐘，另需切換與清理；原 00:00:51／00:15:51 截止不因阻塞重設。

最後可驗證狀態：N02 的觀察器已 finish，計時器／訂閱已收束；S1 已經可信播放按鈕暫停。設定為 A 三項 true、B false、HK 三台 false、自動模式、Native false、腳本啟用。B 原生對照的自有 XHR 已 abort 清理，沒有網站故障攔截。工具退出後無法完成最終分頁、Network／Debugger 參照及瀏覽器狀態清理核對，與 A 的剪貼簿格式限制一併記為 **C01 INVALID**，不宣稱全部資源已恢復。

B 未達受控及自然效用門檻，仍為預設關閉測試原型；原離線效用 FAIL 保留。這次沒有變更產品、版本、預設、標籤或 Release，也不以安裝身分通過或單個正常供片窗口宣稱正式採用。

<a name="發布與安裝限制"></a>

## 公開交付與安裝結案

封裝前必要自動與安全檢查已完成。本機使用者腳本為 v2.1.38，507,104 bytes，SHA-256 為 `6464ef5f6fd21ea849e045cf1b7efe93f6d2aa72626f50642b16770893991e73`。封裝快照止於本機驗證；公開 latest 版本、唯一附件、大小及 SHA-256 於發布後追加至現行 TEST_REPORT，未核對前不宣稱公開交付完成。

v2.1.37 標籤與附件原始位元組保留，只追加 Release 說明的測試定位更正。GitHub Release 不設 prerelease 以維持既有 latest 更新鏈；該狀態不代表正式驗收。實機後才決定正式版本。

2026-10-30 公開核對已完成：[v2.1.38 測試 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.38) 的 main 發布提交及標籤目標均為 `7bbb02ba90af06724af790cd5f578b84e56a18a5`。Release ID 428229134，唯一附件 BiliCDN_TW.user.js（asset ID 689454412），507,104 bytes；GitHub 回報 digest 與無認證公開 latest 下載均為 `6464ef5f6fd21ea849e045cf1b7efe93f6d2aa72626f50642b16770893991e73`，與本機封裝逐位元組相同。腳本版本為 2.1.38，名稱、namespace 及 latest 更新網址保持；78 個建置輸入雜湊、五項封裝與 Git 暫存版本均一致。封裝正文保留發布前快照，本段為發布後現行報告補記。

[v2.1.37 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.37) 已更正標題並追加日期說明，舊說明全文前綴及附件中繼資料均保持。標籤目標仍為 624029dbaad2dc4418b43cd18da7d66b89bc83ca；公開附件仍為 451,802 bytes、SHA-256 `1293587c8bd0c5133289a981feccc3ffa6c28297da06e4d6d9570d3895222ac4`。原 B 分支仍為 2a5851761d5a066cd3b54cb447b9da546a23187e。原件、三份日誌前綴及完整舊報告保存核對通過。

封裝後文件與公開封存通過：237 個 Markdown、419 搬移檔、三份只追加日誌、129 個適用不變檔、65 份 checksum／302 筆；歷史／私有／外部連結限制維持分列。發布交付當時已結案，尚未執行安裝或實機專項；後續使用者明確啟動的測試結果見本報告上方當版實測章節。

## 歷史驗證導覽

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

舊相容入口見 [v2.1.8](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。上一版全文見 [v2.1.37](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2137-完整報告2026-10-30)，其餘由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 追溯。

## 隔離 B 分支原型驗證（2026-10-30）

此舊分支補充已原樣保存於 [歷史完整紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)。原型提交、效用 FAIL 與安全證據維持原判定；目前版本結果見本報告前文。

## v2.1.39 完整報告保存（2026-10-31）

# BiliCDN_TW v2.1.39 正式整合版驗證

日期：2026-10-31（Asia/Taipei）。第一階段基準 main 0b4d441，509f56a 完成全部原工作分支與歷史證據的一般合併並推送。第二階段以 codex/control-center-integration 修改業務邏輯及 UI。本版依使用者明確決策正式整合，不把舊效用 FAIL、INVALID 或不足實機改判通過。

## 功能與預設

| 能力 | 本版實際行為 |
| --- | --- |
| OGV | 保留開啟；pre/check/drm 僅辨識、原文傳遞、不改 Vault／epoch |
| 六個自動功能 | 起播提前放行、中段探測、備援分散、提前重試、WebRTC／HTTPDNS 阻止均保留真實開關；新安裝／缺值 true，明確 false 保留 |
| 香港 CDN | 三台一般 Catalog 預設可用，原覆寫保留；原四台預設不可用不變 |
| 格式偏好 | codec 設定及排序能力已刪除，舊 AV1 設定不改表示順序；辨識與歸因保留 |
| 手動操作 | 手動測速、手動最近影片 CDN 封鎖、HK 定向驗證及特殊 context／challenge 分支完整移除 |
| 額外詳記 | verbose 與排名歷史收集器移除；相容欄位空陣列／零；基本事件與 bufferTrend v6 保持 |
| 控制中心 | 標題無 v2；總覽／CDN／播放設定／診斷四頁，真實讀模型、按需報告及匯出 |

schema 2、原儲存鍵、singleton、名稱、namespace 與 latest 更新鏈保留。設定切換不重開起播／冷卻／提前重試額度、不取消網站請求、不放寬恢復與可見性政策。

## 自動驗證

具名紅色契約先覆蓋 CC39 設定／移除／CDN／診斷與 UI，再修改來源。指定工具鏈下 npm run typecheck、npm run architecture（114 runtime 模組）、npm test、npm run verify 全部通過：**3010 案，零失敗／取消／略過／待實作**，控制中心其中 59 案。verify 另核對格式、文件、封存、確定性建置、語法及暫存封裝校驗。docs:check 通過 241 Markdown／2505 本機與儲存庫連結；archive:check 通過 424 搬移檔、三份只追加日誌、123 適用不變檔、66 checksum／306 筆。git diff --check 與暫存差異檢查通過；最後發布文件會再獨立核對。

七個不可變舊失效連結、430 歷史原址限制、十八個私有引用及 411 外部未連網引用保留，不代表外部可達性通過。所有既有發布原件保持位元組與 SHA-256；v2.1.38 五項產物搬至封存，第二階段前配置原件另有精確保護。

舊合併階段完整 verify 2999 案，僅用來證明第一階段未改產品。測試工具的暫存 Git 寫入需正常授權；未改期待或版本鎖。指定 Node 26.8.1／npm 11.19.0，無新增依賴或 CI。

## 獨立效用與已知限制

獨立 early-retry-evaluation 命令真實退出碼 **1，VALID／FAIL**。輸入 SHA-256 9130e0dd4af45496cbbd23dab07737060449b3b94629dfb33d0c986ffd740763，政策 SHA-256 04e6ace222b3d6f945cd35c84ad1cc67f21293274bee95571ca697c8e9a1fd37。固定持續慢速可改善，正常突發回補仍可能產生不必要的 100,000 bytes 重下載；沒有更改輸入、門檻或判定。原始 [本輪 JSON](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/evidence/CC39_EARLY_RETRY_EFFICACY_2026-10-31.json) 精確保護，歷史 FAIL 原件保持。預設開啟來自使用者整合決策，不是效用通過。

## 安全差異

Codex Security 差異掃描已完成並封存：scan 4e827d91-2cf2-4af9-9da9-8b3295aea53b，固定來源範圍 509f56ae9d47ea1d68504d3a3d655c6035831bd2 至 af4f57fb6801dd7fb6c702db70993595629223ef。獨立架構模型及分組審查覆蓋完整 60 項來源清單，另核對 package-lock 與使用者腳本 metadata；無待審項、零可報告發現。跟查包括 Vault 授權、HK 一般 Catalog 限制、鎖內測量重驗、原生 timeout 所有權與許可、可信 UI、去敏及匯出資源清理。

此為固定差異與相關路徑的靜態安全審查，結合本輪契約證據；沒有宣稱整庫無漏洞、瀏覽器原生相容或效用通過。canonical report.md 保存在 Codex Security 本機掃描目錄，SHA-256 為 0f797d5034cd5b7933d6208e9920f306260b1ab913c55340d1b7be8b1c6c5ac2；私有掃描產物未自動公開。後續封裝與指南修改不改該來源範圍。

## 來源隔離與實際安裝

**本版未執行，安裝身分與實機 UI／播放驗收未驗證。** 本回合工具清單沒有既有 IAB 程式化控制能力；可用 Windows Computer Use 的輸入方法會自動啟用目標視窗，與使用者禁止搶焦點衝突，也無法先由目前能力保證播放靜音。因此未操作安裝入口或影片，不要求前景／面板／手動例外。這是工具與執行界線，不判為產品測試 FAIL。全程未啟動本機服務、未播放有聲媒體；沒有重開原兩輪或停止矩陣，舊版安裝身分不補算本版。

## 公開交付與安裝結案

本封裝快照完成時公開發布尚待執行；唯一腳本為 BiliCDN_TW.user.js，版本 2.1.39，507387 bytes，SHA-256 583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3。發布後 main／標籤／唯一附件及公開 latest 核對記於 [現行完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#公開交付與安裝結案)，不回寫已發布封裝。發布和實際安裝驗收分開。

2026-10-31 01:43:45（Asia/Taipei）已公開 [v2.1.39 正式整合版](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.39)。整合分支來源提交 0fa13f6 以一般 merge 納入 main，發布提交為 9f8a88034d2ae625b17d3cc90817442a46b81093；五個 codex 工作分支端點均已核對為祖先，分支與工作樹未刪除。遠端 main 與標籤解參照都指向該發布提交；附註標籤物件為 e29853c3ead4c644b87c872a48fd6d2cbd537bb1。main 後續只追加本核對與結案紀錄，標籤及封裝原件不再改寫。

GitHub 公開 latest API 回報 draft=false、prerelease=false，只有一個 BiliCDN_TW.user.js 附件。另直接下載既有公開 latest/download 入口，核對版本 2.1.39、507387 bytes 與上述完整 SHA-256，均與本機及 GitHub digest 一致。未透過瀏覽器安裝，不宣稱已更新 Tampermonkey；來源隔離、視覺與實機結果仍為未驗證。

## 2026-10-31：更新後安裝核對

18:12（Asia/Taipei），使用者回報已更新 v2.1.39 並要求驗證。當回合基準為 main 2f39f17，開始前工作目錄乾淨。本機腳本與 GitHub 公開 latest API 均為 2.1.39、507387 bytes、SHA-256 583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3，只有一個腳本附件。這次重新核對只證明發行檔，使用者更新回報尚未由工具獨立驗證。

| 案例 | 本次結果 |
| --- | --- |
| F-CC39：本機／公開附件身分 | PASS；版本、大小及 GitHub digest 與本機完整 SHA-256 一致 |
| I-CC39-IDENTITY：完整安裝、管理器、singleton／hooks | INVALID；當回合沒有 IAB 分頁、JavaScript 或 CDP 控制／讀取能力，無法取得必要證據 |
| I-CC39-UI：四頁、真實數據、移除項目與報告匯出 | 未執行；完整安裝身分未成立 |
| I-CC39-SETTINGS：六個開關、既有 false、香港候選與逐台覆寫 | 未執行；完整安裝身分未成立 |
| I-CC39-PLAY：靜音下基本播放及實際路線 | 未執行；工具不能先確認靜音與安裝身分 |

當回合只呼叫 Computer Use 的唯讀 list_windows()，未啟用、輸入、截圖或導航任何視窗。返回外部 Chrome 及 Codex 宿主兩個視窗；它不暴露 IAB 分頁或執行環境。已發現的視窗不作為替代瀏覽器，亦未透過系統或私有介面存取瀏覽器資料。工具目錄搜尋僅回傳不適用的外部／雲端能力，未安裝或使用。具體工具界線另見工具日誌。

未新增網路攔截、斷點、頁面訂閱、計時器或測試分頁，故無新增瀏覽器測試資源待清理；未宣稱前輪資源或目前網站狀態已核對。沒有啟動本機服務、切換前景、搶焦點或播放媒體；不要求使用者例外操作。沒有重跑既有自動測試、安全掃描或效用命令，歷史 3010 PASS 與效用 FAIL 保持其原執行日期，不補算本次安裝證據。

## 2026-10-31：六十分鐘驗證計畫執行結果

18:39（Asia/Taipei），依使用者明確批准的更新後驗證計畫開始。接受使用者已完成 v2.1.39 更新，驗收對象直接為已安裝版本；不再次下載、安排更新確認或要求重新安裝。基準 main cff1dff，開始前工作目錄乾淨。總上限六十分鐘，最後十分鐘保留清理及報告；本次在最小工具檢查後立即停止，未啟動瀏覽器測試窗口，沒有循環等待或追加輪次。

一次列舉當回合可呼叫工具後，只有通用 node_repl，以及僅開啟面板的 open_in_codex，沒有 IAB 瀏覽器／分頁讀取、互動、頁面 JavaScript 或 CDP 控制工具。面板工具的說明明確要求另用 browser 工具檢查或互動，不能由它取得完整安裝或功能證據。這是工具前提未成立，不是使用者未更新，也沒有證據判定產品失敗。

| 案例／範圍 | 結果 | 本次證據或未執行原因 |
| --- | --- | --- |
| CC39-60-TOOL：一次最小工具檢查 | INVALID | 無所需 IAB 讀取／操作能力，依計畫立即停止 |
| CC39-60-ID：版本、管理器、完整本體、singleton／hooks、原狀態 | 未執行 | 無法存取已安裝分頁的執行環境 |
| CC39-60-UI：四頁、真實資料、移除項目、鍵盤及生命週期 | 未執行 | 工具前提不成立 |
| CC39-60-DIAG：問題標記、清除、完整報告、匯出及複製 | 未執行 | 未接觸診斷或剪貼簿 |
| CC39-60-SETTINGS：六個真實開關及跨分頁同步 | 未執行 | 未操作任何設定，無法驗畫面至功能接線 |
| CC39-60-CDN：逐台／固定、限制、Native 及原線對照 | 未執行 | 未操作任何模式或限制 |
| CC39-60-PLAY：S1／S2、1／2 倍、提前重試開關八個六十秒窗口及操作 | 未執行 | 未啟動播放；無法事前確認靜音或取得連續證據 |
| CC39-60-HK：S1 三台依 03／05／01，各兩倍速的六個六十秒窗口 | 未執行 | 未發出測試請求或變更固定主機 |
| CC39-60-OGV：既定番劇一次自然換集 | 未執行 | 未導航或換集 |
| CC39-60-CLEAN：自有資源結束 | 無新增瀏覽器資源 | 無分頁、觀察器、訂閱、計時器、斷點、Blob、剪貼簿或設定變更；不補算產品生命週期清理通過 |

本輪未完成安裝版驗收。沒有重查公開附件、改用外部瀏覽器、建立服務、要求前景、搶焦點或播放聲音；產品、已發布檔及既有設定未改。既有 3010 自動 PASS、安全審查及提前重試效用 FAIL 保留原日期與範圍，未重跑、未算成本次通過。工具界線追加於工具日誌，當前工作狀態由 TODO 維護。

## 2026-10-31：IAB 可用但持續靜音前提受阻

本輪接受使用者已完成 v2.1.39 更新，不下載、不安排更新確認或重新安裝。依使用者批准的「核心驗收完成，條件式證據另列限制」計畫，18:58:38.510（Asia/Taipei）開始；基準 main 27941936c79f86f60739f0e71e707ff7c9c35b55，工作目錄乾淨。總上限六十分鐘，最遲 19:48:38.510 清理、19:58:38.510 截止；本次遇前提不足立即提前清理，不追加窗口。主機單調計時起點 2517537714212、頻率 10000000 Hz；18:59:42.081 已觀察到瀏覽器清理完成，檢查及瀏覽器清理的含工具往返上界為 63.572 秒，不宣稱為純瀏覽器執行工時。

當次 mcp__cua_repl 的唯讀 getState 回報 type=iab，初始分頁為空；選取該 IAB 後，以 visible=false 建立唯一 about:blank 分頁並成功取得空白頁狀態。瀏覽器能力列出 visibility／viewport，分頁能力列出 pageAssets／webmcp／cdp。CDP 文件要求第一個命令前先導覽到預定 HTTP／HTTPS 網頁；本次只讀文件，沒有發送 CDP 命令，不能宣稱其命令權限、Network 連續事件或產品內部讀取已通過。

核心阻塞為**無法在可能自動播放的導覽前，確認聲音輸出已被持續抑制**。上述當次文件化介面未提供分頁／瀏覽器持續靜音設定及回讀；空白頁無媒體不證明下一個文件已靜音，隱藏瀏覽器也不是靜音。未以導覽後修改媒體、取消音訊請求、修改 getter 或 Windows 前景輸入替代。這是本次可用方法的前提缺口，不是產品 FAIL、不表示使用者沒有更新，也不宣稱所有 IAB 永遠不支援靜音。

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| CC39-MUTE-TOOL：一次 IAB 能力檢查 | PASS | IAB 列舉、選取、自有空白分頁建立及讀取成功；僅此範圍 | 可信產品操作、CDP 命令與連續事件 |
| CC39-MUTE-PRE：持續靜音前提 | 證據不足 | 文件化能力沒有導覽前可確認且持續生效的靜音控制；未導覽媒體網站 | 跨導覽／播放器替換的無聲保證 |
| CC39-MUTE-ID：安裝身分與原狀態 | 未執行 | 未進入已安裝產品的播放文件；未讀取或更改設定／診斷 | 管理器、完整本體、唯一實例及 Fetch／XHR hooks |
| CC39-MUTE-UI：四頁、鍵盤、資料與移除項目 | 未執行 | 執行身分及無聲前提未成立 | UI、實際主機、輸入元素與訂閱生命週期 |
| CC39-MUTE-DIAG：事故記錄與匯出 | 未執行 | 未操作產品診斷 | 同一完整報告、JSON、96 KiB、去敏、空排名與 bufferTrend v6 |
| CC39-MUTE-S01–S06：六個開關 | 未執行 | 未操作設定，不能宣稱接線 PASS | 畫面至 SettingsState 至消費者，以及自然行為 |
| CC39-MUTE-CDN：逐台、固定、Native、原線對照與維護取消 | 未執行 | 未操作模式或限制 | 14 台清單、香港三台、限制優先及持久／分頁語意 |
| N01–N08：兩片、兩倍速、提前重試開／關 | 未執行 | 八個六十秒窗口均未開始 | 正常播放、卡頓、主機、重播及核心重載 |
| CC39-MUTE-OPS：暫停／恢復與短 seek | 未執行 | 未開始播放 | 操作回歸 |
| H01–H06：S1 香港 03／05／01，各 1／2 倍 | 未執行 | 六個六十秒窗口均未開始，未變更固定主機 | 直接影片 206 與正常供片 |
| CC39-MUTE-OGV：第二次被異世界召喚第二至第三集 | 未執行 | 未導覽番劇或搜尋替代作品 | 正片 API 接納、內容切換及播放 |
| CC39-MUTE-COPY／SYNC：剪貼簿與跨分頁同步 | 未執行 | 未觸碰剪貼簿，也未建立第二個分頁 | 兩項條件式能力 |
| CC39-MUTE-CLEAN：本輪自有資源 | PASS | 唯一空白分頁 close 成功，隨後 IAB tabs.list 為空；沒有設定、剪貼簿、攔截、訂閱、計時器、斷點或 Blob 變更 | 未運行產品生命週期／匯出 Blob 清理，不能補算產品通過 |

**本輪未完成核心驗收。** 既有 3010 自動契約、安全審查、移除路徑與遷移證據仍屬原執行日期，本次未重跑；提前重試效用 FAIL 原樣保留。沒有產品缺陷可由本輪證據確認。沒有啟動網站服務、要求前景、操作外部瀏覽器或啟動播放；未重查公開附件、未使用安裝入口。

去敏基準、逐項未執行案例與清理操作順序保存在本機忽略目錄 .work/iab-testing/2026-10-31-v2.1.39-2794193-post-update/EVIDENCE.json；不保存列舉時所見的無關應用、外部分頁標題或網址。參考本體版本／SHA-256 沿用已批准計畫，本輪實際載入本體身分為未知，兩者不混用。具體工具界線見 [工具日誌](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-10-31iab-恢復與持續靜音前提)，目前工作只在 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

本次文件檢查於 19:02 完成：docs:check 退出 0，241 Markdown／2518 本機與儲存庫連結；archive:check 退出 0，424 搬移檔、三份只追加日誌、123 不變檔及 66 checksum／306 筆；git diff --check 通過。七個不可變舊斷鏈、430 歷史原址限制、十八個私有引用及 412 外部未連線引用仍分列，不代表外部可達性或私有封存通過。這次僅使用主機 Node 26.13.0／npm 11.20.0 執行文件及封存檢查，沒有執行要求指定工具鏈的產品 verify。只有四份既有文件與忽略目錄的去敏證據有本輪寫入，沒有提交、推送或發布。

## 2026-10-31：依使用者更正靜音方法續行與下載工具超時

19:05（Asia/Taipei），使用者明確指定起播後立即靜音。先前將跨頁自動靜音當成唯一方法過於限縮；本次依新指示在同一原期限內續行，19:48:38.510 仍為測試截止，19:58:38.510 仍為硬截止，沒有重開六十分鐘。此更正不回寫先前檢查點、不修改永久指引，也不構成其他歷史矩陣的重啟。

在不顯示的自有 IAB 分頁開啟 S1 P1。音量圖示因控制列隱藏無可點擊範圍，快捷鍵未提供立即靜音確認；經已支援的 CDP 設定真實 HTMLMediaElement.muted=true 並讀回，沒有修改 getter、偽造進度或抑制音訊下載。其後以本分頁自有 MutationObserver／volumechange 監聽器維持實際 muted；準備與 UI 測試期間暫停。最初載入至完成確認的區間不宣稱全程無聲，也不算正常播放計分窗口；沒有要求使用者前景、調音量或例外操作。

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| 已安裝 v2.1.39 身分 | PASS | Tampermonkey 5.5.1；從已載入管理器包裝內取出完整本體，507387 bytes，SHA-256 583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3；Runtime／ControlCenter 各一個，Fetch／XHR 均 installed | 不代表其他實例或新文件通過 |
| 媒體靜音 | PASS | 原生 muted=true 可讀回；結束前仍 muted=true、paused=true、2 倍 | 初始未確認區間、跨新文件未實測 |
| 控制中心與資料 | 證據不足 | 已見正確標題、四頁標籤，總覽／播放設定／診斷內容；總覽區分選定路線與影片／音訊 206 回應及時間。四個設定輸入在更新後保持同一元素 | CDN 頁、完整鍵盤／重開、四頁移除項目全覆蓋；入口使用既有 show，不算入口按鈕驗收 |
| 六開關接線 | PASS | 六項可信 change 均核對畫面及 SettingsState；Measurement／RouteCoordinator／Monitor 與共享 Fetch／XHR context 讀值一致。四個自動策略、WebRTC、HTTPDNS 均完成切換及還原；提前重試關閉觀察到 settings 撤銷原因 | 新文件 gate、自然中段／家族排序、未認領許可與自然 HTTPDNS 攔截未完成 |
| WebRTC 描述子 | PASS | 開啟時四項 API 為封鎖 accessor；關閉還原原資料描述子或不存在狀態，再次開／關後六個描述子欄位身分均相同；最後恢復開啟，未建立點對點連線 | 其他腳本競態未注入 |
| 問題標記、清除及實際 JSON 匯出 | INVALID | 獨立觀察：自有分頁標記 count=1，清除後標記／事故為 null；下載與同一份完整報告逐字一致，79090 bytes、可解析、未命中檢查的敏感模式；rankings 空、rankingDropped／rankingEvicted 為零，bufferTrend schema 6／buffer-window-v6 | 合併工具呼叫超出階段與測試截止，不能算符合時限的診斷驗收；剪貼簿未測 |
| CDN／Native／原線對照、維護取消與遠端同步 | 未執行 | 超時後停止新增案例；原香港三台明確 false 保留 | 全部對應行為 |
| N01–N08、H01–H06、OGV、完整暫停／恢復及短 seek | 未執行 | 沒有開始固定正常、香港或 OGV 計分窗口；準備期播放／暫停不代算 | 全部播放回歸 |
| 自有清理與設定還原 | PASS | 除正常 updatedAt 外原設定欄位一致，提前重試 false、香港三台 false、fixedHost=null、Native=false；ControlCenter 訂閱 3→0，自有觀察器及靜音監聽器移除，斷點／除錯物件組／Debugger 釋放，唯一分頁關閉且清單為空 | 先前取得的 closure scope 未確認 exportUrl 變成 null，單靠該讀回不能確認產品 Blob 撤銷或判定洩漏；分頁卸載已完成，Blob 子項仍證據不足 |

診斷／匯出工具呼叫的外層實際 wall time 為 **2376.3149 秒（約 39 分 36 秒）**，內部 download event 與 path 都指定 timeoutMs=5000，但未能約束整次工具返回。沒有逐子呼叫時間分界，不推測哪一步等待或是否涉及批准等待。19:53:40.545 的主機讀回距原 T0 為 3302.036 秒，已超過預定測試截止；返回後立即清理，未再開始案例。最後十分鐘因此未完整保留，這是本輪執行限制，不能改截止或忽略超時來算通過。

已載入本體、六開關及匯出的直接觀察保留，不以超時抹除，也不以片段成功宣稱整輪完成。**本輪未完成核心驗收；沒有確認產品缺陷。** 原提前重試效用 FAIL 與全部舊結果不改判。更正後去敏資料保存在本機忽略目錄同一輪的 RESUMED_EVIDENCE.json，另有 exported-report.json 與 settings-restored.png；下載原件為本機 BiliCDN-diagnostics.json。產品來源、版本、發布檔保持；沒有提交、推送或發布。

## 2026-10-31：補測與單分頁重測

**本輪未完成核心驗收。** 使用者先授權補完未測項目，21:23 再明確要求一次只開一個分頁並重新測試。當時立即關閉第二個自有分頁、逐欄還原改動；此前雙分頁期間的 N01／HK01 觀察保留為 INVALID，不作本輪播放驗收依據。先前已通過的六開關接線、WebRTC 描述子還原及匯出內容不重測；下列 UI 補測與單分頁播放證據分開列示，不互相代算。

補測起點為 20:51:15.633；一次歷史入口查詢工具實際持續 **819.807 秒**，等待計入時間，不以查詢取得入口代算播放。使用者明確要求重測後，單分頁輪次 T0 為 **21:24:10.332**（Asia/Taipei），另保存主機單調計時；最遲清理 22:14:10.332、硬截止 22:24:10.332。從建立基準到最後關閉，全程只有 IAB 分頁 3；S1、S2、S1、OGV 均在同一分頁導覽，沒有背景測試播放器或第二分頁同步測試。各 60 秒窗口起訖均檢查分頁數為 1。

每次新文件核對 Tampermonkey **5.5.1**、腳本 **2.1.39**、完整本體 **507,387 bytes**／SHA-256 `583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3`、唯一 Runtime／ControlCenter 及 Fetch／XHR hooks。只使用已安裝版本，未更新、下載安裝、重建控制器或修改產品。導覽後依使用者更正立即以真實 muted setter 靜音，MutationObserver／volumechange 只維持靜音；所有窗口 muted=true，音訊請求保留，未修改媒體 getter。

### 控制中心、診斷與政策補測

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| 四頁導覽、鍵盤及訂閱生命週期 | PASS | 總覽／CDN／播放設定／診斷均取得；Tab、Enter、Space、Escape 可用；關閉訂閱歸零、重開三個訂閱 | 入口按鈕沿用原跳過決定，不代算入口點擊 |
| 總覽完整即時對照與移除項目掃描 | 證據不足 | 已取得畫面與真實狀態片段；六開關頁沒有被移除的設定入口 | 尚未完成每個總覽欄位、無資料／較早回應標示及四頁全部移除入口的完整逐項對照；來源／契約證據仍獨立保留 |
| 六開關接線及 WebRTC 還原 | PASS | 沿用前次可信 UI → SettingsState → 實際消費者與描述子還原證據 | 自然行為另列，不因接線通過宣稱效用通過 |
| 14 台逐台清單與固定選單 | PASS | 各開關以可信 Space 切換再還原；固定選單逐一取得 14 主機後回自動；香港三台可見，四台預設停用不變 | 全部政策組合的實際請求效果未窮舉 |
| Native 與分頁原線對照 | PASS | Native 在新文件保留；原線對照僅本分頁生效，完整重載後關閉，持久設定未寫入對照值 | Native／原線在每一種既有限制下的請求效果未完整覆蓋 |
| 遠端同步 | 未執行 | 單分頁重測不建立第二分頁。先前補測已觀察同一輸入元素 connected=true 且 true→false 更新，僅保留為先前證據 | 本次單分頁輪次不重測跨分頁 |
| 維護工具 | PASS | 兩項確認介面均展開後取消，未按確認執行 | 未執行清除學習或重設設定，符合範圍 |
| 事故標記、更新、清除與匯出 Blob | PASS | 僅自有分頁操作；本次匯出建立 40,727-byte JSON Blob，離開診斷頁觀察到 revoke，outstanding=0；兩個自有 URL 包裝均按所有權還原 | 匯出文字一致、去敏、大小及 v6 schema 沿用前次已取得實際檔案的證據，不重複計次 |
| 剪貼簿 | 未執行 | 未覆寫剪貼簿 | 尚無完整格式與所有權復原證據 |

### 單分頁固定播放矩陣

固定 S1=`BV1tFZZBQE57`、S2=`BV1BDVzzZEg4`，P1、保留 Auto 偏好，不強制解析度。正常窗口腳本啟用、自動 CDN、Native／原線對照關閉；香港窗口僅允許當台香港覆寫、固定該台、提前重試回原 false。沒有清冷卻、限制或學習資料。實際解碼尺寸與路線表示摘要分開保存，不以標題或路線 metadata 代替播放器尺寸。

每窗頁內 250 ms 取樣，共 242 筆，最長取樣間隔小於 304 ms；另記媒體事件、型別化路線事件、SettingsState 變動、提前重試及恢復快照。N01–N04 的瀏覽器 Network 游標截斷，雖頁內進度完整仍列 INVALID。N05 起改成一次持續工具呼叫、每 1.5 秒排空事件，後十窗無截斷；沒有拼接窗口或自行重跑無效案例。

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| N01 S1／1 倍／提前重試開，21:25:15.633 起 | INVALID | 完整 60 秒，進度 +59.998 秒；Network 游標截斷 | 完整網路事件，不能計入核心通過 |
| N02 S1／1 倍／關，21:26:26.246 起 | INVALID | 進度 +59.999 秒；Network 游標截斷 | 同上 |
| N03 S1／2 倍／關，21:27:51.831 起 | INVALID | 進度 +120.004 秒；工具往返間隙仍有截斷 | 同上 |
| N04 S1／2 倍／開，21:28:55.185 起 | INVALID | 進度 +120.010 秒；Network 游標截斷 | 同上 |
| N05 S2／1 倍／開，21:30:42.543 起 | FAIL | 進度 +55.744 秒；可信 waiting→playing 間隔 4.284 秒，約 3.995 秒無合格進度；無媒體錯誤或腳本核心重載 | 卡頓歸因未確認，不能直接判為新版缺陷 |
| N06 S2／1 倍／關，21:31:56.610 起 | PASS | 進度 +60.010 秒，無兩秒停滯、非預期暫停或腳本重載；影片實際主機 mirrorali02 | 當窗路線快照無音訊回應資料，未捏造音訊主機 |
| N07 S2／2 倍／關，21:33:04.764 起 | PASS | 進度 +120.022 秒，事件完整且無停滯／重載 | 沒有新媒體回應；影片主機僅為窗前較早的 mirrorali02，音訊無資料 |
| N08 S2／2 倍／開，21:34:14.737 起 | PASS | 進度 +119.994 秒，事件完整且無停滯／重載 | 同上；不能由無新請求證明提前重試效用 |
| HK01 01-03／1 倍，21:35:57.824 起 | FAIL | 有合資格影片請求但失敗，沒有該台直接影片 206；影片由 mirrorali 接手，該台音訊 206 不代算 | 故障根因未確認 |
| HK02 01-03／2 倍，21:37:09.207 起 | 證據不足 | 影片 circuit-open，沒有合資格影片請求；保留熔斷，正常播放由其他 CDN 供片 | 該台 2 倍影片供片 |
| HK03 01-05／1 倍，21:38:41.852 起 | PASS | 14 個可歸因影片直接 206，播放 +60.003 秒；音訊亦有該台成功回應 | 不推論長期穩定性 |
| HK04 01-05／2 倍，21:39:50.177 起 | FAIL | 先有 12 個影片直接 206，後續影片失敗；約 14.755 秒無進度，可信 emptied／loadstart 後位置 0 且暫停；Recovery 為 no-legal-video-route、reloadCount 未增加，窗口後才恢復原進度 | 網站清空／重載與腳本恢復失敗的根因及責任歸屬未確認 |
| HK05 01-01／1 倍，21:41:37.554 起 | FAIL | 有一次直接影片 206，也有影片失敗，之後由 mirrorali 接手；進度 +60.003 秒不抵消供片失敗 | 故障根因未確認 |
| HK06 01-01／2 倍，21:42:47.647 起 | 證據不足 | 影片 circuit-open，無該台合資格影片請求；保留限制 | 該台 2 倍影片供片 |
| OGV 第二集→第三集，一次下一集 | INVALID | 固定歷史入口 ep743313→ep743314；正片 ogv-playview 200／accepted=true，generation 1→2、epoch 維持 0；第三集靜音播放 17.419→56.236 秒 | Network 游標截斷；最後觀察比播放階段二十分鐘上限晚 1.789 秒，正向片段保留但不計完整核心通過 |
| 暫停／恢復及短 seek | 未執行 | 先前雙分頁補測有操作片段，單分頁重測未再完成獨立案例 | 不以換片或清理的暫停代算 |

正常八窗含間隔耗時 599.999 秒；香港準備完成至六窗收回 474.951 秒。OGV 本身 63.406 秒，但整個播放階段實際為 1201.789 秒，超出的 1.789 秒如實保留，不調整起點。21:45:17.422 轉清理，21:45:54.806 已完成瀏覽器資源還原；沒有占用原先保留的最後十分鐘，也沒有追加故障／效用矩陣。正常窗播放器實際尺寸包含 1920×1080／3840×2160；香港最後一台出現 1080p→720p→2160p 的 Auto 變化，原始逐筆尺寸與路線表示摘要均保存。

### 條件式證據、問題與清理

自然起播 gate 在開／關的新有效文件均因網站明確 XHR timeout 略過，只作相容觀察。未出現合資格健康輪、中段 Range、足夠家族排序樣本、待認領提前重試許可或自然 HTTPDNS 攔截證據；列「接線 PASS／行為證據不足」。14 窗提前重試 attempts 與腳本 reloadCount 均未增加，不推論原效用通過；原提前重試效用 **FAIL 保持**。

待調查問題的重現條件：CC39-R01 為 S2／P1／Auto／1 倍／提前重試開的 N05，窗口約第 8.708 秒開始 waiting、12.992 秒 playing；CC39-R02 為 S1／P1／Auto、固定並允許香港 01-05／2 倍／提前重試關的 HK04，約第 45.215 秒可信 waiting、第 50.310 秒 emptied／loadstart。CC39-R03 為香港 01-03、01-01 的合資格影片請求失敗與後續熔斷。這些均是有效失敗觀察；未確認為產品程式缺陷，不在驗收中修來源或解除限制。

清理 PASS：只還原本輪欄位與逐台覆寫，深層比對除 updatedAt 外與基準一致；fixedHost=null、Native=false、原線對照=false、提前重試=false、香港三台明確 false。退出前 rate=1、paused=true、muted=true。所有 14 窗自有訂閱／計時器／媒體監聽器已釋放，控制中心訂閱 Array(0)，靜音觀察器與除錯物件組／Debugger 移除，唯一分頁關閉且 IAB 清單為空；不清既有健康證據、限制或其他腳本。匯出 Blob 撤銷證據見上表，不再沿用先前 closure scope 不足作為唯一結論。

去敏證據位於本機忽略目錄 `.work/iab-testing/2026-10-31-v2.1.39-2794193-single-tab/`：EVIDENCE.json、14 個案例 JSON、ANALYSIS.json、含逐案 SHA-256 的 VERDICTS.json、settings-restored.png。每案含完整安裝身分、設定前提、起訖、原始事件、完整性及資源退出；未寫出媒體簽名 URL、查詢、權杖、Cookie、IP 或播放器／核心物件。前次補測另存 round2 目錄，雙分頁結果不覆蓋本次。14 窗共 PASS 4、FAIL 4、INVALID 4、證據不足 2；OGV 另列 INVALID。必要項目尚有無效、失敗及缺口，因此不宣稱核心驗收完成。

本次離線 docs:check、archive:check 與 git diff --check 均通過：241 Markdown／2522 本機與儲存庫連結，424 搬移檔、三份只追加日誌、123 不變檔、66 checksum／306 筆。七個不可變舊斷鏈、430 歷史原址限制、十八個私有引用與 412 外部未連線引用保持原限制。產品來源、測試、腳本、版本、依賴及 Release 無差異；沒有提交、推送或發布。

## 2026-10-31：一次授權的單分頁缺口補測

**本輪未完成核心驗收；這次授權的補測已完成。** 使用者另行明確批准一次最多三十分鐘的單分頁補測，只補總覽／移除項目、N01–N04、一次 OGV 與暫停／恢復／短 seek。已通過案例與先前有效 FAIL 不重測；上一節的 INVALID 原件保持，本節是新的獨立觀察，不能回填為舊窗口通過。

T0 為 **22:00:13.184**（Asia/Taipei），另存單調起點；最遲轉清理 **22:20:13.184**，硬截止 **22:30:13.184**。全程只使用 IAB 分頁 5，S1 與 OGV 共用同一分頁，沒有第二分頁、背景播放器或跨分頁同步測試。S1 與 OGV 新文件均核對完整 **507,387 bytes**／SHA-256 `583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3`、v2.1.39、Tampermonkey 5.5.1、唯一 Runtime／ControlCenter 及已安裝 Fetch／XHR hooks。使用既有安裝，沒有更新或重裝。

### 本次補測結果

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| 總覽緩衝、倍速、吞吐與需求餘裕 | PASS | 暫停時原生緩衝 73.791911 秒、2 倍速，UI 折算 36.9 秒；無容量排名時吞吐／餘裕顯示「—」。可信 UI 暫時固定現用 mirrorali02 後，自然既有資料 safeMbps=1.624019347、ratio=0.203002418，UI 為 1.62／0.20、需求 8.00 Mbps；隨後回自動 | 不追加探測、不製造上限或空資料；播放器完全沒有媒體的分支未自然出現 |
| 選定路線、影片／音訊主機及較早回應 | PASS | 選定 mirrorali02 與實際影片 mirrorali02、音訊 mirroraliov 分別對照；HTTP 206 與時間符合路線快照。自然等待後分別顯示 91／90 秒前及「較早的回應」 | 完全沒有回應主機時的文案未自然出現，不以來源閱讀代算該 UI 分支 |
| 四頁移除項目掃描 | PASS | 總覽／CDN／播放設定／診斷逐頁保存全部操作控件；沒有格式偏好、額外診斷詳記、手動測速、手動封鎖或香港定向驗證入口 | 執行路徑移除沿用既有來源／契約證據，本次不重跑產品測試 |
| 暫停／恢復與短 seek | PASS | 暫停前 2288.358404 秒，約 10.7 秒後仍相同；恢復後前進。可信進度列操作產生 seeking→seeked→playing，實際 seek 約 +2.93 秒，之後持續播放 | 點擊意圖為 +8 秒，但實際落點不同；僅按已觀察的短 seek 判定，不宣稱精確八秒 |
| N01 S1／1 倍／提前重試開，22:03:49.596 起 | PASS | 連續 60.001 秒，進度 +60.003 秒；完整網路與頁內事件，無卡頓／錯誤／重播／腳本核心重載 | 不推論提前重試效用 |
| N02 S1／1 倍／關，22:04:56.626 起 | PASS | 連續 60.005 秒，進度 +60.004 秒；同上 | 同上 |
| N03 S1／2 倍／關，22:06:03.690 起 | PASS | 連續 60.009 秒，進度 +120.021 秒；同上 | 同上 |
| N04 S1／2 倍／開，22:07:16.149 起 | PASS | 連續 60.003 秒，進度 +120.011 秒；同上 | 同上 |
| OGV 第二集→第三集，一次自然下一集 | PASS | ep743313→ep743314；準備至主觀察收回 57.738 秒，Network 無截斷。正片 ogv-playview 200／accepted=true、15 影片與 3 音訊表示；generation 1→2，epoch=0。第三集播放 100.471→118.175 秒，muted=true、無媒體錯誤 | 清理截圖另有「utils.playerReady 失敗」提示；來源與發生時點未確認，未據此推翻已直接觀察的換集／播放，也不忽略此提示 |
| 本輪還原與資源清理 | PASS | 22:13:37.718 開始、22:13:38.037 完成；除 updatedAt 外設定與本輪基準一致，rate=2、paused=true、muted=true。控制中心訂閱 0、自有觀察器／計時器／監聽器與除錯參照釋放，唯一分頁關閉、清單為空 | 本次未再次匯出，Blob 建立／撤銷沿用上一輪 PASS，不重測 |

四窗皆為 S1／P1／Auto，實際解碼 **3840×2160**；各 242 筆取樣，最長間隔 **258.4 ms**，所有樣本保持靜音與指定倍速，沒有兩秒無合格進度、媒體事件錯誤、設定漂移、影片元素替換或提前重試動作。影片與音訊當窗均有實際 206，主機分別為 `upos-sz-mirrorali02.bilivideo.com`、`upos-sz-mirroraliov.bilivideo.com`；原生 Network 與產品完成事件相符，沒有輸出原始媒體 URL。每窗起訖分頁數為 1，所有自有窗口資源到期釋放。暫停／seek、總覽固定選擇與身分斷點均在計分窗口之外。

只改提前重試、倍速與暫時固定欄位，可信 UI 操作後逐項還原；清理前無其他設定修改證據，不以舊整份快照寫回。香港三台明確 false、Native=false、原線對照=false 與其他五開關 true 保持。導覽依使用者更正立即靜音，觀察器只維持真實 muted 屬性；沒有修改媒體 getter、取消音訊下載、清冷卻或既有限制。維護、匯出、剪貼簿與遠端同步沒有重測。

### 保留問題與當前門檻

合併採用本節四個新窗口與上一節其餘有效觀察，正常播放為 **7 PASS／1 FAIL（N05）**；香港仍為 **1 PASS／3 FAIL（HK01／HK04／HK05）／2 證據不足（HK02／HK06）**。OGV 新觀察 PASS；舊四個 N 窗與舊 OGV 的 INVALID 均原樣保留。**核心仍未通過**，不能用補測成功抵消 S2 卡頓、香港供片失敗或熔斷下缺樣。

離線檢視 HK04 舊證據：香港 01-05 約第 33.771 秒影片失敗，後續 mirrorali 多次取消，45.215 秒 waiting、50.310 秒 emptied／loadstart。來源的 recoveryEligible 還要求計畫主機符合固定主機；因此固定 01-05 而網站走 mirrorali 的條件可能解釋恢復資格被拒絕，**這是來源推論，不是已確認根因**。`no-legal-video-route` 不能擴張解讀為整個 Catalog 無可用主機。舊 Network 失敗資料缺少可靠請求主機配對，不將一般 DNS 錯誤歸因到特定影片請求。CC39-R01／R02／R03 保留待調查；清理截圖提示另記 CC39-R04，不在本輪修產品。

自然 gate、健康輪、家族排序效果、提前重試許可撤銷與 HTTPDNS 攔截仍缺必要條件；剪貼簿與跨分頁同步本輪未執行。原提前重試效用 **FAIL 不改判**。沒有重開故障／效用矩陣或追加未授權輪次。

本機去敏證據在 `.work/iab-testing/2026-10-31-v2.1.39-2794193-single-tab-supplement/`：EVIDENCE.json、N01–N04.json、OGV.json、ANALYSIS.json、VERDICTS.json 及 settings-restored.png；逐案本體身分、起訖、前提、事件完整性、雜湊與清理結果均保存。舊 single-tab／round2 原件不改寫；來源、產品 API、設定結構、版本與發布檔未變。文件檢查結果另存 VALIDATION.json。

離線 docs:check、archive:check 及 git diff --check 通過：241 Markdown／2524 本機與儲存庫連結、424 搬移檔、三份只追加日誌、123 不變檔、66 checksum／306 筆。七個不可變舊斷鏈、430 歷史原址限制、十八個私有引用與 412 外部未連線引用保持原限制；沒有重跑產品驗證、提交、推送或發布。

## 歷史驗證導覽

<a name="發布與安裝限制"></a>

v2.1.38 完整正文已追加至 [歷史全文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2138-完整正文保存2026-10-31)。其他版本見 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

舊 v2.1.8 錨點保留作歷史導覽；不描述本版結果。

## 2026-10-30：UP141 安裝版實測

此相容入口指向 [v2.1.38 完整實測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)，原始 FAIL／INVALID 與未完成窗口保持。

## 隔離 B 分支原型驗證（2026-10-30）

原型與獨立 FAIL 見 [歷史原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)。

## v2.1.40 完整正文保存（2026-11-01）

以下原樣保存 v2.1.40 最新完整報告，包括原日期、安裝證據、未解根因、FAIL 與停止決策。現行版本見 [TEST_REPORT](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md)。

# BiliCDN_TW v2.1.40 固定 CDN 備援恢復修復驗證

日期：2026-10-31（Asia/Taipei）。基準 v2.1.39／27941936c79f86f60739f0e71e707ff7c9c35b55。使用者已移除 Bilibili-Evolved，另行批准根因調查、確認缺陷修復及最多兩次各三十分鐘的單分頁定向實測。

## 修復與根因

固定 CDN 是合法候選的選路偏好。舊 recoveryEligible 在選路器已排除失敗固定主機並選出合法備援後，仍要求計畫主機等於原固定偏好，因此阻止恢復。正式紅色契約已重現，修復移除這項重複限制；目前計畫身分、影片種類、generation／epoch、policy／authority revision、Vault 與禁止規則均保留。沒有 API、設定 schema、timeout、探測資格或恢復額度變更。

這能確認腳本的備援恢復缺陷，不能代替香港最初逾時、舊 HK04 網站 emptied／loadstart 或 N05 取消請求的根因證據。

## 自動驗證

新增 12 案契約通過：正常固定／合法備援、black／dead、停用、原線對照、政策／世代／授權更新、無合法候選、音訊隔離，以及真實 Monitor／Runtime／Recovery 閉環的進度取消與一次有界重載。型別與 114 模組架構通過。

完整測試初次只因沙箱不能寫入工具契約自有暫存 Git 設定失敗；正常授權環境的 tooling 重跑 599 案通過，未改測試期待。指定 Node 26.8.1 下完整 verify 通過：3022 案，零失敗／取消／略過／待實作；另通過型別、架構、格式、文件、封存、確定性建置、JavaScript 語法與暫存封裝校驗。沒有重開舊效用矩陣。

## 安全差異

Codex Security diff scan 8085f3df-8db2-422b-9c95-3bd30c6d58f9 已完成，零發現；凍結基準至修復來源／測試差異共兩個 source-like 檔案，既有四份報告文件另檢視。獨立架構檢視與父審查核對 current-plan、Vault、政策失效、禁止規則、Native／Catalog 邊界及 reload 所有權。掃描後僅加入版本／封裝及文件維護；執行期修復保持同一行差異。

## 來源隔離與實際安裝

舊完整報告見 [v2.1.39 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31)。其中 FAIL／INVALID 與提前重試效用 FAIL 原樣保留，屬移除前環境；既有 PASS 不重跑，也不跨版本宣稱新驗收。

修前取證 T0=23:03:28.220，最遲清理 23:23:28.220、硬截止 23:33:28.220；23:12:52.519 已完成清理。全程只有 IAB 分頁 6，新 S2／S1 文件核對 Tampermonkey 5.5.1、v2.1.39 完整本體 507,387 bytes、SHA-256 583c906d9f5123cd6c220fe78c815242a74d661bee3b0358b24bd69e379fd5e3、唯一 Runtime／ControlCenter 與 Fetch／XHR hooks。261 個 parsed scripts 的完整清單僅辨識到 BiliCDN userscript，未見 Evolved；S1 清單亦未見 Evolved。依使用者已確認的方法立即靜音，音訊下載保留，沒有媒體 getter 覆寫。

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| RCA-N05：S2／P1／Auto／1 倍／提前重試開 | PASS | 60.001 秒、242 筆；進度 +60.009 秒，無 waiting、失敗、取消或核心重載，影片 12 次 206、實際 3840×2160 | 舊卡頓未再現，原取消發起者未知；未啟動停用對照，不能判移除 Evolved 已解決 |
| RCA-HK01：預定 01-03／1 倍 | INVALID | 選單操作誤落 mirrorcos；起始 fixedHost 不符，保留偏差且未重跑 | 01-03 本輪失敗根因 |
| RCA-HK04：01-05／2 倍／提前重試關 | FAIL | 60.004 秒，進度 +120.010 秒；14 次該台影片 206，但約第 42.055 秒影片 timeout，後續 mirrorali 約第 47.338 秒亦 timeout；無卡頓／清空或腳本重載 | 最初逾時的網路根因、舊網站清空原因；流暢播放不抵消供片失敗 |
| RCA-HK05：01-01／1 倍／提前重試關 | FAIL | 60.005 秒，進度 +60.004 秒；一次該台影片 206，也有該台影片 timeout；其後其他 CDN 供片 | 該 timeout 的網路根因；起始前在途請求缺當窗 Native request 配對 |
| 獨立 timeout 歸因 | 證據不足 | 送出斷點讀到影片 XHR timeout=10000，堆疊由網站 core.9c6ca999.js 的 load／executeRequest 經 BiliCDN send／perform；當時提前重試關閉。原生 timeout 回呼斷點未再命中 | 不能把這筆備援請求的值回填為每次香港請求的精確 timeout／設定者 |
| utils.playerReady 被動觀察 | 證據不足 | 新文件未載入 Evolved，playerReady console 查詢 0 筆；未另開 OGV 或獨立重測 | 舊錯誤完整因果仍未知，未再現不作根因證明 |
| 自有清理 | PASS | 原設定逐欄還原；fixedHost=null、Native=false、提前重試=false、香港三台 false；rate=1、paused=true、muted=true；自有窗口／靜音觀察器、斷點與遠端參照釋放，中心訂閱 0、分頁清單空 | 本輪沒有匯出或剪貼簿操作 |

窗口均連續收取 Network，無截斷，頁內 250 ms 取樣；歸因斷點在計分窗口外。舊資料不能可靠配對的 DNS 錯誤沒有移植到新根因。自有去敏證據位於本機忽略目錄 .work/iab-testing/2026-10-31-cc40-root-cause/pre/，包含 EVIDENCE、四案原始 JSON、VERDICTS 與 settings-restored.png；舊兩輪 29 個證據檔的雜湊另存 .work/cc40/old-evidence-hashes.json。

## 公開交付與安裝結案

v2.1.40 已正式發布：[GitHub Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.40)。發布時 main／版本標籤均核對為 51d6b718a1e5735e91897e2d5c872baba005cd5c；唯一附件 BiliCDN_TW.user.js 為 507,322 bytes，公開 latest 實際下載亦為 SHA-256 0877ef16869c6270c613ae24ae71b50c358d99e765f70b3303fc412f574d8f58。發布快照保存當時待安裝狀態，不回寫；後續安裝結果見下節。

### 修後唯一 HK04 定向窗口

本輪 T0=23:28:05.228、清理界線 23:48:05.228、硬截止 23:58:05.228。公開使用者腳本入口只到 Tampermonkey 中繼頁，新文件仍完整載入 v2.1.39，當時沒有開始計分。使用者回覆已更新後，原分頁 7 已不存在且清單空；沿用原截止建立唯一分頁 8，沒有重疊分頁或重開輪次。完整載入 v2.1.40 的 507,322 bytes／SHA-256 與已發布附件完全一致，管理器 5.5.1、Runtime／ControlCenter 各一、Fetch／XHR hooks 正常。290 個 parsed scripts 的完整清單僅一個 userscript，未見 Evolved。

準備時播放器沿用舊片尾位置；文字「重播」點擊未建立有效區間，檢視實際父控件後，可信重播容器操作回到開頭。尚未開始計分的固定選單及暫停／播放狀態均讀回再修正；不以這些準備片段代算 seek／重播驗收或窗口。所有身分斷點在窗口前解除。

| 測了什麼 | 結果 | 發現什麼問題／證據 | 哪些仍未驗證 |
| --- | --- | --- | --- |
| v2.1.40 實際安裝身分 | PASS | 完整本體、singleton 與 hooks 均核對，沒有使用舊版本計分 | 不代替所有功能重驗 |
| POST-HK04：S1／P1／Auto／固定並允許 01-05／2 倍／提前重試關 | 證據不足 | 23:34:20.616 起連續 60.001 秒、242 筆、最長間隔 258.6 ms；進度 +119.997 秒。Network 無截斷，無媒體事件、卡頓、影片元素替換、設定漂移或腳本重載 | 01-05 影片供片與自然恢復均未取得必要條件 |
| 該窗實際影片／音訊供應 | 證據不足 | 01-05 的影片排名明確 circuit-open，保留限制；影片全部由 mirrorali 供應。依時間／requestId 無歧義配對，mirrorali 影片直接 206 共 24 次，01-05 音訊直接 206 共 24 次 | 音訊不能代算香港影片供片。工具初步摘要只數 01-05 的全部 206，細分種類後已更正，不判完整通過 |
| 自然恢復行為 | 證據不足 | 計分窗 Recovery 全程 healthy、reloadCount=0；未自然觸發恢復 | 不能以流暢播放宣稱實機救援閉環通過；離線契約獨立支持本次修復 |
| 逐欄還原及清理 | PASS | 23:35:56.733 完成；設定除 updatedAt 外與更新後基準一致，rate=1／paused=true／muted=true、中心訂閱 0，自有窗口／靜音監聽／Debugger／遠端參照釋放，分頁清單空 | 無第三輪或額外重跑 |

修後收集器另保存安全 Range、Network requestId 及去敏來源函式／腳本檔名，沒有保存媒體 URL／查詢。新文件 playerReady console 查詢仍 0 筆，只作被動未再現觀察。證據在 .work/iab-testing/2026-10-31-cc40-root-cause/post/，含 EVIDENCE、POST-HK04、VERDICTS 及清理截圖；舊 29 個證據檔再次核對雜湊完全不變。

本次確認並修復的是合法備援恢復資格；N05 舊卡頓取消來源、香港最初 timeout 的網路根因及舊網站清空原因仍未確認。兩次有界實測均已結束，沒有追加第三輪。文件／封存與差異檢查在最後追加後執行，後續僅提交這些驗證記錄。

本次安裝結案時的離線 docs:check、archive:check、git diff --check 通過：243 Markdown／2597 本機與儲存庫連結、429 搬移檔、三份只追加日誌、128 不變檔、67 checksum／310 筆；七個不可變舊斷鏈、430 歷史原址限制、十八個私有引用及 422 外部未連線引用保持原限制。後續純文件整理的核對另按日期追加至維護與工具日誌，不算新的產品驗收。

**本次尚未完成全部根因調查或整體核心驗收。** 已確認的恢復資格缺陷與其他未解傳輸／網站問題分別判定；香港缺樣及原提前重試效用 FAIL 保留。

## 歷史驗證導覽

v2.1.39 完整正文已追加至 [歷史原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31)，保留各次工具受阻、移除前安裝、單分頁矩陣及一次授權補測。其他版本見 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。

<a name="發布與安裝限制"></a>

舊發布／安裝限制依版本保留，請由 [版本索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md#版本) 查原文；本版公開交付見上文。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

[v2.1.8 完整發行驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-發行驗證--2026-10-04)。

<a name="2026-10-31更新後安裝核對"></a>

[v2.1.39 更新後安裝核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31更新後安裝核對)。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

[v2.1.39 六十分鐘驗證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31六十分鐘驗證計畫執行結果)。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

[v2.1.39 靜音前提檢查點原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31iab-可用但持續靜音前提受阻)。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

[v2.1.39 更正後靜音操作與工具超時原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31依使用者更正靜音方法續行與下載工具超時)。

<a name="2026-10-31補測與單分頁重測"></a>

[v2.1.39 單分頁重測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31補測與單分頁重測)。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

[v2.1.39 一次授權補測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31一次授權的單分頁缺口補測)。

<a name="2026-10-30up141-安裝版實測"></a>

[v2.1.38 UP141 安裝版實測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

[隔離 B 分支原型原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)。以上相容錨點只提供歷史導引，不表示本版測試結果。


## v2.2.0 完整正文保存（2026-11-01）

# BiliCDN_TW v2.2.0 結構精簡與行為契約驗證

日期：2026-11-01（Asia/Taipei）。基準為 v2.1.40／1edfeaa6ad7a6b9dabc7d81da3b4414c3a31ba78。使用者批准完整重構、Native 新預設及正式 v2.2.0 交付；本次不恢復已停止瀏覽器案例。

## 變更與結構證據

| 項目 | 基準 | v2.2.0 |
| --- | --- | --- |
| 模型／介面契約檔 | 40 | 27；同功能共置，消費端直接匯入契約 |
| scripts 頂層檔案 | 31 | 6；其餘分為 checks／testing／evaluation／iab／lib |
| 數字情境分派套件 | 13 | 0；具名建立函式與每案獨立狀態 |
| CDN 初次頁面完整模型讀取 | 18 | 1；刷新亦共用當次模型，命令完成重讀 |
| 產品規則正文 | PROJECT_CONTEXT＋ARCHITECTURE | ARCHITECTURE 六部分；舊產品錨點只導引 |

契約檔盤點包含 model、port／ports 及 contracts；ControlReadModel 的執行實作不列為純契約。SettingsStore 單一布林預設表使新安裝、缺值、非法欄位及還原預設啟用 Native；既有 true／false 保留，schema 2、四鍵及讀取不寫入維持。Catalog-only 回歸顯式關閉 Native。

設定抑制／保存、逐欄失效比較、同步路線解析／組裝、恢復階段與 SDK 派送簡化；原單一所有者、等待後授權、取消、同步重入、晚到工作、恢復期限與額度保持。詳細契約見 [ARCHITECTURE](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/ARCHITECTURE.md)，專項評估操作見 [評估指南](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/evaluation/README.md)。

## 自動驗證

固定 Node 26.8.1／npm 11.19.0 的完整 `npm run verify` 通過，3,050 個契約案例全部成功，failure／cancelled／skipped／todo 均為 0。其中工具套件 603 案、架構規則 41 案；另已通過獨立型別檢查、104 個正式模組的分層及無循環核對、匯入純度、確定性建置、語法、v2-only bundle 與校驗碼。

新預設、設定鎖等待／失敗／遠端更新、逐欄失效及單次 UI 快照均有具名案例。相同明確設定的選路、額度、事件順序、過期授權、同步重入、取消及晚到工作沿用原契約。13 份套件的 116 個測試宣告及其參數展開保持，唯一名稱變更是 Native 缺值案例由 default off 改為 default on；共用情境刪除與當案無關的前置設定與輸出，仍以 testScope 管理資源。

文件及封存檢查通過；保留七個不可變舊斷鏈、431 個歷史原網址限制與十八個未核對私有引用，外部 URL 未連網驗證。沒有本機私有搬移，不執行 `--local`；這些既有範圍限制不列為新通過項目。

## 安全差異

Codex Security 安全差異掃描 `e098a1e8-c94e-4dbc-a3db-d8ce98dfcfba` 已完成，範圍為 `1edfeaa6ad7a6b9dabc7d81da3b4414c3a31ba78..25a446c4ad05aef5344b9999e06e6cc5d3669fd0`；214 個變更清單項目核對完成，零可回報發現、零未結候選。選路、傳輸及恢復十五份關鍵檔案另有完整獨立審查。來源、授權、重入、取消、晚到工作、去敏及本機工具邊界依保留的威脅模型核對；這不是瀏覽器實測或「沒有任何漏洞」的保證。

掃描完成後正式 `src-v2/` 與掃描 head 相同；另修正三處評估工具搬移後的字串路徑，沒有改變授權或傳輸邏輯。八個上游雜湊輸入讀取及收集器離線建置通過，沒有執行收集器或啟動服務；最後完整 verify 再次通過。工作台保存封存結果與報告；其 rollout 用量為總計 16,289,220 tokens（含 15,619,328 cached input，輸出 59,747），此為工具彙整的六個執行緒用量，不另推算單次掃描淨用量。

## 公開交付

2026-11-01 02:23（Asia/Taipei）已發布正式 [v2.2.0 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.0)，不是 draft 或 prerelease，且為公開 latest。發布提交為 `49345bad6cdb9e49e7cf1420288e926d0ace11be`；遠端 main 與標籤解參照均核對至該提交，後續 main 僅追加本次交付紀錄。

| 核對來源 | 腳本版本 | 大小 | SHA-256 |
| --- | --- | --- | --- |
| 本機封裝、遠端 main 原始檔、v2.2.0 標籤原始檔及公開 latest 實際下載 | 2.2.0 | 507,211 bytes | `abca87caeb995fb924f5869c8fd60accdfe250994b448607e22803a38a610a1f` |

四份腳本逐一下載／讀取後核對一致；Release 唯一附件為 `BiliCDN_TW.user.js`，GitHub 回傳的附件 digest 亦相同。[既有 latest 更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) 保持不變。Release 中的報告保留發布前檢查點，五份封裝原件已登記雜湊保護，不回寫。這些公開交付結果不代表 Tampermonkey 已安裝新版。

## 瀏覽器與既有證據限制

發布時未執行 IAB 來源隔離、Tampermonkey 實際安裝或播放驗收；2026-11-01 使用者另行授權後的校準結果見下節，不能以 Node 契約或工具能力代算產品通過。舊窗口不因新授權的一次有界驗收而恢復。

v2.1.40 的香港影片供片與自然恢復證據不足、N05 取消來源及網站清空根因未確認、提前重試原效用 FAIL 等結論完整保留於 [上一版完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。這次結構與預設變更不解決或抹除那些缺口，後續執行界線只看 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## v2.2.0 安裝驗收 R1（2026-11-01）

使用者表示內建瀏覽器已更新到 v2.2.0，明確要求設立目標並開始驗收。基準 HEAD 為 d84821b7a8652f37e96cbd14e2da6269f4d7b2ab，本機發行腳本雜湊與上列公開交付一致；安裝本體尚未取得，不能把使用者回報當成工具核實。

本輪先凍結 I220-01 身分、I220-02 設定／控制中心、I220-03／04 Auto 1／2 倍各 60 秒及 I220-05 清理，限同時一個自有 IAB 分頁。保守 T0=02:32:45、校準上限 02:40:45、清理保留起點 02:57:45、硬截止 03:02:45（Asia/Taipei）。未保存單調起點，因此不提出精確執行耗時；本輪沒有產品計時窗口。

以下是使用者澄清前、截至 02:39:25 的首次校準檢查點；其後未開始產品案例的續行結果另列於下節，不將工具窗口與產品窗口混合計分。

| 案例 | 層級 | 結果 | 實際證據與限制 |
| --- | --- | --- | --- |
| E220-READ | E | PASS | 無媒體文字頁上的 Runtime.evaluate 回傳 ready=complete、mediaCount=0 |
| E220-MUTE | E | PASS | 無來源合成 video 的真正 muted=true、paused=true；未替換 getter，不能代算新影片文件的靜音 |
| E220-NAV | E | INVALID | 預先注入 API 不支援；設置執行前斷點後的首次影片導覽沒有暫停事件，回報分頁不再屬於當前工作階段；已關閉，未取得新文件媒體或聲音輸出證據 |
| E220-PAUSED-EVAL | E | INVALID | 後續無媒體頁可取得 instrumentation 暫停，但 Debugger.evaluateOnCallFrame 及替代校準的 Debugger.setSkipAllPauses 逾時；這是助手所選方法的限制，不是使用者要求的必要靜音門檻 |
| I220-01 | I | 未執行 | 助手誤設起播前靜音門檻而未進行；未取得 GM_info、完整安裝本體、唯一 Runtime／ControlCenter 或 hooks |
| I220-02 | I | 未執行 | 未讀寫正式設定或操作控制中心，Native 保留與刷新只維持既有 Node 證據 |
| I220-03／I220-04 | I | 未執行 | 固定影片 Auto 1／2 倍窗口均未開始，沒有 video／audio Network 計分資料 |
| I220-05 | I | PASS | 僅對實際建立的校準資源：靜音守護停止、合成媒體／標記移除、Debugger 解除、唯一分頁關閉，最終清單空 |

初次游標為 69，未收到預期事件；新校準頁的同一游標 38→39→40 分別收到 scriptParsed 與晚到 paused，truncated=false、hasMore=false。替代校準最後游標 49；這些是 debugger 能力證據，不是產品 Network 連續性。Page.addScriptToEvaluateOnNewDocument 與 raw Page.navigate 明確回報不支援；後者按工具指示改用 tab.goto，沒有更換瀏覽器或繞過安全拒絕。暫停的解除成功，正常執行時的真正靜音成功。助手當時將「新頁起播前可可靠完成」當作必要條件，這個額外條件已由下列使用者澄清更正。

02:39:25 前完成清理讀回：guardStopped=true、media=[]、Debugger.disable 成功，IAB 分頁清單空。沒有修改正式設定、倍速、播放器 getter、帳戶／瀏覽器設定，沒有故障攔截或受控學習樣本；沒有要求前景、啟動本機服務、另開外部瀏覽器或追加產品窗口。第一次失效導覽缺少媒體讀回，不能宣稱已完成無聲播放驗證。

**本輪核心安裝驗收未完成，沒有確認產品缺陷。** 只完成環境校準中可獨立證明的項目與清理。原始有界摘要保存在本機 `.work/iab-testing/2026-11-01-v2.2.0-d84821b-r1/` 的 BASELINE、CASES、TIMELINE、CLEANUP、CHECKPOINT、RERUN 與 REPORT；不包含簽名網址、憑證或播放器物件。

### 靜音要求更正

2026-11-01 使用者再次指出，只要求靜音，沒有要求起播前已靜音。[2026-10-31 19:05 原紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31依使用者更正靜音方法續行與下載工具超時) 已明確記載「起播後立即靜音」，並成功用真正 HTMLMediaElement.muted 屬性操作及讀回。助手卻沿用較舊的「導覽前先確認」摘要，再自行增加預注入／執行前暫停門檻，錯把所選方法受限推論為安裝驗收必然受阻。

撤回這個額外門檻及據此要求新工具能力／重複批准的結論；正確做法是導覽／起播後立即靜音並讀回，後續維持靜音，最初未確認區間不算計分窗口。工具逾時、清理與未執行結果保留，不因此改判 PASS；本次更正沒有執行新的瀏覽器窗口，也不重開原 [範圍與期限](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md#v220-安裝版驗收範圍)。

### 澄清後在原期限內續行

使用者將目標恢復 active 後，於同一原期限內續行先前未開始的產品案例。只建立一個自有 IAB 分頁；導覽後立即使用真正 muted 屬性及讀回，首次讀值 muted=true、paused=true、readyState=0；其後媒體正常播放時仍 muted=true。自有 MutationObserver／volumechange 僅維持真正靜音，沒有 getter 替換、前景要求、本機服務或音訊下載抑制。這條方法成功，證明先前「必須有起播前注入／暫停能力」的停止理由不成立。

| 案例 | 結果 | 預期／實際與證據範圍 |
| --- | --- | --- |
| I220-01 安裝身分 | PASS | Tampermonkey 5.5.1、腳本 2.2.0；實際載入完整本體 507,211 bytes、SHA-256 與公開附件一致；RuntimeController／ControlCenter／TransportAdapter 各一個，Fetch／XHR hooks=true、state=installed |
| I220-02 設定與 CDN 畫面 | PASS | 既有 Native=false 保留，畫面正確顯示預設啟用說明；可信滑鼠操作 false→true→false，命令完成後模型與 checkbox 一致且未停留 disabled。原設定逐欄還原，僅 updatedAt 因真實寫入改變 |
| I220-03 Auto 1 倍媒體觀察 | PASS（僅媒體） | 計分區間 02:56:19.135–02:57:19.135，前後各 10 秒；60 筆每秒樣本全部 muted=true、rate=1、正常播放且同一媒體，無 paused／ended／seeking／error。Auto 實際 3840×2160，首末採樣進度 59.000165 秒、影格 10497→14034，最大採樣間隔約 1002.3 ms |
| I220-03 完整傳輸窗口 | INVALID | 同一 Network 游標共讀 163 事件、最大讀取間隔 12,307 ms，最後回報 truncated=true；雖觀察到 video 17 筆及 audio 16 筆 206，不能宣稱完整請求／完成時序。分類以當次 playurl 音訊／影片路徑在記憶體比對，原值不輸出或持久化 |
| I220-04 Auto 2 倍 | 未執行 | 剩餘時間不足在 02:57:45 清理起點前完成另一個含前後置的 80 秒窗口；沒有縮短、重開計時或追加輪次 |
| I220-05 清理 | PASS | 02:58:01.248 完成：設定除 updatedAt 外還原，rate=1／paused=true／muted=true，觀察器與窗口已停止、中心已關閉、Debugger／Network 已解除、遠端物件群組已釋放，IAB 自有分頁為 0 |

完整本體核對後只以正常 PlayerMonitor.tick 斷點短暫取得 GM_info 與既有實例，立即解除並 resume；身分暫停時間不計入播放窗口。原入口點擊／返回導覽仍沿用跳過決定，開啟中心使用既有 show，不冒充入口 UI 驗收。單次完整快照及未要求報告時不計算詳細證據仍依正式 Node 契約；本輪未另包裝產品方法計數。

本輪最終 **核心驗收未完成**，原因是 I220-03 的 Network 截斷及 I220-04 時間不足；沒有確認新的產品缺陷，也不把影片穩定進度補算完整傳輸通過。證據為本輪私有目錄的 CONTINUED_EVIDENCE.json、screenshots/native-restored.png 及 screenshots/playback-cleanup.png；先前校準原件與更正記錄保留。

### Auto 2 倍補充與本次驗收結案

使用者其後明確選擇「新增 15 分鐘完成 2 倍案例」，限定未開始的 Auto 2 倍、新文件必要身分核對及清理；已通過功能不重測，1 倍 INVALID 不重跑。補充輪 T0=2026-11-01 03:09:32.195（Asia/Taipei）、主機單調起點 2201008.1549 ms；清理保留起點 03:19:32.195、硬截止 03:24:32.195。實際清理於 03:15:25.983 前完成，單調經過約 353,787.8 ms，未占用截止後時間。

| 項目 | 結果 | 實際證據 |
| --- | --- | --- |
| 新文件身分 | PASS | Tampermonkey 5.5.1／腳本 2.2.0；完整本體 507,211 bytes、SHA-256 與公開附件一致，RuntimeController／ControlCenter／TransportAdapter 各一個，Fetch／XHR hooks installed |
| I220-04 Auto 2 倍媒體觀察 | PASS（僅媒體） | 真正播放器選單切至 2.0x，原生 rate=2、muted=true；Auto 實際 3840×2160。計分區間 03:12:41.533–03:13:41.533，前後各 10 秒，總觀察 80,001.7 ms／81 筆，計分 60 筆全部靜音、2 倍、正常播放且同一媒體，無 paused／ended／seeking／error |
| 2 倍進度 | PASS（僅媒體） | 首末採樣進度 117.995722 秒、影格 11323→18394；最大採樣間隔約 1001.7 ms，最小逐筆媒體進度 1.988972 秒 |
| I220-04 完整傳輸窗口 | INVALID | 全事件批次合計 5,138 筆，其中保留 123 筆去敏媒體 Network 摘要；首批與後續批次 truncated=true，最大讀取空隙 53,687 ms，超過凍結的 15 秒上限。沒有本機容量丟棄，仍不能宣稱完整傳輸通過 |
| 有限傳輸觀察 | 僅保留觀察，不補算完整性 | 保存的事件中 video 20 筆／audio 21 筆均為 206，主機分別為 mirrorali／mirrorcos；首批包含較早緩存事件，不把這些數量當成完整 60 秒窗口的精確總數 |
| 設定、倍速及清理 | PASS | 全部腳本設定（含 updatedAt）與本次開始一致；確認最後寫入仍為 2 倍才用真實選單還原 1 倍。讀回 rate=1／paused=true／muted=true、觀察器及窗口停止；Network／Debugger／物件群組解除，IAB 自有分頁為 0 |

Network 缺口是本次收集執行不符合凍結條件，不能推定產品缺陷：游標先建立後未在啟動觀察前重新排空，首批已截斷；其後模型／工具呼叫間又留下約 54 秒空隙。將讀取改成全事件、只保留去敏 Network 摘要，或解除身分 Debugger，都不能補回已遺失事件。批次陣列保存每次實際時間、游標、count／hasMore／truncated；統計從此陣列重算，避免跨工具呼叫的原始值變數與函式閉包讀值不一致。清理後的證據組裝變數名稱錯誤已修正，沒有重複瀏覽器動作或改寫採樣。

原始去敏證據保存於 `.work/iab-testing/2026-11-01-v2.2.0-5fbffbc-rate2/EVIDENCE.json` 及兩張 screenshots；不保存簽名網址、路徑、查詢、憑證或播放器物件。1 倍原 INVALID、舊故障／背景／跨分頁限制維持，不追加窗口。

**本次授權的有界驗收執行及紀錄已完成，整體核心驗收仍未通過。** 已證明 v2.2.0 安裝身分、設定／控制中心，以及 Auto 1／2 倍的正常靜音媒體播放；兩個完整傳輸窗口均為 INVALID，不能宣稱全項或完整網路驗收通過。沒有確認需修改產品的新缺陷，不升版、不改寫 Release。

## 歷史驗證導覽

[v2.1.40 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01) 保留全部原始觀察與停止決策；其他版本見 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。

<a name="bilicdn_tw-v2140-固定-cdn-備援恢復修復驗證"></a>

[BiliCDN_TW v2.1.40 固定 CDN 備援恢復修復驗證：v2.1.40 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。

<a name="修復與根因"></a>

[修復與根因：v2.1.40 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。

<a name="來源隔離與實際安裝"></a>

[來源隔離與實際安裝：v2.1.40 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。

<a name="公開交付與安裝結案"></a>

[公開交付與安裝結案：v2.1.40 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。

<a name="修後唯一-hk04-定向窗口"></a>

[修後唯一 HK04 定向窗口：v2.1.40 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)。

<a name="發布與安裝限制"></a>

舊發布／安裝限制依版本保留，請由 [版本索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md#版本) 查原文；現行版公開交付見上文。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

[v2.1.8 完整發行驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-發行驗證--2026-10-04)。

<a name="2026-10-31更新後安裝核對"></a>

[v2.1.39 更新後安裝核對原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31更新後安裝核對)。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

[v2.1.39 六十分鐘驗證原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31六十分鐘驗證計畫執行結果)。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

[v2.1.39 靜音前提檢查點原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31iab-可用但持續靜音前提受阻)。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

[v2.1.39 更正後靜音操作與工具超時原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31依使用者更正靜音方法續行與下載工具超時)。

<a name="2026-10-31補測與單分頁重測"></a>

[v2.1.39 單分頁重測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31補測與單分頁重測)。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

[v2.1.39 一次授權補測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-31一次授權的單分頁缺口補測)。

<a name="2026-10-30up141-安裝版實測"></a>

[v2.1.38 UP141 安裝版實測原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

[隔離 B 分支原型原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)。以上相容錨點只提供歷史導引，不表示本版測試結果。


### v2.2.0 判定範圍更正（2026-11-01）

原始 INVALID、工具事件缺口與助手誤設起播前靜音門檻的操作錯誤完整保留，不改成 PASS。已核實的安裝身分、設定操作及 Auto 1／2 倍媒體進度各自成立；完整 Network 取證失敗只限制請求時序／目的地結論，不能概括為腳本核心功能失敗。診斷不是產品主要目的，v2.2.1 已依使用者要求撤除全部診斷與原線對照；舊窗口不重跑。


## v2.2.1 完整正文保存（2026-11-01）

以下原樣保存換版前完整報告，包含發布與另行授權的 R1 結果；不改判原有缺口。

# BiliCDN_TW v2.2.1 診斷撤除與保留功能驗證

日期：2026-11-01（Asia/Taipei）。基準為 6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb／v2.2.0。

## 變更

完整撤除診斷錄製、事故／請求／提前重試歷程、緩衝趨勢、報告產生／複製／匯出、診斷頁、剪貼簿授權與分頁原線對照。診斷專用評估與 IAB 收集／插樁／判定工具退出正式來源，固定提交可追溯原碼。

控制中心保留總覽、CDN、播放設定三頁；總覽數值、詳細狀態與單次刷新快照保留。正常選路、Native 開關、學習、量測、提前重試、停滯／備援恢復及整體停用保留。設定 schema 2、四鍵、Native 預設 true 及既有布林值不變，不遷移或清除使用者資料。

## 自動驗證

固定 Node 26.8.1 完整測試已通過 1,598 案，failed／cancelled／skipped／todo 均為 0。相較 v2.2.0 的 3,050 案，淨減少 1,452 案，來自撤銷診斷、緩衝評估、IAB 工具、剪貼簿與原線對照專用案例。混合案例直接驗證狀態及副作用；新增三個退役原碼追溯工具契約，另將舊混合案例的音訊禁止、XHR 單次送出／送出前限制重查、需求餘裕門檻恢復為三個獨立功能案例。三頁與移除操作的新契約先於來源修改執行並確認失敗，修改後通過。

型別、91 個正式模組的架構／循環檢查、完整測試及最終 verify 已通過；verify 包含格式、文件、封存、匯入純度、確定性建置、語法、移除標記與封裝校驗。封存核對 439 個搬移項目、56 份閱讀版；三份追加日誌保留原始前綴，v2.2.0 完整報告原文及五份 Release 原件保持。七個不可變舊斷鏈、434 個歷史網址限制、十八個私有引用未核對、外部網址未連網驗證分開記錄；未執行本機搬移或 local 模式。

## 安全審查結果

Codex Security 差異掃描 `4409e3da-7ffc-4ce3-baa0-74dc4a4aa090` 已完成並封存，範圍為 `6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb..5cc72ee9dede4dd91d3a0de1b1228f81758bbe8d`。149 個來源清單項目加 26 個其他變更路徑全部核對，包括基準中的刪除檔；零可回報發現、零未結候選。Native／Catalog 授權、恢復 token、重入與晚到提交、可信 UI、工具 Git／檔案邊界均完成審查。

掃描後只修正文案／metadata 說明、恢復兩個誤改的間接開發依賴版本文字，以及補回上述三個功能測試；正式 TypeScript 與掃描 head 相同，bundle 執行本體逐字一致。最終鎖檔相較基準僅產品版本改為 2.2.1。後續變更已人工核對並通過完整 verify。工作台統計為 21,828,144 tokens（含 20,986,496 cached input，輸出 66,876）；這是工具回傳的整合統計，不換算為計費金額。Daybreak 權限不可用，使用可用的標準靜態差異流程；安全審查不代替安裝實測。

## 發行產物

v2.2.1 腳本為 419,507 bytes，比 v2.2.0 的 507,211 bytes 減少 17.3%。SHA-256：`e89b94bb92eecb818ce038f09c1de2b9fb5db8b2ffa35adb2357141384db149d`。

封裝快照保存當時自動與安全驗證；公開交付讀回及後續安裝驗收由本頁接續記錄，已發布快照不回寫。GitHub Release 只附唯一使用者腳本。

### 公開交付讀回（2026-11-01）

正式 [v2.2.1 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.1) 已發布並設為 latest，非草稿、非預發布。發行提交及標籤解參照均為 `1e4e70cccf13e0dea1346c1fbd89d44dad063ce1`；推送時遠端 main 同步至該提交，後續 main 僅追加交付紀錄。

公開 main 腳本、v2.2.1 標籤腳本與 latest 下載均獨立讀回：版本 2.2.1、419,507 bytes、SHA-256 `e89b94bb92eecb818ce038f09c1de2b9fb5db8b2ffa35adb2357141384db149d`，逐位元組等於本機封裝。Release API 確認附件只有 `BiliCDN_TW.user.js`，大小與 digest 同值。五份儲存庫封裝檔、建置輸入雜湊及 Git blob 均已核對；發布後不回寫封裝快照。

發布階段交付完成；當時未操作 IAB、未更新管理器安裝版，也未恢復已停止的播放或故障窗口。之後另獲授權的 R1 安裝驗收記錄於下文。

## 安裝與歷史判定

上述發布階段未啟動瀏覽器、安裝或播放窗口。使用者更新後另行授權的 v2.2.1 R1 安裝驗收見下節。一般播放與設定驗收依直接產品行為判定，不要求診斷工具或完整 Network 成功；特定問題缺少時序只限制該問題結論。

v2.2.0 全文與追加更正見 [歷史完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01)。原 INVALID 與操作錯誤不改 PASS，已通過的播放及設定不被工具失敗概括否定。既有未解問題、效用 FAIL 及停止決策由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

## v2.2.1 R1 安裝驗收（2026-11-01）

使用者已更新內建瀏覽器腳本，並明確要求設定目標開始驗收。本輪基本安裝／操作與播放範圍 **PASS**，七項核心案例及清理全部通過；這不代表所有條件式恢復或效用已實測。

範圍先凍結為單一 IAB＋Tampermonkey 分頁、既有基準 BV1tFZZBQE57／p1、Auto 1／2 倍各一次完整 60 秒、三頁介面及必要設定操作。保守 T0=04:19:28（Asia/Taipei），總上限 30 分鐘、04:44:28 起只清理、04:49:28 硬截止；04:28:06 已完成清理。首次工具清單未同時取得主機單調值，後續 BASELINE 另存單調檢查點，不冒稱精確 T0。沒有要求前景、啟動本機網站服務、改畫質或增加故障窗口。

| 案例 | 預期與實際證據 | 結果 |
| --- | --- | --- |
| I01 安裝身分 | 實際 Tampermonkey 5.5.1／腳本 2.2.1；Runtime、ControlCenter 各一個實例；hookState=installed。完整 IIFE 執行本體 417,570 bytes／SHA-256 a78a15a782ec46a73fa36787431b14a349ccb54b1baf870ff022860508acafa4，大小及雜湊均與已發布腳本本體一致；管理器包裝與 metadata 另分，不誤稱整份包裝等於附件 | PASS |
| I02 三頁與總覽 | 實際開啟總覽、CDN、播放設定；沒有診斷、報告、原線對照入口。總覽可播放緩衝、安全吞吐、需求餘裕、影音回應及最近狀態存在；詳細狀態可展開，列出攔截、量測、恢復／備援、提前重試與路線資料 | PASS |
| I03 Native 保存 | 原值 false；可信 UI 切為 true，當前模型、勾選狀態及 GM 儲存皆 true；再以 UI 還原 false，三者一致。既有明確 false 維持，不以新版預設覆蓋使用者設定 | PASS |
| I04 播放設定保存 | 原提前重試 false；可信 UI 切為 true，勾選、模型及 GM 儲存皆 true，再還原 false。三頁均可正常切換；未執行清除學習或還原預設 | PASS |
| I05 Auto 1 倍 | 04:25:00.253–04:26:00.255，共 62 筆、60.0022 秒；媒體前進 60.001291 秒，增加 3,597 影格，音訊已解碼位元組增加 779,574；3840×2160，緩衝最低 28.07 秒 | PASS |
| I06 Auto 2 倍 | 04:26:25.286–04:27:25.289，共 62 筆、60.0035 秒；媒體前進 120.009266 秒，增加 7,193 影格，音訊已解碼位元組增加 1,319,336；3840×2160，緩衝最低 25.93 秒 | PASS |
| I07 還原與清理 | 設定記憶體與 GM 保存值逐欄等於原設定，僅正常保存時間戳更新；1 倍、paused=true、muted=true。讀取計時器自行截止並移除，Debugger 斷點／暫停解除、物件群組釋放，自有 IAB 分頁關閉後清單為空；無自有攔截、產品包裝或 Network 訂閱 | PASS |

兩個播放窗口均為同一媒體、無 paused／seeking／ended／error、所有樣本真正 muted=true；最大採樣間隔分別 1,002.9／1,003.3 ms，未觀察到連續兩秒無時間及影格進度。每秒以原生媒體讀值核對；靜音沒有取消音訊下載，音訊解碼量持續增加。1 倍掉幀增量為 0，2 倍為 769，僅記錄本輪外部驗收的媒體採樣結果；腳本沒有掉幀收集或顯示功能。本輪沒有設定掉幀通過門檻，不據此推定 CDN 故障或宣稱零掉幀。

導覽後立即對真正媒體靜音並讀回，當時播放器尚為 paused；後續播放與清理保持靜音。這次沒有增加起播前靜音、預注入或先暫停腳本的必要門檻。Debugger 只在窗口前短暫取得身分，斷點移除後恢復並停用；暫停時間不計入播放窗。

工具限制另記：DOM／AX 快照未呈現封閉 Shadow DOM，使用同一 IAB 的受控 CDP 讀取既有節點，依實際可見控制項座標送出可信滑鼠輸入；沒有以直接命令呼叫代算 UI 通過。一次 28 秒等待受到工具約 20 秒外層截止，頁內有界讀取仍連續完成且自行清理；以原同一份完整資料核對上述最大間隔，沒有重跑或拼接窗口。Debugger 初始事件讀取曾截斷，已取得的完整腳本本體與實例證據各自核對；沒有把此工具事件缺口當一般播放失敗。

自然健康量測、提前重試接管、備援重載／位置倍速還原及實際目的地完整時序本輪未驗證；固定 CDN、禁止規則、整體停用、背景與跨分頁同步也沒有新增安裝版案例，沿用各自既有契約及限制。本輪不宣稱其實測通過，不恢復 P01／P02、BR-01 或舊效用窗口。原提前重試效用 FAIL 與未解問題不變。

原始去敏證據與畫面保存在本機 `.work/iab-testing/2026-11-01-v2.2.1-ff65595-r1/`。PLAYBACK-1X.json SHA-256 為 ca5eecd1da7ad21506279c6a46dc5c56a0409d79f671ff56887e62e16fe0d3ff；PLAYBACK-2X.json 為 38fd64f957e8a8716795954b49a51df8188928084f41429632c5a9053caf1cc7。公開文件只保存有界結果，不輸出簽名網址、憑證、IP 或播放器物件。

<a name="歷史驗證導覽"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#歷史驗證導覽)；現行內容以本頁正文為準。

<a name="公開交付與安裝結案"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#公開交付與安裝結案)；現行內容以本頁正文為準。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#隔離-b-分支原型驗證2026-10-30)；現行內容以本頁正文為準。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#bilicdn_tw-v218-release-verification--2026-10-04)；現行內容以本頁正文為準。

<a name="修復與根因"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#修復與根因)；現行內容以本頁正文為準。

<a name="來源隔離與實際安裝"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#來源隔離與實際安裝)；現行內容以本頁正文為準。

<a name="安全差異"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#安全差異)；現行內容以本頁正文為準。

<a name="發布與安裝限制"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#發布與安裝限制)；現行內容以本頁正文為準。

<a name="修後唯一-hk04-定向窗口"></a>

此舊入口只指向 [v2.1.40 的 HK04 原始窗口](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)，不是本版 R1 或目前待補案例。

<a name="2026-10-30up141-安裝版實測"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-30up141-安裝版實測)；現行內容以本頁正文為準。

<a name="2026-10-31更新後安裝核對"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31更新後安裝核對)；現行內容以本頁正文為準。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31六十分鐘驗證計畫執行結果)；現行內容以本頁正文為準。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31iab-可用但持續靜音前提受阻)；現行內容以本頁正文為準。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31依使用者更正靜音方法續行與下載工具超時)；現行內容以本頁正文為準。

<a name="2026-10-31補測與單分頁重測"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31補測與單分頁重測)；現行內容以本頁正文為準。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#2026-10-31一次授權的單分頁缺口補測)；現行內容以本頁正文為準。

<a name="v220-安裝驗收-r12026-11-01"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#v220-安裝驗收-r12026-11-01)；現行內容以本頁正文為準。

<a name="澄清後在原期限內續行"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#澄清後在原期限內續行)；現行內容以本頁正文為準。

<a name="auto-2-倍補充與本次驗收結案"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#auto-2-倍補充與本次驗收結案)；現行內容以本頁正文為準。

<a name="公開交付"></a>

此舊入口的原文及當時判定見 [固定歷史版本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/docs/TEST_REPORT.md#公開交付)；現行內容以本頁正文為準。


## v2.2.2 完整正文保存（2026-11-01）

以下原樣保存換版前完整報告，包含公開交付與第二階段盤點銜接；原始判定及限制不變。

# BiliCDN_TW v2.2.2 診斷殘留清除與保留功能驗證

日期：2026-11-01（Asia/Taipei）。起點為乾淨 main／`65c2dc0e201c5e986f0254524814419294e35e88`；先保護行為契約，再清除 A01–A03。原 [v2.2.1 清查報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CODE_AUDIT_POST_DIAGNOSTICS_v2.2.1_2026-11-01.md) 保留原文；本版結果承接其階段門檻。

## 清除結果與零殘留範圍

確認診斷專用流程、契約、失去用途的診斷測試支架為零；新增確認殘留及待釐清項目均為零。此結論限定下列 211 份正式來源、宣告、metadata、測試與工具，以及由入口建置的正式 bundle。不是以關鍵字清零代替用途判讀。

| 項目 | 完成內容 | 保留契約與證據 |
| --- | --- | --- |
| A01 | 移除 DomainEvent 中沒有產生者／消費者的 transport、route-observed 成員 | TransportObservation 與 route-planned／route-decision／request-started／route-confirmed／recovery 等功能事件保持；影片備援仍交由 Runtime 觸發恢復，音訊不觸發影片重載 |
| A02 | 移除 RouteSnapshot.planCount 型別與快照計算，正式 bundle 無此計算 | 私有 #plans 及各表示計畫保留；40 組保存 representation／decision，逐組以嚴格身分驗證重用與 decisionRecord 所有權；同步重入驗獨立 decision-2、事件順序及外層返回後重用 decision-1 |
| A03 | 移除 orchestration 的 comparison 狀態／存取器／賦值，以及 observeRetry／_observeRetry 參數與轉傳 | 原案例名稱與選擇器保持；Native 失效順序、影音隔離、Runtime 釋放及 clearLearning 的 evidence→restrictions→meta 次序仍直接斷言 |

正式 TypeScript 差異只有上述三處刪除，沒有改寫授權、傳輸、選路分支或設定。三頁控制中心、總覽全部數值與詳細狀態、單次刷新共用快照保持。Native 預設 true、既有布林值、schema 2、四個儲存鍵不變，沒有資料遷移。

### 必要保留與非殘留判定

| 類別 | 產生／寫入與消費 | 判定 |
| --- | --- | --- |
| N01 選路學習與現行計畫 | TransportObservation／主動量測寫入 EvidenceStore；rankRoutes、選路確認與 circuit 讀取；#plans 由 RouteCoordinator 提交並用於各表示重用 | 必要功能，不是診斷歷程 |
| N02 媒體進度與恢復 | player-media／player-controls 讀取 totalVideoFrames 與真正時間；Monitor／Recovery 比較進度、期限、還原階段及 token | 必要控制狀態；掉幀 mock 的 0 僅補全原生型別，沒有掉幀收集器 |
| N03 當前總覽 | TransportContext 維護當前計數、最後一筆摘要；ControlReadModelPort 單次 snapshot 供三頁刷新；詳細文字按需建立 | 使用者要求保留的畫面資料，沒有報告／匯出／剪貼簿管線 |
| N04 提前重試協作 | XhrEarlyRetry 的有界在途速率與 timedout／claimed 交接，供 EarlyRetryController 判定目前許可狀態 | 真正重試所需的短期控制資料；不是事故錄製或診斷歷程 |
| N05 功能事件 | Routes 發布 recovery；Runtime 核對 video／當前資格後 armRouteFailure；ControlReadModelPort 訂閱更新畫面 | 保留影片恢復交接；只供畫面刷新的投影留待發布後分析，未提前重構 |
| N06 合法 Native／原網址 | SignedRouteVault 授權當前內容的精確 URL；正常 original／root-original／inspectOriginal 用於合法傳輸與禁止判定 | 正常來源政策，不是已撤除的分頁原線對照 |
| N07 離線工具與否定契約 | Node reporter／testScope 管理測試輸出；上游比較固定載入歷史版本至 Node VM；verify 及 UI 測試檢查撤除標記不存在 | 通用測試與歷史相容用途；不進產品、不啟動網站服務，不因名稱誤刪 |

舊 DIAG 案例前綴、diagnostic 表示鍵與不必要的情境鏈，經追查實際執行的是保留的選路／總覽契約；它們不建立診斷流程。命名及前置狀態負擔交由第二階段分析，不把一般待整理程式碼誤列為確認診斷殘留。第二階段已在公開發布核對完成後展開並交付整合報告，本版未實作 O01–O04；發布後結果見下方公開交付段落。

## 自動驗證

Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2，沿用鎖定版本。先完整閱讀 npm 命令及工具，確認沒有本機網站服務；verify 的封裝驗證只用暫存目錄並清理。

多群組案例在移除產品欄位前先執行，所有 40 組決策斷言通過，最後「快照不再含 planCount」斷言如預期失敗；刪除欄位後同案通過。routing convergence 八案與 orchestration 38 案通過。原 1,598 案完整執行通過，failed／cancelled／skipped／todo 均為 0；沒有新增或刪除保留功能案例。

首次完整測試因沙箱禁止工具測試在暫存 Git 配置寫入而失敗；相同命令在允許暫存 Git 寫入後通過 1,598 案。這是工具權限限制，原失敗保留於本機工作紀錄，沒有改產品或降低斷言。

最終 verify 已通過；包含固定工具配置、格式、文件、封存、型別、架構、完整測試、匯入純度、兩次確定性建置、語法、移除標記及暫存封裝校驗。

| 契約面向 | 現有直接驗證 |
| --- | --- |
| 三頁與畫面資料 | control-center：三頁／撤除入口、總覽與詳細狀態、CDN 建構／刷新各一次 snapshot、失效視圖不更新 |
| Native／Catalog／固定／禁止／停用 | state、native-routing、native-transport、progressive-routing／transport：保存值、預設、禁止聯集、送出前政策重查及停用原請求 |
| 恢復與影音隔離 | orchestration／application、CC40／R04：影片備援觸發恢復、音訊獨立；恢復額度、位置、倍速及一次補正 |
| 過期授權／重入／取消／晚到 | routing convergence、BR-02～05、SR1／SR2、量測儲存／生命週期回歸：當前身分與事件順序、取消原因及失效後拒絕提交 |
| 資源釋放 | testScope、FakeClock、匯入純度與 UI 訂閱清理；沒有新增專用收集器 |

### 安全差異

已核對相對起點的完整產品差異：兩個未使用事件型別刪除、一個快照欄位型別刪除與該欄位投影刪除。正式 bundle 相對 v2.2.1 只改版本標頭並刪除一行 planCount 計算，其他位元組一致。沒有修改授權或傳輸分支，依風險規則本次不觸發新的 Codex Security 掃描；原 v2.2.1 安全產物及原判定保留，不冒稱本版新掃描。

## 發行產物

v2.2.2 腳本 **419,470 bytes**；SHA-256：`ffece767ff55ddcd08db7fb286189d49cf6bd4d4e141dd283648b6d29548bd08`。相對 v2.2.1 減少 37 bytes，僅為移除投影的產物差異，不宣稱實測效能收益。建置資訊清單仍有 80 個輸入：74 個來源 TS 與六個建置／配置檔；其餘 19 份來源亦已全文閱讀，metadata 由建置前置。

前版五份 Release 原件已按原位元組移至 archive/retired/releases/Release/v2.2.1/；原始大小與 SHA-256 全部保持。換版前完整 TEST_REPORT 原樣追加至 [歷史正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)，包含後續 R1 安裝結果；三份既有日誌原文只追加。先保存搬移清單快照，再更新本版適用範圍。

### 公開交付與安裝結案

本節為封裝前檢查點；公開 main／標籤／唯一附件及 latest 下載核對由發布後接續記錄，已發布的五份封裝快照不回寫。

2026-11-01 發布後追加：正式 [v2.2.2 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.2) 已發布，非 draft／prerelease，並為 latest。發布時遠端 main 與標籤所指提交均為 `f4cc2e45689b5b9c4b0e99d82f65be38d7600132`；標籤物件為 `49f4da56426a6c86e6f3b1c21f529524ae7518cc`。GitHub Release ID `430365704`，唯一附件 `BiliCDN_TW.user.js`（asset ID `697337978`）。

獨立下載公開 main 原件、v2.2.2 標籤原件、版本附件及 [latest 腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)，四者都與本機正式腳本逐位元組相同：版本 **2.2.2**、**419,470 bytes**、SHA-256 **ffece767ff55ddcd08db7fb286189d49cf6bd4d4e141dd283648b6d29548bd08**。GitHub 附件 digest 亦一致。

完成上述公開核對後才以該提交開始第二階段，[整合盤點報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md) 只分析、不實作。後續 main 的文件提交與發行提交分開；v2.2.2 標籤及五份 Release 原件不變。本段為現行報告追加，不回寫封裝快照，也不改原 v2.2.1 清查結論。

### 來源隔離與實際安裝

本次依指示沒有啟動瀏覽器、更新安裝版、播放或故障窗口，v2.2.2 安裝驗收 **未執行**。離線通過不代表實機通過；不恢復停止輪次。v2.2.1 R1 已通過的範圍保存在 [當版全文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；既有未解問題、效用 FAIL／INVALID 與永久禁令保持。

## 全文閱讀覆蓋清單

實際清單：來源／宣告／metadata 93 檔、測試／回歸／支援 90 檔、工具 28 檔，共 211 檔、58,535 行。按連續範圍逐段閱讀全部 379 頁，無截斷頁或缺頁；完成後再次核對實體 SHA-256。下表記原始位元組雜湊，範圍為一基行號；關鍵字與引用搜尋只作輔助。

| 檔案 | 完整連續閱讀範圍 | SHA-256 | 用途與結論 |
| --- | --- | --- | --- |
| `src-v2/adapters/fetch-hook.ts` | 1–194；195–276 | `b8d52918c182b2738bc957bec4fa004790d5eba4772f5c060801e811d167cacb` | Fetch 正規化、單一讀取器與取消 |
| `src-v2/adapters/navigation.ts` | 1–33 | `c8fa3a0d201ff649199c93469284b57312829d25c52e948df61ac4a7bb562a27` | SPA 導覽與自有包裝清理 |
| `src-v2/adapters/page-playinfo.ts` | 1–116 | `9de1d6998e99847b6bdc3deec64ada08721797538a404126d837620b7873d3a8` | 頁面 playinfo 低信任來源與同步處理 |
| `src-v2/adapters/player-controls.ts` | 1–245；246–473；474–707；708–955；956–1181；1182–1410；1411–1419 | `d6bf36495ace49a57fe481759f0f99d9905ca476b0f0e1953fa29033aeace548` | 可信操作、修訂、還原所有權 |
| `src-v2/adapters/player-media.ts` | 1–151 | `acd45f9fecd1eb51e8e87722296b4eb8c304dbe7715cfd29a5f2de558570a114` | 真實媒體快照與總影格進度 N02 |
| `src-v2/adapters/player-method.ts` | 1–42 | `691f0becb27af0e53e9f52a53ce6a3bdd46e42db18e8a5b66bc5ca7aea87c012` | SDK 方法描述子及包裝所有權 |
| `src-v2/adapters/player-sdk.ts` | 1–14 | `d7fe4b1ce5b0c375525f57d8bd46b67a724b309b490ba3f657b3f8654bd1b6fb` | SDK 與核心讀取／呼叫 |
| `src-v2/adapters/player.ts` | 1–133 | `6c8f67fbcbd9f5ffa832151275c934a7ba15d3f1aaa699e8679d5c8334bf9981` | 播放器適配與恢復執行 |
| `src-v2/adapters/playurl.ts` | 1–203；204–232 | `b41474dcabd3817fcdfa1552247457ec67fcfd30cd274147f9ee848835f3b22d` | playurl 適配與生命週期 |
| `src-v2/adapters/range-probe.ts` | 1–115 | `49f363fbde6fb628fa31c45240dcc383870377ad2dd9f8fa1a4ed4e15d066281` | 有界 Range 主動探測 |
| `src-v2/adapters/scheduler.ts` | 1–15 | `e3ffcfe1ae9c448db862a5e0610ec01ca89a511d3d8e224933fe862e9421f319` | 注入式排程與取消 |
| `src-v2/adapters/transport-context.ts` | 1–239；240–329 | `a91f19b567b60b4856edd5890b238b6026a245302297af11c0218acf010feba3` | 當次請求歸因、總覽計數 N03 |
| `src-v2/adapters/transport-ports.ts` | 1–29 | `8f26c3ff470310266cd78c8df4d545636a53cb67a120163fa23969b47fee704b` | 傳輸窄契約 |
| `src-v2/adapters/transport.ts` | 1–123 | `354a872b80a91ae7c9118a238dbce612be4c2a4efeb8028374c3f4622d3f4b70` | Fetch／XHR 安裝、回復與釋放 |
| `src-v2/adapters/visibility.ts` | 1–114 | `f783b2929cf085b4281dd946fcac4f18c9ba6b21860e850db2ac2dfed7b5abf4` | 可見性適配 |
| `src-v2/adapters/webrtc.ts` | 1–78 | `679615d4f687ef6ef7e2f9067387f97151b5f49bfa804e243d76c6e616614c0b` | WebRTC 設定適配 |
| `src-v2/adapters/xhr-early-retry.ts` | 1–221；222–458；459–483 | `74e9eb897eeb9ef46df9e2e416fd44c925ecc112deb24b671419ec7b36a95171` | 單次 XHR 提前重試交接 N04 |
| `src-v2/adapters/xhr-hook.ts` | 1–198；199–401；402–623；624–667 | `5067077063b462bcf7454ef72ffbf07c8788221e26ee94bdd0d3fbfd062558cc` | XHR 原生差異及重入防護 |
| `src-v2/adapters/xhr-request.ts` | 1–72 | `504106cf4489562ddf0b4f0127c279b0945839b8e766d4ea55858372b612080f` | XHR 請求正規化 |
| `src-v2/adapters/xhr-response.ts` | 1–88 | `c0f26cb247c8bfa1bd1590c48064072eed98173f8b4a25df057b38a65064512a` | XHR 回應轉換與當前摘要 N03 |
| `src-v2/adapters/xhr-values.ts` | 1–92 | `279e619587cd96b3ef93df642de10f14af6ca62826cfb088c397d567ce76096e` | XHR 原生欄位處理 |
| `src-v2/application/control-commands.ts` | 1–35 | `b487446e9f1d975e900e600d993de78cf4c0a216c540e4dc3e4e818ae7514343` | 設定及清除學習命令 |
| `src-v2/application/control-ports.ts` | 1–21 | `7bd5903e96a39f7a79741c6b433e96669237932e74ebad2dc0bd39e86bb7cb54` | 保留命令契約 |
| `src-v2/application/early-retry-contracts.ts` | 1–148 | `af5e8c94a3e539bc6c283df73dbe88ba0828905b0fca8789cd90a1f029aec4e7` | 提前重試功能契約；未接線窄介面 O03 |
| `src-v2/application/early-retry-controller.ts` | 1–224；225–291 | `5ab7d093f5a1de9119b4c5625772c9182ad56668efd1c020729336a192ff46cc` | 提前重試當前狀態與次數 N04 |
| `src-v2/application/lifecycle-controller.ts` | 1–108 | `f29d25c9e82d7f7fc4796cc7e3435369993a193d4e451617999003c948a2c8c1` | 內容生命週期組合 |
| `src-v2/application/lifecycle-ports.ts` | 1–14 | `1b9ff043e83e4fa9057f0751cab4d6a4a5df1ab17d30a58ab8a9d28bf43159c1` | 生命週期窄契約 |
| `src-v2/application/measurement-contracts.ts` | 1–72 | `bc45358d72022fe8030910fb828d7ab05fae9d312f97a37d1187eb1e1ed4c00a` | 量測資格、當前狀態契約 N04 |
| `src-v2/application/measurement-controller.ts` | 1–251；252–484；485–696 | `5db69642aa687a6bf933b78b3edab275ff03592ce046add02dafd1c7ab445ae1` | 起播與健康探測、額度及清理 N04 |
| `src-v2/application/monitor-contracts.ts` | 1–76 | `9b7300efc66da03648088f7baea351b026d90a9e9981f2f1c5d51fbfc3bc427c` | 監控狀態契約 N02 |
| `src-v2/application/player-monitor.ts` | 1–242；243–477；478–537 | `b049d14ce58f33ba14911431765155955be7496b1ed4f045bb61df3bbdd3f863` | 一秒監控、進度、備援及取消 N02 |
| `src-v2/application/playurl-contracts.ts` | 1–63 | `566d1fb5a15be9c496589b86779375732139c78fac65bc8aa20378bef8709d34` | playurl 內容與授權契約 |
| `src-v2/application/playurl-controller.ts` | 1–217；218–286 | `214c8ae00eac8e0332dc04dbd4071eaf9e4e0c038af71adc09677d232c4a600c` | playurl 正規化與內容週期 |
| `src-v2/application/ports.ts` | 1–104 | `f0153e91ea7c6351c5fc23ba8d061bca9ab957ce08bce53cf5470fb0d3ea15d2` | 播放器、排程與探測基礎契約 |
| `src-v2/application/recovery-contracts.ts` | 1–108 | `6913126b7d0eaf0aa40e89ea1572593c706ffd63c840d66a27e0e95f1ce6b16c` | 恢復階段與所有權契約 N02 |
| `src-v2/application/recovery-controller.ts` | 1–280；281–511；512–737；738–956；957–1021 | `cd8e602c9029863e3664f1fa36d867db6275ef4c8c8554cd89c0e370361bb141` | 單次恢復、位置／倍速／播放還原 N02 |
| `src-v2/application/route-contracts.ts` | 1–232 | `4ee36ea40f6439a6e2b4bc22b0251e23102073ae08ec4fcf8d63080f6b9b34e5` | A02 已關閉；保留現行計畫與總覽資料 N01/N03 |
| `src-v2/application/route-coordinator.ts` | 1–247；248–466；467–705；706–926；927–1138；1139–1346；1347–1556；1557–1803；1804–1899 | `099817f2c00d6681822e15f8d57c8e12cd868d133ee3676f090c9e181f96a469` | A02 已關閉；#plans、選路學習與恢復事件保留 N01/N05 |
| `src-v2/application/routing/candidate-planning.ts` | 1–125 | `b535ea5fb63581f1f8dae29c1896e5ae8f549512ff88b5e7dce478aa9e4e53f1` | 候選選路及規劃 |
| `src-v2/application/routing/player-output.ts` | 1–147 | `7e716a5e5b6008bb63339a77a2bd6cd39d3df71c1a2de8cb461f1b4d4b2ef93c` | 合法播放器輸出與備援 |
| `src-v2/application/routing/request-routing.ts` | 1–62 | `1f2dabee294f9c21b8b4fe3e5a45c69668a85178dba0bf6336ce9602688cff4b` | 當次請求選路 |
| `src-v2/application/routing/route-materialization.ts` | 1–57 | `c7312a72c606cee9d4fad52a5d16e4cf2a502a9dccc1dbfa885959360347440b` | 精確授權路線實體化 |
| `src-v2/application/routing/route-restrictions.ts` | 1–82 | `777b55649123c37db41d22f8a527f21c9f67679b15952660bdc1a65ad6f5cf0e` | 禁止規則與資格 |
| `src-v2/application/routing/routing-ports.ts` | 1–46 | `ac3492df5c0490003ea9ebdc9447fc9ff4b11197345fbdfa1745b909163235c7` | 選路政策窄介面 |
| `src-v2/application/routing/transport-result.ts` | 1–102 | `5f44af33147e7ea2b957507d5700d6a5999ecba930e8fa7abb6ebfd49e5cf71f` | 傳輸結果至選路學習 N01 |
| `src-v2/application/runtime-controller.ts` | 1–84 | `3e1848387f30d85d691809772a8cb7bff90bfbd54bcbd2386ee1c79bded92965` | 影片備援事件轉交恢復 N05 |
| `src-v2/application/runtime-ports.ts` | 1–25 | `c137be4467d501c9784db9c82eb6b936ddba142a8f22d1d193a6280acdbdf1f7` | Runtime 窄契約 |
| `src-v2/domain/catalog.ts` | 1–60 | `da8c155d165c642d27ee0d5663978dc47f052627c13fd3fc4eb686ecc1100ad0` | 可信內建 CDN 清單 |
| `src-v2/domain/early-retry.ts` | 1–91 | `04e6ace222b3d6f945cd35c84ad1cc67f21293274bee95571ca697c8e9a1fd37` | 提前重試純資格判定 N04 |
| `src-v2/domain/evidence.ts` | 1–125 | `09536c6b455bfb322e75e6b1dc464ddba3e52e35c22609a10e3435d5dcc7fdfc` | 有界速度學習與熔斷 N01 |
| `src-v2/domain/model.ts` | 1–238 | `daaf9d880d85d51e1c74afef6f606386e1aba6044b4be5a360963845ca753c51` | A01 已關閉；保留 TransportObservation 與功能事件 N01/N05 |
| `src-v2/domain/playback-progress.ts` | 1–29 | `ce5c9ae64922b62655e20b97f798da38d5ee1c2b68f3a85f83a304ff2b02af82` | 時間／總影格進度比較 N02 |
| `src-v2/domain/player-output-plan.ts` | 1–97 | `87b54160afadd86b14fa61c644b1d66c09e318752321fcf12f4280aad6ba8dab` | 播放器輸出純規劃 |
| `src-v2/domain/playurl-content.ts` | 1–80 | `f7ea073fcadf47c69f1e3041d64211462dd9098f98642228d7d53263d914887d` | 內容目錄與指紋生命週期 |
| `src-v2/domain/playurl-model.ts` | 1–22 | `d6a8eee3a41291cebc65194a6523d454c22947ef9c0813d228d74c9be22d597b` | 播放資料格式契約 |
| `src-v2/domain/probe-model.ts` | 1–5 | `4549d113c83233f0ea3615ef701f05a94215df08af613f0fdc3e54f3890e8e03` | 探測結果契約 |
| `src-v2/domain/probe-range.ts` | 1–43 | `7cf9b62c33ae30f5bbd6f6db4e50e5badc35b1fa0bfedfe46dfd8bfb425b8121` | 探測範圍純規劃 |
| `src-v2/domain/route-policy.ts` | 1–47 | `73ce25cc3f5bfbb07246487bd0f0ff5b509f18c8176e5f7834ad47358fbc15e5` | 選路政策純判定 |
| `src-v2/domain/routing.ts` | 1–234 | `4afc33e629e7da0c38a635289c661055e7952057d4856e2aa3e6ddd1bf164dc5` | 排名與需求餘裕 N01 |
| `src-v2/domain/transport-model.ts` | 1–47 | `7db42b25b0770a9d9b0665f5b7d686ddaa643f654dcfffbdecad5f512d253538` | 傳輸當前摘要契約 N03 |
| `src-v2/domain/url-policy.ts` | 1–107 | `22de63bea2e0a0255c85711b8aecb05629628d1eac81c55a6e438bdf384b360f` | 媒體 URL 分類及合法原網址 N06 |
| `src-v2/entry.ts` | 1–173 | `be89b5a181dd2223224db79b52f8cbfb3fc49b1ee536369840cf65c2f77cc4c9` | 唯一入口組合；沒有診斷注入 |
| `src-v2/globals.d.ts` | 1–12 | `1b8cb3275e13390b6dc043286fd95afbad90cff72219c35a1fbe840d5b0088c9` | 平台全域宣告；無剪貼簿宣告 |
| `src-v2/metadata.txt` | 1–39 | `ee6ec6d2929cd23cf6660f21ad1e90a1b9304e3594c97ac829ad9b820a0add68` | 腳本 metadata；無剪貼簿授權 |
| `src-v2/platform/runtime-id-port.ts` | 1–3 | `5e36145e91f90bb44b95d9a48727b9df672aadd88f0014c15c1c7533d56e1f32` | 執行個體 ID 窄契約 |
| `src-v2/platform/runtime-ids.ts` | 1–20 | `0f23e774e77bd29f7917a839fa07cd012af5a32fedf82bd8fc887bb63e1a7d6e` | 執行個體 ID 建立 |
| `src-v2/platform/storage-port.ts` | 1–7 | `d87da38f7797216eefd7d91391cb5fecb8265921deb7d1f4e769f3b970f08a62` | 儲存與鎖契約 |
| `src-v2/platform/storage.ts` | 1–47 | `1f4bd90d5d709d0eef64152ad6f3a2c7d1267e08d03c504a7cc0afa6d1859d8d` | GM 儲存、鎖、訂閱與清理 |
| `src-v2/state/evidence-ports.ts` | 1–14 | `14e8688e5437689932303ca27c35fa9285411ca6448c4c16207c6f64e826ea4a` | 選路學習窄契約 N01 |
| `src-v2/state/evidence-store.ts` | 1–193 | `bbc5e57574e9bd479b448c9ab0f2d5599af9ad0c1bbbec2eeaa99b8eab2a8389` | 有界選路學習持久資料 N01 |
| `src-v2/state/measurement-meta-ports.ts` | 1–11 | `6b5b29ef3600940bd7282a7c40766fb5c42ad477757a289dd3c12477fe3c1c64` | 量測 metadata 窄契約 N04 |
| `src-v2/state/measurement-meta-store.ts` | 1–47 | `687634317bbca20d0434ef1b70186bbac58f5aff3300d0d4e00929d265da90f6` | 探測游標／冷卻與鎖 N04 |
| `src-v2/state/restriction-contracts.ts` | 1–27 | `5af87a6620869e2e0558c43dc1bf0534d4bb8bffa4d878d8444b3727e68e6399` | 禁止資料契約 |
| `src-v2/state/restriction-store.ts` | 1–163 | `99d6a2858422df8e94e221950f7f9eb713519a81098fd0eefbf48de7bc7589fc` | 禁止資料與遠端合併 |
| `src-v2/state/session-contracts.ts` | 1–27 | `5a4d84b961cac8a2057b64f59cd19b9bbf66cd9343a7f482229685122fd00be7` | Session 契約 |
| `src-v2/state/session-store.ts` | 1–66 | `85ac2878cfc33b82f4a704642d83d66f893097a0bafd77f32b906e1efde61ef6` | Session 與內容週期 |
| `src-v2/state/settings-contracts.ts` | 1–34 | `91e636c43e289e59546b5091ef2c69f3e5884c84c1919bc3a1acbedc32085a52` | schema 2 設定契約 N06 |
| `src-v2/state/settings-policy.ts` | 1–26 | `2d3bd64447891ddee7991f8c523f7b80daa230480b1c3a60e7b28930c53ce881` | 逐欄設定失效比較 |
| `src-v2/state/settings-store.ts` | 1–192 | `ba60bb9750a6bf606bffd5a9844c866321559d325c2f9ce77455514e7f9e2f8f` | 設定預設、抑制與鎖 N06 |
| `src-v2/state/signed-route-vault.ts` | 1–216；217–448；449–484 | `24d5f7bc9dc46a1758478a251f5ac075465c0f52e40736692d35f59143d63322` | 唯一簽名授權索引 N01/N06 |
| `src-v2/state/vault-contracts.ts` | 1–92 | `4d7b27000906baea4a9b21ce8a68e5f90719d66b317720e3eeacd8dab07bb66a` | Vault 不透明授權契約 |
| `src-v2/ui/cdn-view.ts` | 1–93 | `4c9f3a2f0d4e43a8b2ea8491d2c9a50b3d891c9bb9f9121debc9e6f93f51c825` | CDN 當次共用模型 N03 |
| `src-v2/ui/control-center.ts` | 1–231；232–236 | `c78731d7dc1df0f7e70db7264fe10230fb9e78ab27e87847777a2109a2969093` | 三頁與單次刷新 N03 |
| `src-v2/ui/control-contracts.ts` | 1–96 | `2b7968ef5e728830cf3601c8bb154c30079ff1ff7c3025f7f46761778f56772a` | UI 契約候選 O02；非報告管線 |
| `src-v2/ui/control-read-model.ts` | 1–32 | `1d10441be0394bdf20424f3b1b0610a6886c9e9f48ee7d3d7e4a79516674e7a0` | 唯讀模型／功能通知 N03/N05；候選 O02 |
| `src-v2/ui/elements.ts` | 1–32 | `b56e1315765050b1fee98563ccd1a01e195dc7eee109e15b828a7d0651a67e7f` | UI 元件 |
| `src-v2/ui/labels.ts` | 1–132 | `aba4bee094132ccbeb10472d855c593a228f7305f0352dc1f8164b3e4286e617` | 當前狀態標籤 |
| `src-v2/ui/overview-view.ts` | 1–172 | `08ba2f29dfb89f3f8a055619ecba0228119d4432479098aafa2e6e2521c21f10` | 總覽數值及按需詳細狀態 N03 |
| `src-v2/ui/player-panel.ts` | 1–73 | `011ae453e4d6dce5972eb07af28a46971e411d3bed7f7ed4d37d7909fe6006a9` | 播放器面板入口 |
| `src-v2/ui/setting-controls.ts` | 1–43 | `182c5a6a38c15ff92655cbc176afa37f3f61fba1e018e5789d193a6de212afcd` | 共用開關與可信命令 |
| `src-v2/ui/settings-view.ts` | 1–91 | `aff368ae2a54bc14017e1aea695b26971577de3c2608db0085b922f4d112fda5` | 六項設定畫面 |
| `src-v2/ui/status-summary.ts` | 1–123；124–150 | `f00ac55b7395bfcf4dd2788a0ef49bb9ea3ad142bba75f8b34702e7e8e798dd9` | 按需詳細狀態文字 N03 |
| `src-v2/ui/styles.ts` | 1–33 | `5e15f6ad9faa3f4b86f02fc73d45eed61fcc7ae3472de9cdca427cf63965112c` | 三頁控制中心樣式 |
| `tests-v2/domain-boundaries.ts` | 1–233 | `4f55e04ded32cc7efec4c04d0ef4d3c06a743ac77d5f7b6c88d1e67af686e9d7` | 純領域邊界；數字 fixture／無效敘述觀察 O04 |
| `tests-v2/domain-progress-convergence.ts` | 1–70 | `f9342a97763d1507e360ffa46ba46139fb0fa3d521156148227f502ae84ff209` | 時間與影格嚴格邊界 N02 |
| `tests-v2/imports.ts` | 1–12 | `f03ab24f3498d7b5421f3ec2402d367cf70957fc9f60c1b0af92145d2afa911a` | 全部非入口模組匯入純度 |
| `tests-v2/regressions/archive.ts` | 1–197；198–401；402–610 | `df9650dd907ce8137b1eabe012d8a3520b71497e57f8893789715d348c4f42fb` | 封存原件與追加保護 |
| `tests-v2/regressions/cc39-integration.ts` | 1–127 | `c3858c471f06708a11a95aa0efeb4bf1ba7d0b6b244d51f3eb0a84c3eda53e46` | 控制命令、設定失效與接線 |
| `tests-v2/regressions/documentation.ts` | 1–226；227–407；408–601；602–799；800–871 | `1b997018bf7db148bb6693d85779215a71f7f490668d73e88a9b468dca93c120` | 文件分類、退役來源與連結保護 |
| `tests-v2/regressions/functional-races/adapter-controls.ts` | 1–212；213–331 | `0507b45e769ac04a8ef70223be75c8fcc14fe9279d6fdfa988a01c58eaa82379` | 導覽、可見性及包裝清理 |
| `tests-v2/regressions/functional-races/br01-followthrough.ts` | 1–240；241–517；518–781；782–924 | `fceae29dea8a33729112efcbc163040d5d5562cf1608f52839b3342b018186c9` | 重載後可信操作與續行；固定掉幀欄位 N07 |
| `tests-v2/regressions/functional-races/br01-play-intent.ts` | 1–298；299–400 | `1c8441db410812493d06562b1f0b29ea425e913123461bcf4c261e37ea4c9be9` | 可信播放意圖與取消 |
| `tests-v2/regressions/functional-races/br01-player.ts` | 1–167 | `f2bf4a7e0a3b3b2b5bb020c81d3b4c175b60dc7db5b9fd5f5237838e5c7037d9` | 播放器 SDK／原生落點與重入 |
| `tests-v2/regressions/functional-races/br01-reload-controls.ts` | 1–260；261–516；517–690 | `876e730d18fdc32a2afb60fbf15c8a90b6d94b65813197e21ab6a189b5459ed9` | 重載控制方法所有權與清理 |
| `tests-v2/regressions/functional-races/br01.ts` | 1–274；275–475 | `6da57b64c24f457a71186a7ee79f03abcf5316dcb69ff5a73d593091f3acee57` | 恢復觸發、額度及期限 |
| `tests-v2/regressions/functional-races/br06.ts` | 1–260；261–540；541–802；803–1052；1053–1311；1312–1539 | `e74ba593411491b9ff6288036af46926911adb1782bf7667e5f29e32d4b5823d` | 新尋位意圖撤銷舊恢復 |
| `tests-v2/regressions/functional-races/br08-player.ts` | 1–259；260–471 | `ca342d77a49770655d7b8dfe22738aa0e888346106c401f80d1e7037541bec48` | 拖曳與播放器控制適配 |
| `tests-v2/regressions/functional-races/br08.ts` | 1–263；264–536；537–767 | `24a94b0b9c93b28540d42fbc2b3e6dbf83f9dde0b1e306b6e33e473b9e404c18` | 拖曳期間不得恢復 |
| `tests-v2/regressions/functional-races/br09.ts` | 1–279；280–507；508–653 | `c97a25a0a0d5d0f8d953f26fd19c7d520dc91e9aaaa9f0260c99518f267edf49` | 歸零目標撤銷舊位置 |
| `tests-v2/regressions/functional-races/content-domain.ts` | 1–117 | `31e3b8395f6221b41360292749edb185e4cfc680ca92caf14b7436ea15157271` | 內容目錄歷史上限與汰換 N01 |
| `tests-v2/regressions/functional-races/content.ts` | 1–204；205–381 | `ad46827191cf1253cbd0d3e55f6512f12d63932cd4ff3cea80fc99622708ad24` | 內容週期、低信任資料與晚到工作 |
| `tests-v2/regressions/functional-races/cr-measurement-errors.ts` | 1–53 | `fca970add230f345899b5ab81b7090f6b5d6cf59917f676d661b9e1af97aec3a` | 量測保存失敗及未處理拒絕 |
| `tests-v2/regressions/functional-races/cr-measurement-lifecycle.ts` | 1–158 | `e3554170207cefd395eade990e0c30b62eac336cf8361324c8dee76a706b3c53` | 量測重入與生命週期 |
| `tests-v2/regressions/functional-races/cr-routing.ts` | 1–196；197–226 | `7d273b68587a827aa33845619c0d10a28d0e66911c7df228fdb583a26456d98c` | 選路授權及重入競態 |
| `tests-v2/regressions/functional-races/cr-startup.ts` | 1–157 | `a9cd2377844daa153d9ca41cbea3b1485024ce28218cbdbd95c7dccbfe636778` | 起播工作與清理 |
| `tests-v2/regressions/functional-races/cr-xhr-fixture.ts` | 1–183 | `0d483d67dcb751bae93ffe223e468e95ac209ddfe8e47867f3902d1a8c7de23f` | XHR 合約情境資源 |
| `tests-v2/regressions/functional-races/cr-xhr-headers.ts` | 1–96 | `617f08c5e73e1fdbaebb4e49987578524461837b36da556e006adb646c7b1332` | XHR 標頭及原生行為 |
| `tests-v2/regressions/functional-races/cr-xhr-send-conversion.ts` | 1–86 | `fdcbdf4294ba77b18099a2294ea0a482f853b5fff0bf9f66a740ffafe6c3d940` | XHR send 轉型重入 |
| `tests-v2/regressions/functional-races/measurement-metadata.ts` | 1–226；227–489 | `41b31aae59fc476d5c454f98409eb4265014e04780f7778f095af47f00aa5a90` | 量測 metadata 與遠端協調 |
| `tests-v2/regressions/functional-races/player-convergence.ts` | 1–242；243–425 | `a9984661f87df4e8e5314e5e3f3106b4795bd2de43c8b042f2a46dc125fa37d9` | 播放器收斂與所有權 |
| `tests-v2/regressions/functional-races/recovery.ts` | 1–243；244–469；470–682 | `07b8df6fe46ab5277c9740a4b2609377e695198f42c17c5d2f86017b5fda1acc` | 恢復取消、額度及舊工作隔離 |
| `tests-v2/regressions/functional-races/rescue-goals.ts` | 1–216；217–229 | `73c3b4d4fd8dec0172421cf8819b0dc14da3f2e271166309bda4aabca763466e` | 位置還原目標 |
| `tests-v2/regressions/functional-races/rescue-position.ts` | 1–159 | `c5e96862c0b3f9326d1850200f8e3f633aa576c53cb355e44070cc6815857e93` | 可信位置與實際副作用；Node trace N07 |
| `tests-v2/regressions/functional-races/rescue-recovery.ts` | 1–254；255–291 | `a8a195047dbc5e05e0b4e427372794e75bab338bc7d23f2076615c5ed4831a2d` | 恢復階段與取消 |
| `tests-v2/regressions/functional-races/rescue-runtime.ts` | 1–262；263–302 | `15b65b0c1184ad5bb62dffcff99fc25d7c21214c1062a31aae5f4924de53d696` | 影音備援隔離與功能事件 N05 |
| `tests-v2/regressions/functional-races/rescue-sustained.ts` | 1–76 | `3f2fef002391bf669175baa4b86bc71d6432ad9e605f73e71a5be34d1aa205c6` | 逐秒恢復後進度；測試樣本 N07 |
| `tests-v2/regressions/functional-races/rescue-timing.ts` | 1–260；261–303 | `3d16e6652410663759d7959c1a7aeb77263d22ca17d638baf1ee3bb890d54c45` | 恢復原有時序及期限 |
| `tests-v2/regressions/functional-races/restore-closed-loop.ts` | 1–222；223–388 | `c30eece30807066dee5f06e3fa0e9f8c95ffc2af62b198dbe5acd03fbc411913` | 還原閉環與失效 |
| `tests-v2/regressions/functional-races/restore-ownership.ts` | 1–49 | `201b187315dc0d0b99954f5f3086bcfb3fde5981779f5a2fa1b936beedcc57ed` | 使用者操作優先權 |
| `tests-v2/regressions/functional-races/routing-convergence.ts` | 1–233；234–421 | `feb94b160f31c0bd1b79dbce22c82357fa6170389bbf1feba560db28185d90f5` | 獨立內層決策、事件 ID／順序與外層提交重用直接斷言 |
| `tests-v2/regressions/functional-races/routing-fixture.ts` | 1–75 | `740a3b8b1d0bb6e4b02efd4069745ae6cb8b69052302bab197889e24862086f1` | 具名選路基礎情境 |
| `tests-v2/regressions/functional-races/routing-modularization.ts` | 1–144 | `116774c3a445c206f7844f613bdd45a28151b7240c882a65ece130017abeff1a` | 選路模組化契約 |
| `tests-v2/regressions/functional-races/routing.ts` | 1–207；208–280 | `6bc660b049dc57d343393fe43a0c5e62b6ccb2555f9630bd9c38a82d3a33b788` | 選路及儲存競態 |
| `tests-v2/regressions/functional-races/runtime.ts` | 1–246；247–265 | `d06b34ef51772c84843d0ae8d9991a07ff3e7f0612ec72388fe451b6ac418ebd` | Runtime 影音備援、設定與清理 N05 |
| `tests-v2/regressions/functional-races/startup-abort.ts` | 1–119 | `f9c326206880fa815a675324a0586877143010b708b54c2a35f96a4a7136f518` | 起播等待取消及原因 |
| `tests-v2/regressions/functional-races/up141-backups.ts` | 1–175 | `0e7bd7e4d8e26e8943f7f8bde4eef3550eb7cad566c4fa993d62754b978989e5` | 備援家族排序 |
| `tests-v2/regressions/functional-races/up141-probe.ts` | 1–223；224–243 | `9643dc259a5aee75f564e8eb8ba089f05fb699ca2748ab59889803c9451e3aa5` | 健康探測範圍與節流 |
| `tests-v2/regressions/functional-races/up141-start.ts` | 1–182 | `54c75a4c3855d9dfc6e7652de354f1743989dfaab1a2a5677ae1d45d508ee527` | 起播提前放行 |
| `tests-v2/regressions/functional-races/visibility-ownership.ts` | 1–219；220–273 | `2150d6c3bb34782ae9101b51048c8f281a9c7ae2313c542b18252e93f29d4145` | 可見性包裝所有權 |
| `tests-v2/regressions/functional-races/xhr-response-convergence.ts` | 1–223；224–393 | `03922b07e1742e01f46db19b7aa8cc6559a2edb0902d1f30cca9e7bf46dedc7d` | XHR 延後回應與舊身分 |
| `tests-v2/regressions/functional-races/xhr.ts` | 1–223；224–479；480–709；710–919；920–1143；1144–1385；1386–1430 | `e3338bddd5583f9bbf84040e9ac9c14e698a81559347dcfc5792f84cdf7b07bd` | XHR open/send/abort 原生相容 |
| `tests-v2/regressions/player-restore-ownership.ts` | 1–105 | `576b10f80e0f97ad50967aed98ce39596096628f6721db9245edefb73f73e001` | 播放器還原所有權 |
| `tests-v2/regressions/player-restore-readback.ts` | 1–130 | `1cd9b6e4380cb3545fd1b4c21faa2aeb6b1ae42ac411406ef62468f0c7916751` | 還原讀回與一次補正 |
| `tests-v2/regressions/project-config.ts` | 1–195 | `5ab5afcc6e2cbb01bbcbe7aed13c11084443239744a2f1a4772fd50124d69ecd` | 固定工具配置核對 |
| `tests-v2/regressions/recovery-restore-controller.ts` | 1–243 | `b0b4f1e0683eafebc9b450129d0048b1173131d76515c098f113e959ea1c5750` | 恢復還原控制器閉環 |
| `tests-v2/regressions/up141-api.ts` | 1–215；216–264 | `af7e12f656084e290e181293c91b6e28b0b5326920c03cfb31a15632598e0eef` | 播放 API 辨識與原文傳遞 |
| `tests-v2/regressions/up141-retry-policy.ts` | 1–270；271–387 | `06ae28ac723300dd68b49570ccdc42d5896ba01a34fbdc0014c5cc638da1656b` | 提前重試資格、取消、無歷程快照 N04 |
| `tests-v2/regressions/up141-retry-transport.ts` | 1–242；243–494；495–683 | `f470ac2b635a24d6dd5bafbacb1ab343f2245fb1e6cb335a57814c3d9d24b695` | 提前重試派送、授權、清理；受控樣本抑制 O03 |
| `tests-v2/regressions/up141-test-release.ts` | 1–225；226–285 | `76b08dea183963d54e2974f89bae38eca1886a2d6b4c2510502fe75935e471c4` | 保留功能離線效用模型 N07 |
| `tests-v2/regressions/upstream-comparison.ts` | 1–240；241–490 | `a88d59859aed7d879d9df01ee09ae5a492b52fe0ba24d95c2c8b2dd58bbb5e24` | 固定上游模擬器的有效性契約 N07 |
| `tests-v2/regressions/v220-settings-policy.ts` | 1–42 | `82721aa249bc998826856f22dfae004bb0fc79ce1179cd722411905863bc6215` | 逐欄設定比較與失效範圍 |
| `tests-v2/regressions/v220-settings.ts` | 1–62 | `2b7312b1ef33303532f7f1a1036fea83c387310f0a28dfced956ac939e8239b1` | Native 新預設、缺值／非法／保存／鎖／失敗／遠端 N06 |
| `tests-v2/suites/adapter-boundaries.ts` | 1–271；272–435 | `ace0ed41c14dc6c3730e9e966a0bd73bb4948f3191b9f84a2666021ab666ab25` | 適配邊界與清理；前置串接 O04 |
| `tests-v2/suites/adapters.ts` | 1–212；213–461；462–702；703–942；943–1186；1187–1443；1444–1688；1689–1926；1927–2157；2158–2401；2402–2647；2648–2867；2868–2870 | `d57b3a87fafe82bc9b0c3a848a67be4a833acc3c5f896e3fd3f3af3e6f4cd723` | Fetch/XHR、合法 Native、禁止、影音隔離；前置串接 O04 |
| `tests-v2/suites/application.ts` | 1–223；224–478；479–745；746–992；993–1232；1233–1459；1460–1684；1685–1935；1936–2181；2182–2392；2393–2626；2627–2753 | `10bf9ac3e865d84232fe70f76cca2dea345a0abd47d5dff2f5d987414ed5d208` | 40 組逐組驗證計畫重用及紀錄所有權；保留量測／恢復契約 |
| `tests-v2/suites/control-center.ts` | 1–260；261–488；489–700；701–837 | `2b6bf67d0ddfd2ce1be0f7e182f06fda67fa9f329289912ce9da253f775d1708` | 三頁、總覽、單次快照、可信命令與失效 N03；舊名稱 O04 |
| `tests-v2/suites/domain.ts` | 1–268；269–389 | `5edd6cdb22d56f72674eabe4775f523bdf0e082afc0758b03b8bdfdfe4ce80ed` | 需求／排名與有界學習 N01；無效前置 O04 |
| `tests-v2/suites/measurement-state.ts` | 1–151 | `c97f7b3ef406ff27b1f75765abc42f0fda588cbc95cadcb06911f72ed4b604a7` | 量測儲存與舊 lock waiter |
| `tests-v2/suites/native-routing.ts` | 1–201；202–392；393–607；608–838；839–1052；1053–1261；1262–1469；1470–1499 | `3ffe608661967d6c065a8959a5b15c81eab765834dea17a639e59899a4f87aba` | Native／Catalog、禁止與過期授權 N06；前置串接 O04 |
| `tests-v2/suites/native-transport.ts` | 1–221；222–437；438–665；666–881；882–1105；1106–1328；1329–1563；1564–1794；1795–1996；1997–2232；2233–2310 | `1b345090fcc1cd05041429f0310df18371f507721969ab513a7f2b086006924e` | 等待後／送出前授權重查及原生相容 N06；前置串接 O04 |
| `tests-v2/suites/orchestration.ts` | 1–269；270–460 | `6d16315a9749ba098f16a6d16438d52a16694f1125ae57e38dedbd4a4cf993ae` | A03 已關閉；Native 失效、影音隔離、清理及 clearLearning 次序保留 |
| `tests-v2/suites/playurl-summary.ts` | 1–250；251–484；485–635 | `2e485f40c5011c2403c5e430317f4ae5754c53ef12f4b2d92db065cad539fe8f` | 當前播放摘要、安全欄位與 getter 快取 N03；前置串接 O04 |
| `tests-v2/suites/progressive-playurl.ts` | 1–205；206–447；448–675；676–891；892–1017 | `146e69f80ae1213a3d760453670e0cec6f37f53a7ccbaa9a0577966c2c54b1c6` | MP4/FLV/DASH 內容與授權 |
| `tests-v2/suites/progressive-routing.ts` | 1–212；213–462；463–714；715–933；934–1129 | `34a868168fc066e678045f5f9aab808b558cd32fd54a4d662724f49841a49e6e` | progressive 選路、探測、失效；前置串接 O04 |
| `tests-v2/suites/progressive-transport.ts` | 1–234；235–295 | `945eb2b31708fc90f7977823e065a0c9c7a8f8f6e449d0962c0c959f4dc4de4d` | progressive 傳輸、取消與停用；getter 副作用 O04 |
| `tests-v2/suites/state.ts` | 1–236；237–445；446–704；705–892；893–1130；1131–1371；1372–1608；1609–1638 | `b04ae083ec39a0d9e14c8520d210df259b7959d715ef20d96687d66f73f4331f` | Vault／設定／禁止與過期授權；舊命名／前置 O04 |
| `tests-v2/support/catalog-settings.ts` | 1–15 | `f8c4daf03bb628df625e29163e7ae9051c9d78abd84f9458f5a4110d9402e0cf` | 明確 Catalog-only 前置 N06 |
| `tests-v2/support/clock.ts` | 1–79 | `4ae9355a5660a8abd58efe850b48b97251854ae68f193b448d6967dc5a60da86` | 虛擬時鐘及自有任務 |
| `tests-v2/support/controllers.ts` | 1–53 | `ee95e93d2aaafbf74f4a3564083403912defc78f077c6480fd925c3cf6d4ab5e` | 窄功能 stub；各案例覆寫必要方法 |
| `tests-v2/support/deferred.ts` | 1–22 | `45a9bb8eed19e68f17063568bbb899171b12ceb968a9601dde4de23dc9e9e3a5` | 顯式完成／拒絕信號 |
| `tests-v2/support/fixture-context.ts` | 1–9 | `8c2fe97ccaaa0b8a67ebb68d28bd7317a538ec1c5b8559cf1030e92a1359c040` | 情境描述子與可變閉包 |
| `tests-v2/support/measurement-storage-scenario.ts` | 1–107 | `b54d157cc74661cf85dc632a1e6545b8edf08e1326ea166be118e4e9e0325d37` | 獨立子程序觀察實際儲存拒絕 N07 |
| `tests-v2/support/player.ts` | 1–80 | `e65b493adec61b12d6d99ca8a95a6e47f289275ae5f2b777062992556dbc8d02` | 恢復讀回、落點與 SDK 模型 |
| `tests-v2/support/playurl.ts` | 1–11 | `30cb1f4e6520711bde2b33dfce57ee69c3af6217d8039523b294516c2803345d` | 具名播放轉換結果 |
| `tests-v2/support/progress-event.ts` | 1–10 | `7a224fe59b2367ad9b90a84b3c2e3a94548ada32c7da07fb5093cd94fc4635c6` | 合約用 ProgressEvent 形狀 |
| `tests-v2/support/rescue-acceptance.ts` | 1–61 | `ea919a28e2bddded0e41164d080305b1b856d092563310be5eb624622953f965` | 測試專用持續播放與位置判定 N07 |
| `tests-v2/support/rescue-dom.ts` | 1–253 | `53c4882ef72c484505a674cacea81195702cc97c9708fc858a7815509919bcc3` | 可信輸入模型及資源清理；固定掉幀欄位 N07 |
| `tests-v2/support/rescue-player.ts` | 1–71 | `e3412f216170fa0c605c5bee0488a42bf8cf00f58a6771b6aef1a1cebf856a8d` | 恢復副作用情境及 Node trace N07 |
| `tests-v2/support/runtime-fixture.ts` | 1–266 | `dddde8bd72b701836af9ae76f4bffdad8fbb747636b6b9832d5bb27ea05b7771` | Runtime 完整功能接線情境 |
| `tests-v2/support/scope.ts` | 1–52 | `fe41d8fb7f532dc375fe412c3b6cef7dfd811c872287898dfdc02a34b2105bac` | 逆序清理與全域描述子回復 |
| `tests-v2/support/startup-abort.ts` | 1–94 | `63b349335c317903ffcf6c43821fb81bb06a4adf58bfefa39e7ad038fca3c0e8` | 起播取消顯式情境 |
| `tests-v2/support/storage.ts` | 1–42 | `3b51a58218d17282d06c37f185bb52528ea66c24ee44d32c0676b0a2fa1ff6e3` | 儲存與延後鎖模型 |
| `tests-v2/tooling.ts` | 1–217；218–450；451–596 | `3f8b790eaa5272cd496fd6a3ac58cd33a1c65f2f4e1c62d3ec1998ae63bad0ef` | 測試監督、報告、期限與清理契約 N07 |
| `scripts/build.mts` | 1–87 | `c790d7a2e22bcc02831e710828633822c5036cdd8bcc47d92f18a9731d828e9e` | 純本機單一入口建置與輸入雜湊 |
| `scripts/checks/architecture-check.mts` | 1–18 | `78b2aecab394ca1d8b0a5a710e137a70e15c8f3cc3132448ee39c26d89f63d8c` | 分層 AST 圖檢查 |
| `scripts/checks/architecture-rules.mts` | 1–207 | `e23caeb1619de7a4a9f9358bf17ea603403e7ffb223385b7f4e10d331cda0926` | 分層、契約及副作用唯一所有者 |
| `scripts/checks/archive-check.mts` | 1–225；226–418；419–626；627–759 | `25dce02f4817098a853cdd1cdb03100b9a8f56dc0cda0feb5be30a0fd5d266c0` | 原件、搬移、追加日誌與 checksum 檢查 |
| `scripts/checks/docs-check.mts` | 1–236；237–431；432–638；639–714 | `3af97bb3163b804fc94dc4c525e5934f61cfe77346e3803698a0b1c6defb5848` | GFM／分類／導覽／保護；通用檢查報告 N07 |
| `scripts/checks/format.mts` | 1–61 | `7167b8534d3e415415ffbd2451077fb93d5a414acf9978a2fca293ddc2175263` | 固定範圍格式檢查／整理 |
| `scripts/checks/project-config.mts` | 1–89 | `21dca014148aaa79f25f21451caf8ae284ec882596cdff998265db04115062ef` | 固定工具與版本一致性 |
| `scripts/checks/typecheck.mts` | 1–9 | `77cdb95973b549f97896692944a74da0b02cdf890ac2efedeb08421ac7c6f117` | 三份 tsconfig 型別核對 |
| `scripts/evaluation/early-retry-evaluation.mts` | 1–167 | `5e95d92ac5ffc0da15cfef3f014e1cfcb78c00ef9f868ef81a7c26089add5601` | 保留提前重試功能離線效用評估 N07 |
| `scripts/evaluation/upstream-compare.mts` | 1–131 | `b3467d1995c887391cb174579819929fb0710238bc88d7b5a7e5b73090f1bc55` | 保留固定上游離線比較 N07 |
| `scripts/evaluation/upstream-compare/cases.mts` | 1–214；215–377 | `abaad5f8b7d91f8cab867e83476a590a7342db8a2479f46e66765baaf28854d7` | 固定歷史版本行為比較情境 N07 |
| `scripts/evaluation/upstream-compare/inputs.mts` | 1–49 | `97c97f87dae16711ced71824aa84e23671523645ba165a13141a42e8f6b33b02` | 不可變上游來源大小及雜湊 N07 |
| `scripts/evaluation/upstream-compare/model.mts` | 1–227；228–357 | `b2b2bc1b93ebcfd0737ec3ce0dac061b0a7ace7ce033ea9c5170fbd9a94bf78a` | 比較有效性、假時鐘及模型結果 N07 |
| `scripts/evaluation/upstream-compare/page.mts` | 1–259；260–511；512–742；743–843 | `ecac0d50bdb4c6b6f9001c141627cefceab3dfec7f162960be77b912b18cf8d3` | Node VM 模擬平台；歷史 API 形狀與採樣 N07 |
| `scripts/evaluation/upstream-compare/worker.mts` | 1–34 | `9fa48c31b310939a2fe4467dc35003299a46273f3796c800380e170533f35367` | 隔離比較 worker；不匯入正式 bundle |
| `scripts/lib/lib.mts` | 1–62 | `df93eeae4709223989fd9fceb40b46ea852e3185ab4b0d31d822b3ebf8858f2c` | 本機工具共用函式 |
| `scripts/lib/typescript-ast.mts` | 1–25 | `a3de5c096006f8b63f0347a74097dbc3e2302b4d475f5395db53c97e23c2f180` | 固定 TypeScript AST 支援 |
| `scripts/package.mts` | 1–31 | `e4f2c1996276e32b299f1bd99d61497054e4add778adf95e9333afeae89e94ee` | 本機封裝與 checksum；本輪只由 verify 用暫存目錄 |
| `scripts/test.mts` | 1–250；251–345 | `5a6fc20aa2e9bf3b8b192b3052237666c5417a7840d8d8df2c7be675942c555c` | 具名 Node 測試監督與摘要 N07 |
| `scripts/testing/architecture-tests.mts` | 1–202；203–222 | `306f751768034f6ebdd30e733840d625dad9bb4db6f775c393f40fd11641d24f` | 架構規則反例與功能所有權契約 |
| `scripts/testing/import-purity.mts` | 1–84 | `e106d3ab7764513e1d9c17d29a4a962bfc0e5cea1b0d697301de67b430dfda25` | 離線匯入副作用陷阱 |
| `scripts/testing/test-contracts.mts` | 1–72 | `3aff60cb5d8ecf5aba846080aed32c8605ba18da9d5c0db3a40c38126f7f7267` | 測試登記及 only 防護 |
| `scripts/testing/test-process.mts` | 1–68 | `1c5dfde89c9604e9c087d7807d5a8467dd26b02c0939f9a37b99c0cb6f0898eb` | 有界子程序、輸出與退出碼 |
| `scripts/testing/test-registry.mts` | 1–75 | `8a2d64d487cb789f8c43bd9a33e60f530f3881b27c3f4edc35f5609abcc1e765` | 18 個保留套件入口 |
| `scripts/testing/test-reporter.mts` | 1–77 | `036ea72d9becc3b9c2dcf56ae874220491f4460e50995de15dfd6aee088e3cab` | Node 事件至機器摘要；非產品報告 N07 |
| `scripts/verify.mts` | 1–99 | `d5e8267dacb888b163046c9094a3f1db92d956a5ee7274ec70aa1407b490f3d1` | 固定工具離線驗證；撤銷功能負向標記 N07 |
| `scripts/verify.ps1` | 1–7 | `d4ec60593d67f310eeb0d49a1fba198175e119ea879d6109f0dbb09c1d2cdb0d` | PowerShell verify 啟動器 |
| `scripts/verify.sh` | 1–4 | `0f4ad6edf745ed38c903460190875cb8fa8c9bb88068bf94c17ab0dcaacbbf6f` | POSIX verify 啟動器 |

## 歷史驗證導覽

[歷史索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)；[v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)。

<a name="v221-r1-安裝驗收2026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修復與根因"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="發布與安裝限制"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修後唯一-hk04-定向窗口"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-30up141-安裝版實測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31更新後安裝核對"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31補測與單分頁重測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="v220-安裝驗收-r12026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="澄清後在原期限內續行"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="auto-2-倍補充與本次驗收結案"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="公開交付"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。



## v2.2.3 離線驗證銜接（2026-11-01）

前段保存的 v2.2.2 全文及其 211 檔閱讀清單只屬當版證據；v2.2.3 的介面、初始化與十三套件整理結果由現行 [TEST_REPORT](../../../docs/TEST_REPORT.md) 維護，不改寫原清查與整合盤點。原 1,598 案保留，加一案初始化；離線驗證與未執行安裝版驗收分列，舊判定不改寫。


## v2.2.3 公開核對銜接（2026-11-01）

公開 main／標籤／唯一附件與 latest 核對結果已追加於 [現行完整報告](../../../docs/TEST_REPORT.md#公開交付與安裝結案)。本版封裝快照不回寫，舊版全文與判定保持；沒有新安裝或播放窗口。


## v2.2.3 R1 安裝驗收銜接（2026-11-01）

使用者確認更新並另行授權後，基本安裝驗收七個核心案例 PASS，兩個 Auto 1／2 倍窗口及清理均完成；完整身分、觀察、限制與原始證據索引只由 [現行完整報告](../../../docs/TEST_REPORT.md#v223-r1-安裝驗收2026-11-01) 維護。發布時的未實測檢查點及舊版全文不回寫；沒有恢復停止矩陣，沒有改判舊效用 FAIL／INVALID。本次文件提交不移動發行標籤或改寫 Release 原件。


<a name="v223-完整正文保存2026-11-01"></a>

## v2.2.3 完整正文保存（2026-11-01）

下列原樣保存換版前完整正文，含公開核對及 R1 基本安裝驗收；原結果與限制不改判。

# BiliCDN_TW v2.2.3 介面精簡、初始化整合與測試情境重整驗證

日期：2026-11-01（Asia/Taipei）。基線為乾淨 main／`e4eeb294173b5141ff279456f559cb2e45e7979b`，執行順序為基線、測試清理與分組重整、內部介面、首次刷新、最終驗證及交付。原 [v2.2.2 整合盤點](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md) 保留原文；本版只實作已批准的優先整理項目。

## 實作結果與契約

| 範圍 | 實作 | 保留的行為 |
| --- | --- | --- |
| 十三個現役套件 | 直接組裝必要資源與轉移，移除數字情境、跨完整案例的建立鏈與 extendFixture 支援檔；共用本地窄資源工具，閉包欄位使用明確存取器 | 原套件選擇器、案例名稱及參數展開；每案 testScope／defineGlobal 清理 |
| O02／O03-1 | 刪除 ControlCenterSnapshot 的 version／releaseStage、ControlModelSources.now、工廠版本參數與未用 EarlyRetryEvidenceControlPort | 中心 deps.version／deps.now 仍由入口注入；實際重試抑制、成功帳本及資格維持 |
| O01-1 | 刪除 recentPlans／lastSuccess 的型別與快照投影 | 私有 #plans、#lastSuccess、latestVideoHost()、當前計畫與影音資料保持 |
| O01-2 | 總覽／CDN 不再自行做完整首次刷新，由中心建構後統一執行一次 | 三頁文字、勾選、固定主機與限制；通知、可信事件及命令流程保持 |

使用者操作、Native 預設 true 與既有布林值、schema 2、四個儲存鍵不變，沒有資料遷移。通知合併、latestVideoHost 退役與重試抑制重封裝維持延後；已撤除功能不恢復。

### 測試前置狀態與有效斷言

固定基線為 18 套件／1,598 案全部通過。逐套件保存名稱及參數展開；原 1,598 案均完整保留。十三個現役套件包含 domain-boundaries、domain、state、measurement-state、native-routing、progressive-routing、application、adapter-boundaries、native-transport、progressive-transport、adapters、playurl-summary、orchestration。progressive-playurl 原始位元組保持，僅重跑相容性；不恢復撤除的套件。

清除已確認無作用的常值與私有 DefaultOff 誤稱，保留呼叫、getter、await 與清理的必要副作用。情境重整階段使用既有 Node 契約執行器，另在忽略的工作目錄對十二個原繼承套件逐一比對 check 函式實際進入的分支與斷言序列；原基線案例全部保留，分支／斷言序列相同。domain-boundaries 的三個具名案例保留原斷言。這些是離線測試比對，沒有產品插樁或新增收集功能。

前置狀態複查進一步移除無用途的 Runtime reset／dispose、純領域計算重播及無關的 XHR／過期回應前置操作；既有 getter 轉換、等待／釋放配對及有效斷言依實際用途保留。保留的設定、鎖等待與生命週期轉移由各自案例直接建立。未以空值、常值或刪除案例代替有效斷言。

另逐項核對負向案例的實際觸發：倍速案例執行十次真正的 Monitor tick，先確認十次速率觀察再驗零寫入；暫停死核心保留健康基準及停滯 tick。schema 2 缺值案例保留含舊 codec 的實際儲存資料，跨分頁案例先存 Native=false 再派送未來時間戳的遠端 Native=true 更新；低信任來源先失效，頁面提示先經實際 transform。兩個停用傳輸情境明確設定 disabled=true／Native=false 並斷言前提。這些補強避免以新預設或未執行操作形成表面通過；案例名稱與原有效斷言不減少。共用 API 失敗檢查集中於既有 loading／錯誤案例，六種去除敏感原始資料的斷言與後續 getter／重入檢查保持。

介面修改前，40 群組的原決策重用及紀錄所有權先通過，新增「快照不含 recentPlans／lastSuccess」斷言如預期失敗；刪除投影後通過，且快照讀取後逐組再次重用原決策。同步重入仍驗內層獨立決策、事件 ID／順序與外層返回後成為可重用計畫。

新增 `V223 navigation initializes all three pages once from the current model` 一案。Node UI 替身先重現首次開啟、返回與重開總覽均寫入兩次；移除兩處視圖刷新後均為一次，CDN 各限制列也只填入一次。三頁初始化內容、六設定、Native／Catalog 勾選與入口注入版本同案確認。既有建構／刷新單份快照、按需詳細文字、遠端更新、保存失敗、鎖等待及失效視圖晚到完成契約保持。

## 自動驗證

沿用 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2 及鎖定開發工具，沒有新增依賴。已核對正式命令不啟動網站服務；verify 只於暫存位置驗封裝並清理，不覆寫 Release 原件。

最終完整離線測試為 **18 套件／1,599 案通過**：原 1,598 案名稱與參數展開完整，加一案初始化契約；failed／cancelled／skipped／todo 均為 0。下表為完整案例對照，並非安裝實測。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| `architecture` | 41 | 通過 |
| `imports` | 1 | 通過 |
| `domain-boundaries` | 3 | 通過 |
| `domain` | 11 | 通過 |
| `state` | 35 | 通過 |
| `application` | 588 | 通過 |
| `adapters` | 210 | 通過 |
| `native-routing` | 13 | 通過 |
| `native-transport` | 167 | 通過 |
| `orchestration` | 38 | 通過 |
| `adapter-boundaries` | 54 | 通過 |
| `measurement-state` | 94 | 通過 |
| `progressive-playurl` | 29 | 通過 |
| `progressive-routing` | 51 | 通過 |
| `progressive-transport` | 4 | 通過 |
| `playurl-summary` | 22 | 通過 |
| `control-center` | 41 | 通過 |
| `tooling` | 197 | 通過 |

型別、架構（91 個執行期模組、無匯入循環）、格式、文件、封存、完整測試與最終 verify 全部通過。verify 另核對鎖定工具配置、匯入純度、兩次建置一致、語法、撤除標記與暫存封裝校驗；完整執行無 only／skipped／todo／cancelled。

| 契約面向 | 直接證據範圍 |
| --- | --- |
| 畫面與設定 | control-center：三頁、總覽／詳細狀態、單份快照、一次首次刷新；state：缺值／既有值／重設／保存／失敗／遠端與鎖等待 |
| 選路與傳輸 | Native／Catalog／固定／禁止／停用；正常精確 Native、送出前重查、XHR 各型別／重用、Fetch 單一讀取器與取消原因 |
| 恢復與監控 | 影片備援轉交恢復、音訊隔離、額度、位置／倍速還原、停止與資源清理 |
| 競態 | 過期授權、同步重入、鎖等待、取消、晚到工作及失效視圖拒絕提交；多群組與決策所有權保持 |

### 安全差異

已完整核對相對基線的八份產品來源差異與正式 bundle 差異：未用型別／組裝依賴、只讀快照投影及兩處重複首次刷新。沒有修改授權、傳輸、可信事件處理或生命週期控制分支。依本次計畫的風險規則，不觸發新的 Codex Security 掃描；既有安全產物及判定保持，不宣稱本版完成新掃描。

正式 bundle 的差異限於版本、讀模型簽章／欄位、其他計畫與最後成功的投影，以及兩處 refresh(initialModel) 移除；沒有恢復診斷錄製、原線對照或掉幀收集用途。Native Vault、功能事件及恢復所有權不變。

## 發行產物與證據保存

v2.2.3 腳本 **418,897 bytes**；SHA-256：`7fc87054390d7141abcd2b8481054578d16b7ddf77852dbdcdf7f6146fd66914`。相對 v2.2.2 減少 573 bytes。可確認的執行工作減少為不再展開其他表示的完整計畫集合、不再複製 lastSuccess，以及每次開啟總覽／CDN 少做一遍完整刷新；不宣稱未量測的效能改善。測試重整優先明確隔離與必要狀態，沒有以行數減少作為成果。

三份版本設定已同步。換版前完整 TEST_REPORT（含公開交付與第二階段銜接）原樣追加至 [v2.2.2 全文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)。前版五份 Release 原始位元組移至 archive/retired/releases/Release/v2.2.2/，保留校驗值；先保存搬移清單原件，再更新保護範圍。舊清查、整合報告、安全產物與歷史證據不改寫，三份日誌只追加。

### 公開交付與安裝結案

封裝快照保存發布前檢查點；以下為 2026-11-01 發布後追加，五份本機 Release 原件不回寫。

正式 [v2.2.3 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.3) 已發布，非 draft／prerelease，並為 latest。發布時遠端 main 與標籤所指提交均為 `c28b674f4cec54529c537755bd9c50d9827cb974`；標籤物件為 `f51a2780169342d030de377e05ae55da709a8434`。Release ID `430417538`，唯一附件為 `BiliCDN_TW.user.js`（asset ID `697607951`）。

獨立下載公開 main 原件、v2.2.3 標籤原件、版本附件及 [latest 腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)，四者都與本機逐位元組相同：版本 **2.2.3**、**418,897 bytes**、SHA-256 **7fc87054390d7141abcd2b8481054578d16b7ddf77852dbdcdf7f6146fd66914**。GitHub 附件 digest 亦一致。

後續 main 的文件結案提交與發行提交分開；v2.2.3 標籤維持上述發行提交。原件保護再次核對前版五檔、423 份既有原件與三份日誌全部既有前綴；另核對 189 份本次未變更的正式來源／測試／工具原始雜湊不變。這些原件與差異核對不代表重新全文閱讀舊清查的 211 檔，也不代表安裝版驗收。

### 來源隔離與實際安裝

本版發行與公開核對階段未啟動瀏覽器、更新安裝版或恢復停止窗口；封裝快照中的未實測敘述只屬當時檢查點。使用者隨後明確授權驗收已更新的安裝版，結果見下方 R1。來源隔離未另行執行；既有未解問題、效用 FAIL、INVALID 與永久執行禁令保持，工作狀態由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

<a name="v223-r1-安裝驗收2026-11-01"></a>

## v2.2.3 R1 基本安裝驗收（2026-11-01）

使用者確認內建瀏覽器腳本已更新，並明確要求設定目標開始驗收。以 main／`798209d` 凍結本輪，沒有重新下載或安裝腳本。核心 **7／7 PASS**；本輪已結束，沒有續測或新增窗口。

### 範圍與執行身分

T0 採首次工具準備的保守起點 **15:10:08 Asia/Taipei**，硬截止 **15:40:08**，最後五分鐘從 **15:35:08** 起只供清理／報告；實際瀏覽器清理已於 **15:30:59.991 前**完成。工具往返及等待計入總期限，純執行時間未獨立量測；兩個播放窗口另以頁內單調時計記錄。

只使用一個自有 IAB 分頁，指定樣片 `BV1tFZZBQE57`／P1／Auto。初次導覽後立即對真正媒體設靜音並讀回，當時 paused=true／muted=true；後續播放與兩個計分窗口保持靜音。不要求起播前已靜音、不要求前景、不啟動本機網站服務。其他腳本、帳戶及瀏覽器設定保持；沒有故障注入、清除學習或重設預算。

實際管理器為 **Tampermonkey 5.5.1**，腳本版本 **2.2.3**。從已載入使用者腳本取出完整正式本體，核對 **418,897 bytes**、SHA-256 **7fc87054390d7141abcd2b8481054578d16b7ddf77852dbdcdf7f6146fd66914**，與 Release 完全一致。RuntimeController、ControlCenter、TransportAdapter 各一個，Fetch／XHR hooks 均 installed。身分取得使用短暫的正常 Monitor 呼叫斷點，隨即移除並恢復執行；暫停時間不計入播放窗口，沒有手動呼叫產品 tick。

### 核心結果

| ID | 斷言與實際結果 | 判定 |
| --- | --- | --- |
| I223-01 | 完整本體、管理器版本、唯一執行個體及 hooks 核對一致 | PASS |
| I223-02 | 總覽／CDN／播放設定三頁初始化與切換正確；總覽緩衝、吞吐、餘裕及影音狀態有實際資料；詳細文字點擊前不存在、點擊後完整顯示；關閉重開後畫面正確；無撤除功能入口 | PASS |
| I223-03 | Native 以可信 UI 輸入 false→true→false，UI、當次模型與 GM 儲存於命令完成後一致，原有 false 保留 | PASS |
| I223-04 | 六個設定顯示與原值一致；起播提前放行以可信 UI true→false→true，完成保存後再讀新快照；全部設定除 updatedAt 外還原。WebRTC／HTTPDNS 開關保持原值 | PASS |
| I223-P1 | Auto 1 倍完整 60 秒，實際進度約 60.003 秒；同媒體、全程靜音，採樣及媒體事件未見暫停、尋位、等待或錯誤 | PASS |
| I223-P2 | 經網站選單切到 2 倍並讀回；Auto 2 倍完整 60 秒，實際進度約 119.901 秒；同媒體、全程靜音，採樣及媒體事件未見暫停、尋位、等待或錯誤 | PASS |
| I223-07 | 逐欄還原設定、網站倍速還原 1 倍並暫停且保留靜音；採樣／事件監聽、靜音 guard、斷點與遠端物件群組解除，registry 移除，唯一測試分頁關閉，IAB 分頁為零 | PASS |

首次刷新「一次」的精確呼叫數由前述 Node 契約驗證；本輪安裝版確認的是首次內容、切換與重開的實際畫面，沒有向產品加入刷新計數插樁。Native 保存通過不擴張為所有實際目的地均已驗證。

### 播放窗口與證據邊界

| 窗口 | Asia/Taipei 起訖 | 單調時長 | 採樣數 | 媒體進度 | 實際解析度 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 倍 | 15:23:50.472–15:24:50.476 | 60,003.8 ms | 62 | +60.002936 秒 | 3840×2160 |
| 2 倍 | 15:26:23.101–15:27:23.102 | 60,000.5 ms | 62 | +119.900549 秒 | 3840×2160 |

兩窗均保持 Auto，控制中心顯示 2160p／av1；沒有強制畫質。約每秒採樣，最大間隔分別為 1,014.8／1,014.4 ms，沒有觀察到無進度區段、媒體替換、paused／seeking／ended／error 或 waiting／stalled 事件。靜音不停止音訊下載；功能快照仍觀察到影片與音訊各自成功的 HTTP 206 回應。這些回應是腳本觀察，不冒稱完整瀏覽器 Network 取證。

一般播放與設定操作依實際產品行為判定，沒有要求診斷報告或完整 Network 成功。自然主動量測、提前重試效用、備援恢復、Native 各實際目的地、指定香港供片、背景與跨分頁行為均未在本輪另行驗證，不阻塞已凍結的基本核心結果。初始功能狀態曾顯示 recovered、reloadCount=0，不據此判為重載恢復通過；舊效用 FAIL、INVALID、未解根因及停止矩陣不改判。

本機忽略證據位於 `.work/iab-testing/2026-11-01-v2.2.3-798209d-R1/`，包含 BASELINE、CASES、P1／P2、SUMMARY、CLEANUP 及五張截圖；不輸出簽名媒體網址、Cookie、IP 或播放器物件。P1／P2 原始 JSON 的 SHA-256 分別為 `0eefb660ad8d9e75696de47912a9c3666206dbd3d37e8080171688eb9ace7749`、`050ed5ae463bfc6bb88d039fa330d95204a820b7a56fa277257f8359371268cb`。

清理批次曾有一次字串語法錯誤，工具在執行前拒絕該批次；修正後完成還原及清理，沒有重跑已通過窗口。最終 paused=true、muted=true、rate=1，原設定除更新時間外一致；本輪沒有安裝 Fetch／Network 攔截或產品包裝。正常播放產生的學習／限制資料保留，不以舊快照覆蓋。

<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>

這兩個舊入口導向 [v2.2.2 零殘留全文清查與逐檔 SHA-256](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)。本版執行變更差異與契約核對，沒有將舊版 211 檔全文清查冒稱為本版重新全文閱讀。

## 歷史驗證導覽

[歷史索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)；[v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)。

<a name="v221-r1-安裝驗收2026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修復與根因"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="發布與安裝限制"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修後唯一-hk04-定向窗口"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-30up141-安裝版實測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31更新後安裝核對"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31補測與單分頁重測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="v220-安裝驗收-r12026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="澄清後在原期限內續行"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="auto-2-倍補充與本次驗收結案"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="公開交付"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。


## v2.2.4 修復與公開交付銜接（2026-11-01）

同片等價導覽及儀錶板缺值修復、完整離線與安全驗證、公開產物核對集中於 [最新版完整報告](../../../docs/TEST_REPORT.md)。上方 v2.2.3 全文及原 R1 判定保持，該輪未涵蓋的新回歸不倒寫為已測。v2.2.4 封裝保持發布時原件，後續安裝驗收須另行授權與記錄。


## v2.2.4 R1 安裝驗收銜接（2026-11-01）

使用者另行授權後的本版六個核心案例、等價網址即時身分比較、Auto 1／2 倍窗口、缺值與測速證據界線及清理，集中於 [最新版完整 R1](../../../docs/TEST_REPORT.md#v224-r1-安裝驗收2026-11-01)。前次離線發布與未實測檢查點仍按當時事實保存；舊 FAIL／INVALID、停止決策及 v2.2.3 原七項結果不改寫，Release 五份原件保持。


## v2.2.4 完整正文保存（2026-11-01）

以下完整原文保存發布、自動驗證及 R1 安裝驗收的當時判定；後續容量問題的修復見最新版 TEST_REPORT，不回寫本段。

# BiliCDN_TW v2.2.4 儀錶板資料遺失與缺值顯示修復驗證

日期：2026-11-01（Asia/Taipei）。基準為乾淨 main／`1c981da4796c84ea3abacf0433bf350931d66769`。本次依使用者批准方案修正導覽身分及唯讀顯示；原 v2.2.3 全文、公開核對及 R1 基本安裝驗收保存於 [歷史正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)。

## 修復結果與證據邊界

已重現並修正：同片追蹤參數／等價網址導致 generation 改變、表示及影音摘要清空；舊 512 字元截斷漏掉後段分 P 變更。新導覽鍵只在支援的單層影片／OGV 播放路徑忽略 vd_source、spm_id_from 並正規化末尾斜線；一般影片缺省與單一 p=1 等價，其他內容／未知參數及重複值順序保留。未知路徑保留完整原始輸入。真換片、分 P、cid／內容改變、停用與授權失效仍沿用原隔離與取消；五秒／跨頁 250 毫秒頁面資料期限保持。

使用者截圖可確認播放器有緩衝／倍速，但傳輸歸因及速度資料缺失；這次沒有取得該次實際網址變動或 hooks 的完整因果。已修正的重設路徑與截圖式缺值的 Node UI 契約分列，不宣稱已在使用者瀏覽器完整重現並消除所有缺值原因。

總覽及按需詳細狀態共用當次純衍生結果：有效播放器尺寸可以先顯示並標示編碼未確認，與已確認表示高度一致才沿用原畫質／codec；有效速度不因缺需求而隱藏，餘裕須有有效速度／倍率／推導需求。缺值按攔截、歸因與計畫狀態說明，影音各自區分實際回應、等待回應及尚無觀察；明確舊 generation／epoch 資料不顯示。沒有增加輪詢、訂閱、探測、持久鍵或診斷歷程，沒有用顯示備援授權選路。

Native 預設及既有布林值、schema 2、四個儲存鍵、兩筆成功影片傳輸的確認門檻、量測／恢復額度及可信事件所有權不變，無資料遷移。階段提交為導覽 `3c03495`、UI `871df88`。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2；已核對測試及 verify 不啟動網站服務，verify 僅在暫存位置核對封裝，不覆寫 Release。

基線 18 套件／1,599 案全部通過。初次沙箱執行中工具套件 9 案因自有暫存 Git 配置寫入被拒而失敗；以必要權限重跑基線後全數通過，環境限制不列產品失敗。正式案例名稱及參數展開逐項對照，原 1,599 案完整保留；新增 35 案，完整測試為 **18 套件／1,634 案通過**，failed／cancelled／skipped／todo 均為零。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| `architecture` | 41 | 通過 |
| `imports` | 1 | 通過 |
| `domain-boundaries` | 3 | 通過 |
| `domain` | 11 | 通過 |
| `state` | 35 | 通過 |
| `application` | 588 | 通過 |
| `adapters` | 210 | 通過 |
| `native-routing` | 13 | 通過 |
| `native-transport` | 167 | 通過 |
| `orchestration` | 40 | 通過 |
| `adapter-boundaries` | 65 | 通過 |
| `measurement-state` | 94 | 通過 |
| `progressive-playurl` | 29 | 通過 |
| `progressive-routing` | 51 | 通過 |
| `progressive-transport` | 4 | 通過 |
| `playurl-summary` | 22 | 通過 |
| `control-center` | 63 | 通過 |
| `tooling` | 197 | 通過 |

### 新增回歸與既有契約

| 範圍 | 證據 |
| --- | --- |
| 導覽鍵 11 案 | 追蹤增刪／排序、重複值順序、重複 p、真分 P、內容與未知參數、OGV、未知路徑、512 字元後差異、影片及集數路徑 |
| 真實元件整合 2 案 | Navigation／Lifecycle／Session／Vault／Routes／Runtime／TransportContext 組合；頁面資料超過五秒後等價導覽仍保持原決策身分及影音摘要，真分 P 撤銷舊身分、拒絕晚到回填，新影音各自重建且兩筆影片後才確認 |
| UI 22 案 | 截圖式有緩衝／尺寸但無歸因；無效／零／不可用尺寸；畫質相符與不符；速度與需求部分缺值、非有限、零及溢位／下溢；六類提示；待回應目標與影音隔離；舊世代／週期列 |
| 既有契約 | 三頁首次刷新與單份快照、按需詳細文字、設定鎖與失敗／遠端更新、失效視圖晚到命令、Native／Catalog／固定／禁止／停用、影音隔離、恢復額度／位置／倍速、取消及重入全部保持 |

導覽修改前四個適配器案例與一個整合案例如預期失敗；UI 修改前 17 個新增案例中 12 個失敗。修復後相關套件及完整測試均通過。新增導覽整合測試停止週期監控以隔離導覽時間與無關停滯；不將此替身情境宣稱為連續播放或恢復實測。

原四個無效容量案例保留名稱及不產生假需求／非有限餘裕的斷言；依新功能調整過時的「缺需求必須連速度一起隱藏」預期，改驗有限正速度仍顯示、無效需求不形成容量宣告。沒有刪除保留功能案例、常值替代或空實作取代有效斷言。

型別與架構檢查通過，92 個執行期模組無匯入循環。最終 verify 全部通過，包含型別、架構、格式、文件、封存、1,634 案測試、兩次確定性建置、語法、撤除功能禁止標記及暫存封裝校驗。暫存工具測試所需 Git 配置寫入在授權權限下執行，不啟動服務。git diff --check 通過；正式封裝及公開核對依下節記錄。

### 安全差異

Codex Security 差異掃描 `b2d6e70e-e8e6-44aa-9d59-b2446fb51996` 固定範圍 `1c981da4796c84ea3abacf0433bf350931d66769..871df885a373f2f9b94f1d9249d0d472d240fc8b`，包含全部八份來源／測試變更。能力預檢通過，全部八份變更檔及必要支持路徑已靜態審查，獨立架構核對完成；封存的掃描結果為 complete、零可回報發現、八個表面均 no_issue_found，沒有延後審查。後續版本、文件及搬移差異另行核對，正式程式、可執行測試及工具原始碼與掃描 head 保持一致；tests-v2/MIGRATION.md 是後續文件說明。不把靜態安全檢查當成安裝實測。工作台回傳關聯三個對話累計用量 8,500,118 tokens（其中 cached input 8,275,968、output 28,909）；它包含關聯對話上下文，不能當成本次差異掃描的獨立增量用量。

## 發行產物與證據保存

腳本版本 **2.2.4**、**421,364 bytes**；SHA-256：`57300645ad2da226e4141f6ebe0439a3da4e718a534408bc9fc20968f4446d89`。建置與安全掃描 head 的產品來源一致，版本三檔與文件／封存差異另核對，沒有新增依賴。

本機忽略證據位於 `.work/v224/`，包含原始檔雜湊、基線與完整案例結果、紅／綠測試及名稱對照。原 v2.2.3 五份 Release 原件已依原始位元組歸檔，原 main 完整報告（含 7／7 R1）追加至歷史正文；既有安全產物、停止決策與日誌原文保持。先保存搬移清單原件，再更新新版本適用保護範圍。

### 公開交付與安裝結案

五份本機產物已封裝並逐項核對 SHA-256，v2.2.4 發行檔以原始位元組加入 Git，不做換行轉換。此為發布前檢查點；公開核對依實際完成結果追加，封裝後五份原件不回寫。

2026-11-01 發布後追加：正式 [v2.2.4 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.4) 已發布，非 draft／prerelease。發行時遠端 main 與標籤所指提交均為 `7f3c5e0023b29b4a386c3e5011add0d37d2f6e23`，標籤物件 `29befe32ece5a618bf604f62be6a5d62406674d1`。Release ID `430557228`，唯一附件 BiliCDN_TW.user.js，asset ID `698233887`；附件 digest 與本機 SHA-256 一致。

獨立下載公開 main 原件、v2.2.4 標籤原件、版本附件及 [latest 腳本](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)，四者均為 **2.2.4／421,364 bytes／SHA-256 57300645ad2da226e4141f6ebe0439a3da4e718a534408bc9fc20968f4446d89**，與本機逐位元組一致。後續 main 文件結案與發行提交分開，v2.2.4 標籤維持上述提交。

本版五份 Release 原件與上一版五份歸檔原件、三份日誌全部舊正文前綴及完整 v2.2.3 報告保持；後續只做文件結案，不重跑已通過的執行期驗證。發布結案時尚未實測安裝版；使用者後續另行授權的 R1 見下節，原截圖的實際觸發因果仍未確認，舊判定不改寫。

### 來源隔離與實際安裝

修復及發布階段未啟動瀏覽器、更新安裝版或恢復停止窗口，也未另做來源隔離。後續以使用者已更新的安裝版執行以下 R1；沒有重新安裝或切換來源。v2.2.3 的七項基本驗收只屬當版當輪；舊 FAIL、INVALID 與未解根因不改判。

<a name="v224-r1-安裝驗收2026-11-01"></a>

## v2.2.4 R1 安裝驗收（2026-11-01）

使用者確認內建瀏覽器腳本已更新後另行授權。基線 main／`2571dfdf579970324bac0fecdbe792061cb79740`；僅使用 Codex 內建瀏覽器＋Tampermonkey、一個自有分頁及 `BV1tFZZBQE57`／P1／Auto，不強制畫質、不改帳戶設定。凍結六個核心案例；T0 為 20:12:31.886（Asia/Taipei），20:37:31.886 起僅清理及報告，硬截止 20:42:31.886，不追加輪次。瀏覽器操作與清理於 20:23:50.642 前完成，分頁已關閉。

### 核心案例與實際結果

| 案例 | 必要證據與結果 | 判定 |
| --- | --- | --- |
| I224-01：安裝身分 | 實際載入完整本體 421,364 bytes，SHA-256 與本版正式腳本一致；Tampermonkey 5.5.1／腳本 2.2.4；RuntimeController、ControlCenter、TransportAdapter 各一個，Fetch／XHR hooks 均已安裝 | 有效／PASS |
| I224-02：三頁與資料顯示 | 總覽、CDN、播放設定切換正常；總覽為播放正常、2160p／av1，緩衝有效。安全吞吐及需求餘裕缺值時明示「目前路線尚無有效速度樣本」；影音各顯示實際回應主機／206。詳細文字點開才建立，重開後恢復收合；沒有診斷頁、報告或原線對照入口 | 有效／PASS |
| I224-03：同片等價網址 | 透過現有 History 包裝改變追蹤參數，再測缺省 p→單一 p=1、移除末尾斜線及參數排序；即時前後 Session 與實際決策物件身分相同，generation 1／epoch 0、video:group-6、影音摘要均保持 | 有效／PASS |
| I224-P1：Auto 1 倍 | 一個完整 60 秒窗口，實際播放進度增加 59.998229 秒；全程靜音，沒有觀察到媒體錯誤、等待、停滯、暫停或 seek 事件 | 有效／PASS |
| I224-P2：Auto 2 倍 | 透過網站倍速選單切為 2 倍；一個完整 60 秒窗口，實際播放進度增加 120.006166 秒，其餘條件同上 | 有效／PASS |
| I224-06：還原及清理 | 透過網站選單還原 1 倍、暫停並保留真正靜音；還原網址／History state，設定模型與儲存值逐欄等於原值；移除全部自有觀察資源、斷點與物件群組，IAB 自有分頁為零 | 有效／PASS |

六個核心案例 **6／6 PASS**，無核心 FAIL 或 INVALID。各案例只作本表範圍判定，不擴張為所有故障或條件式能力已驗證。

實際腳本本體從已載入的執行來源讀取並核對完整雜湊，沒有下載替換或重新注入產品。原有 Native=false、提前重試=false 等設定完整保留，沒有為湊案例切換。導覽後立即對真正媒體靜音並讀回；兩個計分窗口全部採樣均 muted=true，沒有替換媒體或靜音失敗。起始導覽至第一次讀回的區間不列為「已證明全程靜音」窗口，也沒有追加起播前靜音門檻。不要求前景、不啟動本機網站服務，不取消音訊下載。

### 等價網址與播放窗口證據

追蹤參數變動的即時前後比較保持 decision-166；第二組比較保持 decision-209，當時文件已存在 366,993.7 毫秒，超過頁面資料五秒期限。每組均比對當下實際計畫物件，而非跨自然媒體分段要求決策 ID 永久相同。兩組均保持表示及影音回應，重開畫面仍能正常顯示；本次沒有執行真正換片／分 P 的新安裝版窗口，相關拒絕舊完成及重建能力仍引用上節 Node 契約。

| 窗口 | 本地時間 | 單調時鐘長度 | 採樣／最大間隔 | 尺寸／進度 |
| --- | --- | ---: | --- | --- |
| I224-P1 | 20:19:38.623–20:20:38.624 | 60,001.4 ms | 62 筆／1,007.9 ms | 3840×2160；+59.998229 秒 |
| I224-P2 | 20:21:10.257–20:22:10.262 | 60,004.8 ms | 62 筆／1,003.6 ms | 3840×2160；+120.006166 秒 |

兩窗均為相同媒體、倍率固定、沒有 seeking／paused／ended 或媒體錯誤；error、pause、seeking、stalled、waiting 事件各零。相鄰採樣亦未觀察到停進度區間；這是有界媒體進度與事件證據，不宣稱排除採樣間所有短暫異常，也不含掉幀收集。Recovery reloadCount=0，不把正常進度恢復狀態當成重載效用通過。

### 節點與缺值的判讀邊界

- 量測狀態所保留的最近主機為 `upos-sz-mirroralib.bilivideo.com`，lastAttemptAt=1793535313755；讀取時為 waiting，原因曾為 cross-tab-cooldown、low-buffer，清理時為 awaiting-progress。起播量測為 skipped／preflight-skipped:xhr-explicit-timeout，候選數零；沒有觀察到該次量測的完整送出、回應或成功速度證據，不能宣稱測速成功，也不能以冷卻原因推定另有分頁。
- 播放的實際影音回應起初均為 `upos-sz-mirrorali02.bilivideo.com`／206；最後影片為 `upos-sz-mirrorali.bilivideo.com`／206，音訊仍為 ali02／206。這些是腳本功能摘要中的回應主機，不能冒稱為主動測速目標或完整 Network 取證。
- 有界讀取時沒有該量測主機的 challengeEvidence；只讀了當時可得主機，沒有建立歷程收集器或遍歷宣稱全輪所有測速。未手動探測、重設冷卻、提高頻率或製造失敗。
- 本輪自然狀態已確認表示並有影音歸因，但當前路線缺有效速度，因此驗證了相應提示。截圖式「完全無歸因時顯示播放器尺寸」及「有速度但無需求」未自然出現，安裝版該兩分支未驗證；其自動契約見上節。使用者原截圖實際觸發因果仍未完整重現，不宣稱所有儀錶板缺值原因均已消失。

一般播放與三頁操作依上述產品行為判定，不要求完整 Network、診斷報告或工具事件成功。未測來源切換隔離、故障注入、自然恢復、提前重試效用或歷史已停止矩陣；不由本輪 PASS 改判任何舊 FAIL／INVALID。

### 工具限制、清理與原始證據

準備期間出現一次 REPL 區域變數作用域問題、一次導覽運算式在執行前語法錯誤，以及一次 DOM nodeId 無法供捲動使用；改用當次有效物件、正確運算式及可信捲動操作後完成準備。所有身分斷點均立即移除並恢復執行；不把準備錯誤列為產品失敗或額外播放輪次。一次跨自然分段的舊決策比較不具即時比較前提，未用作判定，正式證據改為每次變動的即時前後同物件比較。

清理時快速 JSON 字串比較因 CDP 重排 catalogOverrides 鍵順序而回傳 false；原始 false 保留，另以完整結構比對確認初始、模型及儲存值逐欄相等，updatedAt 同為 1793517717160，沒有設定變更。最後媒體 paused=true、muted=true、rate=1；自有 MutationObserver、計時器、事件監聽與暫存登記移除，Debugger 停用、斷點清除、物件群組釋放、唯一分頁關閉。全程沒有安裝 Network／Fetch 攔截、替換產品 hook 或修改媒體 getter。

私有有界證據位於 `.work/iab-testing/2026-11-01-v2.2.4-2571dfd-R1/`：BASELINE、IDENTITY、OVERVIEW、DETAILS、NAVIGATION、MEASUREMENT、P1、P2、CLEANUP、SUMMARY、CASES，以及畫面截圖；不提交簽名 URL、Cookie、IP 或播放器物件。P1 原始 JSON SHA-256 為 `49e10d2eb889ccd02393a8c645df6eda50542699a3204951424e466abbfdfb1c`；P2 為 `78b07a23f823e14b387412f11763b8ccfdd99069533a3ea2a3b61b2a9c16a0f0`。本次僅維護驗收文件，不重跑已通過的執行期測試、不修改產品或 Release、不升版或發布。

文件結案檢查通過 256 Markdown／3,153 本機及儲存庫連結；7 個不可變舊斷鏈、434 個歷史原址限制、18 個私有證據未核對及 576 個外部未連線引用另列。封存檢查通過 454 搬移項目、三份追加日誌、111 未變檔、72 checksum／330 列，未執行 local 模式。git diff --check 通過；三份日誌全部原位元組前綴及本版五份 Release 原件重新核對一致，差異僅七份驗收文件及導覽／登記。

<a name="v223-r1-安裝驗收2026-11-01"></a>

此相容入口見 [v2.2.3 完整正文及 R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)，不是本版新增安裝驗收。

<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>

這兩個舊入口導向 [v2.2.2 零殘留全文清查與逐檔 SHA-256](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)。本版執行變更差異與契約核對，沒有將舊版 211 檔全文清查冒稱為本版重新全文閱讀。

## 歷史驗證導覽

[歷史索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)；[v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)。

<a name="v221-r1-安裝驗收2026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修復與根因"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="發布與安裝限制"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修後唯一-hk04-定向窗口"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-30up141-安裝版實測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31更新後安裝核對"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31補測與單分頁重測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="v220-安裝驗收-r12026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="澄清後在原期限內續行"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="auto-2-倍補充與本次驗收結案"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="公開交付"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。


### v2.2.5 容量修復的判讀補充（2026-11-01）

v2.2.4 R1 的六項基本案例及原始缺值觀察保持；該輪沒有驗證「合法樣本成功提交後數字更新」、倍率改變後的需求數值及 24 小時到期。v2.2.5 以離線反例修正這些路徑，不將合成傳輸位元組當成實機測速，也不以新缺陷否定獨立成立的播放與操作結果。


## v2.2.5 R1 安裝驗收導引（2026-11-01）

使用者更新後另行授權的完整 R1 記錄維護於 [最新版 TEST_REPORT](../../../docs/TEST_REPORT.md#v225-r1-安裝驗收2026-11-01)。本次不換版，不移動 v2.2.5 標籤，不改發布快照或已保存的 v2.2.4 原始結果；本節只追加導引。


## v2.2.5 完整正文保存（2026-11-02）

以下為換版前完整正文，包含 R1 原始結果與限制；不回寫當時判定。

# BiliCDN_TW v2.2.5 安全吞吐、需求餘裕與樣本時效修復驗證

日期：2026-11-01（Asia/Taipei）。起點為乾淨 `main／32dbf26b2852cd6a918059c0e2b0068c79b31e4a`、v2.2.4。容量投影與路線回歸提交 `258d9a2`；倍率／UI 與補充契約提交 `d02c75f`。本版採離線驗證後發布，安裝版結果另行記錄。

## 修復結果與證據邊界

四組離線反例為冷啟動排名固定缺值、播放器備援排名空白、舊排名的需求比例不隨倍率改變，以及過期速度仍從排名顯示。修復後安全吞吐由目前有效影片計畫主機的 video 證據即時計算；原排名、決策物件、親和與控制需求政策保留。需求按當前已確認碼率與實際倍率計算，缺少任一資料即保留缺值；有效速度獨立顯示。計算與時效的唯一規則來源見 [架構指南](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/ARCHITECTURE.md#控制中心資料流)。

本次沒有改選路、授權、傳輸提交或生命週期控制分支；新增容量投影只讀既有狀態並在身分變動時捨棄結果。每次完整快照仍只讀一次，使用原一秒監控刷新；詳細文字仍按需建立。沒有增加探測、輪詢、訂閱、持久資料、診斷或歷程收集。Native 預設及既有布林值、schema 2、四個儲存鍵、樣本算法／容量、量測與恢復額度、兩筆成功影片的確認門檻保持，無遷移。

測試中的 1 MiB／200 ms 與 41.94304 Mbps 是合成傳輸資料，不能當成實機測速。v2.2.4 R1 的六項基本驗收原文及結果完整保留；它沒有涵蓋成功學習後數字更新、倍率需求數值與樣本過期，後續判讀補充位於 [歷史全文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)。不回寫原 PASS／FAIL／INVALID，也不宣稱使用者原截圖的完整觸發因果已重現。

## 自動驗證

固定 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。命令已檢查不啟動網站服務；verify 的封裝檢查只用暫存位置。基線 **18 套件／1,634 案全部通過**；按套件與完整展開名稱逐項對照，原案例全部保留。新增路線 20 案、UI 21 案，最終 **18 套件／1,675 案全部通過**，failed／cancelled／skipped／todo 均為零。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | 通過 |
| imports | 1 | 通過 |
| domain-boundaries | 3 | 通過 |
| domain | 11 | 通過 |
| state | 35 | 通過 |
| application | 588 | 通過 |
| adapters | 210 | 通過 |
| native-routing | 13 | 通過 |
| native-transport | 167 | 通過 |
| orchestration | 40 | 通過 |
| adapter-boundaries | 65 | 通過 |
| measurement-state | 94 | 通過 |
| progressive-playurl | 29 | 通過 |
| progressive-routing | 71 | 通過 |
| progressive-transport | 4 | 通過 |
| playurl-summary | 22 | 通過 |
| control-center | 84 | 通過 |
| tooling | 197 | 通過 |

### 新增回歸與保留契約

| 範圍 | 驗證內容 |
| --- | --- |
| 真實 EvidenceStore／RouteCoordinator | 冷啟動、播放器備援及起播空排名，選中主機不在十二筆投影排名內仍讀到速度；一般傳輸、起播與健康量測只在合法提交後生效 |
| 時效與隔離 | TTL 前、恰好 TTL、後一毫秒、混合樣本衰減、全部過期及重新學習；音訊／其他主機隔離，清除與遠端更新；讀取不刪持久資料 |
| 所有權 | 停用、black／dead、Catalog 禁用、政策、generation、epoch、Vault 授權更新與同步重入捨棄舊容量；讀取不清計畫、不改 Session／親和、不發事件或寫入；失敗保存與舊工作不能形成當前容量 |
| 真實讀模型與 Node UI | 兩筆完成後下一次既有 tick 顯示速度；4 Mbps、1→2 倍需求 5→10 Mbps、餘裕減半；表示更換遵守原確認門檻；三頁切換／重開、遠端學習／清除及真換片 |
| 缺值與數值邊界 | 碼率／倍率缺失、零、負數、非有限、溢位／下溢與播放器不可用；有效速度獨立顯示；合法低碼率仍使用 2 Mbps 下限；快照各身分欄位不一致時不顯示另一計畫容量 |
| 刷新副作用 | 按需詳細文字不隨 tick 重建，下次要求取得新模型；倍率刷新不增事件、寫入、計時器或播放器命令；原單次完整快照、非同步設定失敗／鎖等待／晚到畫面與資源清理契約保持 |

執行期修改前，第一批路線 17 案均在缺少 currentCapacity 的舊版失敗；UI 實作前保留了冷啟動、備援、倍率／表示、過期與冷卻提示的失敗結果。排名裁切、量測來源與其他補充案例另於實作後加入，沒有宣稱它們全部完成紅綠循環。既有數值格式案例改注入新容量投影與明確碼率／倍率，保留名稱及有效速度、缺值、非有限數和無假需求的行為斷言。

原 Native／Catalog／固定／禁止／停用、影音隔離、過期授權、同步重入、取消、晚到工作、影片備援恢復、位置／倍速與額度契約均由完整套件回歸。TTL 的長時間測試停止假播放器週期 tick 以隔離時鐘，不冒稱 24 小時連續實機播放。

型別、架構（92 個執行期模組、無循環）、完整測試、格式、文件、封存、verify 與差異檢查均通過。verify 再執行全套 1,675 案，核對兩次建置一致、語法、撤除功能禁止標記與暫存封裝 checksum。文件初檢的版本欄位與 Markdown 空行問題已修正；未放寬檢查或案例斷言。基線、失敗回歸、最終案例、逐項對照與 verify 日誌保存於本機忽略的 `.work/v225/`，不作正式執行輸入。

## 安全差異

逐一核對本次執行期差異：RouteSnapshot 增加唯讀容量，RouteCoordinator 只在 snapshot 路徑呼叫既有政策與 Vault 讀取；UI 使用當次資料衍生數值及提示。沒有改動授權決策、請求送出／提交、取消、可信事件或生命週期控制。因此依本版批准的風險規則，不觸發 Codex Security 差異掃描；不將此寫成安全掃描通過。完整傳輸與授權契約仍由離線套件驗證，正式 bundle 另外檢查已撤除功能標記。

## 公開交付與安裝結案

v2.2.4 五份 Release 原件已核對既有 checksum、保護雜湊與逐位元組相等，移至 `archive/retired/releases/Release/v2.2.4/`；搬移清單舊版另存不可變快照。上一版完整 TEST_REPORT 含 R1 已原樣追加至歷史正文，三份日誌保留全部既有位元組前綴。

本版全部離線門檻已通過，建置腳本為 **424,558 bytes**，SHA-256：**c2ce2bad31c766e4c40236a1919b133f8272c9d33511e796f6803ba8d3f0f87f**。本段為封裝前檢查點；正式封裝五項本機產物後，提交推送 main／v2.2.5 標籤並發布唯一腳本附件，公開核對另於發布完成後追加，不將尚未完成的遠端動作寫成通過。

### 發布後公開核對（2026-11-01）

正式 [v2.2.5 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.5) 已發布。發行提交 **77eef1c25639a99c889fe390fa82c295298b2b43**，標籤物件 **ba518994ad2a358981a1d816fd729e996487753c**；推送後遠端 main 與解參照標籤均為該提交。Release 為正式版本、非 draft／prerelease，唯一附件為 BiliCDN_TW.user.js。

公開固定附件、latest 更新下載、main 原件與 v2.2.5 標籤原件均直接下載核對，版本 **2.2.5**、**424,558 bytes**，SHA-256 均為 **c2ce2bad31c766e4c40236a1919b133f8272c9d33511e796f6803ba8d3f0f87f**，與本機逐位元組相等。本機五份產物、上一版五份原件、Git 索引及三份日誌完整既有前綴也核對一致；CRLF 原件以個別 Git 屬性保留行尾，沒有改寫原件來通過差異檢查。

封裝後文件檢查通過 258 Markdown／3,277 本機及儲存庫連結；7 個不可變舊斷鏈、434 個歷史原址限制、18 個私有證據未核對與 585 個外部未連線引用分列。封存檢查通過 459 搬移項目、三份追加日誌、117 未變檔與 73 checksum／334 列。發布結案只更新文件並推送 main，不重新封裝、不升版，也不移動 v2.2.5 標籤。

### 來源隔離與實際安裝

修復及發布階段未啟動瀏覽器、安裝或更新腳本、來源隔離、故障注入或播放窗口。使用者後續確認已更新安裝版並另行授權以下 R1；未重新安裝或切換來源，也未恢復已結束窗口。發行快照保留發布當時的未實測狀態。

<a name="v225-r1-安裝驗收2026-11-01"></a>

## v2.2.5 R1 安裝驗收（2026-11-01）

基準為乾淨 main／`ac8dd571ab68668eb40d3503f14235cbffd3ab54`，使用者已更新安裝版。本輪只用 Codex 內建瀏覽器＋Tampermonkey、一個自有分頁與 `BV1tFZZBQE57／P1／Auto`；未強制畫質、改帳戶設定或停用其他腳本。凍結六個核心案例，Auto 1／2 倍各一個完整 60 秒窗口，不追加輪次。總時限保守採首個瀏覽器檢查前的 UTC 讀值為 T0：22:27:59（Asia/Taipei）；22:52:59 起只清理、硬截止 22:57:59。媒體及 registry 於 22:39:56.782 核對完成，隨即釋放偵錯資源並關閉分頁；自有分頁為零。

### 核心案例與結果

| 案例 | 預期與實際證據 | 判定 |
| --- | --- | --- |
| I225-01：安裝身分 | 實際載入完整本體 424,558 bytes，SHA-256 與上節正式附件一致；Tampermonkey 5.5.1／腳本 2.2.5；RuntimeController、ControlCenter、TransportAdapter 各一個，Fetch／XHR hooks 均已安裝 | 有效／PASS |
| I225-02：合法樣本與數值更新 | 當前影片計畫為 Catalog player-fallback、ranking 為空；影片主機 ali 的保留 video 樣本可獨立重算保守速度。兩窗分別取得 15／25 個不同樣本更新時點與 9／12 種畫面速度，容量、畫面速度及餘裕逐筆符合當前資料 | 有效／PASS |
| I225-P1：Auto 1 倍 | 60,006.9 ms、進度 +60.000515 秒；已確認碼率 11,642,829 bps，需求 14.55353625 Mbps，畫面顯示 14.55；62 筆起訖及週期樣本全部靜音、正常播放且數值相符 | 有效／PASS |
| I225-P2：Auto 2 倍 | 透過網站倍速選單切 2 倍；60,001.6 ms、進度 +120.011525 秒；同碼率需求 29.1070725 Mbps，畫面顯示 29.11；62 筆樣本全部靜音、正常播放且數值相符 | 有效／PASS |
| I225-05：三頁與詳細狀態 | CDN、播放設定、總覽正常切換且保留原值；總覽恢復有效速度／餘裕，詳細文字只在要求時建立、其間不自動重寫，再次要求取得新數值；重開中心後收合 | 有效／PASS |
| I225-06：還原與清理 | 網站選單還原 1 倍，媒體 paused=true、muted=true；設定模型、儲存值與基線逐欄相等；兩窗 observer 已自動截止，移除全部自有監聽、timer、registry、斷點與物件群組並關閉分頁 | 有效／PASS |

六個核心案例 **6／6 PASS**，無核心 FAIL 或 INVALID。這是本輪具體斷言的結果，不擴張為所有缺值原因、格式或故障能力均已驗證。腳本來源直接從實際載入的執行來源取出完整正文並核對，沒有下載重裝、重建控制器或注入另一份產品。

### 倍率、速度與播放窗口

| 窗口 | Asia/Taipei 起訖 | 連續長度 | 樣本／最大間隔 | 需求／播放進度 |
| --- | --- | ---: | --- | --- |
| I225-P1 | 22:32:47.455–22:33:47.462 | 60,006.9 ms | 62 筆／1,005.6 ms | 14.55 Mbps；+60.000515 秒 |
| I225-P2 | 22:35:36.471–22:36:36.473 | 60,001.6 ms | 62 筆／1,007.3 ms | 29.11 Mbps；+120.011525 秒 |

兩窗實際尺寸均 3840×2160、已確認 2160p／av1，Auto 選到 4K；標題中的 8K 不算 8K 實測。兩窗 rate 固定、同一媒體、未 seeking／paused／ended／mediaError，waiting、stalled、error、pause、seeking、ratechange 事件各零；相鄰樣本沒有兩秒無合格進度。Recovery reloadCount 均為零，不當成重載效用通過。這些是有界採樣與事件證據，不宣稱排除樣本間所有短暫異常。

速度使用本輪真正 singleton 的當前主機 video 證據；外部離線核對按既有 TTL、單筆折扣／雙筆取小值／多筆衰減加權分位數重算，不呼叫產品 tick 或改控制資料。兩窗各 62 筆的 currentCapacity 均與獨立計算相符，UI 速度及餘裕的兩位小數亦逐筆吻合，沒有需要以舊樣本補配的列。1 倍速度顯示由 37.43 等多次更新至窗口終點 127.26 Mbps；2 倍由 42.30 等多次更新至終點 46.67 Mbps。這些是當時保守學習值，不能當成寬頻上限或整段固定速率；窗口後截圖的 35.18 Mbps／1.21 倍是另一個較晚時點。

同碼率需求由 14.55353625 精確加倍至 29.1070725 Mbps。由於自然下載持續改變速度，不能跨兩窗宣稱畫面餘裕必定直接減半；每筆餘裕均核對為當下安全吞吐除以當下需求。倍率更新未借用舊排名比例。

### 節點、準備與證據限制

- 兩窗容量所屬影片主機為 `upos-sz-mirrorali.bilivideo.com`；影片實際功能回應摘要亦為該主機／206，音訊為 `upos-sz-mirroraliov.bilivideo.com`／206。影音各自讀取，不用音訊樣本補影片容量。
- 準備時量測元件保留最近主機 `upos-sz-mirroralib.bilivideo.com`、lastAttemptAt=1793543365486，range 為 head／sizeKnown，之後原因為 cross-tab-cooldown 或 low-buffer。這不能證明該主機主動測速成功，也不能推定另有分頁；畫面已使用「共用測速冷卻中」。本輪主要速度更新證據來自普通影片傳輸學習，未手動探測或重設冷卻。
- 初次靜音讀回為 paused=true、time=0；播放器自然恢復上次位置後再次確認 muted=true。首次導覽至第一次真正媒體靜音讀回的區間不列已證明全程無聲窗口。兩個計分窗口全部樣本均 muted=true；未追加起播前靜音門檻，未取消音訊下載。
- 因自動恢復的播放位置接近片尾，2 倍計分前透過網站進度列尋位至同片較早區間，等待 seeking=false 再開始窗口；該準備尋位與倍率變更不計入兩個連續窗口。沒有切換影片或用改 getter、預算／控制器重設製造進度。
- 觀察開始時已有有效學習，未自然取得「完全無樣本→第一筆有效速度」的完整起點；未自然取得有速度但缺碼率／未知倍率、表示更換或樣本全部過期。24 小時前／恰好／後一毫秒的邊界保留離線契約，不調整瀏覽器時鐘、不等同本輪 I 層通過。
- 未做來源隔離、Native／Catalog 模式切換、背景／跨分頁、故障注入、自然恢復、提前重試效用或舊矩陣。原 Native=false、earlyRetry=false 與香港節點關閉等個人設定完整保留，不為湊案例改動。使用者原截圖的完整觸發因果仍未確認，舊版 PASS／FAIL／INVALID 不改寫。

### 工具與清理

高階點擊在準備時無法定位隱藏的入口，且不支援封閉 ShadowRoot；身分取得後直接呼叫既有中心開啟方法，入口本身沿用跳過決定，不列點擊通過。三頁與詳細操作改用同一 IAB 已授權 CDP 的原生滑鼠輸入，沒有換瀏覽器或修改 DOM 來假造 UI。第一次廣義搜尋 show 方法得到的斷點位置不合適，立即移除，再以真正監控 tick 的短暫斷點取得 singleton；身分取得後立即移除並恢復，所有暫停均在計分窗口前。清理時第一次選單定位未生效，重新讀取當前狀態後用網站既有選項還原並讀回 1 倍，沒有留下錯速。

兩個外部唯讀 observer 各自固定 60 秒自動截止，保存真正終點，晚到讀取不延長窗口。每窗一個 interval、一個截止 timeout 與六個媒體事件監聽均由同一 owner 管理並移除；中心重開後 observer 改從 owner 讀當前 ShadowRoot，沒有把舊閉包的已卸載視圖當成新畫面。清理確認 registry 已刪、監聽零、媒體暫停且靜音、rate=1，Debugger 停用、物件群組釋放、唯一自有分頁關閉。未建立 Network／Fetch 攔截、產品包裝、合成樣本或持久寫入抑制；正常播放新學習保留。

原始有界證據位於本機忽略的 `.work/iab-testing/2026-11-01-v2.2.5-ac8dd57-R1/`，包含 BASELINE、IDENTITY、CASES、P1、P2、UI、CLEANUP、ANALYSIS 及畫面截圖；不提交簽名 URL、Cookie、IP 或播放器物件。本輪只更新文件與導覽，不修改產品、測試、工具、版本或 Release，也不重跑已通過的執行期驗證。

P1 原始 JSON SHA-256：`9de6f27ffff4c52aae530cceb123929cc1b3b605714b386a6e512052f1507b88`；P2：`b54c2ba54c70014e7e060e53c8ae046a04b489337041b3f7c8ad43aaef0cccc3`。文件檢查通過 258 Markdown／3,281 本機及儲存庫連結，原有 7 個不可變舊斷鏈、434 個歷史原址限制、18 個私有證據未核對與 586 個外部未連線引用分列。封存檢查通過 459 搬移項目、三份追加日誌、117 未變檔與 73 checksum／334 列；git diff --check 通過。產品、測試、工具與本版五份 Release 共 220 檔 SHA-256 未變，三份日誌全部既有位元組前綴保持。

<a name="v224-r1-安裝驗收2026-11-01"></a>

此相容入口導向 [v2.2.4 完整正文與 R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)，不是本版新增安裝驗收。

<a name="v223-r1-安裝驗收2026-11-01"></a>

此相容入口見 [v2.2.3 完整正文及 R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)，不是本版新增安裝驗收。

<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>

這兩個舊入口導向 [v2.2.2 零殘留全文清查與逐檔 SHA-256](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)。本版執行變更差異與契約核對，沒有將舊版 211 檔全文清查冒稱為本版重新全文閱讀。

## 歷史驗證導覽

[歷史索引](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)；[v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)。

<a name="v221-r1-安裝驗收2026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="隔離-b-分支原型驗證2026-10-30"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修復與根因"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="發布與安裝限制"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="修後唯一-hk04-定向窗口"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-30up141-安裝版實測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31更新後安裝核對"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31補測與單分頁重測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="2026-10-31一次授權的單分頁缺口補測"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="v220-安裝驗收-r12026-11-01"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="澄清後在原期限內續行"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="auto-2-倍補充與本次驗收結案"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。

<a name="公開交付"></a>

此相容入口保留歷史導引，原文見 [v2.2.1 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；不是本版新增實測。


## v2.2.6 完整正文保存（2026-11-03）

換版前完整原文包含 R1、公開核對及限制；不回寫當時判定。

# BiliCDN_TW v2.2.6 確定性選路、狀態機與提交所有權驗證

日期：2026-11-02（Asia/Taipei）。產品基準為 main／0e1375a224eee0afa409e0a6fea50837968c9aac（v2.2.5）；先以 abf2115 獨立保存調查文件及六案原始觀察，再依序提交需求、起播、提交、恢復與 UI 整合。最終執行期提交為 029618571132709a3ed8f247b0b8346d65bf6a02；後續為版本、文件、封存與封裝。

## 驗證階段與證據範圍

各階段按自己的範圍判定；發布時的離線定位與後續 R1 結果是不同時點。當前工作與停止狀態只由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

| 階段 | 已有結果與範圍 | 詳細紀錄 |
| --- | --- | --- |
| 離線契約與工具 | 18 套件／1,856 案及必要檢查通過；35 項有正式對照 | [自動驗證](#自動驗證)、[35 項對照](#三十五項閉環對照) |
| 安全差異 | 審查完成；發現的低風險同步重入問題已修正並複核 | [安全差異](#安全差異) |
| 正式發布 | 發行提交、標籤、唯一附件與當次公開 latest 位元組核對完成；封裝快照保留發布前時點 | [公開交付](#公開交付與安裝結案) |
| 已安裝版 R1 | 凍結核心 7／7、條件式目前狀態 1／1、清理均 PASS；正式窗口為 Auto／720p，1／2 倍各 60 秒 | [R1 完整結果](#v226-r1-安裝驗收2026-11-02) |
| R1 未涵蓋分支 | 故障恢復、提前重試效用、完整起播時序等未於本輪安裝版執行；不以離線結果補算 | [R1 限制與清理](#v226-r1-安裝驗收2026-11-02) |

## 修復結果與證據邊界

35 項調查均有確定規則與正式案例對照，見下表。離線反例已改為期望行為回歸；原調查與六案現況特徵證據完整保留，不回寫成六案產品 PASS。這些離線結果證明受控交錯與狀態契約，尚未證明使用者現場多輪換 CDN 的唯一根因；安裝版基本播放已另由 R1 驗證，其有限範圍不能推廣為 35 項全部安裝實測。

合法固定與禁止規則優先，足速證據優先；起播維持三候選／三秒，可信影音由影片取得一次窗口。失敗結果不再藉原始來源偏好勝出；無有效結果只走一次合法未測退路。傳輸與 API 依送出／路線／選擇所有權提交，健康證據與控制資格分開。恢復使用同段額度、絕對期限及原生讀回；畫面僅顯示目前階段、等待、原因、期限及現有額度。

三頁控制中心、Native 預設及既有布林值、schema 2、四個儲存鍵、24 小時 TTL 與樣本算法保持。沒有增加主動探測、下載上限、重載次數、週期計時器、診斷／原線對照／掉幀收集、持久格式或執行期依賴。單次刷新共用快照、詳細文字按需建立仍由既有 UI 契約驗證。

## 三十五項閉環對照

表內案例均納入本次完整執行並通過；政策保留項同時保留拒絕／失效對照。精確案例名稱與參數映射見 [測試遷移對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md#v226-確定性流程與交錯契約)。來源包括 [v226-demand](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-demand.ts)、[v226-flow](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-flow.ts)、[v226-startup](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-startup.ts)、[v226-routing](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-routing.ts)、[v226-api-order](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-api-order.ts)、[v226-http-status](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-http-status.ts)、[v226-monitor](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-monitor.ts)、[v226-recovery](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-recovery.ts)、[v226-interleavings](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-interleavings.ts) 及 [v226-ui-state](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/v226-ui-state.ts)；表列既有案例位於 [功能競態回歸](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions/functional-races) 與 [恢復／讀回回歸](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions)。

| 項目 | 現行確定規則 | 正式案例與結果（均 PASS） |
| --- | --- | --- |
| S01 | 未驗證來源使用固定順序；足速證據優先，合法固定與禁止規則優先。 | domain／cold startup；v226-startup；routing-convergence |
| S02 | 跨片主機學習保留 24 小時 TTL，容量標明 current-transport／current-probe／historical-cache。 | V225 capacity TTL；v226-routing；control-center |
| S03 | 最多五條備援，足速證據與家族分散優先，未測來源不標健康。 | UP141-ROUTE measured sufficient backups diversify families before same-family headroom |
| S04 | 合法計畫與穩定主機可重用；失敗、限制或身分撤銷不能靠舊計畫復活。 | routing-convergence；v226-interleavings；v226-routing |
| S05 | 取消未成功原始來源的隱含優先，足速候選間保留合法穩定主機。 | domain cold startup；v226-routing S10／S11 |
| S06 | 同步／明確 timeout XHR 保留原生送出並顯示跳過理由，不扣未啟動窗口。 | native-transport XHR；v226-ui-state |
| S07 | 可信混合內容由影片保留唯一窗口，可信純音訊可使用；低信任影片不能奪取純音訊預算。 | v226-startup S07 三案 |
| S08 | 完整合法池按證據排序後選三個，未知來源沿游標；Native 數量與精確授權不變。 | v226-startup；v226-routing R04；progressive-routing |
| S09 | 16 KiB 快取驗證沿用歷史速度，不新增完整速度樣本；新量測仍需 64 KiB。 | UP141-START cached candidate must complete all 16KiB before early release；measurement-state |
| S10 | 本輪足速、最快有效、一次合法未測退路依序選擇；失敗原主機不能壓過有效結果。 | v226-routing safe=12／20、demand=10 |
| S11 | 移除低於足速門檻仍可藉九成偏好勝出的路徑。 | v226-routing S11：13.4 對 14.8 Mbps |
| S12 | 三候選共用三秒；Catalog-only 既有開關仍可在首個足速結果提早放行。 | UP141-START；measurement-state；v226-flow |
| S13 | 全未成功只提交一次未測退路；無退路明確耗盡，取消與終態不復活。 | v226-startup S13／cancellation；v226-flow |
| T01 | 舊輸出備援依目前計畫改寫；新路線成功後不被舊備援奪回。 | v226-routing T01 native=false／true；v226-interleavings |
| T02 | 失敗重選使用共用碼率／倍率需求，刪除獨立 video 8 Mbps 分支。 | v226-demand；v226-routing T02：4 Mbps × 2 → 10 Mbps |
| T03 | 404／410 限當前資源與主機；其他 4xx 明確拒絕；取消不算失敗，403 沿專用規則。 | v226-http-status 八案；native-transport |
| R01 | 冷起播由第一筆影片送出起算；音訊不建立影片救援。 | v226-routing R01；v226-monitor |
| R02 | 準備無候選不扣提交額度；相同資格等待，新增來源才重備，期限不重開。 | v226-monitor R02 三案 |
| R03 | 已有尺寸／readyState=2 仍按實際無進度與低緩衝判定冷停滯。 | v226-monitor R03；BR-01 initialized stalled core |
| R04 | 恢復偏好主機從完整合法池核對，不受重新建立的前三候選排除。 | v226-routing R04 valid preferred host survives a different startup cursor |
| R05 | 首次進度前共用重載後十五秒；首次進度後使用固定十五秒確認期限。 | BR-01 exact 15/30/15 boundaries；SR2；v226-flow |
| R06 | 先捕獲有效 SDK 方法，真正派送前扣額度；派送後失敗不退還；重入撤銷不得派送。 | v226-recovery R06；BR-01；recovery-restore-controller |
| R07 | SDK 尋位／倍率失敗同用拒絕結果；至少一秒、已知不符且位置基準有效才可一次原生補正。 | SR1／SR2；player-restore-readback；recovery-restore-controller |
| R08 | 倍率前後依舊／目標倍率的可達區間驗證，單一位置基準不以新倍率回算舊時間。 | player-restore-readback 的倍率分段與位置未知／錯位拒絕 |
| R09 | 保存有效原生倍率優先；play 拒絕結案為已還原但暫停，晚到結果不能復活。 | v226-recovery R09；BR-01 late play rejection；SR2 |
| R10 | 兩筆連續合格進度確認恢復；低緩衝段須十個健康 tick 且緩衝至少十秒才結束。 | BR-01 two genuine progressing samples；v226-monitor R05 H02 |
| H01 | 舊決策合法成功可學習，不能改寫新計畫／親和／表示或觸發恢復。 | v226-routing H01；v226-interleavings 96 案 |
| H02 | 短暫進度進入確認，維持同段 ID、起點與備援／重載額度，不重領六秒。 | v226-monitor R05 H02；UP141-MON；v226-flow |
| H03 | 合格 tick 依時間去重，排程斷層重算穩定度；鎖等待、無候選、取消與冷卻分開。 | v226-monitor H03；up141-probe；measurement-metadata |
| H04 | 提前重試依當次 Catalog 傳輸判定；Native 開啟不排除 Catalog，真正 Native 不擴權。 | up141-retry-policy；up141-test-release；xhr |
| H05 | 替代資格仍需同內容／表示／授權／政策內六十秒兩筆不同實際影片傳輸；探測不得授權。 | up141-retry-policy；早重試逾時／取消／額度與原生 XHR 契約 |
| L01 | API 送出序號以已接納回應為水位；同步重入使用獨立處理所有者，外層不採用內層 epoch。 | v226-api-order 十案；XHR protocol-relative CID；functional-races/content |
| L02 | 同選擇並行請求共享修訂；舊 A 完成不能覆寫 B，新送出的 A 回切須兩筆新成功。 | v226-routing L02；v226-interleavings 96 案 |
| L03 | 缺 cid 的目錄備援仍保守失效，具名內容判定不以外觀推定同片。 | BR-03 missing cid uses overlap without forgetting cid；functional-races/content |
| L04 | 只排除既有追蹤／等價參數；未知參數、真正換片及分 P 仍失效。 | V224 navigation identity: unknown parameter；adapter-boundaries；v226-interleavings |

交錯矩陣列舉兩主機、兩表示的四筆並行請求全部 24 個完成順序，分別套用無邊界、內容、政策及授權失效，共 96 案；斷言決策／選擇身分、事件、學習、恢復副作用及晚到拒絕。這是所列有限交錯的窮舉，不宣稱涵蓋任意瀏覽器排程。同步 API 重入另驗 Native 開／關、較舊／較新回應、低信任提示及世代變更；被拒新回應不得推進接納水位。

## 自動驗證

固定 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2。命令已檢查不啟動網站服務；完整測試的工具案例只在暫存位置建立 Git 儲存庫。最初受限權限造成 tooling 暫存 Git 失敗，已與產品結果分開，依授權重跑基線通過。

基線 **18 套件／1,675 案**，按套件、名稱及參數展開逐項對照無遺失。新增 **181 案**（domain 26、application 150、native-transport 1、control-center 4），最終 **18 套件／1,856 案全部通過**；failed／cancelled／skipped／todo 均為零。六案原始觀察不計入新正式案例數。政策明確變更的既有案例保留名稱及有效斷言，映射見 MIGRATION。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 37 | PASS |
| state | 35 | PASS |
| application | 738 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 168 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 65 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 88 | PASS |
| tooling | 197 | PASS |

型別、架構（94 個執行期模組、無循環）、完整測試、格式、文件、封存與差異檢查全部通過。最終 verify 同時通過固定專案配置、上述檢查、兩次相同建置、JavaScript 語法、v2-only／撤除功能禁止標記及暫存封裝校驗值；沒有覆寫已發行原件。文件檢查保留 7 個不可變舊斷鏈，434 個封存後不可用的歷史原網址、18 個未檢查私有引用及 586 個未抓取外部連結如實列明，不當成新增失敗或外部網址已驗證。

## 安全差異

本次涉及傳輸及授權提交，使用 Codex Security 完成不可變差異審查。第一輪 f00f5b0b-8735-4bcd-8fa4-6379a0f24b29 覆蓋 0e1375a..30185d7 的 65 個來源／測試檔，無成立安全漏洞。第二輪 dc39e6d8-bd87-45c3-8e46-067812f5ca29 覆蓋 30185d7..f7ba9d4 的 25 檔，實際 Node 反例確認一項低風險同步 API 重入授權混合（csf_bbd37bf36cc614f7a5a7aaa8）。其影響限已接納精確媒體來源的內容週期完整性，未證明任意主機、資料外洩或帳戶影響。

0296185 已修正處理所有權與回呼後生命週期檢查，新增六案先失敗後通過。最終修正差異掃描 0f7c786e-a997-4b4d-9f02-3139e1359da8 完整審閱剩餘三檔與 SDK 清理回呼，無新增成立漏洞；已確認原重入路徑在回呼返回後被所有者檢查阻斷。三輪原始安全產物保存在工具管理的不可變掃描目錄，不改寫前輪 finding 為從未發生。Daybreak 存取未授予屬顯示限制，未阻擋實際靜態審查與 Node 反例。

工具實測用量如下，三輪 coverage 均 complete；輸入含快取，數字不能相加當作互不重疊成本，也不能換算實際帳務。

| 掃描 | totalTokens | inputTokens | cachedInputTokens |
| --- | ---: | ---: | ---: |
| f00f5b0b | 42,841,061 | 42,748,014 | 42,299,264 |
| dc39e6d8 | 10,901,507 | 10,878,747 | 10,784,512 |
| 0f7c786e | 2,245,463 | 2,233,690 | 2,196,864 |

## 來源隔離與實際安裝

本版發布時按使用者批准採離線交付，當時未啟動瀏覽器、本機網站服務、來源隔離頁或安裝版窗口，也未自動更新安裝版。使用者自行更新後另行批准的 [v2.2.6 R1](#v226-r1-安裝驗收2026-11-02) 結果見下節；不沿用 v2.2.5 R1 作新版證據，其他已結束窗口仍保持停止。

## 公開交付與安裝結案

發布前已核對 v2.2.5 五份原件，搬移至 archive/retired/releases/Release/v2.2.5；大小、SHA-256 與 mtime 完全不變。當前完整 v2.2.5 報告（含 R1）原樣追加到歷史正文，與當年 Release 快照分開保存。新版本五份本機產物及校驗值已登記保護；Release 中報告保留封裝當時的發布前狀態，以下為實際發布後追加結果，不回寫封裝原件。

2026-11-02 04:07:54（Asia/Taipei）公開核對完成：遠端 main 與 v2.2.6 標籤解析為發行提交 `85f95d636eb1d319ad5743a4e863a464e697d872`。正式 [GitHub Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.6) 非草稿／非預發行，唯一附件為 BiliCDN_TW.user.js。逐位元組下載正式附件與公開 latest 更新入口，兩者均與本機封裝相同：

- 版本：2.2.6。
- 大小：455,309 bytes。
- SHA-256：`798bbb33cb6bcc8c117ba389c151f5f6a2afff3e6f521f1d221acf3d7a57caca`。

本次記錄完成後 main 僅追加交付文件，標籤維持上述發行提交，產品來源、版本與五份封裝原件保持相同。上述公開交付階段未觸發安裝版更新或新的瀏覽器窗口；其後新授權的 R1 見下節。

## v2.2.6 R1 安裝驗收（2026-11-02）

**本輪凍結核心 7／7 PASS，條件式目前狀態 1／1 PASS，清理 PASS。** 這是基本播放、數值及操作驗收，不是 35 項所有交錯的安裝版通過，也沒有證明使用者多輪換 CDN 的唯一根因已解決。

使用者已更新腳本後另行要求設立目標。本輪為唯一自有 IAB 分頁＋Tampermonkey，基準片 BV1tFZZBQE57／P1／Auto，1 倍、2 倍各一個完整 60 秒窗口；未強制畫質、未改帳戶／其他腳本或瀏覽器設定、未下載重裝腳本。T0 為 20:29:11，原定 20:54:11 起清理、20:59:11 硬截止（Asia/Taipei）；20:52 前已完成瀏覽器操作與清理，沒有追加窗口。最初網站依播放紀錄續播，正式窗口前以真正媒體 currentTime 設定至 300 秒再播放，不修改 getter 或偽造進度。

初次「CDP 原生輸入＋短暫唯讀斷點」組合被自動審查拒絕後停止該路徑，使用者明確批准相同限定操作才繼續，未間接繞過拒絕。網站設定入口的隱藏子頁先經實際畫面確認，再進入「更多播放設定」；成功的原生點擊讀得 isTrusted=true，未修改 event.isTrusted 或強制呼叫產品命令。身分取得後移除斷點並停用 Debugger，暫停區間不計入播放窗口。

| ID／層級 | 預期與實際證據 | 結果 |
| --- | --- | --- |
| E0／E | 工具動態選取 type=iab；同來源 CDP 及真正靜音可操作，明確批准後可信原生輸入成立 | PASS |
| I0／I | 完整已載入 metadata＋程式本體為 455,309 bytes，SHA-256 與正式原件相同；Tampermonkey 5.5.1／腳本 2.2.6；RuntimeController、ControlCenter、TransportAdapter 各一個，Fetch／XHR hooks 均 installed | PASS |
| I1／I | Auto／1 倍，20:45:06.188 開始，60,003.1 ms／62 筆；時間前進 59.997 秒、實際影格增加 1,799，最小可播放緩衝 67.12 秒 | PASS |
| I2／I | Auto／2 倍，20:46:45.294 開始，60,006.5 ms／62 筆；時間前進 119.936 秒、實際影格增加 3,595，最小原生前置緩衝 64.17 媒體秒（按 2 倍折算 32.09 秒） | PASS |
| I3／I | 當前影片主機 alib 的 current-transport 速度 13.3742379747 Mbps，畫面 13.37；碼率 833,358 bps、實際 2 倍，需求 2.083395 Mbps／畫面 2.08，餘裕 6.42，與當前計畫主機一致 | PASS |
| I4／I | 總覽、CDN、播放設定均可切換，重開使用目前 2 倍狀態；CDN 15 個選項（Auto＋14 主機）與 15 個開關（Native＋14），設定六項；詳細狀態按需展開 1,073 字元，按鈕改顯示「收起詳細狀態」，沒有撤除的頁面或報告入口 | PASS |
| I5／I | 原 Native=false，可信 UI 切 true 後目前值與 GM 儲存皆 true；跨頁再讀，核對仍為工具最後寫入後切回 false，兩處皆 false；除 updatedAt 外其他設定保持 | PASS |
| I6／I，條件式 | 只核對目前起播為 skipped／xhr-explicit-timeout、候選 0，畫面明示網站 timeout 跳過；目前影音各有 HTTP 206 回應摘要。未取得初始完整請求序列，不宣稱探測總數或起播換站次數 | PASS（限目前狀態） |

兩個播放窗口均為真正媒體靜音、未暫停／尋位／結束／error；最長採樣間隔約 1.006 秒，沒有連續兩秒無合格進度。Auto 正式窗口的實際原生尺寸均 **1280×720**，表示標示 av1；標題含 8K、初期選單曾顯示 4K，都不當作本輪 4K／8K 播放通過。播放通過也不代表沒有換站。

需求倍率按實際碼率計算且保留 2 Mbps 下限：此表示 1 倍需求為 2.00 Mbps、2 倍為 2.08 Mbps，因此不要求畫面數字機械翻倍。影片回應觀察到 upos-sz-mirroralib.bilivideo.com／upos-sz-mirroraliov.bilivideo.com 等當前摘要；音訊摘要獨立為 upos-sz-mirroraliov.bilivideo.com。未將計畫主機當成所有請求的實際回應，也不把普通傳輸證據叫作本輪主動測速抽樣。

保留使用者原設定：Native 與慢請求提前重試均 false、HK 三節點覆寫 false、固定主機為空；其餘開關未變。Native 開關僅驗保存／失效與復原，未宣稱實際 Native 供片；提前重試關閉，沒有驗其效用。完整 Network、背景真實轉換、來源隔離、故障注入、3 秒探測上限、重載還原／額度、24 小時過期及 API／表示逆序，均未於本輪安裝版執行；不以離線契約代算。詳細狀態曾呈現停滯段／備援狀態，沒有完整因果序列，不能據此判為新版誤介入或將一般播放算作恢復驗證。

清理：兩個有界觀察器均在各自 60 秒截止時釋放 interval／timeout／volume listener／MutationObserver；結果保存後刪除唯一 registry。沒有 Fetch 攔截、持有請求、受控故障樣本、產品橋接或新控制器；未清空／回滾正常學習。原生倍率由工具最後寫入的 2 還原為 1，媒體保持 muted=true 並 pause；設定目前值與 GM 儲存逐欄核對原值，關閉中心及唯一自有分頁後 IAB 自有分頁為 0。

私有去敏證據保存在 .work/iab-testing/2026-11-02-v2.2.6-226c88a-r1：BASELINE／IDENTITY、I1／I2 完整樣本與起訖模型、I3 數值、三頁／詳細狀態、Native 保存／復原、CASES／ANALYSIS／SUMMARY／CLEANUP 與兩張實際截圖。原始簽名 URL／權杖／播放器物件未寫入。正式來源、測試、版本、標籤、五份 Release 及既有歷史報告不變，僅追加本次文件結果；目前狀態由 TODO 維護。

## 歷史驗證導覽

[v2.2.5 起播調查與六案原始結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/STARTUP_CDN_REVIEW_v2.2.5_2026-11-02.md)；[v2.2.5 完整正文與 R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)；[其餘版本與停止決策](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。現行工作只由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>

以上舊入口保留導引，原文與限制見 [完整歷史正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)，不構成新版驗收。

<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>

其餘歷史錨點的原始正文與逐項導引見 [v2.2.5 完整保存](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)。


## v2.2.7 完整正文保存（2026-11-03）

以下完整保存 v2.2.7 離線發布、R1、XHR timeout 調查與原始限制。現行規則見[架構](../../../docs/ARCHITECTURE.md)，目前工作只見[TODO](../../../docs/TODO.md)。

# BiliCDN_TW v2.2.7 選路、容量與起播探索驗證

日期：2026-11-03（Asia/Taipei）。基準 main／048b0f94e6bb98922ee5bcc0d1b30003cf3b12a9（v2.2.6），程式範圍固定至 5ca6b0c5acc15d5f9e17ee2704fa0105ac819431。各階段先失敗回歸再實作並獨立提交；原研究與 v2.2.6 R1 保留。

## 修復結果與證據邊界

來源共用證據政策、快慢 EWMA、探索名額及資料充分時完成期限已正式採用。保留單一選路／探測／重載所有者、精確 Native 授權、影音隔離、取消與晚到提交檢查。schema 2 與四鍵保持；樣本只增可選數值，舊資料可讀、不強制寫回。沒有新增探測、下載、重載額度、週期計時器、診斷／原線對照／掉幀收集或執行期依賴。

本次只有離線驗證與發布核對，未啟動瀏覽器、更新安裝版或恢復停止窗口；未證實使用者現場多輪切換的唯一根因，不把模型改善稱為實機改善。

## 研究項目完成對照

| 項目 | 已實作規則 | 正式驗證 |
| --- | --- | --- |
| F01／P01 | 同一純政策分組、來源平等；固定與目前沿用有具名例外 | v227-routing、v227-route-owner；原固定／禁止契約 |
| F02／P02 | 五分鐘 sample.at 與 24 小時 TTL 分開，閒置不改測量時間 | v227-evidence、v227-evidence-state；v225 TTL／遠端更新 |
| F03／P04 | 25% 需求裕度＋一般 1 倍，單筆 0.7；早重試 1.35 保持 | v227-routing、v227-startup；UP141-RETRY |
| F04／P03 | 普通同分依候選序號；Catalog-only 首足速提前放行獨立 | v227-startup；UP141-START |
| F05 | 16 KiB 可達性不新增速度／新鮮度、不解除再驗證 | v227-startup、v227-evidence；measurement-state |
| F06 | 健康、充分、時效、重試兩筆實傳資格分開 | v227-evidence、v227-completion；UP141-RETRY 全套 |
| F07／P04 | 隔離到期待再驗證，64 KiB 合法速度成功解除，失敗原退避 | v227-evidence；v227-startup |
| F08／D02 | 三名額中保留一探索，固定游標，不增加預算 | v227-startup；v227-evaluation；原三秒／下載／取消案例 |
| F09／D02 | 精確閉合 Range＋兩秒內有效緩衝；全組 ETA 或全組吞吐 | v227-completion、v227-completion-owner；native-transport 新 Range 案 |
| D01 | 二／五筆 EWMA，快慢與最新取小值，單筆再折扣 | v227-evidence 的排序／去重／升降／邊界；固定模型 |

來源與測試在 [共用容量政策](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/domain/route-capacity.ts)、[證據](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/domain/evidence.ts)、[完成期限](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/domain/route-completion.ts) 及 [具名回歸](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/regressions)。完整操作不變量見 [架構契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/ARCHITECTURE.md#選路證據與完成期限)。

## 自動驗證

鎖定 Node 26.8.1、npm 11.19.0、TypeScript 7.0.2、esbuild 0.28.2、Prettier 3.9.10。執行入口已核對，不啟動網站服務；測試只在暫存位置建立 Git。基線十八套件／1,856 案全部通過。按套件、案例名稱、kind 及參數展開逐項多重集合對照，原案無遺失；新增 75 案，最終 **18 套件／1,931 案全通過**，failed／cancelled／skipped／todo 均零。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 81 | PASS |
| state | 37 | PASS |
| application | 753 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 174 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 65 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 92 | PASS |
| tooling | 201 | PASS |

型別、96 模組架構無循環、完整測試、格式、文件、封存、git diff --check 與 npm run verify 均已通過。verify 完成兩次一致建置、語法、撤除標記、唯一讀取器相關契約與暫存封裝／校驗，不覆寫舊 Release。完整結果保存於 .work/v227/verify.log，原案例多重集合對照無缺漏。

## 政策映射與契約保留

一般需求比 1.2 改判足速，備援分散使用近期足速且 1 倍門檻；原始來源可憑同組更佳證據勝出，冷啟動同分依候選序號。真實 Native 主線可能改選精確備援，測試在 base／backup 中核對相同授權。保留名稱、事件與副作用斷言，沒有刪除有效案例或用常值通過。

舊 V226 T01 兩參數案例改明確使用 2 Mbps 影片，使第三筆單樣本折扣後仍足速，隔離「舊備援不能搶回健康新路線」；新案例另驗單筆不足且有近期足速替代會重選、沒有替代則保留。原未來完成時間替身改為當次時鐘內的真實順序；雙 EWMA 取代分位數數值預期。排名裁切案先建立真實親和再加入十四個更快來源，仍斷言同一決策、目前主機與不在前十二排名。早重試替身明確給本文速度，原資格斷言保持。完整映射見 [測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md#v227-選路與容量政策對照)。

三頁、單次快照、按需詳細狀態、失效視圖、Native／Catalog／固定／禁止／停用、恢復額度及還原、過期授權、重入／並行、取消、晚到與資源釋放皆沿用原具名契約；兩主機兩表示的 96 種有限交錯仍通過。

## 固定合成模型對照

[離線對照工具](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/evaluation/routing-evaluation.mts) 使用基準真實純政策與目前真實純政策，共十個固定場景；輸入 SHA-256 為 `41783c5c6cd5c0f38e4b259325fd2b36027b255741f6cb69cc024fea18e68a05`。未來供片與選擇分離；沒有將未選來源缺值算失敗。單位為毫秒／bytes；以下探測均相同最多三個、每個 192 KiB／三秒最壞上限記帳。這是首段模型，未執行 RecoveryController，重載零是模型範圍，不能宣稱真實重載減少。

| 場景 | 主機：舊→新 | 首段可用 ms | 緩衝不足 ms | 新換站 | 新下載 bytes | 新探測數／bytes | 新重載 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| original-faster | catalog.example → original.example | 400.0 → 266.7 | 0.0 → 0.0 | 0 | 1000000 | 0／0 | 0 |
| healthy-current | original.example → original.example | 800.0 → 800.0 | 0.0 → 0.0 | 0 | 1000000 | 0／0 | 0 |
| fresh-insufficient | catalog.example → catalog.example | 400.0 → 400.0 | 0.0 → 0.0 | 1 | 1000000 | 0／0 | 0 |
| historical-capacity | catalog.example → original.example | 400.0 → 266.7 | 0.0 → 0.0 | 0 | 1000000 | 0／0 | 0 |
| small-response | catalog.example → original.example | 306.6 → 61.8 | 206.6 → 0.0 | 0 | 65536 | 0／0 | 0 |
| large-body | catalog.example → catalog.example | 1100.0 → 1100.0 | 100.0 → 100.0 | 0 | 8000000 | 0／0 | 0 |
| unknown-size | catalog.example → original.example | 400.0 → 266.7 | 0.0 → 0.0 | 0 | 1000000 | 0／0 | 0 |
| reserved-exploration | catalog.example → original.example | 3400.0 → 3266.7 | 2400.0 → 2266.7 | 0 | 1589824 | 3／589824 | 0 |
| expired-isolation | catalog.example → catalog.example | 400.0 → 400.0 | 0.0 → 0.0 | 0 | 1000000 | 0／0 | 0 |
| future-divergence | catalog.example → original.example | 300.0 → 5000.0 | 0.0 → 4000.0 | 0 | 1000000 | 0／0 | 0 |

original-faster 與小請求模型可減少等待；future-divergence 則新版選擇實際較慢，明確保留反例，沒有宣稱所有網路分布改善。reserved-exploration 以相同三次預算接觸未知來源。工具四案只驗證模型重現性與政策對照；真實量測資源上限由控制器契約驗證。原提前重試效用 FAIL 仍獨立保留，不混入 verify 全綠。

## 安全差異

Codex Security 掃描 0eaaf6bd-c86d-48fa-af4e-6d621c48323f，固定 048b0f9..5ca6b0c。前置能力通過；獨立架構檢查後由父審查與三組檔案審查完整覆蓋 51 個變更來源／工具／配置／測試檔，未發現成立安全漏洞、待釐清候選或未審檔案。正式產物已封印：report.md、scan-manifest.json、findings.json、coverage.json、threatmodel.md 及 SARIF。範圍為固定程式差異，不等同所有瀏覽器排程／平台隔離證明；後續版本、文件與原件搬移不變更已掃描的程式。

## 交付與安裝範圍

v2.2.6 五份原件已移至 archive/retired/releases/Release/v2.2.6，大小、SHA-256、修改時間與原始位元組均一致；三份追加日誌及研究原文前綴完整保留。v2.2.7 腳本 473572 bytes，SHA-256：`b003602488183398bc9af5a7d4ed42e3280719e794b528b20c81c3387df9b672`。本機五份產物由鎖定工具封裝，公開 main／標籤／唯一附件／latest 核對於發布後追加至現行報告，不回寫封裝快照。本次未執行安裝驗收，不啟動歷史窗口。

## 發布後公開核對（2026-11-03）

核對時間 2026-11-02T19:17:44.292Z（Asia/Taipei 03:17:44）。發行提交及遠端 main／v2.2.7 解參照均為 `80935889d8c01a7f56f4815509f8a3ef034a0303`；正式 [GitHub Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.7) 非 draft／prerelease，唯一附件為 BiliCDN_TW.user.js。

公開版本附件與 latest 均實際下載並逐 bytes 比對本機封裝：版本 **2.2.7**、**473,572 bytes**、SHA-256 `b003602488183398bc9af5a7d4ed42e3280719e794b528b20c81c3387df9b672`；GitHub asset digest 亦一致。來源為正式附件與既有更新網址，不啟動瀏覽器或安裝腳本。結果保存 .work/v227/public-verification.json。

發行後 main 僅追加本次核對與工作結案文件；v2.2.7 標籤與五份 Release 快照保持發行原件。三份日誌、研究原文前綴與上一版完整報告再次核對，未更動已掃描的程式或測試。文件／封存／差異檢查通過；安裝版仍未驗證，歷史提前重試效用 FAIL 與停止決策均保留。

## 歷史驗證導覽

[v2.2.6 完整正文與 R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v226-完整正文保存2026-11-03)；[所有歷史與停止決策](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。目前工作只在 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>

舊錨點原文見上列 v2.2.6 完整保存，僅作相容導引。

## v2.2.7 R1 基本安裝驗收（2026-11-03）

使用者已更新並明確授權本輪，基準 main 3950c00e2c15df09aae1bbaa0cc96bce62f7d9df／發行標籤 v2.2.7。只用一個新建 IAB 分頁、指定片 BV1tFZZBQE57／P1／Auto；沒有重新安裝、要求前景、本機服務、故障注入、強制畫質或重開舊矩陣。

T0 保守採第一次 inventory 前的 UTC 時鐘讀值，Asia/Taipei **20:47:07**，精度一秒；21:12:07 起保留清理、21:17:07 硬截止。初始記錄曾把 inventory 中的分頁 metadata 時間 20:47:14.618 誤當 T0，原檔保留並改用更早時鐘，縮短而非延長預算。首次 inventory 的獨立單調起點未量測；正式播放窗口均有頁內單調起訖。瀏覽器工作於 **21:10:29** 清理完成，文件結案在截止前完成，沒有追加輪次。

### R1 結果與範圍

**核心 8／8 PASS；條件式 I6 證據不足。** 一般播放與設定依自己的有效證據成立，不要求完整 Network 或探測自然出現。以下未實測分支不改判 PASS。

| 案例 | 結果 | 實際證據 |
| --- | --- | --- |
| E0 能力 | PASS | type=iab；同源 CDP 讀寫、實際 isTrusted 滑鼠事件與清理成立，未操作外部 Chrome |
| I0 安裝身分 | PASS | Tampermonkey 5.5.1／2.2.7；已載入完整本體與發行檔逐 bytes 相符，473,572 bytes／SHA-256 b003602488183398bc9af5a7d4ed42e3280719e794b528b20c81c3387df9b672；Runtime／Transport／ControlCenter 各一，Fetch／XHR 安裝與所有權快照 installed |
| I1 Auto 1 倍 | PASS | 60,003.9 ms、242 筆；前進 60.000786 秒，全程靜音、無暫停／尋位／結束／媒體錯誤，沒有兩秒無進度 |
| I2 Auto 2 倍 | PASS | 60,001.3 ms、242 筆；前進 119.916792 秒，全程靜音、無暫停／尋位／結束／媒體錯誤，沒有兩秒無進度 |
| I3 容量與倍率 | PASS | 安全吞吐、當前主機、近期容量、需求及餘裕均有實際值；1／2 倍的原生倍率、模型及畫面一致，影音 206 摘要各自呈現 |
| I4 三頁與詳細狀態 | PASS | 正常可信入口、總覽／CDN／播放設定切換、詳細文字原先為空且點擊後建立、關閉重開成功；沒有退役頁面 |
| I5 Native 保存 | PASS | 原始 false 經可信 checkbox 變為 true，實際 GM 持久值讀回 true；核對當次寫入修訂後再由 UI 復原 false，其他設定保持 |
| C0 清理 | PASS | 兩個自動截止觀察器、一次性輸入觀察、斷點／Debugger、遠端引用與 UI 訂閱均釋放；暫停並保持靜音、恢復 1 倍後關閉唯一自有分頁，剩餘零個 |
| I6 自然起播／探索 | 證據不足 | startup=skipped、xhr-explicit-timeout、candidates=0；網站明確 timeout 的正常跳過與畫面提示相符，未消耗起播窗口，但不能算三候選／探索名額實測通過 |

開始時 Auto 曾選 3840×2160，兩個正式窗口均為 **1280×720／av1**；沒有強制畫質，不宣稱本輪完成 4K／8K 窗口。開始至真正媒體靜音讀回的區間不計播放窗口；沒有追加起播前靜音門檻。

### R1 數值、來源與限制

同份模型／UI 核對的 1 倍讀值為安全吞吐 **32.358223 Mbps**、需求 **2.00 Mbps**、餘裕 **16.179111 倍**（畫面 32.36／16.18）；2 倍為 **10.850675 Mbps**、需求 **2.083395 Mbps**、餘裕 **5.208170 倍**（畫面 10.85／2.08／5.21）。兩次皆為目前影片主機 upos-sz-mirroraliov.bilivideo.com 的近期充分容量。該 720p 表示 bandwidth=833358；1 倍觸及 2 Mbps 下限，2 倍按真實倍率計算，所以此片需求不會恰好翻倍；兩次速度亦有新樣本，不能將全部餘裕變化歸因倍率。

準備期間亦觀察到影片由 upos-sz-mirroralib.bilivideo.com 回應，音訊由 upos-sz-mirroraliov.bilivideo.com 回應；正式總覽核對時兩者均有各自 206 摘要。這些是腳本歸因的正常傳輸，不是「測速抽中的節點」，也不冒稱獨立 Chrome Network 最終目的地證明。未觀察到起播主動探測或完整健康輪次，沒有為湊條件增加流量／重設冷卻。關閉的提前重試與三個 HK override 原值保持；沒有清除學習或既有禁止資料。

三候選探索、隔離到期再驗證、五分鐘／24 小時到期、主動完成期限決策、HTTP 故障、過期許可、重載／補正及提前重試效用均未另開安裝矩陣。詳細狀態有目前請求完成預估，這只證明當前顯示資料可用，不證明預測準確或模型效益。原 FAIL／INVALID、停止決策及現場唯一根因未確認狀態保留。

網站入口需先展開「更多播放设置」。一般 AX／locator 無法讀取產品封閉 Shadow DOM，改用限定 CDP 原生滑鼠與唯讀節點內容核對；沒有修改 isTrusted、直接呼叫產品命令或改造媒體 getter。倍速使用真正 HTMLMediaElement setter 並讀回，無控制器重建或 tick 呼叫。

### R1 證據與清理

私有去敏證據位於 .work/iab-testing/2026-11-03-v2.2.7-3950c00-r1：BASELINE（含原始時間記錄與修正）、IDENTITY、INITIAL、INPUT-CALIBRATION、I1／I2 原始連續樣本與模型、I3 數值、I4 三頁／詳細／重開、I5 持久讀回／復原、CASES、SUMMARY、CLEANUP、CHECKPOINT／RERUN 與實際截圖。未保存簽名媒體 URL、Cookie、IP 或播放器物件。

原生媒體在清理時 paused=true、muted=true、rate=1；控制中心關閉、訂閱零、視圖與鍵盤釋放，工具 registry 均不存在、無自有攔截／持有請求／包裝／受控樣本；遠端物件引用釋放，自有 IAB 分頁零個。產品、測試、版本、Release 及標籤保持；本次僅更新文件並執行文件／封存／差異與原件核對，不冒稱重新跑過 1,931 案。是否有新工作只看 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## v2.2.7 XHR timeout 起播分支調查（2026-11-03）

依使用者新要求，以 main d8087ef 的現行程式調查正數 XHR timeout 是否讓起播測速失去作用；只調查與記錄，未修改產品或測試。使用一個新 IAB 分頁，指定 BV1tFZZBQE57／P1／Auto／1 倍，從自然導覽觀察，沿網站既有進度續播，沒有清快取、重設起播額度、改 timeout、製造請求或故障注入。導覽後立即將真正媒體靜音並讀回。

### 實際分支結果

固定窗口為 Asia/Taipei **21:28:05.543–21:29:35.543**，共 90 秒，包含初始導覽。使用自動截止且不暫停的五個條件觀察點，分別位於 XHR send 入口、起播等待分支、正數 timeout 略過分支、媒體 Fetch 與 prepareStartup 入口；僅記錄種類、數值及工具內請求識別，不保存媒體 URL。已載入完整腳本與 v2.2.7 發行本體相符：473,572 bytes，SHA-256 b003602488183398bc9af5a7d4ed42e3280719e794b528b20c81c3387df9b672，匹配腳本來源一份。

| 項目 | 當時工具統計 |
| --- | --- |
| 影片 XHR send | 48 筆，全部正數 timeout，全部配對到實際略過分支 |
| 音訊 XHR send | 38 筆，全部正數 timeout，全部配對到實際略過分支 |
| 合計 | 86／86，均為非停用狀態的非同步 GET |
| timeout 範圍 | 5,000–19,000 ms；首筆影片及音訊皆為 10,000 ms |
| XHR 起播等待／prepareStartup | 各 0 次 |
| 媒體 Fetch 攔截入口 | 0 次 |

XHR send 入口另有 86 筆非媒體呼叫，不混入分母。上述數量是適配器送出呼叫及實際分支命中，不宣稱全部成功完成或等同獨立 Network 最終目的地證據。事件以同一游標持續排空，工具回報 truncated=false。固定窗口後不追加資料或輪次。

**判定：本次指定影片的自然影音請求全部走到正數 timeout 略過分支，起播測速確實未啟動。** 不能擴張為所有影片、OGV、所有帳戶或其他播放器版本都必定相同；但現行條件對任何正數 timeout 都會排除起播等待。

### 原因與影響範圍

[XHR 條件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/d8087ef0194ff3bbab2d32a2a7d50b9ae3f88db8/src-v2/adapters/xhr-hook.ts#L454) 要求 this.timeout === 0，才會繼續檢查 willGateStartup 並呼叫 prepareStartup；正數直接記錄 preflight-skipped:xhr-explicit-timeout，再執行正常 perform。沒有將 timeout 與三秒起播期限比較，所以 10 秒、19 秒也全部排除。這是專案保留原生逾時行為的相容政策，不是瀏覽器禁止對有 timeout 的 XHR 測速。

[noteUnpreflighted](https://github.com/YUIAOI7592/BiliCDN_TW/blob/d8087ef0194ff3bbab2d32a2a7d50b9ae3f88db8/src-v2/application/measurement-controller.ts#L249) 只更新可用窗口的目前顯示，不消耗或關閉起播租期。「未消耗窗口」不能解讀為已完成測速；後續請求若也全部被略過，窗口就一直未使用。普通選路與被動速度學習仍可執行；健康探索是另一條流程，本次沒有據此判定它失效。

同一條件至少可追溯到 03beb91（v2.1.7），原 S06 調查已列出覆蓋風險。現有 adapters 與 B2 契約刻意斷言明確 timeout 立即原生送出；它們證明相容政策保持，沒有證明網站實際請求能進入起播測速。原 R1 基本播放 PASS 保留，I6 原本的證據不足不改為 PASS；本次補上該路徑確實未啟動的證據。

後續修復需要同時定義有限 timeout 下的起播等待、原生計時起點、取消及晚到工作契約，不能只把網站 timeout 清零或直接移除 guard。這是建議，尚未實作或授權新的實測窗口。

### 證據保存與工具限制

原始工具文字輸出保存在 .work/xhr-timeout-review-2026-11-03/EVIDENCE.json，包含首批請求、完整本體核對、最終統計與五個觀察點移除結果。工具工作階段後續失去原有變數，完整逐筆陣列未落盤；只保留當時實際輸出的摘要與首批樣本，不冒稱可由保存檔逐筆重算全部 86 筆。

五個觀察點已於 **21:31:26.438** 移除；額外的管理器／singleton／租期唯讀核對遭自動審查逾時，沒有取得該次新讀值，不沿用舊分頁身分冒稱本輪完整安裝驗收。工作階段變更後的 inventory 顯示 IAB 分頁零個；未取得原分頁最後 pause／Debugger.disable 的讀回，因此不宣稱完整清理契約 PASS，也不重開分頁補跑。已完成的請求分支統計與這些未取得的額外證據分開記錄。本次不形成新的播放、效能或完整安裝驗收通過結論。


## v2.2.8 完整正文保存（2026-11-05）

現行結果見[最新版報告](../../../docs/TEST_REPORT.md)；以下原始完整正文包含當時全部限制，不回寫。

# BiliCDN_TW v2.2.8 正數 XHR timeout 起播修復驗證

驗證日期：2026-11-03／04（Asia/Taipei）。固定基準 main ddd41a0ad91a9a5673e8944ff86c5cb234f46443／v2.2.7；程式與測試審查固定至 6840815281b0cfb1d70409123b4aae66dd1b8ba8。先保存基線與失敗回歸，再修改執行期，各階段獨立提交。

## 驗收結論

**最終判定：v2.2.8 本次正數 XHR timeout 專項驗收通過（R2，8／8 PASS）。** 已確認正數 timeout 的影片請求啟動起播測速，等待後保留網站 timeout 原值，原生 send 接受後收到可信 206；清理完成。逐項證據見 [R2 完整紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v228-r2-專項完成2026-11-0304)。八項包含五項安裝行為、兩組原生 API 校準及一項清理；兩組校準合計六案，與產品安裝證據分列。

本文依離線／發布、R1、R2 的時間順序保留原紀錄。R1 的證據不足、未執行及工具超時描述各自當時的檢查點；後續完成判定由 R2 的新增直接證據支持。原始判定、歷史限制及發行快照保留。

## 修復結果與證據邊界

合格非同步媒體 GET XHR 的正數 timeout 不再排除起播測速，與零值共用既有一次三秒窗口。網站 timeout 保持最新值；沒有六秒門檻、沒有自動延長或清零。等待另計，三秒加五秒原生期限可能約八秒；瀏覽器排程及網站外部看門狗各自存在，不宣稱端到端期限完全不變。

重新準備不覆寫網站較新的 timeout；同世代換片的 Catalog 等待者也檢查 epoch。起播租期保存唯一 startedAt／deadlineAt，接納結果時檢查絕對期限，恰好三秒及之後的結果不回填；既有候選、bytes、一次預算、足速與退路保持。提前重試正數 timeout 的原限制保持。三頁、詳細狀態按需建立、Native 預設、schema 2 與四鍵均不變。

發行階段採離線驗證交付，當時未開瀏覽器、更新安裝版或恢復歷史窗口；後續新授權的 R1／R2 結果見各節。原 v2.2.7 指定片 86／86 略過是修前證據，不能改寫成修後實測；原始摘要、完整逐筆陣列未保存與清理讀回限制均保留在歷史正文。本版不宣稱已改善實機起播速度或解決多輪換站的全部原因。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10。命令已確認不啟動網站服務。基線原產品套件通過，工具套件初次因沙箱禁止暫存 Git config 寫入失敗；原輸出保留，以正常權限重跑工具套件通過，沒有修改門檻。

**18 套件／1,982 案全通過**，failed／cancelled／skipped／todo 均零；原 1,931 案名稱、kind 與參數展開多重集合無缺漏，新增 51 案。原始結果、環境重跑及案例對照保存在 .work/v228；基線案例 SHA-256 為 884cdfd376204371e9e2bded65a7f19a7177e219b019fe22f6727fcf9f52b66b。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 81 | PASS |
| state | 37 | PASS |
| application | 756 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 65 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 92 | PASS |
| tooling | 201 | PASS |

型別、96 模組架構、格式、文件、封存、git diff --check 及 npm run verify 全部通過；verify 再次通過 1,982 案、兩次一致建置、JavaScript 語法、撤除標記與暫存封裝校驗。沒有本機網站服務或瀏覽器操作，輸出保存在 .work/v228/verify.log。

## 失敗回歸與契約對照

| 項目 | 修前／修後證據 |
| --- | --- |
| 正數 timeout、網站改值與共用等待 | 24 案先行回歸中 21 案失敗，修後全通過；0 與正數在 Native 開／關均使用真實起播、選擇與送出組合 |
| 絕對期限 | 延遲排程下 2,999 ms 對照原本通過，3,000／3,001 ms 原本錯誤接納；修後均符合接納邊界，晚到不新增學習／提交 |
| 同世代換片 | Catalog 舊內容等待者原本仍送出，新增失敗回歸後補 epoch 檢查；Native 按目前限制原樣處理，不套舊歸因 |
| 取消與重新準備 | 並行 Fetch／XHR、單筆 abort、成功／失敗 open、停用、禁止、送出與 probe 例外均收束，原生 send 最多一次 |
| 資格與資源 | 固定、停用、非 GET、非媒體、同步、playurl、影片優先及純音訊保持；沒有新探測或輪次 |
| UI 與其餘功能 | 退役原因移除，原 UI 案轉負向文案檢查；原 1,931 案中其餘有效事件、所有權、恢復、還原、設定及清理斷言保持 |

原案例政策映射見[測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md#v228-正數-xhr-timeout-起播契約)。Node 原生 XHR 替身的送出時間／timeout 及事件紀錄只證明程式契約，不代替瀏覽器計時或安裝實測。

## 安全差異

Codex Security 掃描 174fe7d9-2fba-4fbc-b94d-ecb02a856ac4，固定 ddd41a0..6840815 的七個變更來源／測試檔。能力前置檢查、獨立架構檢查、XHR／量測獨立來源審查及父審查的 UI／測試差異均完成，七檔完整覆蓋；成立漏洞、待釐清候選與未審檔案均零。正式產物已封印並讀回，保存在 Codex Security 工作台：report.md、scan-manifest.json、findings.json、coverage.json、threatmodel.md 與 SARIF。固定掃描快照的舊 timeout 文件敘述已由本版現行指南修正；後續版本與文件維護未改動已掃描的執行期／測試程式。掃描是來源審查，不代替瀏覽器計時或安裝證據。

## 交付與安裝範圍

v2.2.7 五份原件已按位元組搬至 archive/retired/releases/Release/v2.2.7，保留原校驗內容。v2.2.8 腳本 474,008 bytes，SHA-256：`7573766cb33a425a109b5edb2649998e1cf90b6d7f3d8dddf052e338c6bd6027`。五份本機產物已由鎖定工具封裝，公開核對見下節；Release 快照保持封裝時原件，後續結果只追加現行報告。

發行檢查點當時安裝版尚未驗證；使用者更新後的原始觀察見 [R1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v228-r1-正數-timeout-專項2026-11-03)，後續專項通過結果見 [R2](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v228-r2-專項完成2026-11-0304)。各輪指定片 P1／Auto／1 倍、單一 IAB 分頁、窗口及清理時限分別記於對應段落。一般播放正常不代替起播證據；前提不足不改 timeout、重設額度或自動補跑。永久靜音、無網站服務與不要求前景的規則保持。

## 歷史驗證導覽

[v2.2.7 完整正文、R1 與 XHR 調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v227-完整正文保存2026-11-03)；[歷史導覽](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)；目前工作只見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>

舊錨點僅保留導引，原文見上列完整歷史保存。

## 發布後公開核對（2026-11-03）

正式 [v2.2.8 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.8) 已發布，非 draft／prerelease，唯一附件為 BiliCDN_TW.user.js。發行提交與標籤解參照為 b58bad4c72aefa6e090a2e0814f01c86ff58ceba；公開核對當時 main 相同，後續 main 僅維護文件，不移動標籤。

版本附件與公開 latest 均實際下載並與本機逐 bytes 比對：版本 **2.2.8**、**474,008 bytes**、SHA-256 `7573766cb33a425a109b5edb2649998e1cf90b6d7f3d8dddf052e338c6bd6027`，GitHub asset digest 亦一致。核對時間為 Asia/Taipei **22:50:03**；原始公開核對保存在 .work/v228/public-verification.json。

上一版五份原件、完整報告及三份追加日誌前綴均按原始 bytes 核對；本版五份產物、建置來源雜湊及已掃描程式未變亦通過。該次發行核對於文件／封存／差異檢查後提交推送 main，當時尚未進行 v2.2.8 安裝驗收。後續 R1 原始觀察與 R2 通過結果分列下文；發行原件、修前調查限制及歷史停止決策保持，沒有再次升版、封裝或發布。

## v2.2.8 R1 正數 timeout 專項（2026-11-03）

使用者確認已更新並新授權。基準 main 2dca84a；唯一 IAB 背景分頁，指定 BV1tFZZBQE57／P1／Auto／1 倍。自然窗口為 Asia/Taipei **23:27:10.300–23:28:40.300**，完整九十秒；沒有重新安裝、改 timeout、修改設定、重設額度或補跑。工具初次準備早於目標建立時間 23:21:55，採更保守的 23:21 起算／23:36 硬截止，最後三分鐘保留清理；原始前置單調起點未量測。23:30:42 已完成媒體暫停靜音及分頁清理。

**已確認正數 timeout 不再阻擋起播測速，送出邊界保留網站值。逐筆影片／音訊分類證據不足，因此不宣稱本輪全部專項通過，也沒有確認產品 FAIL。**

| 項目 | 結果與直接證據 |
| --- | --- |
| 安裝身分 | PASS：Tampermonkey 5.5.1／2.2.8，已載入完整本體與發行原件逐字元一致，474,008 bytes／SHA-256 7573766cb33a425a109b5edb2649998e1cf90b6d7f3d8dddf052e338c6bd6027；RuntimeController、ControlCenter、TransportAdapter 各一，Fetch／XHR hooks installed |
| 正數 timeout 起播接線 | PASS：api-xhr-1 為合格非同步媒體 GET，timeout 10,000 ms，23:27:11.941 進入 prepareStartup；下一毫秒保留唯一窗口，啟動三個候選。api-xhr-9 的 13,000 ms 請求加入同一窗口，未另開輪次 |
| 起播結果與有界等待 | PASS：唯一輪次 elapsedMs=3,002，deadline 收束；兩個有效 206 結果均未達當時 29.1070725 Mbps 需求，選最快有效 aliov，result=insufficient。此為正常不足速選擇，不是測速未啟動 |
| 等待後送出及 timeout | PASS（程式送出邊界）：api-xhr-9 於 23:27:13.995 進入、23:27:14.947 到原生 send 呼叫邊界，等待 952 ms，13,000→13,000 ms，目標 aliov。118 筆可配對媒體請求全部保持值、無重複原生 send 觀察；119 筆媒體入口均為正數 |
| 逐筆影片歸因 | 證據不足：觀察器錯讀 meta.applied.kind，正確欄位應為 meta.applied.context.kind；逐筆均 null。影片優先程式契約、4K Auto 畫面及影音回應可支持流程判讀，但不冒充本輪直接記錄的逐筆 video 標籤 |
| 真正原生 timeout 到期與動態改值 | 未執行：本輪不修改網站 timeout，不以送出前讀值宣稱已驗證原生計時起點、到期事件或全部網站改值交錯 |
| 清理 | PASS：七個不暫停觀察點移除、Debugger 停用、物件群組與記憶體 registry 清除；真正媒體 paused=true／muted=true／rate=1，唯一自有分頁關閉後 IAB 零分頁。無自有計時器、攔截或訂閱；設定與初讀一致，合法自然學習保留 |

本輪候選依序為 upos-sz-mirroraliov.bilivideo.com、upos-sz-mirrorali.bilivideo.com、upos-sz-mirrorali02.bilivideo.com，每個上限 512 KiB。期限前接納 aliov 的 524,288 bytes／187 ms／保守 22.4294 Mbps，及 ali 的 524,288 bytes／606 ms／6.9213 Mbps；ali02 沒有本輪接納結果，不能推定已全面故障。已選主機仍不代表所有後續實際回應都由它提供。

觀察記錄 405 列，容量 10,000，dropped=0，條件在固定截止後不再追加。完整逐筆已保存於 .work/iab-testing/2026-11-03-v2.2.8-2dca84a-r1 的 FIRST.json、WINDOW.json、TIMELINE.jsonl、PAIRS.json、SUMMARY.json、IDENTITY.json、BODY.json 及 CLEANUP.json。第一批約在窗口第 69 秒落地，後續完整批落地；並非每次讀取都立即寫檔，原始工具輸出亦保留。原生送出觀察點位於 Reflect.apply(originalSend) 前，不是獨立 Chrome Network 確認。api-xhr-1 沒有原生 send 觀察；未設 abort 觀察，取消原因未確認，不能歸因產品錯誤。

導覽後立即真正靜音並讀回；後續讀回及清理均 muted=true，沒有連續媒體採樣，不宣稱完整無卡頓或逐時刻靜音證明。沒有把播放進度當起播取證替代。原設定 considerNativeSources=false、earlyRetryEnabled=false、無固定主機、未停用，均沿用使用者現況，未為測試改值。

準備階段的導覽前觀察組合兩次遭自動審查拒絕，工具將「非必要的起播前靜音」誤讀成禁止導覽前觀察；收到使用者對限定操作的明確批准後才續行。Page.addScriptToEvaluateOnNewDocument 當次回報不支援，未使用；改用已批准、工具支援的不暫停條件斷點，只在記憶體記錄去敏數字及主機，不呼叫產品命令，不保存簽名網址。這些觀察仍有時序開銷，非零干擾量測。已結案，不自行新增窗口；本次只更新文件，不升版、不封裝、不重新發布。

## v2.2.8 R2 專項完成（2026-11-03／04）

使用者新設「允許你窮盡一切手段完成所有驗收項目」目標，補足本版缺口；不恢復歷史矩陣。基準 main 84f24a6，產品、測試與發行原件均未改。唯一背景 IAB／Tampermonkey，指定 BV1tFZZBQE57／P1／Auto／1 倍，沿用使用者設定 considerNativeSources=false、earlyRetryEnabled=false、未停用、無固定主機。

**本版專項完成：五項安裝行為、一項清理，以及兩組共六案原生 API 校準均 PASS。** 原 1,982 案離線與安全結果沿用未變產品的既有證據，不宣稱此次重跑。R1 原判定保留，以本節新增直接證據關閉逐筆影片分類及原生 API 缺口；不將安裝行為、官方原生校準及一般效用混為同一結果。

| ID／層級 | 預期與實際證據 | 結果 |
| --- | --- | --- |
| R2-I1／I 身分 | Tampermonkey 5.5.1／2.2.8；完整已載入本體與 474,008 bytes 發行原件完全相同、SHA-256 7573766cb33a425a109b5edb2649998e1cf90b6d7f3d8dddf052e338c6bd6027；Runtime、ControlCenter、Transport 各一，兩種 hooks installed | PASS |
| R2-I2／I 影片起播 | api-xhr-1 明確為 video／非同步 GET／10,000 ms，23:40:08.227 進入 prepareStartup；下一毫秒保留 video 窗口，三個候選與探測也均為 video | PASS |
| R2-I3／I 共用窗口與結果 | api-xhr-9 為 video／13,000 ms，23:40:10.283 加入同輪。唯一保留、三個探測、唯一結果，elapsedMs=3,001，未因後來請求另開三秒；選最快有效 ali，result=insufficient | PASS |
| R2-I4／I 值保持與真正送出 | api-xhr-9 於 23:40:10.282 進入、23:40:11.234 原生 send 返回並 accepted=true，等待 952 ms；入口、送出與接受均 13,000 ms。23:40:11.316 收到可信 load／206／10,313 bytes。69 筆配對媒體請求全部保持 timeout、全部原生接受，無重複送出 | PASS |
| R2-I5／I 取消與影音隔離 | 首筆影片於等待 2,054 ms 後由頁面側呼叫 abort，timeout 仍為 10,000；整窗未原生送出或復活。另一影片繼續共用窗口。首筆 audio 不佔影片窗口，原生接受後有可信 206；全窗 35 video＋35 audio 明確分類，只有兩筆影片進入 gate | PASS |
| R2-E1／E 原生事件 | 同一 IAB 執行官方 WPT aborted 三案：open 後未 send、timeout=2,000，5,000 ms 檢查無終止事件；send 後立即 abort；設定 5,000 ms 後 abort 前已觸發 2,000 ms 原生 timeout。harness OK／3 Pass／pending=0 | PASS |
| R2-E2／E 動態期限 | 官方 WPT overridesexpires 三案：完成後改短不重啟；5,000 ms 初值、send 後 2,000 ms 改為已過期的 1,100 ms，觸發 timeout；已 timeout 後再改值不重啟。harness OK／3 Pass／pending=0，支持改值仍相對原 fetching 起點而非重新計時 | PASS |
| R2-C1／I＋E 清理 | 安裝觀察十點、物件群組、Debugger、registry、媒體 timer／MutationObserver 均釋放；真正媒體 paused=true／muted=true／rate=1，設定未改。最後官方頁關閉後 IAB 零自有分頁，無 Fetch 攔截 | PASS |

### R2 窗口、候選與證據

安裝階段 T0 為 2026-11-03 Asia/Taipei **23:37:44.039**，並保存單調值 936582.2839 ms；硬截止 23:52:44.039、最後三分鐘保留清理。唯一自然窗口 **23:40:07.504–23:41:37.504**，九十秒，511 列／容量 20,000／dropped=0。媒體靜音讀回始於 23:40:08.337，當時 paused=true；後續九十筆一秒採樣均 muted=true，最大間隔 1,234 ms。23:42:16.635 已暫停媒體並完成安裝觀察清理；初次載入至靜音讀回不冒稱全程無聲，不以此窗口證明完整無卡頓效用。

候選為 upos-sz-mirrorali.bilivideo.com、upos-tf-all-tx.bilivideo.com、upos-sz-mirrorali02.bilivideo.com，各設定 512 KiB 上限；一期仍只有三個。接納 ali 的 4.7074 Mbps 與 tx 的 2.2122 Mbps 有效 206，均低於本輪 29.1070725 Mbps 需求，因此不足速選擇 ali；ali02 無期限內接納結果。這不是增加探測或調整來源以製造通過，速度也不是穩定頻寬保證。

本輪 I 的成功鏈是 **video／正數 timeout → 共用測速與結果 → 同一請求的原生 send 接受 → 可信 206**，不是只有送出前 logpoint 或計畫主機。觀察修正為 meta.applied.context.kind；保留已讀來源的完整本體比對。紀錄只含去敏 ID、數值、分類及主機，不保存簽名 URL、路徑、查詢、憑證或播放器物件。FIRST.json 每次讀取後即落地，最終 WINDOW.json／TIMELINE.jsonl 保存整窗；SUMMARY.json、PAIRS.json、IDENTITY.json、I-CLEANUP.json 及 CLEANUP.json 位於 .work/iab-testing/2026-11-03-v2.2.8-84f24a6-r2。

### 原生校準與工具限制

本機 HTML 被工具 URL 政策阻擋，沒有透過 CDP 重載、代理、本機服務或其他瀏覽器繞過；合成頁與其攔截從未執行。改用現成官方 [WPT aborted](https://wpt.live/xhr/xmlhttprequest-timeout-aborted.html) 與 [WPT overridesexpires](https://wpt.live/xhr/xmlhttprequest-timeout-overridesexpires.html)，先閱讀實際來源與參數。它們是 **E 原生 API 校準**，不是產品 S 隔離或 Tampermonkey I 安裝驗收；產品接線使用上列真實 I 證據，複雜重入、改值／重用交錯使用原有 N 契約，不修改網站 timeout 製造條件。

首個官方 overrides 導覽工具耗時 **957.3294 秒**，返回已超過前階段硬截止；停止新增工作並清理。停止時頁面雖顯示 3 Pass，當時新掛回呼已太晚，沒有可證明在截止內的完成時間；保留 WPT-STOP.json，**不計入有期限的產品窗口或上述六案通過數**。此工具延遲不否定早已在期限內完成的安裝證據。

剩餘兩組未測原生案例另依新自主目標建立獨立有界校準階段：2026-11-04 **00:03:41.477–00:06:16.614**，單調耗時約 155.137 秒；固定十分鐘、最後三分鐘清理，單次工具呼叫另設十秒期限。兩組均完整讀得 harness OK／3 Pass，保存 WPT-ABORTED.json、WPT-EXPIRES.json 及對應畫面後關閉，沒有重跑已通過的影片或官方案例。這不是拼接兩個影片窗口。

準備保存時自動審查要求縮小執行期快照，改為明確白名單數值與有界主機後通過；沒有持久化被拒的完整物件。所有限制、超時及原 R1 不足均保留，不把工具成敗當成播放產品的判定。此次僅更新現行結果與方法文件；不升版、不封裝、不發布、不改版本標籤。


## v2.2.9 完整正文保存（2026-11-05）

現行結果見[最新版報告](../../../docs/TEST_REPORT.md)；以下原始完整正文包含當時全部限制，不回寫。

# BiliCDN_TW v2.2.9 完整驗證報告

日期：2026-11-05（Asia/Taipei）。以 304c631 為基準，修正傳輸與探測單調計時、清理前凍結、有效 bytes 核對，以及實際倍率／快照年齡與播放事實失效；保留原選路與 Catalog-only 起播早放政策。

## 驗收結論

本版採離線驗證交付；十八套件／2,021 案通過，failed／cancelled／skipped／todo 均零。安裝版、來源隔離與實機效益未測，不啟動瀏覽器、不恢復已停止窗口。型別、架構、完整測試、唯讀格式、文件、封存、git diff --check 與 verify 已通過。兩次建置、語法及暫存封裝校驗通過；公開交付核對在發布後追加。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10，命令確認不啟動網站服務。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 81 | PASS |
| state | 42 | PASS |
| application | 771 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 92 | PASS |
| tooling | 201 | PASS |

原 1,982 案名稱、kind 與參數展開以多重集合核對，政策差異見[測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md)。新增案例只補充契約，不刪除原有效斷言。原始結果及失敗回歸保存在本機 .work/v229，不作正式工具輸入。

## 模型與誤差界線

[固定數字模型](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/evaluation/README.md#選路模型對照) 區分量測語意、快照年齡、表示與服務情境。獨立算式一致只證明實作計算，合成 Auto、FPS、VBR 或交接成本不是現場參數，也不是未來分位數保證。舊探索性資料未取得獨立核對的部分保持未知。

## 安全差異

Codex Security 掃描 5bb8484b-8697-46b3-bc49-559e32fea3a0，固定提交範圍及逐檔審查結果由工作台管理。能力前置檢查及全部變更來源／測試／工具的獨立來源審查已完成，成立漏洞、未結候選與未審檔案均零；正式產物已封印並讀回。來源掃描不代替原生瀏覽器計時或安裝證據。

## 交付與安裝範圍

前版 v2.2.8 五份原件按原始位元組封存並核對 SHA-256；本版腳本 485880 bytes；SHA-256：`ed2e5cd6f9959b49ed588118d52c7d8c5b3229e50d82ebc86442fadda75df6bf`。五項本機產物按鎖定工具封裝，公開 main／標籤／唯一腳本附件／latest 核對於發布後追加，發行快照不回寫。不改使用者 Native 預設、既有布林值、schema 2、四鍵或三頁操作。沒有新增診斷、原線對照、掉幀收集、剪貼簿、探測或恢復額度。

## 歷史驗證導覽

2026-11-05 公開交付核對：main 與 v2.2.9 均為 7ddae23e68361884e9709e3d82af31560e18675e；GitHub 正式 Release 只有 BiliCDN_TW.user.js。附件及公開 latest 皆為 2.2.9／485,880 bytes，SHA-256：`ed2e5cd6f9959b49ed588118d52c7d8c5b3229e50d82ebc86442fadda75df6bf`，與本機原件一致。v2.2.9 離線交付完成；安裝版未測。後續文件提交不移動標籤。

[v2.2.8 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v228-完整正文保存2026-11-05)，含原先已批准驗收及限制；[研究與執行計畫](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/MEASUREMENT_ROUTING_OPTIMIZATION_v2.2.9-v2.2.10_2026-11-05.md)。目前工作只見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v228-正數-xhr-timeout-起播修復驗證"></a>
<a name="修復結果與證據邊界"></a>
<a name="失敗回歸與契約對照"></a>
<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>
<a name="v228-r1-正數-timeout-專項2026-11-03"></a>
<a name="v228-r2-專項完成2026-11-0304"></a>
<a name="r2-窗口候選與證據"></a>
<a name="原生校準與工具限制"></a>

舊錨點僅保留相容導引，原文見上列歷史保存。

## v2.2.10 發布後補驗導引（2026-11-05）

R1／R2／R3 原始判定保留於現行 [TEST_REPORT](../../../docs/TEST_REPORT.md#v2210-r1-安裝版驗收2026-11-05)。新授權 R3 的播放／UI 與 R4 的正數 timeout 結果另見 [R4 銜接紀錄](../../../docs/TEST_REPORT.md#v2210-r4-正數-timeout-專項2026-11-05)，不回寫各輪原始限制或發行時點狀態。

使用者後續授權將上述本機紀錄提交推送 main；[2026-11-05 文件一致性核對](DOC_MAINTENANCE_HISTORY.md#v2210-驗收通過狀態一致性核對2026-11-05) 保存此次交付範圍。各輪原始限制與原先只存本機的時點敘述仍保留，不表示已發布快照同步改寫。

## v2.2.10 熔斷研究導引（2026-11-05）

後續[熔斷研究](CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#研究結論) 只分析現況與候選政策。來源隔離遇到協定限制，相依安裝自然觀察未啟動；不改判既有驗收，也不將離線模型寫成新的安裝證據。原始執行限制、數字索引及後續建議由單一研究報告保存，目前工作狀態由 [TODO](../../../docs/TODO.md) 維護。


## v2.2.10 完整正文保存（2026-11-06）

以下原始完整正文包含 R1–R4、原始判定、方法限制與已通過結論；現行結果見[最新版報告](../../../docs/TEST_REPORT.md)。

# BiliCDN_TW v2.2.10 完整驗證報告

日期：2026-11-05（Asia/Taipei）。沿用 v2.2.9 的量測與時間修正，完成相同量測語意估計、足速候選跨組完成排序、所有合法模式首個足速早放，以及含兩秒交接預算的提前重試；保留網站 timeout、唯一控制所有者與既有資源上限。

## 驗收結論

本版採離線驗證交付；十八套件／2,048 案通過，failed／cancelled／skipped／todo 均零。發行時安裝版、來源隔離與實機效益未測；發布後新授權 R3／R4 已完成本次基本播放、UI 及正數 timeout 補驗，方法偏差與結果見下節，不等於完成實機效益校準或歷史矩陣。本版型別、架構、完整測試、唯讀格式、文件、封存、git diff --check 及最終 verify 已通過；兩次建置、語法與暫存封裝校驗一致。兩份安全差異已封印；公開交付核對在發布後追加。

**v2.2.10 本次安裝驗收通過並清理完成。** 依據為 [R3 的 I1／I2／U0／U1](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2210-r3-補驗2026-11-05) 及 [R4 的 T0／Z0](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2210-r4-正數-timeout-專項2026-11-05)；各輪原始 PASS、INVALID、未執行／未驗證與限制仍按原輪次閱讀。未按十秒落地及採樣粒度限制保留，不宣稱整套取證方法、所有影片／模式或實機效益校準通過。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10，命令確認不啟動網站服務。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 97 | PASS |
| state | 42 | PASS |
| application | 780 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 92 | PASS |
| tooling | 203 | PASS |

原 1,982 案名稱、kind 與參數展開以多重集合核對，政策差異見[測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md)。新增案例只補充契約，不刪除原有效斷言。原始結果及失敗回歸保存在本機 .work/v229，不作正式工具輸入。

## 模型與誤差界線

[固定數字模型](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/evaluation/README.md#選路模型對照) 區分量測語意、快照年齡、表示與服務情境。獨立算式一致只證明實作計算，合成 Auto、FPS、VBR 或交接成本不是現場參數，也不是未來分位數保證。舊探索性資料未取得獨立核對的部分保持未知。

## 七步交付對照

| 步驟 | 實作及正式證據 |
| --- | --- |
| ① 基線與身分 | 304c631／原 1,982 案；研究獨立提交 eae7840；資料字典與停止狀態保留 |
| ② 量測方法 | v2.2.9 單調時鐘、清理前凍結、實收量與可見標頭核對、timingBasis；合法可達性與速度分離 |
| ③ 播放期限 | 實際倍率／連續緩衝與單調年齡，兩秒邊界及 Observer 失效通知；v2.2.9 已獨立發布並公開核對 |
| ④ 估計校準 | 相同語意近期樣本；十六個固定合成場景，預測只用送出前完成資料，原 EWMA 與數值保持 |
| ⑤ 起播 | 所有三種合法來源、開關關閉、當前倍率需求、唯一期限、取消及晚到最快結果均有回歸 |
| ⑥ 選路與重試 | 足速跨充分程度完成比較／整組退回；兩秒交接、完整重送、剩餘 bytes 與失敗重選提示 |
| ⑦ 驗證與交付 | 兩版各自完整離線、安全、封裝與公開核對；安裝版均另案 |

原 1,982 案及 v2.2.9 新增的 39 案完整保留；v2.2.10 再加 27 案，共 2,048。補充回歸先確認缺提示時會選較差的本文期限，再修正三個失敗入口；初次前置修訂未完整的試作輸出不作有效失敗證據。

## 固定合成對照與取捨

輸入 SHA-256：`e6523280ae5214137a99434f65fbea37a8c3c76dc972c70a0a205237e33dc5a2`。十六場景、各版十四筆可計誤差的預測；各有一筆選中服務未知，取消／未完成為零，未選來源缺值不列失敗。

| 指標 | 固定 v2.2.8 政策 | 本版政策 |
| --- | ---: | ---: |
| 平均絕對誤差 | 1,591.732 ms | 1,592.713 ms |
| 期限誤判 | 4 | 3 |
| 全模式早放算例等待 | 3,000 ms | 800 ms |

早放算例會選到足夠快但非整輪最快的路線；等待、各主機未來供片、下載、換站及表示軌跡均逐案輸出。兩秒交接算例將原可重試改為拒絕：這是已批准的保守取捨，並不保證停滯更少。探測部分下載用線性交付假設，三候選／每候選 256 KiB 上限相同；恢復未模擬，重載零是建模設定。Auto／4K／60000÷1001 FPS／VBR 僅為明列的外生壓力輸入，沒有還原網站閉環或解碼服務率。

既有六情境 `evaluate:early-retry` 另行執行為有效 **效用 FAIL**：不能滿足所有慢場景都改善及所有正常場景都不介入；原程式退出碼 1 與逐案結果保留，不更改舊效用門檻或稱作 PASS。它的「所有慢場景均介入改善」與本次明確採用的兩秒保守抑制不同；此結果列為效益限制，不冒充離線功能／安全契約失敗或已完成實機校準。完整測試、verify 與安全仍須獨立通過。

## 安全差異

Codex Security 掃描 68d06a33-f3d7-45a7-8eb9-abfe49533867，固定提交範圍及逐檔審查結果由工作台管理。前置檢查及固定 41763c5..faf9b1a 的 32 個來源／測試／工具全部審查，成立漏洞與未結項目零；補充掃描 68060141-20da-4e0b-b08c-4500d59dbc26 固定 faf9b1a..f9157f3 四檔，核對失敗重選提示及有效斷言補強，同樣無成立項目。兩份正式產物已封印並讀回。來源掃描不代替瀏覽器計時或安裝證據。

## 交付與安裝範圍

前版 v2.2.9 五份原件按原始位元組封存並核對 SHA-256；本版腳本 488579 bytes；SHA-256：`361b8d22a3b62b72fc671e3c440b4b089e8d3cc96a77050baf011b2b7aa5812f`。五項本機產物按鎖定工具封裝，公開 main／標籤／唯一腳本附件／latest 核對於發布後追加，發行快照不回寫。不改使用者 Native 預設、既有布林值、schema 2、四鍵或三頁操作。沒有新增診斷、原線對照、掉幀收集、剪貼簿、探測或恢復額度。

## 公開交付核對

2026-11-05 公開核對：main／v2.2.10 發行提交為 18b9cc90bd31e4f6ee4467a80f52b4562a30c7aa；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.10) 只有 BiliCDN_TW.user.js。版本附件與公開 latest 皆為 2.2.10／488,579 bytes，SHA-256：`361b8d22a3b62b72fc671e3c440b4b089e8d3cc96a77050baf011b2b7aa5812f`，與本機五項封裝一致。後續文件提交只前進 main，不移動 v2.2.10 標籤。

v2.2.9 已先完成獨立發布核對，原發行提交 7ddae23、485,880 bytes／ed2e5cd6f9959b49ed588118d52c7d8c5b3229e50d82ebc86442fadda75df6bf；五份原件與完整報告保留於前版封存。兩批離線交付完成。R1 當時只完成部分安裝身分與觀察；後續基本播放、UI 與正數 timeout 的完成範圍以本報告驗收結論及 R3／R4 為準，原生計時的完整校準與實際效益仍未成立。

## 歷史驗證導覽

[v2.2.9 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v229-完整正文保存2026-11-05)，含原先已批准驗收及限制；[研究與執行計畫](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/MEASUREMENT_ROUTING_OPTIMIZATION_v2.2.9-v2.2.10_2026-11-05.md)。目前工作只見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v229-完整驗證報告"></a>
<a name="bilicdn_tw-v228-正數-xhr-timeout-起播修復驗證"></a>
<a name="修復結果與證據邊界"></a>
<a name="失敗回歸與契約對照"></a>
<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>
<a name="v228-r1-正數-timeout-專項2026-11-03"></a>
<a name="v228-r2-專項完成2026-11-0304"></a>
<a name="r2-窗口候選與證據"></a>
<a name="原生校準與工具限制"></a>

舊錨點僅保留相容導引，原文見上列歷史保存。

## v2.2.10 R4 正數 timeout 專項（2026-11-05）

**T0 PASS、清理 PASS；連同 R3，完成本次要求的播放、UI 與正數 timeout 補驗。** R4 只補 T0，沒有重測已通過項目。R3 的未驗證及 R1／R2 原判定保持，以本輪新證據銜接。

使用者明確批准最多十五分鐘、最後五分鐘清理的新輪次。21:58:23.146 起計，清理預留起點 22:08:23.146、硬截止 22:13:23.146；22:05:24.521 已關閉唯一自有分頁並讀回 IAB 清單為零，總計約七分一秒。先在首頁準備，再導覽指定 BV1tFZZBQE57／P1／Auto 一次，立即將真正 VIDEO 靜音並讀回；實際倍率 1，未更動設定或網站 timeout。初次建頁批次因沒有強制檢查空分頁前提而遭自動審查拒絕，改為先確認 IAB 清單零個才建立，安全檢查通過後繼續。

| 證據 | 結果 |
| --- | --- |
| 本文件身分 | v2.2.10 完整本體匹配 488,579 bytes 發行檔；Tampermonkey 5.5.1，Runtime／ControlCenter／TransportAdapter 各一個，Fetch／XHR installed。實際來源名稱與包裝一行偏移成立，十個觀察點均解析到預備行號。 |
| 唯一起播窗口 | 一次影片窗口，三個 Catalog 候選 mirrorali／mirrorbos／mirrorcos；各 512 KiB 上限，三個有效 HTTP 206 探測。需求約 29.107 Mbps，各候選未達足速，選定最快有效 mirrorali；不足速結果不妨礙證明起播測速有執行。 |
| 同請求配對 | api-xhr-9：video、非同步 GET、非 playurl，入口及 gate 均為 13,000 ms；gate 後等候本輪結果，原生送出及 accepted 仍為 13,000 ms；其後 trusted load／success／HTTP 206，10,313 bytes。只有一次原生送出紀錄。 |
| 相對時序 | 以紀錄器起點計：入口 2785.5 ms、gate 2786.4 ms、測速結果 3550.5 ms、send 3553.4 ms、accepted 3553.5 ms、成功終止 3680.1 ms。該等待者加入已開始的共用窗口，等待約 767.9 ms；整輪耗時不能與此等待者耗時混為一談。 |
| 有界資料 | 原九十秒收集範圍中 519 筆、序號完整連續、overflow=0／errors=0，所有列均在原截止前。沒有依賴整站 Network 完整性。 |
| 清理 | 設定前後逐值相同、倍率仍為 1；真正媒體 paused=true／muted=true，移除所有自有觀察點、兩處暫存屬性及物件群，解除 Debugger，分頁清單零個；未建立攔截或計時器。 |

本輪工具限制：Tampermonkey 的詞法 globalThis 暫存與 Runtime 預設／指定執行環境的 globalThis 讀值不同，最初直接讀回為空。後續在同一自然請求的非暫停觀察點，將原來已收集的去敏數字轉交到 document 自有暫存屬性，成功完整取回，並於清理中核對原作用域及 document 屬性皆刪除。這是既有資料取回，沒有重啟起播或重設收集截止。原定每十秒落地未達成，已列為方法偏差；原有完整連續的有界紀錄可支持上述單一請求配對，不能宣稱十秒排空方法已通過。暫存觀察語句有時序開銷，這些耗時不作效能校準或選路收益結論。

獨立離線稽核核對來源身分、序號、窗口、候選、同請求 timeout／終止、設定及清理，結果保存本機 `.work/iab-testing/2026-11-05-v2.2.10-9f150a8-R4/AUDIT.json`；其他去敏原件包含 PREPARE、SOURCE、IDENTITY、RECOVERED、PAIRS、T0_EVIDENCE、CLEANUP、CLOSED 與暫停截圖。沒有保存簽名 URL 或播放器／核心物件。此結果只證明本片本輪的自然正數 timeout 請求；不外推為所有影片、XHR timeout 數值或完整模型效用驗證。產品、正式測試、版本及 Release 不變，不提交推送或發布。

## v2.2.10 R3 補驗（2026-11-05）

**一般播放與 UI 補驗通過；T0 正數 timeout 未驗證，因此整輪未全部通過。** R1／R2 原判定保留。本輪由主代理操作，實際 inventory 有 IAB 且成功建立唯一自有分頁，不能將 R2 子代理的限制推論為所有代理不可用，也不能據此推定當時差異的根因。

能力檢查起點為 21:29:30.022，清理預留起點 21:54:30.022、硬截止 21:59:30.022；21:47:09 已取得暫停靜音及倍率復原讀回，隨後關閉分頁並核對 IAB 清單為空，早於清理預留起點。固定 BV1tFZZBQE57／P1／Auto，只導覽一次；網站從既有播放位置接續，未強制畫質、重設預算或重新整理。沒有要求前景、外部瀏覽器或本機網站服務。

| ID | 結果 | 證據及限制 |
| --- | --- | --- |
| 身分前置 | PASS | 本文件完整本體與 488,579 bytes 發行檔逐字一致；Tampermonkey 5.5.1／2.2.10，Runtime／ControlCenter／TransportAdapter 各一個，Fetch／XHR installed。 |
| I1 | PASS | 21:35:43.592 起九十秒；90 筆窗內樣本及獨立邊界，前進 89.999314 秒，最大間隔 1008.5 ms，截止晚 0.6 ms；倍率 1、靜音保持，未採樣到暫停、尋位、錯誤或連續兩秒無進度。 |
| I2 | PASS | 網站正常選單切至 2 倍並讀回；21:41:07.829 起九十秒，前進 179.996559 秒，最大間隔 1008.4 ms，截止晚 0.7 ms；90 筆窗內樣本及獨立邊界，未採樣到上述異常，總覽顯示按 2 倍速折算。 |
| U0 | PASS | 正常設定→更多播放設定→產品入口；總覽、CDN、播放設定切換，詳細文字展開／收起、關閉／重開成立。Native 原有 false、固定主機空值及倍率提示與讀模型相符；未逐欄凍結動態吞吐數字做同時點精度校準。 |
| U1 | PASS | 播放窗口結束後，提前放行 true→false；關閉重開仍 false，再復原 true 並讀回。其餘設定值保持，正常保存使 updatedAt 更新。 |
| T0 | 未驗證 | 預設來源 regex 使用 BiliCDN，但實際來源名稱為 Bilibili-CDN；十個非暫停條件斷點均未命中，沒有逐請求 timeout 配對。這是本輪觀察準備失誤，不是產品失敗或 IAB 不可用；未刷新補造起播，已移除全部觀察點。 |
| Z0 | PASS | 提前放行恢復 true、倍率恢復 1，真正 VIDEO paused=true／muted=true；兩個採樣器 dispose，registry 為空，解除 Debugger、釋放物件群並關閉唯一自有分頁，IAB 清單空。 |

操作方法修正：網站需點擊「更多播放設定」才讓產品入口實際可命中；AX 樹沒有呈現控制中心的封閉 Shadow DOM，曾造成操作者誤判尚未開啟。後續以畫面及 CDP 唯讀 DOM 交叉確認，依當前 box model 執行可信滑鼠輸入。沒有呼叫產品 show／命令、改樣式或偽造事件。截圖與 CSS 座標有差異，開關操作以 DOM 實際位置與保存值核對，不能只相信舊截圖座標。

採樣器先通過七組離線檢查，再取得本輪真實 IAB 邊界。完整性容差為最大缺口 1.5 秒／截止晚到 1 秒，兩窗均零溢位。每批保存完整有界累積數據，實際工具取回間隔不全符合原定十秒；窗內資料與自動終點沒有因此缺失，但不宣稱嚴格十秒落地已達成。暫停、尋位等以每秒狀態讀值核對，未建完整事件歷程，不能排除樣本間短暫事件。兩窗實際尺寸為 1280×720；Auto 畫質未強制，不外推為所有 4K／8K 場景通過。

私有證據位於 `.work/iab-testing/2026-11-05-v2.2.10-9f150a8-R3/`，包含離線檢查、來源身分、I1／I2 數字、UI 截圖、設定切換／重開／復原、詳細文字及清理。沒有輸出簽名 URL 或核心物件。本輪不再追加窗口；剩餘 T0 需要先修正來源匹配及可靠預備方式，另行取得新輪次授權。本次只更新本機紀錄，產品、正式測試、版本及 Release 不變，不提交推送或發布。

## v2.2.10 R1 安裝版驗收（2026-11-05）

**本輪已結案，核心驗收未完成；沒有確認產品 FAIL。** 有效的一般播放及身分結果保留，不能用無效窗口或 Network 缺口概括否定。

T0 02:06:07，觀察截止 02:21:07，硬截止 02:26:07；清理 02:22:30.109 完成。工具純執行／等待與各前置步驟未獨立計時；能力確認與完整安裝身分分開，後者占用主要觀察時段。固定指定片 P1／Auto／1、2 倍各九十秒；沒有換片、重載、預算重設、故障注入或無效重跑。

| ID | 範圍 | 結果 | 原因及證據界線 |
| --- | --- | --- | --- |
| E0 | 工具能力 | PASS | 本輪 IAB Runtime／Debugger／Network 可用；未使用外部瀏覽器或本機網站服務。 |
| I0 | 完整安裝身分 | PASS | 488,579 bytes 完整本體 SHA-256 匹配；Tampermonkey 5.5.1／腳本 2.2.10，Runtime／ControlCenter 各一個，Fetch／XHR installed。 |
| I1 | Auto 1 倍九十秒窗口 | INVALID | 未先建立有界採樣及自動終點；02:18:36.614 開始，預定 02:20:06.614，實際後讀 02:20:19.496，晚 12.882 秒。不能補算完整九十秒窗口。 |
| I2 | Auto 2 倍九十秒窗口 | 未執行 | 身分與入口操作占用時間，剩餘時間不足在固定清理時段前完成，不縮短或追加。 |
| U0 | 三頁、開關與倍率更新 | 未執行 | 控制中心入口未有效開啟；網站選單祖先 opacity=0／pointer-events=none，滑鼠及鍵盤嘗試未成功。尚未確認產品缺陷，未直接呼叫 show 或偽造可信事件。 |
| G0 | 獨立一般播放讀值 | PASS | Auto 3840×2160、1 倍、靜音；兩次讀值影片時間 1449.188907→1551.648470，總影格 31334→37476。只證明進度成立，不替代 I1 或連續無停頓判定。 |
| N0 | 獨立容量快照讀值 | PASS | 合法當前快照有吞吐與完成估計，後讀亦更新；只證明唯讀模型數值，沒有證明畫面、樣本精度或實機效益。 |
| S0 | 本輪起播提前放行 | 證據不足 | 當前 Catalog-only、早放開啟，起播三候選／adequate／measured／1524 ms；未取得足夠的逐結果時間與需求前提，不判早放 PASS 或 FAIL；Native 其餘模式未測。 |
| T0 | 正數 XHR timeout 與完整請求時序 | INVALID | 身分及入口操作期間未及時排空游標，Network truncated=true；沒有保存每筆原生送出前後 timeout，不否定一般播放。 |
| M0 | 完成估計語意、樣本時效與倍率配對 | 證據不足 | 快照有數字，但缺逐請求計時／大小／表示配對；二倍未測，不以快照數字冒稱公式或過期邊界實測通過。 |
| Z0 | 清理 | PASS | 02:22:30.109 真正 VIDEO paused=true、muted=true、rate=1；解除 Debugger／Network，釋放物件群與 REPL 引用、關閉唯一自有分頁，剩零個。沒有攔截、注入觀察器或設定改值。 |

原設定 disabled=false／Native=false／early=true／fixed=null 保持；Native=false 是原有布林，不是新預設變更。起播選定 mirroraliov；後來兩筆合法容量快照分別為 tf-all-tx 12.815 Mbps／1604.4 ms，以及 mirroraliov 566.366 Mbps／34.635 ms，不能把數字當作主動測速結果、真實容量校準或節點優劣證明。

本輪執行缺口：未先建立九十秒有界採樣與截止，且身分／入口操作期間未及時排空事件。這些是驗收執行問題，並非已確認腳本故障。後續若重新驗收，須另案凍結新期限及案例，先完成穩定入口與有界記錄；本輪不自動補跑。

證據保存於本機忽略目錄 `.work/iab-testing/2026-11-05-v2.2.10-9f150a8-R1/`，含 BASELINE、CASES、EVIDENCE、CLEANUP、REPORT 與暫停靜音截圖。公開文件只保存此去敏摘要；原始簽名 URL、完整網路內容、播放器／核心物件未寫入證據。

## v2.2.10 R2 補驗能力確認（2026-11-05）

使用者明確要求新目標完成尚未通過的驗收，並指定嘗試 GPT-6.1 Terra 執行瀏覽器操作；本次實際以 `gpt-6.1-terra`／high 啟動操作者。**目標尚未達成：IAB 當次不可用，四項補驗均未執行；沒有新的產品 PASS 或 FAIL。** R1 的 I0／G0／N0／Z0 原結果保留，沒有重測或改判。

本輪預定指定片 P1／Auto，1 倍、2 倍各一個完整九十秒窗口，以及三頁操作、自然正數 XHR timeout 的起播與原值保持。先完成可信入口及有自動截止的採樣校準，才啟動窗口；不以內部 `show()`、合成可信事件或修改 timeout／預算取代正常操作。範圍不包含重開早放全模式矩陣、完整完成模型校準或歷史故障案例。

首次 `getState()` 返回後立即取樣的近似 T0 為 21:02:02.675 +08:00，主機單調讀值 68,331,967.136 ms；這不是呼叫瞬間的精確 T0，也未與頁面時鐘相減。預定上限二十五分鐘，前七分鐘方法／身分、接續最多十三分鐘觀察、最後五分鐘清理。實際在前置能力確認即停止，沒有播放窗口或觀察時間；純工具執行／等待分界未另量測。

| ID | 本次補驗範圍 | 結果 | 實際證據與限制 |
| --- | --- | --- | --- |
| I1 | Auto 1 倍九十秒窗口 | 未執行 | 未建立 IAB 分頁；沒有啟動採樣或播放 |
| I2 | Auto 2 倍九十秒窗口 | 未執行 | 同上；沒有修改倍率 |
| U0 | 控制中心三頁與顯示更新 | 未執行 | 無頁面可供校準正常設定選單入口；不能聲稱操作方法已修正 |
| T0 | 正數 timeout 啟動起播且原值保持 | 未執行 | 沒有自然請求、觀察點或前後 timeout 配對，不能由 R1 起播摘要補算 |

具體工具結果：`getState()` 只列出外部 Chrome（type=extension），沒有 type=iab；隨後一次 `cua.createBrowserTab('iab', 'https://www.bilibili.com/', {visible:false})` 回傳 **`Browser is not available: iab`**。這是本輪實際能力結果，不是自動審查拒絕，也不代表產品或其他輪次永遠不支援。未改用外部瀏覽器、建立本機服務或要求前景。

沒有成功建立自有分頁、導覽、播放、設定寫入、計時器、斷點或攔截。操作者完成 CUA 結束摘要及重設；自有分頁數零的依據是建立失敗，沒有宣稱另一次分頁清單或媒體暫停／靜音讀回。原先 R1 已清理的事實保持，本次沒有新的媒體要停止。

本機去敏紀錄保存於 `.work/iab-testing/2026-11-05-v2.2.10-9f150a8-R2/`。操作與採樣修正仍未經 IAB 校準，不寫成已完成。再次執行須先出現內建瀏覽器可用的新前提，重新凍結期限並確認實際本體；沒有新前提不反覆重試，不將剩餘項目、舊 INVALID 或工具阻塞改成產品通過。此次只記錄狀態，不修改產品、測試、版本或發行原件。

本目標後續先完成可獨立進行的離線準備：在同一私有目錄建立九十秒有界媒體採樣器及六項合成檢查，鎖定 Node 26.8.1 執行通過。檢查自動截止、延遲不補算、媒體替換、失去靜音時暫停、registry 所有權／清理及倍率變更；只證明工具在合成媒體／排程下的行為，沒有注入 IAB，不新增產品或原生通過項目。正式來源、2,048 案測試及版本保持，控制中心操作與真實採樣仍未校準。

第三個目標回合完成受阻稽核：Terra 再做一次唯讀 inventory 核對，仍只有 type=extension 的 Chrome，沒有 type=iab；沒有重試建立分頁或操作外部瀏覽器。此次 getState 與 CUA 結束／reset 後記錄時間為 21:10:07.766 +08:00，並非精確的清單取樣瞬間。去敏證據為同目錄 INVENTORY_RECHECK.json；逐項完成稽核為 GOAL_AUDIT.json。原 IAB 缺席條件連續三個目標回合未解除，可獨立離線準備已完成，其餘均須實際瀏覽器，故目標列受阻而非完成；不自行增加輪次。

## v2.2.11 R1 新輪次導覽（2026-11-06）

使用者更新安裝版後另行授權 R1；本次主代理取得 IAB，沒有將舊 R2 工具限制或前版通過移轉到新輪次。原各輪正文、判定與限制保持；本版新結果及部分驗證界線集中 [現行完整報告](../../../docs/TEST_REPORT.md#v2211-r1-熔斷安裝驗收2026-11-06)。新版降級核心未完成，自有分頁已清理，不恢復歷史窗口。

## v2.2.11 R2 雙層驗收導覽（2026-11-06）

使用者另行批准受控整合及安裝接線，結果集中 [R2 完整正文](../../../docs/TEST_REPORT.md#v2211-r2-受控熔斷與安裝接線2026-11-06)。本節只追加導覽，R1 原始結論與各版完整正文保持，不回填、刪除或轉移通過狀態；未自動恢復其他歷史窗口。


## v2.2.11 完整正文保存（2026-11-07）

以下原樣保存換版前完整報告，包含 R1／R2 判定及限制。

# BiliCDN_TW v2.2.11 完整驗證報告

日期：2026-11-06（Asia/Taipei）。以 aadbc48／v2.2.10 為產品基準，實作新版熔斷降級與本頁穩定觀察，保留快速逐筆失敗隔離及原四級時長。

文件狀態核對：2026-11-07；本報告的實際驗收證據日期仍為 2026-11-06。本次只整理登記、導覽及狀態，不新增執行期或瀏覽器通過結論。

## 驗收結論

本版採離線交付；十八套件／2,106 案通過，failed／cancelled／skipped／todo 均零。原 2,048 案名稱、kind 與參數展開完整保留，新增 58 案。型別、架構、唯讀格式、文件、封存、git diff --check、兩份安全差異封印及補強後的最終 verify 均已通過；兩次建置、語法、暫存封裝與校驗一致。五項正式封裝及公開 main／標籤／唯一附件／latest 核對均完成，詳下列公開紀錄；發行快照不回寫。

發布時新版安裝驗收尚未執行；使用者後續批准的 [R2 雙層驗收](#v2211-r2-受控熔斷與安裝接線2026-11-06)已完成並清理。**熔斷與逐級降級受控整合通過；安裝版普通傳輸接線通過。完整安裝版故障注入及真正跨分頁同步未測。** 受控層實際完成四段五分鐘，安裝版取得影片／音訊各 42 筆完整配對；現場十秒取回節奏有偏差，原始連續資料及必要配對完整，詳 R2 方法限制，不宣稱工具已全程達到原定頻率。

[R1 熔斷專項](#v2211-r1-熔斷安裝驗收2026-11-06)當時的證據不足／未執行及核心尚未通過原判定完整保留，不回填成通過。瀏覽器來源隔離、自然失敗至新熔斷提交的因果配對、真正 GM 跨分頁同步及實機效益仍未驗證；不恢復停止窗口。v2.2.10 已通過的安裝驗收及各輪限制完整保存於[舊版正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-完整正文保存2026-11-06)，不將其通過狀態轉移到本版。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10，命令不啟動網站服務。基線初跑 2,039 通過、9 個 tooling 暫存 Git 配置寫入遭沙箱拒絕；單獨在具備權限的環境重核 tooling 203／203 通過，原失敗保留。實作後完整回歸全部通過。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 106 | PASS |
| state | 56 | PASS |
| application | 811 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 96 | PASS |
| tooling | 203 | PASS |

逐案多重集合沒有遺失；原始結構化結果及對照保存在本機 .work/v2211，不作正式建置／測試輸入。

## 政策與契約對照

[執行紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CIRCUIT_OBSERVATION_v2.2.11_2026-11-06.md#政策與狀態) 保存正式政策、舊預期映射及方法限制。W／G／C=300／120／60 秒為使用者選定初始值，不宣稱實機最佳。失敗每筆升級、四級期限保持且不得縮短舊截止；普通／探測成功不直接降級，24 小時速度過期不清除故障等級。

新增領域 9、狀態 14、執行期／傳輸 31、UI 4 案，核對精確期限、未決屏障、舊請求不續接、逐級恢復、清除世代、紀錄淘汰重建、修訂耗盡、未知寫入、無共同鎖，以及兩個真實 Store／不同頁面時間原點。模型不能冒稱 Tampermonkey 真正跨頁同步。原儲存重入案例改攔截實際 commit，原學習、親和、事件及摘要斷言不減少。

獨立審查發現的同窗口並行成功交錯，已先以真實 RouteCoordinator／EvidenceStore 回歸確認原提案錯失降級，再改用窗口 ID／epoch 及目前證明核對；保留所有失效與期限檢查。繼承的普通 XHR 合成事件來源不列為本差異新增漏洞，但新版信用另要求可信終止與相符可信 bytes；三個傳輸案例與一個領域整合負向案例核對正數 timeout、原生 send 一次、普通學習保留及降級拒絕。這些都是 Node 契約，不冒稱瀏覽器原生事件驗證。

## 安全差異

Codex Security 初掃 2d7b6e81-e7e4-4665-b5c3-62cf261178ad，固定 aadbc48..7f442d3、25 個變更來源／測試檔；補充掃描 d86d8bac-dc4d-4055-a373-d631f92a5ccf，固定 7f442d3..94a3531、6 檔。兩輪能力前置檢查 ready，具獨立架構核對、逐檔來源審查及父代理補核；成立漏洞、未結安全候選與未審來源均零。兩份正式產物已封印並讀回。不以全綠契約替代安全審查，也不以靜態審查宣稱原生或安裝版通過。

## 交付與安裝範圍

v2.2.10 五份 Release 原件已依原始位元組封存並核對；本版腳本 512504 bytes，SHA-256：`55133271b78b0265974b64fb713ff68b5d07c40d9df89bf67c988ed453d73acf`。本版五項封裝與公開 main／標籤／唯一腳本附件／latest 已核對一致。不改 Native 預設、既有布林、schema 2、四鍵、三頁及現有網路／恢復額度；沒有診斷、原線對照、掉幀或剪貼簿收集。

完整新政策只保證新版分頁協作；舊版分頁仍可按舊規則寫入。無共同鎖或無法確認儲存時禁止降級；觀察只採本頁普通實傳，不跨頁拼接稀疏成功。

## 公開交付核對（2026-11-06）

發行時遠端 main 與 v2.2.11 均為 `b9f6f57040404512184242a9d9c32e95f86dc3d7`。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.11) 為非草稿、非預發行，唯一附件 BiliCDN_TW.user.js；附件及公開 latest 已分別重新下載，均為 2.2.11／512504 bytes，SHA-256：`55133271b78b0265974b64fb713ff68b5d07c40d9df89bf67c988ed453d73acf`，與本機完全一致。

後續文件提交只前進 main，v2.2.11 標籤維持發行提交。封裝報告保留當時公開核對前的狀態，現行本文追加結果；該次公開核對沒有啟動安裝版驗收、更新瀏覽器或恢復歷史窗口。後續新授權的 R1 另列如下，不回寫發行快照。

## v2.2.11 R1 熔斷安裝驗收（2026-11-06）

使用者更新安裝版後授權，由主代理操作唯一自有 IAB 分頁。基準 main fe103fb6e665629bb442a4f1264a1ea0f7341cc1，初始工作目錄乾淨。指定 BV1tFZZBQE57／P1／Auto／1 倍；保留既有 Native 關閉、提前重試關閉、未固定主機及其餘設定。沒有重跑舊版播放／timeout 矩陣、故障注入、清除學習、改熔斷欄位、重設預算、本機服務、外部瀏覽器或前景要求。

第一次最小工具檢查 T0 為 21:10:42 Asia/Taipei，硬截止 21:40:42，21:35:42 起保留清理；實際於約 21:23:37 完成關閉及零自有分頁核對。導覽後立即對真正 video 靜音並讀回，初次讀值 muted=true、paused=true、readyState=0；後續起播讀回 muted=true、1 倍、3840×2160，網站顯示 4K Auto。影片沿網站保存位置繼續播放，沒有尋位至片頭或另造窗口；初次就緒讀值位置約 3393.06 秒，最終自然播至 3909.777 秒。載入至首次靜音前區間不宣稱全程無聲，也不作正式播放窗口。

| 案例 | 結果 | 已取得證據與界線 |
| --- | --- | --- |
| E0：本版執行身分 | PASS | Tampermonkey 5.5.1；剝除管理器包裝後完整本體 2.2.11／512504 bytes／SHA-256 55133271b78b0265974b64fb713ff68b5d07c40d9df89bf67c988ed453d73acf；Runtime、ControlCenter 實例各一，Fetch／XHR hooks installed |
| U0：當前熔斷顯示 | PASS | CDN 與按需總覽詳細狀態均對應同份模型的影片 L3／L1、隔離截止，沒有虛構本頁進度；只涵蓋實際隔離狀態，觀察中／待結算畫面未實測 |
| C0：普通實傳開始觀察、成功不立即降級 | 證據不足 | 兩筆有等級紀錄一直在隔離中，沒有取得到期後的合格普通實傳與保存確認配對；現有 L／U 不足以驗證成功信用路徑 |
| C1：五分鐘穩定觀察及一次降級提交 | 未執行 | 沒有開始符合資格的產品觀察窗口；影片自然結束，不能用短窗口、修改期限或重播製造通過 |
| Z0：清理與設定保留 | PASS | 設定前後相同；真正媒體 paused=true、muted=true，工具觀察器／截止 timer 移除，斷點與 Debugger 停用、物件群組釋放，自有 IAB 分頁關閉並核對數量零 |

### 現場熔斷狀態與自然前提

影片 upos-sz-mirroraliov.bilivideo.com 為 L3，隔離截止 23:13:37.934；upos-sz-mirrorali.bilivideo.com 為 L1，截止 21:27:22.340，均為本日 Asia/Taipei。初次完整模型讀取距截止約 6905.171／529.577 秒；結束核對仍是 L3／L1，截止未變，距截止約 6605.175／229.581 秒。影音分類有區隔：畫面同時顯示 mirroraliov 的音訊成功與該主機的影片隔離，沒有把音訊成功算成影片恢復證明。

這些是當時共享狀態與產品摘要，**不是新觸發、逐筆升級或真實儲存提交的因果配對**。初期身分定位使用過短暫 Debugger 暫停，當時的停滯、失敗或救援不能據此直接歸因產品；機制觀察在解除暫停後另起算。本輪不新增一般播放流暢 PASS，也不將總覽中的恢復狀態直接判為腳本缺陷。

### 方法與觀察完整性

先由網站「設定 → 更多播放設定」正常展開到入口可見且實際命中後，再用 CDP 原生滑鼠開啟控制中心。初次對隱藏子面板的高階點擊沒有成功，後續重新量測座標、核對祖先 opacity／pointer-events 及面板轉場；沒有修改樣式、偽造事件或直接呼叫 show。身分暫停期間有一次原生輸入呼叫超時，立即從暫停事件讀回身分後 resume；其餘唯一實例核對也在 finally 解除，相關時間不計入觀察跨度。

工具只在既有 snapshot／保存／降級來源位置設置非暫停觀察點，保存有界去敏數字，不持久化簽名 URL 或播放器／核心物件。工具上限 20000 列，預定六分鐘截止；實際數字收集自 21:20:30.987 至 21:22:36.141，共 125.154 秒，因影片自然結束後收束。不是完整六分鐘窗口，更不是完成一次五分鐘產品觀察。127 列全為快照，序號 1–127 連續，最大相鄰快照間隔約 1012.9 ms；overflow=0、工具記錄錯誤=0，沒有取得 saved／downgrade 配對。沒有配對不能推論期間完全沒有持久寫入，也不能證明保存／降級觀察點已經實際命中。

原定每十秒取回未完整遵守，實際三批為 26／51／50 列，取回間隔約 25／51／50 秒；原始列仍在固定容量內完整保留並立即落地。這不補成已驗證逐請求時序，也不改判 C0／C1。停止後的額外設定／狀態核對另存，不補入原窗口。私有 PLAN 的 Z0「learning 不變」措辭過廣：本輪未直接清除或改寫學習，但正常播放可依產品契約保存學習，不主張整份持久資料位元組未變。

去敏原始資料、案例與雜湊保存在本機 `.work/iab-testing/2026-11-06-v2.2.11-fe103fb-R1/`：PLAN、BASELINE、IDENTITY、CASES、TIMELINE、OBSERVATION、METRICS、FINAL_STATE、CDN／DETAILS 文字與畫面、CLEANUP、PAUSED、EVIDENCE_HASHES。正式來源、測試、設定格式、版本、Release 與標籤不變；只保存本機驗收文件，沒有提交推送或發布。

本輪已結案，不自動追加或重播。後續若要補驗 C0／C1，須另行授權新輪次，具備「非零等級且隔離已到期的當前來源、持續普通合格實傳、至少五分鐘及結算／清理餘額」的新前提；精確 W／G／H、失敗交錯及真正跨頁仍依各層證據分列。現有離線 2106 案保持原判定，不能替代缺少的安裝版降級提交。

## v2.2.11 R2 受控熔斷與安裝接線（2026-11-06）

依使用者批准的雙層計畫，以 main fe103fb6e665629bb442a4f1264a1ea0f7341cc1 固定基準，保留原五份未提交文件與 R1 全文。整體上限九十分鐘，自 22:00:29 Asia/Taipei 起；受控準備及校準完成後進行實時輪次，再開獨立 IAB 接線窗口。產品、正式測試、正式工具、版本與 Release 共 267 個追蹤檔雜湊保持；只存本機，不提交推送或發布。

| 必測項 | 結果 | 實際證據 |
| --- | --- | --- |
| N-fast：受控精確矩陣 | PASS | 45 案；四類普通失敗、逐筆 L1→L4、重複憑證、隔離／到期、資格、W／G／H、未決屏障、失效／晚到、雙控制器共享提交、清除／未知寫入／無共同鎖、影音與容量；外部入口呼叫零 |
| N-realtime：四段實際五分鐘 | PASS | L4→L3→L2→L1→L0；實際 1200.524 秒，61 筆受控普通成功輸入，1391 列事件；每段滿五分鐘才提交，四個新修訂及不同提交 ID |
| T-observer：觀察工具 | PASS（能力範圍） | 六項離線校準、五個條件式來源點核對、獨立工具哨兵跨呼叫續讀及清理；五點均在正式窗口實際命中。現場取回頻率偏差另列，未宣稱完整遵循十秒排程 |
| I-ordinary-pair：安裝版普通接線 | PASS | 完整本體及實例成立；唯一三分鐘窗口，42 筆 video、42 筆 audio 各有原生送出接受→可信終止→普通觀察→確認保存→熔斷處理輸入的順序配對 |
| Z-cleanup：兩層清理 | PASS | Node 未決、鎖及訂閱零，工具計時器清理、外部全域還原；IAB 設定相同、真正媒體暫停靜音，觀察器／斷點／引用解除，自有分頁零 |

### 受控隔離與實時軌跡

私有執行器只匯入非入口產品元件及窄測試資源，使用獨立記憶體 StoragePort、真實 FIFO 共同鎖及受控通知；GM、Fetch、XHR、WebSocket、Worker 等外部入口由拒絕檢查保護。沒有讀取正式學習作情境輸入，也沒有真實網路或正式 GM 寫入。

準備期採合成歷史時間，四筆不同普通請求先送出，再以正常結果與 EvidenceStore 提交逐筆建立 L4。準備元件與請求全部收束，保留同份儲存及控制版本，由新 Node 情境正常載入。隔離截止已早於實時開始；不是手動填入 L4，也不宣稱實際等待六小時。實時階段使用未修改的 Date.now、performance.now 與 hrtime.bigint，沒有快轉或倒填成功時間。

固定合法 Catalog 主機、同內容／表示及 1 倍合成播放事實，每二十秒新送出一筆受控普通輸入，約一百毫秒後以 128 KiB 有效成功結案。這些是 Node 的合成傳輸／播放事實，不是原生 XHR、真實影片下載或解碼效能。

| 轉移 | 實際跨度（秒） | 控制修訂 |
| --- | ---: | --- |
| L4→L3 | 300.134253 | 3→4 |
| L3→L2 | 300.122556 | 4→5 |
| L2→L1 | 300.135230 | 5→6 |
| L1→L0 | 300.130836 | 6→7 |

首段至最終結束共 1200.524204 秒，hrtime 另讀為 1200.524207 秒；兩者是同機單調時間讀回，不是外部時鐘校準。最大成功間隔約 20.130478 秒，低於 G=120 秒。四筆降級都在共同鎖內確認保存、各只降一級；後段均有前次提交後新送出的請求。結束未決請求、共同鎖及訂閱均零，沒有新增產品探測、下載、重載或計時器。

私有快速支架首跑有 22 項前置失敗，補上長時鐘跳變後的合法重新接納後，另有兩項情境仍未真正造成生命週期／表示切換；修正為對應的所有者失效流程及實際新表示派送後，原斷言全數通過。其後將共享降級強化為兩個真實控制器各自完整觀察，再補四類失敗及等鎖至 H 的案例，最終 45 案通過。首跑與中間結果保留，不冒稱產品曾有 22 個缺陷，也沒有修改產品、刪案或放寬 W／G／H。

### 安裝版接線與清理

IAB T0 為 22:30:19.320，硬截止 22:50:19.320、最後五分鐘保留清理；約 22:37:27 已完成暫停靜音及關閉。新文件的 Tampermonkey 5.5.1、v2.2.11 完整本體 512504 bytes／SHA-256 55133271b78b0265974b64fb713ff68b5d07c40d9df89bf67c988ed453d73acf、Runtime／ControlCenter 各一及 Fetch／XHR installed 均核對。身分短暫暫停在正式窗口前解除。

導覽後立即真正靜音讀回；固定 BV1tFZZBQE57／P1／Auto／1 倍，保留現有 Native=false、提前重試=false、fixedHost=null 及其餘設定。五個非暫停觀察點經當版完整本體及可執行位置核對，以網站正常進度控制只操作一次至片頭，讀回位置 0.307 秒，沒有刷新、重播補跑、產品命令或儲存修改。

觀察時鐘始於約 188108.100 ms，固定截止約 368108.100 ms；截止回呼晚約 5.7 ms，所有事件仍嚴格位於邏輯三分鐘窗口內。443 列序號 1–443 連續，overflow／觀察錯誤零。107 次網站原生接受觀察中包含非影音入口；影音各 42 筆，均取得五階段完整配對，不把非影音列或未配對列算成失敗。

影片實例來自 upos-sz-mirroralib.bilivideo.com，同請求取得原生 send 接受、可信 HTTP 206、1011177 bytes、有效本文／計時及 circuitVerified=true，健康保存 committed，控制版本一致，最後 CircuitObservations.finish 收到 success=true／certain=true。該筆耗時約 179.2 ms、回應等待約 159.6 ms，主機共享影片等級 L0，沒有憑空降級。音訊配對來自 upos-sz-mirroraliov.bilivideo.com，沒有因靜音省略下載或驗證。範例正數 timeout 在送出／終止均為 10000 ms；此為同窗附帶觀察，不另算完整 timeout 專項。

結束設定與起始相同，媒體 paused=true、muted=true、rate=1；工具觀察器與截止 timer 移除、斷點／Debugger 停用、物件群組釋放，自有 IAB 分頁關閉並核對零。正式 GM 學習只允許原產品正常保存；沒有清除、人工改寫或舊快照回灌，不主張正常播放及其他分頁的學習完全不變。

### 工具偏差、證據界線與交付

預備哨兵最初與產品觀察點共用短容量 key，造成該校準緩衝溢位；分離 key 後，二十秒校準又因工具往返超過期限而無法續讀。將獨立工具校準期限改為三分鐘後，跨工具續讀與清理成立；這些均在正式產品窗口前，原始失敗保留。正式三分鐘窗口只有一輪，沒有將校準事件計成產品證據。

現場十秒取回排程未全程達標：首次取回距窗口開始約 43.982 秒，後續最大間隔約 38.641 秒；部分過期排程曾立即補讀，後段改為按實際十秒間距。這是工具方法偏差，不宣稱全程每十秒落地。443 列仍在固定容量內、序號完整且全部位於窗口內；84 個必要因果配對均完整，因此不影響本次普通接線斷言，也不能據此宣稱整站 Network 完整。

離線配對分析最初以浮點嚴格相等誤報 INVALID：序列化的 deadline 與 start+180000 相差約 5.82e-11 ms。保留兩次原分析後，改用兩倍縮放機器 epsilon 約 1.63e-10 ms 作數值表示檢查，並重新確認所有事件早於截止、回呼不早停及資料零遺失；沒有新增產品時間容差或修改原始數字。

完整去敏資料及可重現工具位於 `.work/iab-testing/2026-11-06-v2.2.11-fe103fb-R2/`，包括基準／輸入雜湊、45 案與首跑、凍結的實時執行 bundle／輸入、1391 列軌跡、獨立分析、IAB 完整配對、校準原件、清理、畫面及證據雜湊。正式 2106 案維持原版結果，本輪沒有重跑全套或新增正式套件；不增加安全掃描、升版、封裝或發布。

本輪受控整合與安裝接線按批准範圍通過；R1 原始不足及未執行保持。完整安裝版故障注入／降級、真正 GM 跨頁、瀏覽器來源隔離及實機效益仍未測，不自動追加輪次。

## 歷史驗證導覽

[v2.2.10 完整正文與 R1–R4](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-完整正文保存2026-11-06)；[原研究](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md)。現行工作只見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v2210-完整驗證報告"></a>
<a name="模型與誤差界線"></a>
<a name="七步交付對照"></a>
<a name="固定合成對照與取捨"></a>
<a name="公開交付核對"></a>
<a name="bilicdn_tw-v229-完整驗證報告"></a>
<a name="bilicdn_tw-v228-正數-xhr-timeout-起播修復驗證"></a>
<a name="修復結果與證據邊界"></a>
<a name="失敗回歸與契約對照"></a>
<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>
<a name="v228-r1-正數-timeout-專項2026-11-03"></a>
<a name="v228-r2-專項完成2026-11-0304"></a>
<a name="r2-窗口候選與證據"></a>
<a name="原生校準與工具限制"></a>
<a name="v2210-r4-正數-timeout-專項2026-11-05"></a>
<a name="v2210-r3-補驗2026-11-05"></a>
<a name="v2210-r1-安裝版驗收2026-11-05"></a>
<a name="v2210-r2-補驗能力確認2026-11-05"></a>

以上舊錨點僅作相容導引；原文與判定見上列 v2.2.10 完整保存。

## v2.2.12 完整正文保存（2026-11-08）

# BiliCDN_TW v2.2.12 完整驗證報告

日期：2026-11-07（Asia/Taipei）。以 main 060b79f／v2.2.11 凍結基準；七份研究文件先以 b3185ed 獨立保存，產品／測試各階段分別提交。

後續安裝專項：2026-11-08 R1，範圍及原始方法限制見下列正文。

## 驗收結論

十八套件／2,140 案完整通過，failed／cancelled／skipped／todo 均零；原 2,106 案的名稱、kind 及參數展開無遺失，新增 34 案。退休最後成功主機索引，UI 合併同批 monitor／routes 刷新，settings、換頁與命令完成仍立即刷新。選路、熔斷、W／G／C、Native 預設、schema 2、四鍵、網路及恢復額度不變。

本版採離線交付。最終 verify、型別、架構、唯讀格式、文件、封存、差異及安全封印均已通過；兩次建置、語法、暫存封裝及校驗一致。正式封裝、main／標籤推送、Release 及公開下載核對已完成，結果見下列公開交付紀錄。發行流程當時沒有啟動瀏覽器、更新安裝版或重跑已通過熔斷窗口；實機適用率與效益尚未新增驗證。原六情境提前重試效用仍 FAIL，與功能契約／模型算式通過分開。

使用者更新後另行授權的 **v2.2.12 R1 三頁／設定／UI 刷新專項通過，清理完成**。此結論限定於下列五個必測項；熔斷窗口沒有重測，精確 microtask 合併次數及人工延遲交錯仍由既有離線契約保障，不擴張為全部播放效益通過。

## 自動驗證

固定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10。基線首次工具套件有八案因沙箱限制暫存 Git 配置而失敗；在具備權限的環境重核 tooling 203／203 通過。原始失敗保存，合併十八套件建立 2,106 案對照。實作後完整 2,140 案在同一有權限執行中全部通過。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 106 | PASS |
| state | 56 | PASS |
| application | 827 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 94 | PASS |
| progressive-playurl | 29 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 108 | PASS |
| tooling | 209 | PASS |

新增應用 16 案（生命週期 1、適配器資格 15）、控制中心 12 案、工具 6 案。重現失敗及修後結果、名稱多重集合、套件原始輸出保存於本機 .work/v2.2.12，不作正式建置輸入。型別、102 模組架構、唯讀格式及完整 verify 已通過；verify 使用暫存封裝，沒有改寫已發布原件。

## 政策與契約對照

兩個原索引案例改驗精確已保存健康樣本與當前生命週期摘要；新增真實 Session／Vault／Routes／EvidenceStore 組合確認舊完成不能回填新片的歸因及容量，而合法跨片學習仍保留。沒有空值相容殼。

同批 2／8 次通知各一份最新完整快照；不同批可更新。設定同步撤銷舊佇列，快照讀取前先取消舊工作，讀取後再核對視圖；關閉、重開、換頁、同步重入與讀取中再通知皆有反向案例。命令成功／失敗及詳細狀態按需契約保持，Runtime 功能事件仍同步。原 CC39 通知案例只調整到指定 microtask 後讀畫面，內容與清理斷言保留。

XHR timeout 0／1／500／3000／10000／13000 ms 均核對；正數仍排除提前重試。timeout=0 仍需其他資格；同步、非 GET、Range、音訊、不可信進度、200／206 及停用分別驗證。原正數 timeout 起播、Native／Catalog、固定／禁止、影音隔離、鎖等待、取消、同步重入、晚到與恢復案例全數保留。完整映射見[測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md#v2212-索引退役刷新與評估)。

## 離線評估與限制

`npm run evaluate:routing -- --optimization` 的 7,680 組固定輸入中 1,076 組符合純政策；這不是現場適用率。相同前提的持續慢模型節省停頓 14 秒、原路恢復模型沒有停頓收益且較晚完成、替代路線變慢模型增加停頓 7 秒；已完成重送各多下載 100,000 bytes。缺少替代結果或交接未確認均保留缺值。兩秒政策預算及合成實際交接分欄且不重複計入。

均勻／VBR 都是 12,000,000 bytes、四段各四媒體秒、6 Mbps／60 FPS 的固定表示，本文容量 8 Mbps；1 倍停頓分別 0／4.1 秒，2 倍分別 4.4／6.1 秒。FPS 沒有重複乘入碼率，表示軌跡與每段剩餘緩衝保存；序列整段 append 不代表網站漸進 append、ABR 或解碼。未模擬探測／重載為 null，不是零。

工具以獨立算式逐列核對資格、兩秒交接、期限及資源守恆；保存輸入及來源 SHA-256，輸出可重現。原 `evaluate:early-retry -- --json` 另跑退出 1：慢案例至少改善 500 ms 及正常案例無不必要介入兩門檻仍失敗，noStallRegression 通過，不更改原判定。操作與各層資格見[評估指南](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/evaluation/README.md#v2212-優化補充模型)。

五案私有方法契約通過：遲到跳過舊時點、部分保存失敗不推進游標且重讀去重、固定截止及停止冪等、晚取回不補造邊界、容量溢位明列。它們不計入 2,140 案，也不證明 IAB 已校準。未新增診斷頁面、產品計數器、採樣管線或效能收益宣稱。

## 安全差異

Codex Security 掃描 b3c3ca06-4bb1-4bc0-8bfb-cae432ca45c4，固定 b3185ed..faa96cd；14 個來源／測試檔，另核對四份變更指南。能力前置 ready，獨立架構核對及父代理逐檔來源／消費者審查完成；成立漏洞、未結候選及未審檔案均零。正式產物已封印並讀回，後續產品／測試／工具來源與受審提交一致，不以契約測試取代安全審查。

掃描工具記錄 model=gpt-6-astra、reasoningEffort=xhigh；usage 來源 codex_rollout，threadCount=3、totalTokens=9,384,141、cachedInputTokens=9,119,232。此工具彙整含快取及串接紀錄，不當作獨立量得的純掃描增量。

## 交付與安裝範圍

v2.2.11 五項 Release 原件已逐筆核對原 SHA-256，按原始 bytes 搬至 archive/retired/releases/Release/v2.2.11；原搬移清單另存不可變快照。上一版完整報告含 R1／R2 已原樣追加，三份日誌只追加。本版五項正式產物已封裝並核對；公開 Release 僅附使用者腳本，不移動舊標籤。

### v2.2.12 公開交付核對（2026-11-07）

23:55:05 Asia/Taipei 完成獨立下載核對。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.12) 非草稿、非預發行，只有 BiliCDN_TW.user.js 一個附件；遠端 main 與 v2.2.12 標籤在發布時均為 `2798719546b73918aa92b993cfbdf01c1ceff2dc`。後續公開核對紀錄以文件提交推送 main，版本標籤固定在此發行提交。

[版本附件](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.12/BiliCDN_TW.user.js) 與[公開 latest](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) 均回傳 200，標頭版本為 2.2.12，大小 512,863 bytes；兩份下載與本機正式產物逐位元組相同，SHA-256 均為 `9a8ec881aa30390576e8c90d67d0034f51da307df9a36f96b83ec22ffa3b1235`，亦符合 GitHub 附件 digest。公開核對不代表安裝版已更新或驗收通過。

## v2.2.12 R1 三頁與刷新專項（2026-11-08）

基準 main b6a4099，工作區開始時乾淨；使用者自行完成安裝更新後授權本輪。主代理取得 type=iab，建立唯一自有分頁；指定片 BV1tFZZBQE57／P1／Auto／1 倍，沿網站保存位置自然播放，不重新尋位或刷新製造窗口。25 分鐘上限、最後 5 分鐘固定清理；工具端保守起算 00:36:38.882，00:48:22.206 已完成清理，跨度 703.324 秒。首個清單呼叫未另量測精確起點；本輪不是固定時長播放／卡頓效益窗口。

| 必測項 | 結果 | 實際證據 |
| --- | --- | --- |
| E0 完整身分 | PASS | Tampermonkey 5.5.1、腳本 2.2.12；已載入包裝內完整本體與發行檔逐字相同，SHA-256 同上。Runtime、ControlCenter、TransportAdapter 各一個實例，Fetch／XHR hooks 均 installed。 |
| U0 三頁與詳細狀態 | PASS | 正常網站設定→更多播放設定→控制中心，總覽→CDN→播放設定→總覽；詳細狀態展開／收起、關閉／重開及再次要求最新詳細內容均成立。 |
| U1 設定立即回饋與保存 | PASS | Native false→true→false、提前重試 false→true→false、起播提前放行 true→false→true；原生輸入返回後下一次讀取即反映勾選，總覽／詳細狀態反映開關。關閉重開保留修改；最終唯讀 GM 保存值與有效設定一致，除 updatedAt 外全部等於原設定。 |
| U2 刷新與視圖生命週期 | PASS | 00:44:53.664→00:45:29.493 的總覽文字持續更新，展開的詳細文字保持當次內容；再次要求時取得新內容。關閉後兩次讀取均空，換頁／重開內容正確，設定失效後的容量缺值及後續新數值可正常刷新。 |
| Z0 清理 | PASS | 三個變更欄位復原，固定與其他設定保持；真正影片 paused=true、muted=true、rate=1、error=null。身分斷點解除、Debugger 停用、物件群組釋放，自有分頁關閉，IAB 剩餘分頁零。 |

### 方法偏差與判定界線

初次 AX 點擊命中尚未展開的第二層入口，使網站選單容器被工具捲至 scrollLeft=209；先確認祖先 opacity／pointer-events 與實際命中，再只復原工具造成的捲動為零，正常展開「更多播放設定」，改用已確認座標的可信原生滑鼠。沒有修改 CSS、偽造 isTrusted 或直接呼叫 show／產品命令。控制中心使用封閉 ShadowRoot，AX 結果未含內文；以唯讀 DOM 與實際畫面核對，不能把首次 AX 沒有變化判為產品未開啟。

身分首次短暫斷點的區塊內工具變數沒有跨呼叫保存；改為頂層暫存後在同一文件完成核對，未重新導覽。短暫暫停只用於身分及最終保存值核對，完成即解除，不計成播放故障或產品期限證據。導覽後立即真正靜音並讀回，後續媒體讀值及清理均靜音；最初載入至第一次靜音確認不宣稱全程無聲。

這次證明可觀察的畫面／功能狀態更新與保存，沒有注入儲存鎖等待、寫入失敗、同批 2／8 次通知或強制晚到工作；精確同步抑制、單次快照及 microtask 次數保留既有正式 Node 契約，沒有產品插樁。起播開關切換不重開已用預算，未因此重驗起播策略。三頁裡自然顯示的熔斷等級／觀察狀態不是新熔斷測試，既有窗口與判定保持。

未建立 Network、故障攔截、採樣器或週期 timer；沒有清除、人工改寫或整份回灌學習。普通播放與其他分頁仍可依法新增資料，不以學習整份雜湊不變作保留標準。不新增提前重試適用率、卡頓或換站效益結論，原六情境效用 FAIL 保留。

本機證據位於 `.work/iab-testing/2026-11-08-v2.2.12-b6a4099-R1/`：BASELINE、IDENTITY、分次 UI 讀值、設定操作／最終保存值、CASES、REPORT、CLEANUP 與三頁截圖。私有結果核對五項全部通過，不增加正式 2,140 案數。本輪只保存本機文件，不提交推送、升版或發布；沒有進行中的瀏覽器工作。

後續文件交付（2026-11-08）：使用者另行要求將這次七份驗收文件提交並推送 main。交付範圍僅限文件；原驗收判定、限制與私有證據保持，不重測、升版或發布，v2.2.12 標籤維持原發行提交。

<a name="v2211-r1-熔斷安裝驗收2026-11-06"></a>
<a name="v2211-r2-受控熔斷與安裝接線2026-11-06"></a>
<a name="公開交付核對2026-11-06"></a>

v2.2.11 的 R1 原判定及 R2 受控／安裝接線通過與方法限制，完整保存於[上一版正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-完整正文保存2026-11-07)，不回填、不轉移為本版安裝驗收通過。

## 歷史驗證導覽

[v2.2.10 完整正文與 R1–R4](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-完整正文保存2026-11-06)；[原研究](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md)。現行工作只見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

<a name="bilicdn_tw-v2210-完整驗證報告"></a>
<a name="模型與誤差界線"></a>
<a name="七步交付對照"></a>
<a name="固定合成對照與取捨"></a>
<a name="公開交付核對"></a>
<a name="bilicdn_tw-v229-完整驗證報告"></a>
<a name="bilicdn_tw-v228-正數-xhr-timeout-起播修復驗證"></a>
<a name="修復結果與證據邊界"></a>
<a name="失敗回歸與契約對照"></a>
<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>
<a name="v228-r1-正數-timeout-專項2026-11-03"></a>
<a name="v228-r2-專項完成2026-11-0304"></a>
<a name="r2-窗口候選與證據"></a>
<a name="原生校準與工具限制"></a>
<a name="v2210-r4-正數-timeout-專項2026-11-05"></a>
<a name="v2210-r3-補驗2026-11-05"></a>
<a name="v2210-r1-安裝版驗收2026-11-05"></a>
<a name="v2210-r2-補驗能力確認2026-11-05"></a>

以上舊錨點僅作相容導引；原文與判定見上列 v2.2.10 完整保存。

## v2.2.12 提前重試研究入口（2026-11-08）

後續另獲批准的觀察方法校準、一／兩倍自然請求及離線效益對照，完整結果集中[單一研究報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md)。該報告區分已觀察 XHR 的資格排除、工具修正及尚未識別的交接／效益，不改寫本版 R1、既有熔斷判定或原六情境效用 FAIL。研究及清理完成不代表實機效益已證實；本次僅保存本機文件，不提交推送或發布，公開連結待另行授權提交後才可取得此新增報告。

2026-11-08 後續文件交付：使用者已另行要求提交推送，研究報告隨文件整理納入 main；上段與研究原文的「僅保存本機」描述研究當時的範圍。原始數字及私有工具仍不公開，驗收與效用判定不變；現行交付範圍見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md#文件整理2026-11-08)。

## v2.2.13 完整正文保存（2026-11-08）

以下完整保留換版前正文、R1–R5、原始限制及人工播放判讀更正；原文中的固定入口描述當時版本。現況回到 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

# BiliCDN_TW v2.2.13 完整驗證報告

日期：2026-11-08（Asia/Taipei）。乾淨 main 24021da／v2.2.12 凍結基準；各階段先建立失敗回歸，再修改執行期並獨立提交。

## 驗收結論

九項改善已完成，完整 2,261 案、verify 及三批安全封印均通過：限制保存／通知、Native 起播候選、重試替代站、可信 DASH 更新、共享到期再驗證、來源額度、有界解析及統一禁止原因。發布時採離線交付；使用者更新後另行授權的安裝結果見下列 R1，真正跨頁協作仍未執行。原提前重試六情境效用 FAIL、既有安裝判定及歷史限制保持。

後續依使用者縮減範圍完成 [R2 本版變更接線補驗](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2213-r2-本版變更接線補驗2026-11-08)：**受控補驗完成，安裝版可信清單再次刷新仍未驗證**。R1 一般選路、Native 接線及來源提升的既有通過證據沿用；固定主機操作 INVALID 保留於 [R1 原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2213-r1-選路黑名單與來源驗收2026-11-08)，未修改的選單不再當成本版待補門檻。不把 N 層結果或自然條件缺席改寫成完整安裝版全部通過。

使用者再次更新後的 [R3 更新確認與實機觀察](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2213-r3-更新確認與實機觀察2026-11-08) 已確認新文件載入正式 v2.2.13；前置事件補得可信集合變更的實機接線事實，正式窗口沒有新增刷新。當次媒體為黑畫面、readyState 0／進度 0，正常播放未成立，原因未確認；不以更新成功或來源接線證據覆蓋該現象。

後續[播放狀態調查與判讀更正](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#使用者人工播放與判讀更正)已確認新 B1 可自然播放，使用者亦回報人工點擊可播放。**R3 沒有驗證正常點擊後仍失敗，撤回「已確認無法起播」的表述，不將其登記為播放缺陷。** 原黑畫面／零值與工具限制保留；兩個受控案例未見來源刷新取消已接受本文，其他安裝分支仍按各自證據判定。

使用者另行批准的 [R5 受控真實 API 接線](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2213-r5-受控真實-api-接線2026-11-08)已完成：三筆真實 API 回應經已安裝 hook 接納，七十二筆可信 changed-set 的新授權、舊 handles／索引撤銷及清理核對通過。此為受控安裝版 API→Vault 核心接線，不冒稱網站 SDK 自然採用；同集合與晚到控制仍保留分層限制。R4 的不足原判不回寫。

## 自動驗證

鎖定 Node 26.8.1／npm 11.19.0／TypeScript 7.0.2／esbuild 0.28.2／Prettier 3.9.10。原十八套件／2,149 案先完整通過；其中包含 v2.2.12 發布時 2,140 案及後續文件工具九案，歷史數字不回寫。最終來源 61a4840 的十八套件／2,261 案完整通過，failed／cancelled／skipped／todo 均零；新增 112 案，唯一改名是正式來源政策映射，其餘名稱、kind 與參數展開完整保留。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 107 | PASS |
| state | 81 | PASS |
| application | 837 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 108 | PASS |
| tooling | 218 | PASS |

基線、每階段 red／green、完整輸出與具名案例對照保存在私有 .work/v2.2.13。未使用正式 GM 資料、外部瀏覽器或本機網站服務；封裝驗證只使用暫存位置。中途 orchestration 仍期待刪除 meta 鍵的一案失敗已保留，按新可確認清除政策修正後通過，不刪除案例。型別、103 模組架構、唯讀格式、文件、封存及差異檢查通過；最終 verify 再執行完整 2,261 案、兩次可重現建置、語法、退役標記與暫存封裝／校驗，全部通過。受審來源之後沒有變更。

## 九項閉環與政策映射

| 項目 | 實作與有效驗證 |
| --- | --- |
| ① 限制清除 | 鎖內讀取／保存／權威讀回；空 payload 實際 records 為空才確認。涵蓋保存拋錯但已成功、讀取失敗、不符及無鎖限制。 |
| ② 限制通知 | 通知只提示重讀，不依舊 payload 或牆鐘排序；本頁修訂防止同步重入的舊讀值覆寫。 |
| ③ Native 起播 | 首個備援被禁止、熔斷或不相容時繼續查找；僅成功接納後停止，不擴大 Native／三候選額度。 |
| ④ 重試替代 | 全部合格 Catalog 替代者按完整 eligible 條件評估，依含兩秒交接的耗時決勝；準備／認領只重驗選中站，資格變更不轉授。 |
| ⑤ DASH 刷新 | 普通與 unknown-primary 接納共用來源更新；相同 canonical 集合保留身分，換簽名／集合撤銷舊 handles、aliases 及 output roles。 |
| ⑥ 到期再驗證 | 只讀提案、共同鎖確認認領後提交；每個 host／kind 控制戳記共享一次，後續候選同流程、只首候選更新冷卻／游標，取消不退還。 |
| ⑦ 四來源 | 可信前 16 raw 位置、低信任前 4；最多接納 4 exact，primary 優先、可選 Native 優先及同類主機分散。空／非法／重複占 raw 位置，PCDN／opaque 不取得額外權限。 |
| ⑧ 有界解析 | 先核對陣列及影片 128／音訊 64 累積上限，再讀取成員欄位；超額拒絕維持原子性。 |
| ⑨ 禁止原因 | black → dead → catalog-disabled → default-unavailable → host-lock → circuit-open；排名與派送共用來源，仍在各提交邊界重查。 |

完整舊新案例名稱及預期映射見[測試遷移](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/MIGRATION.md#v2213-選路限制與-native-來源)。原第五 raw 來源拒絕案例改為第十七位置，新增第十六／非法前置／同主機 query 等對照；meta 清除改為等待保存空 payload 及新協調世代。PCDN 前置使用獨立表示，避免可信刷新撤銷別案狀態；原有效斷言保持。

來源更新後已派送的網站請求不取消；晚到工作不得取得新親和、表示確認、重試或降級信用。Native 預設及既有布林、schema 2、四個儲存鍵、三頁／單次快照、正數 timeout 起播與提前重試排除、熔斷期限、W／G／C、影音隔離及恢復額度保持。

## 安全差異

Codex Security 三批不可變差異均完成逐檔覆蓋、正式封印及讀回；成立漏洞、未結安全候選與未審檔案均零。來源範圍連續覆蓋 24021da 至最終 61a4840；後續文件、版本及封裝沒有改動受審來源。

| 不可變差異 | 變更來源／測試檔 | 掃描 ID |
| --- | ---: | --- |
| 24021da..a12debd | 36 | 48d8f3e9-8072-495e-a1a0-679dd10b78cd |
| a12debd..835e596 | 9 | 9d127e65-9ea1-45d6-94ca-da378a514b40 |
| 835e596..61a4840 | 2 | ab26779b-fa56-4251-9e0d-1dd0a366ef3d |

首批保存完成草稿時誤將 surface ID 當作 deferred ID，工具拒絕寫入；其後過早封印也被拒絕，本輪當時停止，原錯誤保留。續行只修正登記、保留原模型與 surface ID，正式草稿接受後封印成功，沒有重建或替換原掃描。交叉審查指出的滿額退路、延遲控制快取及陣列 getter／非法 length 屬功能正確性缺口，先補 red／green，再以後兩批獨立封印銜接，沒有混入首批不可變結果。

工具記錄三批 model=gpt-6.1-sol、reasoningEffort=ultra；usage 來源 codex_rollout，coverage=complete。三批 totalTokens 分別 27,246,294／2,841,862／1,268,294；合計 inputTokens 31,281,795、cachedInputTokens 30,711,040、totalTokens 31,356,450。此為工具含快取及串接的記帳，不能當作獨立量得的純掃描增量或費用。安全產物保存於 Codex Security 各掃描的不可變目錄，不回寫舊安全結果。

## 來源隔離與實際安裝

發布階段只做離線契約、靜態安全、建置與公開交付核對，當時沒有啟動瀏覽器或更新安裝版。後續使用者自行更新並另行授權 R1；不重新開啟停止窗口或重測已通過的熔斷二十分鐘，自然通知交錯、真正跨頁協作及播放效益沒有因此通過。合作新版分頁的共享一次由真實 Store＋串行記憶體鎖契約支持，不冒稱 Tampermonkey 雙頁實測。

無共同鎖／權威讀取及保存未知／混版協定退回不得取得優先再驗證。普通探索仍須既有六小時門檻；標記滿額不得藉淘汰最舊資料重新發放機會。正常探測失敗不新增播放熔斷。

## 公開交付與安裝結案

v2.2.12 五份 Release 原件已核對 bytes／SHA-256，原樣搬至 archive/retired/releases/Release/v2.2.12；原搬移清單另保存不可變快照。上一版完整正文含 R1、研究入口、後續文件交付與限制已原樣追加歷史，三份日誌只追加。

五項正式產物已封裝、登記並核對；正式發行提交為 `626432a800b42b56478676716f6f526209953543`，發布時遠端 main 與 v2.2.13 標籤均指向此提交。後續公開核對以文件提交推送 main，標籤保持發行提交，不改寫 Release 快照。

2026-11-08 09:06:15 Asia/Taipei 完成獨立下載。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.13) 非草稿／非預發行，只有 `BiliCDN_TW.user.js` 一個附件，亦為 GitHub latest。[版本附件](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.13/BiliCDN_TW.user.js) 與[公開 latest](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) 均回傳 200、版本 2.2.13、532,263 bytes，逐 bytes 相同於正式產物；SHA-256 均為 `ab0c2b1ad1a80f3f9d042cad9f426fe3c7574d655629e194ee4f8f9d3affb706`，符合唯一附件 digest。舊 v2.2.12 標籤保持 `2798719546b73918aa92b993cfbdf01c1ceff2dc`。

原件、完整舊報告及三份日誌前綴已另做 SHA-256／bytes 核對。正式封裝後文件與封存檢查再通過，受審產品／測試／工具未變；公開交付時尚未安裝實測，後續 R1 另記，不將公開更新可取得寫成 Tampermonkey 已驗收。

## 歷史驗證導覽

[v2.2.12 完整正文、R1 及研究銜接](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-完整正文保存2026-11-08)；[各版本原始驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)；[研究與版本導覽](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。歷史 PASS／FAIL／INVALID 及未執行保持，舊研究不是新測試授權。

<a name="v2211-r1-熔斷安裝驗收2026-11-06"></a>
<a name="v2211-r2-受控熔斷與安裝接線2026-11-06"></a>
<a name="公開交付核對2026-11-06"></a>
<a name="bilicdn_tw-v2210-完整驗證報告"></a>
<a name="模型與誤差界線"></a>
<a name="七步交付對照"></a>
<a name="固定合成對照與取捨"></a>
<a name="公開交付核對"></a>
<a name="bilicdn_tw-v229-完整驗證報告"></a>
<a name="bilicdn_tw-v228-正數-xhr-timeout-起播修復驗證"></a>
<a name="修復結果與證據邊界"></a>
<a name="失敗回歸與契約對照"></a>
<a name="bilicdn_tw-v227-選路容量與起播探索驗證"></a>
<a name="研究項目完成對照"></a>
<a name="政策映射與契約保留"></a>
<a name="固定合成模型對照"></a>
<a name="發布後公開核對2026-11-03"></a>
<a name="bilicdn_tw-v226-確定性選路狀態機與提交所有權驗證"></a>
<a name="驗證階段與證據範圍"></a>
<a name="三十五項閉環對照"></a>
<a name="來源隔離與實際安裝"></a>
<a name="公開交付與安裝結案"></a>
<a name="v226-r1-安裝驗收2026-11-02"></a>
<a name="v225-r1-安裝驗收2026-11-01"></a>
<a name="v224-r1-安裝驗收2026-11-01"></a>
<a name="v223-r1-安裝驗收2026-11-01"></a>
<a name="bilicdn_tw-v218-release-verification--2026-10-04"></a>
<a name="bilicdn_tw-v225-安全吞吐需求餘裕與樣本時效修復驗證"></a>
<a name="新增回歸與保留契約"></a>
<a name="發布後公開核對2026-11-01"></a>
<a name="核心案例與結果"></a>
<a name="倍率速度與播放窗口"></a>
<a name="節點準備與證據限制"></a>
<a name="工具與清理"></a>
<a name="清除結果與零殘留範圍"></a>
<a name="全文閱讀覆蓋清單"></a>
<a name="v221-r1-安裝驗收2026-11-01"></a>
<a name="隔離-b-分支原型驗證2026-10-30"></a>
<a name="修復與根因"></a>
<a name="發布與安裝限制"></a>
<a name="修後唯一-hk04-定向窗口"></a>
<a name="2026-10-30up141-安裝版實測"></a>
<a name="2026-10-31更新後安裝核對"></a>
<a name="2026-10-31六十分鐘驗證計畫執行結果"></a>
<a name="2026-10-31iab-可用但持續靜音前提受阻"></a>
<a name="2026-10-31依使用者更正靜音方法續行與下載工具超時"></a>
<a name="2026-10-31補測與單分頁重測"></a>
<a name="2026-10-31一次授權的單分頁缺口補測"></a>
<a name="v220-安裝驗收-r12026-11-01"></a>
<a name="澄清後在原期限內續行"></a>
<a name="auto-2-倍補充與本次驗收結案"></a>
<a name="公開交付"></a>
<a name="v227-r1-基本安裝驗收2026-11-03"></a>
<a name="r1-結果與範圍"></a>
<a name="r1-數值來源與限制"></a>
<a name="r1-證據與清理"></a>
<a name="v227-xhr-timeout-起播分支調查2026-11-03"></a>
<a name="實際分支結果"></a>
<a name="原因與影響範圍"></a>
<a name="證據保存與工具限制"></a>
<a name="v228-r1-正數-timeout-專項2026-11-03"></a>
<a name="v228-r2-專項完成2026-11-0304"></a>
<a name="r2-窗口候選與證據"></a>
<a name="原生校準與工具限制"></a>
<a name="v2210-r4-正數-timeout-專項2026-11-05"></a>
<a name="v2210-r3-補驗2026-11-05"></a>
<a name="v2210-r1-安裝版驗收2026-11-05"></a>
<a name="v2210-r2-補驗能力確認2026-11-05"></a>
<a name="v2212-r1-三頁與刷新專項2026-11-08"></a>

以上舊錨點保留相容入口；其原始正文見歷史驗證導覽。

## v2.2.13 R1 選路、黑名單與來源驗收（2026-11-08）

使用者自行更新後另行授權本輪，以乾淨 main bb4ca71／v2.2.13 為基準。主代理使用唯一 IAB 自有分頁，固定 BV1tFZZBQE57／P1／Auto／1 倍，沿網站保存位置播放，不重置預算、清除學習或改網站 timeout。保守 T0 為 10:26:30 Asia/Taipei，操作截止 10:51:30、總截止 10:56:30；10:48:06.158 已完成清理，跨度上界 1,296.158 秒。第一個清單呼叫沒有獨立精確時戳，T0 不作效能計時。

**本輪未全部通過：** 安裝層核心四個 PASS、一個 INVALID；指定固定站的 R1 因操作方法無效，兩個條件式實機分支證據不足。隔離記憶體五案通過，支持原計畫 B0／N1 兩個 N 層核心項目及 Native 契約；不代算安裝版黑名單增刪或全部可信清單更新。原 I／N 混合核心合計六 PASS／一 INVALID，清理完成不表示全部核心驗收通過，不自行補跑。

| 案例 | 層級 | 結果 | 實際證據與限制 |
| --- | --- | --- | --- |
| E0 完整身分 | I 核心 | PASS | Tampermonkey 5.5.1／2.2.13；當前包裝內完整本體 532,263 bytes、SHA-256 同正式附件。Runtime／ControlCenter／Transport 各一個，Fetch／XHR hooks installed。 |
| R0 一般選路 | I 核心 | PASS | Auto／1 倍、靜音讀值保持，操作讀值進度 2,098.33→2,339.75 秒，清理時 2,756.02 秒；影音有匹配的 HTTP 206 成功摘要。曾由 mirroralib 供影片、mirroraliov 供音訊，後續都走 mirroraliov；不宣稱固定時長無卡頓或效益。 |
| R1 模式與 Native 操作 | I 核心 | INVALID | Native false→true→false、保存及關閉重開子項通過；預定固定 mirroralib 未成立，鍵盤操作一度保存 mirroraliov，立即還原 Auto。此項不算產品 FAIL 或指定站 PASS。 |
| B0 黑名單增刪／排除 | N 核心 | PASS | 真實 RestrictionStore／Routes＋獨立記憶體，固定／自動／Native 均不能繞過黑名單；移除後可選，另一筆原限制保持，影片限制不誤傷同主機音訊。 |
| B1 安裝版限制 | I 條件式 | 證據不足 | 當前有效限制清單為空；UI 無單筆新增／刪除入口。沒有把合成限制寫進 GM，也不以整體清除學習製造案例。 |
| N0 Native 來源接線 | I 核心 | PASS | 開啟時 Akamai 出現在 native-signed 合格候選；cosov 在 root／Native／Catalog 三種角色都因 default-unavailable 排除。關閉後排名只有 Catalog；既有路線可繼續實傳，沒有要求 Native 必須勝出。 |
| N1 可信來源集合更新 | N 核心 | PASS | 同集合重排保留 authority／handle；新集合撤銷舊 handle、最多四來源，低信任及逆序 API 不回滾。此為合成內容的真實元件整合。 |
| N2 安裝版完整刷新分支 | I 條件式 | 證據不足 | 已看到 page-hint→trusted-api 提升與新授權；未配對兩次 trusted-api 集合替換、同集合重排或舊在途完成，不把來源提升擴張為這些分支通過。 |
| Z0 清理與資料保存 | I＋N 核心 | PASS | 正式保存設定除 updatedAt 外逐欄等於原值；媒體 paused／muted=true、rate=1、error=null。Debugger／物件群組清理、自有分頁零；記憶體整合 timer／listener 零，沒有清除學習。 |

### 來源與實際派送的證據範圍

初始已確認影片表示為 2160／AV1，bandwidth 11,642,829；當時四個來源來自 page-hint。自然 XHR playurl 回應摘要為 HTTP 200、code 0、DASH，接納 21 影片／3 音訊表示。原影片群組由 authority 6 更新為 30，原音訊由 22 更新為 46，均成為 trusted-api 且各兩筆精確來源；當前 Auto 後續選到另一個 1080／AV1 表示，authority 33、bandwidth 2,515,924。沒有強制畫質或把不同表示的需求硬相比。

接納主機為 cosov 與 Akamai；接納不代表放行，cosov 的禁止原因仍生效。Native 開啟時 Akamai 合法候選未必勝過目前足速 Catalog；關閉後 Catalog-only 排名與新的成功傳輸符合設定。以上是已核對安裝程式的當前快照／接線事實，不是完整 Network 時序、所有晚到工作或換站效益證明。

### 操作偏差與方法限制

初次固定站鍵盤操作遭自動審查拒絕，使用者隨後明確批准暫時固定 mirroralib、還原 Auto 及 Native 往返。CUA 直接點 closed ShadowRoot 內容不支援；已核對命中的 CDP 原生滑鼠可操作按鈕與 checkbox。raw CDP key dispatch 不支援，改用工具指定的 tab keypress。原生 select 逐鍵立即觸發 change，加上非同步保存 pending，使預定 Home＋四次 Down 沒有建立目標；實際一度選成 mirroraliov，這是測試操作偏差，已還原且沒有再嘗試固定站湊通過。

入口重開初次位於選單動畫過程，核對新矩形及實際命中後才成功點擊；沒有改網站樣式或直接呼叫 show／產品命令。身分斷點短暫暫停均解除，未將其時間算成網路期限或播放故障；區塊內唯讀 handle 未跨呼叫保留後，只重取頂層引用，沒有重新導覽。證據落地初稿被審查視為可能含 URL 的 source 欄位而拒絕；後續只保存經白名單核對的布林、枚舉、數字及主機，不保存簽名 URL、路徑、查詢或物件。

總覽曾顯示恢復狀態文字，同時真正媒體仍前進且 error=null；本輪沒有調查這項狀態文字的因果，不據此新增恢復成功或產品故障結論。沒有重測已通過的五分鐘／二十分鐘熔斷窗口，也不把自然顯示的等級／進度當作本輪新熔斷驗收。

### 隔離整合與清理

N 層使用非入口真實 Session／Vault／Routes／RestrictionStore／EvidenceStore／PlayurlController／Adapter 與獨立記憶體鎖，共五案 PASS。外部 Fetch／XHR／GM 入口有拒絕檢查，呼叫數零；每案獨立資源、結束 timer 零、dispose 後 listener 零。私有初始 oracle 誤認固定站被黑就應整體 block，已依既有合法 fallback 政策校正為不得選或物化被黑站；原失敗保留，不算產品缺陷。Native 黑名單直接斷言在同一 N 層補齊，原四案結果保留，不追加瀏覽器輪次或正式案例數。

本輪僅改 Native 與暫存固定設定，最後正式 GM 保存值和原設定逐欄一致，沒有回灌整份學習。正常播放及其他分頁合法新增學習繼續保留。導覽後立即真正靜音，所有取得的媒體讀值均靜音；最初載入至首次確認及未採樣區間不新增全程無聲的量測保證。最終暫停靜音、解除自有斷點／Debugger／物件群組並關閉分頁；沒有工具網路攔截、頁內採樣器、訂閱或週期 timer，也沒有操作使用者 Chrome。

私有證據目錄為 .work/iab-testing/2026-11-08-v2.2.13-bb4ca71-R1：PLAN、BASELINE、INSTALLATION、SOURCE_PROMOTION、METHOD_LIMITS、HOOKS、CASES、UI_FINAL、SETTINGS_RESTORATION、CLEANUP、兩張畫面及 controlled 結果／38 檔輸入雜湊。五份 Release 原件與各層證據各自保持；本輪不新增正式 2,261 案計數。文件只保存本機，不提交推送、升版或發布；產品、正式測試、版本與 Release 不變。

## v2.2.13 R2 本版變更接線補驗（2026-11-08）

依使用者批准的「受控整合＋短實機、分層結案」，以 main bb4ca71／v2.2.13 及既有六份未提交文件為基準。開始時間為 11:24:39 Asia/Taipei，總上限六十分鐘；四組受控補驗在二十五分鐘期限內完成，IAB 自 11:30:21.781 起算、11:39:04.552 清理完畢，耗時 8 分 42.771 秒。既有正式 2,261 案與 R1 五案不重跑，R1 原始判定及限制不回填。

**本次受控補驗完成：** C1–C4 共八個私有組合案例全部通過，清理通過；唯一實機刷新專項沒有取得所需配對，列為證據不足。這是使用者已批准的分層結案，不代表所有安裝版分支均經實測。固定主機、選單、三頁、一般播放／倍速、timeout 及熔斷窗口均不列入本輪測試。

| 項目 | 層級／結果 | 新增證據 |
| --- | --- | --- |
| C1 限制提交到選路 | N 私有受控，3／3 PASS | 保存前失敗不發布提案；保存後拋錯但權威吻合可確認；清除讀回未知保留最後確認限制，恢復後依權威更新。舊 payload 不復活或覆蓋較新限制，斷言連到真實 Routes 輸出。 |
| C2 來源接納到起播 | N 私有受控，1／1 PASS | 前十六原始位置含非法及重複值；第十六筆接納、第十七筆無精確授權，共四來源。首個 Native 備援被黑後，真 Measurement 實際探測後續合法 Native；三候選、Native 備援一筆、每筆 256 KiB 上限保持，被黑與第十七來源不探測／學習。 |
| C3 共享認領到探測 | N 私有多實例，2／2 PASS | 兩組真 Store／Routes／Measurement 共用 FIFO 鎖，同控制版本只啟動一次優先探測，保存確認先於探測；取消不退還。另一 Store 清除新世代後，舊 pending 完成不能復活標記或啟動第二／第三候選。 |
| C4 多候選到重試送出 | N 私有原生替身，2／2 PASS | A 吞吐較高卻超期，B 與 C 合格而 B 更快，控制器僅準備 B。替身 send 返回前不提交 B 親和，接受後才提交；B 認領前失效則拒絕原許可，不轉授 A／C，網站請求沿當前合法原路線送出。 |
| I-FRESH 可信集合再次刷新 | I，證據不足 | 完成唯一三分鐘窗口，未配對同內容／表示的兩次 trusted-api 來源更新。觀察點未自然命中，不宣稱已校準全部實機作用域，也不把缺席判成產品失敗。 |
| Z0 設定與資源清理 | N＋I，PASS | 工具設定寫入零，正式保存設定逐欄完全相同；不清除或回灌學習。媒體暫停且靜音；registry／timer／斷點／物件群組及 Debugger 清理、自有 IAB 分頁零。 |

### 九項改動與證據沿用

| 本版改動 | 正式契約／R1 沿用 | R2 新增及安裝層界線 |
| --- | --- | --- |
| ① 限制清除確認 | 正式保存失敗／未知等契約；R1 基本增刪排除 | C1 補保存結果到實際選路；未在正式 GM 製造失敗或清除。 |
| ② 權威通知 | 正式亂序／重入契約 | C1 舊通知與恢復後權威到選路；真正 GM 跨頁通知仍未測。 |
| ③ Native 起播漏選 | 正式候選契約；R1 Native 一般接線 | C2 首備援禁止後繼續查找並實際探測。 |
| ④ 重試替代站 | 正式多候選政策與既有傳輸契約 | C4 控制器到適配器精確交接；合成原生事件不稱為 IAB 原生證據。 |
| ⑤ 可信 DASH 刷新 | R1 N 層集合重排、替換及撤銷；I 層來源提升 | 不重跑既有 N 案；I-FRESH 所需再次刷新配對未取得。 |
| ⑥ 共享到期再驗證 | 正式共同鎖、版本與世代契約 | C3 多實例競爭及清除交錯；不是真正雙 IAB 分頁。 |
| ⑦ 四來源與 raw16 | 正式接納契約；R1 四來源上限 | C2 將 16／17 位置接到起播候選及探測。 |
| ⑧ 超額提前拒絕 | 正式契約完整通過 | 無新原生接縫，不重測。 |
| ⑨ 禁止原因一致 | 正式順序契約；R1 各角色禁止 | 沿用原因順序，C1／C2 只新增限制到實際輸出的證據。 |

### 實機窗口、方法與限制

當前 Tampermonkey 5.5.1／腳本 2.2.13，完整本體 532,263 bytes、SHA-256 ab0c2b1ad1a80f3f9d042cad9f426fe3c7574d655629e194ee4f8f9d3affb706；Runtime／ControlCenter／Transport 各一，Fetch／XHR hooks installed。指定片 P1／Auto、原有一倍播放，不操作控制中心。當輪原設定 Native／提前重試均為 true、fixedHost 為 null、Catalog overrides 為空；這是本輪讀到的現有設定，不把 R1 的舊 false 值還原到現在。

來源窗口於 11:33:54.701 開始，以單調時間固定 180,000 ms，截止回呼晚 1.3 ms；來源於截止及之後拒收，晚讀不能延長。窗口內 Debugger 暫停零；四個觀察位置已解析為當版可執行行，但沒有自然命中，產品事件零、觀察例外及 overflow 均零。工具哨兵只證跨呼叫保存，不是產品事件。最終 hooks 最近接納 API 的時刻早於窗口起點；窗口外的新 API 摘要不能補進窗口。沒有重新導覽、切畫質、尋位或切換設定來製造第二次回應。

增量保存共十批，保存成功才推進游標；最大取回間隔 40.003 秒，落後時跳過過期時點，不連續補抓。來源收集有獨立容量與截止，這些取回間隔不等同事件遺失，但本輪也不宣稱精確十秒採樣或完整 Network。單一 ingestSequence 僅是來源順序提示，不能在同步重入下當嚴格請求配對；撤銷觀察點只在 handles 迴圈後，不能單獨證明 aliases／output roles 全部撤銷。因缺少必要事件，不作上述分支的安裝通過結論。

私有工具修正及原始失敗另行記錄：觀察器最初路徑多上一層而 ENOENT，改為正確基底；本體結尾長度多取一字元後依精確終止字串修正；窗口結束讀取時區塊內的遠端引用未保留，改於窗口外重新取得並立即解除身分暫停。這些是工具方法問題，不算產品故障或新窗口。C1／C2 初稿 guard 經交叉稽核後改為可構造 XHR、補齊 GM namespace／listener；C4 補 GM 守衛，原稿另存。C3 私有讀回 oracle 曾誤定位後續冷卻寫入，修正為認領保存→確認→probe；C4 初次清理受 Node EventTarget 布林 capture 差異影響，以獨立重現校準私有替身，保留原清理斷言。僅對新修改的私有工具重驗，沒有弱化產品斷言或重跑正式套件。

受控層外部 Fetch／XHR／GM 呼叫均零，各案 timer／listener 零；C3 另有 FIFO queue 零，C1／C2 未讀取私有 queue，不擴張該主張。三份輸入清單為 43／42／57 檔，逐項雜湊吻合。最終真正媒體 paused／muted=true、rate=1、error=null；工具只做正常播放與唯讀觀察，保留其合法學習，不保證學習整份雜湊不變。沒有本機網站服務、外部瀏覽器、要求前景、正式故障注入或重設預算。

本輪私有索引為 .work/iab-testing/2026-11-08-v2.2.13-bb4ca71-R2：PLAN、BASELINE、三組 controlled 結果與輸入雜湊、OBSERVER_SPEC、INSTALLATION、WINDOW、十批增量、OBSERVATION_RESULT、CLEANUP 及暫停畫面。文件、封存及差異檢查通過；FINAL_INTEGRITY 另確認 R1 正文、三份日誌原有內容、五份 Release 原件與正式產品／測試／工具及版本保持。現行狀態按本節及 TODO 銜接，本次只保存本機，不提交推送、升版或發布。

### R2 文件交付授權銜接（2026-11-08）

使用者在補驗結案後明確授權將本次文件更新提交並推送 main。本次交付包含同批六份文件內保留的 R1 原始紀錄與 R2 補驗結果；前文的本機保存限制仍描述各輪結案當時的授權，不是目前禁止交付。受控八案通過、實機可信清單再次刷新證據不足及所有原始限制保持，沒有新增測試、瀏覽器輪次、版本標籤或 Release。

## v2.2.13 R3 更新確認與實機觀察（2026-11-08）

使用者再次更新後明確要求先確認，再開始實機驗證。基準 main cff9597，開始工作區乾淨；保守時限為 18:33:11–18:53:11 Asia/Taipei，18:47 已開始清理，18:48:14.531 關閉唯一自有分頁。只針對尚缺來源刷新接線，未操作控制中心設定、固定主機或重測熔斷／播放矩陣；沒有重新導覽或改畫質製造第二輪。

| 項目 | 結果與證據界線 |
| --- | --- |
| 更新確認 E0 | PASS。新文件 GM_info 為 Tampermonkey 5.5.1、腳本 2.2.13；完整本體 532,263 bytes、SHA-256 ab0c2b1ad1a80f3f9d042cad9f426fe3c7574d655629e194ee4f8f9d3affb706；Runtime／ControlCenter／Transport 各一，Fetch／XHR hooks installed。 |
| 前置可信集合變更 | 取得實機事實。350 筆前置事件中有 11 筆可信 API accepted；其中 240 筆同 generation／epoch／representation 的可信集合變更能串接前筆 authority、當次 ingest 及後續 Adapter accepted。新 authority／handles、實際接納集合與最多四來源的局部斷言均符合。這些資料全屬 prelude，不回填正式窗口。 |
| 正式 I-FRESH 窗口 | 證據不足。唯一 180,000 ms 窗口沒有新增來源事件，停止回呼晚 12.7 ms；errors／overflow 均零。同集合保留分支未出現，舊 aliases／output roles 實際撤銷及晚到控制拒絕亦不由前述資料代算通過。 |
| 附帶播放現象 | 當次正常播放未成立：原生媒體讀值 readyState 0、currentTime 0、paused=true、error=null；最後影片傳輸摘要為 status 0，收尾畫面為黑。網站顯示的保存位置不能代替原生進度，未確定是網路、網站或腳本造成，不改寫 R1 當時播放結果。 |
| 清理 Z0 | PASS。設定逐欄相同、changedSettingKeys 為空、工具設定寫入零；真正媒體暫停且靜音。使用者腳本作用域的 registry／sentinel／timer、全部自有斷點、物件群組及 Debugger 已釋放，唯一自有分頁關閉。沒有清除或回灌正式學習。 |

### 作用域校準與前置資料

本輪先按已知腳本 URL／包裝偏移預置四個不暫停條件，並以新文件完整本體與實際 resolved 行核對。頁面 Runtime.evaluate 查 registry 為 false；在同腳本 Measurement tick 的短暫身分斷點內，使用者腳本 globalThis 查同 key 為 true，工具哨兵分別為 null／59。這證明頁面與使用者腳本作用域不同，不能以相同 executionContextId 假定全域綁定相同。改以自有 registry 的遠端引用讀取後取得 350 筆前置列，未持有播放器／核心物件；這是工具修正，不是產品修改。

新觀察器使用有界數字 ingest stack／finally 配對，不再以單一全域 sequence 當嚴格請求證明；四條條件均有私有 VM 校準。前置 240 筆變更的 authority 鏈、callId、集合／handle 斷言及 Adapter accepted 配對不符均零；同集合案例零。資料只保存數字、枚舉、主機與集合比較布林，沒有保存原始 URL／query／handles，也不從新 handles 推論舊索引已全部撤銷。正式窗口啟動前曾因讀錯作用域未 arm；修正後只啟動一次，不延長、不拼接前置為窗口。

R2 當時已保留作用域未命中限制；本輪提供了可重現的新工具原因，不能用 R2 的零列當作來源函式未執行證明。R2 的原判及原始資料保持，不追改成 PASS。環境清單未列出使用者 ambient 所示管理器分頁，但新建的唯一 IAB 分頁可正常核對實際管理器與本體；未推論環境整體不可用，也未轉用外部 Chrome 或要求前景。

設定確認初稿以 JSON 字串比較，因鍵順序不同誤得 false；使用同一份已取得資料逐欄正規化比較後，全部欄位一致，沒有為此重讀、重寫或還原設定。當輪 Native／提前重試原本為 true，保持原值。導覽後立即真正靜音；未把黑畫面、空媒體或工具準備時間算作正常播放窗口，不新增效用結論。

私有證據位於 .work/iab-testing/2026-11-08-v2.2.13-cff9597-R3，含 PLAN／BASELINE、OBSERVER_SPEC、INSTALLATION、SCOPE_PROOF、PRELUDE 與獨立分析、WINDOW、增量與 OBSERVATION、TRANSPORT_CURRENT、CLEANUP 及黑畫面。產品、正式測試、版本與 Release 不變，正式 2,261 案不重跑；本輪文件只保存本機，不提交推送或發布。黑畫面與密集可信回應的原因尚待另立調查，不自動追加故障或播放窗口。

## v2.2.13 黑畫面獨立調查（2026-11-08）

使用者另行建立調查目標後，先稽核 R3 作用域、媒體與 status 0，再完成一次 B1 自然觀察及兩個隔離元件反證。完整方法、去敏數字、原因分類與限制集中於[單一調查紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md)，不延長或補寫 R3。

B1 管理器／完整本體吻合正式 v2.2.13；沒有起播身分暫停，同一 DOM backendNode 的直接／prototype 讀值從初始化 0 轉為 readyState 4、3840×2160，進度與畫面相符。180 秒內保存的 105 筆 XHR 終止為 104 成功／206、1 可信 abort／0，沒有保存到 failure 或兩種 timeout；這是終止子集，不是完整請求分母。Network 早段截斷，只有八筆窗內子集、七筆完整終止配對；晚讀與窗口外資料分開。不能據此宣稱全程無網路錯誤或固定時長順播。

R3 清理前零值與黑畫面保留；其清理後 paused 不代算清理前狀態。新方法未回溯排除 R3 錯元素／getter，也無 R3 起播暫停與請求終止的因果配對。兩個私有真元件案例確認換簽名不直接取消已接受 Fetch／XHR 或丟本文，但舊授權信用拒絕與網站／網路其他機制仍需對應證據。**本次根因未識別，沒有確定產品修補，也不新增完整安裝通過判定。**

最終媒體真正暫停靜音、觀察 registry／alias／timer／斷點與引用解除、相關 CDP domains 關閉、自有分頁零。工具沒有設定寫入、清除或回灌學習；正常合法學習保留。產品、正式測試、版本與 Release 未改，本輪只保存本機，不提交推送或發布。

### 人工點擊可播放與原判讀更正

使用者隨後回報在 Codex 瀏覽器點擊即可播放並提供畫面，與 B1 可播放證據一致。R3 未驗證正常點擊後仍失敗，故先前將「當時未播放」概括為「無法起播」的說法撤回；本輪沒有建立播放缺陷。這是代理的驗收判讀錯誤，不能以「原因未識別」繼續暗示已有產品故障。原始零值／黑畫面留作當時觀察，現行結論依[更正紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#使用者人工播放與判讀更正)；未另開瀏覽器窗口或操作使用者分頁。

## v2.2.13 R4 自主接線補驗（2026-11-08）

依使用者新目標，以 main cff9597／正式 v2.2.13 與既有七份文件變更凍結基準，先完成觀察器校準，再使用唯一自有 IAB。**本輪已結案並清理，核心可信 API 刷新補驗仍未完成：必要接納事件沒有出現，判為證據不足。** 沒有新的產品 FAIL，也不將正常播放或工具校準代算刷新通過；R1／R2／R3 與人工播放更正保持。

| ID／項目 | 結果 | 實際證據及界線 |
| --- | --- | --- |
| E0 本體與執行身分 | PASS | Tampermonkey 5.5.1／腳本 2.2.13；當前包裝包含正式完整本體 532,263 bytes，SHA-256 ab0c2b1ad1a80f3f9d042cad9f426fe3c7574d655629e194ee4f8f9d3affb706。Runtime／ControlCenter／Transport 各一，Fetch／XHR hooks installed。 |
| P0 正常播放前置 | 成立，不重計舊播放案例 | 原生媒體自然由初始化進入 readyState 4／3840×2160，操作讀值進度 3727.67→3822.07→3882.08 秒、paused=false、muted=true、error=null，網站顯示 Auto。無須點擊便已播放；沒有將起初 readyState 0 判成故障，未另驗倍速或固定時長順播。 |
| F1 可信集合變更及撤銷 | 證據不足（核心） | 唯一 180 秒內有 48 列，但 trusted-api 接納／登記零；沒有可信→可信 changed-set，不能判定舊 handles／aliases／output roles 的刷新撤銷實機通過。 |
| F2 同集合保留 | 證據不足（條件式） | 未出現可信同集合再次接納；既有正式／受控契約保持，不以其他來源追加代算。 |
| F3 晚到控制拒絕 | 未執行（條件式） | 本輪沒有設置安全且具名的控制拒絕觀察，亦未注入舊工作；不宣稱所有晚到結果已拒絕。 |
| Z0 清理與資料保存 | PASS | 正式設定逐欄相同、工具設定寫入零，不清除／回灌學習；媒體真正暫停靜音。雙作用域 registry／alias、timer、五個自有斷點與物件群組解除，相關 CDP domains 關閉，自有分頁已關閉；使用者分頁未操作。 |

### 固定窗口與來源辨識

IAB 自第一次能力檢查 19:34:19.802 Asia/Taipei 起算，19:41:32.308 完成自有分頁清理，耗時 7 分 12.506 秒。來源觀察在導覽前就緒，從首事件 19:35:21.011 自動開始 180,000 ms，停止回呼晚 0.6 ms；截止及之後拒收。四個本體位置零起算 547／550／2622／7552，加一行包裝後均實際解析並命中；窗口內及起播前沒有身分暫停。必要唯一實例／hooks 核對只在固定窗口後、媒體已暫停時進行，完成解除；不拿該暫停評估播放或網路期限。

48 列是兩筆 ingest、四十四筆登記及兩筆 Adapter accepted。實際來源為二十四筆 page-hint 初始登記、二十筆 player-mpd 追加；accepted 各一。**player-mpd 不是 trusted-api**，不能把這兩個 accepted 誤稱為可信 API 提升或刷新。Transport 當時 lastPlayurl=null 亦未提供可信接納佐證；不將此摘要外推為整站完全沒有 API 請求。

四十四筆來源數最多四，當次新 handles 均能在既有索引解析。privateReadErrors／errors／overflow／stackDepth 均零，證明本輪私有欄位讀取已實際工作。二十筆非 refresh 追加保留舊 handles／aliases，且當次接納清單不必等於累積來源；這符合既有低信任追加政策，不算刷新 FAIL。未自然出現的 trusted 分支沒有以舊 R3 與本輪不同條件拼接通過。

增量與完整副本按序號核對，48 列沒有衝突或窗外事件；保存成功才推進續讀游標。實際工具準備／往返使部分取回晚於十秒目標，沒有連續補抓或宣稱精確十秒取樣；固定來源期限、容量與取回時間分開保存。沒有建立全站 Network 分母，也不新增媒體週期錄製器；媒體僅作操作前提及旁證，未直接保存倍率，故不新增一／兩倍契約通過。

### 方法與交付

私有觀察器先以 Node 26.8.1 的真私有欄位 class／VM 校準，來源 stack、首次事件自動期限、兩作用域 alias、超額與停止清理均成立；Map 讀取前限制 aliases≤1,024／outputs≤1,152，輸出主機排除 IP。不呼叫產品資格／選路／控制方法、不修改回應，不為湊樣本刷新、尋位、切畫質或改設定。所有原始 URL／query／handles 與播放器／核心物件不落地。

私有索引為 .work/iab-testing/2026-11-08-v2.2.13-cff9597-R4：PLAN／BASELINE、OBSERVER_SPEC／VALIDATION、RESOLVED、八批增量、WINDOW_FINAL／ANALYSIS、BODY_IDENTITY／INSTALLATION、三個媒體讀點、畫面及 CLEANUP／TAB_CLEANUP。正式 2,261 案及已通過熔斷窗口不重跑，產品／正式測試／版本／Release 不變，正常合法學習保留。本次僅本機記錄，不提交推送、升版或發布；未完成的核心項目保留為具體證據缺口，不因輪次清理完成改寫通過。

## v2.2.13 R5 受控真實 API 接線（2026-11-08）

R4 之後先離線追查合法觸發：已保存網站來源顯示再次選同一 Auto 可能直接返回，play／pause／一般 seek 也不保證取得新 playurl，因此沒有盲目重跑。該來源為 2026-11-04 快照，不冒稱當前網站全部行為。使用者隨後明確批准新的最多十五分鐘受控輪次、最後五分鐘清理，以及最多三筆官方播放資料 GET；R4 不延長或回填。

**本次批准的受控安裝版 API→Vault 核心接線完成。** E0／M0／F1／Z0 通過；F2 沒有同集合回應，仍列證據不足；晚到控制及網站 SDK 自然採用未新增實測。工具發出的請求不能改稱網站自然刷新，原 R1–R4、既有 N 層／受控通過及人工播放更正全部保留。

| ID／項目 | 結果 | 當次證據 |
| --- | --- | --- |
| E0 完整身分 | PASS | 正式本體 532,263 bytes／SHA-256 ab0c2b1ad1a80f3f9d042cad9f426fe3c7574d655629e194ee4f8f9d3affb706；Tampermonkey 5.5.1／2.2.13。Runtime／ControlCenter／Transport 各一，Fetch／XHR isInstalled 的純身分比較均為 true。 |
| M0 真實 API 接納 | PASS（I 受控） | 經頁面普通 Fetch hook 順序發三筆 WBI playurl GET，皆 HTTP 200／code 0、21 video／3 audio，實際 trusted-api 請求序號 4／5／6 分別配對 ingest、24 筆登記及 Adapter accepted。工具預算確認三筆後封存，沒有第四筆。 |
| F1 可信集合刷新與撤銷 | PASS（I 受控） | 共72筆，均為同 generation／epoch／representation 的 trusted→trusted changed-set；24組各連接三次 authority 修訂。新 handles 可解析、接納集合正確且每組兩來源；舊 handles 已不存在，未重新接納的舊 exact 歸因／aliases 已移除，登記完成邊界的該表示 output roles 為零。 |
| F2 相同集合保持 | 證據不足（條件式） | 三次真回應全部 changed-set，same-set 零；不更改回應或 cache 強迫出現，原 N／受控同集合契約保持，不新增 I 層通過。 |
| F3 晚到控制／自然 SDK 採用 | 未執行（條件式） | 沒有注入舊在途工作或讓 SDK 採用工具回應，不推論所有晚到路徑或網站自然端到端通過。 |
| Z0 清理與資料保留 | PASS | 工具設定寫入及學習清除／回灌零、十二個設定欄位相同；三筆 metadata 均已完成。媒體暫停且靜音，雙作用域 registry／alias、budget registry、timer、全部自有斷點、物件群組及 Runtime／Debugger 解除，自有分頁關閉、使用者分頁未動。 |

### 執行方法與實際時間

IAB 自 20:01:15.712 Asia/Taipei 起算，20:11:25.030 關閉自有分頁，耗時10分9.318秒，十五分鐘硬期限內完成。正常播放前提以網站可信播放按鈕操作確認：初讀 paused=true／readyState 1 後沒有判為故障；點擊後待資料成立，原生 readyState 4、進度 3882→3890.62 秒、rate=1、error=null，再真正暫停靜音。Auto 自然由4K選到1080，未強制畫質，不新增倍率或定時順播矩陣。

自動審查首先拒絕「導覽前設條件觀察點」，理由為可能除錯暫停干擾起播；該方案沒有執行。安全替代為先正常載入、靜音及暫停，再核對完整本體、加入四個非暫停來源位置；沒有重試導覽前設點。被拒區塊未建立 cdp 變數，後續宣告疏漏在導覽後造成一次 ReferenceError，立即以明確宣告修正並讀回真正靜音；首次可見媒體仍暫停，最初至確認的聲音狀態未完整量測，不宣稱起播前全程無聲。

工具只讀當前文件公開 bvid／cid 與 localStorage 的 wbi_img_url／wbi_sub_url 兩個公開圖片鍵；簽章算法按保存的官方來源核對，獨立 Node MD5 九組向量及合成 WBI 對照通過，沒有執行整份網站 bundle。真 GET 沿用既有登入狀態，不輸出 Cookie、圖片鍵、簽章、URL／query 或回應本文；不修改回應、網站 timeout、設定、cache、SDK 命令或產品預算。第三筆在第二批完成後至少兩秒，並非額外媒體探測。

來源窗口從首受控接納 20:05:12.583 自動開始180,000ms，停止回呼晚11.3ms；78列序號連續且全在截止前（3 ingest／72 registered／3 accepted），errors／privateReadErrors／overflow／stackDepth均零。觀察游標沒有暫停或截斷；同一窗口增量與完整讀回保存，不把身份核對時間算入該窗口。沒有全站Network分母或新診斷管線，也不宣稱取回固定每十秒。

窗口後的身分核對曾因完整 Transport.snapshot 呼叫被自動審查拒絕，該方法沒有執行；立即解除暫停，改為只讀實例數與 HookInstallation.isInstalled 的純函式參照比較。最終核對仍在媒體暫停、來源窗口已停止的條件下進行，完成解除；工具方法偏差不算產品 FAIL，不回填播放或傳輸期限。

### 證據與結案界線

撤銷斷言只證登記完成、Controller 寫入新 output roles 前的既有索引狀態；不是永久禁止同 URL 作合法 Catalog 請求，也沒有單靠這些布林代算所有晚到控制被拒絕。真回應只由受控 Fetch caller 消費、未傳給網站 SDK，所以本結果不能證 SDK 自然切換清單或實際換站效益。已通過的選單、三頁、timeout與熔斷窗口沒有重測。

私有索引 .work/iab-testing/2026-11-08-v2.2.13-cff9597-R5 保存 PLAN／BASELINE、準備規格、批准範圍、METADATA_PREFLIGHT／12／3／BUDGET、BATCH／INCREMENT／WINDOW_FINAL、BODY_IDENTITY／INSTALLATION、ANALYSIS、媒體及清理。完整性、文件／封存／差異檢查由最終紀錄核對；產品、正式測試、版本及五份Release原件保持，沒有新增正式2,261案數、提交推送或發布。正常合法學習保留，不以全份GM雜湊不變作資料保留標準。

結案檢查已實際通過：docs:check、archive:check、git diff --check；FINAL_INTEGRITY 確認正式非文件範圍、五份發行原始bytes、三份追加日誌及R1–R4／人工播放更正保持。COMPLETION_AUDIT 按完整自主目標及後續明確批准的受控範圍逐項對照，本輪受控API接線核心完成；F2／F3與自然SDK界線不改為通過。所有紀錄僅本機保存，沒有自動追加輪次。

### R4／R5 與判讀更正文件交付授權（2026-11-08）

使用者於各輪結案後明確要求將 R4／R5 驗收及先前判讀更正一併提交並推送 main。本批七份文件也保留同批 R3／B1 原始觀察、調查與更正；前文「只存本機／不提交推送」仍描述各輪當時範圍，不是目前禁止交付。R4 不足、R5 受控核心完成、條件式／自然 SDK 限制與「未建立播放缺陷」更正均保持。此次只交付文件，不新增瀏覽器驗收、執行期測試、版本、標籤、封裝或 Release。


## v2.2.14 完整正文保存（2026-11-09）

# BiliCDN_TW v2.2.14 完整驗證報告

日期：2026-11-08（Asia/Taipei）。基準 main／8f3cf2f，v2.2.13；本次採離線清理交付。

## 驗收結論

建置改用唯一版本占位符，封存檢查支援額外私有清單；完成本機工作分類、封存與可重建快取刪除。十八套件／2,269 案、verify、文件、公開／本機封存及安全差異審查通過。沒有刪除缺乏證據的產品邏輯，也沒有調整產品政策；公開發布核對另記於下節。

使用者更新後的本版必要載入身分驗證亦已通過，範圍及 R1／R2 原始限制見[本輪結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2214-載入身分驗證2026-11-08)，不擴張為其他功能重測。

## 自動驗證

固定提交的十八套件／2,261 案基線通過；原案例名稱及參數展開零遺失，新增八個工具契約，共 2,269 案全數通過，failed／skipped／todo／cancelled 均零。工具套件為 226 案；新增前的拒絕證據與沙箱 Git 暫存寫入限制另存本輪紀錄，基線使用固定提交隔離副本，不將環境失敗算成產品失敗。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 41 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 107 | PASS |
| state | 81 | PASS |
| application | 837 | PASS |
| adapters | 210 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 108 | PASS |
| tooling | 226 | PASS |

最終型別、103 模組架構、全部測試、唯讀格式、文件、公開／本機封存及 verify 已實際通過。verify 再執行 2,269 案、可重現建置、語法、退役標記與暫存封裝／校驗。文件檢查保留七個不可變舊斷鏈、434 個搬移後原網址限制及十八個私有證據未核對，不將它們改算有效連結。本機封存核對 11,922 檔，包含本輪新增 1,571 檔；無雜湊或所有權差異。

正式腳本 532,263 bytes；將上一版唯一 @version 改成 2.2.14 後，與新版完整腳本逐位元組相同，證明沒有其他執行期內容差異。SHA-256 為 e1c66d9e3933b6f7138a5acbff445203ff01c0fe82be20d4bb253dec8d6c5a76。

## 安全差異

Codex Security 已封印並讀回 8f3cf2f→407c0c4 的不可變差異：四個來源項目及 metadata／指南均覆蓋，漏洞與待釐清安全候選為零。掃描 ID：64957be7-dd52-40b9-86e5-72f8fd40965b；manifest SHA-256 所屬封印與完整結果由本機 Codex Security 保存。後續僅文件、版本、封存登記及產物，不變更受審程式。

工具回報用量為 input 1,803,839（cached 1,788,672）、output 2,582，total 1,806,421 tokens；是工具按對話來源回報的計數，不當成獨立新輸入量。Daybreak advisory 為 not_granted；本次 canonical 完成結果已實際讀回。

## 清理與功能保持

| 項目 | 實際結果 |
| --- | --- |
| 舊工作封存 | 1,571 檔、154,865,201 bytes；逐檔複製校驗後移除原位置 |
| 可重建快取 | 刪除七檔、41,460,492 bytes（約 39.54 MiB）；保留重建依據及刪前雜湊 |
| 正式功能與測試 | 未證實無用途的邏輯保留；原 2,261 案不刪減，新增工具契約獨立列示 |
| 原始資料 | 報告引用證據原位保留；既有封存、日誌、baseline 與 Git 保持 |
| 工具環境 | 現用 Node 26.8.1／npm 11.19.0 與根目錄依賴保留，dist 維持三項正式輸出 |

逐項分類及限制見[清理報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CLEANUP_v2.2.14_2026-11-08.md)。

## 來源隔離與實際安裝

發布時未執行瀏覽器或來源隔離；使用者更新後另獲授權的[載入身分驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2214-載入身分驗證2026-11-08)已完成。只確認本版所需的管理器、完整本體、唯一實例與 hooks，不重測三頁、播放、選路、黑名單、Native 刷新或熔斷窗口。v2.2.13 原判定與更正見[上一版正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-完整正文保存2026-11-08)，不轉算新版功能通過；提前重試效用 FAIL、自然效益未知及真正跨頁限制保持。

## 公開交付與安裝結案

已原樣封存 v2.2.13 五份原件並封裝 v2.2.14。main 與 v2.2.14 標籤於發布時均核對為 fa7eb6dd777785e4bdef1ff14d6c8cda4df4d326；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.14)非草稿／預覽版，唯一附件為 BiliCDN_TW.user.js。

公開 latest 的既有精確網址已實際 GET，HTTP 200、@version 2.2.14、532,263 bytes，完整 SHA-256 與本機產物及 GitHub asset digest 一致。標籤與五份發行原件保持發布提交；Release 報告的待核對描述封裝當時，不回寫。後續載入身分驗證已完成，未因此恢復歷史功能窗口；驗證當時先只存本機，結案後使用者另行要求提交並推送文件，不升版或發布。

## 歷史驗證導覽

版本、議題、日期與完整歷史由 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md) 維護；以下舊錨點只提供相容導引。

## v2.2.14 載入身分驗證（2026-11-08）

使用者更新後明確要求只驗本次變更，基準為 ae04bef。R1 於 21:22:58–21:31:40（Asia/Taipei）完成完整本體配對及清理；暫停式身分操作遭自動審查拒絕，因此 R1 管理器／單例／hooks 原結果保留為未完成，不改算通過。使用者後續明確授權自主補驗，R2 於 21:34:20–21:36:49 完成剩餘身分核對及清理，未超過五分鐘上限。

| 項目 | 結果與證據 |
| --- | --- |
| 完整載入本體 | PASS。Tampermonkey 包裝中包含完整 532,263 bytes，與正式附件 SHA-256 e1c66d9e3933b6f7138a5acbff445203ff01c0fe82be20d4bb253dec8d6c5a76 相同；R2 新文件前置亦相符，不另重跑功能案例 |
| 管理器及版本 | PASS。實際 GM_info：Tampermonkey 5.5.1／script version 2.2.14 |
| 唯一執行實例 | PASS。以本文件同一腳本的建構原型 queryObjects，RuntimeController／ControlCenter／TransportAdapter 各一個 |
| Hooks 所有權 | PASS。讀取 Transport 私有安裝狀態與純 isInstalled 比較；Fetch／XHR 均 true，hookState=installed；沒有呼叫產品 snapshot 或命令 |
| 清理 | PASS。兩輪自有分頁均關閉，最後 IAB 自有分頁零；真正媒體 muted／paused 均 true、error=false，Debugger／Runtime domains 及物件群組釋放，設定寫入與學習清除均零 |

R2 透過既有 DOM click handler 的唯讀閉包作用域取得 GM_info 與建構原型，沒有點擊入口、開啟選單、設斷點或暫停 JavaScript；paused 事件為零且游標未截斷。最初一次讀取發生在入口 DOM 尚未出現，回報 Invalid parameters；新狀態出現後重新定位，沒有重載或重開功能窗口。R1 兩次自動審查拒絕及其限制保留為工具事件，不當成產品失敗。

私有 PLAN／IDENTITY／CASES／CLEANUP 位於 .work/iab-testing/2026-11-08-v2.2.14-ae04bef-R1 與 R2。結論限於「v2.2.14 正確載入、本版必要身分驗證通過」，不宣稱新的一／兩倍播放、選路、黑名單、Native 刷新或熔斷結果；未修改產品、正式測試、版本、標籤或發行原件。

載入驗證結案後，使用者明確要求將本次六份文件提交並推送 main。此交付保留 R1 受阻、R2 通過、原方法事件與驗證範圍；只交付文件，不新增測試、瀏覽器窗口、版本、標籤或 Release。工具及維護日誌原先的「只存本機」保留為當時授權，後續交付另行追加。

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

## v2.2.15 完整正文保存（2026-11-09）

以下保留上一版完整正文與載入判定；目前版本見 [TEST_REPORT](../../../docs/TEST_REPORT.md)。

# BiliCDN_TW v2.2.15 完整驗證報告

日期：2026-11-09（Asia/Taipei）。基準 main／dc3b6f0、v2.2.14；本次採離線模組整合交付。

## 驗收結論

完成契約功能歸位、選路帳本與純投影抽取、量測／恢復／播放器／XHR 熱點整理及測試功能分布。十八套件／2,292 案通過；原 2,269 案名稱、參數展開與相對註冊順序逐項保留。型別、架構、完整測試、唯讀格式、文件、公開／本機封存、verify、bundle 與安全差異門檻均已通過；正式 Release、遠端 main／標籤、唯一附件及公開 latest 已核對一致；交付當時沒有啟動瀏覽器。使用者更新後的本版載入身分與模組初始化確認亦已通過，範圍見[本輪結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2215-r1-載入身分與模組初始化2026-11-09)。

## 自動驗證

固定 Node 26.8.1／npm 11.19.0。原基線沙箱暫存 Git 寫入限制與允許環境下完整通過分開保存，不當成產品失敗。新增 23 案：五個架構私有邊界、十二個助手與純驗證、六個工具契約。全部 failed／skipped／todo／cancelled 為零。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 46 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 111 | PASS |
| state | 81 | PASS |
| application | 841 | PASS |
| adapters | 214 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 108 | PASS |
| tooling | 232 | PASS |

型別、107 個執行期模組架構、匯入純度、完整案例、唯讀格式、文件及公開封存已通過。最終 verify 已實際通過：再執行 2,292 案、可重現建置、語法、v2-only／退役標記及暫存封裝校驗；本機封存 11,922 檔核對通過。正式腳本 535,486 bytes，SHA-256 96bff42ad7ac5deb9b500605b244af3598a6f67b7f93bf85d6c26992ff0b8cef。案例搬移及每階段證據見[本輪紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/MODULARIZATION_v2.2.15_2026-11-08.md)。

## 安全差異

Codex Security 已完成並封印不可變 dc3b6f0→60870f9 差異，canonical 結果已讀回。291 個來源差異項目及額外測試定義／架構支援均覆蓋；漏洞、未結案候選及 deferred 為零。掃描 ID 06be0f32-1aa1-4cdf-b535-45599ef32046；scan-reported 模型 gpt-6.1-sol／xhigh。來源抽取後的授權、原生重入與唯一所有者保持；不代表安裝版驗收。後續只有版本、文件、封存及生成物，受審程式未變。

工具計量為 input 16,914,267（cached 16,476,160）、output 56,115、total 16,970,382 tokens，coverage complete／五個 thread；這是 rollout 彙總計量，不當成獨立新輸入或費用。Daybreak advisory not_granted，canonical 完成結果已實際讀回。

## 模組責任與功能保持

application 按 routing／measurement／playback／playurl 共置控制器及窄契約，adapters 按 transport／player／playurl 分組。RouteCoordinator 保留決策、許可與親和提交；Measurement 保留 probe、鎖與取消；Recovery 保留 token、期限、補正與 SDK 派送；Observer 與 XHR Hook 保留原生操作及請求所有權。抽出助手不取得完整控制器或可公開修改的集合。

六層、Native 精確授權與預設、schema 2、四鍵、選路／熔斷 W/G/C、需求與提前重試政策及資源上限保持。三頁、設定同步生效、刷新合併、單次快照及按需詳細狀態沿用既有契約。沒有新增診斷、歷程、報告、剪貼簿或週期工作；原效用 FAIL 與未識別實機效益保持。

## 來源隔離與實際安裝

本版發布前採離線交付；使用者更新後另行授權的[載入身分與初始化核對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2215-r1-載入身分與模組初始化2026-11-09)已完成。只確認本版重構所需身分與接線，未重跑已通過的播放、選單或熔斷窗口。v2.2.14 載入身分通過只屬舊版，保存在[原版完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2214-完整正文保存2026-11-09)，不轉算新版通過。自然通知交錯、真正跨分頁與提前重試實機效益限制仍保持。

## 公開交付與安裝結案

v2.2.14 五份 Release 原件已逐位元組封存並校驗；v2.2.15 五份本機產物與發行提交逐位元組一致。發布前核對發現 Git 正規化報告行尾，已沿既有 Release 規則補上 raw 屬性並重新登記索引，保留原封裝 bytes 及校驗值，確認五份均相同後才推送。

2026-11-09 00:21（Asia/Taipei）已公開核對：發行 main／v2.2.15 標籤解參照為 3a90b6cce69569cc45ae43e591ad86f0709b6404；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.15) 非草稿／預覽版，唯一附件 BiliCDN_TW.user.js。版本附件與既有精確 latest 網址均實際 GET／HTTP 200，@version 2.2.15、535,486 bytes、SHA-256 96bff42ad7ac5deb9b500605b244af3598a6f67b7f93bf85d6c26992ff0b8cef，與本機完整本體一致。

本次後續文件提交只更新現行公開結果，不移動版本標籤、不回寫五份封裝快照；Release 報告的待公開核對文字描述封裝當時。封裝時尚未執行安裝驗收；後續本輪載入確認通過，未新增其他功能窗口，不把公開下載當作安裝驗收。

## v2.2.15 R1 載入身分與模組初始化（2026-11-09）

使用者更新後要求只做本次模組重構所需驗證。基準 main／d29bc01，唯一自有 IAB 文件為指定 BV1tFZZBQE57／P1，保留 Auto 與既有倍率。保守外層起點 00:25:11、清理完成 00:30:58（Asia/Taipei），約 5 分 47 秒；二十分鐘上限、最後五分鐘清理預算內結束，沒有追加輪次。

| 案例 | 實際結果 |
| --- | --- |
| L0 完整本體 | PASS。載入包裝內完整 535,486 bytes／SHA-256 96bff42ad7ac5deb9b500605b244af3598a6f67b7f93bf85d6c26992ff0b8cef，與正式附件逐位元組相符，版本 2.2.15 |
| L1 管理器 | PASS。同文件 GM_info 為 Tampermonkey 5.5.1／script version 2.2.15 |
| L2 初始化接線 | PASS。RuntimeController、ControlCenter、TransportAdapter、RouteCoordinator、MeasurementController、RecoveryController、PlayurlController 各一；Runtime 連接相同 Routes／Measurement／Recovery／PlayurlController，TransportContext 連接相同 Routes／Measurement 及 PlayurlAdapter→Controller；Fetch／XHR 純 isInstalled 比較均 true、hookState=installed |
| Z0 清理 | PASS。真正媒體 muted／paused=true、rate1、readyState4、error=false；自有物件群組與 Runtime／Debugger domains 釋放，自有分頁關閉、IAB 剩餘零；無自有斷點、攔截或採樣器 |

身分透過既有入口事件的唯讀閉包與同一腳本建構原型取得；沒有點開選單、設斷點、暫停 JavaScript、呼叫產品命令或 snapshot。只讀既有參照，hooks 使用已核對的純身分比較。正式本體包含本輪帳本、投影、XHR、輸入綁定與純驗證助手，但名稱存在不等於所有政策分支已執行；本次不宣稱測過故障還原或額度。

方法事件保留：一次工具區塊變數 ReferenceError 由重新取得同一有效入口 listener 修正；Transport 先直接與 Controller 比較為 false，entry.ts 證明應為 Adapter→Controller，依正確邊界再比對成立。兩者是工具方法更正，不當成產品曾故障，也不刪除原觀察。觀察期間讀得 paused／產品例外為零，只涵蓋 attach 後游標，不外推啟動全程。導覽後立即真正靜音暫停並讀回，最初至首次確認前區間不宣稱已全程量測。

產品設定人工寫入及學習清除／回灌均零，保留正常合法學習。沒有重裝腳本、改 timeout、開啟控制中心、重跑三頁／倍速／選路／熔斷或正式 2,292 案。本輪 IDENTITY／CASES／CLEANUP／REPORT／截圖保存於 .work/iab-testing/2026-11-09-v2.2.15-d29bc01-R1；文件、封存及差異檢查通過，FINAL_INTEGRITY 確認正式來源／測試／工具、五份原件及三份日誌既有前綴保持。結論限於「v2.2.15 正確載入、本次必要模組初始化確認通過」。驗收結案時文件先只保存本機，使用者其後明確要求提交並推送這次六份文件；本次不升版、不封裝或發布，發行標籤與五份原件保持。

## 歷史驗證導覽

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


## v2.2.16 完整正文保存（2026-11-10）

以下正文原樣保存自 f7fa3c4；版本、安裝結果與原始限制只屬該版。

# BiliCDN_TW v2.2.16 完整驗證報告

日期：2026-11-09（Asia/Taipei）。基準 main／92aef15、v2.2.15；本次採離線選路狀態與提交整理。

## 驗收結論

十八套件／2,306 案通過；原 2,292 案名稱、參數展開與相對註冊順序逐項保留。RequestOwnership、RetryPermitState 與普通傳輸前提歸位，唯一控制所有者及既有政策保持。型別、架構、匯入純度、唯讀格式、文件、公開／本機封存、verify、可重現建置與安全差異門檻已通過；main／標籤、正式 Release 唯一附件及公開 latest 核對一致，交付完成。發行階段採離線交付；使用者更新後另獲授權的[本版載入與重構接線核對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2216-r1-載入身分與選路提交接線2026-11-09)已通過，未重測未修改的功能。

## 自動驗證

固定 Node 26.8.1／npm 11.19.0 與既有依賴。新增十四案：四個請求所有權、兩個許可、兩個資格分離／短路與六個架構拒絕契約。全部 failed／skipped／todo／cancelled 為零。新測試先保存缺模組／匯出的失敗結果後實作；原基線沙箱十三個工具案例的暫存 Git 寫入限制另留原始結果，相同來源在允許環境完整通過。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 52 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 111 | PASS |
| state | 81 | PASS |
| application | 849 | PASS |
| adapters | 214 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 108 | PASS |
| tooling | 232 | PASS |

固定 Git 基準的 96 組兩主機／兩表示交錯逐欄一致，涵蓋決策重用與 ID、請求／表示修訂、事件、Session、路線快照、健康樣本、儲存及重複完成。原始案例對照與軌跡保存於私有 .work/v2216；這些不增加正式案例數，也不代表瀏覽器原生行為或效能實測。

## 安全差異

Codex Security 已完成並封印不可變 92aef15→5440677 差異，canonical 結果已讀回；十二個自動來源項目、額外架構測試來源及四份文件全部覆蓋，漏洞、未結案候選及 deferred 為零。掃描 ID d20a9849-9dbc-4246-a080-e6e60e896cdf，scan-reported 模型 gpt-6.1-sol／xhigh。後續只有版本、文件、封存與生成物，受審執行期程式未變；此靜態審查不代表安裝版通過。

工具 rollout 彙總計量 input 11,048,725（cached 10,774,144）、output 36,132、total 11,084,857 tokens，coverage complete／五個 thread；不當成獨立新輸入或費用。Daybreak advisory not_granted，canonical 完成結果仍已實際讀回。

## 模組責任與功能保持

RouteCoordinator 保有路線、計畫修訂、外部讀值、事件與提交；私有助手只集中請求／選擇確認及單一許可狀態。EvidenceStore 仍在同一鎖內原子保存健康與熔斷控制；型別分開普通保存與降級結果。Native 精確授權與預設、schema 2、四鍵、黑名單、熔斷 W／G／C、需求與正數 timeout 政策及額度保持。三頁、同步設定、刷新合併與按需詳細狀態沿用既有契約。

## 來源隔離與實際安裝

發布階段未執行來源隔離或安裝驗收；使用者更新後，本版 R1 只完成載入身分與選路／提交重構的初始化接線確認，範圍見下節。播放、選單、設定及熔斷窗口未重測，正式學習未清除或回灌。v2.2.15 的載入確認仍只屬舊版，見[原版完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-完整正文保存2026-11-09)。原效用 FAIL、自然交接與跨分頁證據限制保持；本輪接線通過不代替這些分支或效益驗證。

## 公開交付與安裝結案

v2.2.15 五份 Release 原件已與固定基準逐位元組核對並封存，原保護雜湊沿用；上一版完整報告含 R1 已原樣保存。公開封存 514 個搬移項目及三份追加日誌通過，本機 11,922 份保護資料通過。v2.2.16 正式本體為 538,269 bytes，SHA-256 7068ee5a53b3646c08a67691055f59905b6b4d7d585269b41284ca4fa9cfd145。

2026-11-09 02:15:56（Asia/Taipei）已公開核對：發行 main／v2.2.16 標籤解參照同為 517c04be217ff3374d25e9e2cc7f06f898a5f45b；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.16) 非草稿／預覽版，且為 latest，唯一附件 BiliCDN_TW.user.js。版本附件與既有精確 latest 網址均實際 GET／HTTP 200，@version 2.2.16、538,269 bytes、SHA-256 7068ee5a53b3646c08a67691055f59905b6b4d7d585269b41284ca4fa9cfd145，與完整本機產物及 GitHub asset digest 一致。

封裝報告保留當時待公開核對與安裝未驗證文字；後續文件只更新現行結果，不移動版本標籤或回寫五份原件。使用者更新後的 R1 載入接線結果另列，公開下載本身不轉算安裝通過。

## v2.2.16 R1 載入身分與選路提交接線（2026-11-09）

本輪 L0／L1／L2／Z0 均 PASS。基準 main／a82fa0c、v2.2.16；唯一 type=iab 自有分頁正常導覽指定影片後，立即對真正媒體靜音暫停並讀回。保守外層 02:43:47–02:50:00（Asia/Taipei），約 6 分 13 秒，在十五分鐘上限內完成及清理；初始單調 T0 未取得，沒有播放連續窗口或精確時間契約結論。

| 案例 | 必要證據與實際結果 | 結果 |
| --- | --- | --- |
| L0 完整本體 | 從當前文件取得完整本體，538,269 bytes／SHA-256 7068ee5a53b3646c08a67691055f59905b6b4d7d585269b41284ca4fa9cfd145，與 v2.2.16 發行檔逐位元組相同 | PASS |
| L1 管理器與唯一實例 | 實際 GM_info 為 Tampermonkey 5.5.1／script 2.2.16；七個既有核心所有者、兩個新助手及 EvidenceStore 各一個實例，Fetch／XHR 純安裝比較成立 | PASS |
| L2 本次重構接線 | Coordinator 的私有 RequestOwnership／RetryPermitState、EvidenceStore 及 Runtime／Transport／Playurl Adapter→Controller 依賴參照完全相同；助手沒有外部相依欄位 | PASS |
| Z0 清理 | 真正媒體 muted／paused=true、readyState4、無 media error；物件群組及 Runtime／Debugger 釋放，零自有分頁 | PASS |

以既有入口 listener 的唯讀閉包取得當版管理器及類別，再用 queryObjects／getProperties 與嚴格物件身分比較；沒有點擊入口或呼叫 handler。只呼叫已核對純比較的 isInstalled，未呼叫 snapshot、prepare、observe、commit、tryDowngrade 或產品命令。完整本體與參照可證明載入及初始化，不表示重試、健康保存、降級等所有政策分支已執行；正式 2,306 案與未修改功能未重跑。

初次本體擷取錯把 UTF-8 byte 長度當 UTF-16 slice 長度，造成假雜湊不符；同一文件按正確完整文字長度擷取後逐位元組一致，原方法錯誤保留。沒有斷點或 Debugger 暫停；可讀事件游標有一筆 script 121 Promise 例外，未匹配產品本體 script 19，本輪未確認其他腳本來源，不判成 BiliCDN 缺陷，也不宣稱整段啟動零例外。最初載入至首次靜音確認的區間不宣稱已全程量測。

去敏證據、案例、清理、截圖及限制保存於 `.work/iab-testing/2026-11-09-v2.2.16-a82fa0c-R1/`。產品設定人工寫入、學習清除／回灌及故障注入均零，正常合法學習保留；本次只存本機，不提交推送、不升版或發布。

使用者於驗收結案後明確要求將本批文件提交並推送 main，並授權往後主動交付已完成且通過檢查的專案工作。前段保留當時的本機保存範圍；本次只做文件、封存、差異及原件完整性核對，不新增執行期或瀏覽器驗收，不變更版本、標籤或 Release。

<a name="v2215-r1-載入身分與模組初始化2026-11-09"></a>

[v2.2.15 R1 原始載入判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

## 歷史驗證導覽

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

以上為 v2.2.16 完整正文保存；後續版本的結果另由現行報告維護。

## v2.2.17 完整正文保存（2026-11-11）

# BiliCDN_TW v2.2.17 完整驗證報告

發行驗證日期：2026-11-10（Asia/Taipei）。修復基準 main／f7fa3c4、v2.2.16；發行採離線方式。2026-11-11 另依使用者授權完成下方 R1 安裝專項及 R2 受控補驗。

## 驗收結論

假停滯與恢復後的提前重試抑制已修復並發布 v2.2.17。十八套件／2,416 案通過，原 2,387 案名稱、參數展開及相對註冊順序完整保留；新增 25 個應用與四個 UI 案例。安全差異、完整 verify、格式、文件、公開／本機封存、差異及公開下載核對通過。

更新後 R1 已確認安裝身分、正常播放的短間隔採樣信用，以及尋位停滯後達十次／十秒才解除抑制的接線。低緩衝下仍保留段落的 `stable-retained` 分支未出現；實際重試介入及播放收益仍未證實。詳見下方專項，不概括為所有實機分支通過。

R2 以真實控制器、選路、儲存及 XHR 適配器完成低緩衝受控整合：解除段落抑制、真實許可與模擬網站交接、已用重試／備援／重載額度保持，以及獨立健康確認後重新開放均通過。沒有開啟瀏覽器；安裝版低緩衝分支與實際重試收益仍未新增驗證。

## 自動驗證

當次依賴工具取得 Codex 內建 Node 24.22.1；使用明確執行檔，父子 Runtime 一致，未使用 npm CLI。這是實測環境，不是新的 Node 版本鎖定；九項開發依賴保持。型別三組、109 個模組的架構與完整測試均已通過，failed／skipped／todo／cancelled 為零。最終 verify 的 2,416 案用時 28,715.4 ms，包含匯入純度、可重現建置、語法、撤除功能禁止標記及暫存五項封裝／校驗；不啟動網站服務。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 52 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 111 | PASS |
| state | 81 | PASS |
| application | 874 | PASS |
| adapters | 214 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 112 | PASS |
| tooling | 313 | PASS |

先建立九個正式反例／控制案例，修改前八案失敗、一案控制通過。最終原案例名稱、參數與相對順序逐項對照通過。基線工具套件的沙箱 Git／Bash 存取限制另記，相同來源在允許暫存 Git 操作的環境通過；沒有放寬斷言或期限。

同輸入九組對照以固定 Git 基準非入口來源執行：999／1,001 ms 與固定 999 ms 正常前進不再觸發多餘備援；低緩衝穩定後能進入原有重試評估；真正停滯的 ID、起點、備援／重載截止及副作用序列保持。BR-07 另外核對 14,999／15,000 ms 精確邊界。詳細政策映射與原始證據索引見[實作紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/PROGRESS_STABILITY_v2.2.17_2026-11-10.md)。合成 arm 不代表網站已認領或播放效益。

## 安全差異

Codex Security 已完成並讀回不可變 f7fa3c4→ea09ca0 的 canonical 封印，scan ID ab1fd296-fbb1-45d9-ba30-362c5dd63275。全部 31 個變更檔案覆蓋，確認漏洞、未結案候選與 deferred 為零；執行模型 gpt-6-astra／xhigh。後續 b59ab8d 僅強化既有期限測試，執行期不變；版本、文件及封裝另行核對。

掃描回報部分 rollout 計量：input 9,468,681（cached 9,095,936）、output 32,732、total 9,501,413 tokens；三個可取得 thread，另有 rollout_unavailable，因此不是完整耗用或費用。安全範圍已完成，計量缺口不冒稱完整統計。

## 功能與政策保持

進度與採樣信用分開：十次且十秒取得重試／停滯穩定資格，二十次且二十秒取得健康探索穩定資格。999 ms 有效；長缺口、重複與未知時間不補造信用。穩定但低緩衝時保留原停滯段及額度，只有十秒緩衝才能結束；重試自己的健康額度重新開放另行確認。

Recovery 的兩筆進度、還原及絕對期限不變。正數 timeout 仍可起播測速、仍不取得提前重試資格。Native 精確授權、黑名單／熔斷 W／G／C、需求公式、schema 2、四鍵及探測／重載／重試上限保持。三頁與單次快照、立即設定刷新、按需詳細狀態保持；沒有恢復診斷或新增收集器。

## 來源隔離與實際安裝

發行時沒有啟動來源隔離、IAB 或 Tampermonkey 驗收；更新後的新 R1 結果另列下方。v2.2.16 的載入與初始化只屬舊版，原文與限制保留於下方相容入口。原提前重試六情境效用 FAIL、自然交接、跨分頁與實機因果缺口保持；離線契約通過不宣稱實際播放收益，不恢復已停止窗口。

## 公開交付與安裝結案

v2.2.16 五份 Release 原件已與 f7fa3c4 逐位元組比對，標準 TAR＋gzip 及獨立解壓核對完成；原始雜湊不變，完整舊報告含 R1 已原樣加入歷史。公開封存 519 個搬移項目、三份追加日誌及本機原有 9,372 份資料通過；本輪新增 37 件核心證據與安全原件亦完成壓縮、獨立還原及既有檢查器核對，原始結果與中間失敗保持。

2026-11-10 22:33:31（Asia/Taipei）公開核對：發行 main 與 v2.2.17 標籤解參照均為 149f697a2eb3856b89e9181d7bc515b7155efe5d；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.17) 非草稿／預覽版且為 latest，唯一附件 BiliCDN_TW.user.js。版本附件與既有精確 latest 網址均實際 GET／HTTP 200、@version 2.2.17、543,717 bytes、SHA-256 b6dff6e3cecd48eb40589587ae2093e47ad38a34f56c1fc76c3288accec1967b，與本機及 GitHub asset digest 一致。

封裝報告保留當時待公開核對的文字；後續只更新現行文件，不回寫五份原件或移動標籤。後續 main 的文件提交不代表另一版產品；發行輪次沒有新增安裝驗收，後續 R1 另列。

## v2.2.17 R1 採樣與抑制專項（2026-11-11）

依使用者更新後的專項授權，凍結 main／2c3444ff28f9c766d4ebe3014884e5a996813549。以 01:02:16 的能力檢查前時鐘作保守起算，最多三十分鐘、最後五分鐘只清理；01:14:37 已關閉唯一自有 IAB 分頁。固定 BV1tFZZBQE57／P1／Auto／1 倍；一個三分鐘正常播放窗口，加一次網站進度列尋位後的兩分鐘窗口。沒有重跑選單、三頁、設定保存、正數 timeout 或熔斷窗口。

| 案例 | 判定 | 實際證據與界線 |
| --- | --- | --- |
| L0 安裝身分 | PASS | Tampermonkey 5.5.1、GM_info 版本 2.2.17；完整執行本體與 543,717-byte 發行原件逐字相符，SHA-256 同上。Runtime、Monitor、ControlCenter、EarlyRetry、Transport 各一個實例，Fetch／XHR hooks 均 installed |
| P1 正常播放及短間隔 | PASS | 固定 180,000 ms、180 筆，位置前進 179.998611 秒；全部 progress／healthy，沒有停滯段或恢復動作。179 組相鄰產品採樣間隔為 996.2–1,003.6 ms，其中 64 組不足一秒，每組仍增加一次信用並累積相同有效時間 |
| R1 尋位後穩定解除抑制 | PASS，限已觀察分支 | 一次正常尋位後捕捉 stalled→confirming→settling；同段 ID、起點與截止保持。第十次有效進度、10,002.7 ms 時段落結束，重試由 stall-confirming 回到 waiting／no-qualified-request；未提早解除 |
| 低緩衝保留段落 | 未觀察到 | 穩定門檻成立時緩衝約 31.13 秒，已超過十秒，沒有 stable-retained 樣本。不能用上述段落結束分支替代低緩衝保留額度分支；該項僅沿用既有離線契約 |
| 實際重試介入與收益 | 未驗證 | 兩窗 attempts 均為零；no-qualified-request 表示已進入評估而沒有合格請求，不代表網站已重送或有效益 |
| Z0 清理 | PASS | 真正媒體 paused=true、muted=true；兩個非暫停觀察點移除、採樣 interval／截止 timer 清除、registry／媒體引用刪除、物件群組釋放、Debugger 停用，自有分頁數為零 |

正常窗口緩衝為 67.61–76.57 秒；觀測期間 Auto 顯示 4K，沒有強制畫質。尋位窗口共 120 筆，117 筆 progress、兩筆 owner-changed、一筆 stalled；11 筆保留同一停滯段，recoveryActive 均為 false。這是網站尋位的真實停滯與抑制接線，沒有執行 SDK 重載／還原，不外推為 Recovery 所有分支。

採樣完整性分開核對：P1 最大缺口含尾段 1,007.7 ms、截止延遲 1 ms；R1 為 1,012.1 ms、5.9 ms。兩窗來源容量 2,000 列，overflow／採樣錯誤均為零；媒體身分、1 倍、靜音及無媒體錯誤保持。來源固定截止，工具晚取回沒有延長窗口。正式窗口前游標之後沒有 Debugger 暫停事件，也沒有事件淘汰。

方法限制原樣記錄：校準的兩個非暫停斷點未取得資料，原因未識別，已於正式窗口前移除。改用已核對純讀取的 Monitor／EarlyRetry 當前 snapshot，由臨時一秒採樣器複製窄數字與分類；沒有產品訂閱、傳輸包裝、控制命令、網路故障或額度重設。讀取有時序成本，快照也不是完整事件歷程。R1 首次增量讀取誤沿用 P1 游標而回傳空批；來源有界陣列仍完整保存，後續按 seq 保存全量有界批次並核對 1–120 連續，沒有補造資料。十秒取回為盡力排程，部分較晚，與來源採樣缺口分開計算。

本輪未寫入產品設定、未修改 timeout 或清除／回灌學習；正常播放的合法學習保留。新證據與分析執行器依既有 schema 2 私有封存保存，公開文件不列私有成員。只更新文件與證據索引，不修改產品、正式測試、版本、Release 或標籤；文件、公開／本機封存、獨立還原及差異檢查後主動提交推送 main。

結案核對：39 件包內原件由系統 tar 獨立還原、既有 ArchiveStorage 核對，連同另存清理截圖共 40 件與來源逐位元組相符；本輪散件及還原副本已清除。文件檢查與公開／本機封存通過，三份日誌既有前綴保持。沒有重跑完整產品測試或 verify，原離線 2,416 案與本輪實機結果分開。

## v2.2.17 R2 低緩衝與額度受控補驗（2026-11-11）

凍結乾淨 main／f57ca6af055dd5bf19debdd9fc9cf7e216ee8cd3，記錄全部 499 份 Git 追蹤檔案雜湊。使用當次 Codex 內建 Node 24.22.1；採注入時鐘與獨立串行鎖記憶體儲存，時間數字屬模擬時間，不是真實播放時長。01:59:39 起算，總上限六十分鐘；受控執行器均已結束並釋放資源，沒有重跑 R1、正式 2,416 案、verify 或其他瀏覽器功能。

真實元件包括 Monitor、Recovery、EarlyRetry、RouteCoordinator、Session、Vault、相關 Store、Runtime 事件接線、PlayerAdapter 及 XHR 傳輸適配器。替代站證據由普通 XHR 成功終止、歸因及確認保存建立，沒有直接填入成功帳本、設定段落或清除額度。播放器／SDK、原生 XHR、時鐘、排程及儲存為外部窄替身；起播／量測不在本輪範圍，沒有探測。Node 合成事件的可信標記只證明適配器契約，不是瀏覽器原生可信事件證據。

| 案例 | 判定 | 已核對結果 |
| --- | --- | --- |
| C1 低緩衝解除抑制 | PASS | 五秒緩衝；九次／9,000 ms 仍為 stall-confirming、arm=0。十次／10,000 ms 進入 stable-retained，原段 ID、起點及截止保持；真實 prepare、arm 各一次 |
| C2 已用重試額度保持 | PASS | 模擬原生 timeout→網站重送→真實認領→原生接受→成功終止成立；親和在原生 send 接受後才提交。另一筆符合其他資格的新請求仍被 episode-used 拒絕，attempts／arm 保持一次 |
| C3-A 已用備援保持 | PASS | 真實選路提交一次備援並經 Runtime 交接恢復。十次／十秒後原段 stable-retained、action=spent、fallbackAvailable=false；再次停滯七秒，段落／截止不變，沒有第二次備援或 SDK 重載。此案不宣稱已下載備援網路資料 |
| C3-B 已用重載保持 | PASS | 正常期限經真實 Recovery 派送一次 SDK 替身重載，完成成功還原後進入 stable-retained；再次停滯十三秒，reloadCount=1、剩餘次數=1、SDK 重載仍一次，原段及截止保持 |
| C4 段落結束與重試額度分離 | PASS | 短暫十秒緩衝可結束 Monitor 段落，回到五秒仍為 episode-used。獨立健康確認第十筆僅九秒，仍未開放；第十一筆達十秒後解除段落額度限制。再提供合格低緩衝機會，prepare／arm／認領累積各二次，沒有途中 reset |

固定需求為 4 Mbps × 1 倍 × 1.25＝5 Mbps。慢請求總量 1,000,000 bytes、已收 100,000 bytes、近期速度 50,000 bytes/s，原路預測剩餘十八秒；兩筆合格替代實傳推導保守容量約 26.667 Mbps、本文 40 Mbps、等待 100 ms。替代總時間為 2,000＋100＋200＝2,300 ms，包含一次兩秒交接預算，符合五秒緩衝的四秒期限；預測差 15.7 秒只是公式結果，不能視為實際收益。獨立分析器核對數值、序號、選路提交順序、段落與額度軌跡。

方法校準原件保留：首次誤將選路決策回傳值當布林；之後發現最初兩筆請求尚未確認表示，不能作替代站實傳信用，遂補足經正常流程保存的合格請求。另一次 C4 已由真實排程提早 arm，執行器卻尚未設好模擬網站接手，造成後續讀不到在途樣本；改在高緩衝準備該請求，再降至五秒檢驗。這些為方法／前置失效，原執行器 FAIL／INVALID 字串仍保存，不列為產品失敗。C3-A／C3-B 已通過的軌跡直接採用，沒有因後續記錄調整重跑。獨立算式的浮點尾差改以毫秒核算，沒有變更產品門檻或斷言預期。

清理通過：三組獨立情境均等待結果保存收束，停止 Runtime、結束本地 XHR 並釋放 scope；原 hooks 還原，活動請求、排程工作、鎖佇列及儲存訂閱為零。真實網路、正式 GM 與探測呼叫為零；Node 程序結束釋放本地合成事件回呼與引用。正式學習資料沒有被讀作情境、清除或回灌。五項私有驗收與三組執行序列另列，正式案例數保持 2,416。

結論：**低緩衝保留停滯段時，解除提前重試抑制及已用額度保持的受控整合通過；安裝版低緩衝分支與實際重試收益仍未新增驗證。** R1 原文、原效用 FAIL 與其他證據限制保持。產品、正式測試、依賴、版本、Release 及標籤不變；證據壓縮、獨立還原及文件／公開與本機封存／差異核對完成後，只提交推送文件與索引。

結案核對：22 件原件共 977,884 bytes，壓縮為 183,327 bytes；由系統 tar 獨立解壓，再經既有 ArchiveStorage 及逐檔原始位元組核對。本輪散件與還原副本已在再次核對 SHA-256 後移除。文件檢查通過 299 份 Markdown／4,871 個本機或儲存庫連結；公開及本機封存通過，私有原件共 9,480 件。另核對 493 份範圍外追蹤檔案未變、R1 正文完整、三份日誌既有前綴與版本標籤保持；歷史斷鏈與未核對項目沿原分類保留。

<a name="v2216-r1-載入身分與選路提交接線2026-11-09"></a>

[v2.2.16 R1 原始載入、方法錯誤及限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-r1-載入身分與選路提交接線2026-11-09)。

<a name="v2215-r1-載入身分與模組初始化2026-11-09"></a>

[v2.2.15 R1 原始載入判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

## 歷史驗證導覽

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


<a name="v2218-完整正文保存2026-11-12"></a>

## v2.2.18 完整正文保存（2026-11-12）

以下為換版前完整正文；版本、日期與原判定保持。

# BiliCDN_TW v2.2.18 完整驗證報告

發行驗證日期：2026-11-11（Asia/Taipei）。基準 main／33565b2、v2.2.17；三批實作提交為 9e52184、1ef8b08、5f61b93。採離線建置與自動驗證，安裝版另行判定。

## 驗收結論

三項政策固定啟用、控制器狀態整理及建置／封裝護欄已完成。發行時十八套件／2,432 案通過，包含型別、109 個模組架構、格式、文件、公開封存、可重現建置、語法及空暫存目錄五項封裝。安全差異掃描完成，沒有可報告漏洞或未結案候選。正式封裝與發行前最後一輪 verify 已完成，公開下載另見下方交付狀態。發布後測試整理的最新結果另見[斷言審核與精簡](#斷言審核與精簡2026-11-12)，不回寫發行時案例數。

本次可驗收收益是減少政策組合、讓恢復階段明確，以及阻止誤覆寫與縮短失敗輸出；不宣稱播放速度或卡頓改善。提前重試六情境效用 FAIL 與歷史實機證據缺口保持。

最新安裝結果見 [2026-11-12 R1](#v2218-r1-安裝身分與設定頁2026-11-12)：安裝身分、設定頁內容與偏好保持、清理通過；播放器入口點擊及設定保存不在通過範圍。2026-11-11 更新嘗試的 INVALID 保留，不再作為目前待更新狀態。

## 自動驗證

當次依賴工具取得 Codex 內建 Node 24.22.1，明確執行且父子 Runtime 一致。實際路徑與原始日誌保留於本輪本機證據；沒有改動工具鏈、開發依賴或版本鎖定政策。執行期最終來源的完整 verify 為 2,432 案、29,153.5 ms；版本與正式封裝完成後再驗證為 2,432 案、28,884.4 ms；failed／skipped／todo／cancelled 均為零。沒有啟動網站服務。

| 套件 | 案例 | 結果 |
| --- | ---: | --- |
| architecture | 52 | PASS |
| imports | 1 | PASS |
| domain-boundaries | 3 | PASS |
| domain | 111 | PASS |
| state | 86 | PASS |
| application | 878 | PASS |
| adapters | 214 | PASS |
| native-routing | 13 | PASS |
| native-transport | 222 | PASS |
| orchestration | 40 | PASS |
| adapter-boundaries | 84 | PASS |
| measurement-state | 135 | PASS |
| progressive-playurl | 64 | PASS |
| progressive-routing | 71 | PASS |
| progressive-transport | 4 | PASS |
| playurl-summary | 22 | PASS |
| control-center | 112 | PASS |
| tooling | 320 | PASS |

相較基準新增十六案：七個交付工具、五個舊設定相容、兩個退役欄位通知、兩個零時間重載案例。工具契約先出現五個預期失敗；零時間重載兩個反例也先失敗，修改後通過。沙箱內 Git／Bash／連結暫存操作限制與產品失敗分開，相同來源在允許所需暫存操作的環境通過，沒有放寬斷言。

控制器整理前凍結第二批的 2,430 案。第三批完整保留原 876 個應用案例並新增兩案，十八組既有 JSON 副作用／快照軌跡逐項相同；PlayerControlObserver 方法經欄位反向映射及格式正規化後與第二批相同。一般停滯 6／12 秒、長 seek 15／30 秒、死核心 4 秒、重載後 15 秒、真正位置零、SDK getter 重入、使用者操作、晚到 Promise、一次補正與已用額度保持皆由既有及新增契約覆蓋。

## 安全差異

Codex Security 已完成並讀回 33565b2→5f61b93 的 canonical 封印，scan ID 6fe384c6-86e0-4ef5-a732-7bf682717ef4。二十七個來源／測試／工具變更檔案與五份隨附文件已審閱；可報告漏洞、候選及 deferred 均為零。掃描設定為 gpt-6-astra／xhigh；後續版本、文件與封裝管理另行核對，沒有在掃描後修改執行期。

重點為 Native 精確授權、設定失效與取消、主動探測及重載唯一所有者、getter 重入、晚到結果、預算與恢復 token。這是固定差異的安全審查，不是全儲存庫逐行審計或 Tampermonkey 實機驗收；既有效用 FAIL 不轉寫為漏洞。

## 功能與政策保持

起播提前放行、健康中段探測與合格備援家族分散固定啟用，內部停用參數及三個 UI 控制項一起移除。起播仍要求有效足速結果；中段仍要求目前來源的可靠大小，否則使用首段；分散只排序合格備援。來源失效、全部不足速、禁止規則與截止到期的退路保持。

舊設定三欄的 true／false／缺值／非法值都不再控制政策；schema 2 與四個儲存鍵不變，載入不強制寫回，下次正常保存才淘汰退役欄位。提前重試、WebRTC、HTTPDNS、整體停用、Native、固定 CDN 與逐台設定保持；退役欄位通知不取消已開始工作或重開額度。

RecoveryController 明確區分 waiting／prepared／submitted，還原以位置、倍速、播放、進度具名階段表達；保留同一 token 身分及自然恢復獨立路徑。PlayerControlObserver 只收斂私有尋位、重載與還原紀錄。PlayerMonitor 未修改；999 ms 採樣、低緩衝 stable-retained、提前重試交接及獨立健康額度重開契約保持。

<a name="來源隔離與實際安裝"></a>

## 前輪來源隔離與實際安裝（2026-11-11）

本輪依 TODO 凍結範圍，23:52:45（Asia/Taipei）起算，總上限十五分鐘、最後三分鐘只清理；23:54:50 前結束。唯一自有 IAB 分頁先開公開 latest 更新入口，抵達 Tampermonkey 安裝中繼頁；同分頁新載入 BV1tFZZBQE57／P1／Auto 後，Debugger 讀到的完整 userscript 來源仍含 @version 2.2.17。因此新版安裝身分前提未成立，L0 窗口列 INVALID，S1 新版設定頁未執行；不能算產品功能失敗或新版通過。沒有驗證新版本的完整本體相等、GM_info、singleton 或 hooks。

頁面起播後立即將真正 video 靜音並讀回，稍後暫停；清理前 muted=true、paused=true。Debugger／Runtime 停用，自有分頁關閉並核對為零，Z0 通過。沒有設定寫入、故障注入、訂閱或採樣計時器，也沒有開新播放窗口。第一次跨導覽 scriptParsed 游標有截斷；其後只重新啟用 Debugger 枚舉已載入腳本，第二次清單無截斷，沒有刷新產品或重跑驗收。

當時公開更新入口已嘗試但未完成安裝更新，因此以需先完成新版更新、另獲授權才建立新有界窗口的條件結案，不自動補跑。使用者後續確認更新並授權的結果見下方 R1，前輪 INVALID 原判保持。此前輪未新增來源隔離、提前重試介入與實際播放效益驗證；舊 v2.2.17 R1／R2 原文與所有 FAIL／INVALID 保存在下方歷史入口。

## v2.2.18 R1 安裝身分與設定頁（2026-11-12）

使用者確認更新後授權續行 L0／S1／Z0，沿用十五分鐘上限、最後三分鐘只清理。T0 為 00:00:21（Asia/Taipei），00:04:19 已結束；固定 BV1tFZZBQE57／P1／Auto／1 倍與一個自有 IAB 分頁，不重新下載／安裝、不重跑播放或故障窗口。基準 main／71eab777ee3cd8b77ac454d2e809707f5901fcfb，版本與發行原件保持。

| 案例 | 判定 | 證據與界線 |
| --- | --- | --- |
| L0 安裝身分 | PASS | 實際 GM_info：Tampermonkey 5.5.1、腳本 2.2.18。Debugger 取得完整執行來源，排除管理器包裝後與本機發行原件逐字相同：543,678 bytes、SHA-256 bb50cce1420c120066f1b7366d039604e97bc04a8d6867f8cdb7d6c8f8f2cf33。Runtime、ControlCenter、Monitor、EarlyRetry、Transport 各一個實例；真實 Transport snapshot 的 fetchInstalled／xhrInstalled 均 true、hookState=installed |
| S1 設定頁內容 | PASS，限內容與偏好保持 | 播放設定完整畫面只保留提前重試、WebRTC、HTTPDNS 三個開關，均勾選；退役三項不再顯示。整體停用按鈕、Native、CDN 選擇欄（目前 Auto）、逐台設定及展開後的清除／還原維護工具可見。前後設定快照（包含 updatedAt）完全相同，沒有操作保存、重設或清除；未展開 CDN 選項清單或驗證其切換 |
| Z0 清理 | PASS | 真正媒體 muted=true、paused=true、rate=1；關閉控制中心，釋放工具物件群組、停用 Debugger／Runtime，關閉自有分頁並核對為零。沒有新增斷點、攔截、訂閱或採樣計時器 |

方法限制：播放器設定浮層的 AX／locator 點擊未開啟控制中心，命中位置讀回為底下 video／浮層，因此入口點擊不算通過；過程曾使影片前進，立即再次靜音暫停，沒有把它當播放驗收。改由同一個既有 ControlCenter.show() 開啟，未重建控制器。closed ShadowRoot 不在一般 AX 中，通用 CUA click 回報不能點入；以截圖座標及受支援 CDP Input 切換播放設定／CDN、展開維護工具，畫面核對完成。這證明安裝版設定內容與可信分頁操作，不替代播放器入口驗收。

Debugger 已載入腳本枚舉無截斷；完整本體與 GM_info 由實際 hook 閉包取得。FetchHookAdapter 額外 queryObjects 回傳零不作唯一所有權證據；採用已確認唯一 Transport 的 hook snapshot。沒有持久化簽名 URL、播放器或核心物件，只保存窄結果與三張畫面。前輪 INVALID 原判保持，本輪不新增來源隔離、恢復／提前重試實機效益或保存設定的驗收。

## 公開交付與安裝結案

v2.2.17 五份 Release 原件已與固定基準逐位元組相符，完成 TAR＋gzip、獨立解壓與原始雜湊核對。上一版完整報告（含 R1／R2）原樣追加至歷史；既有封存內容保持。

公開封存 524 個搬移項目、三份追加日誌與完整六個公開壓縮包的系統 tar 獨立還原及 --restore-root 核對通過。23:52:45 公開核對：發行 main 與 v2.2.18 標籤解參照均為 c2ce4f5b37f3f736d256dbe3160c3a8ee10562cd；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.18) 非草稿／預覽版且為 latest，唯一附件 BiliCDN_TW.user.js。版本下載與既有精確 latest 網址均 GET／HTTP 200、@version 2.2.18、543,678 bytes、SHA-256 bb50cce1420c120066f1b7366d039604e97bc04a8d6867f8cdb7d6c8f8f2cf33，與本機、可重現建置及 GitHub asset digest 一致。

封裝快照保留封裝當時文字；後續只更新現行報告，不回寫 Release 原件或移動版本標籤。本機原有 9,480 件加本輪十一件證據，共 9,491 件封存核對通過。本輪測試、軌跡對照、公開下載與安裝限制原件由系統 tar 獨立還原，再經 ArchiveStorage 及逐位元組核對；散件與還原副本清除，.work 回到空目錄。安全 canonical 原件留在 Codex Security 管理的持久掃描目錄。結案文件檢查通過 301 份 Markdown／5,033 個本機或儲存庫連結；歷史斷鏈與未核對外部連結仍依原分類保留。

## 文件與測試清查整理（2026-11-12）

以 main／fa7781d 的 v2.2.18 為基準，修正現行文件的退役開關描述、前後驗收輪次及主私有清單的公開證明範圍。保留原 INVALID、R1 內容驗收界線與歷史證據，沒有修改執行期、測試、版本或 Release。

十八個套件入口的靜態引用追蹤涵蓋 194 個測試 TypeScript 檔中的 193 個；剩餘 measurement-storage-scenario.ts 由契約透過 esbuild 建置並在子程序執行。未發現未接入的測試檔；這不是所有斷言的逐案審核。退役欄位相容、在途工作與額度保持、移除 UI 的否定契約仍有效，既有版本前綴及案例名稱保留。tooling 目錄中的 up141-test-release.ts 實際由 application 套件載入，本次不搬移或改名。

本次以依賴工具取得的 Node 24.22.1 執行 docs:check 通過：301 份 Markdown、5,037 個本機／儲存庫連結；另有七個不可變歷史斷鏈、672 個封存原網址不可用、十八個私有證據引用未核對及 951 個外部連結未擷取，依既有分類保留。git diff --check 通過，並人工對照來源與完整章節，核對固定政策資格、兩輪驗收的範圍及停止條件。文件檢查不代表語意自動驗證；沒有重跑完整 2,432 案、安全掃描或瀏覽器窗口，前述結果仍屬各原輪次證據。

## 斷言審核與精簡（2026-11-12）

本節是前輪文件清查後另獲授權的測試整理，以 b12c0e179b307396f8549dda6c0c6ac77d61ee3c／v2.2.18 為基準。僅修改測試及必要文件；公開 API、執行期、產品政策、依賴與發行原件保持，不升版、不正式封裝、不發布 Release，也不重跑瀏覽器窗口。

以下先保留第一批提交 3a161e0 的結果；全量語意審核及最終結果見本節後段。第一批凍結基準十八套件／2,432 個展開案例並建立去向，精簡後為十八套件／2,409 案，淨減 23 案。application 從 878 減為 871、domain 從 111 減為 98、native-routing 從十三減為十二、progressive-routing 從 71 減為 69，其餘套件數量與上方發行表相同。十六個測試來源檔合計新增 253 行、移除 703 行，淨減 450 行；案例減少本身不代表測試品質提高。

| 合併群組 | 減少 | 保留的責任與補強 |
| --- | ---: | --- |
| 固定家族分散的重複案例 | 1 | Catalog 資格／排序合併至 domain-boundaries；超額備援、鎖定及主機優先由 up141-backups 保留 |
| 起播／Catalog 不相容的純建置案例 | 2 | 必要表示及候選存在直接由實際 Native 競爭／403 行為案例確認；移除無關四十群組建置及無斷言的前案重播 |
| Catalog-only／漸進分段／資源備援的純建置案例 | 3 | 表示存在前提移入實際選路、分段隔離與來源提升案例，移除失去消費者的 fixture helper |
| Native × 退役 legacy true 組合 | 2 | 執行層保留兩種 Native 模式與 legacy false；state 保留 true／false／缺值／非法值及不寫回契約 |
| 重複 pointer seek grace | 1 | 保留相同事件、時間及重載次數的 BR-06 控制案例；不同輸入來源與所有權案例不合併 |
| 獨立重建 fixture 的重複 1x | 1 | 保留首個 1x 與各不同倍率；同一實例的連續倍率變化序列完整保留 |
| 起播／還原純函式轉換表 | 13 | 十五個 stage 案例併為兩個完整表，仍執行全部 56／28 組 stage/event；精確檢查 next、effects 順序與 reason，失敗訊息標示輸入 |

另外補強六個 XHR current／stale × 空字串／text／json 案例的實際內容、結果碼或副作用；原傳輸差異仍分開。十四個選路／來源授權案例明確斷言消費資料的前提，避免缺失時略過條件區塊。倍速與 strict XHR helper 改用具名型別參數，移除數字索引選分支；短暫恢復案例只建立自身播放器，移除沒有被它觀察的 host-lock 重播。每案仍各自建立可變狀態並清理。

| 可編譯、到達具名案例的記憶體反例 | 修改前 | 修改後 |
| --- | --- | --- |
| 備援上限 5 改為 50 | 被移除的弱案例仍通過；既有超額候選案例失敗 | 保留的超額候選案例仍失敗 |
| Catalog 上限 5 改為 50 | 領域上限案例失敗 | 合併後仍失敗 |
| XHR 回應改為空字串／空物件 | 三個 current 類型案例仍通過 | 三案均因內容斷言失敗 |
| 起播表示註冊回傳 null | 實際行為案例略過條件區塊而通過 | 行為案例因必要前提失敗 |
| Catalog 不相容表示註冊回傳 null | 實際行為案例略過條件區塊而通過 | 行為案例因必要前提失敗 |
| 起播／還原全部有效轉換改為拒絕 | 原八／七個 stage 案例全部通過 | 兩個完整轉換表分別失敗 |
| 起播提交／還原倍速的 effects 改為空集合 | 原轉換表仍通過 | 對應完整轉換表失敗 |
| 十四個 helper 的十七個必要前提逐一移除 | 全部略過相依斷言而通過 | 全部因必要前提失敗；這是 fixture 注入，與產品替換分列 |

反例只替換記憶體建置內容，正常來源對照全部通過；沒有把建置錯誤算成成功抓錯，也沒有修改產品或改預期值掩蓋產品問題。

第一批的[機器可讀審核紀錄（gzip JSON）](https://github.com/YUIAOI7592/BiliCDN_TW/blob/3a161e04df99feb58e5a2d287a10966d19c28e28/tests-v2/ASSERTION_AUDIT_v2.2.18_2026-11-12.json.gz)保存全部 2,432 個基準案例與保留者：2,372 個保留、23 個補強、十二個 helper 精簡、25 個合併至既有案例或兩個新轉換表，分類互斥。記錄包含展開名稱、重名次序、來源雜湊／位置、靜態呼叫、斷言、同檔 helper 與前後反例結果；gzip 為 302,536 bytes，SHA-256 436f0d2c37eb867886c0175b2b04856ebbac3e3cb7118a4b6d46c4ee1c9f8968，解壓讀回與原 JSON 逐位元組一致。

審核界線：完整清單、註冊及 helper 追蹤不等於逐路徑動態覆蓋；語意比對與反例證明聚焦上述合併及弱斷言候選，其餘案例保留可追查的原契約，不能據此宣稱其所有斷言均已獨立證明有效。105 個沒有直接 assert 的註冊均有 helper 斷言，並非無效案例；版本前綴、不同 getter／取消／晚到時序、Fetch／XHR、授權及額度邊界保持。沒有計算全域 mutation score 或宣稱播放效能改善。

本輪依賴工具取得 Node 24.22.1，型別、109 個模組架構及最後完整 verify 通過：十八套件／2,409 案，測試 28,230.5 ms，failed／skipped／todo／cancelled 全零；包含格式、文件、公開封存、可重現建置、語法與空暫存五項封裝。初次沙箱執行的 33 個工具失敗來自暫存 Git／連結／Bash 環境限制，相同來源在允許必要暫存操作的環境全數通過，沒有放寬斷言。沒有啟動本機網站服務；本輪沒有新增安全掃描或實機驗收結果。

最後 docs:check 通過 301 份 Markdown／5,045 個本機或儲存庫連結，git diff --check 通過。審核紀錄全部基準案例與 2,409 個去向逐一對應，去向來源雜湊與現行檔案相符；九個產品替換與十七個 fixture 前提移除反例均被修改後案例拒絕，正常對照全數通過。重新建置的腳本仍與 v2.2.18 發行原件 SHA-256 相同，產品與 Release 無差異。這些結果不代替尚未完成的全量逐案語意審核。

### 全量逐案語意審核與最終精簡（2026-11-12）

續作以第一批提交 3a161e0 凍結的 2,409 案為起點，完成 151 個測試來源、1,306 個註冊位置及所有參數展開案例的語意審核。逐案追入產品路徑、輸入與時序、觀察值、斷言、helper、fixture 及子程序結果；第一批已移除案例的判定一併保留。原始 b12c0e1 的全部 2,432 案均已對應至最終十八套件／2,183 案，沒有未交代去向的案例。總計淨減 249 案，其中第一批 23 案、續作 226 案；正式註冊由 1,313 個減為 1,263 個。數量減少本身不代表品質提高。

| 套件 | 原始基準 | 最終 | 淨減 |
| --- | ---: | ---: | ---: |
| architecture | 52 | 52 | 0 |
| imports | 1 | 1 | 0 |
| domain-boundaries | 3 | 3 | 0 |
| domain | 111 | 89 | 22 |
| state | 86 | 82 | 4 |
| application | 878 | 762 | 116 |
| adapters | 214 | 167 | 47 |
| native-routing | 13 | 11 | 2 |
| native-transport | 222 | 191 | 31 |
| orchestration | 40 | 37 | 3 |
| adapter-boundaries | 84 | 82 | 2 |
| measurement-state | 135 | 134 | 1 |
| progressive-playurl | 64 | 56 | 8 |
| progressive-routing | 71 | 67 | 4 |
| progressive-transport | 4 | 4 | 0 |
| playurl-summary | 22 | 21 | 1 |
| control-center | 112 | 106 | 6 |
| tooling | 320 | 318 | 2 |
| 合計 | 2,432 | 2,183 | 249 |

主要合併與刪除理由：

- 純表示註冊、安裝與建置前提移入真正消費資料的行為案例；移除無觀察效果的前案重播、未消費資料、失去消費者的 helper，以及重複的 TAR 建立支架。
- 倍速不參與判斷的資格、取消、設定通知、尋位目標與還原所有權，合併重複的 1／2 倍副本。實際進度、倍速還原、真正位置零、小數位置與不同重入時序仍保留責任案例。
- 無狀態轉換、HTTP 狀態、非法 inventory／cid、timeout、緩衝換算與位置誤差收斂成具名表格契約，保留各輸入及精確預期；需要可變狀態的每列仍獨立建立與清理。
- 退役政策的解析相容與執行行為分層驗證，移除無獨立分支的交叉組合；不同 Fetch／XHR、Native 精確授權、取消時點與許可所有權不因文字相似而合併。
- metadata 雜湊併入真正建置契約；工具配置成功回傳併入唯讀成功契約。舊版本前綴保留，只有宣稱超過觀察值的名稱校正，例如情境身分只驗證情境與倍率，不再宣稱涵蓋事件腳本內容。

已補強的斷言包含：空集合讓 every 真空成立、僅檢查 typeof／字串片段、候選順序與可信度方向相同、負向案例沒有可通行的正向前提、重入被另一個失效條件提早阻擋，以及只看最後值而沒有核對實際副作用。現在核對完整候選與 URL、精確回應內容／來源／儲存鍵、實際 setter／listener／通知次數、有效所有權、非空前提及明確數量。代表例包括 XHR 重用取得新資料、Native 四來源上限、一次補正、取消後保留新擁有者、999 ms 採樣及已用額度保持；門檻與產品政策不變。

工具契約另補封裝五項名稱及四列校驗值、metadata 實際 SHA-256、評估情境完整數量、有限非負數值、未確認／未知來源的未來候選及分段細節。私有封存越界必須由越界檢查拒絕，非法 TAR 路徑必須由路徑檢查拒絕；不再接受缺少 Git 或未登記成員造成的其他錯誤冒充目標斷言。cleanup 案例分別核對清理例外與未完成 after hook 的原因，不將任一錯誤算作兩項皆通過。

續作共 165 組可編譯的有界記憶體反例，均有通過的正常對照，修改後全部被拒絕；其中修改前 77 組已能偵測、88 組未能偵測。第一批九個產品反例及十七個 fixture 前提注入另行保留，不混算為全域 mutation score。反例依來源區分產品、工具與測試 helper，不改寫正式來源。探索中未偵測、前置等待逾時、替換錨點不唯一，以及正常對照的錯誤文字假設不成立等結果分列保存，沒有當成成功抓錯；完整列表在單一審核檔。

最新版[機器可讀審核紀錄（gzip JSON）](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/ASSERTION_AUDIT_v2.2.18_2026-11-12.json.gz)保存原始案例、第一批去向、續作逐案判定、最終具名保留者、重名次序、來源雜湊、斷言與 helper 索引及前後反例。所有 2,183 個最終案例皆有原始案例負責對應；所有最終定義雜湊與現行來源核對，gzip 解壓讀回一致。最終 gzip 為 803,841 bytes，SHA-256 d3ff1b42a80f7c1dc69559776013c9ba1cb497ee972d97f6fd1c759b1fa745fc。第一批連結及原雜湊仍只描述第一批原件。

當次依賴工具取得 Node 24.22.1，明確執行且父子程序一致，實際路徑保存在審核紀錄。最終 verify 通過十八套件／2,183 案，測試 27,033.2 ms，failed／skipped／todo／cancelled 全零；包含型別、109 個模組架構、格式、文件、公開封存、可重現建置、語法及空暫存目錄五項封裝。另行 docs:check 通過 301 份 Markdown／5,045 個本機或儲存庫連結，git diff --check 通過。工具套件的 33 個初次沙箱失敗來自暫存 Git／連結／Bash 環境，相同來源在允許必要操作後全部通過，沒有放寬斷言。

執行期來源、版本、依賴及 Release 與原基準無差異；重建腳本仍為 543,678 bytes，SHA-256 bb50cce1420c120066f1b7366d039604e97bc04a8d6867f8cdb7d6c8f8f2cf33，與 v2.2.18 發行原件相同。交付僅提交測試與必要文件，不升版、不正式封裝或發布。沒有新增安全掃描、實機驗收或播放改善結論；既有效用 FAIL、INVALID、Release 原件與停止窗口保持。

<a name="v2217-r1-採樣與抑制專項2026-11-11"></a>

[v2.2.17 R1 原始採樣、尋位與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

<a name="v2217-r2-低緩衝與額度受控補驗2026-11-11"></a>

[v2.2.17 R2 原始受控整合與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r2-低緩衝與額度受控補驗2026-11-11)。

<a name="v2216-r1-載入身分與選路提交接線2026-11-09"></a>

[v2.2.16 R1 原始載入、方法錯誤及限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-r1-載入身分與選路提交接線2026-11-09)。

<a name="v2215-r1-載入身分與模組初始化2026-11-09"></a>

[v2.2.15 R1 原始載入判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

## 歷史驗證導覽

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


<a name="v2219-完整正文保存2026-11-12"></a>

## v2.2.19 完整正文保存（2026-11-12）

以下為換版前完整正文，日期、原判及限制保持。

# BiliCDN_TW v2.2.19 完整驗證報告

驗證日期：2026-11-12（Asia/Taipei）。基準 main／fb1d57d、v2.2.18；三批來源提交為 5279bbb、cea2af3、049c545。範圍為已批准的正式來源精簡；功能、政策及暫緩項目保持。

## 驗收結論

三批實作與來源驗證已完成：移除無消費者的私有資料及參數、共用既有純判斷、集中 playurl 登記。完整 verify 通過十八套件／2,186 案，包含型別、109 個正式模組架構、格式、文件、公開封存、可重現建置、語法及空暫存目錄五項封裝。安全差異掃描已完成並封印，沒有可報告漏洞或待查候選。版本與正式封裝的最終驗證、公開交付結果見下方。

可驗收收益是移除重複資料與判斷、集中登記責任；不宣稱播放速度、卡頓或提前重試效用改善。原六情境效用 FAIL、歷史 INVALID 及實機證據缺口保留。發行工作未啟動瀏覽器；使用者確認更新後另獲授權的 [R1 安裝身分與變更接線](#v2219-r1-安裝身分與變更接線2026-11-12)已完成，未重新安裝或重跑舊窗口；通過範圍不外推至未實測分支。

## 三批實作與功能保持

| 批次 | 完成範圍 | 保留的契約 |
| --- | --- | --- |
| 一 | 移除 startup lease 未使用的牆鐘副本、RetrySuccess.bytes、pending serial 副本、page-playinfo.current()、manual- 測速文案與未使用的傳輸觀察 URL 參數 | UI deadlineAt、單調期限、生命週期回呼、實際速度計算、請求身分、直接回應證明與取消 |
| 二 | 播放器備援篩選沿用 adequateCapacity；媒體路徑四個判斷共用本模組助手 | 足速／eligible／成功筆數、16 KiB 邊界、不同主機集合、協定及 getter 讀取順序 |
| 三 | PlayurlController 私有登記助手共用 Vault.register 與 trusted identity 記錄 | 原 opaque／normal 呼叫位置、bandwidth 捕獲時點、來源上限、低信任返回、可信提升撤銷、最後所有權檢查與原子寫回 |

來源共十三檔，新增 42 行、移除 88 行；另調整五個測試檔。行數只描述差異，不作效能或品質指標。沒有新增狀態所有者、Native URL 索引、公開 API、儲存鍵、依賴或通用框架。

## 功能與政策保持

三項固定政策及其原資格、提前重試開關與正數 timeout 排除、恢復門檻／額度、999 ms 採樣與 stable-retained 保持。Session 欄位／身分、pending 計數、RouteCoordinator normal／Catalog 分支、safeHost 儲存抽象及 RecoveryController／PlayerControlObserver 再整理均暫緩。沒有為了精簡刪除 getter 前後的所有權檢查，也沒有合併 Fetch／XHR 的不同時序。

## 自動驗證

基準完整執行為十八套件／2,183 案；先建立並通過 URL 邊界與 normal／opaque 登記的三個契約，再修改對應正式來源。新增案例驗證精確邊界、metadata、可信提升、舊 identity 失效與低信任不能擴充；原案例及斷言全部保留。三個傳輸測試只適配被刪參數，不改預期值。

分批通過 application、adapters、control-center、domain、native-transport、progressive-playurl 與型別檢查。固定來源完整 verify 為 2,186 案、27,568.1 ms；更新版本及文件後 verify 為 2,186 案、27,392.2 ms；正式封裝與保護登記後最終 verify 為 2,186 案、26,955.5 ms。三輪 failed／skipped／todo／cancelled 均為零；沒有 only 留在完整執行。

首輪沙箱內工具套件受暫存 Git／Bash 權限限制；同一基準在允許必要操作後通過，沒有放寬斷言。opaque 新案例初稿錯把 weak match 當 matched，改用實際 match.context 並明確驗證兩者差異後，於正式來源修改前通過；這是案例前提修正，不是產品修復或抓錯證據。

當次依賴工具提供 Node 24.22.1，明確執行路徑為 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1110-778-0_26.1110.778.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`；父子 Runtime 一致。沒有改工具鏈或啟動本機網站服務；原始日誌保存在本機 `.work/source-cleanup-v2219/`。

## 安全差異

Codex Security scan `39e893e9-5b85-46f9-a70a-46e9e0e6c43c` 已完成並讀回 canonical 封印。固定基準 fb1d57d，來源／測試差異 digest 為 `989498197951ce0feb76e2074f1e73bbce8bb87f1137e12a710d4103ecac07b3`；十八檔全部覆蓋，候選、可報告漏洞及 deferred 均為零。掃描設定記錄為 gpt-6-astra／high；未提供可核對的 token 用量，不另估算。

審查追入 Native 精確授權、trusted identity、低信任來源限制、getter／重入順序、Fetch 單讀取器、XHR 身分與取消、起播單調期限及提前重試帳本。這是單次固定差異審查，不是全庫逐行漏洞審計或實機驗收。後續只有版本、文件與封裝管理；執行期及測試程式未再修改。掃描產物由 Codex Security 保存，沒有重寫既有安全原件。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.18 五項發行原件與 fb1d57d 的 Git 位元組逐項相同，已移至公開壓縮封存；ArchiveStorage 與獨立系統 tar 解壓後逐項核對通過。壓縮檔 154,046 bytes，SHA-256 `f40778455a12715f9e58fe4711cec71dca729218a72f67fe4a179a0b3230cd06`。上一版完整報告含 R1、測試審核及原 FAIL／INVALID，以原正文追加保存於[完整歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-完整正文保存2026-11-12)。

七份公開壓縮檔已完整解壓至隔離目錄，archive:check --restore-root 通過逐檔核對；封存當下公開清單 529 項搬移、三份追加日誌及 149 項原件保護通過。另行 --local 核對 9,495 個檔案、92 份校驗清單／415 筆校驗通過。加入本版五項正式產物後，最終 verify 核對 154 項原件保護。

正式封裝完成，五項產物獨占建立；117 項建置輸入雜湊、重建腳本與四筆 SHA256SUMS 逐項相同。腳本 542,470 bytes，SHA-256 `3db831468fe2fc616ebea5325c157a5c39ccf31a5478ac3a92409aa67fa11764`。Release 內報告保留封裝前時點，後續驗證只更新本現行報告，不覆寫快照。

2026-11-12 21:34（Asia/Taipei）公開核對通過：main 與 v2.2.19 標籤指向發行提交 ba17af7571e7b9890659ead31f3a9fe27454a3e1；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.19) 為 latest、非草稿、非預發行，只有 BiliCDN_TW.user.js 一個附件。匿名 latest 與固定版本下載均為 HTTP 200，版本、542,470 bytes、SHA-256 及完整位元組都與本機原件相同，GitHub 附件 digest 亦一致。後續文件結案提交不移動標籤或重封裝。

發行文件結案前 docs:check 通過 303 份 Markdown／5,240 個本機或儲存庫連結，git diff --check 通過。既有七個不可變斷鏈、672 個封存後原網址、18 個私有證據引用與未抓取外部連結均依原規則分列；結構通過不取代人工語意核對。當時安裝版未驗證，後續 R1 結果如下；工作狀態由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

## v2.2.19 R1 安裝身分與變更接線（2026-11-12）

使用者確認已更新後授權執行；基準 main／bcac8c5。T0 為 21:51:20（Asia/Taipei），21:55:31 前完成清理，外層上限 4 分 11 秒，未使用十五分鐘全部預算。首次單調 T0 未取得，不作精確耗時或連續播放期限判定。只開一個 type=iab 自有分頁至 BV1tFZZBQE57／P1；導覽後立即對真正 video 靜音並暫停，首次 readyState 0、稍後 4，兩次均讀回成功。1 倍已核對，未更動畫質；本輪未另取得 Auto 選項讀值，不能將凍結設定當成畫質 UI 驗收。

| 案例 | 判定 | 實際證據與範圍 |
| --- | --- | --- |
| L0 完整安裝身分 | PASS | 實際 GM_info 為 Tampermonkey 5.5.1／script 2.2.19。Debugger 清單無截斷；排除管理器包裝後完整本體為 536,977 個 UTF-16 字元、542,470 bytes，SHA-256 與本版原件相同。Runtime、ControlCenter、Transport、PlayurlController、Measurement、Lifecycle、PagePlayinfo、EarlyRetry 各一個實例；Fetch／XHR 均 installed |
| L1a 私有資料與傳輸接線 | PASS，限本列 | 實際 Fetch 閉包 self 與 Transport 私有 context 相同，XHR adapter 亦使用同一 context；measurement 參照為唯一實例。觀察方法仍取 RequestContext 主機，observation／observeFetch 的 arity 為 9／10。頁面 assignment 已套用 generation 1，pending 無 serial；PagePlayinfo current 方法不存在而 callback 保持。自然起播狀態 complete／measured、3 候選、delayed=true，lease 已 closed；不能用 closed 狀態證明執行中期限欄位或所有取消分支 |
| L1b 共用純判斷 | PASS，限已載入函式的受控呼叫 | 直接呼叫安裝實例閉包中的 measuredSufficientHosts，合格、零吞吐、不合格三列只返回合格列；hasMediaPath 對 m4s、mp4、upgcxcode、無關路徑回傳 true／true／true／false。沒有網路或狀態修改；這不是自然備援切換或所有 URL 邊界的實機證明 |
| L1c playurl 登記接線 | PASS，限既有接線與自然低信任登記 | Transport 與 Lifecycle 指向同一 PlayurlAdapter，該 adapter 指向唯一 PlayurlController，Lifecycle 指向唯一 PagePlayinfo。完整本體確認兩處私有登記呼叫及共用方法；Vault 有 24 組自然登記（page-hint 4、player-mpd 20；video 21、audio 3），bandwidth 皆為有限值。沒有重建控制器、重設額度或餵入偽造 playurl |
| Z0 清理 | PASS | 真正媒體 muted=true、paused=true、rate=1、readyState=4、error=null；釋放工具物件群組，停用 Debugger／Runtime，關閉自有分頁並核對為零。沒有新增斷點、攔截、訂閱或採樣計時器 |

自然傳輸快照曾顯示 enteredFetch 55、enteredXhr 95、mediaRecognized 40，最近音訊請求有 nativeCalled／responseObserved 與 HTTP 206；這是產品快照，沒有本輪完整 Network 請求配對，不能代算 Fetch／XHR 每條觀察終止路徑。trusted-api 水位為 0，快照未見 API playurl；可信提升、opaque、取消／晚到、過大 URL、提前重試與恢復分支本輪未實測，仍沿用離線契約而不新增安裝 PASS。沒有執行持續播放、設定保存、故障注入或效用窗口。

檢查方法錯誤另記：呼叫不存在的 startupSnapshot 產生 TypeError，改讀已存在的私有狀態；一個函式文字正規表示式逸出錯誤產生 SyntaxError；公開 ingest 本身沒有直接登記呼叫，最終以完整已驗證本體核對私有 #ingest 中的兩處呼叫。這些是工具檢查錯誤，沒有修改產品或拿失敗結果當 PASS，也不宣稱本輪零例外。未持久化簽名 URL、播放器或核心物件；完整本體只在工具記憶體比對。初始導覽至首次靜音讀回區間不宣稱已全程量測。

本輪只更新文件，不改來源、版本、依賴或 Release 原件；沒有重跑完整 2,186 案或安全掃描，前節自動證據仍屬發行輪次。當次依賴工具提供 Node 24.22.1；docs:check 通過 303 份 Markdown／5,246 個本機或儲存庫連結，git diff --check 通過。逐案窄結果與當次 Runtime 路徑保存在本機 `.work/v2219-r1/`，不含敏感原件。R1 已結案，不因剩餘時間或工具能力可用自行擴張。

<a name="來源隔離與實際安裝"></a>

<a name="v2218-r1-安裝身分與設定頁2026-11-12"></a>

<a name="文件與測試清查整理2026-11-12"></a>

<a name="斷言審核與精簡2026-11-12"></a>

<a name="全量逐案語意審核與最終精簡2026-11-12"></a>

[v2.2.18 原始發行、R1、文件與逐案測試審核全文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-完整正文保存2026-11-12)。

<a name="v2217-r1-採樣與抑制專項2026-11-11"></a>

[v2.2.17 R1 原始採樣、尋位與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

<a name="v2217-r2-低緩衝與額度受控補驗2026-11-11"></a>

[v2.2.17 R2 原始受控整合與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r2-低緩衝與額度受控補驗2026-11-11)。

<a name="v2216-r1-載入身分與選路提交接線2026-11-09"></a>

[v2.2.16 R1 原始載入、方法錯誤及限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-r1-載入身分與選路提交接線2026-11-09)。

<a name="v2215-r1-載入身分與模組初始化2026-11-09"></a>

[v2.2.15 R1 原始載入判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

## 歷史驗證導覽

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

<a name="v2220-完整正文保存2026-11-18"></a>

## v2.2.20 完整正文保存（2026-11-18）

# BiliCDN_TW v2.2.20 完整驗證報告

驗證日期：2026-11-12–13（Asia/Taipei）。基準 main／b656d7a、v2.2.19；三批來源提交為 b19ffe8、37f7624、719c888。範圍為使用者批准的程式清理與結構收斂。

閱讀順序：[最終結論](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#驗收結論) → 所需證據章節。各輪原判保留，身分／接線以 [2026-11-13 重新判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2220-安裝身分與變更接線重新判定2026-11-13)界定；較早的管理器禁止敘述另讀[禁令撤銷註記](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#管理器探索禁令撤銷註記2026-11-13)。方法變更不補算未驗證項目通過。

## 驗收結論

三批實作、型別、架構、格式及完整十八套件／2,200 案通過；安全差異審查已完成並封印，候選、可報告漏洞及 deferred 均為零。版本同步後整輪 verify、正式封裝、推送及公開下載核對均已完成，結果見下方。

可確認收益是減少無消費資料及重複介面，集中相同解析與判斷。不宣稱播放速度、卡頓或提前重試效益改善。使用者設定、UI、schema 2、四個持久鍵與更新網址保持；歷史效用 FAIL、INVALID 及實機證據限制維持原判。

依使用者要求及修正後門檻重新判定：**v2.2.20 安裝載入身分與本次變更接線已確認，此範圍必要未完成項目為零。** 此結論沿用 2026-11-13 已取得的 IAB 證據，不是重新測試，也不涵蓋全部動態協定或效益；逐項依據與未驗證界線見 [重新判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v2220-安裝身分與變更接線重新判定2026-11-13)。

## 三批實作與功能保持

| 批次／提交 | 完成範圍 | 保留契約 |
| --- | --- | --- |
| 一／b19ffe8 | 移除 Session recovering、請求與候選冗餘欄位、未消費量測／恢復快照、pendingMedia 集合及內部多餘匯出 | 真正恢復狀態、hostChanged、取消分類、Catalog 成員檢查、candidateOrder、64 筆熔斷屏障、私有期限與時鐘求值 |
| 二／37f7624 | 決策 ID 對政策修訂的私有索引取代完整紀錄；量測強制 proposeChallenge／commitChallenge，移除舊 challenge 包裝與未使用 demand 參數 | 256 筆上限及更新／淘汰順序、無 request 過期控制隔離、共同認領及一般探索退路、名額／取消／冷卻 |
| 三／719c888 | 兩個 Store 共用 storedHost；normal／Catalog 共用首次影片親和判斷；Windows cwd 比較目錄身分 | 字串轉換與例外、短路 getter 順序、分開的來源參數／備援／最終授權與提交、空白路徑／參數／退出碼 |

lastDecisionId／noteDecision 保留 Session 快照身分變更；提前重試樣本抑制、Vault 測試查詢、Native 相容分支及恢復還原證明保持。沒有拆分大型播放器／恢復狀態所有權，沒有新增執行期依賴、CI、遠端載入或持久鍵。

## 自動驗證

基準 2,186 案，新增五個無 request 觀察／決策容量契約及九個兩 Store 主機解析邊界契約，總計 2,200 案；現有熔斷容量、重複完成、原生派送例外、備援、同步重入、量測認領與取消契約繼續通過。新契約在相應執行期修改前先驗證；測試替身改用兩階段協定，移除內部計數／完整紀錄斷言，保留產品結果斷言。

| 檢查 | 結果 |
| --- | --- |
| typecheck | PASS，來源、測試及工具 |
| architecture | PASS，110 個正式模組、無循環匯入 |
| format:check | PASS |
| 完整測試 | PASS，18 套件／2,200 案；failed、skipped、todo、cancelled 全為 0 |
| verify | PASS，含全套測試、可重現建置、語法、v2-only 與暫存五項封裝校驗 |
| 文件、公開封存及差異 | PASS；相容錨點補回後整輪檢查通過，既有歷史限制分列 |

初次沙箱測試保留五項工具失敗：符號連結 EPERM、cwd 等價路徑大小寫差異、三項 MSYS 權限限制。cwd 改以目錄 dev／ino 身分核對後，批准在沙箱外重跑完整測試，318 個工具案例全數通過；沒有跳過或降低門檻。一次新增契約原先誤假設無 request 成功會綁定親和，基準結果顯示不會，已修正為驗證原有控制／親和語意；這不是產品修復。詳見[工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-11-12-v2220-清理與啟動器路徑契約)。

當次內建依賴工具提供 Node 24.22.1，明確執行路徑為 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1111-574-0_26.1111.574.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`。沒有啟動本機網站服務、瀏覽器或音訊；本機交付核對資料保存於 .work/source-cleanup-v2220/。

## 安全差異

Codex Security scan `a92d1486-a6c0-4261-aa2c-4460bcaaf17b` 已完成並讀回 canonical 封印。固定範圍 `b656d7afeee774b443d8798a6a7f8efd1dbba7d9..719c888c1ba25354a8b59925fb1bdb9aa5c98f1d`，64 個來源／測試／工具檔完整覆蓋；候選、漏洞及未解項目均為零。

審查涵蓋決策政策與所有權、提案私有證明及共同認領、一般探索退路、Host 解析及例外邊界、Native 精確授權、候選同分規則、XHR 終止分類、恢復期限及 getter 順序。這是固定差異審查，不是全庫逐行漏洞審計或安裝版驗收。工具回報三個關聯執行緒累計 6,401,677 tokens（其中快取輸入 6,267,008）；此為工具的累計計量，不當作本次掃描新增用量。掃描產物由插件管理，既有安全原件保持。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.19 五項發行原件已與 b656d7a Git 位元組、原 SHA256SUMS、ArchiveStorage 及獨立系統 tar 解壓逐項核對，再移除原位置。公開壓縮檔 154,730 bytes，SHA-256 `f1b2f935552c76afbe7ca221fda4daaa8290a1baa33ebefdff7fd0ea46bd7ff7`。八份公開壓縮檔完整解壓後，archive:check --restore-root 通過；534 項搬移、三份追加日誌、154 項原件保護、87 份校驗清單／390 筆校驗通過。另行 archive:check --local 核對 9,495 個檔案、93 份清單／419 筆校驗通過；公共還原目錄不混用私有還原要求。

正式五項產物已獨占建立，118 項建置輸入、重建腳本及四筆 SHA256SUMS 一致；腳本 538,970 bytes，SHA-256 `f5ec98a6b3503d1ac9260127719f14ab18a64df3f4828367a3f0983206c75403`。登記本版五項保護後最後整輪 verify 再次通過，包含 2,200 案及 159 項原件保護。Release 快照描述封裝當時，後續只更新本現行報告。

2026-11-13 00:07（Asia/Taipei）公開核對通過：發行時 main 與 v2.2.20 標籤指向 813b8d2fa77cc204bf7738b2d8f554a66faabcbe；[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.20) 為 latest、非草稿、非預發行，只有 BiliCDN_TW.user.js 一個附件。匿名 latest 與固定版本下載均為 HTTP 200，版本、538,970 bytes、SHA-256 及完整位元組與本機一致，GitHub 附件 digest 相同。後續文件結案不移動標籤或改寫封裝快照。

## 來源隔離與實際安裝

程式交付階段未啟動 Codex 內建瀏覽器來源隔離或 Tampermonkey 安裝版驗收。交付後另獲授權的 R1 結果如下；沒有重啟低緩衝補驗及提前重試效益研究。自動驗證不代表安裝版通過。上一版完整正文、R1 與原限制保存於[歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-完整正文保存2026-11-12)。

### v2.2.20 R1 安裝身分與接線前置中斷（2026-11-13）

使用者表示已更新至 v2.2.20，要求核對安裝身分及本次變更接線。基準 HEAD 為 de1803f8dcc445d25d02052c78a8a8d138ffdebf，開始時工作目錄乾淨。只使用工具列出的 IAB、一個隱藏自有分頁及 BV1tFZZBQE57 P1；未重新下載或安裝腳本。事前限定 00:27（Asia/Taipei）截止，最後三分鐘保留清理，不展開播放／效益矩陣。

| 項目 | 本輪證據與判定 |
| --- | --- |
| 工具前置 | IAB 列舉及 CDP 文件可讀；這不等於後續命令不會要求權限 |
| 導覽及靜音前置 | 00:12:06.275 開始同一導覽／Runtime.evaluate 呼叫，工具回報耗時 3,682.3005 秒，返回已超過截止；窗口 INVALID |
| 最後媒體讀回 | 真正 VIDEO 為 muted=true、paused=true、playbackRate=1、readyState=4、error=null；只有返回值，缺少實際靜音時點及期間連續證據，不宣稱整段無聲或播放通過 |
| 完整安裝身分 | GM_info、完整載入本體雜湊、唯一 Runtime／ControlCenter 與 Fetch／XHR hooks 均未取得；未驗證 |
| 本次變更接線 | 決策政策索引、必要 proposal／commit、精簡快照及共用助手的實際載入接線未開始；未執行 |
| 清理 | 01:13:35.527 關閉自有分頁；同次 IAB 分頁清單為空。未安裝斷點、網路攔截或持續觀察器，沒有設定寫入 |

使用者回報過程出現權限要求，並明確反對重複索取權限。工具輸出未提供權限等待的分段時間或拒絕原因，因此不能把全部耗時歸因為網站、產品或工具故障，也不能宣稱是自動審查拒絕。前次回覆稱「異常」並不構成根因診斷。截止後僅清理，不以逾期結果補算驗收，不重試權限路徑。

同日使用者明確禁止 CDP，已同步現行開發及驗收規則。後續僅讀取一般 IAB 分頁清單及瀏覽器能力清單：沒有開啟分頁，瀏覽器能力只有 visibility、viewport；現有文件列出的一般 API 未提供擴充管理器入口。沒有呼叫 CDP、啟動新播放窗口或要求額外權限。這表示當次工具沒有已確認可用的管理器讀取入口，不代表 Tampermonkey 未安裝，也不證明任何產品故障；完整安裝身分與接線保持未驗證。工作狀態只由 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 維護。

### v2.2.20 一般頁面查證（2026-11-13）

使用者禁止探索 Tampermonkey 後再次恢復目標；本次只用一般 IAB 頁面操作，不呼叫 CDP、不開啟或查詢管理器。01:21:23 凍結五分鐘範圍，最後一分鐘保留清理；同一基準片 P1、一個隱藏分頁，不重啟故障或效益矩陣。

一般頁面可讀取播放器控制，畫質標示 4K 超高清／自動。點擊播放／暫停後，頁面唯讀媒體摘要為 paused=true、rate=1、readyState=4。先點音量控制，再依當時 DOM 找到的音量圖示操作，兩次讀回均為 muted=false；工具未提供可採用的 volume 值，不能據此斷言聲音確實輸出或已靜音。沒有取得可見 BiliCDN 入口或版本；這不證明腳本未安裝。靜音前提未確認，因此停止相依查證，版本／完整本體／唯一執行個體／hooks／變更接線均未驗證。

01:22:23.481 關閉分頁，IAB 分頁清單為空，早於本輪截止。沒有設定寫入、故障注入或重新安裝。此輪只有一般頁面操作及受限讀值的證據，不代替 R1 或先前版本的完整安裝證據；未取得靜音的前置段列 INVALID，不判產品缺陷，也不自行重跑。

### v2.2.20 一般介面版本與狀態接線（2026-11-13）

使用者再次要求繼續一般瀏覽器操作後，01:27:02.584–01:30:12.910 使用同一基準片 P1、單一隱藏 IAB 分頁，沒有 CDP、管理器探索、重裝、故障注入或 BiliCDN 設定寫入。播放器設定的「更多播放設定 → 其他設定」提供產品入口；開啟後透過截圖及一般 Tab／Shift+Tab／Return 操作封閉 Shadow DOM 內的介面。

| 案例 | 結果與證據範圍 |
| --- | --- |
| 可見版本與入口 | PASS，控制中心畫面顯示 v2.2.20；頁面有一個面板及一個控制中心宿主。宿主數不能代替私有 Runtime／ControlCenter 實例數 |
| 靜音與暫停 | 播放器音量文字為 0、音量圖示隱藏、靜音圖示顯示；畫面呈靜音圖示。實際按暫停後進度停在 00:33，控制中心顯示「已暫停」、1 倍速；此前區段不宣稱全程靜音或作播放驗收 |
| 總覽與詳細狀態 | PASS，緩衝 72.2 秒、安全吞吐 39.82 Mbps、餘裕 2.74 倍；影音分別顯示 HTTP 206 回應。起播顯示已選本輪最快路線、尚未達足速門檻、等待 3002 ms；健康探測等待穩定播放；恢復剩餘額度 2、沒有待處理動作。這些是產品 UI 狀態，不是完整 Network 或精確計時證據 |
| CDN 與播放設定 | PASS，三頁可透過一般鍵盤切換；CDN 顯示自動挑選與 Native 開啟，節點及既有隔離狀態正常呈現；播放設定三個現役開關均勾選。只讀與導覽，沒有測試設定寫回 |
| 收尾 | Escape 關閉控制中心，保存畫面後關閉分頁，IAB 清單為空。收尾音量定位器超時，因此沒有新增最後時點的音量讀回；沒有解除靜音或恢復播放 |
| 完整身分與內部接線 | 未驗證：管理器身分、完整載入本體雜湊、私有 singleton、hooks 安裝方式、決策索引容量／淘汰、proposal／commit 認領與取消、共用解析助手及期限邊界；現有契約結果與本次可見介面各自保留證據層級 |

本次更正：一般唯讀 DOM 的媒體摘要曾持續顯示 paused=true，但實際播放器進度仍前進；muted=false 亦不能排除播放器音量為 0。因此前輪這些未校準屬性不能作真正媒體狀態證明，原 INVALID 保留，不能據此認定播放器靜音失效。前輪沒有展開「更多播放設定」，未取得入口不等於入口不存在。座標點擊封閉 Shadow DOM 回報不支援、Playwright body 鍵盤定位器超時後，改用文件列出的一般分頁鍵盤操作成功；沒有使用 CDP 或注入私有控制。

本機截圖保存於 .work/v2220-ui/：overview.jpg、cdn.jpg、settings.jpg、details.jpg、cleanup.jpg；保存的 details.jpg 顯示展開按鈕狀態，完整詳細文字另見當次工具截圖，不宣稱本機該圖包含未入鏡的內容。此處 PASS 僅涵蓋上述實際介面案例，不能宣稱完整安裝驗收或播放效益通過。

### CDP 設定阻擋核對（2026-11-13）

使用者關閉 Codex 的 CDP 權限後明確要求測試是否生效。只在同站純文字 robots.txt 分頁嘗試一次無副作用的 Runtime.evaluate（1 + 1）；工具拒絕，明確回傳「Full CDP access is disabled in browser config.」。沒有執行成功、重試、申請開權限或使用替代入口，測試分頁已關閉。這次明確限定的權限測試不構成後續產品驗收的 CDP 授權；依使用者後續要求，AGENTS 不再重複列 CDP 禁令，實際工具限制仍遵守。

### v2.2.20 授權取證路徑調查（2026-11-13）

使用者要求窮盡新的授權取證路徑。本次盤點當次工具實際公開的介面、一般頁面能力及正式來源中的可觀察資料流；沒有重新嘗試已拒絕的 CDP，也沒有探索 Tampermonkey。調查完成不等於原安裝驗收完成，原要求的完整本體、唯一執行個體及變更契約沒有刪除或降低門檻。

| 路徑 | 實際調查結果 | 可支持與不能支持的結論 |
| --- | --- | --- |
| 控制中心截圖與一般鍵盤 | 沿用前節已成功的入口、Tab／Shift+Tab／Return 與三頁證據，不重跑已通過項目 | 可讀版本、產品狀態及執行設定操作；版本文字、UI 連線成功不能證明完整本體位元組 |
| 一般 DOM／AX | 可讀公開面板、播放器控制及宿主；封閉 Shadow DOM 內容改由畫面核對 | 一個宿主只證明 DOM 數量；不能推出私有 Runtime／ControlCenter 唯一，未校準媒體 getter 不能當原生事實 |
| hook 狀態的產品自檢 | 靜態追蹤 TransportAdapter.snapshot → ControlReadModel → describeStatus，對照前節「運作中」畫面 | 每次快照重查 Fetch 函式身分及 XHR open／send／abort／setRequestHeader、已安裝 response／responseText／readyState getter；失去任一 hook 時降為 degraded。支持「產品自檢回報正常」，不是外部獨立核對或完整 hook 鏈證明 |
| pageAssets 清單 | 同一基準片 P1、單一隱藏 IAB 分頁實測：200 項資產，script 45、stylesheet 8、image 31、other 116；名稱或 URL 含 BiliCDN 的 script 為 0 | 只有已觀察資產的中繼資料；未命中不能證明未載入。文件列出的 bundle 只接受 font／image／stylesheet／video，沒有 script 本體匯出能力；未下載資產 |
| WebMCP | 當前文件 fetchTools 回覆 No WebMCP tools are available in this document | 沒有可呼叫的頁面工具；不猜工具名稱或自行註冊測試介面 |
| 既有 console 捕捉 | dev.logs 以 BiliCDN 篩選、上限 100，當時回傳 0 筆；正式來源搜尋也未找到 console 輸出管線 | 此次沒有可用產品日誌；零筆不代表零錯誤、未載入或未執行 |
| 正式來源的公開事件／測試接口 | 檢查 entry、ControlReadModel、UI 與全來源的 console／postMessage／CustomEvent／modelContext／WebMCP 等使用；控制器在 start 的本地作用域組合，功能訂閱透過注入介面連接 | 沒有找到可供一般頁面工具讀取完整執行身分的既有產品接口；內部 DomainEvent 不能當成已公開的頁面事件。XHR 原生終止事件不是私有決策事件匯出 |
| 工具與連接器盤點 | 當次 IAB 公開能力為一般頁面操作、pageAssets、WebMCP、既有 console；瀏覽器能力為 visibility／viewport。其他可用連接器未提供本 IAB 文件的已載入產品本體或私有控制器查詢 | 開啟面板工具及通用 Node 執行器本身不提供安裝取證能力；未另建瀏覽器客戶端 |
| 正式產物、建置及契約測試 | 沿用本報告既有完整來源／發行驗證，並核對本次可見欄位的來源資料流 | 證明已交付產物與來源契約；不能用公開下載雜湊代替當前安裝本體雜湊，也不能用離線測試補算 I 層通過 |

現有公開介面對本次清理契約的覆蓋如下。可觀察結果與內部實作證明分別保留，沒有把缺少證據的原案例改成不需要測試。

| 原要求 | 一般頁面可觀察部分 | 仍缺少的安裝證據 |
| --- | --- | --- |
| 完整安裝身分與唯一實例 | v2.2.20 文字、入口與宿主、自檢狀態 | 實際管理器、完整載入本體雜湊、私有實例數及獨立 hook 身分 |
| Session／請求／候選／快照精簡 | 播放狀態、影音分列、候選與恢復／量測文字可見 | 已刪欄位在載入本體的確切形狀、求值順序與 Session 物件身分 |
| 決策索引與 pending 清理 | 最終路線及回應結果可見 | 256 筆更新／淘汰、無 request 過期觀察、64 筆屏障、同步重入及重複完成的受控安裝證據 |
| 必要 proposal／commit | 健康探測狀態與結果有 UI 投影 | 提案、共同認領、提交、取消及冷卻的完整配對時序；UI 摘要沒有此事件游標 |
| storedHost／首次影片親和／內部匯出 | 正常候選、主機及選路結果可見 | 解析例外、getter 次序、各分支授權與實際載入助手的同一性 |
| Windows 啟動器 cwd | 屬離線工具契約 | 不以瀏覽器補驗；沿用已完成的工具套件證據 |

pageAssets／WebMCP／console 實測在 2026-11-13 01:48:49 前完成；不作新的播放效益或健康探測驗收窗口。新文件與關閉前均讀回播放器音量文字 0、音量圖示隱藏、靜音圖示顯示；沒有設定寫入、故障注入、攔截、包裝或自有計時器。只輸出資產類別與數量，沒有保存原始媒體 URL 或 console 內容。調查畫面保存在 .work/v2220-evidence-routes/page.jpg；分頁已關閉，IAB 清單為空。

此前約 01:39 開始的暫停／恢復觀察，只取得暫停畫面及恢復後「觀察不足，等待下一筆播放資料」，沒有完成健康探測協定查證。使用者指出不得縮減範圍後，查詢時原分頁已不存在，清單為空；該中斷窗口的連續性失效，列 INVALID，不把局部畫面補算完整接線通過。暫停畫面在 .work/v2220-behavior/paused-before.jpg，原測試要求保持。

本次沒有找到能在現有限制下補足完整本體與私有協定時序的新入口；這是目前公開工具與產品接口的調查結果，不是宣稱所有可能方法永遠不可行。外部瀏覽器、原生 DevTools、直接協定客戶端、瀏覽器設定檔／快取讀取、管理器資料、注入或私有閉包探查都不是本次授權替代路徑，沒有嘗試。新增產品證明欄位或取證接口會變更腳本，所得證據屬新版本，不能反證目前已安裝的 v2.2.20；本次未修改產品以製造取證能力。

### v2.2.20 設定操作接線（2026-11-13）

使用者恢復原安裝身分與接線目標後，續做此前只有讀取、尚未實測的設定往返。02:00:53（Asia/Taipei）凍結單一案例：BV1tFZZBQE57 P1、Auto／1 倍、單一隱藏 IAB 分頁，只切換慢請求提前重試並恢復，02:06 截止、02:05 起只清理；02:04:22 前完成並關閉分頁。沒有 CDP 命令、額外權限要求、管理器探索、重新安裝、故障注入或效益研究。

| 步驟 | 實測結果 |
| --- | --- |
| 新文件與原值 | 控制中心顯示 v2.2.20；提前重試、WebRTC、HTTPDNS 均勾選。播放器音量文字 0、音量圖示隱藏、靜音圖示顯示 |
| 關閉 | 一般鍵盤 Tab 定位提前重試核取方塊，Space 切換為未勾選；另外兩項保持勾選 |
| 跨視圖確認 | 返回總覽後顯示「提前重試：關閉」；再次進設定頁仍為未勾選 |
| 恢復 | 同一核取方塊恢復勾選，返回總覽顯示「提前重試：觀察中・0 次」；另外兩項保持原值 |
| 清理 | Escape 關閉控制中心，再讀回音量 0 與靜音圖示，關閉分頁後 IAB 清單為空。沒有自有攔截、包裝、計時器或需還原的其他設定 |

此案例 PASS 僅證明一般可信 UI 操作、設定狀態及跨視圖顯示的往返接線。正式來源對應 settingToggle → ControlCommands.updateSettings → SettingsStore，以及 ControlReadModel 的設定／提前重試快照；此來源對照不能代替已載入本體雜湊。沒有查詢 GM 資料、重新載入確認持久保存、觀察正在認領的許可取消或取得 proposal／commit 時序，不外推這些契約通過。畫面自然出現健康探測「等待設定儲存鎖」，只記當時狀態，不推論鎖停滯或協定完成。

本機證據在 .work/v2220-setting-wiring/：before.jpg、disabled.jpg、overview-disabled.jpg、restored.jpg、overview-restored.jpg。鍵盤動作後同次截圖曾落在畫面更新前，採後續獨立截圖核對焦點與結果，沒有把舊畫面當新狀態或靠重複切換猜測。完整安裝身分與原內部契約要求保持，沒有以本案例結案整體目標。

使用者同日後續已明確允許 CDP，附帶禁止追加權限彈窗的條件；先前拒絕紀錄仍描述當時設定。工具文件的 CDP timeoutMs 僅記載命令等待期限，未提供無彈窗授權預查或權限逾時拒絕保證；本次沒有發起 CDP 命令，也沒有更改權限設定。

### v2.2.20 CDP 載入本體與實例接線（2026-11-13）

使用者進一步明確「完全允許使用任意 CDP」後，先在同站 robots.txt 無播放頁執行 Runtime.evaluate（1 + 1），直接返回 2，沒有工具回報追加授權或等待。02:12:13（Asia/Taipei）凍結本輪產品查證：同一分頁導覽 BV1tFZZBQE57 P1、Auto／1 倍，02:32 截止、02:29 起清理；02:25:31 前已完成清理並關閉。沒有管理器介面或資料查詢、重新安裝、強制探測、冷卻／預算重設或網路故障注入。

| 核對項目 | 直接證據與判定 |
| --- | --- |
| 完整載入本體 | PASS。Debugger.scriptParsed 共 339 筆、無截斷、已排空，辨識到一個產品腳本。其載入來源包含正式 Release 全部文字且僅出現一次，包含 metadata；正式檔 538,970 bytes，SHA-256 為 f5ec98a6b3503d1ac9260127719f14ab18a64df3f4828367a3f0983206c75403。執行本體部分兩側 SHA-256 同為 46ffbce5aedb787f82c6dc4ad2052094cc6a1be4f741aae67ae087d6bbe09f6d。外層載入包裝沒有當成發行檔，也未輸出其內容 |
| 唯一實例 | PASS。從產品入口 click 監聽器取得產品模組作用域，以各類別 prototype 查詢：RuntimeController、ControlCenter、RouteCoordinator、MeasurementController、SessionStore、TransportAdapter、PlayerPanel 各一個；這次是實際物件數，與前輪 DOM 宿主計數分開 |
| 實際引用 | PASS。Runtime.routes、Measurement.routes、TransportContext.routes 為同一物件；Runtime.measurement 與 TransportContext.measurement 同一物件，Routes.session 與 TransportContext.session 同一物件。量測使用的 proposeChallenge／commitChallenge 與實際 Routes prototype 方法相同，其 FunctionLocation 指向已比對的產品腳本 |
| 舊介面及 Session | PASS。challenge、decisionRecord、pendingMediaCount、setRecovering 均不存在；Session 實際快照無 recovering，保留 lastDecisionId 與 noteDecision。Routes 私有欄位有 decisionPolicies、無 decisions／pendingMedia，獨立 circuits 所有者仍存在 |
| 決策索引 | 直接讀到 25 筆且值全為數字政策修訂；已比對載入程式碼保留 256 筆淘汰迴圈及獨立 CIRCUIT_PENDING_LIMIT=64。此為實際形狀及載入實作證據，不冒充超限、淘汰次序或晚到完成的動態壓力案例 |
| 真實請求與完成觀察 | PASS。影音當前 RequestContext 均保留 hostChanged、無 decisionStage／urlChanged。自然影片 HTTP 206 成功進入 Routes.observe 時，直接讀取參數鍵名確認無 terminationReason，沒有輸出媒體 URL 或原始物件 |
| 候選排序 | PASS。24 個當前計畫所含 391 筆排序列之 candidateOrder 全為有限數字，候選無 catalogIndex。初次把 candidateOrder 查在 candidate 上得到 undefined；依實際型別改查 ranking entry 後確認，沒有把檢查位置錯誤當產品缺陷 |
| 精簡快照及 UI | PASS。量測快照無 lastAttemptAt／remainingProbes／delayed，恢復快照保有 deadlineAt／remainingReloads、無 pauseSec／breakerSec；ControlCenter 的讀取模型提供同樣精簡形狀，deps.version 為 2.2.20 |
| 共用解析與親和判斷 | 產品模組只有一個 storedHost 綁定，兩個載入中的 parsePayload 函式均引用它；完整載入來源包含共用首次影片親和判斷的一個定義與兩處呼叫。未呼叫解析器讀取或改寫管理器資料，也未以合成資料觸發正式 Store |
| Fetch／XHR | 實際 TransportAdapter.snapshot 回報 installed、fetchInstalled=true、xhrInstalled=true，請求與回應計數有值；結合實例及已比對來源確認自檢接線。這不是獨立完整 Network 流量稽核或所有第三方 hook 鏈來源認證 |

自然健康探索的動態部分沒有補算通過：先在尚待穩定進度時觀察提案入口 40 秒未命中；後續有 stableProgressMs 約 139 秒、paused=false、緩衝約 73 秒且產品顯示 no-stale-candidate 的新狀態，再觀察 5 秒仍未命中。斷點均已移除，沒有強制呼叫 propose／commit、重置冷卻、修改時鐘或放寬候選資格。兩階段方法引用已確認，但提案、認領、提交、取消的完整自然時序仍未驗證；既有 Node 契約與安裝動態證據保持分列。管理器名稱／版本依禁令未查詢，不宣稱完整管理器安裝身分通過。

介面收尾時，DOM 快照列出的產品入口最初仍被播放器設定面板的 bui-panel-move 遮住；一般 click／Return 沒有開啟控制中心。直接命中核對發現按鈕中心落在遮擋層，監聽器仍為原產品腳本且按鈕未被替換；展開「更多播放設定」後命中按鈕並成功開啟，ControlCenter.open=true，畫面顯示 v2.2.20。這是入口定位前提的修正，不判為產品介面失效，也不以程式直接呼叫 show 冒充可信操作。

初始及收尾均以真正執行環境讀回 muted=true、volume=0、rate=1；沒有解除靜音。四個臨時函式斷點均明確移除，Debugger.disable 與 Runtime.releaseObjectGroup 成功；控制中心關閉，IAB 分頁清單為空。沒有網路攔截、自有計時器、產品設定寫入或持續包裝。一次自然完成觀察曾短暫 debugger 暫停，只用來查參數形狀，不把該區段當計時、吞吐或播放效益證據。

脫敏證據保存在 .work/v2220-cdp-wiring/evidence.json，含比對雜湊、實例數、鍵名、引用結果、限制與清理；部分短暫作用域回傳值按工具原結果轉錄，已在檔內標明。verified-overview.jpg 保存成功開啟後的實際畫面。原本體未另行輸出，沒有保存簽名媒體 URL、Cookie、權杖或播放器物件；本輪只有查證及文件更新，未修改產品或重寫 Release。

### 驗收門檻檢討（2026-11-13）

使用者指出讀取 Tampermonkey 不應成為本體／接線查證的必要條件，並要求全面檢討門檻，隨後清除原自主目標。本次檢討涵蓋 AGENTS、IAB_TESTING、DEVELOPMENT、INDEX、TODO 與本報告的現行門檻，對照 SECURITY 的操作／資料邊界、ARCHITECTURE 的契約分層及原清理計畫；沒有執行新瀏覽器案例、讀取管理器或修改產品與測試。

| 發現 | 更正與保留界線 |
| --- | --- |
| 把管理器識別、管理器保存副本與頁面載入本體混成一項硬門檻 | 分開判定；載入完整來源與正式檔相符、實例及引用有直接證據即可支持各自結論，無須先讀管理器資料；不宣稱管理器名稱／版本已確認 |
| 每次重連或新對話無條件重做全部校準／身分 | 先確認文件、版本及實例連續性，只重取失效或無法確認的相關證據；持續時序缺口仍不能拼接 |
| 一般 UI 操作一律先要求完整本體、私有快照及故障平台 | 按斷言選取證據；一般操作、本體、私有接線與完整動態協定分列，禁止互相冒充，也避免無關前置阻擋 |
| 將所有清理契約寫成安裝壓力測試的「原要求」 | 原實作計畫要求修改前保護契約及完整自動驗證，並明示不啟動瀏覽器新輪次；後來另獲身分／接線查證要求。N 的容量／淘汰／重入測試不能自動升格成必須在 I 重做；先前表格列出的 I 缺口及未完成動態要求仍保留，不能改算通過 |
| 把完整自然健康輪次未發生，解讀成兩階段接線也未證明 | 引用及方法位置證明接線；提案／認領／提交／取消順序仍需動態事件。這次沒有補足後者，也沒有用方法存在替代它 |
| 把所有樣片、倍率、前背景、完整 Network 與舊期限套入每次查證 | 依當次樣片／倍率／時序斷言套用；真正背景與完整流量仍保留嚴格證據要求，但不阻擋無關結論 |
| 已回報更新完成仍以更新或重裝為前置 | 直接核對目前載入；只有當次需要更新才走既有更新路徑，管理器禁令仍優先 |
| 每項查證都要求完整證據檔案組、所有私有欄位 | 簡單查證可合併報告；必要斷言、依據、未知值、有效性及清理不省略，不為填表增加操作 |
| 所有執行期整理都要求先有失敗測試 | 缺陷修復先重現失敗；保持行為的重構先在原實作固定通過契約。修改後相應套件及正式完整檢查不減少 |
| 工具 timeout 或缺少無彈窗保證被當成全流程能力門檻 | 只報當次實際工具結果；沿用既有授權，不保證工具未提供的權限逾時功能，不重複發起已受阻操作，也不因此否定其他可用方法 |

先前以管理器禁令阻塞整體身分／接線查證的推論不成立；本更正不把歷史 INVALID 改為 PASS，也不宣稱未觀察的協定、容量壓力或持久保存已通過。對已批准的具體案例，不因困難事後降級或刪行；修正的是錯誤適用範圍。現行方法由 [IAB 門檻表](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/.agents/skills/bilicdn-iab-validation/references/assertions-and-evidence.md#門檻的適用範圍) 與 [開發驗證範圍](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/.agents/skills/bilicdn-verify-change/SKILL.md#依變更選擇驗證範圍) 唯一維護。

保留的必要要求包括永久禁令、敏感資料保護、可信操作、故障前精確攔截及學習隔離、自有資源清理、證據與斷言相符、已批准完整測試、按風險安全審查及正式發布校驗。沒有降低產品數值門檻、測試退出碼或封存保護；舊 FAIL／INVALID、Release 與安全原件保持。

本次文件、公開封存與差異檢查通過，實際範圍與保護數據見 [工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-11-13-驗收門檻文件檢查)；這是文件修正驗證，不新增執行期或安裝測試結果。

### v2.2.20 安裝身分與變更接線重新判定（2026-11-13）

使用者要求依修正後門檻重新判定並列出真正必要的缺項，不重跑已通過測試。本次讀回既有 .work/v2220-cdp-wiring/evidence.json、設定操作與 CDP 窗口紀錄，對照現行門檻及正式來源。發行腳本仍為 538,970 bytes，SHA-256 為 f5ec98a6b3503d1ac9260127719f14ab18a64df3f4828367a3f0983206c75403，與已保存載入比對一致；v2.2.20 標籤至重判基準 b6e739b 的產品來源、測試、工具、版本設定及本版 Release 無差異。共用解析、兩階段呼叫及兩處親和助手呼叫另與同一發行檔對照，沒有執行產品程式。

結論為「安裝載入身分與本次變更接線已確認」。有效對象是 2026-11-13 02:12:13 至 02:25:31 前完成清理的指定 IAB 文件／實例；設定往返另沿用 02:00:53 至 02:04:22 前完成的窗口，不拼接為連續時序。這是重新評價既有證據，不宣稱目前另開頁面或後來的新實例已再次查證。

| 必要項目 | 已取得的證據 | 重新判定 |
| --- | --- | --- |
| 指定版本完整載入身分 | 載入來源包含完整正式 Release 文字且只出現一次；載入執行本體與正式本體 SHA-256 相同，UI 與實例版本為 2.2.20 | 已確認，不依賴管理器資料 |
| 唯一實例與主要組合 | 七個主要類別各一實例；Runtime、Measurement、TransportContext 的 Routes／Measurement／Session 實際引用一致 | 已確認，不只依 DOM 宿主數 |
| Fetch／XHR 安裝接線 | 同一 TransportAdapter 的安裝自檢回報兩者 installed；實際派送及觀察計數存在，並取得自然影片 206 的 Routes.observe 參數 | 已確認產品安裝自檢與觀察接線；不宣稱完整第三方 hook 鏈認證 |
| Session、請求、候選及快照清理 | 舊欄位／方法在實際物件與快照不存在；hostChanged、lastDecisionId／noteDecision、恢復期限及額度保留；391 筆排序列保有有限 candidateOrder | 已確認本次形狀與接線 |
| 決策索引與 pending 清理 | decisionPolicies 實讀 25 筆數字政策修訂；無舊 decisions／pendingMedia，獨立 circuits 仍存在；相符載入本體保有 256／64 界線 | 已確認載入實作與狀態形狀；不代算安裝容量壓力測試 |
| 必要 proposal／commit 介面 | Measurement.routes 指向同一 Routes；兩方法等於實際 prototype 方法且位置屬已比對腳本；舊 challenge 不存在 | 已確認兩階段方法接線；不代算完整自然協定 |
| 共用 Store 解析與首次影片親和 | 載入模組只有一個 storedHost，兩個解析函式引用它；相符載入實作及正式檔保有親和助手的一個定義、normal／Catalog 兩處呼叫 | 已確認共用邏輯載入與呼叫接線；未以合成資料操作正式儲存 |
| UI 投影與既有操作 | 同一 ControlCenter 讀模型提供精簡快照，可信入口成功；另有提前重試關閉、跨視圖確認、恢復原值的既有 PASS | 已確認上述呈現與同頁操作，不宣稱跨重載持久保存 |
| 查證資源收尾 | 四個斷點均移除，Debugger 停用、物件群組釋放、分頁清空；真媒體靜音讀回，先前設定已恢復 | 已完成，沒有剩餘查證資源待清理 |

僅本檔使用的 TypeScript 匯出收回及 Windows 啟動器 cwd 屬來源／工具變更，不是安裝版新增呼叫鏈；沿用原型別、架構、完整十八套件／2,200 案與 verify 證據，不要求在瀏覽器重做。原取消、getter／事件順序、固定／備援及同分規則的契約也不因重判轉成新的安裝測試。

**真正必要且尚未完成的項目：無。** 下列仍未驗證，但各自限制的是其他結論，不阻擋上述已確認範圍，也不是本次自動追加的待辦：

| 保留的未驗證項目 | 何種結論才需要它 |
| --- | --- |
| Tampermonkey 名稱／版本及保存副本 | 管理器識別、相容性或儲存內容證明；目前依禁令不讀取 |
| 自然健康提案、共同認領、提交、取消與冷卻完整時序 | 安裝版完整協定動態驗收；原自然窗口未命中的證據不足結果保留 |
| 安裝版容量／淘汰、同步重入、晚到／重複完成、解析例外與求值順序等受控邊界 | 指定安裝環境的壓力／故障行為結論；既有 N 層契約不冒充 I 層實測 |
| 設定跨重載保存、真正跨分頁協作、完整流量及第三方 hook 鏈 | 對應的持久、協作、網路或來源認證結論；同頁操作與自檢不外推 |
| 低緩衝、提前重試效益及其他舊研究 | 相應效益結論；保持原暫緩、FAIL／INVALID 與未驗證界線 |

本次未開啟瀏覽器、未重跑產品／安全測試、未重新安裝或取管理器資料；只更新本報告與工作狀態及追加文件維護／檢查紀錄。歷史案例原判不改，先前錯誤的整體阻塞結論由本節更正。文件更新的檢查另記於 [工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-11-13-安裝身分與接線重新判定文件檢查)。

## 管理器探索禁令撤銷註記（2026-11-13）

使用者在上述重新判定結案後，於 AGENTS 檢討工作中明確撤銷「禁止探索 Tampermonkey」。本報告較早各檢查點的「依禁令未讀取」描述當時限制，保留原文；現行操作依 [AGENTS 瀏覽器界線](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/AGENTS.md#瀏覽器工作界線) 與 [IAB Skill](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/.agents/skills/bilicdn-iab-validation/SKILL.md)。撤銷本身沒有補出管理器證據，本次未開啟瀏覽器或重新驗收，既有結果與未驗證項目保持。

## 歷史驗證導覽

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


<a name="v2221-完整正文保存2026-11-18"></a>

## v2.2.21 完整正文保存（2026-11-18）

# BiliCDN_TW v2.2.21 完整驗證報告

驗證日期為 2026-11-18（Asia/Taipei）。基準 main／abd0ace，產品修復提交為 51f00da。

## 驗收結論

本版修復設定讀取失敗導致的覆寫、健康探測候選授權失效、無本文的 playurl Fetch 回應及 SDK 播放同步重設。原重現與修後契約見自動驗證。正式交付與安裝分別判定。

## 自動驗證

完整 verify 通過 18 套件／2,227 案，失敗、跳過、取消及待辦皆為零。型別、架構、格式、文件、公開封存、確定性建置、語法與暫存封裝校驗均通過。

| 受影響契約 | 修正前 | 修正後 |
| --- | --- | --- |
| 設定鎖內讀取與通知 | 4 個缺陷重現，1 個無資料對照通過 | state 96 案通過 |
| 健康探測與保存 | 3 個鎖邊界缺陷重現，1 個保存對照通過 | measurement-state 138 案通過 |
| Fetch 無本文回應 | 204、205、304 共 3 案失敗 | playurl-summary 26 案通過 |
| SDK 播放返回時的生命週期 | Promise 成功與拒絕共 2 案失敗 | 恢復相關篩選 18 案通過 |

PCDN 案例核對備援清單非空、主機去重且皆在可信 Catalog。封裝案例核對建置清單記載的腳本 SHA-256 與同一次封裝的腳本一致。整輪結果與實際工具環境見[工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md)。

## 安全差異

Codex Security 已於 2026-11-18 22:06（Asia/Taipei）完成固定差異審查並核對封存結果，掃描 ID 為 `a0f16b24-1ad3-422b-b722-4cb588f6ab19`。差異為 `abd0ace7ed2b7f05534fa718c5403c12308a9101..51f00da63409fa0c93037f4a82ac5d77f8c056c8`，13 個變更檔案全部完成審查，候選、可報告漏洞與未解項目均為零。

審查涵蓋設定寫入與通知、健康探測和證據保存的路線授權、Fetch 無本文分支、SDK 播放重設後的狀態所有權與相應契約。審查以固定差異、相依原始碼與現有自動契約為證據。工作台初始啟動無法解析 Git 工作樹，改在官方本機工作台入口指定可信 Git 後完成，封存結果由 Codex Security 讀回。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.20 五份原件已與來源標籤及原始校驗核對。公開 TAR＋gzip 為 153,579 bytes，SHA-256 `9a514a7f6963cb4ad6e6c703a0d5ad3521eac2731972cb21cea8bc2571a4f310`。九包已用系統 tar 獨立解壓，再以 `archive:check --restore-root` 核對通過。當版報告保存在[完整歷史](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-完整正文保存2026-11-18)。

初次預檢的憑證失效已透過 GitHub CLI 裝置登入恢復。發行時遠端 main 與 `v2.2.21` 標籤均指向 `95853b07782af9db39bcc6bb015152c00fd5a217`。2026-11-18 22:11:38（Asia/Taipei）發布 [v2.2.21](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.21) 為正式最新版，唯一附件為 `BiliCDN_TW.user.js`。

公開 latest 與固定版本下載均為 HTTP 200。兩者的版本 v2.2.21、540,300 bytes 與 SHA-256 `2202170b1837534e2636f456e9b702e2466d4efad611c496a145f9fb327ebc7d` 均與本機封裝及 GitHub 附件摘要相符。追加此核對後，版本標籤及封裝快照維持原件。

## 來源隔離與實際安裝

2026-11-18 22:23:35 至 22:31:54（Asia/Taipei）在單一自有 Codex 內建瀏覽器分頁查證已手動更新的安裝。以 `v2.2.21` 標籤 `95853b0` 與正式附件為基準。**安裝 4 案通過。四項瀏覽器來源隔離未執行，整輪驗收未取得完整通過。**

| 安裝案例 | 判定與實際證據 |
| --- | --- |
| I-01 完整載入身分 | **PASS**。Debugger 取得的載入來源中，UTF-8 位元組區間 `[672, 540972)` 為唯一一份含 metadata 的正式腳本。540,300 bytes 的 SHA-256 為 `2202170b1837534e2636f456e9b702e2466d4efad611c496a145f9fb327ebc7d`。控制中心顯示 v2.2.21。 |
| I-02 實例與接線 | **PASS**。從入口監聽器查到九個相關類別各一個實例。控制命令與執行期共用 SettingsStore，核對鎖內讀取與寫入方法。量測、選路、探測器及 EvidenceStore 的候選提交與樣本保存方法指向同一載入來源。實際頁面 Fetch 與 XHR `open`／`send`／`abort` 均指向該來源，兩個 hook 共用 TransportContext；另外核對 playurl 轉換方法及無本文分支的位置。RecoveryController 與執行期共用 PlayerAdapter，實際播放與還原讀回方法也在同一來源。收尾時自檢回報 Fetch／XHR 皆已安裝，計數分別為 85／216 次進入、263 筆回應。 |
| I-03 正常播放 | **PASS**。`BV1tFZZBQE57` P1／Auto／1 倍。原生媒體靜音後量測 65.978 秒，進度前進 65.972 秒。124 筆取樣均維持同一媒體、靜音、播放中及無媒體錯誤；事件監聽覆蓋全窗，最大取樣間隔 5.153 秒，無等待、卡住或其他失效事件，Debugger 未暫停。可信點擊暫停在 1045.324 秒，尋位至 1090.713 秒，播放器自行續播，讀回進度持續前進至 1105.988 秒。 |
| I-04 設定往返 | **PASS**。播放器暫停且靜音時，以可信點擊開啟控制中心。「慢請求提前重試」由開啟切為關閉，核對同頁勾選、已提交值與提交時間，確認暫時抑制已解除。復原前以本次寫入值與時間確認仍由本輪持有，恢復為開啟並再次讀回。整體停用、Native、WebRTC 與 HTTPDNS 值在往返檢查一致。 |

I-02 的實例與方法證據涵蓋接線。當輪傳輸快照沒有 playurl 摘要，沒有取得自然健康完整協定或其他修復分支的實際觸發證據。管理器安裝版本、完整 Network 流量、跨重載保存、壓力與效益研究未納入本輪。

以標籤相符的模組和契約預製一份本機 HTML，包含 17 個合成子情境。清理安裝階段後，在同一個 IAB 分頁直接開啟檔案，URL 政策拒絕 `file:` 協定，測具未開始執行。

| 來源隔離案例 | 判定 |
| --- | --- |
| S-01 設定讀取失敗與通知 | **未執行**。本機檔案導覽遭拒。 |
| S-02 健康探測授權撤回 | **未執行**。本機檔案導覽遭拒。 |
| S-03 Fetch 無本文回應 | **未執行**。本機檔案導覽遭拒，未取得瀏覽器原生 Response 對照。 |
| S-04 SDK 播放同步重設 | **未執行**。本機檔案導覽遭拒。 |

收尾確認設定已復原、控制中心關閉、播放器靜音且暫停，觀察計時器及監聽移除，Debugger 解除、遠端物件群釋放，自有分頁已關閉且 IAB 分頁清單為空。脫敏摘要保存在本機工作資料。自動契約、固定差異安全審查與公開交付沿用本頁各節證據，歷史原判見[歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md)。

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


<a name="v2222-完整正文保存2026-11-19"></a>

## v2.2.22 完整正文保存（2026-11-19）

# BiliCDN_TW v2.2.22 完整驗證報告

驗證日期為 2026-11-18（Asia/Taipei）。基準 main／2ed2bae。四批提交依序為 e24684a、d82f2ff、cd5c1df、9eb0967。

## 驗收結論

本版修復較舊的設定還原結果覆蓋已生效偏好，以及導覽與生命週期啟動失敗留下本次包裝與回呼。同步修正控制中心操作與換版引用，並集中選路快照的選擇與計畫投影。完整驗證與公開核對按各節記錄。

## 自動驗證

| 契約 | 修改前證據 | 修改後定向驗證 |
| --- | --- | --- |
| 設定發布 | 同一 Store 更新與遠端通知各重現一案，舊還原結果覆回頁面 | state 98 案通過。確認回傳、持久值、快取、通知及 WebRTC 一致 |
| 導覽與啟動回退 | History 與監聽安裝各一案、生命週期一案、正式入口一案失敗 | adapter-boundaries 84 案與 orchestration 39 案通過。原生 API 及描述子回復，自有訂閱、計時器與晚到回呼收束 |
| 選路快照 | 原來源的無選擇、待確認與已確認快照通過 | application 765 案與 control-center 106 案通過。排名順序、上限、快照凍結與唯讀行為保持 |
| 文件 | 核對 README 的操作位置與歷史結論落點 | docs:check、archive:check 與 git diff --check 通過 |

完整 `npm run verify` 通過 18 套件／2,234 案，失敗、跳過、取消及待辦均為零。型別、架構、格式、文件、公開封存、確定性建置、語法與暫存封裝校驗通過。實際工具環境見[工具紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-11-18-v2222-整合與發行驗證)。

## 安全差異

2026-11-18 23:26（Asia/Taipei）完成 Codex Security 固定差異審查。掃描 ID 為 `03776ed4-770d-4da3-955a-f0d0ddde2f8d`，範圍為 `2ed2baecb1b2652b1194042e6169ffbadf114380..d82f2ff0c006b2be13f0c56d13606c37a39074e7`，9 檔全部覆蓋，候選、可報告問題及未解項目均為零。

審查以固定差異、相依來源及記憶體契約為依據，涵蓋設定發布順序、History 包裝所有權及啟動回退。初次工作台入口無法解析 Git 工作樹，指定可信 Git 後由官方工作台啟動，並由 Codex Security 讀回封存結果。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.21 五項發行原件與當版標籤、原始校驗及獨立 tar 解壓比對一致。公開 TAR＋gzip 為 152,670 bytes，SHA-256 `e8984cd3cb10bfdb79dbd665f01a269c641fe020c32be8d2708b77b38ca3360d`。十個公開包解壓至同一還原根後，`archive:check --restore-root` 通過。換版前的完整現行報告已追加至[歷史原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2221-完整正文保存2026-11-18)。

2026-11-18 23:35:34（Asia/Taipei）發布 [v2.2.22](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.22) 為正式最新版。發行時遠端 main 與 v2.2.22 標籤解參照均為 `8e2bd6070c13051477df2c3c235e82dae86adee0`。唯一附件為 `BiliCDN_TW.user.js`。

公開 latest 與固定版本下載均回傳 HTTP 200，版本均為 v2.2.22，大小均為 542,386 bytes。SHA-256 `9ecda13768287397a645f431a1534e95f35dd95b220c44d4d60e305ea78aa6c4` 與本機封裝、重建結果及 GitHub 附件摘要一致。Release 快照保留封裝當時的驗證狀態。

## 來源隔離與實際安裝

發行時採自動契約、安全差異及公開產物核對，正式入口記憶體模型已有啟動失敗回退證據。IAB 來源隔離未執行。v2.2.21 的安裝與來源隔離判定見[當版原文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2221-完整正文保存2026-11-18)。

<a name="v2222-r1-安裝驗收-2026-11-19"></a>

### v2.2.22 R1 安裝與正常回歸

2026-11-19 00:03:48 至 00:15:25（Asia/Taipei），使用單一背景 Codex IAB 分頁及既有 Tampermonkey 安裝。基準為 `v2.2.22`／`8e2bd60`，沿用 `BV1tFZZBQE57` P1／Auto／1 倍速。**六項安裝案例及清理通過。**

| 案例 | 判定與實際證據 |
| --- | --- |
| I-01 載入身分 | **PASS**。Debugger 取得當前文件的完整執行來源，辨識 Tampermonkey 外層後，本體為 UTF-8 位元組區間 `[671, 543057)`。全本體 542,386 bytes 與 SHA-256 `9ecda13768287397a645f431a1534e95f35dd95b220c44d4d60e305ea78aa6c4` 均與固定附件相符。控制中心顯示 `v2.2.22`。 |
| I-02 執行期接線 | **PASS**。實際 Fetch 和 XHR `open`／`send` 指向同一執行來源，並共用 `TransportContext`。沿網站外層 History 包裝取得 `pushState`／`replaceState` 內層，兩者與已登記的 `popstate` 共用同一產品回呼，接至實際 `LifecycleController`。傳輸、生命週期與總覽共用 `SettingsStore`、`SessionStore` 與 `RouteCoordinator`。設定命令與播放器面板引用同一 Store，總覽讀取同一協調器的 `snapshot()`。收尾快照回報兩個傳輸 hook 皆已安裝，有 85 次 Fetch、188 次 XHR 進入及 240 筆觀察到的回應。 |
| I-03 等價同頁導覽 | **PASS**。靜音且暫停時，透過實際 `replaceState` 於 P1 加入唯一的 `p=1`。正式導覽回呼執行且判定正規化鍵相同，文件時間基準及 History state 保持一致，Session 世代／內容週期前後皆為 `1／0`。核對所有權後移除 `p=1`，原網址已復原。 |
| I-04 正常播放 | **PASS**。真實播放器在 60.002 秒窗口內前進 60.004 秒。121 筆取樣均為同一媒體、原生靜音、1 倍速及播放中，最大取樣間隔 0.509 秒。事件觀察未出現錯誤、非預期暫停、尋位或媒體更換，窗口內 Debugger 已停用。可信暫停讀回 1195.345 秒，可信尋位後為 1223.270 秒，播放器自行續播至 1223.993 秒，隨即再次暫停。 |
| I-05 設定往返 | **PASS**。播放器靜音且暫停時，以兩次可信 `change` 將「慢請求提前重試」由開啟切至關閉，再恢復開啟。兩次提交的修訂均前進，暫時抑制計數均回到零，核取方塊與 Store 已提交值一致。復原前核對欄位及修訂仍屬本輪。整體停用、Native、WebRTC 與 HTTPDNS 的值維持原樣。此證據適用同頁操作。 |
| I-06 控制中心 | **PASS**。可信操作完成「總覽 → 播放設定 → 總覽」，兩頁共用頁首顯示「停用腳本」，符合啟用狀態。讀取總覽實際繪製時保留的快照，選定路線、格式和安全吞吐提示均與畫面相符。路線來自目前親和，歸因已確認，表示選擇為已確認且有兩筆樣本。待確認狀態未自然出現。 |

收尾確認設定和網址已復原，媒體保持靜音且暫停。播放取樣、靜音及設定觀察已解除，斷點為零，Debugger 與物件群組已釋放，自有分頁關閉後確認已移除。設定競態與啟動失敗回退的分支證據沿用本版自動契約。安裝紀錄的傳輸計數來自產品快照，完整 Network、管理器版本、跨重載保存及效益研究未納入本輪。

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


<a name="v2223-完整正文保存2026-11-20"></a>

## v2.2.23 完整正文保存（2026-11-20）

# BiliCDN_TW v2.2.23 完整驗證報告

驗證日期為 2026-11-19（Asia/Taipei）。產品基準為 `0b8e25d`，上游基準為 v1.4.1 至 v1.4.2 的固定差異。

## 驗收結論

本版修復牆鐘回退下的設定生效順序、部分啟動清理、網站播放資料還原與選路快照換期，並吸收 v1.4.2 的語系頁、主片導航配對、輔助請求隔離及尋位期間的起播保護。發布狀態依下列驗收分段。

## 自動驗證

修復前六個缺陷案例各自在預期斷言失敗，兩個對照通過，八案保留具名身分移入正式套件。上游變更以合成 Fetch／XHR、URL、播放器狀態及時鐘驗證。原來源重現語系中繼資料、導航等價、API 先到、預載隔離及尋位資格缺口。 [上游與驗收去向](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/UPSTREAM_MANIFEST.md#v142-與-v2223)

在 Windows 使用工作區提供的 Node 24.22.3 及 npm 11.20.0 執行 `npm run verify`，18 個正式套件共 2,279 案全數通過，失敗、跳過、取消及待辦均為零。131 條業務規則的具名案例均通過。檢查另包含型別、架構、格式、文件、公開封存、決定性建置及暫存封裝。

## 安全差異

Codex Security 已完成 `0b8e25d..497f328` 的固定差異審查（`f84c960e-a399-4f1b-a15b-c6cac50a5131`），涵蓋 36 個變更檔案，無可報告的安全發現。首輪檢視後，換片配對改採同一單調時鐘，要求直接播放頁的路徑身分相符，保留同片刷新之前的原期限，並讓嚴格模式的輔助 XHR 擁有獨立 JSON 輸出。相關回歸案例在最終差異通過。審查採靜態程式與離線契約證據。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.22 五項原件與標籤和原校驗一致，獨立解壓後逐項驗證。封存包 SHA-256 為 `39636c5e3da0ce0bbfe817cb583d0196754875e99cbc0ca3dd4b151f47364faa`。前版的發布與安裝原判已保存在[完整歷史報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-完整正文保存2026-11-19)。

2026-11-19 02:48（Asia/Taipei）核對 GitHub 正式 Release 與公開 API，latest 指向 `v2.2.23`，唯一附件為 `BiliCDN_TW.user.js`。公開標籤解析至 `1ff266b9d75608ddc2c848d704af84824b72af29`。latest 與固定版本下載均回傳 HTTP 200，版本皆為 v2.2.23，與該提交的封裝逐位元組相同，皆為 554,918 bytes，SHA-256 為 `fd5d30dfe1a7a1249d2211b3879392221baa852071d65a4ed0cfad8902c8e924`。 [GitHub Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.23) · [latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) · [固定版本下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.23/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

發行時採 Node 自動契約與公開產物核對。發布後的已安裝驗收見下方 R1。IAB 來源隔離未執行，原作者的實機證據只適用 v1.4.2。

<a name="v2223-r1-安裝驗收-2026-11-19"></a>

### v2.2.23 R1 安裝驗收

2026-11-19 約 21:34 至 21:46:37（Asia/Taipei）。第一次能力確認後的單調計時錨點為 21:34:07.115，至關閉分頁經過 749.759 秒。使用單一自有 IAB 分頁，IAB 視窗維持隱藏，頁面讀得 `document.hidden=false`。依原定順序完成前置後即進入下一項，分段時間作截止。固定起點為標籤 `v2.2.23`／`1ff266b`。兩片均為 P1／Auto／1 倍速。**七項核心案例及清理通過。**

| 案例 | 判定與實際證據 |
| --- | --- |
| I-01 載入身分 | **PASS**。主樣片保持 `/zh-Hant/`。Debugger 取得完整 555,811 bytes 執行來源，辨識外層後，本體為 UTF-8 位元組區間 `[672, 555590)`。其 554,918 bytes 逐位元組等於固定提交中的官方附件，SHA-256 為 `fd5d30dfe1a7a1249d2211b3879392221baa852071d65a4ed0cfad8902c8e924`。控制中心顯示 v2.2.23。 |
| I-02 執行期接線 | **PASS**。實際 Fetch、XHR `open`／`send` 均指向相符的載入來源，共用一個 `TransportContext`。沿外層包裝查到已登記的 `popstate` 與 History `pushState`／`replaceState` 內層共用產品回呼。實際 Lifecycle 與傳輸共用 Playurl、Session、設定與選路，換片配對方法屬同一來源。控制中心命令及面板共用同一 Store，讀模型使用同一 Session、設定、傳輸及選路快照。產品確認兩個傳輸掛鉤已安裝，取證時有 77 次 Fetch、168 次 XHR 進入及 211 筆觀察回應。 |
| I-03 語系頁與等價導覽 | **PASS**。在初次的繁中語系文件暫停且靜音後，透過實際 `replaceState` 加入唯一 `p=1`，沿用原 History state。正式回呼比較正規化鍵相同，文件時間基準一致，世代／內容週期為 `1／0`。確認網址仍屬本輪後復原，讀回仍為 `1／0`。 |
| I-04 正常播放與尋位 | **PASS**。真實播放器在 60.007 秒內前進 59.468 秒。121 筆樣本均為同一媒體、靜音、1 倍速及播放中，最大取樣間隔 0.507 秒。事件觀察無媒體錯誤、非預期暫停、尋位或更換媒體，窗口內 Debugger 停用。收窗後以可信控制暫停在 1406.881 秒，輸入 1437 秒並收到原生 `seeking`／`seeked`，續播至 1442.611 秒。 |
| I-05 設定往返 | **PASS**。在暫停且靜音時，以可信操作將「慢請求提前重試」由開啟切至關閉，再恢復開啟。Store 已確認修訂依序為 0、2、4，暫時抑制均回到零。控制項讀回與每次提交一致。復原前核對仍為本輪寫入的欄位與修訂，其他偏好與原快照一致。 |
| I-06 控制中心 | **PASS**。可信操作完成「總覽 → 播放設定 → 總覽」，共用頁首均顯示「停用腳本」，對應啟用狀態。總覽實際渲染與同次快照一致，涵蓋選定路線、影片供片、`2160p / av1`、歸因已確認與目前內容傳輸的保守吞吐提示。 |
| I-07 真實換片 | **PASS**。以網站連結從 `BV1tFZZBQE57` 換至 `BV1BDVzzZEg4`，同一文件與產品實例，仍在 `/zh-Hant/`。更換媒體後確認靜音。新片無媒體錯誤，進度由 615.256 前進至 644.159 秒。世代／內容週期由 `1／0` 變為 `2／0`，現行影片請求與 206 回應屬於 `2／0`。總覽選定路線與影片供片均為新片資料，吞吐提示為目前內容傳輸。 |

| 條件式案例 | 判定與證據 |
| --- | --- |
| O-01 主 API 與網址配對 | **INVALID**。同文件換片與終局世代已知，Network 事件游標回報截斷，無法對齊主 API 派送、接納與網址變更順序。 |
| O-02 預載與預覽隔離 | **證據不足**。可用事件中未取得帶明確輔助標記、且能核對主片前後狀態的完整自然請求。 |
| O-03 尋位與起播測速 | **證據不足**。正式尋位前已讀得起播狀態 `complete`，本輪未觀察到額度尚未認領時的尋位情境。 |

已復核設定與臨時網址復原。關頁前播放器保持靜音且暫停，自有取樣、監聽及斷點已解除，Network、Debugger 與物件群組已釋放，確認自有分頁已移除。三項條件式觀察各保留原判。四組故障修復、Catalog-only 拒絕及跨分頁冷卻沿用正式自動契約。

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


<a name="v2224-完整正文保存2026-11-22"></a>

## v2.2.24 完整正文保存（2026-11-22）

# BiliCDN_TW v2.2.24 完整驗證報告

驗證日期為 2026-11-20（Asia/Taipei）。修復前使用 v2.2.23 標籤（`1ff266b`）的產品來源。

## 驗收結論

起播探測收到內建 CDN 對當前資源的直接 HTTP 404 或 410 後，後續備援會避開該主機與資源的配對。四個離線重現案例的下一筆播放請求從四次選回缺檔主機降至零次，四案皆找到其他合法來源。同一主機仍可供應另一份資源。

## 自動驗證

正式案例以記憶體 HTTP 回應驅動 Range 探測、起播控制器與選路器。A 有近期高速紀錄，這次回傳表列狀態。B 回應足速，起播選中 B。B 的普通傳輸隨後發生網路錯誤，案例核對同一內容週期下一筆請求選定的主機與派送網址。[回歸案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/measurement/startup-catalog-status.ts)

| 起播時 A 的回應 | v2.2.23 後續備援 | v2.2.24 後續備援 |
| --- | --- | --- |
| 404、410，各測預設與僅使用內建 CDN 模式 | 4/4 選回 A | 0/4 選回 A |
| 403，兩種模式 | 0/2 選回 A | 0/2 選回 A |
| 416、429，各測兩種模式 | 4/4 選回 A | 4/4 選回 A |

十案每次只探測三個不同主機，重入起播不新增探測。A 的全域速度證據與限制維持原值，另一份資源的請求仍能派往 A。其他案例核對精確 Native 來源、內容或來源授權更換後的晚到結果、轉址、回應主機不符，以及既有三秒截止與取消行為。

另兩案直接核對健康探測候選。缺檔前 A 可供兩份資源挑戰。起播探測回報 404 或 410 後，舊版仍對缺檔資源提議 A，修正版只在另一份資源保留 A。兩案均在原判定失敗、修後通過。

Windows 的完整 `npm run verify` 通過。18 個套件共 2,296 案全部通過，失敗、取消、跳過及待辦均為零。131 條業務規則全部連到通過的具名案例。驗證涵蓋型別、架構、文件、公開封存、可重現建置及暫存封裝。首輪受限程序無法建立測試連結及 Git Bash 所需的系統物件，解除該環境限制後重跑完整驗證，未調整測試斷言。

| 工具 | 版本 | 本輪執行路徑 |
| --- | --- | --- |
| Node | 24.22.3 | `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe` |
| npm | 11.20.0 | `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js` |

## 安全差異

產品差異只將 404 與 410 納入起播探測既有的資源級排除判定，沿用原有的回應歸屬與來源授權檢查。本版未另執行安全掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.23 的五項發行原件已對照標籤及原校驗，獨立解壓後均逐位元組相符。公開封存包 SHA-256 為 `2f56cbde0b40fa43bb9e5e365ea996b87c701e8384fd95ce9499641eaa45a000`。[v2.2.23 完整報告及安裝驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-完整正文保存2026-11-20)

2026-11-20 22:50（Asia/Taipei）核對 GitHub 正式 Release。latest 指向 v2.2.24，唯一附件為 `BiliCDN_TW.user.js`。發行時遠端 main 與版本標籤均解析到 `62c251990324d40cdaa99c6b7615fbd5a1e625c8`。未帶憑證下載 latest 與固定版本，兩者均回傳 HTTP 200，標頭版本為 2.2.24，內容與正式封裝逐位元組相同，皆為 554,942 bytes，SHA-256 為 `4d27ce1d5729f130942799639dfd7e2680f64eab621a04b6703cdecaf77da0c1`。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.24) · [latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) · [固定版下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.24/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

正式發布時未執行瀏覽器來源隔離或安裝版播放驗收。使用者更新後的環境另於下列 R1 驗收。

<a name="v2224-r1-安裝驗收與供片調查"></a>

### v2.2.24 R1 安裝驗收與供片調查

2026-11-20（Asia/Taipei），在單一隱藏 IAB 分頁及現有 Tampermonkey 執行。最初同源校準的工具連線中斷，重新接回同一 `robots.txt` 分頁後確認 CDP 可用。兩個影片的新文件分別於 23:11:48.927 與 23:16:27.650 建立。CDP 在導覽前開啟 Network 與 Debugger。工具拒絕 `Page.addScriptToEvaluateOnNewDocument`，因此改在每次導覽後立即確認主媒體靜音，當時均為 `readyState=0`。第二個文件可沿已定位的正式程式行取得不中斷執行的起播事件。

| 案例 | 結果與證據 |
| --- | --- |
| I-01 載入本體與接線 | **PASS**。兩個文件均從實際 Fetch、XHR `open`／`send` 的函式位置找到當前執行的完整來源。取出 Tampermonkey 外層中的本體，兩份均為 554,942 bytes，SHA-256 與上方正式附件一致。Fetch 與 XHR 閉包共用同一傳輸實例、起播控制器和選路器。 |
| I-02 正常播放 | **PASS**。四個窗口皆以原生 `playbackRate` 設定並讀回倍率，維持網站原有 Auto，取樣總數 964，最大間隔 515.8 ms。各窗均持續靜音且畫面有進度，未觀察到連續兩秒無合格進度、媒體錯誤、非預期暫停或窗內尋位。 |
| I-03 已安裝實例受控缺檔排除 | **PASS**。第二片取樣結束後暫停播放器並確認靜音。在仍暫停的 JavaScript 執行緒中，由實際傳輸閉包取得選路器。兩份當期 `player-mpd` 影片資源 X（2160p AV1／60 fps）、Y（1080p AV1／60 fps）均有 `upos-sz-mirrorali.bilivideo.com` 與 `upos-sz-mirrorbos.bilivideo.com` 兩個合法內建候選。分別向 X 的候選輸入 404 與 410 後，X 的兩對皆由可選變為排除，Y 的兩對仍可選。只操作記憶體排除表與合法候選查詢，保持執行緒暫停直到關頁。 |
| O-01 自然缺檔備援 | **證據不足**。基準片起播快照有三個候選及一筆截止前採納的內建 206。第二片有三筆實際探測開始，其中兩筆是內建候選，截止前採納一筆原始來源 206。兩片共兩筆正式採納結果，其中內建 404／410 為 0，同資源雙故障後備援的有效機會為 0。 |
| O-02 起播遇上自然尋位 | **證據不足**。第二片有一筆可配對的首次認領。主影片原生 `seeking` 與最近一次監測狀態在 `832.8 ms` 均為 false。XHR `834.8 ms` 進入等待，`836.6 ms` 認領並啟動三次探測，`989.4 ms` 接納原始來源的 206，`990.3 ms` 解除同一筆 XHR 的等待，合計 `155.5 ms`。在 `1150.1 ms` 首次觀察到真正尋位與最近監測的 false 同時出現，此時額度已結束。首次認領遇到尋位的有效機會為 0。以上以同文件單調時間量測到等待解除，原生送出後及伺服器等待另計。 |

**播放窗口。** 各窗有 241 筆原生樣本。可播緩衝以當前連續緩衝的媒體秒數除以實際倍速計算。秒數四捨五入到小數點後兩位。

| P1 樣片 | 倍率 | 窗長／進度（秒） | 實際畫面 | 最低可播緩衝（秒） | 停滯 |
| --- | --- | --- | --- | --- | --- |
| `BV1tFZZBQE57` | 1× | 120.00／120.00 | 2160p | 11.39 | 0 |
| `BV1tFZZBQE57` | 2× | 120.00／239.91 | 2160p | 3.39 | 0 |
| `BV1BDVzzZEg4` | 2× | 120.00／239.91 | 1080p → 2160p | 13.48 | 0 |
| `BV1BDVzzZEg4` | 1× | 120.01／120.12 | 2160p | 68.07 | 0 |

第二片轉為 2160p 後，已歸因的當前影片表示為 AV1／60 fps。基準片窗口沒有同等編碼讀值。網站兩片均顯示 Auto，實際尺寸取自原生播放器。

**現場供片。** 第二片的站方主文件內嵌 `__playinfo__` 宣告 DASH（18 個影片表示、3 個音訊表示）。兩類媒體均列出 `upos-hz-mirrorakam.akamaized.net` 與 `upos-sz-mirrorcosov.bilivideo.com`。這輪未取得兩片可配對的原始 `playurl` HTTP 正文，基準片的站方來源清單保留未知。

| 樣片／證據 | 媒體 | 完成回應主機 | 成功 206 | 首位元組（ms） | 位元組 |
| --- | --- | --- | --- | --- | --- |
| 基準片／Network 可配對子集 | 影片 | `upos-sz-mirroralib.bilivideo.com` | 57 | 78–710 | 432,105,966 |
| 基準片／Network 可配對子集 | 影片 | `upos-sz-mirroraliov.bilivideo.com` | 3 | 19–140 | 21,279,318 |
| 基準片／Network 可配對子集 | 音訊 | `upos-sz-mirroraliov.bilivideo.com` | 54 | 8–18 | 2,926,450 |
| 第二片／選路器歸因至窗口結束 | 影片 | `upos-sz-mirroralib.bilivideo.com` | 91 | 7–912 | 564,944,851 |
| 第二片／選路器歸因至窗口結束 | 音訊 | `upos-sz-mirroraliov.bilivideo.com` | 91 | 8–59 | 2,433,465 |

基準片 Network 游標曾截斷。表中只計開始、回應與完成可配對且沒有快取標記的普通請求，位元組為 Network 的編碼傳輸量。另見三筆健康探測回 206 後取消。`upos-hz-mirrorakam.akamaized.net` 有影片 206、取消或未取得完成證據，其中一筆在約 2,291 ms 收到回應後取消。本輪未將該筆歸為卡頓原因。

第二片表內數值是選路器觀察到的完成與媒體位元組。目標和回應主機一致，影片 4 筆使用內建改寫、87 筆使用 Native 簽名來源，音訊 91 筆使用內建改寫。另有一筆影片、一筆音訊取消。一倍速後段另由 Network 配對確認同兩台主機有 18 筆影片、17 筆音訊 206 完成，均無快取標記。早期 Network 事件鏈有缺口，第二片全窗的快取分母未知。

**清理與下一案。** 恢復兩片進入時的 1×，播放器保持靜音並暫停。解除自有採樣、監聽、13 個程式觀測點及 Network 收集，確認測試分頁已關閉。起播與尋位交錯仍是最窄的產品候選。第二片確實出現原生尋位和較舊監測狀態不同步，但發生在測速結束後。下一案可先鎖定「首次請求撞上尋位、監測尚未更新」的受控回歸。這輪的正常起播等待與兩片供片結果只代表當次連線，缺檔發生率與節省秒數仍未知。[起播判定來源](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/measurement/measurement-controller.ts#L166)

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


<a name="v2225-完整正文保存2026-11-22"></a>

## v2.2.25 完整正文保存（2026-11-22）

# BiliCDN_TW v2.2.25 完整驗證報告

驗證日期為 2026-11-22（Asia/Taipei）。修復前以 v2.2.24 標籤的產品來源及正式 Fetch／XHR 掛鉤重現。

## 驗收結論

實際尋位或仍有效的進度條拖曳期間，第一筆媒體請求直接走正常選路。尚未使用的起播測速額度留給尋位結束後的下一筆合格請求。

## 自動驗證

受控時鐘在兩次監測之間切換尋位。當探測不回應時，v2.2.24 的 Fetch 與非同步 XHR 均啟動三次探測，至第 2,999 ms 仍未送出，於第 3,000 ms 派送。兩個具名回歸在修復前均在「立即原生派送一次」的斷言失敗。

| 情境 | v2.2.24 | v2.2.25 |
| --- | --- | --- |
| 尋位中第一筆 Fetch | 原生派送在模擬時鐘 3,000 ms | 同一模擬時間派送一次，零探測、游標為 0 |
| 尋位中第一筆非同步 XHR | 原生派送在模擬時鐘 3,000 ms | 同一模擬時間派送一次，零探測、游標為 0 |

兩案在尋位結束、監測仍保留舊狀態時立即允許下一筆合格請求認領一次。每案三次探測，游標進至 1，第三筆請求直接派送。XHR 所設 13 秒 timeout 維持原值。另核對無影片、原生讀值失敗、可信拖曳、媒體更換、候選選取期間開始尋位或換片、同內容重入以及既有等待者個別取消。案例已登記至[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)，正式傳輸斷言見[Fetch／XHR 回歸案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/transport/xhr.ts)。

Windows `npm run verify` 通過，18 個正式套件共 2,314 案，失敗、取消、跳過與待辦均為零，131 條業務規則皆有通過的具名案例。驗證另含型別、架構、格式、文件、公開封存、建置及暫存封裝。初次完整驗證發現過早檢查個別取消會改變共用探測的既有合約。修正後保留原測試斷言，31 個取消對照通過。執行環境為工作區提供的 Node 24.22.3，並用同一 Node 執行系統 npm CLI 11.20.0。

| 工具 | 執行位置 |
| --- | --- |
| Node | `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe` |
| npm CLI | `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js` |

## 安全差異

即時尋位與拖曳資料只提供測速資格訊號。一般選路、精確來源授權與主機限制仍在原路徑執行。控制器在認領前重新檢查內容與租期，個別取消維持原始原因與共用工作所有權。未另執行安全掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.24 的五個發行原件與標籤、校驗清單及獨立解壓副本相符，已轉入公開封存。封存 SHA-256 為 `1206a31ed426e48a39c7c8047f47acd4202760ab2804d7a0650f370dcacc7c4f`。[v2.2.24 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-完整正文保存2026-11-22)

2026-11-22 08:16（Asia/Taipei）核對 GitHub 正式 Release。發布時遠端 `main` 與 `v2.2.25` 標籤均指向 `d25732e9c206c67b2716d6356487a70c47afd595`。公開 latest 為 v2.2.25，唯一附件為 `BiliCDN_TW.user.js`。未帶憑證取得 latest 與固定版本均回傳 HTTP 200，標頭版本為 2.2.25，兩份與正式封裝逐位元組相同，皆為 556,978 bytes，SHA-256 為 `7f59515504b9bd28e3a0901b2be8bbfeba10065351a73fde9a0f155624e6e689`，與附件登記一致。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.25) · [latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) · [固定版下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.25/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

發布時已完成 Node 驗收。使用者更新後的 IAB 驗收與供片調查見下方。來源隔離未執行。

<a name="v2225-r1-安裝驗收與供片調查"></a>

### v2.2.25 R1 安裝驗收與供片調查

2026-11-22 15:25:48.922 至 15:33:09.333（Asia/Taipei）。單一隱藏 IAB 分頁沿用現有 Tampermonkey。兩片各自以新文件載入，保留網站續播位置。在兩個主影片均為 `readyState=0` 時設定靜音並讀回，換媒體由同一觀測器確認。起播時序用同文件的單調時鐘，觀測點保持不中斷執行。

| 案例 | 結果與證據 |
| --- | --- |
| I-01 正式本體與接線 | **PASS**。兩個文件的 Fetch、XHR `open`／`send` 指向同一份執行來源。從 Tampermonkey 包裝取出的完整本體均為 556,978 bytes，SHA-256 與正式附件相符。兩個掛鉤共用同一傳輸實例、起播控制器及選路器，起播控制器已接上即時尋位讀值。 |
| I-02 已安裝即時尋位判定 | **PASS**。兩窗結束後在第二片保持靜音，暫停並用原生 setter 在已緩衝區間內尋位 0.75 秒。同一媒體及文件下，原生 `seeking` 和已安裝實例注入的讀值皆依序為 false → true → false。true 與 false 分別在原生 `seeking`／`seeked` 事件回呼內同步讀到。已完成的起播狀態物件一致。 |
| I-03 正常播放 | **PASS**。兩支 P1 樣片使用網站 Auto 與原生倍率。共四個至少 60 秒的連續窗口，485 筆樣本，最大取樣間隔 508.4 ms。四窗皆持續靜音、有畫格和時間進度，沒有連續兩秒無合格進度或媒體錯誤。下表從正常播放已建立時起算。 |
| O-01 尋位搶在首筆測速前 | **證據不足**。兩個新文件各有一次可配對的首次額度認領，各發三筆探測。三次資格讀取均在各片真正尋位前回 false。基準片在 3,939.2 ms 解除共用等待、4,072.8 ms 才尋位；第二片在 1,263.2 ms 解除等待、1,395.7 ms 才尋位。符合「額度尚可用且正在尋位」的自然機會為 0/2，首筆直接派送與保留額度沿用正式 Node 回歸。 |

| P1 樣片 | 倍率 | 窗長／進度（秒） | 原生畫面 | 最低可播緩衝（秒） |
| --- | --- | --- | --- | --- |
| `BV1tFZZBQE57` | 1× | 60.000／59.998 | 2160p | 16.925 |
| `BV1tFZZBQE57` | 2× | 60.004／119.932 | 2160p | 34.321 |
| `BV1BDVzzZEg4` | 2× | 60.007／119.907 | 1080p | 0 |
| `BV1BDVzzZEg4` | 1× | 60.494／60.594 | 1080p | 8.312 |

可播緩衝使用當前連續緩衝範圍除以原生倍率。第二片 2× 曾讀到零，進度取樣與媒體事件仍顯示持續播放。兩片後段歸因已確認的影片表示皆為 AV1，約 60 fps。第二片這次 Auto 實際停在 1080p，v2.2.24 的同片不同窗口曾升至 2160p。兩輪播放區段與供片路線有差異，未量測新版對 Auto 畫質的影響。

**站方來源與實際供片。** 主文件原始內嵌 `__playinfo__` 為 DASH。兩片分別列 21、18 個影片表示及各 3 個音訊表示，所列影音主機為 `upos-hz-mirrorakam.akamaized.net` 和 `upos-sz-mirrorcosov.bilivideo.com`。未取得可歸屬的原始 `playurl` HTTP 正文。下表僅計從當次導覽至正常播放窗口結束、選路器已歸因的普通 206 終態，時間使用 XHR 開始到收到標頭，位元組為產品觀察值。

| 樣片 | 媒體及路線 | 實際回應主機 | 完成 206 | 標頭時間（ms） | 位元組 |
| --- | --- | --- | --- | --- | --- |
| 基準片 | 影片，原始 | `upos-hz-mirrorakam.akamaized.net` | 2 | 4–110 | 11,222 |
| 基準片 | 影片，內建 | `upos-sz-mirrorbos.bilivideo.com` | 23 | 377–979 | 221,629,882 |
| 基準片 | 影片，Native 簽名 | `upos-sz-mirroraliov.bilivideo.com` | 29 | 9–25 | 197,803,613 |
| 基準片 | 音訊，原始 | `upos-hz-mirrorakam.akamaized.net` | 55 | 3–756 | 2,942,892 |
| 第二片 | 影片，內建 | `upos-sz-mirroraliov.bilivideo.com` | 52 | 4–539 | 126,256,203 |
| 第二片 | 音訊，Native 簽名 | `upos-hz-mirrorakam.akamaized.net` | 53 | 7–284 | 1,396,636 |

基準片另有影片兩次取消、兩次逾時及音訊一次取消。第二片有影片、音訊各一次取消。Network 只有基準片的可配對子集，本輪未取得屬第二個文件的 Network 時間線。第二片的原生 Resource Timing 另確認 24 筆 `mirroraliov` 影片 206 有非零傳輸量。音訊未公開對應 Resource Timing，兩個文件均沒有全窗快取分母。

#### 基準片的續播尋位延遲

從文件導覽起算的同一單調時間軸如下。主影片在 4.073 秒開始續播尋位，40.492 秒收到原生 `seeked`，40.509 秒進入 `playing`，尋位歷時 **36.419 秒**。起播測速在 3.939 秒已解除等待，三筆 206 都被接納，原始主機的短探測約 6.67 Mbps。

| 時點（秒） | 觀察 |
| --- | --- |
| 6.173 | 一筆已歸因的影片 XHR 派往 `upos-hz-mirrorakam.akamaized.net`。 |
| 19.179 | 原生傳輸逾時，這筆嘗試歷時 13.006 秒。 |
| 19.182 | 下一筆影片 XHR 約在 3.1 ms 後派回同一台原始主機。 |
| 35.188 | 第二筆原生傳輸逾時，這筆嘗試歷時 16.006 秒。 |
| 35.192–37.310 | 下一筆改派 `upos-sz-mirrorbos.bilivideo.com`，以 206 完成，約 10.3 MB。後續同主機再成功傳輸，接著尋位結束。 |

**下一案優先修正逾時後立即重送的選路交錯。** 用 v2.2.25 的正式路由、播放資訊適配器及證據儲存層在記憶體重現。固定同一合法影片資源與兩個內建候選，讓第一筆原始路線的 13.006 秒影片逾時等待證據鎖。在該次提交前推進模擬時鐘 3 ms，下一筆實際派送 URL 選回原主機。釋放鎖後，僅憑第一筆失敗即建立影片熔斷，下一筆同資源改派合法內建候選。這組結果支持直接修復選路順序。現場未取得第一筆證據的提交時點與兩筆請求的精確分段配對，36.419 秒是觀察到的尋位時間，修復可節省多少尚未量測。[證據寫入](https://github.com/YUIAOI7592/BiliCDN_TW/blob/d25732e9c206c67b2716d6356487a70c47afd595/src-v2/state/evidence-store.ts#L293) · [失敗後改派](https://github.com/YUIAOI7592/BiliCDN_TW/blob/d25732e9c206c67b2716d6356487a70c47afd595/src-v2/application/routing/route-coordinator.ts#L2074)

**清理 PASS。** 兩片均恢復進頁時的 1×，維持靜音並暫停。解除原生採樣、Resource Timing、九個程式觀測點與 CDP 物件群組及觀測領域。確認自有分頁已關閉。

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


<a name="v2226-完整正文保存2026-12-03"></a>

## v2.2.26 完整正文保存（2026-12-03）

# BiliCDN_TW v2.2.26 完整驗證報告

驗證日期為 2026-11-22（Asia/Taipei）。修復前用 v2.2.25 的正式 XHR 掛鉤、選路器及證據儲存層重現。

## 驗收結論

有合法替代來源時，第一筆影片 XHR 原生逾時後，網站發起的下一筆同資源 XHR 在證據寫入完成前即可改派。兩種受控交錯中，錯派從 **2/2 降到 0/2**。腳本未自行發起重試。真站尋位的節省秒數尚未量測。[v2.2.25 真站時序](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#基準片的續播尋位延遲)

## 自動驗證

扣住證據儲存鎖，等待第一筆失敗開始寫入後，在鎖仍被占用時檢查第二筆實際原生 `send()` 的目標、送出次數、Range 與 timeout。修復前兩案均在目的地主機斷言失敗。

| 網站發起的重送 | v2.2.25 | v2.2.26 | 保留設定 |
| --- | --- | --- | --- |
| 預設模式，在原生逾時回呼立即重送 | 派回 A | 證據鎖釋放前派往合法 B 一次 | 相同 Range、13 秒 timeout |
| 僅內建模式且固定 A，事先 open，逾時後 3 ms send | 派回 A | 證據鎖釋放前派往合法 B 一次 | 相同 Range、16 秒 timeout |

另驗證逾時前已派送的請求、已提交失敗、唯一合法來源、Fetch／音訊／其他影片表示、授權與政策修訂、換片、取消、合成逾時和已知跨主機轉址。證據寫入失敗與重疊提交只清除各自登記；三秒期限及最多 32 筆同時有效。晚到結果不奪回已採用的備援。[正式 XHR 掛鉤案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/transport/xhr.ts) · [選路控制器案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/pending-xhr-timeout.ts) · [業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)

Windows 完整 `npm run verify` 通過，18 個正式套件共 2,325 案，失敗、取消、跳過與待辦均為零，132 條業務規則均連到通過的具名案例。檢查包含型別、架構、格式、文件、公開封存、可重現建置、產物語法及暫存封裝校驗。執行環境為工作區提供的 Node 24.22.3，用同一 Node 執行 npm CLI 11.20.0。

| 工具 | 執行位置 |
| --- | --- |
| Node | `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe` |
| npm CLI | `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js` |

## 安全差異

逾時訊號限已派送且歸屬明確的可信原生影片 XHR。選路仍驗證目前內容、來源授權、政策與合法輸出 URL，Native 使用精確授權，僅內建模式只採用合法 Catalog。暫避只在記憶體保存。未另執行安全掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.25 的五個發行原件已與 Git 標籤、原校驗清單及獨立解壓副本逐檔核對，依授權轉入公開封存。封存 SHA-256 為 `f34af2e49b16d63a916cd1b2ae81267f9a0308331d2285ff621aaf9692515f1c`。全部公開包獨立解壓後通過 `archive:check -- --restore-root`。原 Git 標籤與 GitHub Release 保留。[v2.2.25 完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-完整正文保存2026-11-22)

2026-11-22 16:00（Asia/Taipei）發布。發布時遠端 `main` 與 `v2.2.26` 標籤均指向 `a5b112b49937370d28c54c9d20833587cf52f2b5`。GitHub latest 為 v2.2.26，唯一附件為 `BiliCDN_TW.user.js`。未帶憑證取得 latest 與固定版本均回傳 HTTP 200，腳本標頭版本均為 2.2.26。兩個公開檔案與正式封裝逐位元組相同，皆為 562,498 bytes，SHA-256 為 `74e9bec4f6558c4126a9082aa440ef1428508abdee36aae35b8c6f975bb676a4`，與 GitHub 附件登記一致。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.26) · [latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js) · [固定版下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/download/v2.2.26/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

發布前以 Node 驗證正式掛鉤與受控事件。來源隔離未執行。安裝版於 R1 取得自然逾時改派的直接證據。

<a name="v2226-r1-安裝驗收與供片調查"></a>

### v2.2.26 R1 安裝驗收與供片調查

2026-11-22 16:03:50.480 至 16:12:13.971（Asia/Taipei）。單一隱藏 Codex IAB 分頁，沿用既有 Tampermonkey。兩個 P1 各用新文件，保留網站續播與 Auto 畫質。靜音確認於導覽後 919.3／1,311.2 ms，兩次均讀到真正主影片 `muted=true`、`readyState=0`。播放確認從靜音、實際倍率及進度成立後起算。

| 案例 | 結果與證據 |
| --- | --- |
| I-01 安裝身分與接線 | **PASS**。兩份影片文件實際 Fetch、XHR `open`／`send` 各自指向同一腳本。從管理器外層切出完整本體，各 562,498 bytes，版本及 SHA-256 與正式附件相同。三個函式閉包引用同一個 TransportContext 及 RouteCoordinator。 |
| I-02 自然逾時後暫避 | **PASS，完整配對 1/1**。同一影片表示、授權週期和 Range，普通決策原擬回到 A，暫避後實際原生送出 B 一次，早於首筆失敗證據提交。B 由同主機直接回 206 並完成。下列時序取自掛鉤及獨立配對的 Network。 |
| I-03 正常播放 | **PASS，4/4**。四窗各至少 60 秒，倍率符合、持續靜音與進度，無連續兩秒無合格進度及媒體錯誤。另記 2× 畫格掉落，見下表。 |
| I-04 安裝版受控注入 | **未執行**。本輪已有自然命中與提交前改派證據。網站沒有注入故障或隔離正式學習的變更，固定 Catalog、事先 `open()` 等受控邊界沿用正式 Node 回歸。 |

<a name="v2226-r1-自然逾時改派"></a>

#### 影片 XHR 自然逾時與改派

第二片 `BV1BDVzzZEg4` 的單調時間，從該文件導覽起算。A 為 `upos-sz-mirroraliov.bilivideo.com`，B 為 `cn-hk-eq-01-03.bilivideo.com`。

| 時點（ms） | 觀察 |
| --- | --- |
| 1,658.0 | 第一筆同資源影片 XHR 原生送往 A，網站設定 5,000 ms timeout。Network 約 697 ms 收到 206 標頭，本文未完成。 |
| 6,663.2 | 原生可信逾時，掛鉤終態 status 0，已觀察 4,322,134 bytes。選路器同步登記 A 的暫避，失敗證據開始提交。 |
| 6,666.1、6,667.1 | 兩次選路判定的普通目標都為 A，暫避分支均選到合法 Native B。 |
| 6,667.4 | 網站下一筆 XHR 實際只送 B 一次，距逾時 **4.2 ms**。同一表示與授權，Network 也確認同一 Range，保留 5,000 ms timeout。 |
| 6,669.8 | 首筆失敗證據才回傳 `committed`，晚於 B 送出約 2.4 ms。 |
| 7,833.8 | B 的同一筆掛鉤終態為 206，收到標頭約 96.5 ms，約 1,166.5 ms 完成 9,278,256 bytes。Network 觀察到直接 206、完整非瀏覽器快取傳輸，編碼傳輸量 9,290,209 bytes。 |

第二片產品觀測取得 74 筆歸因影片 XHR 終態，其中 73 筆 206 成功及一次可信原生逾時。該逾時的暫避登記、同資源重送及非快取 206 完成均為 1/1。基準片較晚啟用產品觀測點，該段 24 筆歸因影片 XHR 終態皆為 206，起播段的可信逾時分母未取得。這次直接觀察到暫避改變派送主機，若重送到 A 需再等多久未量測。

#### 播放與畫格

| P1 樣片 | 倍率 | 窗長／媒體進度（秒） | 原生畫面 | 最低可播緩衝（秒） | 掉落／總畫格 |
| --- | --- | --- | --- | --- | --- |
| `BV1tFZZBQE57` | 1× | 60.114／60.114 | 2160p | 69.408 | 11／3,604（0.3%） |
| `BV1tFZZBQE57` | 2× | 60.002／120.016 | 2160p | 34.205 | 743／7,193（10.3%） |
| `BV1BDVzzZEg4` | 2× | 60.028／119.704 | 1080p → 2160p | 0 | 914／7,186（12.7%） |
| `BV1BDVzzZEg4` | 1× | 60.124／60.126 | 2160p | 28.657 | 0／3,607（0%） |

可播緩衝為原生連續緩衝按倍率折算。四窗共 616 筆取樣，最長間隔 626 ms。基準片同一 500 ms 排程格偶有兩次取樣，停滯依實際單調時間與進度判定。畫格為原生 `getVideoPlaybackQuality()` 差值，兩片可配對的 2160p 影片表示為 AV1、約 60 fps。樣本來自隱藏 IAB，掉幀來源及實際前景呈現尚未分離。

基準片續播 `seeking` 至 `seeked` 為 **0.421 秒**，首個 `playing` 於導覽後 2.901 秒。首次正常窗口前另有 `waiting` 至 `playing` **1.811 秒**。第二片續播尋位 **0.831 秒**，首個 `playing` 於 2.188 秒。逾時發生在第二片已完成續播尋位後，其 2× 窗口另有一次 **0.189 秒**的 `waiting` 至 `playing`。兩筆等待和播放窗口分列，未以時間接近推定 CDN 因果。

#### 站方來源、實際傳輸及快取

頁面內嵌原始播放資訊均為 DASH。基準片 21 個影片表示，第二片 18 個，各有 3 個音訊表示，兩片所列主機均為 `upos-hz-mirrorakam.akamaized.net` 與 `upos-sz-mirrorcosov.bilivideo.com`。未取得原始 `playurl` HTTP 正文。下表只計可用 Network 配對至普通 XHR 完成的影音 206，位元組為 Network 編碼傳輸量，時間為派送至收到標頭。

| 樣片 | 媒體 | 實際回應主機 | 非瀏覽器快取／瀏覽器快取 | 標頭時間（ms） | 非快取編碼傳輸量（bytes） |
| --- | --- | --- | --- | --- | --- |
| 基準片 | 影片 | `upos-sz-mirroraliov.bilivideo.com` | 29／0 | 8.6–184.7 | 196,594,280 |
| 基準片 | 音訊 | `upos-sz-mirroraliov.bilivideo.com` | 47／0 | 7.8–40.3 | 2,617,789 |
| 第二片 | 影片 | `cn-hk-eq-01-03.bilivideo.com` | 27／5 | 90.9–130.6 | 143,430,210 |
| 第二片 | 影片 | `upos-sz-mirroraliov.bilivideo.com` | 4／2 | 8.3–34.1 | 3,741,019 |
| 第二片 | 音訊 | `upos-sz-mirroraliov.bilivideo.com` | 31／2 | 8.2–543.7 | 825,130 |

CDP 49 次續讀有 8 次環形緩衝截斷，上表是完整配對子集，無法作為全窗 CDN 比率。`mirroraliov` 的上述非瀏覽器快取回應均帶有邊緣 HIT 訊號；香港 `cn-hk-eq-01-03` 的邊緣快取狀態未知。另由請求堆疊辨認每片各 3 筆範圍探測，均排除於表外。基準片探測 `mirrorcos`、`cn-hk-eq-01-03`、`cn-hk-eq-01-05`；第二片探測 `mirroraliov`、`cn-hk-eq-01-03`、`cn-hk-eq-01-01`。

**下一案優先調查 2160p／60 fps 的 2× 畫格掉落。** 基準片 2× 的最低可播緩衝仍為 34.205 秒，掉落率由 1× 的 0.3% 增至 10.3%。先以相同表示和倍率區分解碼、畫格呈現與背景排程。香港節點已有真實成功供片樣本，單機單次結果不足以調整 CDN 預設排名。

**清理 PASS。** 每片恢復進頁時的 1×，保持靜音並暫停。移除兩份文件的取樣器、媒體監聽與共 12 個觀測點，銷毀 CDP 物件群組及關閉 Network／Debugger／Runtime。Page.disable 未成功，由關閉自有分頁結束其生命週期，IAB 清單確認分頁已移除。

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


<a name="v2227-完整正文保存2026-12-05"></a>

## v2.2.27 完整正文保存（2026-12-05）

# BiliCDN_TW v2.2.27 完整驗證報告

## 驗收結論

v2.2.27 的完整腳本通過八項功能修復的 37 個成品案例。相同案例在 v2.2.26 正式腳本上重現 27 項失敗，10 項對照通過。另在 IAB 本機測試頁觀察到真實 XHR 逾時後的網站重送，在證據保存前從 A 改送 B 並取得 HTTP 206。

## 自動驗證

| 成品 | 位元組 | SHA-256 |
| --- | ---: | --- |
| v2.2.26 正式發行原件 | 562,498 | `74e9bec4f6558c4126a9082aa440ef1428508abdee36aae35b8c6f975bb676a4` |
| v2.2.27 正式封裝 | 566,498 | `bb96856fa3fe751a324bc2b93cb41dd7a27b42a90abbc67a577e7cf3f5e2be82` |

`npm run verify` 退出 0，2,345 個來源與工具測試通過，133 條業務契約的具名引用全部對上通過案例。暫存封裝的腳本與建置輸出位元組一致，通過以下 37 案；獨立指定同一 SHA-256 的 dist 腳本亦為 37／37。舊版和新版成品兩輪的取消、跳過及待辦均為零。

下表的計數單位為獨立具名案例。每案先以 SHA-256 核身，再把完整 IIFE 載入新的 Node VM，透過網站可見的 Fetch／XHR、控制中心或模擬儲存介面取得結果。

| 項目 | v2.2.26 失敗／通過 | v2.2.27 通過數 | v2.2.27 的驗收斷言 |
| --- | ---: | ---: | --- |
| F1 網站 XHR 逾時重送 | 6／4 | 10 | 網站已拿到 A 主、B 備，在 open 前後登記捕捉監聽，或使用預存原生監聽方法。A 逾時後在回呼內重用原 XHR 或送出預先開啟的 XHR，保存鎖釋放前實際派送為 A、B 各一次，Range 與網站 timeout 保留，B 回 206。DONE 回呼已重開時，新請求沒有逾時債；人工事件、取消、網路錯誤，以及網站監聽的 once、移除、AbortSignal、停止傳播均有對照。 |
| F2 傳輸攔截安裝 | 6／2 | 8 | `readyState`、`response`、`responseText` 分別缺失或不可覆寫時，控制中心顯示無法啟用，Fetch 與 XHR 保留宿主原行為。正常環境的 text 雙讀及 JSON 包含轉換後的主網址；等待起播探測時取消，三個終止事件內均讀到 DONE，返回後為 UNSENT，網站請求沒有送出。 |
| F3 播放器 MPD 網址上限 | 1／0 | 1 | 主網址算第一個位置，空的備援仍占位。SDK 陣列自訂的 `slice` 不被讀取，第四個原始位置可讀，第五個 getter 的讀取次數為零。 |
| F4 可信純音訊的起播測速 | 2／0 | 2 | 可信 API 只有音訊且暫定影片先到時，Fetch 與 XHR 的影片請求都直接通過。之後由音訊使用唯一測速額度；再送音訊沒有新增探測。 |
| F5 健康探測的分頁可見性 | 2／1 | 3 | 鎖內規劃前轉隱藏，冷卻不寫入、Range 不送出；鎖已完成規劃、派送前轉隱藏，保留既有冷卻、Range 不送出。持續可見的對照有送出探測。 |
| F6 同片播放資訊逆序返回 | 1／1 | 2 | 後發回應先把 B 列為備援。偏好切換至 B 後，舊回應提供以 B 為主的預覽；網站請求精確 B 網址時，總覽仍顯示「播放器取得的備用網址」。允許 Native 與僅內建兩種模式各驗一次。 |
| F7 起播中切換原生來源設定 | 1／0 | 1 | 設定變更會中止本輪全部 Range 探測，釋放網站等待，控制中心顯示「路線設定已變更，已取消起播測速」。第二筆網站請求正常送出，探測總數維持不變。 |
| F8 背景觀察與網站結果 | 8／2 | 10 | GM 儲存拋錯或寫後權威讀值不符時，核對送存樣本的來源與結果。網站仍收到原 206／503 本文、讀取或原生例外、XHR 終止事件或原取消原因。等待宿主通知後未處理拒絕為零，未確認樣本不發布熔斷或備援，恢復儲存後下一筆可保存。原生 send 拋錯另驗例外身分及無錯誤懲罰。 |

v2.2.26 的失敗包含同 Range 連續派送 A、DONE 回呼重開後記錯逾時、必要 getter 未接管卻留下 Fetch 包裝、晚到預覽改寫備用角色，以及 GM 寫入失敗產生未處理拒絕。曾在 SHA-256 開頭為 `b220c0d6` 的中間成品加強 F3 的 SDK 清單反例，當時 36／37 通過；這項反例保留在最後版本的同一具名案例。

成品 VM 的事件、時鐘、可見性、網路回應及 GM 儲存由測試頁供應，可核對同一腳本的監聽順序、派送與保存結果。F1 的網站重送與腳本主動縮短 timeout 是兩條路徑；後者的授權、清理、復原 timeout 與避免錯記逾時，另由來源層契約核對。此組案例沒有量測真站恢復延遲、背景排程或播放流暢度。[成品案例入口](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/suite.mts) · [主動提前重試契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/transport/up141-retry-transport.ts)

## 安全差異

Codex Security 已封存對 `fb1e5afb..9d6e3932` 的固定差異審查。共結案 38／38 個變動檔，0 項安全發現，0 項延後。審查涵蓋 Fetch／XHR 掛鉤、逾時歸屬、撤回、來源接納、成品輸入核身及測試工具的執行邊界。已將受審來源抽對上述 SHA-256 成品；此結論適用於本次差異。掃描識別碼為 `77ccba71-edfe-4f2b-9814-7522e6dd9c88`。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.26 五個原件已與 Git 標籤比對，並從新封存獨立還原核對。v2.2.27 正式封裝含五項產物，建置清單的 118 個輸入與校驗表的四筆紀錄均經複核。直接執行 `npm run test:artifact -- Release/v2.2.27/BiliCDN_TW.user.js`，37／37 通過；正式腳本逐位元組等於暫存驗收腳本。[正式腳本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/Release/v2.2.27/BiliCDN_TW.user.js)

**公開交付通過。** 發布時遠端 main 與 `v2.2.27` 標籤均指向產品提交 `6479f57`。GitHub 將此版列為 latest，唯一附件為 `BiliCDN_TW.user.js`。分別從版本頁的附件及公開 latest 入口下載，兩份標頭均為 2.2.27、各 566,498 位元組，SHA-256 與正式封裝一致。[版本頁](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.27) · [公開 latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

IAB 在本機 HTTP 測試頁載入完整 v2.2.27 腳本，讀回的 566,498 位元組與上述 SHA-256 一致。原生 XHR 與掛鉤後的 XHR 分別測一次 timeout 與 abort；四筆都收到瀏覽器產生的可信事件，順序為 DONE 的 `readystatechange`、相應的 `timeout` 或 `abort`、`loadend`。

在同一受控服務驗證合法 A、B 均可達，普通網站請求送給 A 一次並收到 HTTP 206。持有證據鎖時，讓發給 A 的請求發生真實 timeout；網站在回呼中重用同一個 XHR，A 與 B 各收到一筆，兩筆均保有原 Range，B 回 HTTP 206。第一次跨來源重新導向的測試頁沒有完成該案例；校正合成服務的 CORS 後，僅重跑雙主機案例並通過。

F1 的順序保證涵蓋腳本安裝後由一般 XHR 方法註冊的網站監聽器。安裝前已登記的監聽器、借用預存原生 EventTarget 方法在產品接手前直接註冊的監聽器，皆可能先執行。

此輪的腳本由受控本機頁載入。重載後的位置與倍率還原、恢復後持續播放 15 秒，以及 2× 掉幀原因，保留各自的既有驗證狀態。

**首次安裝查證讀到 v2.2.26。** 公開 latest 入口顯示 Tampermonkey 安裝中繼頁。樣片新文件內的 Fetch、XHR open 與 send 仍指向舊腳本。確認靜音及暫停後收束該次查證，舊版播放未計入下列窗口。

### v2.2.27 更新後安裝抽驗

2026-12-03（Asia/Taipei），使用者確認完成更新後，在同一個自有 IAB 分頁重新導覽 `BV1tFZZBQE57` P1。已安裝本體、接線、控制中心與指定播放窗口均通過。

| 項目 | 實際觀察 |
| --- | --- |
| 腳本身分 | 從實際 Fetch、XHR open、send 與 addEventListener 取得同一份執行來源。自 Tampermonkey 包裝的 UTF-8 位元組偏移 672 取出完整本體，含最後換行共 566,498 bytes，標頭為 2.2.27，SHA-256 為 `bb96856fa3fe751a324bc2b93cb41dd7a27b42a90abbc67a577e7cf3f5e2be82`，與公開附件一致。 |
| 實例與接線 | 四個掛鉤的閉包均引用同一個 TransportContext，該物件連至目前的 RouteCoordinator。由實際掛鉤及按鈕監聽器取得產品原型，逐一計數，TransportAdapter、TransportContext、RouteCoordinator、SessionStore、SettingsStore、MeasurementController、RuntimeController、PlayerPanel、ControlCenter 各一個。 |
| 控制中心 | 從播放器的更多播放設定點選「⚙️ 開啟 BiliCDN 控制中心」。可及性樹顯示「BiliCDN 控制中心」對話框及「v2.2.27 · 播放與路線狀態」。點選「關閉」後對話框數為零。 |
| 1× 播放 | 導覽後在真正的影片元素讀回靜音，當時 readyState 為 0。確認靜音、1× 與進度前進後，於 21:52:25.724 至 21:53:25.726 觀察 60.002 秒。Auto 在窗口首尾皆選 4K（3840×2160），同一媒體從 2577.600277 前進至 2637.603121 秒。232 筆取樣全為靜音、播放中、1×，無媒體錯誤。最大取樣間隔 0.641 秒，相鄰進度觀察推得的停滯上界 1.170 秒。窗口內無等待、尋位、暫停或解除靜音事件。 |
| 清理 | 媒體保持靜音，暫停讀回成功，媒體錯誤為零。已移除取樣器及監聽、釋放除錯物件並關閉自有測試分頁。 |

這次實際播放證據限於該樣片及倍率。跨重載的位置與倍率還原、恢復後持續播放 15 秒及 2× 掉幀原因，沿用原紀錄。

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

## v2.2.28 完整正文保存（2026-12-07）

# BiliCDN_TW v2.2.28 完整驗證報告

## 驗收結論

音訊分段收到超量 HTTP 200 時，Auto 的下一筆合格網站 XHR 可改走同資源的合法備援。超量 HTTP 200 與可證實超出請求區間的 HTTP 206 排除於成功健康紀錄。正式腳本由下列固定身分代表，原生與安裝結果分別記錄。

## 自動驗證

| 成品 | 位元組 | SHA-256 |
| --- | ---: | --- |
| v2.2.27 正式基準 | 566,498 | `bb96856fa3fe751a324bc2b93cb41dd7a27b42a90abbc67a577e7cf3f5e2be82` |
| v2.2.28 驗收腳本 | 577,695 | `e824e6c72cee895c5f6601ce29f91cbd3f1f737d13342b9a839a1e62aa98ea83` |

以完整成品重播 45,437 bytes 的 Range 請求，宣告 13,449,406 bytes 的 HTTP 200 正常完成後，舊版記為成功及約 24.18 Mbps。等長偏移的 HTTP 206 也取得速度證據。網站在標頭事件同步重送時，舊版仍使用 A。

| 直接執行成品 | v2.2.27 通過／失敗 | v2.2.28 通過／失敗 |
| --- | ---: | ---: |
| v2.2.28 音訊 Range 新增案例 | 18／20 | 38／0 |
| 既有案例 | 37／0 | 37／0 |

完整 `npm run verify` 退出 0，2,358 個測試及 135 條具名業務契約通過。雙重建置、語法、封裝校驗與暫存成品 75／75 均通過。Windows 驗證使用工作區 Node 24.22.3 與 npm CLI 11.21.3，在可執行測試用暫存連結及 Git Bash 的環境完成。

來源契約與成品模型分別查核健康紀錄及派送。成品測試先核對原始位元組，再把完整 IIFE 載入隔離頁面模型。測試模型的事件、網路和儲存為模擬。兩個成品版本都沒有取消、跳過或待辦案例。[具名案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/suite.mts)

## 安全差異

第一次固定差異審查發現，新增的超量提示可能保留精確來源的 IPv6 位址。修復後提示只保留布林狀態，來源契約先重現多餘欄位，再確認已移除。Codex Security 已封存正式差異 `3ad2e42..989135f`。XHR 事件歸屬、同資源來源資格、暫避與健康紀錄共 30 個差異檔案，結案 0 項發現、0 項延後。掃描識別碼為 `77020fb1-1e49-4261-83a6-e9187743c1a0`。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.27 五個原件均與 Git 標籤、舊校驗檔及獨立解壓逐檔核對。公開包驗證包含 16 個封存包共 602 個成員。v2.2.28 封裝的版本、大小和 SHA-256 等於暫存驗收腳本，正式路徑的 75／75 案重新通過。建置清單的 120 個輸入和校驗表的四筆紀錄已逐筆核對。

**公開交付通過。** 發行時遠端 main 與 `v2.2.28` 標籤均指向 `542ceef`。版本只有一份 `BiliCDN_TW.user.js` 附件。分別從固定版本及公開 latest 下載，兩份均為 577,695 bytes，標頭為 2.2.28，且 SHA-256 與正式檔完全相同。[版本頁](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.2.28) · [公開 latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)

## 來源隔離與實際安裝

**原生雙主機 2／2 通過。** IAB 先證明合法 A、B 均能供應同一音訊分段。待驗腳本由隔離頁以正式位元組載入，頁面及伺服器均讀回上述 SHA-256。A 在原生標頭階段宣告 262,144 bytes，網站同步重送 `bytes=4096-8191`。A 本文仍暫扣時，B 收到這筆重送並回傳 HTTP 206，瀏覽器讀回 4,096 bytes，內容與 `Content-Range` 均相符。兩案 A、B 各收一筆，網站設定的 timeout 保留。

第一案 A 正常完成而未增加健康或速度紀錄。第二案網站取消 A，瀏覽器回報可信 `abort` 且伺服器確認 A 連線中斷，B 仍成功交付。兩案 A 的成功、失敗、速度與熔斷統計均維持原值，B 各增加一次成功。本機服務及自有分頁均已關閉。

首次原生候選兩案曾派送 A→A。該候選錯用 Catalog 的可改寫主機條件，排除已合法接納的精確 Native 來源。新增回歸契約固定此反例後，用上述新雜湊重跑才通過。

### v2.2.28 更新後安裝抽驗

**首次查證仍載入 v2.2.27。** 公開 latest 在 IAB 開啟 Tampermonkey 的安裝中繼頁，當次工具可見畫面沒有更新按鈕。於指定影片 `BV1UjeP62Ejn` 從正在執行的 userscript 讀回本體 566,498 bytes，SHA-256 與上列 v2.2.27 正式基準一致。實際影片已讀回靜音及暫停，測試分頁隨後關閉。這次未開始 v2.2.28 的播放窗口。

2026-12-05（Asia/Taipei），使用者確認更新後，以一個自有 IAB 分頁查證新文件，通過實際載入身分與指定 2×／120 秒播放窗口。

| 項目 | 實際觀察 |
| --- | --- |
| 已載入本體及掛鉤 | 從正在執行的 Tampermonkey 腳本取得來源，自包裝的 UTF-8 位元組偏移 670 取出完整本體。版本 2.2.28、577,695 bytes，SHA-256 與本報告的公開附件一致。當前 Fetch、XHR open、send 及 addEventListener 方法均與同一份載入來源比對相符。控制中心畫面顯示 v2.2.28。 |
| 既有設定與前置 | 運行中選路沒有固定主機，允許 Native，提前重試開啟。網站 Auto 選擇「1080P 高碼率」，控制中心讀為 `1080p / av1`。對實際媒體元素確認靜音，再設定 840 秒及 2×。完成尋位並確認進度前進後開始計時。 |
| `BV1UjeP62Ejn` P1，2× | 19:17:15.307 至 19:19:15.313，共 120.006 秒。481 筆取樣均為靜音、2×、播放中，實際解析度 1920×1080。位置由 840.453 前進至 1080.455 秒。最大進度取樣間隔上界 0.258 秒，最低可播緩衝約 3.58 秒。窗口內沒有 waiting、seeking、暫停或媒體錯誤。 |
| 畫格與音訊請求 | 7,201 個影片畫格中有 467 個記為掉幀（6.49%）。保留的 61 筆可辨認音訊閉合 Range 均回 HTTP 206，沒有捕捉到超量 HTTP 200。Network 開始讀取時有事件截斷，因此這次只證明播放窗口通過。真站超量分支及掉幀原因仍缺直接證據。 |
| 清理 | 移除取樣、事件監聽及 Network 除錯。保留真正播放器靜音並暫停，倍率讀回原 1×，關閉自有分頁。 |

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

## v2.3.0 完整正文保存（2026-12-13）

# BiliCDN_TW v2.3.0 完整驗證報告

## 驗收結論

v2.3.0 以 v2.2.28 的執行期行為為相容基準。四批重構涵蓋播放器適配器、恢復控制器、選路與傳輸、量測與控制中心，以及正式測試和維護工具。[前版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-完整正文保存2026-12-07)

## 自動驗證

基準 `b9b64e4`、四批程式重構 `8ef6bbc`、v2.3.0 候選版及含正式封裝的最終差異均通過完整 `npm run verify`。2,358 個正式案例、135 條具名業務契約及 75 個成品案例全部通過。正式套件清單、精確案例名稱、結果和業務契約與 v2.2.28 逐筆一致。使用工作區 Node 24.22.3、npm CLI 11.21.3。

| 範圍 | 改動與行為證據 |
| --- | --- |
| 播放器、恢復 | 分離自有重載紀錄、位置與速率還原命令，以及控制器的逐階段還原。BR-01、BR-09、SR2 與重入案例保護目前所有者、原生呼叫、落點及配額。 |
| 選路、傳輸、量測 | 共用起播與健康重驗、分離影片 XHR 暫避紀錄、集中 Fetch 本文改寫與回應重建，以及等價量測規則。既有 Native、progressive、playurl、暫避、Range 和起播租期案例保護選路與派送。 |
| 介面、測試與工具 | 共用七種提前重試文案，保留各畫面的其他文案。集中測試報告結構及記者參數、隔離工具案例暫存、重用單次 SHA-256。控制中心與 tooling 案例覆蓋畫面、退出碼、報告異常及封裝。 |
| 其餘執行期 | 入口接線、領域政策、平台、儲存鍵及 schema、生命週期與 SDK 事件時序、XHR 原生階段依既有責任與契約維護。 |

盤點範圍包含執行期 118 個檔案、正式測試 206 個檔案及維護工具 47 個檔案。領域規則沿用純計算模組，狀態層維持原鎖順序與唯一授權索引。Fetch 與 XHR 依各自的原生時序維護。已停止的效益研究及另案掉幀調查沿用既有工作邊界。

## 安全差異

Codex Security 已封存 `b9b64e4..8ef6bbc` 的靜態差異審查。29 個檔案涵蓋 Native／Catalog 授權、Fetch、播放器寫入與重載、測試報告及校驗，結案 0 項發現、0 項延後。掃描識別碼為 `162e4094-eb51-4805-b682-76a776f70cd8`。這項結果涵蓋固定程式差異。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.2.28 五項原件與原版本標籤、原校驗表和獨立解壓逐檔一致。17 個公開包的還原核對包含 607 個成員、579 筆搬移和 426 筆舊版校驗。加入 v2.3.0 正式封裝後，公開核對含 430 筆校驗。

發布時遠端 `main` 與 `v2.3.0` 標籤解析為 `206975a26a3494c9835cb41a9e0ac666f473c9e4`。公開 latest 只有 `BiliCDN_TW.user.js` 附件，實際下載為 v2.3.0、581,571 bytes，SHA-256 為 `0a0145cb1c8f533a8477eaba910721fdd5bfb61ec0f7c29295a0b988ea2414e7`，與本機正式封裝及 GitHub 的附件摘要一致。[正式發行](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.3.0)

## 來源隔離與實際安裝

成品測試在隔離頁面模型執行完整腳本。發布後首次實際安裝抽驗結果如下。

| 斷言 | 結果與證據 |
| --- | --- |
| IAB 更新與正式腳本載入 | 未達版本前提。公開 latest 只開啟 Tampermonkey 安裝中繼頁，單一自有分頁沒有更新確認入口。指定影片 `BV1UjeP62Ejn` P1 從執行中腳本讀回 v2.2.28 正式本體，577,695 bytes，SHA-256 `e824e6c72cee895c5f6601ce29f91cbd3f1f737d13342b9a839a1e62aa98ea83`。 |
| v2.3.0 正常操作及 60 秒播放 | 未執行。指定影片在導覽後立即靜音並讀回，未開始本版播放窗口。收尾讀回真實播放器仍靜音、暫停、1×，解除偵錯並關閉自有分頁。 |

### v2.3.0 已更新補驗

2026-12-07（台北時間），使用者回報更新完成後，以單一 IAB＋Tampermonkey 自有分頁直接開啟 `BV1UjeP62Ejn` P1。

| 斷言 | 結果與證據 |
| --- | --- |
| 實際載入本體 | PASS。從當前文件的 Tampermonkey 執行來源讀取腳本，剝除開頭 672 bytes 及尾端 221 bytes 的包裝。實際本體 v2.3.0、581,571 bytes，SHA-256 等於上節正式附件。 |
| 正常操作 | PASS。以播放器實際控制核對暫停、續播、時間欄位尋位至 14:00、落點後續播，以及倍速 `1× → 2× → 1×`，均讀回實際媒體狀態。從「更多播放設定」開啟 BiliCDN 控制中心，畫面顯示 v2.3.0、總覽選中及「播放正常」，關閉後以同一播放器重新定位窗口起點。 |
| 60 秒播放 | PASS。23:41:04.342 至 23:42:04.536，單調時鐘 60.195 秒。網站 Auto 選擇 1080P 高碼率，媒體 1920×1080，總覽讀為 `1080p / av1`。302 筆取樣均為靜音、1×、播放中，進度由 840.257 秒推進至 900.443 秒。最大取樣間隔與最大觀察進度間隔均為 0.209 秒，無暫停、尋位、媒體錯誤或兩秒停滯。首次有效靜音讀回為 23:35:29.847，讀回前的初始區間未計入驗收。 |
| 清理 | PASS。以原倍率 1× 讀回真正播放器已靜音、暫停，移除自有觀察器、媒體事件監聽與計時器，解除偵錯並關閉自有分頁。 |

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

## v2.3.1 完整正文保存（2026-12-13）

# BiliCDN_TW v2.3.1 完整驗證報告

## 驗收結論

v2.3.1 將供片速度不足、單站故障與共同網路異常分開處理。手動固定設定改為嚴格鎖定。驗收分列自動化、離線對照、安全審查、公開交付與實際安裝。[前版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v230-完整正文保存2026-12-13)

## 自動驗證

使用工作區 Node 24.24.0 與 npm CLI 11.21.3。修改前 v2.3.0 的完整 `npm run verify` 通過 2,358 案、135 條業務契約與 75 個成品案例。先以具名失敗案例重現立即熔斷、固定站改派、緩衝與回線驗證缺口，再修改來源。v2.3.1 最終 `npm run verify` 通過 2,417 案、144 條業務契約及另計的 76 個成品案例，無失敗、略過、取消或待辦。型別、架構、格式、文件、公開封存、決定性建置、語法、v2 來源隔離及暫存封裝均通過。`git diff --check` 通過。

| 情境 | 驗收重點 |
| --- | --- |
| 慢速選路 | 合格普通傳輸、同表示與倍率、需求餘裕、下降中的緩衝及切換冷卻。 |
| 限量測速 | 五次進度與五秒門檻、共同鎖、跨分頁冷卻、兩台上限及緩衝不足取消。 |
| 故障歸因 | 等待異站普通成功再確認網路型失敗，隔離並行、晚到及失效的結果。 |
| 試連與恢復 | 僅接納同主機直接 206、完整 16 KiB 與相符範圍。舊版隔離受限解除，保留故障等級、起播預算與播放器救援時序。 |
| 嚴格固定 | 核對播放器輸出、Fetch、XHR 及備援。指定主機無法合法派送時停止改派，保留整體停用的原生行為。 |

## 離線受控對照

以 v2.3.0 基準 `395ef78` 與本版的 RouteCoordinator、FakeClock 和共用儲存分別重播相同輸入。下表均按 v2.3.0 → v2.3.1 排列。Catalog Auto，影片 4 Mbps 以 2× 播放，實際消耗 8 Mbps，需求含餘裕為 10 Mbps。主站兩筆合格普通傳輸，備援有近期速度。可播緩衝連續三次為 11、10、9 秒。隨後依序下載 15 段，每段 2,000,000 bytes，完整才追加，段速含 20 ms 回應等待。每秒取樣。四案皆無熔斷或額外下載。

| 主站與備援速率（Mbps） | 換站次數 | 模型供片（Mbps） | 累計停滯（秒） |
| --- | --- | --- | --- |
| 5 與 8 | 0 → 1 | 5 → 8 | 11 → 0 |
| 5 與 5.5 | 0 → 0 | 5 → 5 | 11 → 11 |
| 20 與 30 | 0 → 0 | 20 → 20 | 0 → 0 |
| 5 與 8，決策後主站回升至 20 | 0 → 1 | 20 → 8 | 0 → 0 |

最後一列顯示換站可能錯過原站回升。此模型沒有預測未來速率，未模擬網站自適應畫質、解碼、額外健康量測或核心重載。

斷網情境以第二台主機失敗為零點。此後網站停止發送，無 online 事件，連續觀察 65 秒。兩版普通請求換站一次。v2.3.0 均隔離兩台，觀察截止仍未確認連線，額外下載 0。v2.3.1 均未新增熔斷。假設失敗試連沒有本文，成功試連為直接同主機 HTTPS 206，完整回傳 16 KiB。此處的時間只計連線確認，未量到播放恢復時間。

| 斷網（秒） | 本版確認時刻（秒） | 回線後等待（秒） | 試連次數 | 額外本文 |
| --- | --- | --- | --- | --- |
| 5 | 5 | 0 | 2 | 16 KiB |
| 15 | 20 | 5 | 4 | 16 KiB |
| 30 | 40 | 10 | 5 | 16 KiB |
| 55 | 60 | 5 | 6 | 16 KiB |

受控比較的輸入 SHA-256 為 `f735bdfecc3d3c53884ba7503d2924f969141e545d074d3feebc701bf3bf1e4d`，模型 SHA-256 為 `b949915adbc4cc8bbccc62c671182f0a31d4b1065a06d5ad04eb97be5337deea`。實際網路的失敗回應也可能消耗流量。

## 安全差異

Codex Security 對 `395ef78..e92f811` 進行固定差異審查。重用 XHR 時，舊請求的原生 error 可能在 DONE 回呼重開後誤使新請求進入網路保護。另以隔離測試確認 Range 讀取器原本在收到回應時才核對 HTTPS。未證實瀏覽器曾送出明文請求或洩漏資料。

修正差異 `e92f811..d7781f6` 在接納可信網路錯誤前核對原生 DONE，並在主動量測派送前及收到回應後核對 HTTPS、指定主機、埠與帳密。兩個新增案例在修正前均失敗，修正後分別通過原生傳輸與適配器邊界套件。Codex Security 已複查固定修正差異。兩段審查均已完成，沒有確認需通報的安全問題。審查依據限於來源與離線模型。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.3.0 五項發行原件與原標籤及校驗表一致。上一版完整報告連同發布後安裝補驗已另行保存。獨立解壓還原檢查通過，涵蓋 18 個公開包、612 個成員、584 筆搬移與 430 筆校驗。加入本版五項正式封裝原件後，公開封存檢查通過 98 份校驗表、434 筆校驗。

2026-12-13 發布時，遠端 `main` 與 `v2.3.1` 標籤均指向 `9700fffafbc4ed3d664931c6363020c6810fcbe1`。[正式發行](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.3.1) 已設為 latest，唯一附件為 `BiliCDN_TW.user.js`。從公開 latest 重新下載讀得版本 2.3.1、625,753 bytes，SHA-256 為 `fc67c6f45c720f824ff49772522421b454fc40153eb99b507ba7172d0f7f563d`，與本機正式封裝及 GitHub 附件摘要一致。這筆發布後紀錄只追加於儲存庫，發行快照保留封裝時的內容。

## 來源隔離與實際安裝

封裝成品測試採用隔離頁面模型。封裝時尚未執行 IAB＋Tampermonkey 安裝驗收。發布後的指定影片調查如下，未進行實際瀏覽器故障注入。未攔截請求及瀏覽器自行跟隨的 XHR 轉址不在嚴格固定的派送證明內。

<a name="v231-auto-2x"></a>

### v2.3.1 片頭 2× 自動選路調查（2026-12-13）

**實機未重現頻繁換站或卡頓。** [BV1hNHxzhEDv](https://www.bilibili.com/video/BV1hNHxzhEDv/) P1 的 62 筆普通影片請求全由同一站供片。窗口中另外三站的請求都屬於健康測速。離線可重現快速回切，v2.3.0 也有相同行為。使用者當時的卡頓成因仍缺直接證據。

#### 安裝身分與觀察範圍

- **I-ID 通過（PASS）**。基準 `c684f99`，工作樹乾淨。單一 Codex IAB 分頁沿用已安裝的 Tampermonkey 腳本。從正式影片文件的 XHR `send` 函式位置核對載入來源，去除前 671、後 221 bytes 管理器包裝，完整本體為 2.3.1、625,753 bytes，SHA-256 為 `fc67c6f45c720f824ff49772522421b454fc40153eb99b507ba7172d0f7f563d`，與正式附件一致。從同一傳輸實例唯讀觀察選路事件與快照。
- **I-NAV 導覽全程網路紀錄不完整（INVALID）**。首次導覽用於核對身分與啟用網路觀察，在同一分頁重新載入 P1 前已開始收集。網站自動續播至約 16 分 50 秒，準備期有一次網路事件截斷。可辨認三筆 256 KiB 起播 Range，起播快照顯示約 690 ms 後以 `qualified-early` 選中 mirroralib。其餘預載終態不補推。導覽後立即對真實媒體靜音、讀回並暫停，初始靜音確認前不計入驗收。
- **I-2X 片頭播放通過（PASS）**。播放器選擇 2×，確認 Auto 1080P 高碼率、1920×1080、AV1、30 fps，宣告碼率 1,092,509 bit/s，需求 2.7313 Mbps。BiliCDN 啟用自動選路，Native、提前重試均開啟。保留設定、黑名單、熔斷、學習與快取。起點已有 41 筆樣本、4 筆非零故障等級，其中 1 筆仍在隔離，結束時分別為 43、4、1。這是已有預載與學習的回到片頭起播，無法代表首次冷載入或其他 Auto 畫質。
- 台北時間 03:21:38.972 至 03:23:38.975，從設回 0 秒並要求播放起，單調計時 120.003 秒，含片頭起播。共 481 筆媒體採樣，間隔 245～255 ms，中位 250 ms。全程讀回靜音、2×、未暫停、無媒體錯誤，無媒體更換。文件回報可見，未做前景校準。此窗口網路事件無截斷。

#### 片頭時間線

時間為起播後的實際秒數。緩衝以連續可播媒體秒數除以 2，餘裕為安全吞吐除以本次需求。表中採鄰近讀值，請求數只計普通影片派送。

| 經過秒數 | 影片位置（秒） | 可播緩衝（秒） | 安全吞吐（Mbps） | 餘裕 | 累計影片請求 | 事件 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 23.56 | 8.63× | 0 | 沿用起播選站，開始尋位 |
| 1 | 1.03 | 4.49 | 10.84 | 3.97× | 3 | 窗口最低安全吞吐 |
| 2 | 3.03 | 20.99 | 40.88 | 14.97× | 12 | 片頭快速補充緩衝 |
| 5 | 9.04 | 35.48 | 36.85 | 13.49× | 16 | 進入穩定供片 |
| 20 | 39.04 | 35.48 | 33.55 | 12.28× | 22 | 健康測速前 |
| 21 | 41.03 | 36.98 | 33.40 | 12.23× | 23 | 第一站測速中 |
| 23 | 45.04 | 34.98 | 33.40 | 12.23× | 23 | 三站測速已結束 |
| 24 | 47.02 | 36.49 | 15.77 | 5.77× | 24 | 原站繼續供片 |
| 30 | 59.04 | 35.48 | 23.29 | 8.53× | 26 | 未換站 |
| 60 | 119.02 | 35.49 | 24.76 | 9.07× | 38 | 未回切 |
| 90 | 179.04 | 35.48 | 25.47 | 9.33× | 50 | 同一影片表示 |
| 120 | 239.04 | 35.48 | 23.26 | 8.52× | 62 | 和控制中心總覽一致 |

唯一一次 `waiting` 在第 0.005 秒，仍在尋位。第 0.404 秒完成尋位，第 0.406 秒進入 `playing`，其後無等待、停滯事件或恢復動作。排除暫停、尋位、結束後，連續兩秒無進度共 0 次。第 5 秒起緩衝介於 34.24～37.24 秒。總畫格增量 7,175，掉幀增量 3（0.042%），第 0.752 秒讀到新增 2 幀、第 35.250 秒再新增 1 幀，未見持續掉幀。

#### 實際供片與主動量測

**I-ROUTE 窗口派送核對通過（PASS）**。依主機、派送時間及 Range 長度將 124 筆普通請求逐筆唯一配對至瀏覽器 XHR，時差最大 1.15 ms。影音各一種表示，各自區間連續且回應主機與目標相同。全部 206 成功，未見網站重送、timeout、取消、轉址、快取命中標記或多站故障。121 筆選路快照的影片選定站、親和、要求與最近回應均為 mirroralib，結束後實際開啟總覽核對一致。影片原始主機 mirrorali 經同一 `startup-preflight` 決策改寫為 mirroralib，這 62 筆沿用同一決策，主機切換共 0 次。

| 類別與主機 | 派送秒數 | 結果 | 供片或測速證據 |
| --- | --- | --- | --- |
| 影片 `upos-sz-mirroralib.bilivideo.com` | 0.313～118.165 | 62 筆，32,709,240 bytes | 每筆 10.84～63.66 Mbps，中位 27.86 Mbps，傳輸耗時中位 140.05 ms |
| 音訊 `upos-hz-mirrorakam.akamaized.net` | 0.315～116.340 | 62 筆，3,073,702 bytes | 耗時中位 44.55 ms，單筆最大 64,610 bytes，均未達 64 KiB 速度門檻 |
| 健康測速 `upos-sz-mirrorali02.bilivideo.com` | 20.930 | 206，384 KiB | 805.6 ms，3.905 Mbps |
| 健康測速 `cn-hk-eq-01-03.bilivideo.com` | 21.739 | 206，384 KiB | 562.9 ms，5.588 Mbps |
| 健康測速 `upos-sz-mirroraliov.bilivideo.com` | 22.306 | 403 | 無有效速度，瀏覽器約 69 ms 終止 |

三筆 Fetch 對應 `safe-challenger`，均有瀏覽器取消終態。前兩筆已取得完整指定範圍並留下成功量測，第三筆沒有速度證據。測速後進入跨分頁冷卻。未見慢速測速或恢復試連。這段期間緩衝維持在 34 秒以上，未見普通下載失敗或進度停滯。沒有無測速的配對窗口，無法量化競爭成本。

**I-CAUSE 現場因果證據不足**。同表示 30 秒兩次主動換站及 60 秒 A → B → A 均未發生，沒有換站前後可比較。供片、解碼與網路故障皆無足夠證據解釋使用者當時的卡頓。**I-1X 未執行**，主要窗口未重現卡頓，未觸發實機對照條件。

#### 離線重現與修正建議

**N-AUTO 重現容量回切**。用工作區 Node 24.24.0、真實 `RouteCoordinator`、假時鐘和隔離儲存，對照 v2.3.0（`206975a`）及 v2.3.1（`9700fff`）。每站先有兩筆 20 Mbps 普通成功，預置時用一次播放器備援選定 A。觀察期固定同一表示、授權和政策，四筆自然派送皆用同一來源。所有傳輸成功，未主動探測或熔斷。每個情境交叉測試 Native 開關與 XHR／Fetch 計時語意，兩版各 32 組，結果逐組一致。

| 模型與短段速度 | 有重疊，2× | 大段先完成，2× | 有重疊，1× | 有重疊，2× 短段足速對照 |
| --- | --- | --- | --- | --- |
| 4 Mbps 影片，緩衝 14 秒，短段 8 Mbps | A A B A，兩次改選相隔 0.6 秒 | A A B B | A A A A | 12 Mbps，A A A A |
| 本片宣告碼率，緩衝 35 秒，短段 2.72 Mbps | A A B A，兩次改選相隔 1.5 秒 | A A B B | A A A A | 2.74 Mbps，A A A A |

第二組僅採用本片宣告碼率，傳輸時間與大小皆為合成。2× 需求為 2.7313 Mbps。第 0 秒向 A 派送 1,250,000 bytes，第 0.1 秒再向 A 派送 340,000 bytes。短段先在第 1.1 秒完成，A 的安全吞吐降至 2.72 Mbps，改選 B。第 2.1 秒 B 短段也以 2.72 Mbps 完成。第 2.5 秒 A 的大段晚到成功，讓 A 的安全吞吐回升至 4 Mbps，當時親和仍為 B。第 2.6 秒下一筆請求切回 A。兩次改選原因均為 `proven`。固定緩衝的模型驗證選站順序，無法推算實際停滯或發生率。

[一般路線保留條件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/9700fffafbc4ed3d664931c6363020c6810fcbe1/src-v2/domain/routing.ts#L122-L154) 在目前站近期容量低於需求且有足速替代時允許改選。[派送端](https://github.com/YUIAOI7592/BiliCDN_TW/blob/9700fffafbc4ed3d664931c6363020c6810fcbe1/src-v2/application/routing/route-coordinator.ts#L326-L336) 只為 `slow-alternative` 登記切換，[30 秒間隔和 60 秒回切限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/9700fffafbc4ed3d664931c6363020c6810fcbe1/src-v2/application/routing/slow-transfers.ts#L76-L96) 因此未阻止上述連續 `proven` 改選。這條路徑在更新前已存在，本輪不能將現場問題定性為新版回歸。

建議 v2.3.2 先把上述順序固定為具名契約。以實際派送的同表示容量換站共用冷卻，緩衝足夠時要求新站有兩筆獨立普通傳輸持續不足，再評估下一次改選。測試需求附近的遲滯與緩衝下降時的逃離條件，避免單筆舊站晚到成功立即引發回切。保留真正故障、授權撤銷、禁止、設定變更及嚴格固定的優先順序。以換站數、停滯與供片量共同驗收，這些建議尚未實作。

兩組離線輸入 SHA-256 依表列順序為 `e254d5746f928305ab613d05dd029430a8d3b902fb6a4bb3e3ace2d3ad3ef2d2`、`0cd45f81504472ed42d7294951f5ada05a0c6cd8c5c5db92f038b444e49773eb`。模型 SHA-256 分別為 `71bd4d9ac958d604de1347c92cdd706d1939b7825971fa64ada18f054866ebfc`、`222e066caa633a3aef8cd75181c3f17acab65c237f32384294417f3af5ecc32f`。

**I-CLEAN 清理通過（PASS）**。台北時間 03:15:50 開始，取證截止 03:40:50，清理截止 03:45:50。窗口結束自動暫停，核對總覽後關閉並復原原倍率 1×，讀回靜音、暫停及無錯誤。移除監聽、訂閱、計時器、媒體觀察器，釋放偵錯器、網路觀察及物件群組，03:25:25 確認自有分頁已關閉。只保留脫敏摘要，未清除網站或腳本歷史。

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

## v2.3.2 完整正文保存（2026-12-13）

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

## v2.3.3 完整正文保存（2026-12-13）

# BiliCDN_TW v2.3.3 完整驗證報告

## 驗收結論

本版採用 **15 秒固定暫避**。合成的四筆連續超量請求在備援正常、下一筆尚未派送時，Fetch 及僅在 XHR 完成時可驗證標頭的情境由四次降為一次。網站已派送的第一筆仍可能超量。30 秒方案雖然總超量較少，部分個別情境卻增加停滯，未達播放門檻。實際環境的發生率、節省流量與流暢度尚待獨立驗收。[前版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v232-完整正文保存2026-12-13)

## 自動驗證

工作區 Node 24.24.0 位於 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1210-742-0_26.1210.742.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`，npm CLI 11.21.3 位於 `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`。僅調整當次程序 PATH。沙箱內兩項檔案連結、三項 Shell 測試受阻。在沙箱外用相同 Runtime 及獨立匯出的 `5a691aa` 通過完整基準，與標籤 `2358313` 的程式、測試、工具與版本設定一致。18 個正式套件共 2,497 案、149 條業務契約，另有 76 個封裝案例。

變更前的傳輸定位組 22 案中，10 案重現漏登或缺少防護，12 案為通過的對照。選路組三案失敗、一案正常，控制中心三案失敗。原音訊 XHR 的 15 秒邊界及同區間成功提前解除先在基準通過。本版刻意取消提前解除，並讓符合資格的 Fetch 和 XHR 共用同一媒體的暫避。另以不完整的 206 和截短的小檔 200 重現可信度問題，後者排除成功，前者不能提供完整分段證明。

| 面向 | 驗證重點 |
| --- | --- |
| 分段回應 | 直接歸因、合法末段、子區間、超量、越界、缺失或矛盾標頭、If-Range、傳輸完成補登與去重 |
| 選路 | 影音隔離、Native 開關、嚴格固定、唯一合法來源、到期邊界、延遲重試、緊急回用與故障優先 |
| 生命週期 | 原生拒派、同步重入、重用、取消、晚到結果、跨內容與授權變更 |
| 回歸 | 容量防震盪、斷網保護與恢復、正數 timeout 限制、健康量測及控制中心安全文案 |

最終 `npm run verify` 通過 18 個正式套件共 2,562 案，淨增 65 案。業務契約從 149 條增為 152 條，原有 ID 全部保留。封裝成品另計 77 案。比對前版清單，兩個應用案例和兩個成品案例調整了同區間成功及跨傳輸避讓的政策斷言，其他既有案例名稱保留。無失敗、略過、取消或待辦。型別、架構、格式、文件、公開封存、決定性建置、語法、v2 來源隔離、校驗與暫存封裝均通過。

## 離線受控對照

使用去識別化的合成輸入。A 為原版，A′ 僅補上 XHR 完成階段漏登，B 與 C 共用新版處理且均不提前清除，僅常數不同。每組 33 個情境、1,072 格，固定和動態緩衝各 536 格。用相同網站請求、供片速度、故障時點與播放消耗驅動實際傳輸適配器、選路控制器、隔離儲存與假時鐘，涵蓋 1×／2×、XHR／Fetch、Native 開／關。固定緩衝只用於選路順序。下表為動態組合計，停滯包含人為設定的不足供片。

| 組別 | 超量 bytes | 累計停滯 ms | 比 A 增加停滯的格數 |
| --- | ---: | ---: | ---: |
| A・原版 | 11,326,104,264 | 1,178,606.504 | — |
| A′・只補漏登 | 10,611,194,392 | 1,057,373.628 | 0 |
| B・15 秒 | 9,062,234,768 | 800,194.128 | 0 |
| C・30 秒 | 7,632,385,808 | 579,067.128 | 24 |

- 合成音訊依序要求 44,492、45,002、42,365、43,227 bytes。將四筆都設為可確認超量且每筆回傳 14,937,487 bytes，則前述四次降為一次的組別，額外傳輸從 59,574,862 降至 14,892,995 bytes，約減少 75%。標頭可見的原版 XHR 已可避讓。標頭未知的樣本不補推。另以要求 251,620 bytes、宣告 115,672,457 bytes、約五秒取消的影片測試，其宣告值不當成實收。
- 初版 B 有 14 格、C 有 12 格增加停滯。原因包括網站延遲重試原音訊區間，改派至未知速度來源需要 1,406 ms，原站恢復後只需 38 ms。加入一次保留原音訊的窄條件後擴大重跑。只有同站近期完整 206、最後超量 200 已滿六秒、同區間、缺乏已知足速備援且緩衝低或無新鮮讀值時適用。新請求仍由網站發起，暫避不解除。
- 最終 B 有 56 格停滯縮短、480 格相同。C 在原站第 16、20 或 29 秒已恢復的部分 2× 情境多等 35.625 ms。逐格判斷優先於合計。正常情境沒有增加下載或換站，故障逃離未增加等待。八格緊急回用均只發生一次。沒有因分段異常新增持久懲罰。
- 受控情境另含重疊請求、後續未派送、全站異常、單一合法來源、影音競爭、逾時、換片及舊請求晚到。停用主動測速的模型無法估算背景量測流量，預算與候選限制由契約另驗。未模擬真實瀏覽器、解碼、網站畫質調整或核心重載。

合成輸入 SHA-256 為 `861c928585e244566f2092635f9f9c823985f3b61227564d7f569b05cda39571`。未覆寫常數的來源對照與 B 輸出相同。離線比較獨立於正式驗證。

## 安全差異

Codex Security 差異模式無法辨認 Git 工作樹，改用標準模式審查固定匯出。範圍涵蓋 `5a691aa..382d847` 的 30 檔差異與直接相依程式。差異 SHA-256 為 `f32d6c0d5d6cad3177aa7cb52f5962fb99ff6b7211a4f329f04401f18191b6a3`。

審查記錄一項低風險的本機健康資料完整性問題。頁面合成進度或遮蔽 XHR 讀值可能影響分段速度、狀態與最終主機歸因。補寫的四個案例先失敗，正常對照通過。分段結算改用可信進度及捕獲的原生讀取器後，五案全數通過。未發現可藉此擴張主機授權。

另確認網站取得提前重試許可後，超量或越界回應可能漏判，以及同步重入時音訊重取證明可被重複使用。兩案提前重試及重入契約先重現失敗。修正來源與目標核對、接受後所有者交接及拒派復原後，應用 916 案、Native 傳輸 258 案與漸進傳輸六案均通過，重跑合成模型仍選擇 B。修正差異 `382d847..569a699` 共十檔，SHA-256 為 `8a22f3db5a6bcef5400e9eec5b09bb3a0501d6d158609f0f0a27984dd4e6f70e`。

第二次 Codex Security 標準模式複查上述固定匯出，另記一項低風險進度證據問題。分段 XHR 若從實例註冊監聽或讀取可被遮蔽的事件屬性，頁面可影響進度數字。現已捕獲事件註冊與移除方法，有原生 ProgressEvent.loaded 讀取器時先取一次，再將相同數值交給重試及結算。另防止舊的原生 abort 在 DONE 重開後結算新請求。三個新增案例先失敗再通過，Native 傳輸 261 案通過。修正差異 `569a699..9edf40a` 共六檔，SHA-256 為 `56ff4c865c5144c60f3d4ea184dcf26b209bf84835271630bbdbe7093fd01505`。最後修正以原始碼核對、合成重播與完整契約驗證，未實測瀏覽器跨執行環境、原生轉址或網站事件時序。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.3.2 五項原件共 757,648 bytes，已核對提交、標籤、校驗清單及獨立還原。公開封存包共 178,846 bytes，SHA-256 為 `479b03c54a0fa42524d9851f0e60b10415f174d207fb0958a95f1430c3a69c1e`。完整報告已原文保存。封裝時的報告只記錄發行前查核，公開下載另記。

## 來源隔離與實際安裝

本版安裝與實機播放另行安排。未啟動瀏覽器或私人觀察。成品契約和合成資料無法證明已安裝版本的實際表現。

### v2.3.3 公開交付核對（2026-12-13）

發布時遠端 main 與 `v2.3.3` 標籤同指 [86b644e](https://github.com/YUIAOI7592/BiliCDN_TW/commit/86b644eac85e087bb04b233d207cc39976a53b60)。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.3.3) 已列為 latest，唯一附件為 `BiliCDN_TW.user.js`。透過[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)獨立下載，版本 `2.3.3`，652,569 bytes，SHA-256 為 `de1cee99561c04f92f791e67fb745223b44b2e5a3f5c95a8626a94c2c6de5d80`，與 GitHub 附件摘要及本機正式封裝一致。

封裝後登記五項原件並再次通過完整驗證。前後成功案例清單相同，暫存建置與正式腳本雜湊一致。此處只確認公開交付，尚未執行 v2.3.3 安裝驗收。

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

## v2.3.4 完整正文保存（2026-12-25）

# BiliCDN_TW v2.3.4 完整驗證報告

## 驗收結論

14 台內建 CDN 全部預設可用，保留明確的逐站設定、黑名單、故障隔離與嚴格固定。腳本啟用時固定封鎖現有 WebRTC 介面並按原資格評估慢請求提前重試。網站的 HTTPDNS 查詢交回原生傳輸。控制中心保留「總覽」、「CDN」與「維護工具」三頁。這些結果涵蓋離線契約及封裝成品，實際安裝與播放另行驗收。[前版完整報告與公開交付核對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v233-完整正文保存2026-12-13)

## 自動驗證

工作區 Node 24.24.0 位於 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1210-742-0_26.1210.742.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`，npm CLI 11.21.3 位於 `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`。僅調整當次程序 PATH。在指定工作分支以相同 Runtime 於沙箱外執行含 Windows Shell 與檔案連結的完整驗證。修改前的 `31551e0` 與正式標籤 `86b644e` 僅三份交付文件不同。基準 `npm run verify` 退出 0，18 個正式套件共 2,562 案、152 條業務契約，封裝成品另計 77 案。

| 契約 | 修改前的具名反例與對照 | v2.3.4 的核對結果 |
| --- | --- | --- |
| Catalog | V234、UP141-ROUTE 及漸進式來源案例檢出仍有四台預設停用，候選只有 10 台 | 14 台逐站核對固定、手動停用、黑名單、dead 與熔斷。預設開放不保證連線成功 |
| HTTPDNS | Native、僅 Catalog、嚴格固定下各有 Fetch 與 XHR 未派送。已核身的舊正式成品收到 503，原生對照為 202 | 六案與跨世代預開 XHR 通過，普通查詢派送一次，模擬的清單形狀回應未登記授權或健康資料。原拒派契約改用明確禁止的影音來源 |
| 設定與啟停 | 舊三開關仍生效，舊提前重試值能抑制合格 XHR。第三方只改 WebRTC 屬性旗標時，原還原邏輯會覆寫 | 本機、跨頁、下次正常保存與整體啟停均依新版設定。還原時核對讀寫存取器及兩個旗標。正數 timeout、固定模式等限制保持 |
| 介面 | V221、V223、UP141-RETRY 及 CC39-UI 四案在舊版失敗 | 三頁導覽、可信操作、取消、焦點、重複確認、錯誤及失效視圖隔離通過。還原會重新啟用腳本，確認文字與停用後還原另以先失敗再通過的案例核對 |

整合時正式套件先通過，成品有八個既有案例仍以舊版十台可用清單建立測試前提。新增可用的節點因而成為未預期的第三站。將成品測試的明確覆寫補足至 14 台，保留原逾時、音訊分段改派與無備援的斷言，78 案重驗通過。

本版 18 個正式套件共 2,578 案，原有 152 條業務契約 ID 全數保留。逐套件比對通過清單，九案因預設、HTTPDNS、明確禁止與頁面名稱調整而更名，淨增 16 案。封裝成品保留原有 77 案，新增嚴格固定時舊 HTTPDNS 設定的原生派送案例。完整 `npm run verify` 核對型別、架構、格式、文件、封存、具名測試、決定性建置、語法、v2 來源隔離、校驗及暫存封裝。完整執行要求零失敗、略過、取消及待辦。

## 安全差異

Codex Security 差異模式無法解析工作樹 HEAD，改用標準模式審查 `31551e0..aa1898d` 的固定匯出，包含 49 個變更檔、刪除的舊視圖與直接依賴。差異 SHA-256 為 `6ab145bd16a77329f4819fb5a9521d1629713cb27259a111a8d60d43b498ac11`。靜態審查已完成，未確認可報告的安全問題。另依審查建議補充還原預設的啟用提示及測試，未修改派送或授權邏輯。

HTTPDNS 放行限定一般網站請求，仍依 URL、來源授權及媒體規則辨識受控影音。檢查以正常介面產生的小寫節點名稱為準，未把外部手改儲存鍵的大小寫變體視為一般操作。測試未涵蓋真實瀏覽器的跨環境事件、轉址或其他程式重新安裝完全相同描述子的情形。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.3.3 儲存庫完整報告 23,133 bytes 已逐位元組追加，原歷史前綴保持。前版五項正式原件 773,256 bytes 均與標籤內容一致，四項校驗目標吻合。公開封存包 182,350 bytes，SHA-256 為 `9a01a83d9ae070403f99ee71664270e434755c7b6c84cd7f8b9e9976568e9656`。初次暫存包的成員路徑不符合封存規則，修正後在獨立目錄驗證，公開包完整還原 627 個檔案，前版原件逐一核對後移出 Release。公開下載另記。

## 來源隔離與實際安裝

未啟動瀏覽器、私人 Chrome 觀察或實際安裝驗收。合成請求由本機模型接收，不對外發送。未測量 HTTPDNS 放行對播放速度的淨影響，未增加測速預算。提前重試既有獨立效益評估仍為 FAIL，相關研究及低緩衝補驗保持暫緩。

### v2.3.4 公開交付核對（2026-12-13）

發布時遠端 main 與 `v2.3.4` 標籤同指 [40999c9](https://github.com/YUIAOI7592/BiliCDN_TW/commit/40999c9ab2b8ae2562ae5248fba314b945532bc4)。[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.3.4) 已列為 latest，唯一附件為 `BiliCDN_TW.user.js`。從[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)獨立下載，標頭版本 `2.3.4`，651,635 bytes，SHA-256 為 `40062cfb1629de6d8591894edc6ca9f64d88d3282cefef6a18ff8a4ebcacefec`，與 GitHub 附件摘要、本機正式腳本及暫存驗證建置一致。

正式封裝前與五項成品登記後的 `npm run verify` 均退出 0，兩次通過的 2,578 個正式案例與 78 個成品案例名稱、順序及結果相同，152 條業務契約全部通過。公開封存完整還原檢查與 `git diff --check` 通過。此處確認公開交付，尚未執行安裝與播放驗收。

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

## v2.4.0 完整正文保存（2026-12-25）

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

## v2.4.1 完整正文保存（2026-12-25）

# BiliCDN_TW v2.4.1 完整驗證報告

## 驗收結論

本版處理兩件事。拖到緩衝區外時，首筆合格影片請求可以在網站送出前試用較快的 CDN。Fetch 底層已中止且網站不再拉取資料時，腳本能解除該筆忙碌。保留原作者的 100 毫秒補發條件。**2× 非手動跳位仍未修復，實站等待改善尚未證實。** [前版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)及[實機失敗紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)保留原判。

[更新後實機驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v241-iab-r2)確認載入正式附件。1×、2× 各順播 60 秒，緩衝外拖曳分別等待 8.01 和 6.79 秒。兩次都未試用其他 CDN。2× 拖曳後的首筆影片請求只有播放器清單來源，未通過試用所需的來源檢查。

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

<a name="v241-iab-r2"></a>

### v2.4.1 更新後實機驗收（2026-12-25）

**已確認新版載入。兩種倍速順播通過，拖到緩衝外仍需等待約 7 至 8 秒。** 四次操作都在十秒內恢復。緩衝外兩次都未試用其他 CDN，未驗證成功後沿用快站的實站效果。無法安全切換並還原版本，未啟動配對，不能由單次觀察推算改善幅度。

使用者回報更新後，於 12:59:59 至 13:10:14（Asia/Taipei）以 `cc54c06` 工作樹、Codex 內建瀏覽器單一分頁和 Tampermonkey 直接驗證 BV1tFZZBQE57 P1。沿用 Auto 畫質。導覽及起播後立即對實際影片靜音並讀回。靜音確認前不計入驗收。

**載入與接線（I-ID，PASS）。** 從管理器包裝內的腳本標頭起核對完整 715,079 bytes，測試前後 SHA-256 均與 v2.4.1 正式附件一致。頁面 Fetch 與 XHR 的 open、send、setRequestHeader 都指向這份本體。檢查文件與影片時，腳本的指標按下、放開、取消及播放、暫停、尋位、尋位完成、倍速變更監聽器各一份。四次可信拖曳都觀察到對應處理。此結論限本文件。

#### 順播

| 案例 | 本地時間 | 媒體前進 | 最大取樣間隔 | 最低前方連續緩衝（影片秒） | 掉幀／總幀 |
| --- | --- | ---: | ---: | ---: | ---: |
| I-P1，1× | 13:05:15.915～13:06:15.919 | 60.004 秒 | 253.0 ms | 62.29 | 0／3,597 |
| I-P2，2× | 13:07:28.743～13:08:28.744 | 120.002 秒 | 257.1 ms | 31.69 | 772／7,193 |

各 247 次取樣，兩段均維持 3840 × 2160，未見暫停、尋位、媒體錯誤、重載或兩秒停滯。**2× 掉幀率約 10.73%**，當時前方至少還能播放約 15.8 秒，掉幀原因未定位。此次跨過舊案的播放區間，未再現大幅跳位。前版失敗及站方校正限制仍保留。

#### 拖曳

每次觀察十秒。首幀與第二幀均從放開起算，須在 `seeked` 後實際播放位置與影格繼續前進。以第二次合格前進確認恢復。進度條寬 708 像素，每像素約 5.52 秒，初始落點以實際座標換算。

| 案例 | 放開時間 | 原位置 → 初始落點（秒） | 尋位完成 | 首幀前進 | 確認恢復 | 腳本補發 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| I-S1 內，1× | 13:06:23.171 | 1559.328 → 1587.747 | 175.0 ms | 230.5 ms | 247.3 ms | 0 |
| I-S1 外，1× | 13:06:38.530 | 1602.889 → 2543.157 | 7,954.3 ms | 7,981.5 ms | 8,006.5 ms | 0 |
| I-S2 內，2× | 13:08:35.079 | 2718.625 → 2730.925 | 16.4 ms | 62.0 ms | 95.5 ms | 0 |
| I-S2 外，2× | 13:08:52.867 | 2766.356 → 1366.843 | 6,739.1 ms | 6,775.6 ms | 6,792.3 ms | 0 |

兩次緩衝內操作均落在原連續段內，零補發。兩次緩衝外操作各有一次後續原生尋位，於放開後 5,466.7、5,377.4 ms 向前移動 0.5 秒。與站方長等待救援相符，本輪未記錄寫入呼叫鏈。1× 緩衝外放開約 9.87 秒後，Auto 降至 1080p，約五秒後回到 2160p。四窗均未見腳本重載。

#### 等待發生在哪裡

| 緩衝外 | 舊下載解除忙碌 | 首筆影片送出 | 區間大小 | 請求至 206 下載完成 | 腳本讀完 | 落點進入緩衝的取樣區間 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1× | 10.0 ms | 41.6 ms | 12,671,802 bytes | 7,587.1 ms | 7,636.4 ms | 7,626.4～7,757.2 ms |
| 2× | 7.2 ms | 41.7 ms | 14,869,471 bytes | 6,476.9 ms | 6,527.6 ms | 6,501.5～6,626.5 ms |

除下載耗時外，時間均以放開為零點。兩次首段下載占恢復等待約 94.8% 和 95.4%。緩衝以媒體取樣界定，無法給出底層寫入的精確時刻。

- **100 毫秒補發。** 放開及原生尋位時都還有一筆舊影片請求，所以沒有啟動補發計時器。腳本在放開後 9.8、7.0 ms 收到舊影片中止，隨即各解除一次忙碌。網站自身在 100 毫秒前送出新請求。這兩筆未見中止後持續誤判忙碌。
- **智慧選路。** 兩次均保留選路機會，首筆影片都未取得合格 Range。2× 緩衝外放開後十秒內，13 筆影片和 13 筆音訊請求的來源都是播放器清單 `player-mpd`。首筆影片網址精確匹配，Range 長度也一致，仍未通過[來源檢查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/41d83276828a00860bb1b6051e5391c0db8318f0/src-v2/application/routing/route-coordinator.ts#L1668-L1727)，未進入[速度比較](https://github.com/YUIAOI7592/BiliCDN_TW/blob/41d83276828a00860bb1b6051e5391c0db8318f0/src-v2/application/routing/route-coordinator.ts#L3826-L3840)。無法據此判定有沒有更快的候選站，或速度樣本是否足夠。1× 當時未記錄來源類別，不能斷定同因。前段未追蹤播放 API 的回應接納，無法判斷為何該表示只有播放器清單。
- **取消和重複請求。** 四次放開後各見 7、13、6、26 筆新影音請求，均未觀察到同檔同區間重送。1× 順播另見同一 768 KiB 區間送往三站，兩筆 206、一筆 403，均取消。這三筆未對應網站的媒體派送，大小符合健康量測，未直接確認發起者。

#### 來源對照與限制

本機補充核對共 25 案通過，不計入正式套件。三案核對六個窗口的摘要、落點與時序。十六案保留實測首段大小與派送時間差，固定兩站各自的模擬速度，對照 1×、2× 與原生來源開關。原站偏慢時只有 `trusted-api` 進入試用。播放器清單、頁面提示或原站已足夠時，首筆都維持原站。

另六案對正式附件使用合成播放器。模擬器初次未提供起播測速所需回應，在拖曳前中止。沿用既有成品測試的起播條件後，兩種倍速下，可信播放 API 無論早於或晚於播放器清單，只要在本次供片前已接納，都可觀察到首筆試用快站、並行維持舊站、交付後沿用快站。只有播放器清單時，該模擬的兩個網址均送往同一站，未累積第二站實傳。此組不能單獨區分來源與樣本數的影響。

六窗內分頁 Network 未報截斷，窗口間及清理時有截斷提示，不推算整頁請求總量或未觀察到的尾端。頁內事件未報遺失，除錯觀察可能增加時序開銷。已還原頁內 1× 與 1492.063768 秒，讀回暫停、靜音、無尋位及錯誤，未核對帳戶觀看歷史。已撤除 34 個觀察點與自有監聽、計時器、畫格回呼及除錯物件。`Page.disable` 未確認成功，已關閉唯一測試分頁並核對分頁不再存在。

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

## v2.4.2 完整正文保存（2026-12-25）

# BiliCDN_TW v2.4.2 完整驗證報告

## 驗收結論

**已修復只有播放器影片清單（MPD）時，拖到緩衝區外無法比較 CDN 的問題。** 1×、2× 受控測試都能在第一筆合格請求送出前試用快站。完整交付且仍有速度優勢才沿用。只有頁面提示、候選不夠快或同組實傳不足時不試用。原作者的 100 毫秒檢查、Fetch 中止處理和 240 MB 動態緩衝預算維持原設定。

**[安裝實測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v242-iab-r1)已確認頁面載入正式腳本。2× 緩衝外拖曳未通過。** 本次已進入選路比較，保留原站後等待超過 10 秒。1× 觀察到補發並在 2.31 秒確認恢復。加速效益仍缺配對。2× [非手動跳位](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及掉幀仍未解決。[前版完整驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)的判定及限制保留。

### 修復依據

[前版實站觀察](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-iab-r2)使用 BV1tFZZBQE57 P1、Auto 畫質。兩次緩衝外拖曳都在放開約 42 毫秒時由網站送出首筆影片請求。下載分別占恢復等待的 94.8% 和 95.4%，因此本次修改送出前的選路，保留原補發時機。

| 前版觀察 | 影片送出 | 首段下載 | 確認恢復 | 可確認的限制 |
| --- | ---: | ---: | ---: | --- |
| 1× | 41.6 ms | 7,587.1 ms | 8,006.5 ms | 當時未記錄來源類別，無法斷定同因。 |
| 2× | 41.7 ms | 6,476.9 ms | 6,792.3 ms | 首段網址精確匹配播放器清單，仍被前版可信 API 限制排除。 |

前版未進入速度比較，無法從該次觀察得知另一站是否已有足夠樣本。受控測試另重現了播放器自行指定的備站請求被改回原站，導致備站無法留下下載紀錄。修正後只在原站供片不足時保留這類合法請求，缺一筆留一筆，最多兩筆。若網站一直只用原站、同網路也沒有其他合格紀錄，腳本仍不會自行加發下載。

## 自動驗證

基準為 `main` 的 `ed2485a`，前版標籤為 `41d8327`。本次使用工作區 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）、npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`）及封存用 Python 3.12.16（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe`）。只調整當次程序 PATH。完整測試使用可建立 Windows 檔案連結及執行 Shell 啟動器的環境。

正式測試 18 套共 **2,832 案**、**166 條**[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)和 **126 個完整腳本案例**均通過。新增 77 個正式案例、4 條業務契約及 18 個成品案例。發行檢查使用 `npm run verify` 核對型別、架構、測試、格式、文件、封存、兩次一致建置、語法、校驗與暫存封裝。

| 範圍 | 驗證內容 |
| --- | --- |
| 前版重現 | 對 v2.4.1 正式腳本先執行 18 個聚焦案例。4 個有跨頁實傳的可信拖曳未改派，6 個同頁備站案例把備站請求送回原站。其餘 6 個 API 案及 2 個不可信尋位對照通過。 |
| 來源與生命週期 | 可信播放 API 優先。播放器清單只讀原始前四個位置，主網址空白不提升備站。核對晚到頁面提示、清單移除、換簽、核心替換、網址跨畫質衝突及保存中失效。 |
| 1×、2× 選路 | Fetch 和 XHR 分測，涵蓋精確 Native 與合法 Catalog。限同網路分組、同計時方式、最近五分鐘兩站各兩筆有效影片實傳。原站不足且候選足夠，保守吞吐至少高 25%、預估耗時至少短 20% 才試用。保留 30 秒換站與 60 秒回切限制。 |
| 備站實傳 | 保留網站原本指定的完整備站網址與單一閉合 Range。一次一筆，未完整交付及確認保存不得繼續。核對僅缺一筆、並行、失敗停止、無網站備站請求及禁止條件。保留請求本身不換站。 |
| 交付與失效 | 直接、完整且可計速的 206 才能重算優勢。中止、錯誤、重導、區間偏移、截斷、網路或操作改變均不得提交。另核對原計畫、固定主機、禁止規則與新舊授權。 |
| 完整腳本 | 模擬放開後 42、58、408 ms 發出三筆請求。依次檢查首段試用、並行仍用原站、成功後才沿用。緩衝內觀察一秒無額外派送。核對原始區間、取消、速率、位置與事件，未見腳本重送或額外跳轉。 |

另有 23 個本機離線對照通過，不列入正式計數。三案核對前版六個窗口的摘要與時序，二十案沿用實測首段大小與延遲，以模擬速度比較兩種倍速、原生來源開關、API、播放器清單、頁面提示及原站已足夠的情境。這些案例不能代表新版的實站速度。

## 安全差異

人工核對本次來源授權、派送及結果保存。沿用 `SignedRouteVault` 的精確網址及不透明識別，未增加網路端點、權限、常駐網址索引或持久化欄位。MPD 選路與可信 API 分段異常處理各自判定。前者不擴大測速、提前重試、故障歸因、解除限制或核心恢復權限。兩類臨時派送均在送出及保存時重查來源與目標，失效不提交偏好。細節見[信任邊界](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md#網路權限)。

依使用者指示，Daybreak 與 Codex Security 掃描維持停止。人工核對和自動測試均不代表已完成安全掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.1 五項原件合計 839,329 bytes，已核對原標籤及四列校驗。[公開封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.1-2026-12-25.tar.gz)為 197,023 bytes，SHA-256 為 `4baefefe4a21f7ce1ce683221769e0707e4ac508e08cb36f0158c2d7948bfbce`。24 個公開包的 642 個內容檔與 24 份索引均已獨立解壓核對。前版含安裝及實測結果的 31,284 bytes 完整正文已原樣追加保存。封裝快照截至發行前，後續交付結果見[現行驗收報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md)。

### v2.4.2 公開交付核對（2026-12-25）

[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.2) 於 14:00:52（Asia/Taipei）發布為 latest，無草稿或預發行標記。交付時遠端 main 與標籤 v2.4.2 同指向 [c1ec359](https://github.com/YUIAOI7592/BiliCDN_TW/commit/c1ec359fa399ba786d1def29758d3657af2209c5)。唯一附件為 `BiliCDN_TW.user.js`。未登入的[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，版本 2.4.2，727,870 bytes，SHA-256 為 `c44514635e7f9f4b3826c07569325730755a06abe3c313043b7c3fe1ee96ad43`。GitHub 附件摘要、標籤內的原件、建置與封裝均相符，下載檔已逐位元組比對。

封裝前與五項原件登記後的 `npm run verify` 均退出 0。兩輪的 18 套 2,832 個正式案例及 126 個成品案例名稱和順序一致，166 條業務契約全部對應通過案例。無失敗、略過、取消或待辦。另以指定 SHA-256 對正式附件執行成品測試，126 案全數通過。137 個建置輸入、四列校驗、Git 暫存內容與差異檢查均通過。

獨立還原檢查核對 614 個搬移項目、3 份追加日誌與 239 個原位檔案，104 份校驗檔的 458 筆紀錄均相符。正式封裝後的文件檢查保留 7 個不可改寫的歷史壞連結，716 個舊址引用已封存，未讀取 18 項私有證據及 1,153 個外部連結。

## 來源隔離與實際安裝

封裝時已完成本機應用層、適配器及合成宿主中的完整腳本檢查。發布後另作下列安裝實測。本版未執行瀏覽器來源隔離，前版的原生 Fetch 對照及播放器載入結果不移作新版證據。

效益驗收須可安全切換及還原版本，在同片、同畫質、同區間分別取得 1× 和 2× 各緩衝外 20 對、緩衝內 5 對。兩種倍速都須達到緩衝外等待中位數改善至少 100 毫秒、P90 不惡化且緩衝內零補發。未完成配對時維持證據不足。

<a name="v242-iab-r1"></a>

### v2.4.2 安裝與實站驗收（2026-12-25）

**2× 緩衝外拖曳 FAIL。** 播放器影片清單已能讓腳本在首筆影片請求送出前進入選路比較。這次腳本判定原站足夠，沒有改派，首段在 10 秒內仍未送完。1× 緩衝外觀察到一次 100 毫秒機制補發，約 2.31 秒確認恢復。兩次都未試用或沿用新站，不能據此宣稱已縮短等待。

#### 版本、操作與觀察範圍

本輪基準為 `b6980ce`，14:19:37 至 14:32:35（Asia/Taipei）。使用者回報已更新後直接核對。Codex 內建瀏覽器單一自有分頁、Tampermonkey、新文件，沿用 BV1tFZZBQE57 P1、Auto，觀察到 3840 × 2160。未改畫質、帳戶或瀏覽器設定，未故障注入、主動測速或增加下載。導覽後對真正媒體靜音，14:20:11.874 讀回，起播後再核對並維持。此前不計入驗收，也不宣稱全程無聲。

- **I-ID 本體與接線 PASS。** 從 Tampermonkey 包裝中取出完整腳本，測試前後均與正式產物 727,870 bytes 及上列 SHA-256 一致。Fetch、XHR 的 `open`、`send`、`setRequestHeader` 均指向該腳本。文件的四種指標事件及影片的七種播放事件各見該腳本一個監聽，四次操作均追到放開與原生尋位。未讀管理器保存副本，未據此推定所有環境只有一個實例。
- **I-P 順播。** 兩種倍速各連續觀察 60 秒，每約 250 毫秒取樣。核對真實進度、影格、連續緩衝、尺寸及倍率。兩段均無非手動尋位、意外暫停、重載、媒體錯誤或持續兩秒無進度。判定只涵蓋順播連續性。

| 案例 | 開始時間 | 樣本 | 影片前進 | 最低剩餘可播時間 | 最長進度間隔 | 掉幀／總幀增量 | 連續性 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| P1 · 1× | 14:24:09.492 | 239 | 59.482 秒 | 68.20 秒 | 501.6 ms | 0／3,846 | PASS |
| P2 · 2× | 14:28:54.505 | 238 | 119.806 秒 | 7.82 秒 | 264.2 ms | 682／7,211 | PASS |

2× 掉幀率 **9.46%**。無法由本輪區分解碼、呈現、背景排程或網路的責任。未重現過去的大幅跳位，舊案原判保留。

#### 進度條拖曳

各倍速先拖至連續緩衝中點附近，再分別拖至全片 65% 和 35%。四次皆確認命中進度條與可信操作。以放開為零點，最多計 10 秒。首幀取原生 `seeked` 後首次確認畫面和位置前進的影格，第二次前進才算恢復。緩衝內要求零補發，緩衝外至多一次。

| 案例 | 放開時間 | 原位置 → 首次落點（秒） | 補發 | seeked | 首幀 | 確認恢復 | 落點、補發與恢復 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| S1i · 1× 內 | 14:26:52.588 | 1454.620 → 1482.818 | 0 | 167.4 ms | 190.8 ms | 208.1 ms | PASS |
| S1o · 1× 外 | 14:27:15.646 | 1505.669 → 2543.157 | 1 | 2,247.0 ms | 2,292.5 ms | 2,309.1 ms | PASS |
| S2i · 2× 內 | 14:30:06.134 | 2694.056 → 2714.357 | 0 | 332.0 ms | 393.3 ms | 405.1 ms | PASS |
| S2o · 2× 外 | 14:30:25.954 | 2753.224 → 1366.843 | 0 | 未見 | 未見 | 10 秒內未恢復 | **FAIL** |

S2o 在 5,325.7 毫秒又出現一次原生尋位，位置前移 0.500 秒。未取得這次寫入的呼叫堆疊，不將它歸因於腳本，也不併入過去的大幅跳位。截止時仍在尋位，`readyState` 為 1，目標前方無連續緩衝，未見重載或媒體錯誤。

#### 補發與選路分開判定

**1× 有補發，未進入速度比較。** 放開後 4.2 毫秒收到原生尋位，當時無影音傳輸。腳本安排 100 毫秒檢查，113.3 毫秒執行補發，113.4 毫秒收到一次合成 `seeking`。首段請求於 115.6 毫秒送出，159.9 毫秒收到標頭，237.4 毫秒見資料，1,989.4 毫秒完成 12,671,802 bytes 的 206。目標在 1,979.7 至 2,006.4 毫秒間進入緩衝。時序能確認補發發生，不能推算省下多少時間。

[檢查本次拖曳的選路資格](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.2/src-v2/application/routing/route-coordinator.ts#L4012-L4036)時，當前方案與最近被接受的影片請求雖然同站，決策識別碼卻不同，因此未保留機會。拖曳前，另一個 7,051,061 bytes 的區間曾收到 200 後中止，隨後以 `host-locked` 單次放行成功，符合暫時派送與主方案分開的情況。首段本身也只有 `path-hint`，無法精確對應目前清單。兩項限制各自成立，不能以路徑相似授權改派。

**2× 無補發，已進入速度比較。** 原生尋位時仍有舊傳輸，沒有排入 100 毫秒檢查。選路機會已保留，首筆閉合 Range 精確匹配目前 MPD 的影片備站。放開後 38.2 毫秒進入[選路比較](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.2/src-v2/application/routing/route-coordinator.ts#L4267-L4329)，41.3 毫秒時無可試用目標。首段沿用原站，42.0 毫秒送出，104.2 毫秒收到 206 標頭，104.7 毫秒已見資料。網站原本指定備站與腳本決定試用新站是兩件事。

1. **原站判斷。** 同網路分組最近 12 筆合格 Fetch 影片傳輸的保守吞吐為 41.73 Mbps。清單碼率 11.643 Mbps，乘 2 倍速與 1.25 倍餘裕後需求為 29.11 Mbps，供應比 1.434。[原站足速條件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.2/src-v2/domain/seek-route.ts#L61-L90)使比較在估算候選速度前結束。
2. **備站證據。** 另行觀察 15 個候選條目，合計 13 個其他主機，均無同組、近五分鐘、相同計時方式的合格影片實傳，每站至少需要兩筆。無從判斷它們是否會更快。在可觀察的五段記錄中共見 34 次網站備站檢查，均未提議保留備站請求。原站足速時也會直接回傳零，不能由此推斷備站已有兩筆。
3. **預估落差。** 在本機重算同一批 12 筆去識別化紀錄。扣除各筆首位元組等待後，[保守資料傳輸速率](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.2/src-v2/domain/evidence.ts#L81-L153)為 42.64 Mbps，加上 57.1 毫秒首位元組等待預估，20,165,712 bytes 的[預估下載時間](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.2/src-v2/domain/route-completion.ts#L46-L68)為 3,840.86 毫秒，與實機一致。此值只估下載。本次請求很早就收到資料，後續傳輸卻比歷史慢，截止時首段仍未完成。

測試於放開後 10,258.7 毫秒暫停。腳本在 12,046.1 毫秒記錄該筆 206 中止，歷時 12,004.2 毫秒，接收 18,865,955 bytes（93.55%，平均約 12.57 Mbps）。下一筆同站影片 1,300,013 bytes 歷時 144.2 毫秒完成，未確認與首段缺口完全銜接。12,394.5 毫秒才出現 `seeked`，當時已暫停，不能計作恢復播放。未判定中止原因或降速來源。

#### 重複請求、證據限制與清理

- **重複區間。** 僅在記憶體按路徑與 Range 分組。1× 內、外分別有 16／16、30／32 組出現多次，觀察到收到 200 後中止各 16、30 次，403 後中止各 6、14 次。兩個 2× 拖曳窗口未見同類重複。四次均未見同組重疊或兩次完整 206。相同路徑不保證相同簽名或主機，取消前未見資料事件也不證明沒有網路成本。1× 緩衝內沒有補發仍有重複，不能把重複全部歸因於補發。
- **觀察完整性。** 以頁內單調時鐘記錄事件和影格，以 CDP Network 每筆請求時間對齊並按單調時間計算差值。六個正式窗口內未見 Network 截斷，最長排空間隔 418 毫秒。1× 順播的腳本內部觀察未取得資料，媒體與 Network 仍有效。暫停後調整觀察點，四次拖曳與 2× 順播均取得腳本紀錄。窗口間及截止後部分 Network 通知截斷，尾段中止與尋位依腳本及媒體紀錄判讀。觀察本身可能影響時序。
- **試用、沿用與效益。** 兩次都沒有 `seek-trial`，實站試用成功及後續沿用證據不足。離線以合成資料另核對原站足夠、原站不足且候選有零／一／兩筆紀錄共四種條件，只有原站不足且快站有兩筆才通過速度門檻。此對照不計入正式測試或實站收益。本輪未切換版本，未執行配對，兩種倍速的等待改善均無法判定。
- **清理 PASS。** 同頁還原至 1,375.000668 秒、1×，確認靜音、暫停、無尋位或錯誤。移除自有監聽、觀察器、影格回呼、計時器及觀察點，停用除錯與網路觀察，關閉並確認唯一測試分頁已移除。未重跑任何窗口。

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

## v2.4.3 完整正文保存（2026-12-25）

# BiliCDN_TW v2.4.3 完整驗證報告

## 驗收結論

**1×、2× 的受控拖曳選路與順播備站取樣通過。** 原站足速時，首段仍可試用預估明顯更快的合法備站。只有直接完整交付、成功保存並重算仍達標才改用新站。修正同站一次性放行覆蓋已接受主方案的問題。既有 100 毫秒補發檢查、240 MB 緩衝預算及固定主機限制不變。

**實站等待改善仍缺證據。** [本版安裝實測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v243-iab-r1)確認 1×、2× 緩衝外各補發一次，分別約 4.00 和 5.80 秒恢復。兩次均未比速或改派。[v2.4.2 實站驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)的 2× 緩衝外拖曳超過 10 秒，維持 FAIL。當時是 Fetch，尚無法預知第一筆突降，另外 13 站也沒有可比較的紀錄。新策略不能保證重播該情境就能換站。下載中途沒有取得獨立改派資格，沿用播放器原生重試。[非手動跳位](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及掉幀仍未解決。

### 修復依據

- **1× 單次放行。** 在可重現的鎖定情境中，原本已接受的主方案與暫時放行目標同站、決策識別碼不同。舊版會錯失下一筆有精確授權的試用。修正後，暫時放行仍是最近請求，但不取代已接受主方案。原資源的鎖不解除。先前實站首段仍只有路徑提示，不能推論已能改派。
- **1× 重複區間。** 舊紀錄 32 組中 30 組有重複請求，未見同組兩次完整交付。受控測試保留網站在 200 或 403 中止後重送相同區間並收到 206。沒有足夠證據把實站重試及額外流量歸因於腳本，未按路徑合併請求。
- **2× 估算。** 用前 12、5、3、2 筆各自重算，整筆保守速度均約 41.73 Mbps，高於需求 29.11 Mbps。20,165,712 bytes 比先前最大分段大約 71%。本文 42.64 Mbps，另加一次 57.1 ms 等待，預估 3,840.86 ms。換短窗口無法預知本次降速。未把後來的中止當成完成、故障或訓練資料。
- **選路反例。** 原站 40 Mbps、預計 4 秒，備站 50 Mbps、預計 3.2 秒時，舊版因原站足速而不比較。新版在兩項門檻相等時可試用。49.99 Mbps 或 3.201 秒均不通過。

## 自動驗證

基準為 `main` 的 `042abb0`，前版標籤為 `c1ec359`。本次使用工作區 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）、npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`）及封存用 Python 3.12.16（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe`）。只調整當次程序 PATH。完整測試使用可建立 Windows 檔案連結及執行 Shell 啟動器的環境。

正式測試 18 套共 **2,871 案**、**170 條**[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)和 **132 個完整腳本案例**均通過。較前版增加 39 個正式案例、4 條業務契約及 6 個成品案例。發行檢查使用 `npm run verify` 核對型別、架構、測試、格式、文件、封存、兩次一致建置、語法、校驗與暫存封裝。正式原件另核對五檔、建置清單和 SHA-256。

### 受控案例

| 案例 | 測試與結果 |
| --- | --- |
| P1–P4 | [預估測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v243-seek-prediction.ts)修正前 3 過 2 敗，修正後 5 案通過。分開檢查整筆速度與本文速度、等待只加一次、過期及不完整資料。兩站同規則。 |
| I1–I3 | [主方案與請求](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v241-seek-route.ts)修正前 3 過 1 敗，修正後 4 案通過。不同簽名、未接受的替代方案均不能授權。保留網站重試。 |
| B1–B2 | 原站足速時要求至少十秒且十次有效進度。2× 的 24 秒影片緩衝剛好可播 12 秒，經 500 ms 剩 11.5 秒即不再新取樣。準備中過期只撤銷取樣，仍合法的原網址可送出。無站方請求、清單未列、固定或禁止均不補樣本。 |
| B3–B4 | 1×、2× 分測 Fetch 與 XHR，已有 0、1、2 筆分別只補 2、1、0 筆。並行仍走主方案，等待成功保存才續。失敗或切換倍速不重領額度，切回原倍率須有新採樣。已送出的下載自然結束。原站不足時保留前版路徑。 |
| R1–R2 | [兩項優勢與近期實傳](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/v227-completion.ts)按同分組、同計時方式、五分鐘內各兩筆以上、每筆至少 64 KiB 核對。排除重複識別碼、探測及失效證據。 |
| R3–R5 | 多站選擇預估最短者，平手依原次序。音訊、預覽及小段不消耗試用。緩衝內或已在傳輸時不補發。100 ms 內仍可試用。優勢消失就不沿用，保留 30 秒換站、60 秒回切邊界。 |
| D1–D3 | 只有直接完整 206、正確單一區間且已保存的交付才可提交。涵蓋標頭、位移、截斷、重導、逾時、失敗、取消、保存失效、換網、換片、換畫質、換核心、新拖曳與停用。沿用 Fetch 單一讀取器和原生取消原因，XHR 重用、中止、逾時與重入依原有契約核對。 |
| H1–H2 | 同一拖曳第一筆合格請求即使用比較機會，即使原站未改派，後來才取得快站紀錄也不得再認領本次重試。相同完整區間、縮小區間、原請求未完及取消均未追加下載。新手勢可獨立判定。 |

[完整腳本](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/v240-cases.mts)以 v2.4.2 正式原件重播六個穩定順播案例，六案都未保留應補足的備站請求。v2.4.3 共 30 個選路案例通過。新增案例由合成宿主實際送出 128 KiB 區間，原站 100 ms、備站 50 ms，回應等待各 5 ms。一般起播量測單獨記數，進度未穩時用主方案，穩定後只保留站方指定的兩筆備站，再回到主方案。

放開後 42、58、408 ms 三筆網站請求依序代表首段、並行片段和後續片段。可信成功案三筆完整，依序送往備站、原站、備站。取消案首段取消，其餘兩筆完整，重送原區間仍用原站。不可信案三筆都在原站。沒有追加探測、另發請求、主動取消或改變位置與倍速。

### 估時模型獨立對照

校準與獨立驗證各 1,400 組合成資料。每組以兩個倍速分測，每種情境各 100 組 XHR、100 組 Fetch。固定每站 12 筆資料先選路，再比對兩站第 13 筆模擬結果。基準與修正模型共用新版的選路門檻，以隔離估時差異。誤換指選了備站但實際未達兩項優勢或供片不足，漏換指實際符合卻留在原站。只有模擬同時知道兩站結果。這些對照獨立於正式測試。

**XHR 原站降速的低估 P90 由 4,285 降至 3,726 ms，大段降速由 9,702 降至 7,230 ms。** 只參照近期低值與連降趨勢時，大段降速為 7,719 ms。加入相近大小的成功分段後再改善，兩個倍速的穩定場景尾端誤差及誤換均未增加。代價是回升時每百組多一次誤換，2× 回升絕對誤差 P90 增加 157 ms。備站降速時各少一次誤換。首次無預兆突降沒有改善。

下表為 XHR **實際選中的路線**，時間單位為毫秒。每格由基準指向修正值，只有一組數字表示相同。分位數按排序後向上取整的順位計算。

| 情境 | 低估中位數／P90 | 絕對誤差中位數／P90 | 誤換／漏換次數 |
| --- | --- | --- | --- |
| 穩速 1× | 0／22 | 19／75 | 1／3 |
| 穩速 2× | 0／32 | 22／101 | 0／8 |
| 首次突降 1× | 6／1567 | 29／1567 | 0／27 |
| 首次突降 2× | 31／2477 | 106／2477 | 1／14 |
| 原站降速 1× | 0／426 | 23／426 | 1／9 |
| 原站降速 2× | 0／3594 → 0／2447 | 36／3594 → 36／2728 | 1／7 |
| 原站回升 1× | 0／18 | 28／202 → 28／172 | 28／1 → 29／1 |
| 原站回升 2× | 0／7 | 38／1497 → 38／1654 | 15／2 → 16／2 |
| 備站降速 1× | 0／361 | 31／361 → 30／361 | 10／0 → 9／0 |
| 備站降速 2× | 0／361 | 30／361 → 29／361 | 12／0 → 11／0 |
| 大段降速 1× | 1／3977 → 1／2484 | 83／3977 → 82／2484 | 0／18 → 0／17 |
| 大段降速 2× | 63／7484 → 57／5564 | 119／7484 → 110／5564 | 0／12 |
| 大段穩速 1× | 0／56 | 43／160 | 1／12 |
| 大段穩速 2× | 0／41 | 56／225 | 1／12 |

Fetch 完成交付時間受下游讀取影響，不能單憑時間判斷網路降速。兩站均沿用基準估算，全部合成 Fetch 對照的誤差與選路數量不變。完整模型和限制見[架構說明](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/ARCHITECTURE.md#一般停滯與操作所有權)。

## 安全差異

人工核對 [RouteCoordinator](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/routing/route-coordinator.ts) 的主方案、取樣、派送及結果保存。沿用 [SignedRouteVault 精確授權](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md#網路權限)。無新端點、權限、持久化欄位或獨立網址索引。站方備站只按原網址和原區間派送，授權撤銷時仍拒派。MPD 臨時派送不增加故障歸因、提前重試或恢復權利。

既有 XHR 提前重試排除尋位或零緩衝。歷史 20,165,712 bytes 請求中止後另見 1,300,013 bytes 請求，無法證明是同一完整區間。沒有可安全沿用的第二次試用權，因此未啟用中途切站，不跨站拼接、不強迫取消、不自行重送。正常後續下載不列為救援。

依使用者指示，Daybreak 與 Codex Security 掃描維持停止。人工核對與自動測試不代表已完成安全掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.2 五項原件合計 853,722 bytes，已核對原標籤及四列校驗。[公開封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.2-2026-12-25.tar.gz)為 199,618 bytes，SHA-256 為 `4caa1824078d0cfc79e4a323bf32c2dfd08cdacd9e11a5175f9659598f20ca64`。25 個公開包的 647 個內容檔與 25 份索引已獨立還原核對。含安裝實測的[前版完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)共 32,919 bytes，已逐位元組追加保存。封裝快照截至發行前，後續交付見[現行驗收報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md)。

### v2.4.3 公開交付核對（2026-12-25）

[正式 Release](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.3) 於 15:43:50（Asia/Taipei）發布為 latest，無草稿或預發行標記。交付時遠端 main 與標籤 v2.4.3 同指向 [47bce68](https://github.com/YUIAOI7592/BiliCDN_TW/commit/47bce684d23670437d173d0c93db2da13fa015d6)。唯一附件為 `BiliCDN_TW.user.js`。匿名[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，版本 2.4.3，730,826 bytes，SHA-256 為 `0297978b713e30aee08bace834260fafd9fbbf91564124b961c0a690c6e29700`。已確認 GitHub 附件摘要、標籤內的原件、建置與封裝一致，公開下載與封裝原件逐位元組相同。

兩輪 `npm run verify` 均通過，第二輪涵蓋正式封裝及其保護登記。每輪通過 2,871 個正式案例、170 條業務契約與 132 個成品案例。另直接以正式成品和指定雜湊執行 132 案，全數通過。無失敗、取消、略過或待辦。`git diff --check` 通過。文件檢查保留七個不可改寫的歷史斷鏈，未查閱私有證據，也未逐一連線檢查外部連結。

## 來源隔離與實際安裝

本版已核對本機原生傳輸契約、合成宿主中的完整成品，以及 [Tampermonkey 實際載入與播放](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v243-iab-r1)。瀏覽器來源隔離未執行。不同環境與版本的結果分開判定。

效益驗收須可安全切換及還原版本，在同片、同畫質、同區間分別取得 1× 和 2× 各緩衝外 20 對、緩衝內 5 對。兩種倍速都須達到緩衝外等待中位數改善至少 100 毫秒、P90 不惡化且緩衝內零補發。未完成配對時維持證據不足。若不能安全切版、隔離學習及還原至新版，配對列未執行，保留可獨立核對的新版結果。超過十秒仍未恢復列失敗，不能當成十秒完成。

<a name="v243-iab-r1"></a>

### v2.4.3 安裝與實站驗收（2026-12-25）

**兩次緩衝外拖曳各補發一次，1× 約 4.00 秒、2× 約 5.80 秒確認恢復。** 兩次都未進入比速，首段下載占等待時間約 87% 和 93%。這次能確認 100 毫秒機制有動作，尚無法證明智慧選路縮短了等待。

#### 版本與測試條件

基準 `5c09525`，工作樹乾淨。使用者回報已更新後直接查證，未重裝。16:03:08 至 16:16:02（Asia/Taipei），Codex 內建瀏覽器與 Tampermonkey，單一自有分頁、新文件。沿用歷史問題片 BV1tFZZBQE57 P1，Auto 實際為 3840 × 2160。導覽後對真正媒體靜音，16:03:49.156 讀回，起播後再核對。確認前的區間不計入，未宣稱從導覽起全程無聲。未換片、指定畫質、故障注入、另外下載分段或改動帳戶與瀏覽器設定。

**I-ID 本體及指定接線 PASS。** 從載入的 Tampermonkey 包裝中分離完整本體。測試前後均符合正式產物 730,826 bytes 與上列 SHA-256。Fetch 及 XHR 的 `open`、`setRequestHeader`、`send`、`abort` 五個入口均指向該腳本。文件的四種指標事件及影片的七種播放事件監聽前後仍在，結束時文件多一個播放按鈕監聽。實際追到指標放開、尋位及 Fetch，未據此判定 XHR 交付、管理器保存副本、全域單一實例或真正背景行為。

#### 順播連續性

每個倍速各一次 60 秒，約每 250 毫秒取樣，兩段均為同一媒體、各 242 筆。未見連續兩秒無進度、非手動尋位、意外暫停、倍速改變、媒體錯誤或重載。下表最低可播時間已按當下倍速折算。

| 案例 | 開始時間 | 影片位置（秒） | 前進 | 最低可播 | 最長取樣間隔 | 掉幀／總幀增量 | 連續性 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| I-P1 · 1× | 16:07:05.000 | 1389.46 → 1449.46 | 60.00 秒 | 69.50 秒 | 252.4 ms | 0／3,597 | PASS |
| I-P2 · 2× | 16:11:05.804 | 2549.58 → 2669.59 | 120.01 秒 | 7.78 秒 | 258.8 ms | 793／7,193 | PASS |

**2× 掉幀率 11.02%。** 播放進度連續仍可能看見畫面不順。本輪未區分解碼、呈現、排程或量測負擔，不能以緩衝仍有餘量直接歸因。先前順播大幅跳位的失敗紀錄保留。

#### 拖曳落點與恢復

各倍率先拖至連續緩衝中點附近，再分別拖到影片的 65% 與 35%。四次都確認命中進度條，有可信按下、放開及原生尋位。以放開為零點，觀察十秒，約每 50 毫秒取樣。原生 `seeked` 後，播放位置與呈現幀連續兩次都前進才算恢復。緩衝內要求零補發，外部至多一次。判定限於首次落點、補發次數及十秒內恢復。

| 案例 | 放開時間 | 當時緩衝 → 首次落點（秒） | 合成尋位 | seeked | 首次前進 | 確認恢復 | 結果 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| I-S1i · 1× 內 | 16:09:34.713 | 1440.44–1520.52 → 1482.82 | 0 次 | 168.2 ms | 200.1 ms | 250.1 ms | PASS |
| I-S1o · 1× 外 | 16:09:58.477 | 1485.49–1565.57 → 2543.16 | 1 次 | 3,875.5 ms | 3,950.1 ms | 4,000.7 ms | PASS |
| I-S2i · 2× 內 | 16:14:29.336 | 2660.66–2740.75 → 2703.31 | 0 次 | 252.4 ms | 300.2 ms | 350.6 ms | PASS |
| I-S2o · 2× 外 | 16:14:48.503 | 2700.70–2795.80 → 1366.84 | 1 次 | 5,694.6 ms | 5,751.1 ms | 5,801.3 ms | PASS |

I-S2o 在 5,419.1 毫秒另見一次原生 `seeking`，位置從 1366.84 前移到 1367.34 秒。當時仍在尋位，5,451.8 毫秒未見緩衝，5,500.1 毫秒已有涵蓋落點的緩衝。這次半秒位移發生在長等待期間，與 107.8 毫秒的合成事件分開記錄。未取得寫入來源，不能併入順播的大幅跳位或歸因於腳本。

#### 緩衝外首段傳輸

[補發與選路分別檢查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/playback/recovery-controller.ts#L156-L198)。兩次皆為可補發、不可選路。從首次原生尋位至合成尋位，1× 經過 103.7 毫秒，2× 經過 102.1 毫秒。下表全以放開為起點，單位為毫秒。網路完成指 Network 的下載結束，與腳本讀完、播放器恢復分開。

| 倍速 | 原生尋位 | 補發一次 | 送出 | 標頭 | 首筆資料 | 下載結束 | 資料量（bytes） |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1× | 8.7 | 112.4 | 113.75 | 168.03 | 168.69 | 3,608.33 | 12,671,802 |
| 2× | 5.7 | 107.8 | 109.12 | 212.93 | 344.10 | 5,491.44 | 20,165,712 |

兩筆 Fetch 均取得 206。送出至下載結束分別為 3.495 和 5.382 秒，約為 29.01 和 29.97 Mbps。2× 首段多約 59% 資料，兩次等待的差距主要出現在下載階段。兩個落點不同，這項觀察無法分離倍速、片段和路線的影響。1× 首段有精確影片歸屬，3,617.6 毫秒讀完並記為成功。2× 首段與先前影片的資源路徑相同，但主機不同，腳本無法確認歸屬，5,492.4 毫秒讀完判為 `ignore`。不能靠路徑相同授予改派權，也不能將該筆計入備站速度。

#### 本輪未發生智慧改派的原因

- **I-R 選路。** 兩個緩衝外窗口都未送出選路意圖。2× 放開與原生尋位時分別讀到分組開啟、沒有有效分組、無選路資格，仍可在安靜時補發。[入口](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/entry.ts#L85-L95)要求當下有有效分組才取得選路權。1× 未設這個分組觀察點，只能確認無選路資格，不能套用 2× 的原因。
- **網路分組。** 2× 順播的 48 次保存均見偏好開啟、無有效分組。[建立分組](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/state/network-store.ts#L130-L165)還需要可讀設定、共用鎖及有效代號。[查詢](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/measurement/network-detection.ts#L23-L83)受播放通知、五分鐘間隔與三秒期限約束。啟動時沒有完整查詢紀錄，頁面保留的 300 筆資源時序沒看到該請求，無法判定是否發送、逾時或未取得合格回應。
- **主機鎖定。** 六個窗口內 147 筆媒體 Fetch 決策均為 `host-locked`，兩次首段都走[鎖定時的原線放行](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/route-coordinator.ts#L1903-L1909)。這項串流保護與使用者固定主機設定及分組狀態分開。[程式](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/transport-result.ts#L127-L138)在內建主機改寫請求收到 403 後，須再通過[當前決策檢查且不屬拖曳試用](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/route-coordinator.ts#L2939-L2945)才建立這種鎖。本輪開始觀察時已鎖定，未直接錄得最初觸發請求。
- **I-B 順播取樣。** 1× 和 2× 分別有 12 和 24 筆影片、相同筆數的音訊 206 成功並提交。兩段各 60 次播放監測均未向選路提供穩定播放資料。2× 的 24 筆影片雖與方案同站，請求的決策識別碼均與主方案不同，未通過[目前方案檢查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/route-coordinator.ts#L600-L615)。播放器工作階段尚無已確認的影片表示，與[最近請求的表示不符](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/playback/player-monitor.ts#L300-L328)。即使畫面持續前進，也不能滿足[足速時自動累積備站紀錄的條件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/route-coordinator.ts#L4215-L4226)。本版[保留已接受的主方案](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.3/src-v2/application/routing/route-coordinator.ts#L499-L511)有前提，不能把同站的一次放行當成已確認的主方案。
- **I-H 重送。** 2× 緩衝內拖曳沒有補發，仍見三筆影片請求收到 200 後中止，腳本均忽略。第三筆隨後由另一主機傳回同路徑、同區間的 4,617,038 bytes，狀態 206。該次換站未經腳本比速，沒有試用或升為主站的紀錄。未見資料事件不能證明中止沒有成本。尚無足夠證據評估下載中途改派，本版維持站方重試。

#### 證據限制及清理

- **效益證據不足。** 本輪未出現合格的備站取樣、智慧試用或成功沿用。兩次都沒有執行速度比較，無從判定估時偏差。I-AB 未執行，目前環境沒有確認能同時切換完整本體、隔離學習並還原的方式。前版 2× 超時仍為 FAIL，不能和本次單筆合併計算改善。
- **觀察範圍。** 頁內單調時鐘記錄媒體和操作，CDP Network 以各請求的時鐘對齊，持續時間按單調時間差計算。六個窗口內未見事件或樣本截斷，最長 Network 排空間隔 475 毫秒。只在暫停時補充不暫停執行的觀察點，分組及方案核對從 2× 開始。窗口前後及尚未結束的下載不補算，觀察本身可能影響時序。
- **E 清理 PASS。** 同一媒體還原至 1367.00 秒和 1×，確認靜音、暫停、已結束尋位且無錯誤。移除自有監聽、計時器、觀察器、暫存資料及 42 個觀察點，釋放除錯物件、停用網路與除錯觀察，關閉並確認測試分頁已移除。未重跑窗口。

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

## v2.4.4 完整正文保存（2026-12-25）

# BiliCDN_TW v2.4.4 完整驗證報告

## 驗收結論

**v2.4.4 已正式發布並通過公開下載核對。** [更新後實測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v244-iab-r1)確認載入新版。1× 和 2× 順播均未見兩秒停滯，四次拖曳均在十秒內恢復。2× 有 10.82% 掉幀。兩次外拖的影片來源都未取得精確匹配，未進入比速。

**已用前版正式腳本分別重現兩個阻礙。** 即使有有效分組，內建站回傳 403 後，原線四筆成功仍停在 0／2。沒有 403 但缺少分組時，主站可以確認，卻用不到備站。新版只讓精確符合選定原線的請求參與主站確認，移除分組條件，按需安排一般健康測速。

**實站提速仍需配對。** [前版實站](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)只觀察到鎖定後的結果，沒有捕捉到首次鎖定。1× 與 2× 各次約 4.00 與 5.80 秒的等待不可視為對照組。保留 [v2.4.2 的 2× 外拖超時 FAIL](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)、[站方非手動跳位限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及掉幀觀察。本次未新增下載中途強制切站、重播或拼接。

## 自動驗證

基準為 main 的 `9ec7ec8`，前版標籤為 `47bce68`。使用工作區 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）、npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`）及封存用 Python 3.12.16（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe`）。只調整當次程序 PATH。初次工具基準在沙箱內的 Windows 子程序退出碼為 3221225794，獨立重驗 337 案通過，完整測試使用可正常啟動子程序的環境。

18 套共 **2,888 個正式案例**、**171 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)** 及 **146 個[成品案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/v240-cases.mts)**。發行前及封裝登記後的 `npm run verify` 均通過，涵蓋型別、架構、正式套件、格式、文件、封存、兩次建置、語法、校驗和暫存封裝。正式封裝另核對五個檔案及保護登記，並以正式腳本獨立通過 146 個成品案例。快照不預判公開下載或實站結果。

### 功能盤點與整合

| 功能與狀態所有者 | 採用的調整與保留理由 |
| --- | --- |
| 播放資訊與來源 | Vault 保留精確來源及主備角色，網頁提示、舊簽名與同路徑不增加授權。播放器清單與可信 API 分開驗證 |
| 選路與傳輸 | 由 RouteCoordinator 提交主方案，傳輸與選路共用四種臨時派送分類。一次排名只估一次原站，保存後重算。Fetch 單讀取器與 XHR 取消、重用維持獨立 |
| 速度與偏好 | EvidenceStore 管理共用速度，移除地區查詢、分組訂閱和控制中心開關。清除紀錄才處理舊鍵。偵測到連線改變時撤銷晚到工作的資格 |
| 量測與恢復 | MeasurementController 依需求探索，隔離重驗與慢速救援有不同觸發條件。RecoveryController 保留 100 毫秒喚醒與既有重載上限 |
| 緩衝、提早重試與網站操作 | 保留 Auto、240 MB 總預算、60 MB 額外預取、原生取消及網站重試。手動設定與停用優先。鍵盤、可見性與 WebRTC 處理各有獨立用途，未併入選路 |
| 建置、測試與交付 | 正式入口與舊版隔離，替換已撤除功能的契約，保留獨立對照、成品宿主、封存及安裝核對 |

### 受控案例

固定 v2.4.3 正式成品（SHA-256 `0297978b713e30aee08bace834260fafd9fbbf91564124b961c0a690c6e29700`），原有 132 案通過。另以相同內容的 API 資訊控制分組查詢，當前 720p 走播放器清單。2×、三站、每段 128 KiB、首筆由起播測速選出的內建站處理。之後由網站送原線和兩筆明列備站，最後拖曳並檢查下一筆。伺服器回應與傳輸時間均為模擬值。

| 前版分組 | 首筆結果 | 主站 | 兩筆網站備站 | 外拖與後續 |
| --- | --- | --- | --- | --- |
| 有效 | 206 | 已確認內建站 | 均送備站 | 試用並沿用備站 |
| 缺失 | 206 | 已確認內建站 | 被導回內建站 | 留在內建站 |
| 有效 | 403 | 四筆成功後仍 0／2 | 被導回原線 | 留在原線 |
| 缺失 | 403 | 四筆成功後仍 0／2 | 被導回原線 | 留在原線 |

- **原線與備站。** 修正前，鎖定後每筆精確原線都取得新的放行識別碼。修正後兩筆完整交付可確認主站。網站自行選擇的合法備站可用 Fetch 或 XHR 原樣派送，遭拒配對仍排除，鎖定資源不主動換站。若原線失效或被禁止，不能自動生成另一目標。單次別名放行不能取代有效方案。
- **錯誤區間與重驗。** 實際重現同長度、不同起點的 206 被多記一筆。修正後兩種傳輸均拒絕這筆速度。取消、截斷、轉址、停用、過期授權、重連、換片及過時世代均有反例。另重現隔離剛到期時備站成功會清掉重驗需求，改為保存前及鎖內都檢查。
- **比速及沿用。** 未鎖定時，備站零筆或一筆不試用。原站和備站各有兩筆合格實傳、速度及完成時間門檻分別達 25% 和 20% 才試用。1×、2× 在交付中改變內容、授權、倍速或連線後，不採用舊結果。維持緩衝內零補發和原有冷卻限制。
- **按需測速。** [量測控制器測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/routing/measurement/v2213-health-controller.ts)的三組反例原先都測三站。已有足速備站改為零站，另有一站到期只重驗一站，第一站足速也只測一站。主站足速、備站過期、受禁或隔離不能冒充可用備援。維持每十分鐘最多三站和慢速救援上限。此為請求數對照，不能外推實站流量。
- **資料與設定。** [共用紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/state/v244-shared.ts)驗證舊開關兩種值、歷史保留、影音分離、寫入未確認、清除失敗與重連。全新安裝不建立舊鍵，無地區查詢。即使資料修訂相符，也必須讀回實際成功樣本才確認保存。未收到換線通知時，仍可能短暫採用舊速度。

<a name="估時模型獨立對照"></a>

前版的[估時模型獨立對照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)按原版本保存。本版沒有重新校準公式，原站共用計算只限當次候選比較。

## 安全差異

人工核對[精確來源](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/state/signed-route-vault.ts)、[主站判定](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/src-v2/application/routing/route-coordinator.ts)、派送前檢查、寫入及取消。無新增端點、持久化鍵、外部依賴、額外下載或獨立授權索引。備站放行不授予故障處置或恢復權，音訊不納入影片學習。依[信任邊界](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md#網路權限)保留固定主機、黑名單與原生來源限制。依使用者指示維持 Daybreak 及 Codex Security 掃描停止，人工核對不等同掃描。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.3 五份原件共 862,762 bytes，已核對 Git 標籤、四列校驗及保護登記。[公開封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.3-2026-12-25.tar.gz)共 202,580 bytes，SHA-256 `527cc79fcefd05d1fd48381c732d0f948f1a2b04e6abbdb7825d7d520e3a81c6`。26 個公開包合計 652 個內容檔及 26 份索引已獨立還原核對。包含上次安裝實測的[完整正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)共 38,496 bytes，逐位元組追加保存。封裝快照截至發行前，公開交付與安裝後續見[現行報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md)。

### v2.4.4 公開交付核對（2026-12-25）

**通過。** 17:22:11（Asia/Taipei）發布 [v2.4.4 正式版](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.4)。發布時遠端 main 及標籤均指向 [`1f64679`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/1f64679239d0ad83ad5a1e4ccd6e932a7f401a01)。GitHub latest 為此正式版，唯一附件 `BiliCDN_TW.user.js` 共 718,468 bytes，較 v2.4.3 減少 12,358 bytes。

[公開更新入口](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)匿名下載回應 HTTP 200，腳本版本為 2.4.4。下載內容與建置、正式封裝及標籤中的腳本逐位元組相同，SHA-256 `0e1638be2fb92d57e0b8e72de4a8a0a77b9f228a910099c6326956d33f7b01c0` 也與 GitHub 附件摘要相符。

## 來源隔離與實際安裝

### v2.4.4 更新查證（2026-12-25）

**I-update 未完成，I-ID 查得前版。** 17:22:39 至 17:25:38（Asia/Taipei），以乾淨的 `1f64679` 為基準。Codex 內建瀏覽器開啟公開更新入口後，僅見 Tampermonkey 安裝中繼頁。可操作的分頁及對話框均未出現確認按鈕。沿用同一分頁開啟 BV1tFZZBQE57 P1，在新文件中分離出 Tampermonkey 載入的完整本體，版本為 **2.4.3**，730,826 bytes，SHA-256 與上列前版成品一致。未查證管理器保存副本。

17:25:14.588 讀回真實媒體已靜音、暫停，確認前不列入播放驗收。移除靜音監聽與觀察器，關閉除錯，重查仍靜音暫停後關閉自有分頁。沒有在前版啟動播放或拖曳窗口。

**首次查證時新版接線、選路、順播、拖曳及效益配對均未執行。** 當時無法透過管理器確認更新或安全切版。成品宿主與正式安裝分別判定。瀏覽器來源隔離未執行。

### 實站驗收條件

確認新版載入後，沿用 BV1tFZZBQE57 P1、Auto、1× 及 2× 各 60 秒順播與各一次緩衝內外拖曳。分別記錄派送、完整交付、沿用、恢復及未觸發原因。超過十秒未恢復列失敗，不按十秒完成計算。

等待效益只有在可安全切版、隔離學習並還原時配對。同片、同畫質、同區間，每倍速各緩衝外 20 對、緩衝內 5 對。兩個倍速都須緩衝外中位等待至少縮短 100 毫秒、P90 不惡化、緩衝內零補發。條件不足時配對列未執行，個別恢復不代表提速。

<a name="v244-iab-r1"></a>

### v2.4.4 安裝與實站驗收（2026-12-25）

**1× 和 2× 外拖在 1.19 秒及 4.29 秒恢復。兩次都沒有比速。** 腳本接受了兩次選路意圖，首筆影片請求卻都只有路徑提示，因而放行網站原請求。2× 的首段有 20,165,712 bytes，傳輸占恢復等待的 93.4%。單次等待不作跨版效益比較。

#### 版本、範圍與取證

- **I-ID 本體與指定接線 PASS。** 使用者回報更新後直接查證。基準 `3334f38`，工作樹乾淨。18:48:05 至 18:57:23（Asia/Taipei），Codex 內建瀏覽器與 Tampermonkey，單一自有分頁。從新文件的包裝中分離完整腳本，測試前後皆為 v2.4.4、718,468 bytes，SHA-256 均與上列公開成品相符。Fetch 與 XHR 的 open、setRequestHeader、send、abort 五個入口、文件的四種指標事件和影片的七種播放事件監聽都指向本體。另觀察到 Fetch、按下、放開、尋位及完成處理。未據此認定管理器保存副本、全域唯一實例、XHR 交付或真正背景。
- **樣片與操作。** BV1tFZZBQE57 P1，Auto 實際為 3840 × 2160。導覽後立即靜音，18:50:22.921 讀回真實媒體靜音暫停，起播後再核對。確認前不列入驗收。沒有切前景、換片、指定畫質、故障注入、另行下載或修改帳戶與瀏覽器設定。
- **起播時序 INVALID。** 導覽前已啟用 Network，18:50:33 及 18:50:45 讀取時出現截斷，初期產品觀察點也未取得完整紀錄。不能重建首次主方案、首次 403 或確認成功的時點。進入計時前已校準觀察點。兩段順播及四次拖曳未出現截斷，清理期間另一次截斷不納入計時。未觀察到可歸因的影片 403，實站鎖定後的主站確認與備站例外列證據不足。音訊進入鎖定分支只代表音訊。

#### 順播連續性

I-P1、I-P2 各一次，真實媒體未更換。兩段均無連續兩秒無進度、非手動尋位、非預期暫停、倍速改變、媒體錯誤或重載，**順播連續性 PASS**。最低可播時間已按當下倍速折算。

| 倍速與起始時間 | 實測秒數 | 樣本數／最長間隔 | 媒體前進 | 最低可播 | 掉幀／總幀增量 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1× 18:52:18 | 60.005 | 242／255 ms | 59.49 秒 | 67.01 秒 | 0／3,847 |
| 2× 18:54:55 | 60.005 | 242／259 ms | 119.94 秒 | 29.54 秒 | 778／7,191（10.82%） |

**2× 仍有掉幀。** 只確認這段有可播緩衝且時間持續前進。沒有分離解碼、呈現、排程與觀察工具成本。舊版非手動跳位失敗及修復限制保留。

#### 拖曳與首段下載

四案均在可見進度條以可信指標輸入操作，按下確認腳本進入拖曳，放開後觀察十秒。表內時間均為放開後的毫秒數。每約 40 毫秒取樣，最大間隔 88 毫秒。以原生 seeked 後位置和呈現幀連續兩次前進確認恢復，**四案恢復均 PASS**。進度條約每像素 5.52 秒，判定以實際落點和當次緩衝為準。

| 案例與放開時間 | 放開前所在緩衝（秒） | 目標 → 實際（秒） | 原生尋位 | 補發 | seeked | 確認恢復 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| I-S1i 18:53:22 | 1415.43–1505.51 | 1460.47 → 1455.20 | 5 | 無 | 486 | 586 |
| I-S1o 18:54:15 | 1490.49–1580.59 | 2541.50 → 2537.63 | 6 | 128 | 1,134 | 1,188 |
| I-S2i 18:56:01 | 2670.67–2775.78 | 2723.23 → 2719.88 | 4 | 無 | 410 | 499 |
| I-S2o 18:56:18 | 2720.72–2805.81 | 1368.50 → 1366.84 | 5 | 無 | 4,198 | 4,289 |

| 外拖首段 | 送出 | 首筆資料 | 下載結束 | 請求耗時 | 206 實收／預期 bytes | 占確認等待 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1× | 129 | 約 382 | 約 933 | 804 | 2,021,402／2,021,402 | 67.7% |
| 2× | 44 | 約 490 | 約 4,049 | 4,005 | 20,165,712／20,165,712 | 93.4% |

送出依 Network 牆鐘對齊文件時間原點，首筆正長度 dataReceived 及下載結束以請求內單調時差換算，分項四捨五入。用資源時序、網站清單與請求長度交叉核對影音，未單憑回應的媒體類型判斷。

**100 毫秒檢查。** 兩次緩衝內均無補發。1× 外拖具備補發資格，觀察到一次腳本派發及一次非原生 seeking。2× 外拖放開時前一筆傳輸仍在進行，腳本記到可選路、不可補發，前筆在放開後約 23 毫秒終止。新影片請求在 44 毫秒已送出，沒有重複補發。這符合[傳輸活動檢查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/adapters/transport/media-activity.ts#L36)和[分開處理補發與選路](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/application/playback/recovery-controller.ts#L156)的設計。

#### I-R 選路與來源限制

| 倍速 | 接收外拖選路意圖 | 精確符合的首段機會 | 實際比速 | 試用派送 | 試用完整交付 | 試用後沿用 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1× | 1 | 0 | 0 | 0 | 0 | 0 |
| 2× | 1 | 0 | 0 | 0 | 0 | 0 |

- **兩次外拖都在比速前停止。** 放開後約 8 與 6 毫秒接受選路意圖。兩次首段皆為 `weak / path-hint`，走 `unattributed-original-no-preflight`，原請求完成。兩次十秒窗口分別觀察到 5、15 筆同樣的弱匹配。順播時 1× 有 12 筆未歸因原請求，2× 有 24 筆影片弱匹配。沒有合格機會，不計觸發率。自然試用及沿用列證據不足。
- **定位到主機未列入精確索引。** 網站頁面這組 4K 視訊資料列出一個主來源及五個備站。兩次首段均精確對應這組的網址，主機與較早觀察到的網站備站相同。2× 首段在腳本索引中有四筆路徑相同的資料，主機全不同於請求，其中三筆查詢部分相同。[Vault 比對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/state/signed-route-vault.ts#L338)只能給出路徑提示，[選路控制器](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/application/routing/route-coordinator.ts#L1929)不據此改派。網站資料只能協助辨識，不能直接增加授權。沒有取得當時播放器送入的完整排序，無法斷言該主機必在第五或第六位。
- **離線順序對照 PASS。** [播放器清單](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/adapters/player/player-media.ts#L129)僅讀取前四個原始位置，[每組精確來源上限](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.4/src-v2/domain/source-admission.ts#L3)為四。沿用工作區 Node 24.24.0，以同路徑、六個不同合成主機串接清單複製與 Vault 登記。第五及第六筆只得路徑提示。只交換第四與第六筆，原第六筆取得精確備站資格，原第四筆降為路徑提示，舊身分撤銷。此限制在 v2.4.3 已存在。對照證明上限可以造成此現象，沒有證實實站兩份清單的先後順序相同。
- **I-AB 未執行。** 本次無安全切版、隔離學習並還原版本的條件。兩次外拖首段大小相差約十倍，不能用兩次等待判定倍速影響或跨版提速。

**E 清理 PASS。** 回到原進度 1375.001 秒及 1×，確認 seeked、暫停並維持靜音。移除 40 個最終觀察點及先前校準點，釋放自有計時器、監聽、觀察器、文件暫存及除錯連線後關閉自有分頁。未重開歷史窗口。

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

## v2.4.5 完整正文保存（2026-12-25）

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

## v2.4.6 完整正文保存（2026-12-26）

# BiliCDN_TW v2.4.6 完整驗證報告

## 驗收結論

**[v2.4.6 已正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.6)，公開更新網址已核驗。**

**播放流程簡化已通過來源測試與成品案例。** 起播測速可以讓路給尋位，冷起播備援只保留一個重載期限，短暫前進不再誤用重載名額。單一站點被拒、設定異動及換片時，限制只套用到符合條件的請求。停用、禁止規則、嚴格固定、重試次數和來源授權仍然生效。

[安裝後實站驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v246-iab-r1)確認 1×、2× 緩衝外拖曳分別在 0.92 秒和 0.98 秒恢復，2× 順播掉幀 10.82%。下方「受控案例」的時間來自模擬時鐘。保留[既有的 2× 非手動跳位調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及[緩衝外超時紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。本次未改動站方校正位置的行為。

## 自動驗證

開發起點為 main 的 `028f5ed`。工作區使用 Node 24.24.0（`C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`）和 npm CLI 11.21.3（`C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`），只調整當次程序 PATH。

型別與 125 個執行期模組的架構檢查通過，沒有循環匯入。18 套共 **2,985 個正式案例**通過，涵蓋 **171 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)**，沒有略過、取消或待辦。Windows 沙箱內五個工具案例受檔案連結及 Shell 啟動限制，改在沙箱外以同一套工具完整執行。發行前以 `npm run verify` 檢查型別、架構、正式測試、格式、文件、公開封存、建置及暫存封裝。

本次新增 13 個[成品案例](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/v240-cases.mts)，並更新[背景測速 F5](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/scripts/testing/artifact/measurement-cases.mts)的送出前取消斷言。用相同測試執行 v2.4.5 正式腳本，13 個新增案例及 1 個 F5 案例未達新預期，其餘 2 個 F5 控制案例通過。v2.4.6 的 **165 個成品案例**全數通過。建置後腳本共 717,103 bytes，SHA-256 `544cf5e0bcf393553a1bb2f3e1cd12f4e20565dcaf870d6962672ed60513a547`。

### 受控案例

| 情境 | 觀察結果 | 同時確認的限制 |
| --- | --- | --- |
| 起播測速未回應，第 100 毫秒尋位並要求下一段 | 兩筆影片請求原在第 3,000 毫秒送出。修正後第 100 毫秒先送新段，再送舊段 | 未再探測或補發事件。一般請求仍共用三秒上限，個別取消互不牽連 |
| 1×、2× 冷起播，首段在第 100 毫秒派送，影格未前進 | 首次重載由第 46 秒回到第 20 秒，備援後等四秒 | 觀察至第 60 秒都只有一次重載。自然恢復或暫停即停止 |
| 1×、2× 先在第 1、2 秒前進，備援後第 10 秒又只前進一次 | 原本至第 60 秒都沒有重載，修正後第 15 秒執行一次 | 保留同段期限與上限，穩定播放不會誤重載 |
| 1×、2× 按下與放開之間剛好有一次播放檢查 | 同一目標仍能匹配，按下後第 34 毫秒送出指定範圍至較快站 | 無新探測、合成事件或倍速與位置改寫。新操作、目標改變及逾期即失效 |
| 等待時同頁切換影片 | 僅內建站時舊影片請求送出零筆 | 允許原生時重查原線。舊 XHR 不能領用新影片或新頁面的重試許可 |
| 僅用內建站，三站依序回傳 403 及兩次網路失敗 | 在第 3、6、11、21、41、61 秒試連其他合法站 | 未使用遭拒配對。嚴格固定只用指定站，原生備站需網站提供完整有效網址 |
| 可信 DASH 主址無法改寫，或兩音軌曾共用同一網址 | 僅內建及固定模式可採用同組合法備址。Dolby、FLAC 分離後經唯一重新輸出可恢復備址角色 | 明文、帳密、非標準埠、未知站和 PCDN 備址不能取得此資格。歸屬有歧義時不推定 |
| 取得測速鎖後、實際派送前頁面隱藏 | 未送出的普通候選可再次參與，仍屬自己的預約才歸還 | 已送出、其他分頁異動或隔離優先認領都不回退。本輪儲存錯誤冷卻十分鐘 |

[恢復與還原測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playback/restore-closed-loop.ts)確認等待播放方法完成不等同實際前進，錯速、錯位與已換播放器均不得冒充恢復。[提前重試測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/transport/up141-retry-transport.ts)確認位元組單位允許大小寫差異，區間仍須完全相同。缺少本文計時的交付不計入速度證明，也不會否決另外兩筆合格交付。原生尋位後 100 毫秒仍在尋位且沒有新分段，才補發一次提醒。

[設定及執行期測試](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/cases/playback/orchestration-runtime-contracts.ts)確認還原預設時，先限制原生來源，儲存完成後發布最終狀態。自動模式兩次有效異動、固定模式一次，命令結束不再清掉剛建立的計畫。固定模式下其他站的偏好、等效預設及順序改變不打斷播放。候選排序每站只讀一次證據，普通 XHR 略過媒體標頭，維護頁略過播放更新快照。未量測 CPU 或掉幀改善。

保留 240 MB 動態緩衝預算、兩站各兩筆合格實傳及選路優勢門檻。跨頁預先開啟的播放資料請求仍需驗證原歸屬。緊急回切仍需離站後的新量測，普通探索不因此增加。這些限制涉及來源身分、額外流量或錯誤切站風險。

## 安全差異

依[網路權限](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md#網路權限)檢查選路、傳輸和量測，對基準 `028f5ed` 的產品來源、工具、測試與版本檔進行 Codex Security 固定差異風險評估。初版發現舊 XHR 可認領當前重試、取消後歸還名額的儲存失敗未進入冷卻。重現後修正，補上同頁換片、跨頁導覽、取鎖前失敗、寫入後失敗及重設後隔離五案。複核的 62 個檔案差異共 214,996 bytes，SHA-256 `38d3bff73f55bda8e561efce36276fbdb3ad5a6355d0cf55ff226f107862ff4a`，已確認兩項問題消除。

複核的十項邊界均有正反案例支持。評估建議可整合，因涉及共用傳輸和跨頁持久狀態，標示需人工審查（`human_review_required`），不適用自動合併。影響範圍大，回歸可能性中等。這次發行前複核未涵蓋安裝和實站。

保持 Fetch 單讀取器與取消原因、XHR 重用、禁用主機與嚴格固定規則。沒有新增端點、執行期依賴、儲存鍵或權限。固定差異評估只涵蓋本次修改，先前取消的 Daybreak 和 Codex Security 全專案掃描維持停止。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.5 五個原件共 843,042 bytes，已完成[公開封存](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.5-2026-12-25.tar.gz)與獨立還原。壓縮包共 196,453 bytes，SHA-256 `1624bbd7f130cdbfbb295001742d490774acd67b6e3ea4021f0ae6523ed9b8d5`。28 個公開包共 662 個內容檔和 28 份索引。[前版完整驗收正文](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v245-完整正文保存2026-12-25)共 26,261 bytes，已追加保存。

### v2.4.6 公開交付核對（2026-12-25）

正式封裝前通過 `npm run verify`。登記原件後，檢查發現公開封存索引缺少本版校驗清單。補登記全部五個原件後，最終 `npm run verify` 通過。正式腳本另外通過 165 個成品案例，133 個建置輸入、兩份文件快照、四列校驗及五個標籤內檔案均已核對。使用者腳本與文件快照保持封裝時的內容。

推送當下，遠端 main 和 v2.4.6 標籤同指向 [`cc05e86`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/cc05e8619e15ce9686249e41682a25cbe6b5fe5c)。[正式版](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.6)於 `2026-12-25T13:32:29Z` 發布，唯一附件為 `BiliCDN_TW.user.js`。[公開 latest 下載](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，版本 2.4.6，共 717,103 bytes，SHA-256 `544cf5e0bcf393553a1bb2f3e1cd12f4e20565dcaf870d6962672ed60513a547`。公開下載逐位元組符合正式檔案，GitHub 附件雜湊一致。本節為發布後追加。

## 來源隔離與實際安裝

發行前只驗證本專案 v2 來源與建置後的完整腳本，使用受控頁面、計時及網路回應。下列實際安裝驗收在發布後獨立執行。

<a name="v246-iab-r1"></a>

### v2.4.6 安裝後播放與拖曳驗收（2026-12-25）

**兩段順播符合連續性要求，四次進度條拖曳都在一秒內確認恢復。** 2× 仍掉幀 10.82%。兩次緩衝外拖曳均取得選路資格，沒有試切備站。這輪每種操作只做一次，不能用來估算長期延遲或改善幅度。

#### 本體與操作環境

I-ID 通過。以乾淨的 main [`3d167b3`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/3d167b3718ce8ad5ae3906404c1c08fd98835f66)、[正式版標籤](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.6)為基準。使用者已更新，直接查證 Codex 內建瀏覽器與 Tampermonkey 的單一自有分頁。從新文件的事件監聽器定位腳本，分離管理器包裝後，測試前後皆為 717,103 bytes 的 v2.4.6，SHA-256 均符合上列發行檔。Fetch、XHR 的 open、setRequestHeader、send、abort，以及文件的四種指標事件與影片的七種播放事件監聽都指向同一本體。未據此認證管理器保存副本、全域唯一實例、真正前背景或 XHR 實際交付。

台北時間 21:36:43 至 21:47:59，沿用 [BV1tFZZBQE57 P1](https://www.bilibili.com/video/BV1tFZZBQE57/)，畫質維持 Auto，實際 3840 × 2160。導覽時 CDP 首次操作遇到文件回應尚未完成，隨即將媒體靜音暫停，21:37:53.778 在同一文件確認靜音並維持。此前不計入驗收。未要求切換前景、改畫質或帳戶設定，也未注入故障。

#### 連續播放

I-P1、I-P2 各一個 60 秒窗口，約每 250 毫秒讀取真實影片。影片時間及畫格持續前進，沒有連續兩秒無進度、非手動尋位、意外暫停、倍率異動或媒體錯誤。最低可播時間已按倍速折算。兩案的**順播連續性 PASS**。

| 案例 | 起始時間 | 實測秒數 | 樣本／最大間隔 | 媒體前進 | 最低可播 | 掉幀／總幀增量 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| I-P1 1× | 21:40:58.791 | 60.0036 | 242／255.5 ms | 59.860 秒 | 68.76 秒 | 0／3,637 |
| I-P2 2× | 21:44:52.797 | 60.0074 | 242／256.5 ms | 119.943 秒 | 32.62 秒 | 778／7,190 |

2× 六段各十秒分別掉了 111、119、120、151、140、137 幀。全段樣本的 `readyState` 均為 4，未見緩衝耗盡。掉幀貫穿整段，解碼、呈現、瀏覽器排程及觀察成本尚未分離。本輪沒有遇到站方非手動跳位，原有失敗紀錄和暫緩決定保留。

#### 拖曳與恢復

可信按下、腳本進入拖曳及放開均有紀錄。進度條 708 像素，每像素約 5.52 秒。落點均在目標一像素範圍內，緩衝內外分類符合實際落點。每次放開後觀察十秒，約每 40 毫秒取樣，最大間隔 89 毫秒。以原生 `seeked` 後媒體位置和呈現幀連續兩次前進確認恢復。四次**拖曳恢復 PASS**。後四欄均為自放開起算的毫秒數。

| 案例 | 放開時間 | 當時所在緩衝（秒） | 目標 → 落點（秒） | seeking | seeked | playing | 確認恢復 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-S1i 1× 內 | 21:43:26.111 | 3255.26–3355.37 | 3319.14 → 3316.32 | 6.9 | 65.6 | 67.1 | 153.9 |
| I-S1o 1× 外 | 21:43:48.026 | 3330.34–3410.02 | 2541.50 → 2537.64 | 7.8 | 818.0 | 819.2 | 920.0 |
| I-S2i 2× 內 | 21:45:59.475 | 2710.71–2805.81 | 2770.24 → 2769.58 | 4.9 | 348.1 | 349.1 | 442.9 |
| I-S2o 2× 外 | 21:46:17.580 | 2800.81–2811.32 | 1368.50 → 1366.85 | 3.7 | 893.4 | 894.5 | 983.7 |

兩次外拖的首筆影片 GET 均精確匹配播放器清單。下表以放開為零點，取 Fetch 完成媒體分類、腳本準備派送、瀏覽器 Network 首見、收到回應及消費端讀完的毫秒數。

| 案例 | 首段 bytes | 進入媒體處理 | 派送 | Network | 收到回應 | 讀完 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I-S1o | 2,021,402 | 331.9 | 334.9 | 335.1 | 444.8 | 616.2 |
| I-S2o | 20,165,712 | 37.0 | 39.3 | 39.5 | 156.5 | 737.9 |

1× 先在放開後 44.1、272.5 毫秒送出音訊，首筆影片在 331.9 毫秒進入媒體處理，約 3 毫秒後派送。2× 首筆影片先送，媒體處理至派送約 2.3 毫秒，派送至讀完約 698.6 毫秒。兩次均未命中起播測速等待。這兩個窗口沒有重現尋位被起播測速延後，也不能認定較早的等待全由網站或網路造成。

#### 尋位補發與選路

以下改以每次可信原生 `seeking` 為零點，單位為毫秒。四次都進入 [100 毫秒計時](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.6/src-v2/application/playback/recovery-controller.ts#L120)。I-S1i 在期限前完成尋位，其餘三次回呼時仍在尋位，但都已送出新的影音分段。[分段紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.6/src-v2/adapters/transport/transport-context.ts#L305)包含音訊，所以 I-S1o 不需等到第一筆影片派送才決定略過。四次略過皆符合預期。

| 案例 | 排定計時 | 首筆影音派送 | 回呼 | seeked | 補發次數 |
| --- | ---: | ---: | ---: | ---: | ---: |
| I-S1i | 0.5 | 6.2（影片） | 已落地，無回呼 | 58.7 | 0 |
| I-S1o | 0.2 | 36.4（音訊） | 100.9 | 810.2 | 0 |
| I-S2i | 0.2 | 4.0（影片） | 106.6 | 343.2 | 0 |
| I-S2o | 0.1 | 35.6（影片） | 105.5 | 889.7 | 0 |

I-R 的兩次外拖都進入[選路比較](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.6/src-v2/application/routing/route-coordinator.ts#L4484)，能建立原站估計。兩次首筆影片都沿用既有 `startup-inconclusive` 決策。派送主機與網站原址不同，只能證明請求有改寫。未觀察到拖曳試切或完成後沿用新站。

- 1× 候選數量的觀察式有誤，該項 INVALID，無法確定排除原因。已在 2× 前修正觀察式，未重跑 1×。
- 2× 原站估速 133.50 Mbps，約為需求的 4.59 倍，該段預估 1,089.5 毫秒。17 次候選評估均未取得[可用的完成時間估計](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.6/src-v2/domain/seek-route.ts#L76)，最後可選數為零。資料不足以逐筆分辨是實傳證據、熔斷狀態或估時輸入所致。這 17 次不能解讀為 17 個不同站點都比原站慢。
- 播放中需實際補發、切換並沿用更快站、起播時遇到拖曳、冷起播與反覆停滯重載等情境未自然出現，實站證據不足。未另行注入故障或追加窗口。

#### 紀錄限制與清理

1× 順播時，腳本內部觀察尚未接通，派送歸因與重載判斷 INVALID。獨立 Network 看到 26 筆媒體請求收到 HTTP 206，其中三筆要求 786,432 bytes，收到回應後被取消，無法確認發起者。此限制不影響真實媒體的進度判斷。

校準後，2× 順播和四個拖曳窗口內新發出的 70 筆影片、70 筆音訊均依要求長度與一毫秒內的派送時點配對，收到 HTTP 206。按請求身分追蹤，消費端均完整讀取，含三筆在各自窗口後完成的請求。1× 外拖另有一筆先前發出的音訊中止，未算入新請求。Network 在校準、2× 順播前和 2× 外拖前的續讀出現截斷，計時窗口內未回報截斷。1× 外拖的末筆請求由消費端確認在放開後 11,792.4 毫秒讀完，外部 Network 的結束事件缺失。

清理通過。還原進度前共記錄 1,401 筆頁內事件，未溢出。撤銷全部紀錄點與 Network、Debugger，保持靜音暫停，還原 1× 和進站時的位置。還原時在原生尋位後 103.2 毫秒另收到一次非原生 `seeking`。當時已移除紀錄點，無從確認來源，未計入播放驗收。已移除採樣、觀察、監聽及暫存狀態，關閉自有分頁。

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

## v2.4.7 完整正文保存（2026-12-26）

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

## v2.4.8 完整正文保存（2026-12-31）

# BiliCDN_TW v2.4.8 完整驗證報告

## 驗收結論

**[v2.4.8 已正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.4.8)。** 發行前驗證及[公開交付核對](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v248-release)均通過。[更新後實站驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v248-iab-r1)確認 1×、2× 順播正常，兩次緩衝外拖曳都觸發 100 毫秒補發。實際切換備站仍缺樣本。

腳本從 15,570 行縮至 15,417 行，減少 153 行（0.98%）。檔案少 6,124 位元組（0.86%），主要來自選路與傳輸。移除未使用的 `GM_deleteValue` 權限和空白頁尾，保留「清除紀錄」、「還原預設」、精確來源授權、影音故障隔離及尋位後 100 毫秒提醒。

[前版完整驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-完整正文保存2026-12-26)保留當時的實站結果。上版未取得停用站顯示和試切樣本。本版未做同條件的速度比較，無法據此判定起播、拖曳或 2× 播放變快。

## 成品統計

同一套建置選項產生單一腳本。直接讀取 [v2.4.7 標籤中的發行檔](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.7/Release/v2.4.7/BiliCDN_TW.user.js) 及本版建置結果，按實體行計入標頭、包裝、註解與空行，最後一個換行不多算一行。兩版各有 103 行空白。未啟用壓縮或修改格式規則。

| 項目 | v2.4.7 | v2.4.8 | 差額 |
| --- | ---: | ---: | ---: |
| `src-v2` 的 127 份 TypeScript，含宣告檔 | 25,466 | 25,283 | −183 行 |
| 正式腳本 | 15,570 | 15,417 | −153 行 |
| UTF-8 位元組 | 716,224 | 710,100 | −6,124 |
| `@grant` 宣告 | 8 | 7 | −1 |
| `.sort()` 呼叫處 | 20 | 16 | −4 |
| `.filter()` 呼叫處 | 77 | 70 | −7 |
| `new Set()` 建立處，含有參數的呼叫 | 66 | 58 | −8 |
| `if` 敘述 | 1,948 | 1,953 | +5 |

後四列按成品的 JavaScript 語法樹統計。單次走訪需要略過不合格的候選、比較優先順序並在找到結果後停止。條件也散布在原生事件和取消分支，沒有為了減少行數而去掉這些檢查。靜態呼叫處數量和每次播放實際執行次數分開解讀。

| 成品區段 | v2.4.7 行數 | v2.4.8 行數 | 行數變化 | 位元組變化 |
| --- | ---: | ---: | ---: | ---: |
| 選路 | 4,324 | 4,203 | −121 | −3,088 |
| Fetch、XHR 與探測適配器 | 2,135 | 2,120 | −15 | −1,313 |
| 播放監測及恢復 | 1,329 | 1,314 | −15 | +1 |
| 播放器適配器 | 1,634 | 1,643 | +9 | −263 |
| 播放清單控制器與適配器 | 729 | 726 | −3 | −663 |
| 量測控制器及助手 | 873 | 875 | +2 | −148 |
| 領域規則 | 1,138 | 1,145 | +7 | +118 |
| 狀態與平台 | 1,397 | 1,390 | −7 | −196 |
| 控制中心 | 1,209 | 1,200 | −9 | −515 |
| 標頭、入口、包裝及其餘模組 | 802 | 801 | −1 | −57 |

以建置器產生的模組註解劃分，前一段到下一個標記前一行為止。最大的 `route-coordinator.ts` 區段從 2,873 行縮至 2,744 行。分開 XHR 監聽與播放器觀察後，有些助手變長，表中已計回。維持設定控制元件獨立，未額外拆分儲存解析器。這兩項單純搬動程式碼的收益有限。

## 自動驗證

2026-12-26 以 [`53fb553`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/53fb5531bd7e8b434ffdb97e4cbd3bcb80480ac1) 為開發基準。工作區提供的 Node 24.24.0 位於 `C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe`，npm CLI 11.21.3 位於 `C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js`。指定同一個 Node 執行 npm CLI，僅調整當次程序的 PATH。

| 範圍 | 結果 |
| --- | --- |
| 修改前 | `npm test` 受 Windows 沙箱的連結建立與 Git Shell 限制，五個工具案例失敗，退出 1。其餘 17 套 2,754 案通過。相同 Node 在一般本機環境執行 `npm test -- tooling`，337 案全數通過，退出 0。 |
| 針對性案例 | 起播順序、原生來源、頁面巢狀賦值、Fetch、XHR 及探測的新增斷言先在對應原實作驗證。測試命令一次指定四套時，參數解析退出 2，未執行案例。改按套件分開執行，包含選路與量測四套的 1,561 案。 |
| 固定差異 | `npm test` 退出 0，18 套 **3,099 案**全數通過，對應 **181 條[業務契約](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/tests-v2/business-contracts.json)**。新增 8 案，沒有跳過、取消或待辦。各階段重跑的案數不累加。 |
| 型別與架構 | `npm run typecheck`、`npm run architecture` 各退出 0。126 個執行期模組，沒有循環匯入。 |
| 成品 | `npm run build` 及 `npm run test:artifact -- --artifact dist/BiliCDN_TW.user.js --sha256` 加下列雜湊，均退出 0。**165 案**通過。 |

本版建置的 SHA-256 為 `b3a501b2f73b82df296a69bb26196d9b0216612a9f16a824bf5a669b541f6b9f`。未變更依賴、儲存鍵、預設模式或測速預算。

`npm run verify` 和 `git diff --check` 退出 0。完整驗證包含專案設定、格式、型別、架構、文件、公開封存、正式測試、兩次建置一致性、語法、v2 來源、暫存封裝、校驗表與成品驗證。文件檢查保留 7 筆不可變的舊失效連結及 716 筆原址已封存的引用。18 筆私有證據未核對，外部連結未逐筆連線。

### 受控案例

起播選站和授權另做確定性核對，兩邊都使用本專案的模組。從開發基準載入原版本，在記憶體中比對本版，沒有連線、執行歷史使用者腳本或增加正式測試計數。

- **候選池**涵蓋 0 至 5 站，每站取缺資料、近期充分、近期試用、近期不足、過期、需要重驗六種狀態之一。9,331 組的排名、探索站及最多三個入選名額一致，其中 7,608 組有探索站。
- **結果排序**涵蓋 0 至 3 站，枚舉三種有效速度狀態、完成順序、合格子集及無預算、預算有效、預算過期。4,125 組的完整順序、勝站及分級一致，含 3,573 組有足速站、549 組有效但未足速、3 組無結果。此處只比較傳給退路處理前的結果。
- **來源授權**以影音兩類、三種表示鍵配置及四種來源連續更新四次，涵蓋同主機不同簽名、角色變動、失效、撤回與來源重疊。1,536 組流程、6,144 次登記與 9,708 組群組狀態均相符。另以正式測試固定影片 128 組、音訊 64 組的限制，以及達上限時更新既有授權。
- **傳輸與恢復**保留 16 KiB 試連、64 KiB 速度下限及獨立的區間與重試資格。65,535 位元組不能提供速度信用。檢查無本文 Fetch 的單次結算、XHR 監聽解除、請求重用與序列化失敗。尋位後已有分段時不補發，沒有合格備站也不阻止應發的提醒。一般與長尋位的備援各為 6 和 15 秒，重載各為 12 和 30 秒。
- **控制中心及頁面狀態**核對巢狀賦值後保留最新提示、舊畫面回呼失效、摘要與詳情的已知及未知值，以及移除刪鍵權限後清除紀錄和還原設定的差異。

## 安全差異

本次 Codex Security 審查固定於開發基準至本版的 41 份產品檔、14 份測試檔與 3 份版本檔，合計 58 檔、191,631 位元組，差異 SHA-256 為 `6b41c065f465568e752de575b561e14511dc042e17d5b5e06447e2a0d472acd0`。未將文件、封存、發行快照或安裝操作列入評估。先前取消的完整掃描維持停止。

九項邊界涵蓋來源授權、播放清單、選路、原生傳輸、故障歸因、起播、播放恢復、儲存及控制中心。核對正反案例及實際呼叫路徑後，建議可整合並由人工審查（`merge`、`human_review_required`）。共用傳輸一旦回歸可能影響全部播放，潛在影響高。回歸可能性與評估信心均為中等，審查當時尚無本版的實際安裝證據。評估結構驗證退出 0。另行複核了同步重入、取消與解除監聽、播放控制身分、精確授權及儲存鎖後重查。未增加網路入口或授權索引，原有[技術限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/SECURITY.md)仍適用。

<a name="公開交付與安裝結案"></a>

## 封存與公開交付

v2.4.7 五份原件與[原標籤](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.7)、原校驗表及保護清單相符。[封存包](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/bundles/public-release-v2.4.7-2026-12-26.tar.gz) 201,128 位元組，SHA-256 為 `d2996846ab85d390cffdc4bfccfe50948760d7297ccb1780339f0a1b7eb46030`。全部 30 包獨立解壓後，以 `npm run archive:check -- --restore-root` 指定獨立還原目錄核對 672 份原件、30 份清單及 109 份校驗表的 478 列，退出 0，才移除舊散件。未操作私有封存。

<a name="v248-release"></a>

### v2.4.8 公開交付核對（2026-12-26）

`npm run package` 退出 0，共五份原件。核對 134 份建置輸入、四列校驗值、兩份文件快照及兩個更新網址。補登前第一次封裝後檢查因新校驗表缺少公開封存登記而退出 1。按實際原件補齊五份登記後，完整 `npm run verify`、`git diff --check` 及 `git diff --cached --check` 均退出 0。正式腳本與已通過成品測試的建置結果相同。

推送後，遠端 main 與 [v2.4.8 標籤](https://github.com/YUIAOI7592/BiliCDN_TW/tree/v2.4.8)均指向 [`5acab3e`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/5acab3ef4f439835283c87def9db04d8126e2164)。GitHub 在 `2026-12-26T04:04:53Z` 發布最新穩定版，唯一附件為 `BiliCDN_TW.user.js`。[公開更新網址](https://github.com/YUIAOI7592/BiliCDN_TW/releases/latest/download/BiliCDN_TW.user.js)回應 HTTP 200，讀回版本 2.4.8、710,100 位元組，SHA-256 `b3a501b2f73b82df296a69bb26196d9b0216612a9f16a824bf5a669b541f6b9f`。雜湊與 GitHub 附件一致，下載內容與本機正式檔逐位元組相符。本節於發布後補記，保留[封裝時的報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/Release/v2.4.8/TEST_REPORT_v2.4.8.md)原樣。

## 來源隔離與實際安裝

建置入口為 `src-v2/entry.ts`。自動驗證確認成品只採用 v2 來源，並檢查舊版診斷標記與 Worker 攔截。本輪未另做瀏覽器來源隔離測試。使用者更新 Tampermonkey 內的腳本後，直接核對執行中的版本並實測。保留 [2× 非手動跳位調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)、[緩衝外逾時](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)及[先前掉幀觀察](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)的原判定與停止範圍。

<a name="v248-iab-r1"></a>

### v2.4.8 更新後實站驗收（2026-12-26）

**正式腳本載入、1× 和 2× 順播、四次拖曳及四次 100 毫秒判斷均通過。** 兩次緩衝外拖曳都補發一次，兩次緩衝內都已有新分段。兩次選路比較都沒有符合條件的備站，實際試切與沿用仍缺樣本。本輪未比較新舊版本的速度。

台北時間 12:55 至 13:09，以乾淨的 [`aee441f`](https://github.com/YUIAOI7592/BiliCDN_TW/commit/aee441f60514ecec95a8a1403ffd2352d3a4b487) 及 Codex 內建瀏覽器搭配 Tampermonkey 驗收。沿用 `BV1tFZZBQE57` 第一集，Auto 實際為 3840 × 2160，控制中心顯示 AV1。全程只開一個自有測試分頁，未切換前景、重裝、強制畫質或注入故障。導覽後立即設定真實影片靜音，於文件載入約 2,094 毫秒時讀回靜音狀態，之前的區間不列入播放驗收。每次起播均再核對。

#### 載入及控制中心

- **I-ID 通過。** 使用者截圖顯示管理器已啟用 2.4.8，大小 704 KB。從文件與影片的監聽器找到當頁執行中的完整程式，去除管理器包裝後為 15,417 行、703,567 個 UTF-16 碼元、710,100 個 UTF-8 位元組。SHA-256 與[正式附件](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#v248-release)一致。實測前後核對 Fetch 與 XHR 的 `open`、`setRequestHeader`、`send`、`abort` 指向同一腳本。另確認指標、尋位與變速監聽器，以及實際 Fetch 分段派送。未核對管理器保存副本、唯一實例或全部 XHR 路徑。
- **I-C 操作通過。** 用播放器設定內的入口開啟控制中心，檢查總覽、詳情展開與收合、CDN、維護工具及返回總覽。當時採用自動選站，允許參考原生來源，14 個內建站都已勾選。以真實指標停用未在供片的 `upos-sz-mirrorcosov.bilivideo.com`，觀察到命令與狀態均變更，僅該站取消勾選。核對當前值後立即還原，命令與狀態都恢復，16 項讀值與原先相同。未清除資料或還原預設。
- **I-C 限制。** 停用期間未發生排名，無法驗證停用原因在候選清單中的顯示。還原後該站在本輪影片與音訊排名中都具資格。未測跨重載保存。Escape 已關閉面板，網站選單此時已收合，入口仍連接但尺寸為零，焦點落在 `BODY`。未觀察到焦點回到入口。

#### 連續播放

每個倍率從確認實際播放且靜音後開始，約每 250 毫秒取樣，含起點各 241 筆。兩段都沒有連續兩秒無進度、非預期暫停、尋位、變速或媒體錯誤。總畫格增量用來確認進度，本輪沒有測量掉幀，也不據此判定舊版跳位原因已排除。

| 案例 | 時長（ms） | 影片位置（秒） | 前進（秒） | 總畫格增量 | 最大採樣間隔（ms） | 結果 |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| I-P1 · 1× | 60002.8 | 1392.993 → 1452.995 | 60.002 | 3,598 | 253.8 | PASS |
| I-P2 · 2× | 60000.9 | 2551.956 → 2671.953 | 119.997 | 7,192 | 258.3 | PASS |

#### 放開進度條後的恢復

每次都在可見進度條按下，確認播放器進入拖曳狀態後才移動。用放開時的緩衝範圍及可信原生 `seeking` 的落點分類。下表從**放開指標**計時，每次取樣 101 筆，最大間隔 158.4 毫秒。連續前進指 `seeked` 後播放位置和總畫格連續兩次增加，包含約 100 毫秒的採樣等待。

| 案例 | 緩衝範圍（秒） | 落點（秒） | `seeked`（ms） | 確認連續前進（ms） | 觀察時長（ms） | 結果 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| I-S1i · 1× 內 | 1445.444 至 1525.530 | 1482.818 | 168.1 | 301.4 | 10002.0 | PASS |
| I-S1o · 1× 外 | 1485.487 至 1565.572 | 2543.157 | 1365.8 | 1600.4 | 10001.3 | PASS |
| I-S2i · 2× 內 | 2665.665 至 2745.750 | 2703.312 | 254.4 | 401.0 | 10001.0 | PASS |
| I-S2o · 2× 外 | 2690.691 至 2795.804 | 1366.843 | 1414.0 | 1600.2 | 10001.8 | PASS |

#### I-R 觸發與選路

用同一文件的單調時鐘及不暫停的觀察點記錄[原生尋位處理](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/src-v2/adapters/player/player-controls.ts#L803-L830)、[計時回呼](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/src-v2/application/playback/recovery-controller.ts#L127-L148)及[影片派送](https://github.com/YUIAOI7592/BiliCDN_TW/blob/v2.4.8/src-v2/adapters/transport/fetch-hook.ts#L318-L319)。四次各排程一次，均在回呼執行時仍處於尋位。下表單位為毫秒。第一個時間欄從放開算起，之後三欄都從**腳本收到原生尋位**算起。確認補發時，同時核對腳本的事件派送與播放器收到的 `seeking` 事件（`isTrusted=false`）。

| 案例 | 放開至原生尋位 | 回呼執行 | 實際補發 | 首筆影片派送 | 判斷 |
| --- | ---: | ---: | ---: | ---: | --- |
| I-S1i | 6.0 | 105.3 | 無 | 5.2 | 已先派送，未補發 |
| I-S1o | 6.2 | 102.3 | 102.5 | 106.5 | 仍在尋位，補發一次 |
| I-S2i | 5.1 | 108.2 | 無 | 3.6 | 已先派送，未補發 |
| I-S2o | 4.9 | 106.7 | 107.0 | 110.2 | 仍在尋位，補發一次 |

兩次緩衝外拖曳均送出並保留選路提案，首筆影片請求也進入比較，達標替代站均為零。沒有試切，無法驗證試切成功後沿用。從首筆影片派送到 `seeked` 分別為 1,253.1 和 1,298.9 毫秒。這一段涵蓋傳輸與播放器後續處理，無法單獨歸因於網路或解碼。補發時間也無法用來計算節省的時間。

#### 事件完整性及清理

- 六個窗口共 886 筆媒體取樣。頁內記錄至清理前共 657 筆，序號連續，未達 20,000 筆上限。時間顯示至 0.1 毫秒，包含觀察開銷。
- 每窗開始擷取 Network 後立即讀取，每批上限 500，續讀至當時末端。221 次讀取合計 746 筆事件，未收到截斷旗標。1× 緩衝內操作最長讀取間隔為 1,065 毫秒，其他窗口最長 874 毫秒。觸發順序以頁內觀察為準。
- 觀察到腳本各派送 89 筆影片和音訊請求。Network 篩得 181 筆媒體檔請求，其中 178 筆收到 HTTP 206，176 筆在窗口內完成。2× 順播和 2× 緩衝內各有一筆只看到回應。1× 順播另有三筆在影片排名附近失敗，當時未記到對應的播放器分段。事後回讀較早的呼叫堆疊和腳本清單時遇到截斷，無法確認三筆用途，未推定為測速或播放失敗。
- **E 清理通過。** 保持靜音及暫停，復原為起始的 1× 與原位置，核對播放器及腳本顯示。移除全部 28 個觀察點及自有監聽器、計時器與靜音觀察，釋放遠端物件，關閉 Network、除錯及自有分頁。測試工具沒有攔截或持有請求。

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
