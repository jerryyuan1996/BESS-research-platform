import {SNAPSHOT_INTRO,US_ITC_TERM} from '../_shared/researchStatus.js';
import {HISTORY_DATA} from './historyData.js';
/* ---------------------------------------------------------------------------
   CAISO — market dataset.

   Same shape as the PJM/ERCOT/NEM datasets in this lineage.

   FIVE THINGS ABOUT THIS PARTICULAR DATASET.

   1. The reference project's RA price and contracted MW are held constant
      from four hours upward. D.26-07-008 gives batteries of at least eight
      hours a separate charging-sufficiency treatment in buyers' portfolios
      from 2027. Its multiplier applies to charging adequacy, not price.

   2. The contracted line is the MAJORITY of revenue, which is true of no other
      market on this platform. RA at $8.77/kW-month against merchant nearer
      $2.5-3 means a Californian battery is substantially a capacity contract
      with a trading option attached.

   3. Both merchant legs are priced at the year-1 vintage and the ancillary
      saturation is carried by `servicesCurve`, per src/comparison/vintage.js.

   4. The lab seed reproduces src/markets/caiso/comparison.js. capexKWh 187.04 +
      capexKW 587.84 is NREL's $334/kWh on the platform's stack shares, the same
      decomposition PJM uses. spread 18.75 at 1.0 cycles a day reproduces the
      $24,960 arbitrage seed exactly. capPrice 105.24 is the RA benchmark in $k.

   5. Where a figure is not published — a specific project's RA price, the
      energy-versus-ancillary split, the RA tenor distribution, the residual in
      the published full stack — this file does not invent one.
   --------------------------------------------------------------------------- */

