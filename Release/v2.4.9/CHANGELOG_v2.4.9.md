# BiliCDN_TW 變更紀錄

各節記錄標示版本或維護日期的變更與當時驗證範圍；後續安裝結果及更正請沿該版報告查閱。「未執行瀏覽器驗收」不代表往後從未驗收。舊版診斷、分頁原線對照及掉幀用途不構成現行功能或規則；現行契約見 [ARCHITECTURE](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/ARCHITECTURE.md)。

## v2.4.9

- 選站時略過完全沒有紀錄的主機所需的空統計。既有隔離、到期重驗與近期速度紀錄仍照常生效。
- 拖曳選路的兩處判斷共用同一個配對期限。原生尋位後滿 100 毫秒，仍在尋位且沒有新影音派送時才補發一次。
- 移除排名中永遠為空的集合，讓實際傳輸與健康探測共用成功樣本計速公式。改寫內建站時重用本次解析的 URL，保留精確來源授權及 403 限制。
- [成品統計與效能量測](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_REPORT.md#效能量測)顯示無紀錄排名的局部耗時下降。已有近期紀錄及整份清單的時間差在波動內。腳本增加 7 行、171 位元組。

## v2.4.8

- 起播選站共用排名結果，從同一份順序找出首個足速站和最快有效站。保留三個名額、共用三秒期限及原有的速度到期規則。
- 合併播放器備站與起播的精確來源查找。播放清單、Fetch 與 XHR 各自保留必要的寫回、取消和重用流程。原生尋位後的 100 毫秒提醒與備站試切仍獨立判斷。
- 移除未使用的 `GM_deleteValue` 權限和空白頁尾。「清除紀錄」與「還原預設」照常分開處理。
- [成品統計與受控驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v248-完整正文保存2026-12-31)記錄腳本減少的 153 行、6,124 位元組及實站驗收範圍。

## v2.4.7

- 起播預檢只確認能否測速，正式選站才計算各站速度。內建站最後一筆合格速度恰滿五分鐘仍可只試連，過期且入選才重新測速。保留最多三站及共用三秒期限。
- 修正跨分頁讀取失敗可能覆寫輪替位置的問題。嚴格固定略過一般健康測速，斷線時仍只試連指定站。
- 恢復過程已有有效播放進度時，晚到的播放拒絕不再誤報暫停。詳情依最近採樣估算重載倒數，缺少依據時不報秒數。
- 總覽詳情從完整決策中依序列出最多五筆受限候選及原因。只停用一站也能看見原因，主線容量仍獨立計算。
- 播放清單的識別與寫回共用同一份讀值。保留來源順序、精確授權與拖曳試用的切站條件，網站自行使用的備站只供合格取樣。
- [五階段驗收與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v247-完整正文保存2026-12-26)分開記錄自動檢查、公開交付及安裝結果。

## v2.4.6

- 拖曳時若起播測速還在等待，新的合格請求會結束這次測速，讓影片先送出。一般起播仍共用三秒上限。保留原生尋位後 100 毫秒的補發機制，期間已送出分段就不再提醒。
- 修正冷起播備援後重複等待、卡頓短暫恢復後失去重載機會，以及拖曳途中剛好遇到播放檢查就失去選路資格的問題。沒有增加重載次數。
- 修正部分合法備站被誤擋的情況。僅用內建站時，單站 HTTP 403 不再阻止其他合格站試連。固定模式仍只用指定站。換片後舊請求也不能套用新影片的選路或重試許可。
- 背景測速在送出前取消時，可歸還仍由自己持有的名額。設定變動只在影響目前選路時重設相關工作。保留停用、禁用節點、儲存錯誤冷卻和跨分頁限制。
- [受控測試與驗收範圍](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-完整正文保存2026-12-26)涵蓋 1× 與 2×。[發布後實站結果](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)另記。先前的 2× 非手動跳位仍另案保留。

## v2.4.5

- 整合原作者的 SeekKick。從最新一次原生尋位開始計時，100 毫秒後若仍在尋位，且期間沒有送出影音分段請求，就補發一次 `seeking`。
- 拖曳、點選及鍵盤跳轉均適用，不等滑鼠放開，也不限倍速。先前已送出的下載和仍在等待派送的請求不會擋住提醒。
- 補發與 CDN 選路各自判斷。保留停用及換片清理，腳本不會為此改寫播放位置或自行下載。[驗收結果與實站範圍](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v245-完整正文保存2026-12-25)

## v2.4.4

- 改用近期共用速度紀錄，移除網路分組、地區與業者查詢及相關開關。保留既有共用紀錄，舊分組樣本不混入估速。偵測到換線時停用先前的速度估計。
- 修正內建站回傳 HTTP 403 後，原線已連續成功交付卻仍無法確認主站的問題。播放器自行選擇、清單精確授權的合法備站可按原請求送出，遭拒配對仍被排除。
- 一般健康測速改為按需執行。有足速備站時略過一般探索，找到一站足速就停止，保留必要的隔離到期重驗及慢速救援。
- 統一臨時派送判斷。每次比較只估算一次原站，試用完成後重算再決定是否沿用。保留 100 毫秒尋位檢查、原有換站門檻、240 MB 緩衝預算及網站重試。[驗收結果與實站限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)

## v2.4.3

- 1×、2× 拖到緩衝區外時，即使原站能支應播放，也會比較首段下載時間。符合供片需求、保守速度至少快 25%、預估時間至少短 20% 才試用其中最快的一站。完整下載並保存紀錄後重算，仍有優勢才沿用。
- 原站足速且穩定順播至少 10 秒、進度前進至少 10 次、仍可播放至少 12 秒時，可保留播放器已指定的合法備站請求來補足紀錄。最多兩筆，不額外下載。
- 修正同站單次放行可能覆蓋已接受主方案的問題，保留主機鎖與精確來源限制。XHR 在近期持續降速或相近大小的分段偏慢時會下修估速。Fetch 仍可能受下游停讀影響。
- 保留原作者的 100 毫秒檢查與 240 MB 緩衝預算。首次突降仍難以預知，本版保留播放器原生重試，未啟用下載中途切站。實站等待改善待更新後驗證，2× 非手動跳位與掉幀仍另案處理。[驗證結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)

## v2.4.2

- 修復拖到緩衝區外時，只有播放器影片清單（MPD）就無法比較 CDN 的問題。1×、2× 自動選路可在第一筆合格影片請求送出前，確認目前畫質、編碼、精確網址及下載區間，試用預計明顯更快的合法 CDN。完整下載且確認仍有優勢後才沿用。
- 原站供片不足時，若播放器主動使用清單中的合法備站，腳本可保留最多兩筆原有請求，補足同一網路分組的下載紀錄。沒有可比較的實傳紀錄就不試用，不另發請求測速。
- 保留原作者的 100 毫秒檢查、固定主機、禁止規則及換站冷卻。頁面提示、舊簽名及無法確認歸屬的網址不能授權改派。實站等待改善尚待驗證，2× 跳位和掉幀仍未解決。[驗證結果與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)

## v2.4.1

- 1×、2× 拖到緩衝區外後，網站即使在 100 毫秒內發出影片請求，也能在送出前重新選路。自動模式依同一網路分組的近期實傳比較原站與候選站，只試用首筆合格的影片區間。完整交付、確認仍有優勢才沿用快站。音訊及並行片段維持原計畫。
- 修正 Fetch 中止時有資料排隊、網站不再讀取，腳本可能持續誤判忙碌的問題。保留單一讀取器、取消原因與其他在途下載。原作者的 100 毫秒檢查仍只在沒有影音活動時補發一次。
- 站方播放器有時會在 2× 沿用先前的音訊起點而跳位。本版未攔截這項校正，以免影響續播、手動跳轉及卡頓救援。實站等待改善仍待配對驗證。[修復依據、驗證與限制](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)

## v2.4.0

- 播放時依地區與網路業者分組學習 CDN 速度和等待時間，預設開啟。最多四組，保留既有節點偏好、黑名單與故障隔離。「CDN」頁可關閉查詢，清除紀錄保留開關，還原預設會重新開啟。
- 智慧緩衝依近期實際供片、影音碼率和倍速逐步調整，目標最多提高至 180 秒，總量和額外預取分別以 240 MB 及 60 MB 估算。保留網站 Auto 畫質，並驗證修剪後只計入所在的連續緩衝段。
- 拖曳進度條時沿用原作者的 100 毫秒檢查。1×、2× 放開後仍卡在未緩衝目標、沒有觀察到影音請求時才補發一次尋位事件。保留請求、播放進度、切網及生命週期防護。[自動驗證與實機測試範圍](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)

## v2.3.4

- 全部 14 台內建 CDN 預設可用。原先預設停用的四台在沒有個別設定時會加入候選。保留手動停用、黑名單、故障隔離及嚴格固定，測速額度不變。
- 移除 HTTPDNS 封鎖。網站可自行查詢，查詢結果不直接提供影音路線授權。腳本啟用時固定執行 WebRTC 封鎖及慢請求提前重試的資格判斷，仍排除網站設定正數 timeout 的請求。還原 WebRTC 介面時也會核對屬性旗標。
- 控制中心分為總覽、CDN、維護工具。「清除紀錄」與「還原預設」分別確認。讀取及跨分頁同步會忽略舊版三個開關的值，下次正常儲存才移除舊欄位。沿用 schema 2 與四個持久鍵。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)

## v2.3.3

- 強化影音分段傳輸。當網站只要求檔案的一小段，XHR 或 Fetch 若能確認來源回傳過量資料或超出所求區間，自動模式會在下一筆合格請求優先選用合適的其他來源。保留網站對已送出請求的控制。
- 異常來源只在當前影音表示內暫避 15 秒。影片與音訊分開處理，單次正常回應不提前解除。異常回應不列入成功測速，也不會因此增加熔斷等級。嚴格固定維持指定節點。
- 網站延遲重取同一音訊區間時，符合近期完整供片、缺少足速備援等條件可保留原站一次。XHR 分段結算採原生回應與可信進度，已獲許可的網站提前重試也會核對分段。
- 總覽和 CDN 頁顯示異常類型、暫避剩餘時間與實際處理方式。影片緩衝瀕臨耗盡時，可在符合原有緊急換站條件下回用一次。沿用既有設定與量測額度。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v233-完整正文保存2026-12-13)

## v2.3.2

- 改善自動選路在速度接近播放需求時快速回切的問題。影片開始供片後，先觀察同站兩筆有效傳輸，再依可播緩衝和預期改善決定是否換站。
- 一般速度換站共用 30 秒冷卻與 60 秒回切限制。緩衝降至六秒以下且持續下降時，可在符合條件時緊急換站一次。故障避讓仍可使用合法備援，嚴格固定維持指定主機。
- Fetch 與 XHR 在瀏覽器接受派送後才計入換站。總覽和 CDN 頁區分影片供片與背景測速，顯示新站觀察進度、冷卻及緊急換站狀態。沿用既有設定、測速額度與學習資料。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v232-完整正文保存2026-12-13)

