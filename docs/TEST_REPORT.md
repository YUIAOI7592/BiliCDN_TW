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
