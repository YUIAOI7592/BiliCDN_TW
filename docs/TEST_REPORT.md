# BiliCDN_TW v2.4.3 完整驗證報告

## 驗收結論

**1×、2× 的受控拖曳選路與順播備站取樣通過。** 原站足速時，首段仍可試用預估明顯更快的合法備站。只有直接完整交付、成功保存並重算仍達標才改用新站。修正同站一次性放行覆蓋已接受主方案的問題。既有 100 毫秒補發檢查、240 MB 緩衝預算及固定主機限制不變。

**實站等待改善仍缺證據。** [v2.4.2 實站驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)的 2× 緩衝外拖曳超過 10 秒，維持 FAIL。當時是 Fetch，尚無法預知第一筆突降，另外 13 站也沒有可比較的紀錄。新策略不能保證重播該情境就能換站。下載中途沒有取得獨立改派資格，沿用播放器原生重試。[非手動跳位](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及掉幀仍未解決。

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

本版已核對本機原生傳輸契約與合成宿主中的完整成品。瀏覽器來源隔離、Tampermonkey 實際載入及實站播放均未執行，前版結果不移作本版證據。更新後須另核對新文件載入的完整本體與接線，靜音確認後分測 1×、2× 各 60 秒順播、緩衝內外拖曳和後續選路。

效益驗收須可安全切換及還原版本，在同片、同畫質、同區間分別取得 1× 和 2× 各緩衝外 20 對、緩衝內 5 對。兩種倍速都須達到緩衝外等待中位數改善至少 100 毫秒、P90 不惡化且緩衝內零補發。未完成配對時維持證據不足。若不能安全切版、隔離學習及還原至新版，配對列未執行，保留可獨立核對的新版結果。超過十秒仍未恢復列失敗，不能當成十秒完成。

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