## v2.3.1

- Auto 依目前碼率和倍率判斷供片速度。節點持續偏慢、沒有已知足速備援且緩衝允許時，依序測試最多兩台替代站。緩衝下降至十秒以下時停止額外測速，必要時在下一筆自然請求改用明顯更快的合法節點。
- 網路型失敗先暫避。多站短時間失敗時進入網路保護，暫停連鎖懲罰，限次試連並讓播放器優先自然續播。舊版全面隔離只有在中斷跡象與共享紀錄符合條件時才提前解除一台，保留故障等級。
- 原有手動固定設定直接改為嚴格固定。腳本控制的影音請求、播放器備援與試連都限於指定主機，無合法路線時等待。網站自行派送的未攔截請求與瀏覽器原生 XHR 轉址仍有技術限制。
- 控制中心區分供片不足、網路保護、等待速度確認、熔斷及手動禁止。設定與既有資料沿用。[本版驗收與片頭 2× 調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v231-完整正文保存2026-12-13)

## v2.3.0

- 分離播放器的自有重載、原生還原命令及控制器的逐階段還原。控制器繼續管理恢復生命週期、重載配額和操作所有權。
- 集中量測有效性與等價門檻，整理影片 XHR 逾時暫避紀錄、Fetch 回應處理、控制中心文案及測試工具。以 v2.2.28 的外部行為為相容基準。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v230-完整正文保存2026-12-13)

## v2.2.28

- 音訊分段請求收到超量 `HTTP 200` 時，Auto 可從下一筆網站請求起派送到同資源的合法備援。控制中心顯示超量回應，健康紀錄排除整檔超量與可證實錯位的分段。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-完整正文保存2026-12-07)

## v2.2.27

- 網站在 XHR 逾時回呼立即重送時，可在失敗證據仍待保存時選擇合法備援。攔截安裝核對必要的原生 getter，背景保存失敗時保留網站所見的回應或例外。
- 播放器 MPD 只讀前四個原始網址位置。可信純音訊取得起播測速優先權，同片舊播放回應保留較新回應的主備角色。
- 健康探測在取得鎖與送出 Range 時重查可見性。變更原生來源設定後，控制中心分別說明起播測速取消、額度已用及沒有合法候選。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2227-完整正文保存2026-12-05)

## v2.2.26

- 影片 XHR 原生逾時後，若失敗證據仍待寫入，同一影片資源的下一筆網站 XHR 會在送出前優先採用合法替代 CDN。預先開啟的請求也適用，保留網站設定的 timeout、Range 與固定 CDN 偏好。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-完整正文保存2026-12-03)

## v2.2.25

- 開始尋位或拖曳進度條時，第一筆播放請求按既有路線直接送出。起播測速額度留給尋位結束後下一筆合格請求。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-完整正文保存2026-11-22)

## v2.2.24

- 起播測速時，內建 CDN 若直接回報該資源不存在（HTTP 404 或 410），後續選路與故障備援會避開該台的這份資源。該台仍可供應其他資源。[本版驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-完整正文保存2026-11-22)

## v2.2.23

- 支援繁中、簡中、英語及日語前綴的影片、清單與稍後再看。可確認屬於同一換片的主播放資訊與導覽只重設一次。
- 預載及懸停預覽不再覆蓋主片播放資訊。續播尋位及拖曳保護期間保留尚未使用的起播測速窗口。
- 修復設定還原遇到牆鐘回退、啟動途中監聽殘留、History 回退覆蓋網站賦值，以及總覽混用新舊播放內容。驗證與交付見[本版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-完整正文保存2026-11-20)。

## v2.2.22

- 還原預設完成時保留已生效的較新設定，讓頁面、訂閱者及已保存偏好一致。
- 導覽或生命週期啟動中途失敗時，解除本次攔截與訂閱，忽略晚到回呼，後續由網站原生 API 處理。
- 集中選路快照的表示選擇及計畫投影，補上交錯、啟動清理與快照契約。控制中心操作與換版引用已對齊。完整驗證見[本版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-完整正文保存2026-11-19)。

## v2.2.21

- 設定寫入先在鎖內確認儲存可讀。暫時讀取失敗會保留原偏好，個別通知例外也不會影響已保存的設定。
- 健康探測在送出及保存前重驗候選授權；控制中心僅在樣本確認保存後顯示已記錄。
- 正常模式保留無本文的 playurl Fetch 原生回應，僅 Catalog 模式沿用安全 503。SDK 播放回呼同步重設時保留較新的恢復狀態。
- 補強 PCDN 備援、設定、探測、傳輸、恢復及封裝契約；完整驗證與交付狀態見[當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2221-完整正文保存2026-11-18)。

## v2.2.20

- 清除無消費的 Session、請求、候選與快照欄位及測試專用 pending 計數，保留實際取消、熔斷屏障、恢復預算與時鐘求值。
- 決策紀錄縮為最多 256 筆的私有政策修訂索引；健康量測統一必要的提案／提交協定，保留共同認領與一般探索退路。
- 兩個 Store 共用原有主機解析，normal／Catalog 共用首次影片親和判斷；來源、備援及最終授權仍獨立。Windows 啟動器測試以目錄身分核對 cwd。
- 十八套件／2,200 案與固定差異安全審查完成；功能、UI、schema 2、四鍵與更新網址保持。本次未執行瀏覽器驗收，完整交付狀態見[當版驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-完整正文保存2026-11-18)。

## v2.2.19

- 移除未使用的私有狀態副本、傳輸觀察參數、頁面資料讀取方法與退役測速原因文案；起播期限、請求歸因與取消契約保持。
- 播放器備援足速篩選沿用共用容量判斷；媒體 URL 路徑判斷集中於本模組助手，保留大小、協定及主機邊界。
- playurl 表示登記集中於控制器私有方法，保留 opaque／normal 分支、欄位讀取順序、可信提升、Native 精確授權及原子寫回。
- 保留原 2,183 案，新增三個 URL 邊界與來源登記契約；十八套件／2,186 案及安全差異審查通過。沒有修改功能、政策、儲存鍵、依賴或恢復門檻；暫緩項目保持。完整結果與安裝限制見[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-完整正文保存2026-11-12)。

## v2.2.18

- 起播提前放行、健康中段探測與合格備援家族分散固定啟用，移除三個設定控制項及隱藏停用分支；原足速、可靠大小、來源授權、禁止規則及期限資格保持。
- 舊三項 false 不再生效；schema 2／四鍵不變，載入不強制保存，下次正常保存淘汰退役欄位。提前重試、WebRTC、HTTPDNS 與其他偏好保持。
- 恢復控制器以具名階段區分等待、準備與已提交重載，正確辨識時間零；播放器操作收斂私有狀態群，保留所有權重查、自然恢復、晚到結果及額度契約。
- 建置來源雜湊納入 metadata.txt；封裝拒絕非空目錄且五項產物獨占建立；verify 失敗顯示精簡套件／階段／原因並保留非零退出碼。
- 十八套件／2,432 案與安全差異審查完成；本輪不宣稱播放效益，原提前重試效用 FAIL 與實機限制保留。完整結果見[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-完整正文保存2026-11-12)。

## v2.2.17

- 修正正常前進遇到略短採樣間隔時被判為停滯；穩定資格同時要求有效觀察次數與單調時間，重複、未知及長缺口不補造信用。
- 分開實際恢復動作與停滯段額度保留；低緩衝下確認十次／十秒穩定後，可進入原有提前重試資格評估，原段期限、已用額度與獨立健康重開條件保持。
- 總覽與詳細狀態區分恢復、等待穩定、穩定但保留額度及觀察不足；沒有新增設定、探測、計時器或持久資料。
- 保留原 2,387 案，新增 29 案與九組固定輸入對照。正數 timeout 的提前重試排除及其他選路／授權政策保持；完整驗證與實機限制見[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-完整正文保存2026-11-11)。

## v2.2.16

- 集中請求身分、表示選擇與兩筆成功確認進度，保留並行、回切、重設與舊結果的原有資格。
- 將一次性重試許可整理為準備／物化狀態，選定主機、期限重驗及原生接受後的親和提交仍由 RouteCoordinator 管理。
- 分開普通傳輸、重試證明與熔斷信用的靜態前提，縮窄健康保存與降級回傳型別；儲存格式、控制政策及使用者操作保持。
- 原 2,292 案名稱、參數與順序保留，新增契約與固定基準軌跡對照；離線與安裝版結果分列於[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-完整正文保存2026-11-10)。

## v2.2.15

- 控制器與窄契約依選路、量測、播放恢復及播放資料歸位；傳輸、播放器與播放資料適配器分組，移除跨功能共用 ports 與單消費者轉接檔。
- 整合請求分類／URL 物化，抽出私有重試帳本及純畫面投影；集中量測決勝、還原驗證、可信輸入綁定及 XHR 準備／終止，唯一副作用所有者與重驗時機保持。
- 測試按功能整理，保留十八套件與原 2,269 案名稱／參數／順序；新增 23 個邊界與助手／工具契約。歷史來源 URL 登記與追加日誌證明同步更新。
- 使用者操作、設定、儲存、選路及熔斷政策保持。本版離線交付，完整結果見[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-完整正文保存2026-11-09)。

## v2.2.14

- 建置使用唯一版本占位符，由 release.json 注入；缺少或重複宣告會拒絕建置，避免把模板舊數字誤認為產品版本。
- 封存檢查支援追加日期私有清單；公開模式不讀私有內容，本機模式核對全部清單的路徑、原始位元組與忽略狀態。
- 精簡 TODO 已結案長篇副本，保留固定全文、原始判定與停止決策；封存一次性工作並刪除有精確重建證明的快取。
- 產品政策及原 2,261 案保持，新增八案工具契約；本版沒有新增瀏覽器驗收。完整結果見[驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2214-完整正文保存2026-11-09)。

## v2.2.13

- 限制資料改為權威讀回確認，清除保存空 payload；遠端通知只觸發重讀，避免寫入假成功、舊通知及同步重入造成快取分歧。
- 可信 API 在前十六個原始來源位置內接納最多四個精確 URL，保留 primary 並優先可選來源及主機分散；可信 DASH 集合更新與 progressive 一致，起播會跳過不合格 Native 備援繼續搜尋。
- 提前重試評估所有合格替代站的完成時間，許可固定於選中主機；正數 timeout 排除、兩秒交接預算及其他資格保持。
- 熔斷到期後，合作新版分頁可在既有健康探索預算內共享一次優先再驗證；標記保存於原 meta 鍵，清除世代與共同鎖防止舊輪次重取。熔斷期限、W／G／C 與資源上限保持。
- 提前拒絕超額表示資料並統一禁止原因排序。完整契約、安全審查、發布與安裝範圍見[完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-完整正文保存2026-11-08)；本版採離線交付，不新增實機效益通過結論。

