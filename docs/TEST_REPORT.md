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
