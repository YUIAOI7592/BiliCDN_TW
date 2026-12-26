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
