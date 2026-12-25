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
