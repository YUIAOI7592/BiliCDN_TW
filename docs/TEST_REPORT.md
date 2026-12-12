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
