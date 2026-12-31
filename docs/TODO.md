# 目前工作

現行版本 **v2.4.9**。本頁只維護工作狀態、未完成項目及停止邊界。驗收結果見 [TEST_REPORT](TEST_REPORT.md)，歷史證據由 [HISTORY](HISTORY.md) 追溯。

<a name="另案處理的產品契約"></a>

## 目前狀態

**v2.4.9 已正式發布並完成[公開交付核對](TEST_REPORT.md#v249-release)。** [首次查證](TEST_REPORT.md#v249-iab-r1)發現內建瀏覽器仍載入 v2.4.8。待 Tampermonkey 更新後直接核對本體，再執行未開始的 1×、2× 順播與緩衝內外拖曳。

[v2.4.8 實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-iab-r1)已結束。停用原因顯示、試切及沿用缺少實站樣本，不追加窗口。

[v2.4.7 實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)已結束。停用站未進入當前影片排名，且沒有可試切的備站。兩項實站證據維持不足，不追加窗口。

[v2.4.6 公開交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-公開交付核對2026-12-25)與[安裝後實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)已結束。未自然出現的補發、試切與恢復情境保留原判，不追加窗口。

[v2.4.5 安裝後觸發驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-iab-r1)已結束。六次判斷符合預期，1× 實際補發一次。2× 三次均已先派送，未出現應補發情境。不追加窗口。

[v2.4.4 實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-iab-r1)已結束。兩次緩衝外拖曳只匹配路徑，未驗證比速與沿用。保留精確來源限制，不追加窗口。

[v2.4.3 安裝實測](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)的兩次緩衝外首段都受串流鎖限制。後續受控測試可驗證 403 導致的確認問題，不能追認上次首次鎖定的原因。前版窗口維持結束。

[v2.4.2 實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)中，2× 緩衝外拖曳超過 10 秒的 FAIL 保留。現行選路保留既有主方案，單憑路徑提示仍無權改派。重複區間的來源和成本未定。首次突降及缺少備站實傳仍可能延遲恢復。下載中途缺乏獨立改派資格，保留網站重試，不重開舊窗口。

**2× 非手動跳位暫緩修復。** [前版 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1) 的失敗保留，[後續調查](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)已定位站方沿用舊音訊起點。尚無法在寫入前單獨辨識並撤銷這項校正。未來須先找出能保留正常續播、手動與章節跳轉、重載和半秒救援的專屬入口。

舊版分組開關已移除。自然切網、實機緩衝寫入與還原、資料量與降速效益仍缺證據。先前取消的安全掃描維持停止。

[v2.3.4 公開交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)與安裝狀態保留在當版紀錄。[v2.3.1 片頭調查](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-auto-2x)當時未重現卡頓，使用者現場的成因仍未確認。

先前 [v2.3.2 IAB 安裝查證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-installed-auto)載入的仍為 v2.3.1，BV1hNHxzhEDv P1 單次 2× Auto 120 秒窗口未啟動。原案須核對相符版本的完整本體，保留設定和歷史，不注入故障，不為自然未觸發的條件追加窗口。換版不自動重啟或移轉該窗口。

**2× 掉幀研究暫緩。** 保留 Auto 選到 2160p／60 fps 時的原始觀察，本版不加測解碼、呈現或背景排程。見 [v2.4.7 順播](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)、[v2.4.6 順播](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)、[v2.4.4 順播](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-iab-r1)及 [2× 順播紀錄](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)，歷史供片判斷見 [R1 報告](TEST_REPORT.md#v2226-r1-安裝驗收與供片調查)。

管理器識別、自然健康完整協定、安裝壓力與跨重載保存等未驗證項目保留於原報告。原 FAIL／INVALID 與停止決定保留，低緩衝與提前重試效益研究維持暫緩。

<a name="未完成工作"></a>

## 暫緩項目

以下保持暫緩，不排成下一步優先順序。證據不足不等於功能失效，也不構成必須補驗的理由；只有可重現的使用者問題或具體程式缺陷需要處理時，才提出相應方案，瀏覽器新輪次另須明確授權。

| 項目 | 保留範圍與限制 |
| --- | --- |
| 低緩衝 `stable-retained` | R2 已有真實元件解除抑制與額度保持證據；安裝版分支仍未驗證，不為消除證據缺口安排補驗 |
| 提前重試適用率、交接成本與效益 | 保留原離線效用 FAIL；觀察窗口、游標與請求分母校準隨效益研究一併暫緩。沒有完整配對不公布精確適用率，不把預測當作因果收益 |
| 正數 timeout 的提前重試資格 | 維持現行排除，不擴張；正數 timeout 起播測速的通過證據不能代替提前重試資格判定 |

提前重試既有觀察及效用限制見[自然研究](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md#自然請求與逐層分母)，原結果不改寫。

## 歷史問題與條件式證據

這些項目依新前提才補，沒有排入目前執行工作。不能靠反覆刷新、重設預算或重跑正常播放來消除缺口。

| 項目 | 保留的缺口與啟動條件 |
| --- | --- |
| Native 來源更新 | v2.2.13 R5 受控真實 API→Vault changed-set 已有證據；同集合、晚到控制及自然 SDK 採用限制依[原報告](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-完整正文保存2026-11-08)保留 |
| 真正跨分頁協作 | 多 Store 契約不等於 Tampermonkey 雙分頁實測；現行單一 IAB 限制保持，不能為補證據自行開第二分頁 |
| 健康中段與其他條件式通道 | 健康中段、家族排序、提前重試許可撤銷及 HTTPDNS 的證據層級依[原覆蓋表](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md#五條件式覆蓋與證據分層)；不另開窗口湊樣本 |
| P01／P02 | bounded prepare／等待者交錯的安裝證據仍缺；須明確恢復要求及指定影片自然 pending gate 的新前提 |
| CC39-R01／N05 卡頓 | 移除 Evolved 後未再現；舊取消請求發起者及根因未確認，不把一次正常窗口當作已解決 |
| CC39-R02／HK04 | 合法備援恢復資格缺陷已修復；舊 emptied／loadstart 原因仍未知，修後自然恢復缺口保留 |
| CC39-R03／香港供片 | 舊影片 timeout 與 INVALID 取證原判保留；修後影片 circuit-open、由其他 CDN 供片，音訊 206 不能代算該主機影片成功 |
| 工具鏈可重現性 | 乾淨安裝尚未新增驗證；其他平台與未來 Runtime 不由單次相容結果外推，也不恢復精確版本鎖定 |

舊案例的來源、實際主機與原始限制由 [HISTORY](HISTORY.md) 追溯；歷史根因未識別不等於現版仍存在可重現故障。

## 已結案工作

<a name="v2219-發布後有界驗收"></a>
<a name="v2218-發布後有界驗收"></a>

各版來源整理、測試精簡、安裝驗收及工作區封存均由 [HISTORY](HISTORY.md) 追溯。v2.2.19 的 [R1 凍結範圍與結果](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-r1-安裝身分與變更接線2026-11-12)、v2.2.18 的[前輪 INVALID 與後輪 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-完整正文保存2026-11-12)保持原判；歷史範圍及剩餘預算不形成新安裝或續測授權。

## 執行邊界

- v2.2.8 發行採離線交付，後續另獲授權的 R2 專項與原生校準亦已結案；v2.2.6、先前撤除及各版舊輪次維持原結案，自動結果與安裝實測分開。
- 瀏覽器只用 IAB＋Tampermonkey，同時一個自有測試分頁，保持靜音；其餘永久界線與已確認靜音方法見 [AGENTS](../AGENTS.md#使用者永久執行禁令)。
- 已通過項目不重測。新 IAB 案例依[有界執行](../.agents/skills/bilicdn-iab-validation/SKILL.md#有界執行)凍結相應範圍、截止及清理；不繼承舊輪次剩餘預算或自動安排重跑。
- 原十二個五分鐘窗口、IR36、自然起因、BR-01 歷史矩陣及已撤銷 CDN 研究維持停止／結案，不隨工具恢復、文件整理或發布啟動。
- P01 bounded prepare／P02 真 gate 仍須使用者明確恢復要求及指定影片自然 pending gate 的新前提；不改網站 timeout、重設預算或反覆刷新製造條件。
- 過往輪次對控制中心入口／返回導覽的跳過決定保留；v2.2.6 R1 另獲授權的入口、三頁及重開結果依當輪紀錄，不將舊跳過限制套用為本輪未測，也不追加新的導覽測試。
- 不實作未授權的偏好記憶、提高探測頻率或其他平台擴展；舊採用否決與原 FAIL／INVALID 保留。

## 歷史導引

本次整理前的完整正文、舊優先順序與停止決策保存在 [5f93fa7 固定全文快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/5f93fa77616eeaa546f0effb5f7e4e10f33052b3/docs/TODO.md)；較早的 [86fec91 固定全文快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/86fec9115842c5278df4788b32b44a0a1241789d/docs/TODO.md)；更早快照可由該頁追溯。原報告、FAIL／INVALID、三份追加日誌及 Release 原件不改寫。

下列相容入口供既有文件連結使用，均導向上述歷史快照；歷史「待完成」文字不形成新工作授權。

<details>
<summary>舊章節與錨點相容入口</summary>

<a name="v2217-假停滯與重試抑制修復"></a>
<a name="v2217-更新後專項驗收"></a>
<a name="下一步優先順序"></a>
<a name="全工作區整理"></a>
<a name="archive-精簡與保護規則重整"></a>
<a name="七日舊副本清理"></a>
<a name="工具鏈相容性與版本鎖定評估"></a>
<a name="工具鏈整理實作"></a>
<a name="v2216-選路狀態與提交整理"></a>
<a name="v2216-載入確認"></a>
<a name="v2215-模組歸屬整合"></a>
<a name="v2215-載入確認"></a>
<a name="v2214-全面清理"></a>
<a name="已結案與未啟動工作"></a>
<a name="尚未解決的問題與證據缺口"></a>
<a name="過往工作檢查點"></a>
<a name="歷史決策與停止範圍"></a>
<a name="維護與追溯"></a>
<a name="v2139-驗收後待調查"></a>
<a name="up141-本輪範圍與期限"></a>
<a name="後續方向"></a>
<a name="新功能整合決定討論歷史"></a>
<a name="控制中心介面決定討論歷史"></a>
<a name="ir36-本輪範圍與期限"></a>
<a name="v220-安裝版驗收範圍"></a>
<a name="v2-工作狀態與後續方向"></a>
<a name="現在的執行狀態"></a>
<a name="自動畫質與選路數學模型研究"></a>
<a name="auto-決策與換站收益校準"></a>
<a name="起播-cdn-多次切換逐步調查"></a>
<a name="文件整理2026-11-08"></a>
<a name="v2212-提前重試適用率研究"></a>

[查閱整理前各章節與原始決策](https://github.com/YUIAOI7592/BiliCDN_TW/blob/86fec9115842c5278df4788b32b44a0a1241789d/docs/TODO.md)。目前狀態及暫緩項目只以上方對應章節為準。

</details>