## v2.2.12

- 退役沒有產品消費者的最後成功主機索引，保留精確已保存學習、目前影音摘要、計畫及親和。
- ControlCenter 合併同批 monitor／routes 通知，設定、首次建構、換頁與命令完成保持立即刷新；排隊工作核對視圖所有權，不改功能事件順序。
- 新增提前重試資格對照與 `evaluate:routing -- --optimization` 離線模型，保留 VBR、換站成本、負向及未知結果；正數 timeout 的提前重試排除與原效用 FAIL 保持。完整功能、安全、交付與未測範圍見[當版報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-完整正文保存2026-11-08)。

## v2.2.11

- 熔斷降級改為本頁普通實傳五分鐘觀察，成功缺口兩分鐘、結算寬限一分鐘；保留逐筆失敗升級及四級期限，新失敗不縮短原隔離。
- 速度樣本過期仍保留故障等級，加入清除世代／紀錄身分／熔斷修訂及共同鎖提交，防止舊通知與重複降級。
- CDN 與總覽詳細狀態顯示共享等級及本頁觀察；不新增歷程、探測或設定。原發布時安裝未驗證，後續 R1／R2 與原始限制見[當版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-完整正文保存2026-11-07)。

## v2.2.10

- 沿用 v2.2.9 的量測與時間修正，完成相同量測語意估計、足速候選跨組完成排序、所有合法模式首個足速早放，以及含兩秒交接預算的提前重試；保留網站 timeout、唯一控制所有者與既有資源上限。
- 完整離線、安全、交付及發布後安裝結果見[報告驗收結論](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-完整正文保存2026-11-06)；發行快照保留封裝時狀態，各輪原始判定與方法限制由現行報告保存。

## v2.2.9

- 以 304c631 為基準，修正傳輸與探測單調計時、清理前凍結、有效 bytes 核對，以及實際倍率／快照年齡與播放事實失效；保留原選路與 Catalog-only 起播早放政策。
- 完整離線、安全與交付範圍見[報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v229-完整正文保存2026-11-05)，安裝版未驗證。

## v2.2.8

- 修復合格非同步媒體 XHR 因正數 timeout 而未啟動起播測速；沿用共用三秒窗口，保留網站最新 timeout，不設六秒門檻或自動延長。
- 保護重新 open 時的網站 timeout 更新，補上同世代換片的 Catalog 等待者隔離；絕對截止後的探測結果不回填。
- 原 1,931 案名稱與參數展開保留，新增 51 案；離線驗證、安全差異及後續安裝專項結果見[完整報告的驗收結論](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v228-完整正文保存2026-11-05)。測速等待另計，不能宣稱網站端到端期限保持不變。

## v2.2.7

- 原始／Native／Catalog 共用證據分組與固定決勝；保留合法健康路線，一般足速為含 25% 裕度後的需求 1 倍，提前重試仍為 1.35 倍。
- 容量改用二／五筆快慢 EWMA，區分五分鐘近期充分、單筆試用、歷史及待再驗證；24 小時 TTL 與十二筆上限保持。
- 起播三候選中保留探索名額；短驗證只證可達性，同速結果依候選序號。
- 有精確請求大小及有效緩衝時使用本文速度／TTFB 完成期限，資料不足整組回退吞吐；不增加請求、探測或重載上限。
- 原 1,856 案完整保留，新增 75 案；離線模型結果及安全差異見[完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v227-完整正文保存2026-11-03)。本版安裝驗收未執行。

## v2.2.6

- 足速證據優先，起播窗口由可信影片取得；全測未成功只走一次合法未測退路，不增加三候選／三秒資源上限。
- 整合需求計算、請求／路線／表示修訂與 API 接納順序；舊完成可保存合法健康證據，但不能奪回新親和或表示。
- 停滯與恢復使用同段額度、固定期限及明確還原階段；SDK 不可用不扣派送額度，補正核對原生位置／倍率。
- Native 開啟時合格 Catalog 請求可提前重試；保留實際傳輸成功門檻、探測／重載上限與三頁控制中心。
- 原 1,675 案完整保留，新增 181 案；35 項規則與安全修正見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v226-完整正文保存2026-11-03)。本版離線交付，未執行安裝版驗收。

## v2.2.5

- 安全吞吐改讀目前有效計畫主機的影片證據，修正冷啟動後沿用缺值排名、播放器備援空排名及排名裁切造成的缺值；讀取不改選路或親和。
- 需求餘裕使用已確認碼率與實際倍率，下一次既有刷新即更新；缺碼率或倍率時保留有效速度，需求不套預設值。
- 每次快照依原 24 小時 TTL 排除過期樣本，區分全部過期與尚無有效樣本；速度提示標明主機，共用冷卻不再推定來自其他分頁。
- 保留原 1,634 案，新增 41 案；Native、schema 2、四鍵、採樣算法、探測／恢復額度不變。本版離線交付，不恢復已結束瀏覽器窗口；完整證據見 [TEST_REPORT](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)。

## v2.2.4

- 修正同片追蹤參數、等價分 P 與末尾斜線誤觸生命週期重設，保留當前選路及影音摘要；完整比較長網址，真正內容變更仍撤銷舊資料與授權。
- 總覽與詳細狀態共用純衍生顯示：播放器尺寸可先顯示，安全吞吐獨立於需求，缺值說明依實際狀態區分；待回應目標及舊世代資料不當成目前回應主機。
- 原 1,599 案名稱及參數展開保留，新增 35 案回歸。Native 設定、schema 2、四個儲存鍵與量測／恢復額度保持，無遷移；未增加探測或恢復已撤除功能。
- 本次採離線交付；使用者截圖的實際觸發尚未完整重現。完整檢查、安全與安裝狀態見 [TEST_REPORT](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)。

## v2.2.3

- 重整十三個現役套件，移除繼承式情境支援、跨情境前置重播與無作用敘述；原 1,598 案名稱及參數展開完整保留，新增三頁初始化契約。
- 移除未用的模型版本／階段／時鐘依賴、重試抑制介面及 recentPlans／lastSuccess 快照投影；保留私有選路計畫、成功資料與實際抑制方法。
- 由控制中心統一首次完整刷新，總覽與 CDN 不再各自重做同一遍；每次建構／刷新仍共用單份快照，詳細狀態按需建立。
- 使用者功能、Native 預設及保存值、schema 2 與四鍵保持；通知合併、latestVideoHost 退役與重試抑制重封裝延後。離線驗證及安裝限制見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)。

## v2.2.2

- 清除兩個無產生者／消費者的舊診斷事件、選路快照計畫總數投影，以及 orchestration 的原線對照狀態與舊診斷參數。
- 改以 40 組計畫重用、決策所有權與同步重入事件順序保護原契約，保留全部 1,598 個功能與工具案例。
- 正式來源、宣告、metadata、測試及工具共 211 檔全文複查；零殘留範圍、雜湊、離線驗證與安裝限制見 [當版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)。
- 使用者操作、三頁總覽、Native 預設及保存值、選路／量測／重試／恢復保持；整合候選只在公開發布後分析，本版不提前實作。

## v2.2.1

- 撤除所有內建診斷、事故與報告管線、診斷頁、剪貼簿授權及本分頁原線對照。
- 保留總覽數值與詳細狀態、三頁控制中心及正常選路／量測／學習／提前重試／恢復。設定 schema 2、四鍵與 Native 預設保持。
- 移除診斷專用開發工具與測試；一般播放驗收不再以完整 Network 或診斷工具成功為必要條件。
- 自動、安全、公開交付及安裝狀態見 [當版完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)。

## v2.2.0

- 合併同用途契約，模型／介面檔 40 → 27；工具頂層 31 → 6，npm 入口及既有基準保持。
- 13 份測試套件改為具名獨立情境，保留既有行為對照；Catalog-only 明確關閉 Native。
- 「允許參考 B 站原生來源」新安裝、缺值、非法欄位及還原預設改為啟用，既有布林值保留；schema 2 與四鍵不變，不強制寫入升級。
- 簡化設定抑制與保存、逐欄失效、路線組裝與恢復階段；CDN 建構／刷新共用單次快照，詳細報告按需建立，版本與剪貼簿由入口注入。
- 產品契約合併到架構六部分，舊產品入口保留錨點導引；專項離線評估操作集中於工具 README。
- [完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01) 分開記錄自動、安全及瀏覽器證據，歷史 FAIL／限制及已停止窗口保持。

## v2.1.40

- 修復固定 CDN 失敗後，選路器已選出合法備援，但恢復資格仍要求主機等於固定偏好而拒絕救援的問題。
- 恢復仍要求當前影片身分、世代、政策、Vault 授權及禁止規則；固定偏好、設定 schema、恢復期限與重載額度保持。
- 新增 12 個恢復授權與執行閉環契約；移除 Bilibili-Evolved 後的定向取證及未解根因見 [完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)，原提前重試效用 FAIL 不改判。

## v2.1.39

- 四頁「BiliCDN 控制中心」：總覽卡片、獨立 CDN、六個播放設定開關、按需診斷與 JSON 匯出；訂閱及下載資源隨視圖清理。
- 六個自動功能新安裝／缺值預設開啟，慢請求提前重試沿用完整資格、額度與原生 timeout 所有權；既有明確 false 保留。
- 三台香港主機改為一般預設可用 Catalog，保留覆寫、授權、禁止及原四台不可用；沒有特殊優先權。
- 從設定、介面與執行路徑移除格式偏好、額外候選排名詳記、手動測速／最近影片 CDN 封鎖／香港定向驗證；播放表示順序由 B 站決定。
- 原 B 分支及歷史證據已一般合併；離線提前重試效用仍 FAIL，不改門檻、不冒充實機通過。詳見 [完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31)。

## v2.1.38

- UP141 完整測試版／實機待驗證：保留全部 A，加入三台預設關閉 HK 及預設關閉提前重試原型；不提前判定正式採用。
- 起播提前放行、中段探測及備援家族分散新增獨立預設開啟開關，明確 false 保留，關閉立即抑制新動作。
- 可信「安排香港候選測試」只接受已啟用 HK，沿用 Vault／禁止／前景資格與十分鐘跨分頁預算；固定模式須返回自動，不改親和。
- 提前重試保留原生 timeout 所有權、網站自行重試、兩秒許可及全部資格／額度；補齊有界去敏階段事件匯出，bufferTrend v6 保持。
- 獨立效用仍為 FAIL／退出 1，實機及安裝按指示延後；[完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2138-完整正文保存2026-10-31) 與 [操作表](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/UP141_TEST_RELEASE_2026-10-30.md) 分列。v2.1.37 原條目保留，後續測試定位更正見 Release 追加說明。

