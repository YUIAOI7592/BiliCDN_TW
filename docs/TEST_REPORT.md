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
