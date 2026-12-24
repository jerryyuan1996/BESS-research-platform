export default {
  marketId: 'ercot',
  asOf: '2026-12-23',
  horizon: ['2027–2029', '2027—2029年'],
  confidence: 'fair',
  stage: ['Fast fleet growth shifts earnings from reserves to energy trading', '储能快速扩张，收入重心从备用服务转向电能交易'],
  headline: ["In ERCOT, a second daily dispatch will matter more than a higher evening spike","得州冬季两小时电站，能否早晚各赚一轮比晚峰涨多高更重要"],
  summary: [
    "Renewables have grown in the Panhandle and load in the Permian Basin faster than transmission. The West Zone had ERCOT’s highest average price in 2025. Power can be cheap on the export-constrained side of a line and costly on the other. More batteries competed for reserves. Total net storage market revenue rose about 8% in 2025, but annual revenue per MW fell nearly 37%.",
    "得州西北部狭长地带集中了风光电源，西部二叠纪盆地的用电也在增长。输电建设赶不上这两端变化，西区 2025 年平均电价反而是全网最高。线路一侧可能因电送不出去而低价，另一侧却要高价买电。与此同时，越来越多电池争夺备用服务。2025 年全行业净市场收入同比增加约 8%，摊到每兆瓦却下降近 37%。"
  ],
  demandOutlook: [
    "ERCOT puts February 2027 emergency alert risk highest in the hour ending at 8 am, at 1.46%, followed by 1.30% in the hour ending at 10 pm. I expect the strongest winter margins at nodes that can sell before solar ramps up, recharge as it rises and sell again after sunset. As more batteries enter, the cost of the second charge will separate those sites.",
    "ERCOT 预计 2027 年 2 月触发紧急警报的概率在早上 7 至 8 点最高，为 1.46%，晚间 9 至 10 点为 1.30%。我预计冬季利润最高的节点能在光伏出力前放电，午间低价补电，日落后再卖一轮。随着电池增多，第二次充电的成本会拉开站点差距。"
  ],
  "ownerCase": [
    "New demand can create another profitable discharge window at some nodes. I would compare one and two cycles after recharge costs, wear and forgone reserves. The upside belongs in the price only if it survives nearby commissioning and the toll passes it to the owner.",
    "新增负荷可能使部分节点多出一次有利可图的放电机会。我会扣除补电、损耗和放弃的备用费后，对比单次和两次循环。周边项目投运后这笔收益仍然存在、包租合同也把收益留给业主时，我才会计入估值。"
  ],
  investmentMeaning: ["Compare two dispatches with a single evening cycle at the same node. Deduct extra wear, charging costs and foregone reserve payments before pricing the lease.","在同一节点比较早晚两次放电和只做晚峰的净收入。扣掉额外衰减、购电成本和放弃的备用收入，再判断能支撑多少租金。"],
  whatWouldChange: ["I would revisit the investment case when two-peak margins persist after competing sites start and a signed toll passes that income to the owner.","若周边电池投产后，早晚两轮交易仍能持续增收，且租约能把这部分收益留给业主，我会重估该站点。"],
  watch: [
    { indicator: ['Metered large-load use at the system peak', '系统高峰时大负荷实测用电'], why: ['Approval and individual monthly peak figures measure different stages of demand.', '获准送电和各户月峰值反映的用电阶段不同。'] },
    { indicator: ["Net margin from a second dispatch after midday charging, by node","分节点跟踪午间补电后第二轮放电的净增收"], why: ["Subtract extra wear and the reserve income forgone under co-optimisation.","扣掉额外衰减和联合优化下放弃的备用收入。"] }
  ],
  facts: [
    {"id":"morning","kind":"forecast","period":["February 2027","2027 年 2 月"],"text":["ERCOT forecasts emergency alert probabilities of 1.46% at 07:00–08:00 and 1.30% at 21:00–22:00 Central Standard Time.","ERCOT 预计中部标准时间早上 7 至 8 点触发紧急警报的概率为 1.46%，晚间 9 至 10 点为 1.30%。"],"sourceIds":["moraFeb"]},
    { id: 'unit-revenue', kind: 'observed', text: ['From 2024 to 2025, fleet net revenue grew about 8%, but normalized revenue per unit of storage capacity fell almost 37%. Net energy revenue after charging grew 57% while ancillary revenue fell over 37%.', '2025年较2024年，全行业净收入约增8%，单位容量收入降近37%。扣除充电成本的电能净收入增57%，辅助服务收入降逾37%。'], period: ['Calendar 2025 versus 2024', '2025自然年对比2024年'], sourceIds: ['imm'] },
    { id: 'rtcb', kind: 'rule', text: ['Real-time co-optimization began on 5 December 2025. Energy and reserve awards use one five-minute dispatch solution and a battery’s state of charge.', '实时联合优化于2025年12月5日上线。电能与备用在同一五分钟调度中分配，受电池荷电状态约束。'], period: ['Effective 5 December 2025', '2025年12月5日起生效'], sourceIds: ['rtcb', 'reserve'] },
    { id: 'load', kind: 'observed', text: ['9,456 MW of large load had authorization to energize. The sum of these sites’ observed individual monthly peaks was 5,115 MW, a non-coincident measure.', '大负荷获准送电9,456 MW。各站点当月实测最大用电功率合计5,115 MW，峰值发生在不同时间。'], period: ['October 2026', '2026年10月'], sourceIds: ['operations'] },
    { id: 'queue', kind: 'pipeline', text: ['Active generation interconnection requests included 160,102 MW of batteries as of 31 October. Requests can lapse before synchronization or commercial operation.', '截至10月31日，活跃的发电侧并网申请中有160,102 MW电池。申请可能在并网试运行或商业投运前退出。'], period: ['31 October 2026 queue snapshot', '2026年10月31日并网队列快照'], sourceIds: ['operations'] }
  ],
  logics: [
    { id: 'L1',
      "takeaway": ["Risk can peak before solar ramps up.","光伏爬坡前可能最紧张。"], status: 'proxy', reading: ["ERCOT’s February outlook places the highest alert risk before solar ramps up. Check winter mornings as well as evenings against actual demand at each node.","ERCOT 二月展望显示，光伏出力前的早峰警报概率最高。冬季要同时看早晚高峰的节点实际负荷。"], metric: ['Hourly net load and consecutive stressed hours at the node', '节点逐小时净负荷和连续紧张时长'], sourceIds: ["moraFeb","operations"] },
    { id: 'L2',
      "takeaway": ["Storage growth pressures reserve prices.","储能增长压低备用价格。"], status: 'proxy', reading: ["More storage has pushed down reserve prices. In 2025 the fleet earned more overall while net market revenue per MW fell nearly 37%.", "新增电池压低了备用服务价格。2025 年全行业收入增长，但平均每兆瓦净市场收入下降近 37%。"], metric: ['Eligible offered MW divided by procured MW for each reserve product', '按备用产品计算合格报价MW与采购MW之比'], sourceIds: ['imm', 'reserve'] },
    { id: 'L3',
      "takeaway": ["A second cycle needs cheap recharging.","第二次循环需要低价补电。"], status: 'observed', reading: ["With a fleet averaging 1.83 hours at end-2025, the most valuable nodes let a battery recharge cheaply between morning and evening peaks while keeping reserve commitments.","2025 年末在运电池平均时长为 1.83 小时。最有价值的节点能在履行备用义务的同时，让电池在早晚两峰之间低价补电。"], metric: ['Deliverable MWh, recharge window, competing reserve commitments', '可交付MWh、回充窗口和已占用容量的备用承诺'], sourceIds: ["imm","rtcb","moraFeb"] },
    { id: 'L4',
      "takeaway": ["Deduct charging and the optimiser’s share.","扣除购电和优化商分成。"], status: 'proxy', reading: ["Use nodal trading income after charging and the optimiser’s share. Deduct cycling, augmentation, grid and operating costs before pricing the site.", "用节点交易收入扣除购电和优化商分成，再扣循环损耗、补容、电网和运维费用，倒推买入价。"], metric: ['Project retained cash per MW after all costs, versus entry price', '全成本后每MW业主留存现金与买入价'], sourceIds: ['imm'] },
    { id: 'L5',
      "takeaway": ["Applications precede actual energisation.","申请时间早于实际送电。"], status: 'proxy', reading: ["Battery applications and large-load approvals are early milestones. Compare commercial battery starts with the actual ramp-up in electricity use.", "电池并网申请和大负荷获批都是早期节点。真正影响收益的是电站商运和实际用电增长谁先发生。"], metric: ['Actually commissioned competing MW and MWh by zone and quarter', '分区分季度实际投运的竞争MW和MWh'], sourceIds: ['operations', 'mora'] },
    { id: 'L6',
      "takeaway": ["A creditworthy buyer must back the floor.","保底取决于付款方信用。"], status: 'proxy', reading: ["Five-minute joint dispatch changes the mix of trading and reserve revenue. A floor depends on an executed hedge or tolling contract and a creditworthy buyer.", "五分钟联合调度会改变电能和备用的收入占比。要锁定保底，还得有已签的套保或包租合同及有支付能力的买方。"], metric: ['Contract floor, term, owner share and excluded dispatch intervals', '合同保底、期限、业主分成和不计入结算的时段'], sourceIds: ['rtcb', 'reserve'] },
    { id: 'L7',
      "takeaway": ["Price-responsive loads can flatten peaks.","价格响应负荷可削峰。"], status: 'gap', reading: ["Price-responsive loads can reduce the same evening peak. Compare their response with local storage, peakers and transmission improvements.", "遇高价主动减产的负荷也能削晚峰。应与当地储能、调峰机组和输电升级的效果一起比较。"], metric: ['Cost of serving the same nodal event, including recharge and outages', '在同一节点覆盖同一事件的总成本，含回充和停运'], sourceIds: ['reserve'] }
  ],
  sources: {
    moraFeb: {"publisher":"ERCOT","title":"Monthly Outlook for Resource Adequacy, February 2027","url":"https://www.ercot.com/files/docs/2026/11/06/MORA_February_2027.pdf#page=2","publishedOn":"2026-12-04","checkedOn":"2026-12-23","locator":"Hourly EEA probabilities, Central Standard Time","access":"full-text","scope":["Winter morning and evening system risk","冬季早晚高峰系统警报概率"]},
    imm: { publisher: 'ERCOT Independent Market Monitor (Potomac Economics)', title: '2025 State of the Market Report for the ERCOT Electricity Markets', url: 'https://www.potomaceconomics.com/wp-content/uploads/2026/06/2025-State-of-the-Market-Report-for-ERCOT.pdf', publishedOn: null, checkedOn: '2026-12-01', locator: 'May 2026 cover, printed pp. 21–23 and Figure 17', access: 'full-text', scope: ['Calendar 2025 ERCOT storage fleet, including normalized market revenue', 'ERCOT储能全行业2025自然年及单位容量市场收入'] },
    rtcb: { publisher: 'ERCOT', title: 'ERCOT Goes Live with Real-Time Co-optimization Plus Batteries', url: 'https://www.ercot.com/news/release/12052025-ercot-goes-live', publishedOn: '2025-12-05', checkedOn: '2026-12-01', locator: '5 December go-live notice, independently documented in the biennial report', access: 'official-index', scope: ['Implemented real-time market design', '已实施的实时市场规则'] },
    reserve: { publisher: 'ERCOT', title: '2026 Biennial Report on ORDC and Initial Report on ASDC', url: 'https://www.ercot.com/files/docs/2026/11/11/ERCOT-2026-Biennial-Report-on-ORDC-and-ASDC-2026.11.04-.pdf#page=49', publishedOn: '2026-11-04', checkedOn: '2026-12-01', locator: 'Executive summary, sections 2 and 4, and RTC+B appendix. Date per ERCOT report index.', access: 'full-text', scope: ['1 October 2024–30 September 2026, spanning both reserve-pricing designs', '2024年10月1日至2026年9月30日，跨越两种备用定价机制'] },
    operations: { publisher: 'ERCOT', title: 'Monthly Operational Overview, October 2026', url: 'https://www.ercot.com/files/docs/2026/11/17/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=9', publishedOn: '2026-11-17', checkedOn: '2026-12-01', locator: 'Slides 6 and 9, Planning Summary and Loads Approved to Energize', access: 'full-text', scope: ['Generation requests and observed individual peaks of large loads approved to energize', '发电侧申请及获准送电大负荷各自的实测月峰值'] },
    mora: { publisher: 'ERCOT', title: 'Monthly Outlook for Resource Adequacy, January 2027', url: 'https://www.ercot.com/files/docs/2026/11/06/MORA_January_2027.pdf#page=5', publishedOn: '2026-11-06', checkedOn: '2026-12-01', locator: 'Operational Resources and Planned Resources, note 1', access: 'full-text', scope: ['Planning snapshot distinguishes approved synchronization or commercial operations from planned projects', '规划口径区分已准同期并网或商业运营的资源与计划项目'] }
  }
};