## v2.1.37

- 吸收原作者 v1.4.1 的 OGV 正片 playview 入口；片頭 pre/check/drm 僅記端點分類並原文通行，不改正片內容週期或來源授權。
- Catalog-only 起播在首個候選達安全吞吐門檻時提早釋放共用等待，封存後不接納晚到學習；健康探測在可靠大小及當前來源授權下使用同輪共用的對齊中段。
- 備援先按成功證據及需求餘裕，再優先分散已知主機家族；控制中心補足路線餘裕、起播等待及探測摘要。正式清單維持 11 台／4 台預設不可用，未採用三台未驗證香港候選。
- 提前重試保留獨立原型；本版沒有該開關或傳輸控制。IAB／Tampermonkey 依使用者要求暫緩，不宣稱實機改善或安裝通過；自動與安全範圍見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2137-完整報告2026-10-30)。

## v2.1.36

- 修復 SDK getter／呼叫中出現新操作後，舊原生備援與 play 仍可能穿透的所有權問題。
- 自有重載依序確認原生位置、倍速與真正播放進度，SDK 返回或快取不再冒充還原完成；滿一秒且仍合法時，位置與倍速各允許一次原生補正，失敗不重試。
- 保持既有救援期限、冷卻、額度與候選 v6。新增 117 案、完整 2842 案及 IAB 十二個來源案例；紅綠、安全、來源與安裝邊界見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2136-完整報告2026-10-30)。

## v2.1.35

- 緩衝候選 v6 在有效部分周期證據已確認、校正緩衝不超過一秒且持續下降時，允許同份證據補顯一次尾段訊號。部分回補、持平及再次創低不補發機會，第一個有效回補／持平樣本仍撤銷。
- 診斷升為 schemaVersion 6／buffer-window-v6，白名單新增 tailUsed；離線讀取器保持 v1～v6 分版，新增互斥的 continuity 評估模式，分開量測總時間、撤銷延遲及末端空窗。
- 既有正常對照候選成本不增加，救援期限、額度與狀態所有權不變，不啟用提前備援。固定配對、紅綠契約、安全及驗收限制見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2135-完整報告2026-10-24)。

## v2.1.34

- 緩衝候選 v5 加入校正緩衝不超過四秒的獨立確認，補足持續慢下降及未補足周期的漏報。正常配對回補即撤銷，既有正常對照的候選段數與總時間不增加。
- 診斷改為 schemaVersion 5／buffer-window-v5，新增白名單 lowBuffer 證據；離線讀取器分別解析 v1～v5，歷史結果不改。
- 一般 6／12／15 秒、長 seek 15／30／15 秒及全部狀態所有權保持，不啟用提前備援。紅綠契約、效用比較、安全及驗收限制見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2134-完整報告2026-10-24)。

## v2.1.33

- 緩衝周期欠量到期時，同時撤銷其確認額度；同筆樣本形成新欠量時重新累計兩秒，避免短暫下降沿用過期證據立即成為候選。仍有效的獨立短期確認保留。
- 救援期限、狀態所有權及 buffer-window-v4 格式不變，不啟用提前備援。紅綠契約、既有一百七十二次情境逐項比較與驗收限制見 [完整報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2133-完整報告2026-10-24)。

## v2.1.32

- 量測中繼資料僅接受 schema 2 的自有資料欄位；游標限定非負安全整數，冷卻時間限定有限、非負且不在未來。讀取不遷移，明確更新只保存四個既有欄位，避免重新寫入未知資料。
- 起播取得既有量測鎖後重新讀取最新游標並檢查世代，避免等待中的舊快照覆蓋其他更新；起播及健康量測游標在安全整數上限歸零。
- 四個持久鍵、既有鎖退化行為、探測資格、一般 6／12／15 秒及長 seek 15／30／15 秒救援、候選 v4 保持。完整契約、安全與分層限制見 [驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2132-完整報告2026-10-24)。

## v2.1.31

- 修復停用／釋放 VisibilityAdapter 時覆蓋較新 document.hidden／visibilityState 描述子的問題；只還原仍屬本次安裝的 accessor，保留較新設定、刪除與旗標變動。
- 描述子比對不執行 getter；正常完整還原、部分失敗清理、重複啟用及 control-loss 訂閱保持。一般 6／12／15 秒、長 seek 15／30／15 秒及既有救援與候選規則不變。
- 先紅後綠契約、來源隔離、安全及交付限制集中於 [完整驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2131-完整報告2026-10-24)。

## v2.1.30

- 唯讀緩衝候選加入周期欠量與已回補範圍：改善反覆微量回補造成的慢速耗盡漏報，抑制完整回補後重複出現的候選。診斷升為 schemaVersion 4／buffer-window-v4，附四個有界數值證據。
- 診斷容量檢查避免重複建立完整副本；公開快照與匯出仍為獨立副本，原容量、去敏及清除語意保持。離線工具補強輸入證明、分版本成本與獨立保留情境。
- 救援一般 6／12／15、長 seek 15／30／15 秒、所有權、額度與冷卻維持，不啟用提前備援。模型仍可能有多餘候選，不宣稱真實網站誤報率改善；完整證據與限制見 [驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2130-完整報告2026-10-24)。

## v2.1.29

- 緩衝候選改為累計創低區間確認；回補立即撤銷顯示，部分回補保留有界證據，完整補回或失效清除。診斷使用 schemaVersion 3／buffer-window-v3。
- 暖機後抖動、突發回補與鋸齒固定對照零候選，微量回補耗盡保留提前量；短持平及極小回補仍可能產生多餘候選，未量測真實網站誤報率。
- 一般 6／12／15 秒、長 seek 15／30／15 秒、所有權與容量保持，不啟用提前備援。完整功能證據及限制見 [驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2129-完整報告2026-10-24)；舊版本原件及歷史 FAIL 不改寫。

## v2.1.28

- 沿用既有 Monitor 取樣，以有界窗口產生影子候選，將完成傳輸列為旁證並加入既有診斷報告；不新增 UI、設定或持久資料。
- 救援時序、所有權、路線與播放動作維持；新增 143 單元與 16 整合案例，完整 1456 案通過，影子候選不啟用預測救援。驗證及限制集中於 [本輪報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BUFFER_TREND_2026-10-23.md)；實際工作與交付範圍見 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md)。

## 2026-10-20 工作區歸檔與文件清理（未發行）

- 過往 Release、歷史報告、圖片及已結案本機工作實際移入封存；現行與歷史閱讀入口見 [HISTORY](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/HISTORY.md)。本輪取代先前歷史原位的選擇，接受已搬移舊 main 網址失效。
- 保存完整原始文件 TAR、逐檔搬移證明及連結 URL 修改紀錄；Release 原件、安全封存、原始證據及既有日誌正文保持原樣。
- 新增唯讀離線 `archive:check` 並納入 verify；文件檢查分列精確歷史連結限制、私有證據及外部連結。實際驗證與本機存取限制另見 [工具日誌](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md)，目前工作狀態以 [TODO](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TODO.md) 為準。
- 產品來源、v2.1.27 發布時的 1134 案結果、版本、標籤及發布附件均不變；本輪不重開產品或瀏覽器驗收。

## 2026-10-17 文件與開發工具維護（未發行）

- 新增離線唯讀 `docs:check` 並納入 verify；文件分類、唯一權威、導覽、GFM、連結、版本及歷史正文保護可隨儲存庫重跑。
- 現行指南按責任收斂，歷史集中導覽，原報告路徑及相容錨點保留。工具驗證另見 [工具日誌](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/docs/TEST_TOOLING_REPORT.md#2026-10-17-文件重整乾淨副本與最終核對)；不改下列 v2.1.27 的發布時結果或產物。

## v2.1.27

- 2026-10-17 使用者指示跳過控制中心入口點擊，不作本輪驗收／結案阻塞，也不安排續測；保留原觀察，不轉算通過。此為發布後文件補記，產品與封裝不變。
- 結案後完整核對現行指南與公開 Markdown，補齊封存索引版本／歷史上限、現行與歷史時序區隔、內部契約說明及失效導覽。僅文件提交 main，產品測試數量、版本、標籤與封裝不變。
- 修復可信未完成尋位目標被失效歸零覆蓋；單一 Observer 保存不透明目標證明，真正 0、最新目標與可信播放交接有效，未知位置／新操作／所有者失效撤銷舊動作。
- 有證明的自有重載可跨首個有界 SDK 初始化 seek，結束 seeking 後依序還原位置／倍速／播放；沿用 15 秒期限及逐副作用最新資格，不接受第二 seek／核心或延長租期。
- 一般停滯改 6／12／15 秒，長 seek／未完成目標保留 15／30／15；同段升級保留起點、通知合併不重開額度，既有死核心 4 秒、長暫停 30 秒、生命週期兩次／90 秒冷卻維持。
- 補還原後進度基準、同步失效的 play Promise 拒絕處理及子元素 blur 邊界；新增 204 案，正式 1134／1134，安全差異 27 項 0 發現，IAB 自有來源 8／8。工具版本、設定、schema、依賴與執行期載入不變。
- [修復與驗收](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_RESCUE_FIX_v2.1.27.md)、[完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#v2127-完整報告2026-10-17) 分列發布及實際安裝；自然起因暫緩、歷史 FAIL 與矩陣不回寫，本輪未實測安裝故障救援。
- 已正式發布並核對main／標籤、唯一附件及公開latest全文。使用者完成更新後，完整新本體／singleton／hooks、Auto1／2倍正常操作及15秒播放通過；控制中心依明確授權開啟後視圖／關閉通過，入口／返回限制保留。後續僅現行文件提交main，標籤／封裝不回寫。

## v2.1.26

- 四階段收斂契約、XHR、選路與播放器／恢復；統一 SettingsChange，設定視圖只取得必要讀取及三個設定命令，合併單一用途小模型並保留型別轉匯出。
- XHR response／responseText 共用轉換與快取，JSON 保留原物件身分；原生 getter、metadata、open／send／abort、派送與清理權責保留。
- 選路抽出純請求／結果分類及證據組裝，協調器保有計畫、ID、事件、Vault／親和與等待後資格檢查；播放器綁定及 Monitor／Recovery tick 改為明確步驟，共用純進度事實而保留不同政策。
- 新增 41 案，完整 930／930、99 模組及分階段 verify 通過；固定安全差異 28 項及 5 份文件交叉審查，0 發現；IAB 來源傳輸／選路 23 案與播放器／UI／清理通過。Node／npm／TypeScript／esbuild／Prettier、依賴及產品 schema 不變。
- [完整收斂報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CONVERGENCE_v2.1.26_REPORT.md) 與 [當版完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2126-release-verification--2026-10-16) 分列自動、安全、來源、發布及實際安裝。BR-01 位置遺失仍未修復，歷史矩陣不重開。
- 已正式發布並核對唯一腳本／公開 latest。公開入口中繼頁受阻後，使用者完成更新；完整 v2.1.26 本體／唯一實例／hooks、指定影片 Auto 1／2 倍正常操作及控制中心通過、清理完成。本項為發布後 main 紀錄，快照不回寫。

## v2.1.25

- 將 16 個維護工具轉為 Node 原生 ESM TypeScript，保留 CLI、結構化報告、期限、隔離、清理及封裝語意；Node／TypeScript／esbuild 版本不變。
- 新增 Prettier 3.9.10、format／format:check，verify 納入唯讀格式檢查；啟用未使用宣告／參數與明確型別匯入，ESLint 暫緩。
- 分離儲存介面、共用模型與具名最小契約，架構檢查以精確路徑保障唯一寫入權責；拆分選路、診斷／控制中心及播放器／XHR，保留行為與所有權。
- 新增 34 案，完整 889／889、98 模組架構及 verify 通過；獨立安全差異 193 項、0 發現，IAB 來源隔離通過。[完整實作](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/MODULARIZATION_v2.1.25_REPORT.md) 與 [當版完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2125-release-verification--2026-10-14) 分列發布及實際安裝，BR-01 位置遺失仍未修復，歷史矩陣不重開。
- 發布後公開 latest 版本／大小／SHA-256 相符；2026-10-15 使用者更新後，完整執行本體／唯一實例／hooks、指定影片 Auto 1／2 倍正常回歸與控制中心操作通過。本項為 main 後續紀錄，已發布快照不回寫。

## v2.1.24

- 修復長暫停且核心未初始化時，網站忽略播放按鈕而未通知腳本恢復意圖。只接受目前播放器的可信播放 click，保留授權、操作所有權、拖曳、額度及期限。
- 政策重評後保留 15／30／15 秒；少量樣本不支持另訂秒數，沒有新增傳輸探測或更改 Auto／ABR。
- Tampermonkey 選單改為「⚙️ 開啟 BiliCDN 控制中心」。新增 14 案，全套 855／855，來源隔離及獨立安全差異 0 發現；[政策／修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md) 分列實際安裝及限制，不宣稱原自然停滯根因已定位。

- 後續實際 v2.1.24 的 Auto 1／2 倍正常長暫停後播放入口通過，但 BR-01 整體不通過；失效後使用者尋位位置遺失尚未修復。新調查 1 fail／2 pass 與已發布正式 855／855 分列，見 [位置報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md) 與 [當版完整驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2124-release-verification--2026-10-14)。

## v2.1.23

- 修正原線備援實體化、漸進式來源換序誤撤銷、pending 起播重開分頁預算、量測儲存拒絕懸置，以及成功回應撤回診斷進度。
- 原生確認後修正 XHR header 二次轉換與 body 轉換失敗後不能更正送出；保留跨 realm body、重入及既有政策／終止所有權。
- 新增 33 個正式契約，全套 841／841；獨立安全差異 0 發現。11 組 IAB 原生來源對照通過。發布／安裝見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CR01_CR05_FIX_REPORT.md) 及 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2123-release-verification--2026-10-13)。
- S-02 相對 URL／base 疑點未確認，沒有推測性修改；BR-01 跳過、P01／P02 封存安裝窗口不重開。

