export default {
  marketId: 'ercot',
  asOf: '2026-12-02',
  horizon: ['2027–2029', '2027—2029年'],
  confidence: 'fair',
  stage: ['Fast fleet growth shifts earnings from reserves to energy trading', '储能快速扩张，收入重心从备用服务转向电能交易'],
  headline: ["Texas storage earned more in total in 2025 while net market revenue per MW fell", "2025 年德州储能整体净市场收入增长，平均每兆瓦收入却下降"],
  summary: [
    "Renewables have grown in the Panhandle and load in the Permian Basin faster than transmission. The West Zone had ERCOT’s highest average price in 2025. Power can be cheap on the export-constrained side of a line and costly on the other. More batteries competed for reserves. Total net storage market revenue rose about 8% in 2025, but annual revenue per MW fell nearly 37%.",
    "得州西北部狭长地带集中了风光电源，西部二叠纪盆地的用电也在增长。输电建设赶不上这两端变化，西区 2025 年平均电价反而是全网最高。线路一侧可能因电送不出去而低价，另一侧却要高价买电。与此同时，越来越多电池争夺备用服务。2025 年全行业净市场收入同比增加约 8%，摊到每兆瓦却下降近 37%。"
  ],
  demandOutlook: [
    "After sunset, high prices can persist where load grows ahead of new lines and batteries. A battery buys and sells at its own node. Its opportunity depends on that node’s spread over time, access to cheap charging and the ability to export in the evening.",
    "日落后光伏出力回落，如果用电增长快于线路扩容和竞争电池投产，当地仍可能连续数小时出现高价。一座电池在同一节点买卖电，真正能赚的是这个节点不同时段的价差。选址既要核对晚峰能否送出，也要看晚峰前有没有便宜的电可充。"
  ],
  investmentMeaning: ['Back-test dispatch at the actual node under current rules and realistic charge, degradation and availability limits. Compare income retained after the trading agreement and lifecycle costs with the construction or acquisition price.', '按实际节点、现行市场规则、可充电时段、衰减和可用率回测，再用交易协议分成后保留的收入覆盖建设或收购及全生命周期成本。'],
  whatWouldChange: ['A sustained increase in metered evening demand and feasible nodal spreads despite competing commissions would improve the outlook. Faster storage commissioning or stronger price-responsive load would weaken it.', '若竞争项目投产后，实测晚间用电与可实现节点价差仍持续上升，可上修判断。若储能投产更快，或更多负荷遇高价即削减，则下修。'],
  watch: [
    { indicator: ['Metered large-load use at the system peak', '系统高峰时大负荷实测用电'], why: ['Approval and individual monthly peak figures measure different stages of demand.', '获准送电和各户月峰值反映的用电阶段不同。'] },
    { indicator: ['Post-reform energy and reserve capture by node', '联合优化后的分节点电能与备用实际收益'], why: ['Both uses compete for the same charge and discharge capability.', '两种用途会争用同一份电量和充放电能力。'] }
  ],
  facts: [
    { id: 'unit-revenue', kind: 'observed', text: ['From 2024 to 2025, fleet net revenue grew about 8%, but normalized revenue per unit of storage capacity fell almost 37%. Net energy revenue after charging grew 57% while ancillary revenue fell over 37%.', '2025年较2024年，全行业净收入约增8%，单位容量收入降近37%。扣除充电成本的电能净收入增57%，辅助服务收入降逾37%。'], period: ['Calendar 2025 versus 2024', '2025自然年对比2024年'], sourceIds: ['imm'] },
    { id: 'rtcb', kind: 'rule', text: ['Real-time co-optimization began on 5 December 2025. Energy and reserve awards use one five-minute dispatch solution and a battery’s state of charge.', '实时联合优化于2025年12月5日上线。电能与备用在同一五分钟调度中分配，受电池荷电状态约束。'], period: ['Effective 5 December 2025', '2025年12月5日起生效'], sourceIds: ['rtcb', 'reserve'] },
    { id: 'load', kind: 'observed', text: ['9,456 MW of large load had authorization to energize. The sum of these sites’ observed individual monthly peaks was 5,115 MW, a non-coincident measure.', '大负荷获准送电9,456 MW。各站点当月实测最大用电功率合计5,115 MW，峰值发生在不同时间。'], period: ['October 2026', '2026年10月'], sourceIds: ['operations'] },
    { id: 'queue', kind: 'pipeline', text: ['Active generation interconnection requests included 160,102 MW of batteries as of 31 October. Requests can lapse before synchronization or commercial operation.', '截至10月31日，活跃的发电侧并网申请中有160,102 MW电池。申请可能在并网试运行或商业投运前退出。'], period: ['31 October 2026 queue snapshot', '2026年10月31日并网队列快照'], sourceIds: ['operations'] }
  ],
  logics: [
    { id: 'L1', status: 'proxy', reading: ["Solar output falls before evening demand clears. New large loads add value only to the extent they draw power at the same peak near the site.", "光伏出力先于晚峰回落。新增大负荷只有在同一高峰、同一节点实际用电，才会扩大本站的交易空间。"], metric: ['Hourly net load and consecutive stressed hours at the node', '节点逐小时净负荷和连续紧张时长'], sourceIds: ['operations', 'reserve'] },
    { id: 'L2', status: 'proxy', reading: ["More storage has pushed down reserve prices. In 2025 the fleet earned more overall while net market revenue per MW fell nearly 37%.", "新增电池压低了备用服务价格。2025 年全行业收入增长，但平均每兆瓦净市场收入下降近 37%。"], metric: ['Eligible offered MW divided by procured MW for each reserve product', '按备用产品计算合格报价MW与采购MW之比'], sourceIds: ['imm', 'reserve'] },
    { id: 'L3', status: 'observed', reading: ["The fleet averaged 1.83 hours at end-2025. Test the site’s ability to recharge and cover the actual evening peak under joint energy and reserve dispatch.", "2025 年末全市场平均时长为 1.83 小时。电能与备用联合调度后，本站能否及时补电、覆盖整段晚峰尤其重要。"], metric: ['Deliverable MWh, recharge window, competing reserve commitments', '可交付MWh、回充窗口和已占用容量的备用承诺'], sourceIds: ['imm', 'reserve'] },
    { id: 'L4', status: 'proxy', reading: ["Use nodal trading income after charging and the optimiser’s share. Deduct cycling, augmentation, grid and operating costs before pricing the site.", "用节点交易收入扣除购电和优化商分成，再扣循环损耗、补容、电网和运维费用，倒推买入价。"], metric: ['Project retained cash per MW after all costs, versus entry price', '全成本后每MW业主留存现金与买入价'], sourceIds: ['imm'] },
    { id: 'L5', status: 'proxy', reading: ["Battery applications and large-load approvals are early milestones. Compare commercial battery starts with the actual ramp-up in electricity use.", "电池并网申请和大负荷获批都是早期节点。真正影响收益的是电站商运和实际用电增长谁先发生。"], metric: ['Actually commissioned competing MW and MWh by zone and quarter', '分区分季度实际投运的竞争MW和MWh'], sourceIds: ['operations', 'mora'] },
    { id: 'L6', status: 'proxy', reading: ["Five-minute joint dispatch changes the mix of trading and reserve revenue. A floor depends on an executed hedge or tolling contract and a creditworthy buyer.", "五分钟联合调度会改变电能和备用的收入占比。要锁定保底，还得有已签的套保或包租合同及有支付能力的买方。"], metric: ['Contract floor, term, owner share and excluded dispatch intervals', '合同保底、期限、业主分成和不计入结算的时段'], sourceIds: ['rtcb', 'reserve'] },
    { id: 'L7', status: 'gap', reading: ["Price-responsive loads can reduce the same evening peak. Compare their response with local storage, peakers and transmission improvements.", "遇高价主动减产的负荷也能削晚峰。应与当地储能、调峰机组和输电升级的效果一起比较。"], metric: ['Cost of serving the same nodal event, including recharge and outages', '在同一节点覆盖同一事件的总成本，含回充和停运'], sourceIds: ['reserve'] }
  ],
  sources: {
    imm: { publisher: 'ERCOT Independent Market Monitor (Potomac Economics)', title: '2025 State of the Market Report for the ERCOT Electricity Markets', url: 'https://www.potomaceconomics.com/wp-content/uploads/2026/06/2025-State-of-the-Market-Report-for-ERCOT.pdf', publishedOn: null, checkedOn: '2026-12-01', locator: 'May 2026 cover, printed pp. 21–23 and Figure 17', access: 'full-text', scope: ['Calendar 2025 ERCOT storage fleet, including normalized market revenue', 'ERCOT储能全行业2025自然年及单位容量市场收入'] },
    rtcb: { publisher: 'ERCOT', title: 'ERCOT Goes Live with Real-Time Co-optimization Plus Batteries', url: 'https://www.ercot.com/news/release/12052025-ercot-goes-live', publishedOn: '2025-12-05', checkedOn: '2026-12-01', locator: '5 December go-live notice, independently documented in the biennial report', access: 'official-index', scope: ['Implemented real-time market design', '已实施的实时市场规则'] },
    reserve: { publisher: 'ERCOT', title: '2026 Biennial Report on ORDC and Initial Report on ASDC', url: 'https://www.ercot.com/files/docs/2026/11/11/ERCOT-2026-Biennial-Report-on-ORDC-and-ASDC-2026.11.04-.pdf#page=49', publishedOn: '2026-11-04', checkedOn: '2026-12-01', locator: 'Executive summary, sections 2 and 4, and RTC+B appendix. Date per ERCOT report index.', access: 'full-text', scope: ['1 October 2024–30 September 2026, spanning both reserve-pricing designs', '2024年10月1日至2026年9月30日，跨越两种备用定价机制'] },
    operations: { publisher: 'ERCOT', title: 'Monthly Operational Overview, October 2026', url: 'https://www.ercot.com/files/docs/2026/11/17/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=9', publishedOn: '2026-11-17', checkedOn: '2026-12-01', locator: 'Slides 6 and 9, Planning Summary and Loads Approved to Energize', access: 'full-text', scope: ['Generation requests and observed individual peaks of large loads approved to energize', '发电侧申请及获准送电大负荷各自的实测月峰值'] },
    mora: { publisher: 'ERCOT', title: 'Monthly Outlook for Resource Adequacy, January 2027', url: 'https://www.ercot.com/files/docs/2026/11/06/MORA_January_2027.pdf#page=5', publishedOn: '2026-11-06', checkedOn: '2026-12-01', locator: 'Operational Resources and Planned Resources, note 1', access: 'full-text', scope: ['Planning snapshot distinguishes approved synchronization or commercial operations from planned projects', '规划口径区分已准同期并网或商业运营的资源与计划项目'] }
  }
};