const M = {
  asOf: HISTORY_DATA.asOf,
  dataDate: HISTORY_DATA.dataDate,
  modelVersion: HISTORY_DATA.modelVersion,
  title: ['CAISO Battery Investment Dashboard', 'CAISO储能投资看板'],
  sub: ['Institutional investor storyline: market evolution, forward signals, project underwriting and portfolio application. Bilateral Resource Adequacy; reference archetype 100 MW / 4h.',
        '面向机构投资人的投资叙事：市场演进、前瞻信号、项目承销与组合应用。双边容量充裕度合约；参考原型为100MW/4小时。'],
  nextMilestone: ["Watch completion of the 2027 Resource Adequacy compliance process, site-specific qualifying capacity and contracted delivery. CAISO reported 17,285 MW of batteries as of 31 October 2026. Local shortages and connection queues must be assessed separately from the system-wide fleet.","下一步看2027容量充裕度合规流程、项目实际合格容量与合同交付。CAISO截至2026年10月31日统计在运电池17,285 MW。局部缺口、并网申请与全系统投运规模应分别判断。"],
  footerNote: ['Public and official sources collected 4 August 2026. CAISO publishes the Resource Adequacy framework in full — Slice of Day, the NQC methodology and the NQC values themselves — and no contract price at all, because RA is negotiated bilaterally. Reported RA has ranged $4.29–14.67/kW-month in unconstrained areas. The published full stack of $14.83/kW-month does not reconcile to the RA benchmark plus observed merchant, and the roughly $3/kW-month residual is recorded rather than allocated.',
               '公开及官方来源于2026年8月4日采集。CAISO完整公布容量充裕度制度框架 — 分时段机制、净合格容量方法及净合格容量数值本身 — 但完全不公布合约价格，因为容量充裕度采取双边协商。非受限区域已报告的容量充裕度价格区间为每kW每月$4.29–14.67。已公布的每kW每月$14.83全口径收入无法与容量充裕度基准加已观测市场化收入相调和，约$3/kW每月的残差予以记录而非分摊。'],
  seedWarn: [SNAPSHOT_INTRO[0]+"Four specific warnings: Resource Adequacy is a bilateral contract with no clearing price, so the contracted band is the widest on this platform and a specific project's outcome depends on its counterparty; the reference contract holds its paid MW constant above four hours. From 2027 a buyer can recognize charging flexibility for storage of at least eight hours under CPUC D.26-07-008. Any price premium depends on the contract; the published full-stack figure does not reconcile and the residual is unallocated; and the §48E investment tax credit is seeded at zero here and is editable in the dedicated Investment Lab page.",SNAPSHOT_INTRO[1]+"四点具体警示：容量充裕度是无出清价格的双边合约，因此其合同化区间为本平台最宽，且特定项目的结果取决于其交易对手；本参考合同按四小时确定付费容量。自2027年起，CPUC第D.26-07-008号决定允许买方在充电充足性申报中计入至少八小时储能的灵活性。实际溢价取决于合同；已公布的全口径收入数据无法调和，残差未作分摊；§48E投资税收抵免在本页种子值为零，可在首页投资实验室中调整。"],

  official: {
    // ---- Resource Adequacy ----
    raPerKWMonth: 8.77, raPerMWYr: 105240, raYoYPct: 12, raPeriod: 'H1 2025',
    raRangeLo: 4.29, raRangeHi: 14.67, raTopEarner: 30,
    raAbove100Count: 82, raAbove100Period: '2023–2024',
    raTenorSeed: 10, raTenorLo: 5, raTenorHi: 15,
    ormatTenor: 15, ormatCounterparty: 'City of Riverside',
    nqcTestHours: 4, sodFromYear: 2025, sodSlices: HISTORY_DATA.official.sodSlices,

    // ---- merchant ----
    merchPerKWMonth2025: 2.6, merchPerMWYr2025: 31200,
    merchSep25: 2.54, merchOct25: 2.99, merchJan26: 1.81, merchJun26: 2.55,
    merchJun26YoYPct: -16.9, merchDec25: 'record low',
    fullStackPerKWMonth: 14.83, fullStackResidual: 3,
    energyShareEstimatedPct: 80, asShareEstimatedPct: 20,

    // ---- fleet and queue ----
    fleet2024GW: HISTORY_DATA.official.fleet2024GW, fleet2024GrowthPct: HISTORY_DATA.official.fleet2024GrowthPct, fleet2026GW: HISTORY_DATA.official.fleet2026GW,
    queueTotalGW: HISTORY_DATA.official.queueTotalGW, queueBatterySharePct: HISTORY_DATA.official.queueBatterySharePct,

    // ---- capex and tax ----
    nrelPerKWh: 334, usEpcLoPerKWh: 230, usEpcHiPerKWh: 320,
    itcPct: 30, itcThroughYear: 2033, itcTransferCents: 93,
    itcCeilingPct: 37, feocFromYear: 2026,
  },

  /* What a CAISO battery trades through. Note that the first entry is not a
     market at all — it is a contract signed months or years ahead, and it is
     most of the revenue. */
  gateCloses: [
    { id: 'RA',        n: ['Resource Adequacy contract', '容量充裕度合约'],
      when: ['Negotiated bilaterally, ahead of the compliance year', '在合规年度之前双边协商确定'],
      fit: ['Most of the revenue, and the only leg with a counterparty rather than a market', '收入的主体部分，也是唯一有交易对手而非面向市场的收入项'] },
    { id: 'Day-ahead', n: ['Day-ahead energy and ancillary', '日前电能量与辅助服务'],
      when: ['Bids close 10:00 PPT for the following operating day', '美太平洋时间10:00截标，交易次一运行日'],
      fit: ['Where the midday-to-evening spread is set', '午间至傍晚价差在此形成'] },
    { id: 'RTM',       n: ['Real-time market, 5-minute dispatch', '实时市场，5分钟调度'],
      when: ['Continuous', '连续进行'],
      fit: ['Settlement at the nodal price; the must-offer obligation applies to RA capacity', '按节点价格结算；容量充裕度容量须履行强制报价义务'] },
    { id: 'MOO',       n: ['Must-offer obligation', '强制报价义务'],
      when: ['Applies whenever RA capacity is contracted', '只要签有容量充裕度合约即适用'],
      fit: ['The constraint on the trading option: RA capacity must be offered, which is what the contract buys', '交易期权所受的约束：容量充裕度容量必须报价，这正是合约所购买的内容'] },
  ],

  /* CAISO's price regions. Unlike PJM's LDAs these do differentiate — both the
     nodal energy price and, through local capacity requirements, the RA price a
     project can command. */
  regions: [
    { id: 'SP15', n: ['SP15 — Southern California', 'SP15 — 南加州'],
      note: ['The largest load region and the deepest solar-driven midday trough. Local capacity requirements in the LA basin support RA prices above the unconstrained range.', '最大的负荷区域，也是光伏驱动的午间低谷最深之处。洛杉矶盆地的本地容量需求使容量充裕度价格高于非受限区间。'] },
    { id: 'NP15', n: ['NP15 — Northern California', 'NP15 — 北加州'],
      note: ['Hydro-influenced and less solar-saturated than the south; a different spread shape and a different RA position.', '受水电影响，光伏饱和程度低于南部；价差形态与容量充裕度状况均不同。'] },
    { id: 'ZP26', n: ['ZP26 — Central Valley', 'ZP26 — 中央谷地'],
      note: ['Between the two, and where much of the solar that creates the midday trough is sited.', '介于两者之间，形成午间低谷的大量光伏即位于此。'] },
  ],

  overall: { confidence: 64, codWindow: '2030–2032',
    rationale: ['Bilateral resource adequacy accounts for most revenue in this reference case. The H1 2025 contract benchmark was $8.77/kW-month against merchant earnings nearer $2.5–3. The case fixes paid capacity above four hours. From 2027, a buyer may also use the charging flexibility of storage that sustains maximum output for at least eight hours to meet its daily portfolio obligations. Verify any premium in the actual contract alongside the site’s deliverability, counterparty, term and connection schedule.',
                '参考项目主要依靠双边容量合同。2025年上半年合同价格基准为8.77美元/千瓦·月，市场化收入约为2.5—3美元/千瓦·月。该测算将四小时以上的付费容量设为固定值。自2027年起，能按最大功率连续供电至少八小时的储能可帮助买方满足组合逐时充电充足性要求。合同是否为此支付溢价，要与项目送出能力、付款方、期限和并网进度一同核查。'] },

  // ---- capacity channel in the reference contract ----
  /* Paid MW are flat from four hours upward in this case. The project-specific
     bilateral price for longer duration has no public schedule. Below four
     hours, the reference curve approximates the reduction in deliverable MW. */
  deratingCurve: { 2: 0.50, 4: 1.00, 6: 1.00, 8: 1.00 },
  /* What re-contracting is worth after the first RA term — economics.postFactor. */
  futureCapFactor: 0.75,

  // ---- revenue ----
  /* RA against merchant, $/kW-month, on the same axis. This is the chart that
     explains why CAISO is a capacity market wearing a merchant market's clothes. */
  stackLabels: ['Resource Adequacy', 'Merchant (energy + ancillary)'],
  stackSeries: [8.77, 2.6],

  /* The merchant benchmark month by month, $/kW-month. Narrow, and small. */
  merchLabels: ['Sep 25', 'Oct 25', 'Jan 26', 'Jun 26'],
  merchSeries: [2.54, 2.99, 1.81, 2.55],

  /* Published RA dispersion, $/kW-month. The band the model carries, and the
     outliers it deliberately excludes. */
  raLabels: ['Reported low', 'Benchmark', 'Reported high', 'Top earners'],
  raSeries: [4.29, 8.77, 14.67, 30],

  spreadBridge: [
    { l: ['Resource Adequacy contract, H1 2025 benchmark', '容量充裕度合约，2025年上半年基准'], v: 105240, t: 'start' },
    { l: ['Merchant energy arbitrage (80% of the benchmark, estimated split)', '市场化电能量套利（基准的80%，拆分为估算值）'], v: 24960, t: 'd' },
    { l: ['Ancillary services (20% of the benchmark, estimated split)', '辅助服务（基准的20%，拆分为估算值）'], v: 6240, t: 'd' },
    { l: ['Total revenue before the optimiser fee and opex', '扣除优化商费用与运维成本前的总收入'], v: 136440, t: 'total' },
  ],

  evidenceLadder: [
    { n: ['1 · The CPUC Slice of Day framework and the CAISO NQC value for this resource', '1 · CPUC分时段机制框架及该资源的CAISO净合格容量数值'],
      d: ['Published in full and machine-readable. The rules by which a project qualifies are the best-documented part of this market.', '完整公布且可机读。项目取得资格所依据的规则是本市场记录最完善的部分。'] },
    { n: ['2 · The executed RA agreement, its price and its tenor', '2 · 已签署的容量充裕度协议及其价格与期限'],
      d: ['The majority of the revenue, and the only tier no CAISO source publishes. RA is negotiated bilaterally; benchmarks and ranges exist, a clearing price does not.', '收入的主体部分，也是CAISO任何来源均不公布的唯一层级。容量充裕度采取双边协商；存在基准与区间，但不存在出清价格。'] },
    { n: ['3 · Awarded deliverable MW at the connection point', '3 · 接入点实际获准的可交付MW'],
      d: ['Full, partial or interim rights can support qualifying capacity within CAISO’s assessed limits. An energy-only connection has zero net qualifying MW.', '全额、部分或临时送出资格可按CAISO核定的上限获得认可容量。纯电量接入的净合格容量为零。'] },
    { n: ['4 · Queue position and study timeline', '4 · 排队位置与研究周期'],
      d: ['Interconnection has overtaken technology cost as the binding constraint on CAISO deployment, with roughly 500 GW in the queue and batteries about 46% of it.', '并网已取代技术成本成为CAISO建设的约束性瓶颈，排队量约500GW，其中储能约占46%。'] },
    { n: ['5 · FEOC material-assistance documentation for the tax credit', '5 · 用于税收抵免的FEOC实质协助合规文件'],
      d: ['Binary and federal. Identical to PJM and ERCOT — the one tier that does not distinguish the three US markets.', '非此即彼，且属联邦层面。与PJM及ERCOT完全一致 — 是唯一不区分三个美国市场的层级。'] },
  ],

  // ---- duration ----
  durationPath: { years: ['2030', '2031', '2032'], hours: [4, 4, 4] },
  durConfigs: [2, 4, 6, 8],
  /* Per-MWh capture relative to four hours is illustrative. The RA contract
     assumption and the buyer's charging-sufficiency test are separate inputs. */
  durSpreadFactor: { 2: 1.30, 4: 1.00, 6: 0.80, 8: 0.65 },
  usableFraction: 0.94,
  /* 4h → 6h, $k per nameplate MW per year. The reference contract keeps its
     paid MW fixed. Incremental capex is annualised over twenty years at 8%. */
  marginalHour: [
    { l: ['Incremental arbitrage — 1.5× the energy at 80% of the 4h capture rate', '增量套利 — 电量为1.5倍，捕获率为4小时的80%'], v: 5, t: 'd' },
    { l: ['Resource adequacy — reference contract adds no paid MW from four to six hours', '容量充裕度 — 参考合同在四小时至六小时之间不增加付费MW'], v: 0, t: 'd' },
    { l: ['Ancillary services — power-based, does not scale with duration', '辅助服务 — 功率型，不随时长增长'], v: 0, t: 'd' },
    { l: ['Annualised incremental capex ($425k/MW, 20 yr at 8%)', '年化增量资本开支（每MW $425k，20年，8%）'], v: -43, t: 'd' },
    { l: ['Degradation and incremental opex', '衰减与增量运维'], v: -2, t: 'd' },
    { l: ['Net marginal value, hours 5–6', '第5–6小时净边际价值'], v: -40, t: 'total' },
  ],
  durFactors: [
    { n: ['Reference RA curve fixes paid MW from four hours upward', '参考容量合同在四小时以上维持相同付费MW'], w: 20, s: 0 },
    { n: ['Deep solar-driven midday trough and negative prices', '光伏驱动的深度午间低谷与负电价'], w: 16, s: 3 },
    { n: ['Evening net-load ramp after sunset', '日落后的晚间净负荷爬坡'], w: 14, s: 3 },
    { n: ['US installed cost after tariffs and domestic-content premium', '计入关税与本土含量溢价后的美国安装成本'], w: 14, s: 1 },
    { n: ['Degradation threatens the four-hour NQC test itself', '衰减威胁四小时净合格容量测试本身'], w: 12, s: 2 },
    { n: ['Ancillary services do not pay for duration', '辅助服务不为时长付费'], w: 10, s: 0 },
    { n: ['Spread-capture decay at longer duration', '更长时长的价差捕获衰减'], w: 8, s: 1 },
    { n: ['Buyer demand and procurement for longer-duration storage', '买方对长时储能的需求和采购'], w: 6, s: 1 },
  ],
  durBands: [
    { lo: 0, hi: 34, n: ['Shallow-shift market', '浅移峰市场'], c: 'info',
      d: ['1–2h suffices; MWh beyond that is unpaid capital. Not California — the midday trough is too deep.', '1–2小时已足够；超出部分的MWh属无回报资本。加州并非如此 — 其午间低谷过深。'] },
    { lo: 35, hi: 54, n: ['Transition to 4h', '向4小时过渡'], c: 'warn',
      d: ['Evaluate four-hour sustained output and the recharge window required by the buyer.', '核实电池四小时持续出力与买方需要的回充窗口。'] },
    { lo: 55, hi: 69, n: ['Four-hour reference contract', '四小时参考合同'], c: 'serious',
      d: ['This reference case earns the same capacity fee above four hours. Compare the extra energy income with the cost of adding time.', '本参考项目超过四小时时容量费保持不变。延长时长要看新增交易收入能否覆盖成本。'] },
    { lo: 70, hi: 100, n: ['Longer duration priced by the buyer', '长时储能的买方定价'], c: 'good',
      d: ['For assets of eight hours or more, test the buyer’s charging-sufficiency benefit from 2027 and whether the signed contract pays for it.', '对八小时及以上的储能，要核实自2027年起的充电充足性价值，以及已签合同是否为此付费。'] },
  ],
  augItems: [
    ['Land reserved for additional enclosures', '预留新增电池舱用地'],
    ['DC collection and containerised expansion capacity', '直流汇集与集装箱式扩容能力'],
    ['Transformer and switchgear headroom', '变压器与开关设备裕度'],
    ['PCS and EMS compatibility with added MWh', 'PCS与EMS对新增MWh的兼容性'],
    ['Augmentation restores the four-hour NQC test as the asset degrades', '增容可在资产衰减后恢复四小时净合格容量测试结果'],
    ['Full-capacity deliverability survives the change', '变更后仍保留全容量可交付性'],
    ['RA counterparty consent to the augmentation', '容量充裕度交易对手对增容的同意'],
    ['FEOC material-assistance ratio survives the added equipment', '新增设备后仍满足FEOC实质协助比率'],
    ['CEQA and local permitting headroom', 'CEQA与地方许可裕度'],
    ['OEM warranty continuity across the augmentation', 'OEM质保在增容后延续'],
  ],
  /* The fifth row measures how augmentation protects the reference asset's
     sustained output as its energy capacity declines. */
  augDefaults: [2, 2, 2, 2, 3, 2, 1, 1, 1, 1],

  // ---- pipeline ----
  stages: [
    { id: 'op',   n: ['Operating and dispatching', '已投运并参与调度'], p: 100 },
    { id: 'comm', n: ['Commissioning / phased energisation', '调试中/分阶段送电'], p: 93 },
    { id: 'con',  n: ['Under construction, financial close reached', '在建，已融资交割'], p: 88 },
    { id: 'ra',   n: ['RA agreement executed with an LSE', '已与负荷服务实体签署容量充裕度协议'], p: 72 },
    { id: 'fcds', n: ['Full-capacity deliverability status awarded', '已取得全容量可交付性资格'], p: 55 },
    { id: 'gia',  n: ['Generator interconnection agreement signed', '已签署发电并网协议'], p: 44 },
    { id: 'que',  n: ['In the interconnection queue', '在并网排队中'], p: 8 },
    { id: 'ann',  n: ['Announced only', '仅公告'], p: 4 },
  ],
  /* Seed examples. CAISO publishes NQC values by resource but not a project-level
     development pipeline with dates and owners, so no named development project
     is carried — the same position PJM is in and the opposite of ERCOT, where
     tolled assets are publicly announced. */
  projects: [
    { n: 'CAISO seed example A', region: 'SP15', mw: 100, h: 4, cod: 2030, st: 'op' },
    { n: 'CAISO seed example B', region: 'SP15', mw: 200, h: 4, cod: 2030, st: 'comm' },
    { n: 'CAISO seed example C', region: 'ZP26', mw: 150, h: 4, cod: 2030, st: 'con' },
    { n: 'CAISO seed example D', region: 'SP15', mw: 250, h: 4, cod: 2031, st: 'ra' },
    { n: 'CAISO seed example E', region: 'NP15', mw: 100, h: 4, cod: 2031, st: 'ra' },
    { n: 'CAISO seed example F', region: 'ZP26', mw: 120, h: 4, cod: 2031, st: 'fcds' },
    { n: 'CAISO seed example G', region: 'SP15', mw: 300, h: 4, cod: 2032, st: 'fcds' },
    { n: 'CAISO seed example H', region: 'NP15', mw: 80,  h: 8, cod: 2032, st: 'gia' },
    { n: 'CAISO seed example I', region: 'ZP26', mw: 200, h: 4, cod: 2032, st: 'que' },
    { n: 'CAISO seed example J', region: 'SP15', mw: 150, h: 4, cod: 2032, st: 'ann' },
  ],


  reinforcements: [
    { n: ['Slice of Day Resource Adequacy framework', '分时段容量充裕度框架'], operator: 'CPUC', region: ['State-wide', '全州'], gw: null,
      cls: 'design', scope: ['RA obligations redefined across 24 hourly slices from 2025, with a storage excess-capacity test ensuring batteries can be charged over the critical net-peak hours.', '自2025年起，容量充裕度义务按24个小时时段重新定义，并设有储能富余容量测试，确保电池能在关键净峰时段完成充电。'],
      year: 2025, status: ['In force — the framework this market now contracts under', '已生效 — 本市场目前据以签约的框架'], c: 'good' },
    { n: ['Four-hour NQC test', '四小时净合格容量测试'], operator: 'CPUC / CAISO', region: ['State-wide', '全州'], gw: null,
      cls: 'design', scope: ['The sustained-output test establishes battery qualifying MW. Starting in 2027, eligible eight-hour and longer storage also has specific daily charging-sufficiency treatment.', '按持续出力确定电池的可认可MW。自2027年起，合格的八小时及以上储能还适用专门的逐时充电充足性规则。'],
      year: 2026, status: ['Qualifying MW and portfolio charging sufficiency are assessed separately', '可认可MW和组合充电充足性分开评估'], c: 'warn' },
    { n: ['Interconnection queue reform', '并网排队改革'], operator: 'CAISO', region: ['State-wide', '全州'], gw: 500,
      cls: 'process', scope: ['Roughly 500 GW of generation and storage in the queue, with batteries about 46% of it. Interconnection has overtaken technology cost as the binding constraint on deployment.', '排队中的发电与储能项目约500GW，其中储能约占46%。并网已取代技术成本成为建设的约束性瓶颈。'],
      year: null, status: ['Ongoing — no completion date, and the binding constraint on this market', '持续进行中 — 无完成日期，且构成本市场的约束性瓶颈'], c: 'critical' },
  ],

  planClasses: [
    { id: 'design', n: ['Market design, in force', '市场机制，已生效'], c: 'good',
      d: ['Public rules govern qualification and hourly sufficiency. A buyer and supplier negotiate payment for the attributes a project can deliver.', '公开规则规定容量认定和逐时充足性。买卖双方再就项目能够交付的属性协商价格。'] },
    { id: 'process', n: ['Process reform, ongoing', '流程改革，持续进行'], c: 'critical',
      d: ['A reform with no completion date. The queue is the clearest case: it is the binding constraint on this market and nothing published says when it stops being one.', '没有完成日期的改革。排队是最清晰的例证：它是本市场的约束性瓶颈，而没有任何公开信息说明这一状况何时终结。'] },
  ],

  notPublished: [
    { item: ['RA price for a specific project', '特定项目的容量充裕度价格'],
      status: ['No clearing price exists', '不存在出清价格'],
      why: ['Resource Adequacy is negotiated bilaterally between load-serving entities and generators. Benchmarks and ranges are published; an individual contract price is not, and there is no auction to clear one.',
            '容量充裕度由负荷服务实体与发电方双边协商确定。基准值与区间已公布；单笔合约价格未公布，且不存在可供出清的拍卖机制。'],
      instead: ['The $8.77/kW-month H1 2025 benchmark as the seed, with the reported $4.29–14.67/kW-month unconstrained-area range as the band. That band is the widest contracted band on this platform and it is wide for a structural reason, not for lack of evidence.',
                '以2025年上半年每kW每月$8.77的基准作为种子值，并以已报告的非受限区域每kW每月$4.29–14.67区间作为波动范围。该区间为本平台最宽的合同化区间，其宽度源于结构性原因而非证据不足。'] },
    { item: ['Reconciliation of the published full stack', '已公布全口径收入的调和'],
      status: ['Unresolved — roughly $3/kW-month unexplained', '未解决 — 约每kW每月$3无法解释'],
      why: ['A full CAISO stack of $14.83/kW-month is reported for 2025 with an RA contract in place. RA benchmarked at $8.77 and merchant ran $2.5–3. The residual is not explained by any source located.',
            '据报道，2025年在签有容量充裕度合约的情况下，CAISO全口径收入为每kW每月$14.83。容量充裕度基准为$8.77，市场化收入为$2.5–3。其残差无法由所找到的任何来源解释。'],
      instead: ['Nothing. The residual is recorded here rather than allocated to a leg, because assigning an unexplained figure to either would fabricate precision. The model carries RA plus observed merchant and no more.',
                '不作任何处理。该残差在此记录而非分摊至某一收入项，因为将无法解释的数值归入任一项都会制造虚假的精确度。模型仅计入容量充裕度加已观测市场化收入，不作额外计算。'] },
    { item: ['Energy versus ancillary split of the merchant benchmark', '市场化收入基准中电能量与辅助服务的拆分'],
      status: ['Not published', '未公布'],
      why: ['The CAISO merchant benchmark is a single combined figure for energy arbitrage and ancillary services. No decomposition was located.',
            'CAISO市场化收入基准是电能量套利与辅助服务合并的单一数值。未找到相应拆解数据。'],
      instead: ['An estimated 80/20 split, labelled estimated wherever it is used and applied identically to all three forward cases so that the vintage rule is not broken by it.',
                '采用估算的80/20拆分，在所有使用之处均标注为估算值，并对三种前瞻情形一致适用，以免因此破坏口径年度规则。'] },
    { item: ['RA contract tenor distribution', '容量充裕度合约期限分布'],
      status: ['Not published', '未公布'],
      why: ['Tenors are negotiated and mostly unpublished. The longest publicly named is Ormat\'s fifteen-year agreement with the City of Riverside.',
            '合约期限由协商确定且多数未公开。已具名公开的最长期限为Ormat与Riverside市签订的十五年协议。'],
      instead: ['Ten years as the seed with a 5–15 year band, the high end observed and the low end reflecting the shorter rolling contracts that make up much of the market.',
                '以十年作为种子值，波动区间为5–15年；上限为实测值，下限反映构成市场大部分的较短期滚动合约。'] },
    { item: ['NQC treatment below four hours', '四小时以下的净合格容量处理方式'],
      status: ['Not published as a schedule', '未以对照表形式公布'],
      why: ['The four-hour test measures sustained output. A shorter resource’s hourly showing also depends on its energy limit and the buyer’s portfolio.',
            '四小时测试衡量持续出力。更短时长资源在逐时申报中的贡献，还取决于自身电量及买方组合。'],
      instead: ['The reference case scales MW with duration below four hours and holds paid MW constant above it. Test longer-duration pricing under the contract at hand.',
                '参考测算在四小时以下按时长近似折算MW，超过四小时则保持同一付费容量。更长时长的定价需另查具体合同。'] },
    { item: ['US fixed opex, $/MW/yr', '美国固定运维成本，每MW每年'],
      status: ['No published series', '无公开序列'],
      why: ['No US operator or ISO publishes a fixed opex figure for grid-scale storage. One national-laboratory figure exists: NREL selects 4% of capital cost a year for a four-hour battery, from the high end of published values, because it includes the capacity additions that hold a system at its rating (Cost Projections for Utility-Scale Battery Storage: 2025 Update, page 11). The seed here is the maintenance-only end and is paired with a market line that degrades, so the two are not the same measure. PJM and ERCOT carry the same gap.',
            '美国没有运营商或独立系统运营机构公布电网级储能的固定运维成本。国家实验室的数字只有一个：NREL针对四小时电池取每年为投资成本的4%，该值取自公开数值的高端，因为它包含了使系统维持额定容量的容量增补（《公用事业级电池储能成本预测：2025年更新》第11页）。此处的种子值属于仅含日常维护的低端，并与逐年衰减的市场化收入配套使用，两者并非同一口径。PJM与ERCOT存在相同缺口。'],
      instead: ['$20,000/MW/yr, held equal across all three US markets and the NEM.',
                '采用每MW每年$20,000，在三个美国市场与NEM之间保持一致。'] },
  ],

  lab: {
    connectionPerMW: 0,
    vatPct: 0, vatRecoverable: 1,
    devCostPct: 0, rtbPremiumPct: 0, constructionMonths: 12,

    /* The reference case uses a 100 MW, four-hour configuration. The lab holds
       its capacity payment flat beyond four hours.

       capexKWh 187.04 + capexKW 587.84 is NREL's $334/kWh on the platform's
       stack shares — the identical decomposition PJM uses.

       spread 18.75 $/MWh at 1.0 cycles a day reproduces comparison.js's $24,960
       arbitrage seed exactly: 4h × 0.94 usable × 1.0 × 365 × 0.97 avail =
       1,331.2 MWh/MW/yr, × $18.75 = $24,960. */
    mw: 100, hours: 4, capexKWh: 187.04, capexKW: 587.84, opexKW: 20,
    rte: 88, avail: 97, degr: 2.0, cycles: 1.0, spread: 18.75, optFee: 5,

    /* The RA benchmark in $k per MW per year, on a ten-year contract. */
    capPrice: 105.24, capYrs: 10,

    /* Ancillary at the year-1 vintage, from comparison.js. */
    servicesKW: 6.24,

    grantPct: 0,
    life: 20, disc: 8, debtPct: 60, rate: 5.9, tenor: 15,
  },

  glossary: [
    ['CAISO — California Independent System Operator', 'CAISO — 加州独立系统运营机构'],
    ['Resource Adequacy (RA) — bilateral capacity contracting', '容量充裕度（RA） — 双边容量签约'],
    ['Load-serving entity (LSE) — the RA counterparty', '负荷服务实体（LSE） — 容量充裕度合约对手'],
    ['Net Qualifying Capacity (NQC) — qualifying MW adjusted for deliverability', '净合格容量（NQC） — 可认可容量经送出能力调整后的MW'],
    ['Slice of Day — hourly RA obligations across 24 slices', '分时段机制 — 按24个小时时段确定容量充裕度义务'],
    ['Storage excess-capacity test', '储能富余容量测试'],
    ['Full-capacity deliverability status versus energy-only', '全容量可交付性资格与仅电能量资格'],
    ['Local capacity area', '本地容量区'],
    ['Must-offer obligation', '强制报价义务'],
    ['SP15 / NP15 / ZP26 — the price regions', 'SP15/NP15/ZP26 — 价格区域'],
    ['Midday trough — solar-driven negative prices', '午间低谷 — 光伏驱动的负电价'],
    ['CEQA — California Environmental Quality Act review', 'CEQA — 加州环境质量法案审查'],
    ['CPUC — California Public Utilities Commission', 'CPUC — 加州公用事业委员会'],
    US_ITC_TERM,
    ['FEOC / Material Assistance Cost Ratio (MACR)', 'FEOC/实质协助成本比率（MACR）'],
  ],

  kpiExport: [
    ['RA capacity price benchmark, H1 2025', 8.77, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'Modo Energy — up more than 12% YoY'],
    ['RA capacity price, annualised', 105240, 'USD/MW/yr', 'calculated', 'CAISO_SEED_V1', 'dashboard — 8.77 × 12 × 1,000'],
    ['Reported RA range, unconstrained areas — low', 4.29, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'the model band floor'],
    ['Reported RA range, unconstrained areas — high', 14.67, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'the model band ceiling'],
    ['NQC test duration', 4, 'h', 'official', 'CAISO_SEED_V1', 'CPUC four-hour sustained-output test; the reference contract holds paid MW flat above it'],
    ['Merchant revenue, September 2025', 2.54, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'Modo Energy'],
    ['Merchant revenue, January 2026', 1.81, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'Modo Energy — the band floor'],
    ['Storage QC adjusted for foldback from', 2027, 'RA year', 'official', 'CAISO_SEED_V1', 'CPUC D.26-07-008, 2 Jul 2026 — haircut not published; not in the model'],
    ['Unit-specific UCAP for storage from', 2028, 'RA year', 'official', 'CAISO_SEED_V1', 'CPUC D.26-07-008 — forced-outage based; not in the model'],
    ['Merchant revenue, June 2026', 2.55, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'Modo Energy — −16.9% YoY'],
    ['Published full stack with RA, 2025', 14.83, 'USD/kW-month', 'third party', 'CAISO_SEED_V1', 'does not reconcile — ~$3 residual unallocated'],
    ['Battery fleet, early 2026', 15, 'GW', 'third party', 'CAISO_SEED_V1', 'from 11.6 GW in 2024 after 45% growth'],
    ['Interconnection queue', 500, 'GW', 'third party', 'CAISO_SEED_V1', 'batteries about 46% of it'],
    ['4h installed capital cost', 1336000, 'USD/MW', 'official', 'CAISO_SEED_V1', 'NREL 2025 update — same basis as PJM'],
    ['§48E ITC for standalone storage', 30, '%', 'official', 'CAISO_SEED_V1', 'seeded at 0 in the model, editable in the Lab'],
    ['RA price for a specific project', 'not published', '-', 'coverage gap', 'CAISO_SEED_V1', 'bilateral; no clearing price exists'],
    ['Energy versus ancillary split', 'estimated', '-', 'coverage gap', 'CAISO_SEED_V1', '80/20, no published decomposition'],
    ['Full-stack residual', 'unallocated', '-', 'coverage gap', 'CAISO_SEED_V1', '~$3/kW-month unexplained'],
  ],
};

export { M };