## v2.1.22

- 修正診斷複製：可信操作立即使用原生 Clipboard API；API 不可取得才交給 GM 純文字備援。原生失敗不重複寫入。
- 顯示可讀狀態及固定失敗提示，保留完整報告；pending 寫入跨關閉／重開不重疊，晚到結果不污染新視圖或搶焦點。
- 新增 20 個正式契約；安全差異、來源讀回／貼上、發布與安裝結果分列於 [P05 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/P05_COPY_FIX_REPORT.md) 及 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2122-release-verification--2026-10-12)。不宣稱修復 GM 通道本身；BR-01 保持跳過。
- 2026-10-12 已正式發布並核對唯一腳本附件與公開 latest。實際 v2.1.22 真實 UI 的 31,204 字元報告讀回／真正貼上全文相符，原剪貼簿完整復原與自有資源清理通過；只驗本輪複製，不重測既有通過項目。

## v2.1.21

2026-10-11 23:33:58（Asia/Taipei）[正式發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.21)。公開更新產物及新版實際安裝身分已核對；後續文件紀錄不回寫 Release 快照。

- 修正控制中心設定按鈕的 Enter／空白鍵被背後頁面快捷鍵取消，保留按鈕與表單原生預設操作、Escape 關閉及可信事件檢查。
- 在目前 ShadowRoot 的鍵盤冒泡邊界隔離；關閉／宿主重建清理監聽器，不新增焦點循環或全域攔截。
- 新增 10 個正式鍵盤契約；自動驗證、安全差異、來源與實際安裝分列於 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2121-release-verification--2026-10-11) 及 [BR-10 報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR10_FIX_REPORT.md)。BR-01 依使用者決定保持跳過。
- 實際 IAB／Tampermonkey：Auto 1／2 倍 Enter／空白鍵四案、關閉／切頁後命令完成兩案及完整診斷報告通過。複製驗證未通過，剪貼簿工具校準逾時、產品根因未確認，整份 UI 安裝矩陣不標為全部完成。
- 2026-10-12 僅補充 [P05 通道調查](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/P05_COPY_CHANNEL_REPORT_2026-10-12.md)：IAB 原生複製／貼上相符，PowerShell 仍讀 Windows 原內容，共同通道未成立而停止；沒有重跑產品或新腳本發布。
- 後續改用使用者批准的 IAB 真正貼上與讀回，實際複製全文不符、P05 不通過；單次 GM 明確格式校準也未生效，根因未定位。完整原內容保護及資源清理完成；只更新 [本輪紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/P05_COPY_IAB_RESULT_2026-10-12.md)，不修改產品或升版。

## v2.1.20

- 修正原生HAVE_NOTHING已保存新尋位目標時，新建立的恢復意圖仍讀取SDK舊位置。有限原生currentTime包含0優先，正常初始化後的SDK語意與例外回退保留。
- 新增16正式契約，保存前後控制所有權與現行恢復／路線政策不變；未新增API、設定、持久格式或Auto限制。
- 自動驗證、安全差異、Chrome原生6案／自有控制模型6案及實際安裝判定分列於 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2120-release-verification--2026-10-11)。完整BR-01不因子項修正自动通過。

## v2.1.19

- 修正 BR-01 自有重載後空媒體的可信鍵盤尋位漏取得新使用者身分；有限新目標即使沒有 seeking，也可在同一可信派送及穩定核心下取得完整新寬限。
- 保存私有 keyboardRevision／core，提交及清理重查同步重入所有權；pendingSeek、腳本還原、Auto／ABR、15／30／15、schema 2 與路線授權保持。
- 新增 14 正式案例，全套 755 項通過；Chrome 原生來源隔離 30／30 與獨立安全 2／2、0 發現完成。發布與完整安裝 BR-01 判定另見 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2119-release-verification--2026-10-11)。

> v2.1.18 已正式發布，修復 BR-09；公開更新產物、實際完整新版身分及同片 Auto1／2 基本回歸通過。自動驗證、安全差異、Chrome 來源隔離與安裝窗口各自記錄於 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2118-release-verification--2026-10-11)；舊條目保留當時狀態。

## v2.1.18

- 修正未初始化媒體位置改變（包含 0）沒有 seeking 事件時，舊保存位置仍可能回寫的 BR-09。
- 新增私有單筆原生位置基準及同步重入／生命周期核對；保留自有 reload 初始歸零與 pendingSeek 來源抑制，不授予新使用者修訂或重開救援期限。
- 新增 25 個正式回歸；全套 741 項與 Chrome 原生 1／2 倍速來源隔離通過。實際修補版安裝結果另列，BR-01 整體判定不因本輪自動結案。
- 完全未被觀察的原生位置往返維持明列限制，不新增 API、設定、schema 或 Auto／ABR 政策。

## v2.1.17

2026-10-11 **00:31:14（Asia/Taipei）** [發布 v2.1.17](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.17)，發行提交／peeled tag `1b87d3f759e479e67650e291b5a8d8f107102145`，annotated tag ref `87109266a5044055dffae653000f376ca6f0c80c`；發布時 main 匹配。唯一腳本 **332,575 bytes**，SHA-256 `4bb4601a91e5e752595a5a8ec1b4d8905036954f299d578ca93209c059ce6a06`；00:31:40 無認證公開 latest 的完整產物、版本、大小與校驗值匹配。00:32:42.615 的 exact v2.1.16 觀察保留；**00:34:48.957** 已核對新版完整 IIFE（329,134 字元）與 Release 執行本體一致、唯一 Runtime／ControlCenter，開始新版部分驗收。

基準 v2.1.16／`1e376978c757c0a1e622668fd04fdaad658dc7ef`，開始時工作目錄乾淨。實際 Auto 1／2 SDK reload 的同步 pause／null-core 過渡與 BODY Space pause／resume 校準，確認舊恢復動作會被自身正常初始化撤銷，而 BODY 新操作沒有新使用者修訂。詳見 [BR-01 後續修復](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)。手動 SDK 方法窗口不代表 Controller 自動救援；原外部核心切換與自然停滯原因仍獨立。

- PlayerAdapter 新增內部唯讀 own reload 證明，核對同 SDK／媒體／內容／user／reload 修訂、最多 15 秒及首個精確標記核心；新使用者操作、第二核心替換、外部 reload、hidden、reset、throw／reject 撤銷。SDK 未知初始化 seek 撤銷過期位置還原，不猜測為新用戶或重新計時。
- BODY/page 可信同一 keydown 派送內，Space／k/K 的 paused 或 ArrowUp／Down 的 rate 確實變化才取得一次修訂；既有 region 行為、輸入排除、派送後與腳本來源抑制維持。方法 cleanup 核對完整描述子／函式，繼承 shadow 及舊 Promise／timer／讀取所有權另有契約。
- Monitor／Recovery 協調有界自有準備、終止優先、兩個實際進度與初始化／seek 採樣基準；新操作仍撤銷舊還原。來源隔離捕捉的 lease 跨期與重複 fallback 均補正式契約並修復；failed 後 SDK resume 不建立重複救援。Auto、15／30／15、重載額度、breaker、影音隔離、公開 API 與 schema 2 不變。
- 原正式六項 **3 fail／3 pass**、BODY 原 30 項 **10 fail／20 pass** 保存；Player 新 50 契約、adapters **102／102**、application **231／231** 通過。最終 **19 套件／716 項**、typecheck、architecture（44 個 runtime 模組）、verify 及 diff 檢查通過；獨立安全 **11／11 覆蓋、0 候選／發現**，最後 Chrome 來源隔離 **22／22**（12 個控制模型、10 個真正可信輸入）通過。安全掃描後三份版本 JSON 變更另行核對；來源 iframe 的合成媒體／FakeClock 不是新版安裝證據。[v2.1.17 安裝矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.17_ACCEPTANCE.md) 仍待完成；上一版完整 TEST_REPORT、Release 快照與安全封存不改寫，後續文件 main 不改發行標籤。
- 實際 Auto 1／2 倍 BODY Space pause／resume、鍵盤短 seek 與時間／影格進度正常；兩段各一次自動自有重載恢復，累計 reloadCount1／2，SDK新整數目標保留，Adapter 沒有回寫舊保存位置。原受控長窗口先遭網站 pause／外部核心撤銷，更晚恢復不回填完整15／30／post15；Network pump／截斷限制及 Auto 1 兩次12秒未成立前提保留。完整逾時、真正背景／gate、晚到SDK及其他操作矩陣仍待，沒有新已確認缺陷。
- 安裝工具12項完整描述子還原、timer／liveXHR／held歸零、patterns空；已知2,027 request ID記憶體／持久零匹配，保留歷史drop與startup／challenge未成立限制。原錯誤postcheck的TypeError保存，後續獨立正確核對工具entry移除及正常Auto1播放；不能據清理結果補算完整安裝矩陣。

