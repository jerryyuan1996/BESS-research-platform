import assert from 'node:assert/strict';

// These fields were corrected against the Irish CRU decision of 5 November,
// Poland's final 2027 auction notice and 2028 regulation, and Transelectrica's
// Q3 report. Each previous value was read from the rendered HEAD 1f6b2fd.
// Verify each replacement in both languages before comparing the full original
// specs to the pre-split fingerprints, including all neighbouring values.

const cruDecision = {
  file: "CRU — Long Duration Energy Storage Procurement Mechanism, CRU2026174",
  status: ["Official — Decision", "官方 — 决议"],
  provenance: {"authority": "official", "publication": "final", "availability": "public", "verification": "verified"},
  date: "5 Nov 2026",
  cy: "Republic of Ireland, up to 500 MW, minimum four-hour duration, two-way transmission access, ten-year service term; detailed contract consultation follows",
  url: "https://www.cru.ie/en-ie/publications/29273/",
};

const polishRegulation = {
  file: "Polish Ministry of Energy — 2028 additional-auction regulation",
  status: ["Official — Final", "官方 — 最终"],
  provenance: {"authority": "official", "publication": "final", "availability": "public", "verification": "verified"},
  date: "20 Oct 2026",
  cy: "Dziennik Ustaw 2026 poz. 1359, §8(9), battery group factor 95%",
  url: "https://dziennikustaw.gov.pl/D2026000135901.pdf",
};

const ureResults = {
  file: "URE — final 2027 supplementary auction, notice 43/2026",
  status: ["Official — Final", "官方 — 最终"],
  provenance: {"authority": "official", "publication": "final", "availability": "public", "verification": "verified"},
  date: "24 Sep 2026",
  cy: "7,480.733 MW of obligations, PLN 325.55/kW-year domestic closing price",
  url: "https://www.ure.gov.pl/download/9/16485/08-54-014350KW685436UREplik3.pdf",
};

