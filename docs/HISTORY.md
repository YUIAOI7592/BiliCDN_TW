# 歷史文件導覽

本頁按版本、議題與日期提供原始紀錄連結，不複製通過數或工作狀態。適用版本可同時包含基準與交付版本；日期來自檔名或文首，不代表單次工具純執行時間。現行入口見 [INDEX](INDEX.md)，工作只看 [TODO](TODO.md)，最新完整結果見 [TEST_REPORT](TEST_REPORT.md)。

查閱：[版本](#版本)、[議題](#議題)、[日期](#日期)、[封存與快照](#封存與快照)。舊版直接連向原報告；TEST_REPORT 的相容錨點只供尚未遷移的既有連結使用。

過往版本紀錄的閱讀版集中於 `archive/retired/docs/`，搬移時只調整已登記的連結 URL；原始正文另有固定提交及 TAR 快照可追溯。當時的 FAIL、無效窗口、未執行及限制不改寫。舊 Chrome 紀錄保留原環境；已撤銷 CDN 研究及停止的 BR-01 矩陣不構成新授權。

同版也可能有發布前、自動驗證、公開交付與後續安裝等多個時點。Release 內快照只描述封裝當時；最新版的後續結果集中 TEST_REPORT，舊版則查當版完整歷史正文。新預設與當輪保留的使用者設定可不同；功能測試、工具有效性及效用結果也不互相覆蓋。核對方法見 [狀態與矛盾核對](../.agents/skills/bilicdn-maintain-docs/SKILL.md#全面檢討)。

## 版本

- [v2.4.9 播放核心最佳化（2026-12-31）](TEST_REPORT.md#驗收結論)，含[成品變化](TEST_REPORT.md#成品統計)、[取捨](TEST_REPORT.md#候選取捨)、[量測](TEST_REPORT.md#效能量測)、[公開交付](TEST_REPORT.md#v249-release)及[實站驗收](TEST_REPORT.md#v249-iab-r1)。
- [v2.4.8 選路、傳輸與播放控制精簡（2026-12-26）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-完整正文保存2026-12-31)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-release)及[更新後實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-iab-r1)。
- [v2.4.7 起播精簡、恢復時間與候選限制（2026-12-26）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-完整正文保存2026-12-26)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-release)及[更新後實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)。
- [v2.4.6 播放流程簡化與防護驗證（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-完整正文保存2026-12-26)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-公開交付核對2026-12-25)及[安裝後實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)。
- [v2.4.5 原生尋位與 100 毫秒補發（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-完整正文保存2026-12-25)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-公開交付核對2026-12-25)及[安裝後觸發驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-iab-r1)。
- [v2.4.4 共用速度紀錄、主站確認與按需測速（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-公開交付核對2026-12-25)、[首次更新查證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-更新查證2026-12-25)及[安裝與實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-iab-r1)。
- [v2.4.3 緩衝外拖曳與順播備站取樣（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-公開交付核對2026-12-25)及[安裝與實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)。
- [v2.4.2 播放器清單選路與備站實傳（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)，含[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-公開交付核對2026-12-25)及[安裝與實站驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。
- [v2.4.1 緩衝外首筆影片選路與 Fetch 中止（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)，含[站方跳位及補發調查](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-investigation)、[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-公開交付核對2026-12-25)及[更新後順播、拖曳與選路限制](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-iab-r2)。
- [v2.4.0 網路分組、智慧緩衝與拖曳加速（2026-12-25）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)、[公開交付核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-公開交付核對2026-12-25)及[更新後實機驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)。
- [v2.3.4 內建節點預設、控制中心簡化與公開交付核對（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)。
- [v2.3.3 影音分段傳輸可靠性改善與公開交付核對（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v233-完整正文保存2026-12-13)。
- [v2.3.2 自動選路穩定性與防震盪（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-完整正文保存2026-12-13)。
- [v2.3.2 公開交付與安裝查證（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-installed-auto)。
- [v2.3.1 慢速選路、網路恢復與嚴格固定（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-完整正文保存2026-12-13)。
- [v2.3.1 片頭 2× 自動選路調查（2026-12-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-auto-2x)。
- [v2.3.0 播放器、選路及工具重構（2026-12-07）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v230-完整正文保存2026-12-13)。
- [v2.2.28 音訊分段修復與成品驗收（2026-12-05）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-完整正文保存2026-12-07)。
- [v2.2.27 八項功能修復與正式成品驗收（2026-12-03）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2227-完整正文保存2026-12-05)。
- [v2.2.26 影片 XHR 逾時備援（2026-11-22）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-完整正文保存2026-12-03)。
- [v2.2.26 R1 安裝驗收與供片調查（2026-11-22）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-r1-安裝驗收與供片調查)。
- [v2.2.25 起播測速與即時尋位（2026-11-22）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-完整正文保存2026-11-22)。
- [v2.2.25 R1 安裝驗收與供片調查（2026-11-22）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-r1-安裝驗收與供片調查)。
- [v2.2.24 起播探測與缺檔備援（2026-11-20）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-完整正文保存2026-11-22)。
- [v2.2.24 R1 安裝驗收與供片調查（2026-11-20）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-r1-安裝驗收與供片調查)。

- [v2.2.23 產品修復與上游 v1.4.2 吸收（2026-11-19）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-完整正文保存2026-11-20)。

- [v2.2.22 設定、生命週期與選路快照（2026-11-18）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-完整正文保存2026-11-19)。

- [v2.2.21 設定、探測、傳輸、恢復修復及安裝驗收（2026-11-18）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2221-完整正文保存2026-11-18)。

- [v2.2.20 程式清理與結構收斂（2026-11-12–13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-完整正文保存2026-11-18)。

- [v2.2.20 安裝身分與變更接線重新判定（2026-11-13）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-安裝身分與變更接線重新判定2026-11-13)。

- [v2.2.19 R1 安裝身分與變更接線（2026-11-12）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-r1-安裝身分與變更接線2026-11-12)。

- [v2.2.19 正式來源三批精簡（2026-11-12）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-完整正文保存2026-11-12)。

- [v2.2.18 R1 安裝身分與設定內容（2026-11-12）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-r1-安裝身分與設定頁2026-11-12)。

- [v2.2.18 固定政策、控制器狀態與交付護欄（2026-11-11）及後續測試審核完整正文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2218-完整正文保存2026-11-12)。

- [v2.2.17 R2 低緩衝解除抑制與額度受控補驗（2026-11-11）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r2-低緩衝與額度受控補驗2026-11-11)。

- [v2.2.17 R1 更新後採樣與抑制專項（2026-11-11）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

- [v2.2.17 假停滯與恢復後重試抑制修復（2026-11-10）](../archive/retired/docs/PROGRESS_STABILITY_v2.2.17_2026-11-10.md)。

- [v2.2.16 recovering 與提前重試抑制調查（2026-11-10）](../archive/retired/docs/RECOVERING_SUPPRESSION_v2.2.16_2026-11-10.md)。

- [v2.2.16 基準的全工作區整理與工具斷鏈修正（2026-11-10）](../archive/retired/docs/WORKSPACE_CLEANUP_2026-11-10.md)。

- [v2.2.16 基準的工具鏈相容性與版本鎖定評估（2026-11-09）](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md)。

- [v2.2.16 更新後載入身分與選路／提交接線（2026-11-09）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2216-r1-載入身分與選路提交接線2026-11-09)。

- [v2.2.16 選路狀態與證據提交契約整理](../archive/retired/docs/ROUTING_OWNERSHIP_v2.2.16_2026-11-09.md)。

- [v2.2.15 更新後載入身分與模組初始化（2026-11-09）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2215-r1-載入身分與模組初始化2026-11-09)。

- [v2.2.15 模組歸屬整合與大型控制器精簡](../archive/retired/docs/MODULARIZATION_v2.2.15_2026-11-08.md)。

- [v2.2.14 全面清理](../archive/retired/docs/CLEANUP_v2.2.14_2026-11-08.md)；[完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2214-完整正文保存2026-11-09)。
- [v2.2.14 更新後載入身分核對（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2214-載入身分驗證2026-11-08)。

- [v2.2.13 R5 受控真實 API 接線（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r5-受控真實-api-接線2026-11-08)

- [v2.2.13 R4 自主接線補驗（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r4-自主接線補驗2026-11-08)

- [v2.2.13 播放狀態調查與人工播放判讀更正（2026-11-08）](../archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#使用者人工播放與判讀更正)

- [v2.2.13 選路、限制與來源整合](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-完整正文保存2026-11-08)；[契約映射](../tests-v2/MIGRATION.md#v2213-選路限制與-native-來源)；[R1 安裝與受控整合（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r1-選路黑名單與來源驗收2026-11-08)；[R2 本版變更接線補驗（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r2-本版變更接線補驗2026-11-08)；[R3 更新確認與實機觀察（2026-11-08）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r3-更新確認與實機觀察2026-11-08)。

- [v2.2.12 觀察校準與提前重試適用率研究（2026-11-08）](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md)。

- [v2.2.12 完整驗證與 R1 三頁／刷新原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-完整正文保存2026-11-08)；[契約映射](../tests-v2/MIGRATION.md#v2212-索引退役刷新與評估)。

- [v2.2.11 基準的剩餘 TODO 優化研究（2026-11-07）](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md)。

- [v2.2.11 熔斷觀察執行紀錄](../archive/retired/docs/CIRCUIT_OBSERVATION_v2.2.11_2026-11-06.md)；[完整驗證與 R1／R2 原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-完整正文保存2026-11-07)。

- [v2.2.10 熔斷研究：機制、並行升級、同步反例與 B0–B4 對照（2026-11-05）](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#研究結論)

- [v2.2.10 完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-完整正文保存2026-11-06)；[安裝輪次與原始限制](#v2210-安裝驗收與工具限制2026-11-05)；[v2.2.9 完整保存](../archive/retired/docs/TEST_REPORT_HISTORY.md#v229-完整正文保存2026-11-05)。

- [v2.2.9 完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v229-完整正文保存2026-11-05)；[v2.2.8 完整保存](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-完整正文保存2026-11-05)。

- [v2.2.8 基準的 Auto 與選路數學模型研究（2026-11-04）](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#研究結論)

- [同日追加的模型參數驗證、VBR 索引與保留資料比較](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#模型參數驗證與保留資料結果)

- [後續 Auto 來源結構識別與換站收益界限](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#auto-結構識別與換站收益界限)

- [同目標追加的編碼能力與 VBR 分段期限離線驗證](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#編碼能力與分段期限的離線驗證)

- [同一批已保存資料的逐筆時序、樣本門檻與保守性核對](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#完成時間的逐筆時序核對)

- [v2.2.6 基準的選路演算法與開源方案研究（2026-11-03）](../archive/retired/docs/ROUTING_ALGORITHM_RESEARCH_v2.2.6_2026-11-03.md)

- [v2.2.1 診斷撤除後程式碼全文清查（2026-11-01）](../archive/retired/docs/CODE_AUDIT_POST_DIAGNOSTICS_v2.2.1_2026-11-01.md#凍結基準範圍與方法)

- [v2.1.40 完整正文（2026-10-31；2026-11-01 保存）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)

- [UP141 安裝版實測與工具阻塞（2026-10-30，v2.1.38）](../archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)

- [UP141 完整測試版操作與取證準備（2026-10-30，v2.1.38）](../archive/retired/docs/UP141_TEST_RELEASE_2026-10-30.md)

- [UP141 上游優點吸收候選與驗證（2026-10-30）](../archive/retired/docs/UPSTREAM_V1_4_1_ADOPTION_2026-10-30.md)

- [原作者 v1.4.1 與 v2.1.36 保存及來源比較（2026-10-29）](../archive/retired/docs/UPSTREAM_V1_4_1_COMPARISON_2026-10-29.md)

- [IR36 工具修正與第二輪安裝版驗證（2026-10-25，v2.1.36）](../archive/retired/docs/INSTALLED_RESTORE_IR36_R2_2026-10-25.md)

- [IR36 小範圍安裝版救援驗證（2026-10-25，v2.1.36）](../archive/retired/docs/INSTALLED_RESTORE_IR36_2026-10-25.md)

- [診斷成本基準與候選不採用（2026-10-25，v2.1.36）](../archive/retired/docs/DIAGNOSTICS_COST_2026-10-25.md)

- [舊私有封存 EPERM 調查與本機驗證（2026-10-25）](TEST_TOOLING_REPORT.md#2026-10-25舊私有封存-eperm-調查與本機驗證)

- [救援還原閉環與原生寫入所有權（2026-10-25，v2.1.36 後續結案）](../archive/retired/docs/RESTORE_VERIFICATION_2026-10-25.md#2026-10-25-後續交付結案導引)

- [緩衝候選後續門檻與採用決策（2026-10-25）](../archive/retired/docs/BUFFER_ADOPTION_DECISION_2026-10-25.md)

- [緩衝風險覆蓋與可介入性離線評估（2026-10-25）](../archive/retired/docs/BUFFER_RISK_EVALUATION_2026-10-25.md)

- [實際緩衝效用第二輪：完整十二窗與採用決策（2026-10-25）](../archive/retired/docs/BUFFER_LIVE_EVALUATION_R2_2026-10-25.md)

- [緩衝候選 v4 周期欠量與回補範圍（2026-10-24）](../archive/retired/docs/BUFFER_CANDIDATE_V4_2026-10-24.md)

- [緩衝候選 v3 評估可信度與診斷成本優化（2026-10-23）](../archive/retired/docs/BUFFER_OBSERVATION_OPTIMIZATION_2026-10-23.md)

- [緩衝候選 v3 累計下降確認（2026-10-23）](../archive/retired/docs/BUFFER_CANDIDATE_V3_2026-10-23.md)

- [緩衝候選持續確認原型評估（2026-10-23，未採用）](../archive/retired/docs/BUFFER_CANDIDATE_CONFIRMATION_2026-10-23.md)

- [唯讀緩衝趨勢與影子判定離線驗收（2026-10-23，發布前來源）](../archive/retired/docs/BUFFER_TREND_2026-10-23.md)
- [原版 v1.3.4 與 v2.1.27 離線救援比較（2026-10-23）](../archive/retired/docs/UPSTREAM_RESCUE_COMPARISON_2026-10-23.md)

| 適用版本 | 原始紀錄 |
| --- | --- |
| 未單列／跨版 | [新增 B 站 CDN 節點的驗證方案（2026-09-25）](../archive/retired/docs/CDN_CANDIDATE_TEST_PLAN_2026-09-25.md)、[B 站 CDN 全量初篩與比較測試報告](../archive/retired/docs/CDN_NODE_FULL_SCREENING_2026-09-25.md)、[B 站 CDN 優化公開專案調查（2026-09-25）](../archive/retired/docs/CDN_OPEN_SOURCE_SURVEY_2026-09-25.md)、[內建瀏覽器 Range 與實際播放對照（2026-09-25）](../archive/retired/docs/CDN_RANGE_PLAYBACK_EXPERIMENT_2026-09-25.md)、[B 站 CDN 節點測試結果（2026-09-25）](../archive/retired/docs/CDN_TEST_RESULTS_2026-09-25.md)、[文件維護歷史](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)、[內建瀏覽器方案改寫前的指南快照 — 2026-10-11](../archive/retired/docs/IAB_GUIDES_BEFORE_2026-10-11.md)、[歷史驗證報告](../archive/retired/docs/TEST_REPORT_HISTORY.md)、[測試工具驗證紀錄](TEST_TOOLING_REPORT.md) |
| v2.2.8 | [最終驗收結論](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-完整正文保存2026-11-05)、[R2 專項與原生校準](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-r2-專項完成2026-11-0304)、[離線修復驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#修復結果與證據邊界) |
| v2.2.7 | [選路、容量與探索完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#研究項目完成對照)、[R1 基本安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v227-r1-基本安裝驗收2026-11-03)、[XHR timeout 起播覆蓋調查](../archive/retired/docs/TEST_REPORT_HISTORY.md#v227-xhr-timeout-起播分支調查2026-11-03) |
| v2.2.6 | [確定性選路、狀態機與提交所有權完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#三十五項閉環對照)、[R1 基本安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v226-r1-安裝驗收2026-11-02) |
| v2.2.5 | [完整容量、倍率、時效驗證與 R1 原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)、[起播逐步調查](../archive/retired/docs/STARTUP_CDN_REVIEW_v2.2.5_2026-11-02.md) |
| v2.2.4 | [完整修復與 R1 原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01) |
| v2.2.3 | [當版完整驗證與 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01) |
| v2.2.2 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)、[發布後整合盤點](../archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md) |
| v2.2.1 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)、[發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.2.1/TEST_REPORT_v2.2.1.md)、[發行變更](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.2.1/CHANGELOG_v2.2.1.md) |
| v2.2.0 | [當版完整驗證及追加更正](../archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01)、[發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.2.0/TEST_REPORT_v2.2.0.md)、[發行變更](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.2.0/CHANGELOG_v2.2.0.md) |
| v2.1.40 | [當版完整報告原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01) |
| v2.1.39 | [當版完整報告原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31) |
| v2.1.38 | [當版完整報告原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2138-完整正文保存2026-10-31) |
| v2.1.37 | [當版完整報告原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2137-完整報告2026-10-30) |
| v2.1.36 | [當版完整報告原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2136-完整報告2026-10-30) |
| v2.1.35 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2135-完整報告2026-10-24) |
| v2.1.34 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2134-完整報告2026-10-24) |
| v2.1.33 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2133-完整報告2026-10-24) |
| v2.1.32 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2132-完整報告2026-10-24) |
| v2.1.31 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2131-完整報告2026-10-24) |
| v2.1.30 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2130-完整報告2026-10-24)、[周期候選功能證據](../archive/retired/docs/BUFFER_CANDIDATE_V4_2026-10-24.md) |
| v2.1.29 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2129-完整報告2026-10-24)、[候選 v3 功能證據](../archive/retired/docs/BUFFER_CANDIDATE_V3_2026-10-23.md) |
| v2.1.28 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2128-完整報告2026-10-23)、[發布前功能證據](../archive/retired/docs/BUFFER_TREND_2026-10-23.md) |
| v2.1.27 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2127-完整報告2026-10-17)、[文件重整前快照 — 2026-10-17](../archive/retired/docs/DOCS_BEFORE_REORGANIZATION_2026-10-17.md)、[BR-01 位置保存、救援時機與 v2.1.27 驗證](../archive/retired/docs/BR01_RESCUE_FIX_v2.1.27.md) |
| v2.1.26 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2126-release-verification--2026-10-16)、[BR-01：單元契約、根因調查與後續修復規格](../archive/retired/docs/BR01_RCA_2026-10-16.md)、[BR-01 第二輪調查：批准更正、完整自然窗口與位置保存契約](../archive/retired/docs/BR01_RCA_R2_2026-10-16.md)、[v2.1.26 四階段模組收斂紀錄](../archive/retired/docs/CONVERGENCE_v2.1.26_REPORT.md) |
| v2.1.25 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2125-release-verification--2026-10-14)、[v2.1.25 模組化與 TypeScript 標準化紀錄](../archive/retired/docs/MODULARIZATION_v2.1.25_REPORT.md) |
| v2.1.24 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2124-release-verification--2026-10-14)、[BR-01 救援政策重評與播放意圖修復](../archive/retired/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md)、[BR-01：失效媒體重設後遺失使用者尋位位置](../archive/retired/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md) |
| v2.1.23 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2123-release-verification--2026-10-13)、[BR-01 救援政策重評與播放意圖修復](../archive/retired/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md)、[CR-01～05 與 XHR 修復報告](../archive/retired/docs/CR01_CR05_FIX_REPORT.md) |
| v2.1.22 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2122-release-verification--2026-10-12)、[BiliCDN_TW 整體程式碼檢查報告](../archive/retired/docs/CODE_REVIEW_2026-10-13.md)、[CR-01～05 與 XHR 修復報告](../archive/retired/docs/CR01_CR05_FIX_REPORT.md)、[P05 原生優先修復與驗收](../archive/retired/docs/P05_COPY_FIX_REPORT.md)、[TODO 證據核對與結案紀錄](../archive/retired/docs/TODO_CLOSURE_2026-10-13.md) |
| v2.1.21 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2121-release-verification--2026-10-11)、[BR-10 控制中心鍵盤修復與發布](../archive/retired/docs/BR10_FIX_REPORT.md)、[P05 複製報告：PowerShell 與 IAB 通道調查](../archive/retired/docs/P05_COPY_CHANNEL_REPORT_2026-10-12.md)、[P05 原生優先修復與驗收](../archive/retired/docs/P05_COPY_FIX_REPORT.md)、[P05 複製報告：IAB 真正貼上與讀回結果](../archive/retired/docs/P05_COPY_IAB_RESULT_2026-10-12.md)、[TODO 證據核對與結案紀錄](../archive/retired/docs/TODO_CLOSURE_2026-10-13.md) |
| v2.1.20 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2120-release-verification--2026-10-11)、[BR-01 新救援意圖保存過期 SDK 位置 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_POSITION_FIX_REPORT.md)、[BR-10 控制中心鍵盤修復與發布](../archive/retired/docs/BR10_FIX_REPORT.md)、[v2.1.20 BR-01 實際安裝續測 — 2026-10-11](../archive/retired/docs/CHROME_v2.1.20_BR01_ACCEPTANCE.md)、[Codex 內建瀏覽器 Tampermonkey 可用性確認](../archive/retired/docs/IAB_TAMPERMONKEY_CAPABILITY_2026-10-11.md)、[v2.1.20 BR-01 內建瀏覽器第 1 輪驗收](../archive/retired/docs/IAB_v2.1.20_BR01_R1_2026-10-11.md)、[v2.1.20 BR-01 內建瀏覽器第 2 輪與 XHR 交叉回歸](../archive/retired/docs/IAB_v2.1.20_BR01_R2_2026-10-11.md)、[v2.1.20 IAB 第 6 輪：BR-10 控制中心鍵盤衝突](../archive/retired/docs/IAB_v2.1.20_BR10_CONTROL_CENTER_KEYBOARD.md)、[v2.1.20 IAB 收集器修復與 TODO 第 5 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_COLLECTOR_R5_2026-10-11.md)、[v2.1.20 內建瀏覽器 TODO 第 3 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R3_2026-10-11.md)、[v2.1.20 內建瀏覽器 TODO 第 4 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R4_2026-10-11.md)、[TODO 證據核對與結案紀錄](../archive/retired/docs/TODO_CLOSURE_2026-10-13.md) |
| v2.1.19 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2119-release-verification--2026-10-11)、[BR-01：重載空媒體中的可信鍵盤尋位 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_KEYBOARD_FIX_REPORT.md)、[BR-01 新救援意圖保存過期 SDK 位置 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_POSITION_FIX_REPORT.md)、[BR-01 v2.1.19 實際安裝續測 — 2026-10-11](../archive/retired/docs/BR01_v2.1.19_INSTALLED_CONTINUATION.md) |
| v2.1.18 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2118-release-verification--2026-10-11)、[BR-01：重載空媒體中的可信鍵盤尋位 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_KEYBOARD_FIX_REPORT.md)、[BR-09 修復與交付 — v2.1.18／2026-10-11](../archive/retired/docs/BR09_FIX_REPORT.md)、[Chrome／Tampermonkey v2.1.18 — BR-09](../archive/retired/docs/CHROME_v2.1.18_ACCEPTANCE.md) |
| v2.1.17 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2117-release-verification--2026-10-11)、[BR-01 後續修復：自有重載過渡與操作所有權](../archive/retired/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)、[BR-01 v2.1.17 安裝驗收最終判定 — 2026-10-11](../archive/retired/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)、[BR-09 修復與交付 — v2.1.18／2026-10-11](../archive/retired/docs/BR09_FIX_REPORT.md)、[BiliCDN_TW v2.1.17 Chrome 驗證與安裝驗收](../archive/retired/docs/CHROME_v2.1.17_ACCEPTANCE.md)、[BR-09：未初始化媒體的歸零目標漏撤銷舊位置還原](../archive/retired/docs/CHROME_v2.1.17_BR09_UNINITIALIZED_SEEK.md) |
| v2.1.16 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2116-release-verification--2026-10-10)、[BR-01 後續修復：自有重載過渡與操作所有權](../archive/retired/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)、[BR-08 修復與驗證 — 2026-10-10](../archive/retired/docs/BR08_FIX_REPORT.md)、[v2.1.16 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.16_ACCEPTANCE.md) |
| v2.1.15 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2115-release-verification--2026-10-10)、[BR-07 修復與驗證 — 2026-10-10](../archive/retired/docs/BR07_FIX_REPORT.md)、[BR-08 修復與驗證 — 2026-10-10](../archive/retired/docs/BR08_FIX_REPORT.md)、[v2.1.15 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.15_ACCEPTANCE.md)、[BR-08：進度列外層命中區拖曳未取得保護，按住期間啟動影片備援](../archive/retired/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md) |
| v2.1.14 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2114-release-verification--2026-10-10)、[BR-06 修復與驗證 — 2026-10-10](../archive/retired/docs/BR06_FIX_REPORT.md)、[BR-07 修復與驗證 — 2026-10-10](../archive/retired/docs/BR07_FIX_REPORT.md)、[v2.1.14 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.14_ACCEPTANCE.md)、[BR-07：網站右鍵在 keyup 尋位，未取得新使用者所有權](../archive/retired/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md) |
| v2.1.13 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2113-release-verification--2026-10-10)、[BR-01 修復交付 — v2.1.13／2026-10-10](../archive/retired/docs/BR01_FIX_REPORT.md)、[BR-06 修復與驗證 — 2026-10-10](../archive/retired/docs/BR06_FIX_REPORT.md)、[Chrome／Tampermonkey v2.1.13 部分驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.13_ACCEPTANCE.md)、[BR-06：頁面鍵盤 seek 沿用舊救援期限 — v2.1.13／2026-10-10](../archive/retired/docs/CHROME_v2.1.13_BR06_KEYBOARD_SEEK_OWNERSHIP.md) |
| v2.1.12 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2112-release-verification--2026-10-10)、[BR-01 修復交付 — v2.1.13／2026-10-10](../archive/retired/docs/BR01_FIX_REPORT.md)、[BR-04／BR-05 修復交付 — 2026-10-10](../archive/retired/docs/BR04_BR05_FIX_REPORT.md)、[BiliCDN_TW v2.1.12 安裝版 BR-04／BR-05 驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.12_ACCEPTANCE.md)、[BR-01 Auto 畫質深度調查 — v2.1.12／2026-10-10](../archive/retired/docs/CHROME_v2.1.12_BR01_AUTO_INVESTIGATION.md) |
| v2.1.11 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2111-release-verification--2026-10-10)、[BR-03 本機修復與驗證報告 — 2026-10-10](../archive/retired/docs/BR03_FIX_REPORT.md)、[BR-04／BR-05 修復交付 — 2026-10-10](../archive/retired/docs/BR04_BR05_FIX_REPORT.md)、[BR-04：內部 XHR 重新準備遭同步重入失效 — v2.1.11](../archive/retired/docs/CHROME_v2.1.11_BR04_XHR_REENTRANT_PREPARE.md)、[BR-05：起播 gate 遺失 Fetch 取消原因 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_BR05_FETCH_ABORT_REASON.md)、[v2.1.11 Chrome／Tampermonkey 中途報告 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_PROGRESS.md)、[v2.1.11 BR-01 與剩餘驗收續測 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_REMAINING_ACCEPTANCE.md) |
| v2.1.10 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v2110-release-verification--2026-10-09)、[BR-02 XHR 例外安全性修復 — 2026-10-09](../archive/retired/docs/BR02_FIX_REPORT.md)、[BR-03 本機修復與驗證報告 — 2026-10-10](../archive/retired/docs/BR03_FIX_REPORT.md)、[BiliCDN_TW v2.1.10 Chrome／Tampermonkey 自主驗收 — 2026-10-09～10](../archive/retired/docs/CHROME_v2.1.10_ACCEPTANCE.md)、[BR-03：相同 DASH 清單排列改變誤觸內容週期 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.10_BR03_CONTENT_EPOCH.md) |
| v2.1.9 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v219-release-verification--2026-10-09)、[BR-02 XHR 例外安全性修復 — 2026-10-09](../archive/retired/docs/BR02_FIX_REPORT.md)、[v2.1.9 Chrome／Tampermonkey 功能驗收 — 2026-10-09](../archive/retired/docs/CHROME_v2.1.9_ACCEPTANCE.md)、[BR-02：XHR `open()` 拋出例外後，原請求失去終止事件與狀態所有權](../archive/retired/docs/CHROME_v2.1.9_BR02_XHR_FAILED_OPEN.md)、[BiliCDN_TW 功能與競態修復對照](../archive/retired/docs/FUNCTIONAL_FIX_REPORT.md) |
| v2.1.8 | [當版完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#bilicdn_tw-v218-release-verification--2026-10-04)、[BiliCDN_TW 功能與競態修復對照](../archive/retired/docs/FUNCTIONAL_FIX_REPORT.md) |
| v2.1.6 | [當版發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.6/TEST_REPORT_v2.1.6.md)、[v2.1.6 Chrome acceptance — user approved](../archive/retired/docs/CHROME_v2.1.6_ACCEPTANCE.md) |
| v2.1.2 | [當版發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.2/TEST_REPORT_v2.1.2.md)、[BiliCDN_TW v2.1.2 Chrome/Tampermonkey 驗收](../archive/retired/docs/CHROME_v2.1.2_ACCEPTANCE.md) |
| v2.0.3 | [當版發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.0.3/TEST_REPORT_v2.0.3.md)、[v2.0.3 Chrome acceptance — targeted pass completed](../archive/retired/docs/CHROME_v2.0.3_ACCEPTANCE.md) |
| v2.0.2 | [當版發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.0.2/TEST_REPORT_v2.0.2.md)、[v2.0.2：禁止出口、播放器備援與死核心事故修復計畫](../archive/retired/docs/PLAN_v2.0.2.md)、[v2.0.2 post-release findings — 2026-09-21](../archive/retired/docs/POST_RELEASE_v2.0.2.md) |
| v1.6.0 | [當版發行快照](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v1.6.0/TEST_REPORT_v1.6.0.md)、[v1.6.0 公開安全摘要](../archive/retired/docs/SECURITY_REVIEW_v1.6.0.md) |

## 議題

- 播放狀態與提前重試：[正常進度、採樣資格與段落保留（2026-11-10）](../archive/retired/docs/RECOVERING_SUPPRESSION_v2.2.16_2026-11-10.md)。

- 工作區與檔案治理：[全工作區整理（2026-11-10）](../archive/retired/docs/WORKSPACE_CLEANUP_2026-11-10.md)。

### 工具鏈、Runtime 與版本限制

[固定環境與輸入](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md#固定環境與輸入)、[相容性矩陣](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md#比較方法與結果)、[逐項鎖定建議](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md#版本鎖定建議與優先順序)、[後續實作與完整驗證](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md#工具鏈整理實作銜接)；現行操作要求仍由 [Runtime 與命令](../.agents/skills/bilicdn-verify-change/references/runtime-and-commands.md#環境需求) 維護，工作由 TODO 管理。

### 黑畫面、媒體讀值與原生終止

[工具誤判與同節點校準](../archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#先排除工具誤判)、[終止分類及 Network 缺口](../archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#終止分類與網路證據)、[來源刷新反證與原因界線](../archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md#原因分類與下一步)；現行工作由 [TODO](TODO.md) 維護。

### 提前重試現場適用率與成本

[方法校準](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md#方法校準與偏差)、[自然請求分母](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md#自然請求與逐層分母)、[交接及反例](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md#交接成本預測與離線反例)；工作狀態回到 [TODO](TODO.md#暫緩項目)。

### 剩餘 TODO 優化研究

- [六類項目的現況、優化方案與風險](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md#研究結論)
- [提前重試適用性與效益分離](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md#三提前重試的適用性與效益)
- [實作順序與驗證邊界](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md#建議執行順序與風險)

### 熔斷降級與穩定觀察（v2.2.11）

- [正式政策、相容與契約映射](../archive/retired/docs/CIRCUIT_OBSERVATION_v2.2.11_2026-11-06.md#政策與狀態)
- [審查後的提交交錯與原生 XHR 信用補強](../archive/retired/docs/CIRCUIT_OBSERVATION_v2.2.11_2026-11-06.md#安全後補強與最終對照)
- [R1 自然條件不足的原始判定](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r1-熔斷安裝驗收2026-11-06)
- [R2 受控四段觀察、安裝接線與方法限制](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r2-受控熔斷與安裝接線2026-11-06)
- [完整驗證與交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-完整正文保存2026-11-07)

### 熔斷研究

- [2026-11-06：觀察與熔斷聯動、提交順序及舊資料相容](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-觀察與熔斷的整合狀態機)
- [2026-11-06：觀察期啟動、中斷、結算與工程邊界](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-觀察期的啟動中斷與結算邊界)
- [2026-11-06：無失敗觀察期的候選完整狀態機與取捨](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-無失敗觀察期的候選狀態機)
- [2026-11-06：成功降級速度、反覆故障及完成順序的假設情境](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-降級速度的假設情境推演)
- [後續政策討論、全部寫入入口與狀態轉移](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#後續討論與熔斷狀態機逐入口盤點)
- [現況狀態、六個問題及受控反例](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#六個問題的反例與覆蓋)
- [候選取捨、相容影響與後續順序](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#後續優化順序與相容影響)
- [來源隔離協定限制與未啟動的自然觀察](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#來源隔離與安裝版執行情況)

### v2.2.10 安裝驗收與工具限制（2026-11-05）

- [R1 有限驗收與原始 INVALID／未執行](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r1-安裝版驗收2026-11-05)
- [R2 Terra 當次能力結果及受阻稽核](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r2-補驗能力確認2026-11-05)
- [R3 主代理播放、三頁及設定操作](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r3-補驗2026-11-05)
- [R4 正數 timeout 配對、方法偏差及清理](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2210-r4-正數-timeout-專項2026-11-05)
- [本次文件狀態一致性核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#v2210-驗收通過狀態一致性核對2026-11-05)

### 選路演算法研究

- [起播探測回報缺檔後的備援重選，v2.2.24](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-完整正文保存2026-11-22)
- [尋位期間的首次派送與起播測速，v2.2.25](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-完整正文保存2026-11-22)
- [無紀錄排名、計速公式與 URL 建構，v2.4.9](TEST_REPORT.md#候選取捨)。
- [起播探索、單次排序及原生來源更新，v2.4.8](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-完整正文保存2026-12-31)。
- [量測預約、五分鐘速度時效、備站派送及受限候選，v2.4.7](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-完整正文保存2026-12-26)。
- [起播測速、尋位、重載與備站限制，v2.4.6](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-完整正文保存2026-12-26)。
- [尋位補發與拖曳選路分開處理，v2.4.5](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-完整正文保存2026-12-25)。
- [主站確認、合法原生備站與測速觸發條件，v2.4.4](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)。
- [原站足速時的拖曳選路、備站取樣及估時修正，v2.4.3](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)。
- [播放器影片清單的精確來源、試用與備站紀錄，v2.4.2](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)，含[實站補發與選路判斷](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。
- [拖曳後試用、交付確認與取消，v2.4.1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)
- [依網路學習、緩衝預算與原生尋位計時，v2.4.0](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)
- [節點預設、HTTPDNS 放行與設定相容，v2.3.4](../archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)
- [影音分段超量、短期暫避與緊急回用對照，v2.3.3](../archive/retired/docs/TEST_REPORT_HISTORY.md#v233-完整正文保存2026-12-13)
- [容量遲滯、冷卻、緊急換站與動態緩衝對照，v2.3.2](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-完整正文保存2026-12-13)
- [公開附件與指定樣片載入本體比對，v2.3.2](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-installed-auto)
- [持續慢速、網路異常保護與固定節點，v2.3.1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-完整正文保存2026-12-13)
- [片頭實際供片與跨版本容量回切對照，v2.3.1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-auto-2x)
- [播放器、選路、傳輸與工具重構，v2.3.0](../archive/retired/docs/TEST_REPORT_HISTORY.md#v230-完整正文保存2026-12-13)
- [音訊 Range 超量回應與合法備援，v2.2.28](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-完整正文保存2026-12-07)
- [逾時重送、路線預覽與量測取消，v2.2.27](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2227-完整正文保存2026-12-05)
- [影片 XHR 逾時與證據提交前的備援，v2.2.26](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-完整正文保存2026-12-03)
- [自然逾時後的同資源改派時序，v2.2.26 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-r1-自然逾時改派)

- [v2.2.9–v2.2.10 量測方法、期限與選路優化執行紀錄](../archive/retired/docs/MEASUREMENT_ROUTING_OPTIMIZATION_v2.2.9-v2.2.10_2026-11-05.md)

- [Auto、碼率／FPS、影音緩衝與共享網路的數學模型及反例](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md#研究結論)

- [現行流程、確定行為、十二個開源專案比較與驗證建議](../archive/retired/docs/ROUTING_ALGORITHM_RESEARCH_v2.2.6_2026-11-03.md#研究結論)

- [診斷契約／快照與測試殘留：完整證據及最小清除方案](../archive/retired/docs/CODE_AUDIT_POST_DIAGNOSTICS_v2.2.1_2026-11-01.md#確認殘留與最小清除方案)

### 上游更新與來源比較

- [原作者 v1.4.2：語系、導航與主片隔離（2026-11-19）](UPSTREAM_MANIFEST.md#v142-與-v2223)
- [原作者 v1.4.1：API 涵蓋、量測、起播、備援及恢復差異（2026-10-29）](../archive/retired/docs/UPSTREAM_V1_4_1_COMPARISON_2026-10-29.md)

### BR-01

- [BR-01 修復交付 — v2.1.13／2026-10-10](../archive/retired/docs/BR01_FIX_REPORT.md)
- [BR-01 後續修復：自有重載過渡與操作所有權](../archive/retired/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)
- [BR-01：重載空媒體中的可信鍵盤尋位 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_KEYBOARD_FIX_REPORT.md)
- [BR-01 新救援意圖保存過期 SDK 位置 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_POSITION_FIX_REPORT.md)
- [BR-01 救援政策重評與播放意圖修復](../archive/retired/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md)
- [BR-01：單元契約、根因調查與後續修復規格](../archive/retired/docs/BR01_RCA_2026-10-16.md)
- [BR-01 第二輪調查：批准更正、完整自然窗口與位置保存契約](../archive/retired/docs/BR01_RCA_R2_2026-10-16.md)
- [BR-01 位置保存、救援時機與 v2.1.27 驗證](../archive/retired/docs/BR01_RESCUE_FIX_v2.1.27.md)
- [BR-01 v2.1.17 安裝驗收最終判定 — 2026-10-11](../archive/retired/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)
- [BR-01 v2.1.19 實際安裝續測 — 2026-10-11](../archive/retired/docs/BR01_v2.1.19_INSTALLED_CONTINUATION.md)
- [BR-01：失效媒體重設後遺失使用者尋位位置](../archive/retired/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md)
- [BR-01 Auto 畫質深度調查 — v2.1.12／2026-10-10](../archive/retired/docs/CHROME_v2.1.12_BR01_AUTO_INVESTIGATION.md)
- [v2.1.20 BR-01 實際安裝續測 — 2026-10-11](../archive/retired/docs/CHROME_v2.1.20_BR01_ACCEPTANCE.md)
- [v2.1.20 BR-01 內建瀏覽器第 1 輪驗收](../archive/retired/docs/IAB_v2.1.20_BR01_R1_2026-10-11.md)
- [v2.1.20 BR-01 內建瀏覽器第 2 輪與 XHR 交叉回歸](../archive/retired/docs/IAB_v2.1.20_BR01_R2_2026-10-11.md)

### BR-02

- [BR-02 XHR 例外安全性修復 — 2026-10-09](../archive/retired/docs/BR02_FIX_REPORT.md)
- [BR-02：XHR `open()` 拋出例外後，原請求失去終止事件與狀態所有權](../archive/retired/docs/CHROME_v2.1.9_BR02_XHR_FAILED_OPEN.md)

### BR-03

- [BR-03 本機修復與驗證報告 — 2026-10-10](../archive/retired/docs/BR03_FIX_REPORT.md)
- [BR-03：相同 DASH 清單排列改變誤觸內容週期 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.10_BR03_CONTENT_EPOCH.md)

### BR-04

- [BR-04／BR-05 修復交付 — 2026-10-10](../archive/retired/docs/BR04_BR05_FIX_REPORT.md)
- [BR-04：內部 XHR 重新準備遭同步重入失效 — v2.1.11](../archive/retired/docs/CHROME_v2.1.11_BR04_XHR_REENTRANT_PREPARE.md)

### BR-05

- [BR-04／BR-05 修復交付 — 2026-10-10](../archive/retired/docs/BR04_BR05_FIX_REPORT.md)
- [BR-05：起播 gate 遺失 Fetch 取消原因 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_BR05_FETCH_ABORT_REASON.md)

### BR-06

- [BR-06 修復與驗證 — 2026-10-10](../archive/retired/docs/BR06_FIX_REPORT.md)
- [BR-06：頁面鍵盤 seek 沿用舊救援期限 — v2.1.13／2026-10-10](../archive/retired/docs/CHROME_v2.1.13_BR06_KEYBOARD_SEEK_OWNERSHIP.md)

### BR-07

- [BR-07 修復與驗證 — 2026-10-10](../archive/retired/docs/BR07_FIX_REPORT.md)
- [BR-07：網站右鍵在 keyup 尋位，未取得新使用者所有權](../archive/retired/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md)

### BR-08

- [BR-08 修復與驗證 — 2026-10-10](../archive/retired/docs/BR08_FIX_REPORT.md)
- [BR-08：進度列外層命中區拖曳未取得保護，按住期間啟動影片備援](../archive/retired/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md)

### BR-09

- [BR-09 修復與交付 — v2.1.18／2026-10-11](../archive/retired/docs/BR09_FIX_REPORT.md)
- [BR-09：未初始化媒體的歸零目標漏撤銷舊位置還原](../archive/retired/docs/CHROME_v2.1.17_BR09_UNINITIALIZED_SEEK.md)

### BR-10

- [BR-10 控制中心鍵盤修復與發布](../archive/retired/docs/BR10_FIX_REPORT.md)
- [v2.1.20 IAB 第 6 輪：BR-10 控制中心鍵盤衝突](../archive/retired/docs/IAB_v2.1.20_BR10_CONTROL_CENTER_KEYBOARD.md)

### 瀏覽器能力

- [Codex 內建瀏覽器 Tampermonkey 可用性確認](../archive/retired/docs/IAB_TAMPERMONKEY_CAPABILITY_2026-10-11.md)

### 已撤銷 CDN 研究

- [新增 B 站 CDN 節點的驗證方案（2026-09-25）](../archive/retired/docs/CDN_CANDIDATE_TEST_PLAN_2026-09-25.md)
- [B 站 CDN 全量初篩與比較測試報告](../archive/retired/docs/CDN_NODE_FULL_SCREENING_2026-09-25.md)
- [B 站 CDN 優化公開專案調查（2026-09-25）](../archive/retired/docs/CDN_OPEN_SOURCE_SURVEY_2026-09-25.md)
- [內建瀏覽器 Range 與實際播放對照（2026-09-25）](../archive/retired/docs/CDN_RANGE_PLAYBACK_EXPERIMENT_2026-09-25.md)
- [B 站 CDN 節點測試結果（2026-09-25）](../archive/retired/docs/CDN_TEST_RESULTS_2026-09-25.md)

### 結案

- [TODO 證據核對與結案紀錄](../archive/retired/docs/TODO_CLOSURE_2026-10-13.md)

### 程式碼調查

- [v2.2.2 診斷撤除後整合盤點](../archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md)
- [BiliCDN_TW 整體程式碼檢查報告](../archive/retired/docs/CODE_REVIEW_2026-10-13.md)

### CR-01～05

- [CR-01～05 與 XHR 修復報告](../archive/retired/docs/CR01_CR05_FIX_REPORT.md)

### 文件維護與指南快照

- [六個 Skills 全文與遷移承接檢討 — 2026-11-14](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-14-六個-skills-內容檢討)
- [操作文件轉換六個專案 Skills — 2026-11-14](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-14-操作文件轉換專案-skills)
- [docs 全文正確性與必要性檢討 — 2026-11-13](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-docs-正確性與必要性檢討)
- [AGENTS 檢討與管理器探索禁令撤銷 — 2026-11-13](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-agents-正確性與必要性檢討)
- [IAB 方法全文檢討 — 2026-11-13](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-iab_testing-全文檢討)
- [v2.2.20 驗收門檻檢討與證據範圍更正 — 2026-11-13](../archive/retired/docs/TEST_REPORT_HISTORY.md#驗收門檻檢討2026-11-13)
- [README 去重、現行導覽與更新規則整理 — 2026-11-08](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#現行文件去重與更新規則整理2026-11-08)
- [現行文件與歷史狀態全面對齊 — 2026-10-31](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-10-31現行文件與歷史狀態全面對齊)
- [本次整理前 TODO 全文 — 固定提交 fede700](https://github.com/YUIAOI7592/BiliCDN_TW/blob/fede7003e7c5056b9ca1a713dbee7266370e45e0/docs/TODO.md)
- [舊 IAB 矩陣、時限及雙分頁方法 — 固定提交 fede700](https://github.com/YUIAOI7592/BiliCDN_TW/blob/fede7003e7c5056b9ca1a713dbee7266370e45e0/docs/IAB_TESTING.md)
- [文件狀態全面核對 — 2026-10-25](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-10-25文件狀態全面核對)
- [2026-10-25 狀態整理前 TODO 全文 — 固定提交 51ee733](https://github.com/YUIAOI7592/BiliCDN_TW/blob/51ee733664570d880f5fcf324f5cc555067e233e/docs/TODO.md)
- [文件重整前快照 — 2026-10-17](../archive/retired/docs/DOCS_BEFORE_REORGANIZATION_2026-10-17.md)
- [文件維護歷史](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)
- [內建瀏覽器方案改寫前的指南快照 — 2026-10-11](../archive/retired/docs/IAB_GUIDES_BEFORE_2026-10-11.md)

### 其他歷史

- [診斷成本基準、序列化熱點與採用門檻](../archive/retired/docs/DIAGNOSTICS_COST_2026-10-25.md)

- [v2.0.2：禁止出口、播放器備援與死核心事故修復計畫](../archive/retired/docs/PLAN_v2.0.2.md)
- [v2.0.2 post-release findings — 2026-09-21](../archive/retired/docs/POST_RELEASE_v2.0.2.md)
- [BiliCDN_TW 功能與競態修復對照](../archive/retired/docs/FUNCTIONAL_FIX_REPORT.md)
- [v2.1.20 內建瀏覽器 TODO 第 3 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R3_2026-10-11.md)
- [v2.1.20 內建瀏覽器 TODO 第 4 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R4_2026-10-11.md)

### 版本安裝紀錄

- [v2.4.9 拖曳配對期限與補發判定](TEST_REPORT.md#受控案例)，另見[安裝驗收](TEST_REPORT.md#v249-iab-r1)。
- [v2.4.8 載入本體、控制中心、1× 與 2× 順播及 100 毫秒補發](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-iab-r1)。
- [v2.4.7 更新入口及安裝前置查證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-install-check)，另見[更新後的控制中心、兩種倍速順播、拖曳與補發](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-iab-r1)。
- [v2.4.6 兩種倍速順播、畫格和四次拖曳](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-iab-r1)。
- [v2.4.5 安裝後原生尋位與實際補發](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-iab-r1)。
- [v2.4.4 成品驗證與實站範圍](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)。
- [v2.4.3 成品與實站驗收界線](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)、[順播、拖曳與分組觀察](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)。
- [v2.4.2 成品驗證與安裝範圍](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)，含[兩種倍速順播與拖曳結果](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。
- [v2.4.1 瀏覽器原生 Fetch 對照與安裝狀態](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)。
- [v2.4.0 正式腳本核身、分組、4K 雙倍速播放與拖曳](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)。

- [v2.2.17 R1 採樣、尋位後解除抑制與未出現分支](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

- [v2.2.6 R1：基本播放、數值、三頁、Native 保存與清理](../archive/retired/docs/TEST_REPORT_HISTORY.md#v226-r1-安裝驗收2026-11-02)
- [v2.2.5 R1：容量、倍率與樣本時效的當版原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)
- [v2.2.4 R1：儀錶板修復後的當版原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)
- [v2.2.3 R1：介面整合後的當版原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)
- [v2.2.1 R1：使用者更新後的基本安裝／操作與 Auto 1／2 倍播放](../archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)
- [v2.2.0：原驗收全文與追加判定更正](../archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01)

- [v2.1.36 IR36 第二輪逐案結果與尾端稽核](../archive/retired/docs/INSTALLED_RESTORE_IR36_R2_2026-10-25.md)

- [v2.1.36 IR36 八案固定範圍與工具限制](../archive/retired/docs/INSTALLED_RESTORE_IR36_2026-10-25.md)

- [v2.0.3 Chrome acceptance — targeted pass completed](../archive/retired/docs/CHROME_v2.0.3_ACCEPTANCE.md)
- [BiliCDN_TW v2.1.2 Chrome/Tampermonkey 驗收](../archive/retired/docs/CHROME_v2.1.2_ACCEPTANCE.md)
- [v2.1.6 Chrome acceptance — user approved](../archive/retired/docs/CHROME_v2.1.6_ACCEPTANCE.md)
- [BiliCDN_TW v2.1.10 Chrome／Tampermonkey 自主驗收 — 2026-10-09～10](../archive/retired/docs/CHROME_v2.1.10_ACCEPTANCE.md)
- [v2.1.11 Chrome／Tampermonkey 中途報告 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_PROGRESS.md)
- [v2.1.11 BR-01 與剩餘驗收續測 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_REMAINING_ACCEPTANCE.md)
- [BiliCDN_TW v2.1.12 安裝版 BR-04／BR-05 驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.12_ACCEPTANCE.md)
- [Chrome／Tampermonkey v2.1.13 部分驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.13_ACCEPTANCE.md)
- [v2.1.14 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.14_ACCEPTANCE.md)
- [v2.1.15 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.15_ACCEPTANCE.md)
- [v2.1.16 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.16_ACCEPTANCE.md)
- [BiliCDN_TW v2.1.17 Chrome 驗證與安裝驗收](../archive/retired/docs/CHROME_v2.1.17_ACCEPTANCE.md)
- [Chrome／Tampermonkey v2.1.18 — BR-09](../archive/retired/docs/CHROME_v2.1.18_ACCEPTANCE.md)
- [v2.1.9 Chrome／Tampermonkey 功能驗收 — 2026-10-09](../archive/retired/docs/CHROME_v2.1.9_ACCEPTANCE.md)

### P05 診斷複製

此功能與專用驗收已於 v2.2.1 撤除；以下紀錄只描述原版本，沒有待補的現行複製／貼上案例。

- [P05 複製報告：PowerShell 與 IAB 通道調查](../archive/retired/docs/P05_COPY_CHANNEL_REPORT_2026-10-12.md)
- [P05 原生優先修復與驗收](../archive/retired/docs/P05_COPY_FIX_REPORT.md)
- [P05 複製報告：IAB 真正貼上與讀回結果](../archive/retired/docs/P05_COPY_IAB_RESULT_2026-10-12.md)

### 模組化／收斂

- [v2.2.14 全面清理與本機封存](../archive/retired/docs/CLEANUP_v2.2.14_2026-11-08.md)。

- [v2.1.26 四階段模組收斂紀錄](../archive/retired/docs/CONVERGENCE_v2.1.26_REPORT.md)
- [v2.1.25 模組化與 TypeScript 標準化紀錄](../archive/retired/docs/MODULARIZATION_v2.1.25_REPORT.md)

### 完整歷史驗證

- [歷史驗證報告](../archive/retired/docs/TEST_REPORT_HISTORY.md)

### 歷史安全

- [v1.6.0 公開安全摘要](../archive/retired/docs/SECURITY_REVIEW_v1.6.0.md)

### 測試工具

- [v2.2.18 發布後斷言審核、案例去向與有界反例 — 2026-11-12](../archive/retired/docs/TEST_REPORT_HISTORY.md#斷言審核與精簡2026-11-12)

- [v2.1.35 實際緩衝效用第一輪 — 2026-10-25](../archive/retired/docs/BUFFER_LIVE_EVALUATION_2026-10-25.md)
- [v2.1.35 實際緩衝效用第二輪 — 2026-10-25](../archive/retired/docs/BUFFER_LIVE_EVALUATION_R2_2026-10-25.md)
- [風險覆蓋與可介入性評估 — 2026-10-25](../archive/retired/docs/BUFFER_RISK_EVALUATION_2026-10-25.md)
- [候選後續門檻與採用決策 — 2026-10-25](../archive/retired/docs/BUFFER_ADOPTION_DECISION_2026-10-25.md)
- [救援還原來源驗收及後續交付 — 2026-10-25](../archive/retired/docs/RESTORE_VERIFICATION_2026-10-25.md#2026-10-25-後續交付結案導引)
- [舊私有封存存取調查 — 2026-10-25](TEST_TOOLING_REPORT.md#2026-10-25舊私有封存-eperm-調查與本機驗證)

- [v2.1.20 IAB 收集器修復與 TODO 第 5 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_COLLECTOR_R5_2026-10-11.md)
- [測試工具驗證紀錄](TEST_TOOLING_REPORT.md)

## 日期

- 2026-12-31 的 [v2.4.9 播放核心最佳化與效能驗收](TEST_REPORT.md#效能量測)及[安裝後實測](TEST_REPORT.md#v249-iab-r1)。
- 2026-12-26 的 [v2.4.8 模組精簡與成品驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-完整正文保存2026-12-31)及[安裝後實測](../archive/retired/docs/TEST_REPORT_HISTORY.md#v248-iab-r1)。
- 2026-12-26 的 [v2.4.7 五階段自動驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v247-完整正文保存2026-12-26)。
- 2026-12-25 的 [v2.4.6 播放、路線及設定驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v246-完整正文保存2026-12-26)。
- 2026-12-25 的 [v2.4.5 SeekKick 驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v245-完整正文保存2026-12-25)。
- 2026-12-25 的 [v2.4.4 播放核心簡化與測速驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v244-完整正文保存2026-12-25)。
- 2026-12-25 的 [v2.4.3 緩衝外首段選路與估時驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-完整正文保存2026-12-25)及[安裝後實測](../archive/retired/docs/TEST_REPORT_HISTORY.md#v243-iab-r1)。
- 2026-12-25 的 [v2.4.2 播放器清單選路修復](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-完整正文保存2026-12-25)及[安裝後 2× 緩衝外拖曳失敗紀錄](../archive/retired/docs/TEST_REPORT_HISTORY.md#v242-iab-r1)。
- 2026-12-25 的 [v2.4.1 拖曳與傳輸修復](../archive/retired/docs/TEST_REPORT_HISTORY.md#v241-完整正文保存2026-12-25)、[v2.4.0 播放與網路整合](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-完整正文保存2026-12-25)及[實機播放結果](../archive/retired/docs/TEST_REPORT_HISTORY.md#v240-iab-r1)。
- 2026-12-13 的 [v2.3.4 預設節點與維護工具](../archive/retired/docs/TEST_REPORT_HISTORY.md#v234-完整正文保存2026-12-25)。
- 2026-12-13 的 [v2.3.3 影音分段傳輸可靠性改善](../archive/retired/docs/TEST_REPORT_HISTORY.md#v233-完整正文保存2026-12-13)。
- 2026-12-13 的 [v2.3.2 自動選路穩定性與防震盪](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-完整正文保存2026-12-13)。
- 2026-12-13 的 [v2.3.2 公開交付與安裝查證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v232-installed-auto)。
- 2026-12-13 的 [v2.3.1 慢速選路、網路恢復與嚴格固定](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-完整正文保存2026-12-13)。
- 2026-12-13 的 [v2.3.1 片頭 2× 自動選路調查](../archive/retired/docs/TEST_REPORT_HISTORY.md#v231-auto-2x)。
- 2026-12-07 的 [v2.3.0 相容性重構](../archive/retired/docs/TEST_REPORT_HISTORY.md#v230-完整正文保存2026-12-13)。
- 2026-12-05：[v2.2.28 音訊分段修復與成品驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2228-完整正文保存2026-12-07)。
- 2026-12-03：[v2.2.27 八項功能修復與正式成品驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2227-完整正文保存2026-12-05)。
- 2026-11-22：[v2.2.26 影片 XHR 逾時備援](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-完整正文保存2026-12-03)、[v2.2.26 R1 安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2226-r1-安裝驗收與供片調查)、[v2.2.25 起播尋位修復](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2225-完整正文保存2026-11-22)。
- 2026-11-20：[v2.2.24 起播缺檔修復與交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2224-完整正文保存2026-11-22)。

- 2026-11-14：[操作文件轉換 Skills](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-14-操作文件轉換專案-skills)、[檢查器與 Skills 驗證](TEST_TOOLING_REPORT.md#2026-11-14-skills-遷移檢查)、[六個 Skills 內容檢討](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-14-六個-skills-內容檢討)。
- 2026-11-19：[v2.2.23 修復與驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-完整正文保存2026-11-20)、[v2.2.23 R1 安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2223-r1-安裝驗收-2026-11-19)、[v1.4.2 吸收對照](UPSTREAM_MANIFEST.md#v142-與-v2223)、[v2.2.22 安裝原判](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-r1-安裝驗收-2026-11-19)。
- 2026-11-18：[v2.2.22 整合修復與快照對照](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2222-完整正文保存2026-11-19)、[v2.2.21 修復與安裝原判](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2221-完整正文保存2026-11-18)、[控制中心說明與換版引用](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-18-控制中心說明與換版引用)、[契約驗證門檻與版本引用](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-18-契約驗證門檻與版本引用)。
- 2026-11-13：[v2.2.20 交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-完整正文保存2026-11-18)、[安裝身分／接線重判](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2220-安裝身分與變更接線重新判定2026-11-13)、[管理器探索禁令撤銷](../archive/retired/docs/TEST_REPORT_HISTORY.md#管理器探索禁令撤銷註記2026-11-13)、[AGENTS 檢討](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-agents-正確性與必要性檢討)、[IAB 方法檢討](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-iab_testing-全文檢討)、[docs 全文檢討](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-13-docs-正確性與必要性檢討)。

- 2026-11-12：[v2.2.18 發布後測試精簡](../archive/retired/docs/TEST_REPORT_HISTORY.md#斷言審核與精簡2026-11-12)。

- 2026-11-12：[v2.2.19 來源精簡與交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-完整正文保存2026-11-12)、[R1 安裝身分與接線](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2219-r1-安裝身分與變更接線2026-11-12)、[過時文件整理](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-12過時文件與版本導覽清理)。

- 2026-11-11：[v2.2.17 R1 專項與證據限制](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2217-r1-採樣與抑制專項2026-11-11)。

- 2026-11-10：[recovering 抑制離線調查與歷史數字重分析](../archive/retired/docs/RECOVERING_SUPPRESSION_v2.2.16_2026-11-10.md)。

- 2026-11-10：[全工作區整理與工具斷鏈修正](../archive/retired/docs/WORKSPACE_CLEANUP_2026-11-10.md)。

- 2026-11-09：[工具鏈 A／B 相容性與版本鎖定評估](../archive/retired/docs/TOOLCHAIN_COMPATIBILITY_v2.2.16_2026-11-09.md)。

- 2026-11-08：[v2.2.14 清理、分類與保留證明](../archive/retired/docs/CLEANUP_v2.2.14_2026-11-08.md)。

- [2026-11-08：v2.2.13 R5 真實 API、來源授權與撤銷](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r5-受控真實-api-接線2026-11-08)

- [2026-11-08：v2.2.13 R4 來源辨識與接線補驗](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2213-r4-自主接線補驗2026-11-08)

- [2026-11-08：v2.2.13 黑畫面獨立調查](../archive/retired/docs/BLACK_SCREEN_INVESTIGATION_v2.2.13_2026-11-08.md)

- [2026-11-05：v2.2.10 熔斷研究與證據邊界](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md)

- [2026-10-29：原作者 v1.4.1 保存與來源比較](../archive/retired/docs/UPSTREAM_V1_4_1_COMPARISON_2026-10-29.md)

- [2026-10-25：IR36 工具修正與第二輪安裝版驗證](../archive/retired/docs/INSTALLED_RESTORE_IR36_R2_2026-10-25.md)

| 文件日期 | 原始紀錄 |
| --- | --- |
| 2026-11-09 | [七日舊副本清理](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#七日舊副本清理2026-11-09)；[還原證明與檢查](TEST_TOOLING_REPORT.md#七日舊副本清理驗證2026-11-09) |
| 2026-11-08 | [現行文件去重與更新規則](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#現行文件去重與更新規則整理2026-11-08)；[重複段落檢查契約](TEST_TOOLING_REPORT.md#2026-11-08現行文件重複段落檢查) |
| 2026-11-08 | [v2.2.12 R1 三頁、設定與 UI 刷新專項](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-r1-三頁與刷新專項2026-11-08) |
| 2026-11-08 | [v2.2.12 觀察校準與提前重試適用率研究](../archive/retired/docs/EARLY_RETRY_APPLICABILITY_RESEARCH_v2.2.12_2026-11-08.md) |
| 2026-11-07 | [v2.2.12 程式整理與離線評估](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2212-完整正文保存2026-11-08)；[v2.2.11 原報告保存](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-完整正文保存2026-11-07) |
| 2026-11-07 | [剩餘 TODO 六類優化研究與離線反例](../archive/retired/docs/TODO_OPTIMIZATION_RESEARCH_v2.2.11_2026-11-07.md) |
| 2026-11-07 | [v2.2.11 文件狀態核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#v2211-文件狀態核對2026-11-07)；只整理導覽與狀態，不新增執行證據 |
| 2026-11-06 | [v2.2.11 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r1-熔斷安裝驗收2026-11-06)與 [R2 雙層驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2211-r2-受控熔斷與安裝接線2026-11-06) |
| 2026-11-06 | [v2.2.11 熔斷降級與穩定觀察執行紀錄](../archive/retired/docs/CIRCUIT_OBSERVATION_v2.2.11_2026-11-06.md) |
| 2026-11-06 | [熔斷降級的假設情境與恢復政策界線](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-降級速度的假設情境推演) |
| 2026-11-06 | [無失敗觀察期的候選狀態機、未決窗口及參數限制](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-無失敗觀察期的候選狀態機) |
| 2026-11-06 | [觀察期無成功、閒置、長請求與共享提交的細部推演](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-觀察期的啟動中斷與結算邊界) |
| 2026-11-06 | [觀察與熔斷整合的十五條事件軌跡](../archive/retired/docs/CIRCUIT_BREAKER_RESEARCH_v2.2.10_2026-11-05.md#2026-11-06-觀察與熔斷的整合狀態機) |
| 2026-11-05 | [v2.2.10 各輪安裝驗收與工具限制](#v2210-安裝驗收與工具限制2026-11-05)、[兩版量測與選路優化](../archive/retired/docs/MEASUREMENT_ROUTING_OPTIMIZATION_v2.2.9-v2.2.10_2026-11-05.md)、[驗收後文件核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#v2210-驗收通過狀態一致性核對2026-11-05) |
| 2026-11-04 | [Auto 與選路數學模型、條件推導及數值反例](../archive/retired/docs/AUTO_CDN_MATHEMATICAL_MODEL_v2.2.8_2026-11-04.md) |
| 2026-11-03 | [選路演算法研究與開源方案比較](../archive/retired/docs/ROUTING_ALGORITHM_RESEARCH_v2.2.6_2026-11-03.md) |
| 2026-11-02 | [v2.2.6 35 項整合與離線驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#三十五項閉環對照)、[正式發布核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#公開交付與安裝結案)、[R1 基本安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v226-r1-安裝驗收2026-11-02)、[v2.2.5 起播調查原文](../archive/retired/docs/STARTUP_CDN_REVIEW_v2.2.5_2026-11-02.md)、[R1 後文件狀態核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#v226-r1-文件狀態核對-2026-11-02) |
| 2026-11-01 | [v2.2.5 容量、倍率與時效修復及 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)、[v2.2.4 儀錶板修復與 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)、[v2.2.3 介面、初始化、測試重整與 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)、[v2.2.2 清除與公開交付](../archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)、[v2.2.2 發布後整合盤點](../archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md)、[v2.2.1 程式碼完整清查](../archive/retired/docs/CODE_AUDIT_POST_DIAGNOSTICS_v2.2.1_2026-11-01.md)、[v2.2.1 正式交付與 R1 安裝驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)、[v2.2.0 完整正文與判定更正](../archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01)、[本日狀態全面核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-01v221-後現行狀態與矛盾全面核對) |
| 2026-10-31 | [控制中心整合與移除前驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31)、[固定 CDN 備援恢復與移除後取證](#2026-10-31-固定-cdn-備援恢復與移除後取證)、[文件狀態對齊](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-10-31現行文件與歷史狀態全面對齊) |
| 2026-10-30 | [UP141 安裝版實測](../archive/retired/docs/TEST_REPORT_HISTORY.md#2026-10-30up141-安裝版實測)、[完整測試版操作表](../archive/retired/docs/UP141_TEST_RELEASE_2026-10-30.md)、[隔離 B 原型](../archive/retired/docs/UPSTREAM_V1_4_1_EARLY_RETRY_PROTOTYPE_2026-10-30.md) |
| 2026-10-25 | [IR36 安裝版驗證](../archive/retired/docs/INSTALLED_RESTORE_IR36_2026-10-25.md)、[診斷成本基準](../archive/retired/docs/DIAGNOSTICS_COST_2026-10-25.md)、[實際緩衝效用第一輪](../archive/retired/docs/BUFFER_LIVE_EVALUATION_2026-10-25.md)、[第二輪十二窗](../archive/retired/docs/BUFFER_LIVE_EVALUATION_R2_2026-10-25.md)、[風險覆蓋](../archive/retired/docs/BUFFER_RISK_EVALUATION_2026-10-25.md)、[採用決策](../archive/retired/docs/BUFFER_ADOPTION_DECISION_2026-10-25.md)、[救援還原](../archive/retired/docs/RESTORE_VERIFICATION_2026-10-25.md#2026-10-25-後續交付結案導引)、[v2.1.36 完整報告](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2136-完整報告2026-10-30)、[私有封存存取](TEST_TOOLING_REPORT.md#2026-10-25舊私有封存-eperm-調查與本機驗證)、[文件狀態核對](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-10-25文件狀態全面核對) |
| 2026-10-24 | [候選 v4 周期改善](../archive/retired/docs/BUFFER_CANDIDATE_V4_2026-10-24.md)、[v2.1.30](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2130-完整報告2026-10-24)、[v2.1.31](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2131-完整報告2026-10-24)、[v2.1.32](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2132-完整報告2026-10-24)、[v2.1.33](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2133-完整報告2026-10-24)、[v2.1.34](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2134-完整報告2026-10-24)、[v2.1.35](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2135-完整報告2026-10-24) |
| 2026-10-23 | [唯讀緩衝趨勢](../archive/retired/docs/BUFFER_TREND_2026-10-23.md)、[持續確認原型](../archive/retired/docs/BUFFER_CANDIDATE_CONFIRMATION_2026-10-23.md)、[候選 v3](../archive/retired/docs/BUFFER_CANDIDATE_V3_2026-10-23.md)、[觀察可信度與成本](../archive/retired/docs/BUFFER_OBSERVATION_OPTIMIZATION_2026-10-23.md)、[原版與 v2 比較](../archive/retired/docs/UPSTREAM_RESCUE_COMPARISON_2026-10-23.md)、[v2.1.28](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2128-完整報告2026-10-23)、[v2.1.29（正文日期）](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2129-完整報告2026-10-24) |
| 2026-10-22 | [全專案檔案盤點與整理](../archive/retired/docs/PROJECT_FILE_OPTIMIZATION_2026-10-22.md) |
| 未單列日期／彙編 | [文件維護歷史](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)、[內建瀏覽器方案改寫前的指南快照 — 2026-10-11](../archive/retired/docs/IAB_GUIDES_BEFORE_2026-10-11.md)、[v2.0.2：禁止出口、播放器備援與死核心事故修復計畫](../archive/retired/docs/PLAN_v2.0.2.md)、[歷史驗證報告](../archive/retired/docs/TEST_REPORT_HISTORY.md)、[測試工具驗證紀錄](TEST_TOOLING_REPORT.md) |
| 2026-10-17 | [文件重整前快照 — 2026-10-17](../archive/retired/docs/DOCS_BEFORE_REORGANIZATION_2026-10-17.md)、[BR-01 位置保存、救援時機與 v2.1.27 驗證](../archive/retired/docs/BR01_RESCUE_FIX_v2.1.27.md) |
| 2026-10-16 | [BR-01：單元契約、根因調查與後續修復規格](../archive/retired/docs/BR01_RCA_2026-10-16.md)、[BR-01 第二輪調查：批准更正、完整自然窗口與位置保存契約](../archive/retired/docs/BR01_RCA_R2_2026-10-16.md)、[v2.1.26 四階段模組收斂紀錄](../archive/retired/docs/CONVERGENCE_v2.1.26_REPORT.md) |
| 2026-10-14 | [BR-01 救援政策重評與播放意圖修復](../archive/retired/docs/BR01_POLICY_REASSESSMENT_2026-10-14.md)、[BR-01：失效媒體重設後遺失使用者尋位位置](../archive/retired/docs/BR01_v2.1.24_POSITION_LOSS_2026-10-14.md)、[v2.1.25 模組化與 TypeScript 標準化紀錄](../archive/retired/docs/MODULARIZATION_v2.1.25_REPORT.md) |
| 2026-10-13 | [BiliCDN_TW 整體程式碼檢查報告](../archive/retired/docs/CODE_REVIEW_2026-10-13.md)、[CR-01～05 與 XHR 修復報告](../archive/retired/docs/CR01_CR05_FIX_REPORT.md)、[TODO 證據核對與結案紀錄](../archive/retired/docs/TODO_CLOSURE_2026-10-13.md) |
| 2026-10-12 | [P05 複製報告：PowerShell 與 IAB 通道調查](../archive/retired/docs/P05_COPY_CHANNEL_REPORT_2026-10-12.md)、[P05 原生優先修復與驗收](../archive/retired/docs/P05_COPY_FIX_REPORT.md)、[P05 複製報告：IAB 真正貼上與讀回結果](../archive/retired/docs/P05_COPY_IAB_RESULT_2026-10-12.md) |
| 2026-10-11 | [BR-01 後續修復：自有重載過渡與操作所有權](../archive/retired/docs/BR01_FOLLOWTHROUGH_FIX_REPORT.md)、[BR-01：重載空媒體中的可信鍵盤尋位 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_KEYBOARD_FIX_REPORT.md)、[BR-01 新救援意圖保存過期 SDK 位置 — 2026-10-11](../archive/retired/docs/BR01_NATIVE_POSITION_FIX_REPORT.md)、[BR-01 v2.1.17 安裝驗收最終判定 — 2026-10-11](../archive/retired/docs/BR01_v2.1.17_FINAL_ACCEPTANCE.md)、[BR-01 v2.1.19 實際安裝續測 — 2026-10-11](../archive/retired/docs/BR01_v2.1.19_INSTALLED_CONTINUATION.md)、[BR-09 修復與交付 — v2.1.18／2026-10-11](../archive/retired/docs/BR09_FIX_REPORT.md)、[BR-10 控制中心鍵盤修復與發布](../archive/retired/docs/BR10_FIX_REPORT.md)、[BiliCDN_TW v2.1.17 Chrome 驗證與安裝驗收](../archive/retired/docs/CHROME_v2.1.17_ACCEPTANCE.md)、[BR-09：未初始化媒體的歸零目標漏撤銷舊位置還原](../archive/retired/docs/CHROME_v2.1.17_BR09_UNINITIALIZED_SEEK.md)、[Chrome／Tampermonkey v2.1.18 — BR-09](../archive/retired/docs/CHROME_v2.1.18_ACCEPTANCE.md)、[v2.1.20 BR-01 實際安裝續測 — 2026-10-11](../archive/retired/docs/CHROME_v2.1.20_BR01_ACCEPTANCE.md)、[Codex 內建瀏覽器 Tampermonkey 可用性確認](../archive/retired/docs/IAB_TAMPERMONKEY_CAPABILITY_2026-10-11.md)、[v2.1.20 BR-01 內建瀏覽器第 1 輪驗收](../archive/retired/docs/IAB_v2.1.20_BR01_R1_2026-10-11.md)、[v2.1.20 BR-01 內建瀏覽器第 2 輪與 XHR 交叉回歸](../archive/retired/docs/IAB_v2.1.20_BR01_R2_2026-10-11.md)、[v2.1.20 IAB 第 6 輪：BR-10 控制中心鍵盤衝突](../archive/retired/docs/IAB_v2.1.20_BR10_CONTROL_CENTER_KEYBOARD.md)、[v2.1.20 IAB 收集器修復與 TODO 第 5 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_COLLECTOR_R5_2026-10-11.md)、[v2.1.20 內建瀏覽器 TODO 第 3 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R3_2026-10-11.md)、[v2.1.20 內建瀏覽器 TODO 第 4 輪 — 2026-10-11](../archive/retired/docs/IAB_v2.1.20_TODO_R4_2026-10-11.md) |
| 2026-10-10 | [BR-01 修復交付 — v2.1.13／2026-10-10](../archive/retired/docs/BR01_FIX_REPORT.md)、[BR-03 本機修復與驗證報告 — 2026-10-10](../archive/retired/docs/BR03_FIX_REPORT.md)、[BR-04／BR-05 修復交付 — 2026-10-10](../archive/retired/docs/BR04_BR05_FIX_REPORT.md)、[BR-06 修復與驗證 — 2026-10-10](../archive/retired/docs/BR06_FIX_REPORT.md)、[BR-07 修復與驗證 — 2026-10-10](../archive/retired/docs/BR07_FIX_REPORT.md)、[BR-08 修復與驗證 — 2026-10-10](../archive/retired/docs/BR08_FIX_REPORT.md)、[BR-03：相同 DASH 清單排列改變誤觸內容週期 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.10_BR03_CONTENT_EPOCH.md)、[BR-04：內部 XHR 重新準備遭同步重入失效 — v2.1.11](../archive/retired/docs/CHROME_v2.1.11_BR04_XHR_REENTRANT_PREPARE.md)、[BR-05：起播 gate 遺失 Fetch 取消原因 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_BR05_FETCH_ABORT_REASON.md)、[v2.1.11 Chrome／Tampermonkey 中途報告 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_PROGRESS.md)、[v2.1.11 BR-01 與剩餘驗收續測 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.11_REMAINING_ACCEPTANCE.md)、[BiliCDN_TW v2.1.12 安裝版 BR-04／BR-05 驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.12_ACCEPTANCE.md)、[BR-01 Auto 畫質深度調查 — v2.1.12／2026-10-10](../archive/retired/docs/CHROME_v2.1.12_BR01_AUTO_INVESTIGATION.md)、[Chrome／Tampermonkey v2.1.13 部分驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.13_ACCEPTANCE.md)、[BR-06：頁面鍵盤 seek 沿用舊救援期限 — v2.1.13／2026-10-10](../archive/retired/docs/CHROME_v2.1.13_BR06_KEYBOARD_SEEK_OWNERSHIP.md)、[v2.1.14 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.14_ACCEPTANCE.md)、[BR-07：網站右鍵在 keyup 尋位，未取得新使用者所有權](../archive/retired/docs/CHROME_v2.1.14_BR07_KEYUP_SEEK.md)、[v2.1.15 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.15_ACCEPTANCE.md)、[BR-08：進度列外層命中區拖曳未取得保護，按住期間啟動影片備援](../archive/retired/docs/CHROME_v2.1.15_BR08_PROGRESS_DRAG.md)、[v2.1.16 Chrome／Tampermonkey 安裝驗收 — 2026-10-10](../archive/retired/docs/CHROME_v2.1.16_ACCEPTANCE.md) |
| 2026-10-09 | [BR-02 XHR 例外安全性修復 — 2026-10-09](../archive/retired/docs/BR02_FIX_REPORT.md)、[BiliCDN_TW v2.1.10 Chrome／Tampermonkey 自主驗收 — 2026-10-09～10](../archive/retired/docs/CHROME_v2.1.10_ACCEPTANCE.md)、[v2.1.9 Chrome／Tampermonkey 功能驗收 — 2026-10-09](../archive/retired/docs/CHROME_v2.1.9_ACCEPTANCE.md)、[BR-02：XHR `open()` 拋出例外後，原請求失去終止事件與狀態所有權](../archive/retired/docs/CHROME_v2.1.9_BR02_XHR_FAILED_OPEN.md)、[BiliCDN_TW 功能與競態修復對照](../archive/retired/docs/FUNCTIONAL_FIX_REPORT.md) |
| 2026-09-30 | [v2.1.6 Chrome acceptance — user approved](../archive/retired/docs/CHROME_v2.1.6_ACCEPTANCE.md) |
| 2026-09-25 | [新增 B 站 CDN 節點的驗證方案（2026-09-25）](../archive/retired/docs/CDN_CANDIDATE_TEST_PLAN_2026-09-25.md)、[B 站 CDN 全量初篩與比較測試報告](../archive/retired/docs/CDN_NODE_FULL_SCREENING_2026-09-25.md)、[B 站 CDN 優化公開專案調查（2026-09-25）](../archive/retired/docs/CDN_OPEN_SOURCE_SURVEY_2026-09-25.md)、[內建瀏覽器 Range 與實際播放對照（2026-09-25）](../archive/retired/docs/CDN_RANGE_PLAYBACK_EXPERIMENT_2026-09-25.md)、[B 站 CDN 節點測試結果（2026-09-25）](../archive/retired/docs/CDN_TEST_RESULTS_2026-09-25.md) |
| 2026-09-24 | [BiliCDN_TW v2.1.2 Chrome/Tampermonkey 驗收](../archive/retired/docs/CHROME_v2.1.2_ACCEPTANCE.md) |
| 2026-09-22 | [v2.0.3 Chrome acceptance — targeted pass completed](../archive/retired/docs/CHROME_v2.0.3_ACCEPTANCE.md) |
| 2026-09-21 | [v2.0.2 post-release findings — 2026-09-21](../archive/retired/docs/POST_RELEASE_v2.0.2.md) |
| 2026-09-11 | [v1.6.0 公開安全摘要](../archive/retired/docs/SECURITY_REVIEW_v1.6.0.md) |

## 封存與快照

- [封存總覽](../archive/README.md)、[退出流程資料](../archive/retired/README.md)。
- [完整歷史驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md)、[文件維護歷史](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md)、[工具驗證日誌](TEST_TOOLING_REPORT.md)。
- [現行 Release](../Release) 僅保存版本設定對應的五項封裝檔；過往 Release 與大型證據以 [壓縮包索引](../archive/relocation-manifest.json) 保存原始位元組及邏輯路徑，也可閱讀[精簡前固定提交](https://github.com/YUIAOI7592/BiliCDN_TW/tree/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release)。[來源基準](../baseline) 與歷史安全原件不回寫。
- [整理前固定提交](https://github.com/YUIAOI7592/BiliCDN_TW/tree/0f4cb8d669a144cf6876575a979fd98e4b586300) 保留原始儲存庫路徑；[原始文件 TAR](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/originals/PRE_CLEANUP_2026-10-20_0f4cb8d.tar) 保存本輪搬移前正文及完整日誌基準。
- [搬移清單](../archive/relocation-manifest.json) 登記舊／新路徑、雜湊、閱讀版 URL 編輯及精確歷史引用限制。舊 `main` 網址不因 Git 搬移自動取得新入口；這些限制與有效現行連結分開報告，不宣稱原歷史網址仍全部有效。
- 舊矩陣、TODO 及舊索引的完整原文見 [重整前快照](../archive/retired/docs/DOCS_BEFORE_REORGANIZATION_2026-10-17.md)。
- [2026-11-10 archive 精簡與還原報告](../archive/retired/docs/ARCHIVE_COMPACTION_2026-11-10.md) 記錄壓縮、可重建副本、保留項目與驗證界線，另含[原 34 項的後續處置](../archive/retired/docs/ARCHIVE_COMPACTION_2026-11-10.md#原-34-項的後續處置)及[.work 全面整理與工具歸位](../archive/retired/docs/ARCHIVE_COMPACTION_2026-11-10.md#work-全面整理與工具歸位)；還原指令由 [開發指南](../.agents/skills/bilicdn-archive-workspace/references/packing-and-restore.md) 維護。

## 私有證據邊界

[2026-10-13 程式碼調查](../archive/retired/docs/CODE_REVIEW_2026-10-13.md) 的 18 筆本機私有證據引用不隨公開 checkout 提供。本機退出流程資料在 `archive/retired/local/`；每筆公開引用的來源、行號、URL 與原檔雜湊均登記於 [文件清單](doc-manifest.json)。文件檢查器不讀取私有內容，也不因本機有檔而判通過，與下列快照斷鏈及外部連結未連線分開報告。

## 不可變 Release 斷鏈

下表是既有快照內的相對路徑錯誤；只記錄限制，不回寫原檔、不算連結通過。來源、行號、URL 及原檔雜湊須同時符合文件清單的精確例外。

| 快照來源／行號 | 原始相對路徑 |
| --- | --- |
| [Release/v2.1.7/TEST_REPORT_v2.1.7.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.7/TEST_REPORT_v2.1.7.md)：84 | `docs/CHROME_v2.1.6_ACCEPTANCE.md` |
| [Release/v2.1.8/CHANGELOG_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/CHANGELOG_v2.1.8.md)：3 | `../README.md` |
| [Release/v2.1.8/CHANGELOG_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/CHANGELOG_v2.1.8.md)：3 | `TEST_REPORT.md` |
| [Release/v2.1.8/CHANGELOG_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/CHANGELOG_v2.1.8.md)：3 | `INDEX.md` |
| [Release/v2.1.8/TEST_REPORT_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/TEST_REPORT_v2.1.8.md)：3 | `INDEX.md` |
| [Release/v2.1.8/TEST_REPORT_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/TEST_REPORT_v2.1.8.md)：31 | `INDEX.md` |
| [Release/v2.1.8/TEST_REPORT_v2.1.8.md](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/releases/Release/v2.1.8/TEST_REPORT_v2.1.8.md)：130 | `../archive/retired/docs/CHROME_v2.1.6_ACCEPTANCE.md` |

## 2026-10-31 分支整併導覽

- [全分支整併與原件身分](../archive/retired/docs/BRANCH_INTEGRATION_2026-10-31.md)
- [2026-10-30 B 隔離原型](../archive/retired/docs/UPSTREAM_V1_4_1_EARLY_RETRY_PROTOTYPE_2026-10-30.md)
- [B 分支完整驗證補充](../archive/retired/docs/TEST_REPORT_HISTORY.md#隔離-b-分支原型驗證2026-10-30)

## 2026-10-31 控制中心與業務邏輯整合

- [v2.1.39 完整驗證](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2139-完整報告保存2026-10-31)
- [v2.1.38 改版前完整正文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2138-完整正文保存2026-10-31)
- [v2.1.39 提前重試效用原始資料](https://github.com/YUIAOI7592/BiliCDN_TW/blob/2077805b9a55731e205a4206fb9aa8bdcd53d69b/archive/retired/docs/evidence/CC39_EARLY_RETRY_EFFICACY_2026-10-31.json)
- [第二階段前封存配置原件](../baseline/CC39_pre_integration_relocation_2026-10-31.json)

## 2026-10-31 固定 CDN 備援恢復與移除後取證

- [v2.1.40 根因證據、修前取證、公開交付與修後窗口原文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v2140-完整正文保存2026-11-01)
- [本日根因調查工具紀錄](TEST_TOOLING_REPORT.md#2026-10-31移除-evolved-後的根因取證與-cc40)

## v2.2.1 診斷撤除

當版完整結果見 [歷史正文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)；v2.2.0 原驗收與判定更正見 [完整歷史正文](../archive/retired/docs/TEST_REPORT_HISTORY.md#v220-完整正文保存2026-11-01)。退役程式可由 [6df9eda 固定提交](https://github.com/YUIAOI7592/BiliCDN_TW/blob/6df9edacf8afa83ef4608fa0496d8d2e0ecf7cbb/) 追溯。

本版後續安裝紀錄見 [R1 基本驗收](../archive/retired/docs/TEST_REPORT_HISTORY.md#v221-完整正文保存2026-11-01)，封裝時的未實測敘述仍只屬原發布時點。

## v2.2.2 診斷殘留清除（2026-11-01）

- [清除結果、全文範圍與逐檔 SHA-256](../archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)
- [原 v2.2.1 清查與階段門檻](../archive/retired/docs/CODE_AUDIT_POST_DIAGNOSTICS_v2.2.1_2026-11-01.md)
- [公開發布核對](../archive/retired/docs/TEST_REPORT_HISTORY.md#v222-完整正文保存2026-11-01)
- [發布後 O01–O04 整合盤點](../archive/retired/docs/POST_DIAGNOSTICS_INTEGRATION_v2.2.2_2026-11-01.md#排序與建議邊界)

## 儀錶板資料遺失與缺值顯示（2026-11-01）

- [v2.2.5 容量、倍率與時效修復及 R1](../archive/retired/docs/TEST_REPORT_HISTORY.md#v225-完整正文保存2026-11-02)
- [v2.2.4 修復、回歸覆蓋與 R1 證據邊界](../archive/retired/docs/TEST_REPORT_HISTORY.md#v224-完整正文保存2026-11-01)
- [v2.2.3 原基本驗收及原始限制](../archive/retired/docs/TEST_REPORT_HISTORY.md#v223-完整正文保存2026-11-01)

## 起播 CDN 多次切換調查（2026-11-02）

- [v2.2.5 逐步討論與疑點紀錄](../archive/retired/docs/STARTUP_CDN_REVIEW_v2.2.5_2026-11-02.md#已保存疑點)
- [v2.2.6 35 項實作規則與正式案例](../archive/retired/docs/TEST_REPORT_HISTORY.md#三十五項閉環對照)
- [v2.2.6 R1 基本安裝驗收及未實測分支](../archive/retired/docs/TEST_REPORT_HISTORY.md#v226-r1-安裝驗收2026-11-02)

## v2.2.8 正數 timeout 專項導覽（2026-11-03）

當版判定見 [驗收結論](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-完整正文保存2026-11-05)，2026-11-03／04 補足的逐項證據與原生校準見 [R2 完整紀錄](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-r2-專項完成2026-11-0304)。現行工作與停止狀態仍由 [TODO](TODO.md) 維護。

2026-11-03 更新後首輪觀察與當時限制保存在 [R1 完整紀錄](../archive/retired/docs/TEST_REPORT_HISTORY.md#v228-r1-正數-timeout-專項2026-11-03)，原判定保留。2026-11-04 文件狀態核對見 [維護紀錄](../archive/retired/docs/DOC_MAINTENANCE_HISTORY.md#2026-11-04v228-驗收通過狀態一致性核對)；發行快照及舊版調查保持原件。