## v2.1.16

2026-10-10 **21:05:38（Asia/Taipei）** [發布 v2.1.16](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.16)，基準 v2.1.15／`f0c2d39`，發行提交／peeled tag `ff0cb07063032aeb49a9e52ccc630685bec46cf8`，annotated tag `0dc8c0590ad3a63282c029fdc0d2e3ab56c1bbbe`；遠端 main 在發布時匹配。唯一腳本 **320,794 bytes**，SHA-256 `5eaeb8444503886244b06f81cb24a81081720a0ea5dcb978c284c776eb05e8d4`；21:06:11.073 無登入公開 latest 的版本、大小與校驗值匹配。**BR-08 修復與發布完成**；21:07:51 的實際 v2.1.15 觀察保留，21:11:07.331 指定影片已核對 v2.1.16 完整本體、singleton 1 及 hooks，開始取得新版安裝證據。修復／案例對照見 [BR-08 修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR08_FIX_REPORT.md)，來源隔離與實際新版結果分列於 [v2.1.16 驗收紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.16_ACCEPTANCE.md)；[v2.1.15 原缺陷](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md) 與歷史 Release 保留原樣。

- 補入目前播放器區域內的 `.bpx-player-progress-wrap` 命中，沿用既有 inner／舊版／slider；可信進度按下即取得拖曳保護，涵蓋未提交 seek 的預覽。單一手勢綁定 pointerId、媒體、播放器及內容生命週期，同指標可信結束事件才能釋放；新手勢、同步重入及舊終止事件維持所有權。
- VisibilityAdapter 在既有可信失焦／真正 hidden guard 前通知內部 control-loss，入口明確注入並清理訂閱；監聽器例外不破壞原 guard。reset、媒體／播放器替換及生命週期失效撤銷手勢，不新增拖曳 timeout 或 pointer capture。
- Monitor 的停滯／watchdog／冷起播三個入口均排除 dragging，清除舊停滯與連續計數而不消耗起播嘗試。Recovery 在讀取保存值前後核對 controls，提交前重查資格、生命週期／操作／媒體／核心、既有 token、breaker 與重載額度；晚到 reload／play 的所有權防護保留。
- 一般停滯於釋放後第一個合資格 tick 建立新 15／30 秒期限，位置 0 有效；未進展冷起播仍依原 firstMediaAt 與既有一次性預算評估，可能釋放後立即救援。Auto／ABR、15／30／15、影音隔離、Vault／政策規則、公開 API／應用層快照及 schema 2 不變。
- 原七個正確契約先保存 **3 fail／4 pass**，修復後通過；全套 **637 正式案例**、typecheck、architecture、verify **v2.1.16** 與 diff 檢查通過。獨立 Codex Security 最終差異 **14／14 完整覆蓋、0 可報告發現**；Chrome 來源隔離 **31 個有效案例通過**，兩個無效校準窗口排除，清理完成。
- **實際新版安裝驗收部分完成**：指定風景影片 Auto 1／2 倍的 wrapper／inner 四個超過 32 秒拖曳窗口均有保護與釋放證據、腳本重載 0；正常播放／暫停／短 seek 與約 12 秒 video-only 延遲後的實際時間／影格恢復取得證據。延遲兩窗各在無進度達 15 秒後提交一次合法路線備援，audio 通行、核心重載 0、受控學習樣本 0。2 倍的後續 recovered 獨立觀察與前窗有缺口，未計連續時序；釋放後網站提前暫停／換核心只證明撤銷，完整 15／30／15、操作／晚到 SDK／真正背景與交叉回歸矩陣仍待完成。來源隔離及 Node 契約不能替代安裝版，原 87.785 秒自然網路起因及其餘完整產品驗收保持獨立。

## v2.1.15

2026-10-10 **18:57:18（Asia/Taipei）** [發布 v2.1.15](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.15)，基準 v2.1.14／9d98d09，發行提交／peeled tag `3f7c73335a58dd89d4bc8a4209b7ecf3c70acaf8`。唯一腳本 **317,487 bytes**，SHA-256 `affedbeef854462c60fd5fd68947fc4c37ef7ddb7bd2922e72fed6cca6b342bf`；18:57:38 無登入公開 latest 核對匹配。BR-07 修復與發布完成，實際完整新版 body／singleton 1 已於 19:04:00 核對，安裝結果分列。交付見 [BR-07 修復](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR07_FIX_REPORT.md)，原 [缺陷報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md) 保留。

- 同時捕捉可信 keydown／keyup，各自建立同派送候選；每派送實際新 seek 更新一次使用者修訂，同派送多入口去重，repeat 或 keyup 各自新尋位各自計數。
- 冒泡確認與清理使用實際事件種類；重入與舊 timeout 維持候選所有權，派送後工作不能取得身分。不引入按住狀態、延遲窗口或新的公開 API／持久欄位。
- 原五契約先保存 2 fail／3 pass→修復後 5／5；BR-06／BR-07 **100／100**（40＋60）、全套 **19 套件／574 正式案例**、typecheck、**44 個執行期模組**架構與最終 verify **v2.1.15** 通過，Chrome 來源隔離 **40／40 有效案例**通過；獨立安全差異完整覆蓋，**0 可報告發現、無未處理候選**。新版實際安裝驗收分列待完成，Release 快照保留封裝時狀態。
- Auto、15／30／15、腳本還原來源抑制、影音隔離、Vault 授權及 schema 2 不變；[新版安裝矩陣](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.15_ACCEPTANCE.md) 與來源隔離分列。
- 發布後 Auto 1／2 倍正常鍵盤及新 15 秒寬限通過；約 12 秒 video-only 釋放後有進度、各一次備援而無核心重載。2 倍達 30 秒一次重載，其後 paused，完整 15 秒退出仍待驗收。續測新增 **[BR-08 外層進度拖曳漏辨](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md)**：按住期間 15.079 秒誤觸備援，尚未修復；私有七契約 3 fail／4 pass 與正式 574 分列。本輪只補報告，不改已發布來源／產物。

## v2.1.14

2026-10-10 15:55:30（Asia/Taipei）已發布，基準 v2.1.13／45a4420，發行提交／標籤 `056d1a4a9607ed8e96dda45880ec4f82522230a2`。唯一腳本 317,276 bytes，SHA-256 `fc2a38d182fd94b3c2ffc786510e858f99f41d702ed279a6c88da7edc0d6c02a`，公開 latest 與實際安裝本體已核對。見 [BR-06 交付](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR06_FIX_REPORT.md)。發布後調查確認 [BR-07](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md)：原策略漏掉網站右鍵 keyup，尚未修復；封裝快照保留發布準備當時狀態。

- BODY／頁面可信 seek 鍵只在同一 keydown 派送內實際尋位時取得一次新使用者身分與完整寬限；不使用 250 ms 窗口。
- 排除 editable／控制中心／IME／修飾鍵／合成／忽略命令／延後工作及腳本還原；候選綁定生命週期／媒體／播放器，私有參照、計時器與 listener 確實清理。
- 原 2 fail／3 pass 保留，新增 40 正式契約，全套 514／verify 通過；独立安全差異 7 檔、0 可報告發現，Chrome 來源隔離 15／15，安裝矩陣分列。
- Auto、15／30／15、影音隔離、BR-02～05、Vault 授權、schema 2、公開設定與更新 URL 保持原契約。

## v2.1.13

2026-10-10 13:07（Asia/Taipei）已發布，修復 BR-01 A／B／C；基準 c924b0216fe0a8f7a624f391d44b36660daca433，來源／標籤 fc2b3b5ed58e307d8c87e2326769cfa8a390cf46。唯一腳本 314,188 bytes，SHA-256 646515874ea4088b11830907826c5d1275f823c155a5fb1523999a9755ffa816，公開 latest 與實際載入 body 核對一致。安裝版部分結果及待完成矩陣見 [驗收紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.13_ACCEPTANCE.md)；封裝快照保留發布準備當時狀態。見 [BR-01 交付](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR01_FIX_REPORT.md)。

- Auto 長 seek／活核心停滯：15 秒最多一次合法 video 備援，30 秒最多一次核心重載，重載後 15 秒無進度確實退出；網站重試與表示切換不延長同段期限。
- 新使用者操作、drag／pause／hidden／失效撤銷舊還原；最新位置包含 0，操作前重查 Vault／政策／核心／媒體身分。音訊備援仍不建立影片恢復。
- 首次採樣、seek 跳躍或尺寸不代表恢復，兩個連續實際播放進度採樣才 recovered；正常 Auto 降畫質不受干預。既有死核心／冷起播／長暫停與起播 gate 預算保留。
- 新增 26 正式契約，全套 474 與 verify 通過；獨立 Codex Security 17 檔完整覆蓋、0 可報告發現，來源隔離 22／22。安裝版與原 87.785 秒自然網路原因仍單獨列明，schema 2／依賴／公開設定／更新 URL 不變。

## v2.1.12

2026-10-10 04:24:04（Asia/Taipei），從 `cdbb10b3e9ce8f56485dd427dd38d10e848ba005` [發布 v2.1.12](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.12)，04:24:40 公開 latest 核對版本、大小與 SHA-256。交付與驗證見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR04_BR05_FIX_REPORT.md) 與 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2112-release-verification--2026-10-10)。

