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
