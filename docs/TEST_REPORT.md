# BiliCDN_TW v2.4.2 完整驗證報告

## 驗收結論

**已修復只有播放器影片清單（MPD）時，拖到緩衝區外無法比較 CDN 的問題。** 1×、2× 受控測試都能在第一筆合格請求送出前試用快站。完整交付且仍有速度優勢才沿用。只有頁面提示、候選不夠快或同組實傳不足時不試用。原作者的 100 毫秒檢查、Fetch 中止處理和 240 MB 動態緩衝預算維持原設定。

**實站等待改善尚未確認。** 本版未攔截站方寫入播放位置，2× [非手動跳位](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)及掉幀仍未解決。[前版完整驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)的判定及限制保留。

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

本版完成本機應用層、適配器及合成宿主中的完整腳本檢查，未執行新版瀏覽器來源隔離或 Tampermonkey 安裝驗收。前版的原生 Fetch 對照及播放器載入結果不移作新版證據。未確認新版實際掛鉤、實站首段試用、後續沿用或等待改善。

效益驗收須可安全切換及還原版本，在同片、同畫質、同區間分別取得 1× 和 2× 各緩衝外 20 對、緩衝內 5 對。兩種倍速都須達到緩衝外等待中位數改善至少 100 毫秒、P90 不惡化且緩衝內零補發。未完成配對時維持證據不足。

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