- XHR 保存原生 readyState getter；內部準備最多兩次，每個同步邊界重查所有權與最新合法目標。gate continuation 例外確實終止，已送出請求不重播。
- 原生 send 尚未接受的例外清除 pending 歸因，不建立 CDN 失敗樣本；直接 send 保留同步原例外。
- 起播 gate 取消使用 signal.reason，保留 Error、物件及 falsy 原值；其他 Fetch／XHR waiter 與每分頁預算不受單一取消影響。
- 新增 66 個正式案例，全套 448 個。真正 Chrome 來源隔離 36／36；BR-02／03 對照各 31／31。發布後實際新版 Tampermonkey 35／35 共用 gate 矩陣及同片基本回歸通過；作廢輪與資料清理限制見 [安裝版紀錄](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/CHROME_v2.1.12_ACCEPTANCE.md)。
- 產物 298,785 bytes，SHA-256 c3874efbf718a3eebcc64cf2591d1a328d7ddde1aac40b7d91faf593f7c6e28d。schema 2、依賴、公開設定與更新 URL 不變；BR-01 不在此輪修復。

## v2.1.11

2026-10-10 01:52（Asia/Taipei），從提交 `d3d1bc3185d51b62891920135b4126441e059696` [發布 v2.1.11](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.11)，修復 BR-03；01:53 公開 latest 下載的版本、大小與 SHA-256 已核對。修復前後契約、安全與 Chrome 來源隔離見 [BR-03 報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR03_FIX_REPORT.md)，發布讀回見 [該版驗證](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2111-release-verification--2026-10-10)。

- 以所屬 playurl 請求的唯一、有效 cid 優先識別內容；相同 cid 的清單排列或完全不同畫質／編碼組仍保留 epoch，不同 cid 即使共用路徑也同步撤銷舊工作。
- 缺少 cid 時，以順序無關的完整父目錄集合備援；影片／音訊分開、容量為 128／64，保留重疊歷史並確定性淘汰。無 cid 也無共同路徑時保守重設。
- Fetch／XHR 保存請求建立時的 cid；failed open、同步重入及重複 getter 保持所有權，低信任提示不能污染內容基準。cid 不授權 Native、不進入持久資料或診斷；schema 2 不變。
- 新增 43 個正式案例，全套 382 個；獨立 Codex Security 完整覆蓋 14 個來源／測試檔，0 個可報告發現。真實 Chrome 來源隔離 BR-03 31／31、BR-02 31／31 通過，Tampermonkey 修復版待驗收。
- AGENTS 記錄使用者的持續授權：修復及必要驗證完成後，自主提交、升版、推送及發布可供腳本更新的 Release；發布後核對公開下載。當次明確限定工作範圍仍優先。
- BR-01 停滯、真正 startup gate 交錯與 R04 完整安裝版驗收保持獨立；GitHub Release 僅附使用者腳本，舊 Release 不覆寫。
- 使用者腳本為 296,341 bytes，SHA-256 `9b84b4702d3c272d59f85421fa65a6a2401be59cad7790392318ff4e87bf99b9`；已通過 v2.1.11 的 typecheck、architecture、382 案例及完整 verify。

## v2.1.10

2026-10-09，依使用者授權從提交 `49995fbc29ee638739487b3a27aa5c4a662a8741` [發布 v2.1.10](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.10)，修復 BR-02 XHR `open()` 例外安全性。原始調查、修復前後契約與真實 Chrome 隔離證據見 [修復報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/BR02_FIX_REPORT.md)，發行與更新狀態見 [v2.1.10 歷史驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2110-release-verification--2026-10-09)。

- 參數先依原生順序轉換一次，候選 metadata 暫存後才呼叫原生 open；成功才釋放舊請求，失敗保留原所有權與例外。
- 同步事件中的 send／abort／再次 open 遵守最新所有權；failed open 不再吞終止事件、倒退虛擬 DONE 或錯誤允許第二次 send。
- Chrome 同步選項錯誤造成 UNSENT 時，只重新準備尚未送出的 waiting 請求，重查政策並保留選項／headers；已送出請求不重播。
- 新增 40 個正式契約，全套 339 個案例；BR-02 安全差異審查完整覆蓋兩個來源／測試檔，沒有可報告的新安全發現。
- 真實 Chrome 來源隔離驗證 31／31 通過；Tampermonkey 修復版及指定風景影片的播放／暫停／seek 回歸仍待更新後驗收。BR-01 停滯原因保持獨立待定位。
- schema 2、持久資料、依賴及更新 URL 保持不變；不改寫舊 Release。
- typecheck、architecture、339 案例與完整 verify 通過。使用者腳本為 293,972 bytes，SHA-256 `f30464996ee9da7e3b655e029746693e3db1c8b547ea70ed44a794d00a04acf8`；GitHub Release 只附此腳本。

## v2.1.9

2026-10-09 從提交 `7ef87c0ec456f13895a0ba770a5b7a54baab52a7` [發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.9)功能與競態修復，共 17 項；逐項來源與回歸契約見 [修復對照報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/FUNCTIONAL_FIX_REPORT.md)，發布讀回與驗證範圍見 [v2.1.9 驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v219-release-verification--2026-10-09)。

- 內容切換同步撤銷舊量測、監控及恢復工作；seek、首次採樣與晚到 play 結果遵守動作所有權，音訊備援不建立影片重載意圖。
- MP4／FLV 可信來源刷新時撤銷過期授權；正規化內容鍵、固定主機優先與政策版本檢查避免舊請求重新控制路線。
- 每次執行使用隨機樣本 ID 前綴，量測取得鎖後重查安全條件；schema 2、持久鍵及舊樣本相容性保持不變。
- XHR 送出前重查政策，隔離等待、送出及終止狀態，修復取消／重用、文字／JSON 回應與同步 setter 相容性。
- Catalog 單節點設定在鎖內合併；控制中心過期回呼不能重開視窗或覆蓋新頁面。
- 型別、架構、299 個具名測試案例及完整 verify 通過；獨立 Codex Security 差異審查完整覆蓋 41 個變更來源檔、0 項可回報發現。Chrome／Tampermonkey 新差異尚未實測。
- 使用者腳本為 292,728 bytes，SHA-256 `051066c36a2e90aa19507671de75483667beb9757502b54f44522e4390b07f55`；GitHub Release 只上傳此腳本，更新 URL 維持原位。

## v2.1.8

