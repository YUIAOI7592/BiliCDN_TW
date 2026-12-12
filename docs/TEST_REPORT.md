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