const changedFields = {
  ie: [
    // SEM-26-080 (10 December 2026). Assert the reserve transition across
    // the five affected sections before comparing the original fingerprints.
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.1.l","services.blocks.1.blocks.1.items.1.l"],
      current: ["Reserve tariff deadline","备用过渡费率截止"],
      previous: ["Regulated-arrangements long-stop","监管安排最终截止"],
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.1.v","services.blocks.1.blocks.1.items.1.v"],
      current: "30 Apr 2029",
      previous: "30 Sep 2027",
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.1.d","services.blocks.1.blocks.1.items.1.d"],
      current: ["or earlier DASSA launch","若日前拍卖提前启动则同步结束"],
      previous: ["or earlier DASSA go-live","或DASSA提前上线"],
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.2.l"],
      current: ["Latest DASSA launch","日前拍卖最迟启动日"],
      previous: ["DASSA target go-live","DASSA目标上线"],
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.2.v"],
      current: "1 May 2029",
      previous: "2027",
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.2.d"],
      current: ["Reserve services move to competitive bids","相关备用服务转向竞价"],
      previous: ["competitive day-ahead auction replaces tariffs","竞争性日前拍卖取代固定费率"],
    },
    {
      at: ["home.blocks.1.cards.2.blocks.1.items.2.b.0"],
      current: "official",
      previous: "consult",
    },
    {
      at: ["story.blocks.12.cards.0.blocks.0.items.0.yr"],
      current: ["2026–2029","2026—2029 年"],
      previous: ["2026–2027","2026–2027"],
    },
    {
      at: ["story.blocks.12.cards.0.blocks.0.items.0.h"],
      current: ["FASS transition","FASS 过渡"],
      previous: ["FASS transition","FASS过渡"],
    },
    {
      at: ["story.blocks.12.cards.0.blocks.0.items.0.p"],
      current: ["Covered reserve tariffs expire when DASSA starts or by 30 Apr 2029. Short-duration plants will compete for daily awards.","相关备用费率到日前拍卖启动时结束，最晚至 2029 年 4 月 30 日。短时电站将逐日竞标。"],
      previous: ["Administered DS3 tariffs give way to competitive procurement with a long-stop of 30 Sep 2027. Legacy short-duration assets lose their primary revenue line.","行政化DS3费率让位于竞争性采购，最终截止日为30 Sep 2027。既往短时资产失去其主要收入来源。"],
    },
    {
      at: ["services.blocks.0.blocks.3.src.file"],
      current: "SEM Committee — DASSA Go-Live and the New Gap",
      previous: "EirGrid — Future Arrangements for System Services (FASS) / DASSA design",
    },
    {
      at: ["services.blocks.0.blocks.3.src.status","data.blocks.1.blocks.0.rows.3.1"],
      current: ["Official · Decision","官方 · 决定"],
      previous: ["Consultation — not final policy","征询阶段 — 非最终政策"],
    },
    {
      at: ["services.blocks.0.blocks.3.src.provenance.publication"],
      current: "final",
      previous: "consultation",
    },
    {
      at: ["services.blocks.0.blocks.3.src.date","data.blocks.1.blocks.0.rows.3.2"],
      current: "10 Dec 2026",
      previous: "2026",
    },
    {
      at: ["services.blocks.0.blocks.3.src.cy","data.blocks.1.blocks.0.rows.3.3"],
      current: "SEM-26-080. Day-ahead auction by 1 May 2029. Designated reserve tariffs end on launch or by 30 April 2029.",
      previous: "DASSA go-live target 2027",
    },
    {
      at: ["services.blocks.0.blocks.3.src.url"],
      current: "https://www.semcommittee.com/files/semcommittee/2026-12/SEM-26-080%20-%20Future%20Arrangements%20for%20System%20Services%20-%20DASSA%20Go-Live%20and%20the%20New%20Gap.pdf",
      previous: "https://www.eirgrid.ie/shaping-our-electricity-future/electricity-markets",
    },
    {
      at: ["grid.blocks.0.data.constraints.0.relief.scope","grid.blocks.1.data.zones.0.relief.scope"],
      current: ["Under the 10 December decision, covered reserve tariffs end at DASSA launch or 30 April 2029, whichever comes first. DASSA must launch by 1 May 2029.","按 12 月 10 日决定，相关备用过渡费率到日前竞价启动时结束，最晚至 2029 年 4 月 30 日。日前拍卖最迟于 2029 年 5 月 1 日启动。"],
      previous: ["Replaces the DS3 fixed tariff with competitive auctions; go-live date not set after the May 2027 target was withdrawn in June 2026 (DS3 long-stop 30 September 2027); the products are what would let fewer synchronous units run","以竞争性拍卖取代DS3固定电价；2027年5月目标已于2026年6月撤回，上线日期未定（DS3最终截止2027年9月30日）；相关产品正是可减少同步机组开机数量的关键"],
    },
    {
      at: ["grid.blocks.0.data.constraints.0.relief.expected","grid.blocks.1.data.zones.0.relief.expected"],
      current: 2029,
      previous: 2027,
    },
    {
      at: ["data.blocks.1.blocks.0.rows.3.0.b"],
      current: ["SEM Committee — DASSA Go-Live and the New Gap","SEM Committee — DASSA Go-Live and the New Gap"],
      previous: ["EirGrid — Future Arrangements for System Services (FASS) / DASSA design","EirGrid — Future Arrangements for System Services (FASS) / DASSA design"],
    },
    {
      at: ["data.blocks.3.blocks.1.text"],
      current: ["Official values, refreshed July 2026: T-4 capacity clearing price €150/kW de-rated/yr for DY 2028/29 with 5,942 MW de-rated awarded (verify against the current auction notice) · data centres 23% of metered electricity and 7,663 GWh in 2025 · ROI wind dispatch-down 11.3% · constraint and curtailment cost €567.0M for 2024/25, forecast €700.0M · SNSP limit 75% with a 95% policy direction · Greenlink 500 MW operational 2025 and Celtic 700 MW expected 2028 · SDP-02 live 12 Nov 2025 · December 2026 decision on transitional reserve tariffs, latest end date 30 Apr 2029. De-rating factors, service tariffs and all series are illustrative seeds pending live ingestion. Northern Ireland is inside SEM and is covered here, not in the GB dashboard.","官方数值，2026年7月刷新：交付年2028/29的T-4容量出清价€150/kW折减/年，中标折减容量5,942MW（须以现行拍卖公告核验） · 2025年数据中心占计量用电23%、7,663GWh · 爱尔兰共和国风电限发11.3% · 2024/25约束与弃电成本€567.0M，预测€700.0M · 非同步渗透率上限75%，政策方向95% · Greenlink 500MW于2025年运行，Celtic 700MW预计2028年 · SDP-02于12 Nov 2025生效 · 2026 年 12 月决定的备用费率最晚截止日为 30 Apr 2029。折减系数、服务费率及全部序列均为示例种子，待实时抓取替换。北爱尔兰属于SEM，由本看板覆盖，不在英国看板范围内。"],
      previous: ["Official values, refreshed July 2026: T-4 capacity clearing price €150/kW de-rated/yr for DY 2028/29 with 5,942 MW de-rated awarded (verify against the current auction notice) · data centres 23% of metered electricity and 7,663 GWh in 2025 · ROI wind dispatch-down 11.3% · constraint and curtailment cost €567.0M for 2024/25, forecast €700.0M · SNSP limit 75% with a 95% policy direction · Greenlink 500 MW operational 2025 and Celtic 700 MW expected 2028 · SDP-02 live 12 Nov 2025 · DS3 regulated-arrangements long-stop 30 Sep 2027. De-rating factors, service tariffs and all series are illustrative seeds pending live ingestion. Northern Ireland is inside SEM and is covered here, not in the GB dashboard.","官方数值，2026年7月刷新：交付年2028/29的T-4容量出清价€150/kW折减/年，中标折减容量5,942MW（须以现行拍卖公告核验） · 2025年数据中心占计量用电23%、7,663GWh · 爱尔兰共和国风电限发11.3% · 2024/25约束与弃电成本€567.0M，预测€700.0M · 非同步渗透率上限75%，政策方向95% · Greenlink 500MW于2025年运行，Celtic 700MW预计2028年 · SDP-02于12 Nov 2025生效 · DS3监管安排最终截止30 Sep 2027。折减系数、服务费率及全部序列均为示例种子，待实时抓取替换。北爱尔兰属于SEM，由本看板覆盖，不在英国看板范围内。"],
    },
    {
      at: ["data.blocks.0.blocks.0.rows.4.2"],
      current: ["The approved national procurement ceiling or a draft project contract", "全国获准采购上限或项目合同草案"],
      previous: ["A consultation, concept volume or ambition figure", "征询文件、概念容量或政策目标数字"],
    },
    {
      at: ["duration.blocks.0.blocks.0.rows.2.0.b"],
      current: ["Can the site qualify?", "项目是否具备资格？"],
      previous: ["Am I eligible for anything?", "是否具备政策资格？"],
    },
    {
      at: ["duration.blocks.0.blocks.0.rows.2.1"],
      current: ["Approved LDES procurement, minimum four-hour capability", "长时储能采购已获批，最低时长四小时"],
      previous: ["LDES procurement concept, 4h+ threshold", "长时储能采购概念，4小时以上门槛"],
    },
    {
      at: ["duration.blocks.0.blocks.0.rows.2.2"],
      current: ["Qualification also requires transmission import and export capability. A floor for a particular site depends on an award.", "资格还要求具备输电接点双向充放电能力，单站保底取决于实际授标。"],
      previous: ["Potentially — but the concept is at consultation stage and an award is required before any floor is capitalised", "可能符合 — 但该概念仍处征询阶段，任何保底资本化前须取得授标"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.marginalHour.3.l", "duration.blocks.0.blocks.1.cfg.steps.3.l", "duration.blocks.2.blocks.0.cfg.dataset.marginalHour.3.l"],
      current: ["LDES eligibility option (project award required)", "长时储能资格期权（须取得项目授标）"],
      previous: ["LDES eligibility option (consultation)", "长时储能资格期权（征询阶段）"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.0.n", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.0.n", "duration.blocks.3.blocks.1.items.0.n"],
      current: ["Minimum four-hour charge and discharge capability", "至少四小时的充放电能力"],
      previous: ["Duration ≥ 4h (804 MWh / 201 MW concept)", "时长≥4小时（804 MWh/201 MW概念）"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.0.s", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.0.s", "duration.blocks.3.blocks.1.items.0.d", "duration.blocks.3.blocks.1.items.0.s"],
      current: ["Approved requirement", "已批准的要求"],
      previous: ["Met in concept", "概念上满足"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.1.n", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.1.n", "duration.blocks.3.blocks.1.items.1.n"],
      current: ["Procurement approved for up to 500 MW in the Republic of Ireland", "爱尔兰共和国获准采购最多500 MW"],
      previous: ["Procurement stage: consultation / pre-procurement", "采购阶段：征询/预采购"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.1.s", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.1.s", "duration.blocks.3.blocks.1.items.1.d", "duration.blocks.3.blocks.1.items.1.s"],
      current: ["Project award pending", "须核实项目授标"],
      previous: ["Not yet a market", "尚未形成市场"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.2.n", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.2.n", "duration.blocks.3.blocks.1.items.2.n"],
      current: ["Ten-year service term with a revenue floor and upside sharing", "十年服务期，设保底及超额收益分成"],
      previous: ["Revenue floor plus upside sharing — not final", "收入下限加超额分成 — 未最终确定"],
    },
    {
      at: ["duration.blocks.0.blocks.1.cfg.dataset.ldesScore.2.s", "duration.blocks.2.blocks.0.cfg.dataset.ldesScore.2.s", "duration.blocks.3.blocks.1.items.2.d", "duration.blocks.3.blocks.1.items.2.s"],
      current: ["Detailed contract terms to be consulted on", "具体合同条款待征询"],
      previous: ["Design open", "设计未定"],
    },
    {
      at: ["duration.blocks.1.blocks.1.text"],
      current: ["The index sits at 65/100 — 4h–6h preferred,优先4–6小时. The factor doing most of the work is the capacity de-rating uplift (score 3, weight 15%), which is administrative rather than physical. The two holding it down are LDES contract confidence (the reference score is 1 and a site still needs an award) and interconnector mitigation (score 1: 1,200 MW of new coupling reduces the need for domestic duration). Read together: Irish duration value is real but administratively determined and partially offset by subsea cable, so underwrite it against the de-rating table rather than against a price forecast.", "该指数为65/100 — 4h–6h preferred,优先4–6小时。贡献最大的因子是容量折减增益（评分3，权重15%），其性质属行政而非物理。压低它的两个因子是长时储能合同确定性（参考评分为1，单站仍须取得授标）与互联缓解（评分1：新增1,200MW耦合降低了对本土时长的需求）。综合解读：爱尔兰的时长价值真实存在，但由行政决定，且部分被海底电缆抵消，因此应以折减系数表而非价格预测进行承销。"],
      previous: ["The index sits at 65/100 — 4h–6h preferred,优先4–6小时. The factor doing most of the work is the capacity de-rating uplift (score 3, weight 15%), which is administrative rather than physical. The two holding it down are LDES policy confidence (score 1: consultation stage, no award) and interconnector mitigation (score 1: 1,200 MW of new coupling reduces the need for domestic duration). Read together: Irish duration value is real but administratively determined and partially offset by subsea cable, so underwrite it against the de-rating table rather than against a price forecast.", "该指数为65/100 — 4h–6h preferred,优先4–6小时。贡献最大的因子是容量折减增益（评分3，权重15%），其性质属行政而非物理。压低它的两个因子是长时储能政策确定性（评分1：仍处征询阶段、尚无授标）与互联缓解（评分1：新增1,200MW耦合降低了对本土时长的需求）。综合解读：爱尔兰的时长价值真实存在，但由行政决定，且部分被海底电缆抵消，因此应以折减系数表而非价格预测进行承销。"],
    },
    {
      at: ["duration.blocks.3.title"],
      current: ["Long-duration storage procurement in the Republic of Ireland", "爱尔兰共和国长时储能采购"],
      previous: ["LDES procurement — a separate asset class, not a longer battery", "长时储能采购 — 独立资产类别，而非更长的电池"],
    },
    {
      at: ["duration.blocks.3.badges"],
      current: ["official"],
      previous: ["consult", "illus"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.0.l"],
      current: ["Approved procurement ceiling", "获批采购上限"],
      previous: ["Procurement concept", "采购概念"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.0.v", "home.blocks.1.cards.3.blocks.1.items.4.v"],
      current: "500<small> MW</small>",
      previous: "201 MW / 804<small> MWh</small>",
    },
    {
      at: ["duration.blocks.3.blocks.0.items.0.d"],
      current: ["Technology-neutral, at least four hours in both directions at the transmission network", "技术中性，输电接点双向充放电至少四小时"],
      previous: ["4-hour equivalent at concept stage", "概念阶段等效4小时"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.0.b", "home.blocks.1.cards.3.blocks.1.items.4.b"],
      current: ["official"],
      previous: ["consult"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.1.l"],
      current: ["Service term", "服务期限"],
      previous: ["Policy ambition pathway", "政策目标路径"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.1.v"],
      current: "10<small> yr</small>",
      previous: "500<small> MW</small>",
    },
    {
      at: ["duration.blocks.3.blocks.0.items.1.d"],
      current: ["CRU decision of 5 November 2026", "CRU于2026年11月5日批准"],
      previous: ["ambition, not a procurement volume", "为目标，非采购量"],
    },
    {
      at: ["duration.blocks.3.blocks.0.items.1.b"],
      current: ["official"],
      previous: ["policy"],
    },
    {
      at: ["duration.blocks.3.blocks.2.text"],
      current: ["CRU approved procurement of up to 500 MW. Contract detail will go through a further consultation. To value a site, verify its two-way connection, awarded floor, permitted trading hours and retained share after reconciliation.", "CRU已批准采购最多500 MW。具体合同条款还要进一步征询；估值应查验项目双向接入权、中标保底、获准交易时段以及结算后的留存份额。"],
      previous: ["The LDES concept is at consultation stage, which in this dashboard’s badge vocabulary means it is not settled policy and cannot support a base case. The specific error to avoid is capitalising a revenue floor before a final award: a minded-to position, a shortlist or a design consultation all carry process risk, funding-decision risk and post-construction review risk. Model the project without the floor; treat the floor as an option whose value is realised only on award.", "长时储能概念仍处征询阶段 — 按本看板的标识词汇，这意味着它不是既定政策，不能支撑基准情景。须避免的具体错误是在最终授标前将收入下限资本化：倾向性立场、入围名单或设计征询，均附带流程风险、资金决策风险与建后审查风险。应在不含保底的前提下建模项目；将保底视为仅在授标时才实现价值的期权。"],
    },
    {
      at: ["duration.blocks.3.blocks.2.sig"],
      current: ["Project floor requires an award", "单站保底须有授标依据"],
      previous: ["No floor before final award", "未获最终授标前不得计入保底"],
    },
    {
      at: ["home.blocks.1.cards.3.blocks.1.items.4.l"],
      current: ["Approved LDES procurement ceiling", "获批长时储能采购上限"],
      previous: ["LDES procurement concept", "长时储能采购概念"],
    },
    {
      at: ["home.blocks.1.cards.3.blocks.1.items.4.d"],
      current: ["Republic of Ireland, at least four hours. Check the project award.", "爱尔兰共和国，至少四小时，须另核实单站授标。"],
      previous: ["consultation stage — not a market yet", "征询阶段 — 尚未形成市场"],
    },
  ],
  pl: [
    {
      at: ["capacity.blocks.0.blocks.1.cfg.dataset.nextMilestone", "capacity.blocks.1.blocks.1.cfg.dataset.nextMilestone", "capacity.blocks.2.blocks.0.cfg.dataset.nextMilestone"],
      current: ["URE has confirmed the 2027 supplementary awards. Track awards in the separate 2028 additional auctions, which apply a 95% availability factor to batteries, and check each site’s connection milestones.", "URE已确认2027年补充拍卖结果。后续跟踪2028年各季度追加拍卖的中标情况及单站接网进展，该轮追加拍卖适用的电池可用性系数为95%。"],
      previous: ["Next milestone: final URE results of the 3 September 2026 supplementary auction (PLN 325.55k/MW/yr; first batteries cleared, at a 95% factor), the 2028 additional-auction parameters, and the current connection-condition window. No main auction is planned in 2026", "下一里程碑：2026年9月3日补充拍卖的URE最终结果（每MW每年32.555万兹罗提；储能首次中标，折减系数95%）、2028年附加拍卖参数，以及当前并网条件申请窗口。2026年不安排主拍卖"],
    },
  ],
  ro: [
    {
      at: ["grid.blocks.0.blocks.0.data.constraints.1.metrics.1.label", "grid.blocks.1.data.zones.1.metrics.1.label"],
      current: ["Installed at the August 2026 reference date", "2026年8月参考时点的安装容量"],
      previous: ["Installed today", "当前已装机"],
    },
    {
      at: ["grid.blocks.0.blocks.0.data.constraints.1.capture.text", "grid.blocks.1.data.zones.1.capture.text"],
      current: ["Transelectrica subsequently reported 2.312 GWh and 1,161.99 MW installed on 1 October 2026. The 2030 estimate concerns system integration. Assess remaining needs by duration, grid location and commercially qualified supply.", "Transelectrica随后报告，2026年10月1日储能已安装2.312 GWh、1,161.99 MW。2030年估算针对系统消纳需求，应按时长、接网位置及已具备商业资格的供给评估剩余缺口。"],
      previous: ["A ten- to twenty-fold gap between what the operator says the system needs and what exists. That is the demand-side case for Romanian storage, and it is the operator's own number rather than a developer's.", "运营商所述系统需求与现有装机之间存在十至二十倍的缺口。这构成罗马尼亚储能的需求侧论据，且该数字来自运营商本身而非开发商。"],
    },
    {
      at: ["grid.blocks.0.blocks.0.data.constraints.1.source", "grid.blocks.1.data.zones.1.source"],
      current: "Transelectrica Q3 2026 report — installed storage, 1 October (pp. 24–25)",
      previous: "Transelectrica storage integration assessment",
    },
    {
      at: ["grid.blocks.0.blocks.0.data.constraints.1.sourceUrl", "grid.blocks.1.data.zones.1.sourceUrl"],
      current: "https://www.transelectrica.ro/documents/10179/25023482/Raport_ASF_T3_2026_RO.pdf/f0c95559-4c63-4829-af55-888e5bfe67e3",
      previous: "https://www.anre.ro/",
    },
  ],
};

// Remove the new disclosures only after matching the complete block. Removals
// in the Polish card run from the highest index so its original order survives.
const addedBlocks = {
  ie: [
    {
      at: "duration.blocks.3.blocks", index: 3,
      block: { t: 'src', src: cruDecision, use: ["Approved ceiling, four-hour minimum and service term", "获批上限、最低时长及服务期限"] },
    },
    {
      at: "home.blocks.1.cards.3.blocks", index: 4,
      block: { t: 'src', src: cruDecision, use: ["Republic of Ireland LDES procurement decision", "爱尔兰共和国长时储能采购决议"] },
    },
  ],
  pl: [
    {
      at: "capacity.blocks.0.blocks", index: 6,
      block: { t: 'src', src: polishRegulation, use: ["2028 additional auctions, §8(9)", "2028年追加拍卖，法规第8条第9项"] },
    },
    {
      at: "capacity.blocks.0.blocks", index: 5,
      block: { t: 'src', src: ureResults, use: ["Final supplementary auction for 2027", "2027年补充拍卖最终结果"] },
    },
    {
      at: "capacity.blocks.0.blocks", index: 4,
      block: { t: 'cap', text: ["The 3 September 2026 supplementary auction for delivery in 2027 awarded 7,480.733 MW of obligations across technologies. Polish units cleared at PLN 325.55/kW-year. For the separate 2028 additional auctions the battery factor is 95%. The 13.39% factor applies to the 2030 main auction.", "2026年9月3日举行的2027年交付补充拍卖授予各类资源合计7,480.733 MW容量义务，境内资源清算价325.55兹罗提/kW年。2028年追加拍卖的电池系数为95%；13.39%对应2030年主拍卖。"] },
    },
  ],
};

function updateAt(value, keys, change) {
  if (!keys.length) return change(value);
  const [key, ...rest] = keys;
  assert.ok(value && Object.hasOwn(value, key), `Expected field ${key} on the section`);
  const copy = Array.isArray(value) ? value.slice() : { ...value };
  copy[key] = updateAt(value[key], rest, change);
  return copy;
}

export function beforeEuropeanOutlookRefresh(sections, market) {
  let restored = sections;
  for (const { at, current, previous } of changedFields[market] ?? []) {
    for (const path of at) {
      restored = updateAt(restored, path.split('.'), value => {
        assert.deepEqual(value, current, `${market}/${path} must carry the verified December 2026 wording`);
        return previous;
      });
    }
  }
  for (const { at, index, block } of addedBlocks[market] ?? []) {
    restored = updateAt(restored, at.split('.'), items => {
      assert.deepEqual(items[index], block, `${market}/${at}[${index}] must carry the verified disclosure`);
      return items.toSpliced(index, 1);
    });
  }
  return restored;
}