2026-10-04 [發布](https://github.com/YUIAOI7592/BiliCDN_TW/releases/tag/v2.1.8) MP4／FLV 修正，GitHub Release 附件只有使用者腳本。自動驗證、安全審閱、標準 Tampermonkey 更新及授權的 MP4 試片／公開 DASH 回歸已完成；詳細證據、安全報告的 `partial coverage`、較早 DASH 緩衝及完整公開 MP4／FLV 覆蓋限制見 [v2.1.8 驗證報告](https://github.com/YUIAOI7592/BiliCDN_TW/blob/main/archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)。下列 Catalog 指內建節點清單，Native 指原生簽名路線。

- 在 DASH 之外接納已辨識的 MP4／FLV `durl` 容器，保留分段順序與中繼資料。必要漸進式輸出先全部規劃才寫回 URL；漸進式／混合輸出失敗時原子拒絕，不提供部分改寫的分段清單。
- 透過當前 Vault 的不透明識別碼取得各漸進式分段的安全 Catalog 來源；主來源不可改寫時，可使用同段安全備用來源。保留 Native 來源授權、歸因及限制。
- 保留全部 11 個 Catalog 內建主機，其中 4 個預設不可用。起播探測最多三個並行候選，共用三秒窗口；其餘合法 Catalog 候選仍參與排名、備援及後續健康探索。僅使用 Catalog 的播放器輸出最多五個不同主機的備援。
- 僅使用 Catalog 的起播沒有有效量測時，不提交測速贏家，由最終送出對完整剩餘合法池排名。保留安全的當前 DASH 查詢字串處理，區分可改寫 PCDN 來源能力與 Native 可選資格。
- 固定主機、Catalog 覆寫設定或原生來源設定變更後，失效計畫並重設量測／恢復，避免等待中的探測覆蓋新固定主機。
- 將布林值形式的 playurl 接納結果改為型別化結果。Fetch／XHR 檢查 `accepted`；嚴格 Fetch 拒絕維持 HTTP 503，XHR 保留原生 HTTP 狀態。顯示一筆有界的最近格式／數量／`code`／原因摘要，不包含原始回應本文、簽名 URL 或例外文字。
- 新增漸進式 playurl／選路／傳輸及安全摘要契約套件。自動／安全證據集中於 TEST_REPORT；Chrome／Tampermonkey 回歸依序在發布及標準更新後完成。已批准的 v2.1.6 驗收維持結案。
- 從標籤提交 `b6e2ff11ef53ce3a338cc197c90edecdf0bb2b60` 發布 v2.1.8，保留較早 Release 產物。使用者腳本（使用者腳本）為 285,037 bytes，SHA-256 `c2bda1e0be4b086e7622e34d3fba0a6cdfdd5eb612afea700289758112c9eb4f`。

## v2.1.7

- 將應用層協調、瀏覽器導覽／排程／播放意圖介面、playurl 登記、量測中繼資料、路線／輸出政策、Fetch／XHR 攔截及有界 Range 探測拆成明確模組。
- 設定結構與預設值、內建 Catalog 清單、Native 來源選用開關、原線對照、介面能力及診斷欄位語意維持與 v2.1.6 相容。
- 防止已釋放的生命週期觀察器及量測鎖重設前的等待者提交舊工作；探測已預先取消或中途打斷時清理讀取器，不產生有效量測結果。
- 將行為測試拆為獨立套件，新增抽象語法樹（AST）的依賴／權責與匯入純度檢查，強化唯讀快照及型別化測試情境。
- 在暫存目錄驗證封裝校驗值，不覆寫既有發行版。未新增執行期依賴、遠端程式碼、Worker 攔截或 CI/CD。
- 保留已完成的 v2.1.6 Chrome 驗收。v2.1.7 自動驗證與來源安全審閱證據分開記錄；安全報告保留已說明的過時覆蓋標記。

## v2.1.6

- 新增持久化開關，決定正常選路是否考慮 Bilibili 提供的 Native 來源；既有及新建 v2 設定均預設關閉。每分頁的原線對照模式仍維持獨立。
- 預設正常模式只提供、探測及送出安全產生的內建 Catalog 路線。無法產生允許的 Catalog 路線時，在送出前阻擋媒體請求，不退回 Bilibili 提供的原始或備用 URL。
- 精確簽名 URL 保存在當前內容週期的 Vault，供歸因及明確使用這些 URL 的模式使用。保留主機限制、腳本停用時的直通及已送出的網站請求。
- 有界的來源追溯索引已滿時，省略關閉 Native 來源後無法辨識的外部播放器備援。
- 未新增 Catalog 主機、執行期依賴、遠端程式碼或歷史修補附件。

## v2.1.5

- 區分選定備援、已送出請求、符合條件的影片資料，以及與該路線接手一致的播放進展。仍在切換備援當時既有緩衝內的進展標為未確認；另一影片主機成功時產生混合證據。
- 新增有界的播放器時間軸，以及各次備援的成功、失敗、中止與逾時證據。逾時與中止分開；核心恢復標為播放器進展，不視為 CDN 確認。
- 顯示所選路線的保守速度與需求的關係，保留既有決策原因、路線選擇、CDN 清單、探測預算及重載門檻。
- 落實記憶體內 128 KiB、匯出 96 KiB 的診斷上限；報告大幅截短時仍保留事故觸發原因及最近備援摘要。診斷不新增簽名媒體 URL 或查詢字串。
- 完成來源層契約及安全差異審閱。真實 Chrome／Tampermonkey 故障重現安排在安裝此更新後進行。

## v2.1.4

- 啟用時只正規化 Fetch 請求一次，主機檢查及原生送出均使用同一個 `Request`，包含等待起播或單頁應用（SPA）世代變更之後。過時世代的請求送出前仍檢查當前主機限制。
- 同一媒體表示的可信 playurl 資料到達時，取代信任較低的頁面／播放器 Native 候選。撤銷舊不透明識別碼、計畫、無效主機標記，以及延遲探測／證據的授權；內建 Catalog 資格不變。
- 拒絕主動量測重新導向；起播及健康探測必須取得獲准主機直接回傳的 206 Range 回應。保留既有窗口、位元組上限、冷卻及播放備援行為。
- 依變更風險使用 Codex Security，不一律禁止或要求每次發行都使用。本版執行安全差異掃描，並針對全部三項發現進行驗證。

## v2.1.3

- 以易懂的繁體中文改寫控制中心及播放器面板標籤。總覽說明播放、所選 CDN、腳本實際觀察的請求／回應主機、歸因、備援及量測，主要介面不以內部狀態碼呈現。
- 說明每分頁原線對照模式只使用 Bilibili 提供的原始或備用 URL，不測速或自動切換，並於啟用後套用至新的播放。以使用者用語解釋設定、停用的操作及診斷報告。
- 保留報告原始技術資料供排查。路線、限制、播放、探測、恢復、儲存及網路行為均未改變；v2.1.2 保持原貌。

## v2.1.2

- 以有界的原始／輸出主機、主／備援角色、來源及決策 ID 中繼資料，連結 playurl 輸出與後續媒體請求。沒有可辨識媒體路徑的精確簽名 URL 仍僅供觀察，但保留此主機層追溯關係；簽名 URL 不進入診斷。
- Catalog 403 在後續排名、備援組裝及健康挑戰選取中，只表示當前串流／主機配對不相容。不因單一相容性回應而全域懲罰該 CDN。
- 分別追蹤合法備援的已規劃、已進入攔截、已觀察回應或請求失敗狀態。後續狀態必須關聯同一決策及請求；無關的同主機請求不能確認備援。沒有合法不同路線時清除較早備援，不將其顯示為當前備援。
- 新增每分頁原始簽名 URL 對照模式供排查。不產生合成 CDN URL、主動探測或腳本自動路線／核心恢復；既有黑名單、失效及預設限制仍適用。禁止的主來源可提升自身合法簽名備援。完整重新載入會退出此模式。
- CDN 清單、評分公式、播放速率行為及探測上限不變。未執行 Code Security 掃描，未產生歷史修補檔案。

## v2.1.1

- 播放器監控或介面啟動前先安裝並驗證 Fetch／XHR 攔截；部分安裝失敗時，回復該次已安裝的攔截並回報狀態。
- 即使路徑缺少已知媒體副檔名，仍辨識當前內容週期的精確簽名媒體 URL。這些不透明 URL 僅供觀察，不合成改寫、不作 Native 選取、不產生健康樣本或主動探測。
- 送出前重新檢查已辨識的 GET 及非 GET 媒體主機。非 GET 請求保留原 URL，但不能直接送至黑名單、失效或停用主機；XHR 在設定變更或起播等待後於 `send()` 重新檢查。
- playurl 輸出保留合法的不透明簽名主來源及備用 URL，移除禁止的來源。Fetch 的 `Request` 輸入及 XHR 逾時／中止／重用行為仍由契約涵蓋。
- 分別回報攔截安裝、媒體辨識、原生呼叫及回應階段。明確的 XHR 逾時標為略過預檢，不代表略過攔截；只有 Chrome 開發者工具的網路面板（Network）能確認實際瀏覽器請求。
- 保留 CDN 清單、排名、播放速度、編解碼器偏好及恢復策略。未執行 Code Security 掃描，未產生歷史修補檔案。

## v2.1.0

- 首個可歸因的播放器媒體 Fetch 或非同步 XHR 共用一個最長三秒的冷起播預檢閘門。以有界 Range 讀取，並行探測最多三條不同且合法的精確簽名或 Catalog 路線；窗口未得結論時放行合法原線或替代路線。
- 此影片產生的 URL 取得 16 KiB 相容性回應後，才重用近期跨分頁 Catalog 吞吐量。完整起播樣本寫入既有證據儲存元件；單靠探測永不開啟持久主機斷路器。
- 防止無法歸因的首個媒體請求盲選第一個 Catalog。保留精確簽名備援，包括 Catalog 主機上的備援；永不送出黑名單預檢候選。
- 15 秒後偵測沒有進展、沒有緩衝的初始停滯，最多提交一次合法不同主機備援，不懲罰原來源。播放器仍停滯時，既有 `RecoveryController` 可重載核心一次；實際恢復仍須新的媒體證據。
- 將每輪單一健康挑戰者改為最多三個依序且公平的候選，沿用跨分頁十分鐘冷卻。無效及 HTTP 4xx 嘗試有界，後續輪次略過；健康探索永不切換播放主機。
- 保留使用者選定的播放速度、v2 儲存、CDN 清單、媒體種類隔離及嚴格限制。未執行 Code Security 掃描。自動結果與更新後 Chrome 驗收分開記錄。

## v2.0.4

- PCDN 標記、直播、資源及特殊連接埠媒體 URL 直通前，先套用黑名單、失效、Catalog 停用及預設不可用限制。未受限制的特殊媒體保持原狀；禁止主機無法安全改寫時於本機阻擋。
- 媒體尚未確認所屬媒體表示時，同時依影片及音訊限制篩選候選與送出主機，不預設為影片。即使 XHR 在腳本停用時開啟，仍於 `send()` 重新檢查。
- 控制中心主機黑名單同時涵蓋影片及音訊。先前已儲存、由使用者建立的僅影片黑名單列，載入後套用同一有效範圍；其他按種類的限制保留其範圍與期限。
- 在 Catalog 啟用開關旁顯示作用中的黑名單／失效懲罰。保留設定、證據、路線排名、播放速率及量測預算；未變更 Worker 攔截或新增主動網路工作。
- 來源層 Fetch／XHR、playurl 及控制器契約通過。這些適配器以外由瀏覽器發起的請求，以及送出後重新導向，無法追溯阻擋；針對性 Chrome 驗收安排在安裝後。未執行 Code Security 掃描。

## v2.0.3

- 首次使用某影片畫質時，依該群組自身能力解析已觀察的影片親和主機，不復活其冷起播計畫。
- 保留精確 Native URL、明確播放器備援、既有請求群組恢復、固定 CDN 及主機限制。未新增探測或中止懲罰。
- 健康的短暫恢復播放後，清除過時的暫停待命診斷；不增加恢復權杖或重載。
- 保留已發布的 v2.0.2。來源層重現通過；針對性 Chrome 驗收安排在使用者安裝後。歷史黑畫面原因仍未確認。

## v2.0.2

- 從播放器主／備援輸出篩除禁止主機，包含受阻根來源、無效 Native 路線及主機鎖定還原。主動挑戰者重用限制檢查。
- 當前內容週期的 Vault 追蹤有界的精確輸出角色。播放器請求合法備援時給予明確協調的備援決策，不改寫回主來源；固定模式及影片／音訊隔離仍有效。
- 瀏覽器未提供回應 URL 時，`responseHost` 回報 `null`。保留送出目標的失敗歸因，並區分最近成功與最新中止。
- 以連續有效監控週期偵測持續未初始化的核心，自動擷取診斷證據，不將暫停狀態視為重載授權。
- 第一個符合條件的暫停監控週期即安裝臨時播放觀察器；保留既有可信長暫停啟動及單次恢復限制。
- 手動標記停滯時保留自動凍結的事故，分開計算滾動情境到期，並在主機旁顯示傳輸結果／狀態。
- 保留使用者選定的播放速率、v2 學習／設定、既有 CDN 清單及量測預算。未變更 Code Security 或 CI。
- Chrome 驗收安排在發布及使用者安裝後；本版不確立所有歷史黑畫面的原因。

## v2.0.1

- 送出時擷取不可變的請求情境，保留世代、內容週期、歸因及實際送出／回應主機，不依賴目前啟用的媒體表示。
- 合併穩定媒體表示群組與產生的 Catalog 別名；MPD 接納維持唯讀，證據更新時保留符合資格的已提交路線。
- 彙總成功傳輸、限制排名明細，並優先保留事故證據，不清空報告事件陣列。
- 保留播放器重載失敗原因，處理非同步重載／播放拒絕，不建立重試迴圈。
- 顯示近期請求／回應歸因；沒有合適影片觀察時，停用封鎖目前影片主機的操作。
- 移除每秒強制寫入 2x。尊重使用者播放速度；只在無法取得速率時以 2x 估算需求，核心恢復後還原已保存的速度。
- 保留 v2 設定及健康資料。未執行 Code Security 掃描，未產生歷史修補或變更 CI。
- 依使用者要求先發布，再作針對性 Chrome 驗收；真實瀏覽器結果仍待驗收，未宣稱通過。

## v2.0.0

- 以嚴格 TypeScript 重建執行期，明確分為領域、狀態、應用、適配器、使用者介面（UI）及診斷層。
- 以有界影片／音訊證據、保守吞吐量及按種類斷路器建立確定性的 Catalog／Native 排名，取代 v1 路由器。
- 新增單一安全挑戰者模型；起播不作主動量測，健康探索永不改變親和主機。
- 引入當前內容週期的不透明 Native 路線識別碼；完整簽名 URL 永不持久化或回報。
- 新增僅供 v2 使用的設定、限制、證據及協調儲存，採用 Web Locks 與 Tampermonkey 值變更同步。
- 以可追溯路線決策及恢復動作統一傳輸、Watchdog 與播放器核心恢復。
- 保留 2x 播放、AV1／HEVC 偏好、自動畫質、背景播放、WebRTC 阻擋、手動 HTTPDNS 政策、嚴格限制、控制中心及以失敗為主的事故紀錄。
- 移除 v1 儲存遷移、標頭設定、公開頁面 API、相容別名、AutoPilot HTTPDNS、多候選競速、延遲探測、舊測試情境及歷史修補產生功能。
- 官方支援限於當前 Chrome 與 Tampermonkey。
