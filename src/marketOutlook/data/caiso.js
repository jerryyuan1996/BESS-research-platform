export default {
  marketId: 'caiso',
  asOf: '2026-12-23',
  horizon: ['2027–2029', '2027—2029年'],
  confidence: 'fair',
  stage: ["Batteries dominate regulation and compete for the same evening hours","电池已占据大部分调频市场，晚峰交易也日趋拥挤"],
  headline: ["California’s next storage premium will come from local capacity on consecutive summer evenings","加州储能的下一轮溢价，来自受限地区连续几个夏日晚峰的供电能力"],
  summary: [
    "CAISO counted 17,285 MW of batteries by October 2026. Batteries provided almost 85% of regulation in 2025, while annual net market income per kW for the full-year sample fell from $53 to $45. Power buyers pay separately for resource adequacy at eligible locations.",
    "截至 2026 年 10 月底，CAISO 已有 17,285 MW 电池。2025 年，电池承担了近 85% 的调频服务，全年在运样本的每 kW 市场净收入却从 53 美元降至 45 美元。能在指定地区交付的资源，还可与买方签约收取容量费。"
  ],
  demandOutlook: [
    "I expect buyers to pay up where transmission limits evening imports. CAISO’s initial 2027 filings covered system and flexible requirements in aggregate. The advantage for a four-hour plant is its ability to recharge and deliver again the next day in a constrained area. Eight-hour competitors gain flexibility under the 2027 filing rules.",
    "面向 2027 年的首批申报中，全系统容量和灵活容量总体达标。我预计买方会把更高报价留给晚峰外来电送不进来的地区。八小时电池在 2027 年申报规则下有更大的排布空间，四小时电站要保住合同价格，就得在当地连日高温时每天都能补足电、顶住晚峰。"
  ],
  "ownerCase": [
    "A battery can cover a local shortfall only if it recharges for the next call. I would price the contracted monthly MW after penalties and check successive evening deliveries. If revised filings or new transmission cover the area, I would lower the location premium.",
    "站点必须能为下一次调用补足电量，才能持续弥补本地缺口。我会按月核算扣罚后的合同容量收入，并检查连续几个晚高峰的交付。若更新后的申报或新增输电能力已填补缺口，我会下调区位溢价。"
  ],
  investmentMeaning: ["Price contracted local MW month by month, deduct shortfalls and add only the evening trades left to the owner after serving the contract.","按月计算本地合同认可的 MW，扣除交付不足的罚款，再计入履约后归业主的晚峰交易收入。"],
  whatWouldChange: ["I would cut the location premium if revised summer filings and new transmission consistently cover the area. Repeated delivery penalties would lower my price for a four-hour site.","若补报资源和新输电线路能持续填平当地夏季需求，我会下调区位溢价。四小时站若连续出现履约扣款，我也会压低收购价。"],
  watch: [
    { indicator: ['Revised local capacity filings', '修订后的本地容量申报'], why: ['Existing resources can clear a local shortfall before a new plant is built.', '现有资源有可能在新项目建成前补足当地缺口。'] },
    { indicator: ['Available charge across consecutive evening hours', '连续晚峰的实际可用电量'], why: ['A full discharge rating is useful only while the asset has energy left.', '电池必须还有电，才能按额定功率继续放电。'] }
  ],
  facts: [
    { id: 'regulation', kind: 'observed', text: ['Batteries provided nearly 85% of up/down regulation in the CAISO balancing area in 2025. Battery capacity expanded faster than ancillary-service requirements.', '2025年电池承担CAISO平衡区近85%的上下调频。储能容量扩张快于辅助服务需求增长。'], period: ['Calendar 2025, CAISO balancing area', '2025自然年，CAISO平衡区'], sourceIds: ['monitor'] },
    { id: 'market-income', kind: 'observed', text: ['Capacity-weighted net market revenue for batteries operating the full year fell from US$53/kW-year in 2024 to US$45 in 2025. Separate bilateral RA payments lie outside those market settlements.', '全年均在运样本按容量加权的净市场收入从2024年的53美元/千瓦·年降至2025年的45美元。双边RA容量付款另行结算。'], period: ['2024 and 2025 full-year samples', '2024及2025年各自的完整运营年度样本'], sourceIds: ['monitor'] },
    { id: 'fleet', kind: 'observed', text: ['CAISO recorded 17,285 MW of installed battery capacity as of 31 October 2026.', '截至2026年10月31日，CAISO统计的电池装机为17,285 MW。'], period: ['31 October 2026, CAISO grid', '2026年10月31日，CAISO电网'], sourceIds: ['statistics'] },
    { id: 'long-duration', kind: 'rule', text: ['From the 2027 RA year, buyers may show storage that can discharge at maximum power for eight consecutive hours or longer across the 24 hourly slices, within its capability. A duration-based multiplier applies to the charging-sufficiency calculation.', '从2027容量年度起，能按最大功率连续放电至少八小时的储能可按实际能力在全天24个时段申报。买方计算充电充足性时须使用与时长对应的系数。'], period: ['Decision adopted 2 July and issued 10 July 2026, effective for 2027 RA', '2026年7月2日通过、7月10日印发，适用于2027容量年度'], sourceIds: ['duration'] },
    { id: 'local', kind: 'observed', text: ['The 2027 filings met aggregate system and flexible capacity requirements. For the PG&E transmission area, collective local deficiency ranged from 0 to 1,472.57 MW pending revised filings due 7 December.', '2027年申报的系统容量和灵活容量合计达标。PG&E输电区的集体本地容量缺口范围为0至1,472.57 MW，可在12月7日前补报。'], period: ['Filings as of 2 November 2026 for 2027', '截至2026年11月2日收到的2027年申报'], sourceIds: ['local'] }
  ],
  logics: [
    { id: 'L1',
      "takeaway": ["Local shortfalls can outlast system needs.","全网充裕时局部仍可能短缺。"], status: 'observed', reading: ["System and flexible requirements can be met while constrained local areas still need capacity. The contract’s delivery point matters.", "系统和灵活容量总体达标时，个别受限地区仍可能缺容量。能否受益，要看合同约定的交付地点。"], metric: ['System, flexibility and local filings by month and transmission area', '分月、分输电区核对系统、灵活和本地容量申报'], sourceIds: ['local'] },
    { id: 'L2',
      "takeaway": ["Batteries dominate regulation.","电池已主导调频。"], status: 'proxy', reading: ["Regulation is already dominated by batteries. A local capacity contract can protect more income than an extra share of a crowded service.","电池已经承担近 85% 的调频服务。对新买家，一份当地容量合同带来的收入保障更有价值。"], metric: ['Qualified offers versus product requirement, plus local RA contracted MW', '各产品的合格报价与需求，以及本地RA签约MW'], sourceIds: ["monitor","local"] },
    { id: 'L3',
      "takeaway": ["Recharge between consecutive hot evenings.","连续高温晚峰之间要能补电。"], status: 'observed', reading: ["A four-hour plant that refills reliably between hot evenings can defend its contract against longer batteries. Compare deliverable MW in the actual months the buyer needs.","连续高温时，四小时电站若能每天补足电，就有机会守住长时电池也在争夺的合同。关键看买方指定月份能交付多少 MW。"], metric: ['Consecutive-hour available MWh and qualifying capacity at the site', '本站连续小时可用MWh与认可MW'], sourceIds: ["monitor","local","duration"] },
    { id: 'L4',
      "takeaway": ["Add only trading income the owner keeps.","只加业主留存的交易收入。"], status: 'proxy', reading: ["Combine the site’s contracted capacity fee with its retained trading margin. Deduct performance charges, operating costs and augmentation.", "把本站已签容量费与业主留存的交易收益相加，再扣履约扣款、运维和补容成本。"], metric: ['Retained market and RA receipts after costs versus investment', '扣费后的市场及RA留存现金与实际投资额'], sourceIds: ['monitor'] },
    { id: 'L5',
      "takeaway": ["Match commissioning to the contract start.","投运日要匹配合同起始日。"], status: 'proxy', reading: ["Match commissioning to the capacity contract’s start date. Nearby generation and grid upgrades can change the local need before then.", "项目投产要赶上容量合同起供日。同区电源和输电项目若先到位，也会改变当地需求。"], metric: ['Commercial MW and local grid milestones before first contracted delivery', '首个合同交付期之前的商运MW和本地电网进度'], sourceIds: ['statistics', 'local'] },
    { id: 'L6',
      "takeaway": ["Load-serving entities buy local capacity.","负荷服务商采购本地容量。"], status: 'proxy', reading: ["Load-serving entities buy resource adequacy capacity. Accredited MW, offer obligations, term and deductions determine how much cash lenders can rely on.", "容量费由承担供电义务的买方支付。认定兆瓦、强制报价义务、合同期限和扣款共同决定可融资现金流。"], metric: ['Signed RA price, term, qualifying MW and performance deductions', '已签RA价格、期限、认可MW与履约扣减'], sourceIds: ['monitor', 'local'] },
    { id: 'L7',
      "takeaway": ["Existing plants and grid upgrades compete.","现有机组和扩网也能补缺。"], status: 'gap', reading: ["Existing units, demand response or grid upgrades may meet a local shortfall. Compare resources inside the same constrained area.", "当地既有机组、需求响应或电网增容也可能填补缺口。比较时必须限定在同一受限区域内。"], metric: ['Cost per locally effective MW over the required event and contract term', '同一事件和合同期内每个本地有效MW的成本'], sourceIds: ['local'] }
  ],
  sources: {
    monitor: { publisher: 'CAISO Department of Market Monitoring', title: '2025 Special Report on Battery Storage', url: 'https://www.caiso.com/documents/2025-special-report-on-battery-storage-oct-28-2026.pdf', publishedOn: '2026-10-28', checkedOn: '2026-12-01', locator: 'Sections 2.5, 2.9 and 2.10; figures 2.12, 2.24 and 2.26', access: 'full-text', scope: ['CAISO balancing area for the cited regulation, market revenue and RA metrics', '所引调频、市场收入、RA指标均取CAISO平衡区口径'] },
    statistics: { publisher: 'CAISO', title: 'Key Statistics, October 2026', url: 'https://www.caiso.com/documents/key-statistics-oct-2026.pdf', publishedOn: '2026-11-06', checkedOn: '2026-12-01', locator: 'PDF p. 2, Installed battery capacity, as of 31 October', access: 'full-text', scope: ['Installed batteries on the CAISO grid', 'CAISO电网电池装机'] },
    duration: { publisher: 'California Public Utilities Commission', title: 'Decision 26-07-008, Resource Adequacy Program Refinements', url: 'https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M610/K575/610575803.PDF', publishedOn: '2026-07-10', checkedOn: '2026-12-01', locator: 'Adopted 2 July 2026, ordering paragraphs 9–10, PDF p. 201 (printed p. 198)', access: 'full-text', scope: ['Charging sufficiency and Slice-of-Day showings for CPUC-jurisdictional buyers', 'CPUC辖区买方的充电充足性与分时段容量申报'] },
    local: { publisher: 'CAISO', title: 'Evaluation Report of Load Serving Entities and Central Procurement Entities Compliance with 2027 Resource Adequacy Requirements', url: 'https://www.caiso.com/documents/evaluation-report-of-load-serving-entities-and-central-procurement-entities-compliance-with-2027-resource-adequacy-requirements.pdf', publishedOn: '2026-11-06', checkedOn: '2026-12-01', locator: 'Report pp. 1–3, sections 2–3 and Appendix A', access: 'full-text', scope: ['Year-ahead showings received by 2 November and local cure process', '截至11月2日的年度申报和可补足本地缺口的程序'] }
  }
};
