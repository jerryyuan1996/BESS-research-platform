export default {
  marketId: 'pjm',
  asOf: '2026-12-23',
  horizon: ['2027–2029', '2027—2029年'],
  confidence: 'fair',
  stage: ['Capacity is scarce, with projects slow to reach construction', '容量偏紧，项目从并网签约到开工仍慢'],
  headline: ["PJM’s capacity gap has more than doubled. Four-hour batteries capture just a 0.4% gain per installed MW.","PJM 容量缺口扩大一倍多，四小时电池按装机折算的容量收入仅增 0.4%"],
  summary: [
    "Data centres in northern Virginia are adding load faster than the grid can import power. Including fixed resource commitments, PJM fell 6,831 MW short of its reliability target in 2028/29 and 16,313 MW short in 2029/30. The December auction cleared at $337.83 per accredited MW-day across PJM.",
    "北弗吉尼亚的数据中心用电增长快于当地输电扩建。计入固定资源承诺后，PJM 距可靠性目标的缺口从 2028/29 年度的 6,831 MW 扩至 2029/30 年度的 16,313 MW。12 月公布的新一轮拍卖结果显示，全区每认可 MW 日价为 337.83 美元。"
  ],
  demandOutlook: [
    "I expect scarcity to persist through 2029. Four-hour class credit fell from 59% to 57%, absorbing most of the rise from $325. That puts the daily value of one installed MW at $192.56 versus $191.75. As peak demand stretches into more hours, sites that can discharge longer or enter service earlier should attract stronger bids.",
    "我预计供给紧张会持续到 2029 年。四小时储能的类别认定率从 59% 降至 57%，几乎抵消了容量单价从 325 涨至 337.83 美元带来的收益。按类别系数折算，每装机 MW 的日容量收入只从 191.75 美元增至 192.56 美元。高负荷持续越久，能多放几小时电或提前投运的项目越抢手。"
  ],
  "ownerCase": [
    "A higher clearing price can be offset by a lower capacity rating. I would reprice each delivery year using accredited MW and penalties, then watch signed supply for large loads and new starts. If those close the projected shortfall, I would reduce the scarcity premium.",
    "出清价上涨可能被容量认定率下降抵消。我会按交付年度，用认可容量和履约扣罚重新估价，再跟踪大用户已签供电合同和新增投运规模。若两者填平预期缺口，我会降低稀缺溢价。"
  ],
  investmentMeaning: ["Pay for the MW a site can deliver and clear. Where the auction price is uniform, the site’s grid date, nodal margin and penalty exposure drive the difference between bids.","按站点能交付并实际中标的认可容量出价。全区出清单价相同，并网时间、节点交易净收入和履约罚款会拉开项目估值。"],
  whatWouldChange: ["I would lower the scarcity outlook if signed supply for large loads and new plant starts close the revised gap. The next class table will show how much four-hour storage retains.","若大用户自签电源和新增开工容量填平重估后的缺口，我会下调对供给紧张程度的判断。下一轮类别认定率将决定四小时电池能留住多少涨价收益。"],
  watch: [
    { indicator: ['Revised demand and bilateral capacity', '重估的负荷与双边签约容量'], why: ['Both feed the proposed backstop target.', '两者都影响拟议补充采购的实际规模。'] },
    { indicator: ["Site accreditation, first delivery date and net nodal margin","项目认可容量、首次送电日和节点净价差"], why: ["These determine who captures scarcity value at a common auction price.","同一出清价下，这三项决定谁能把供给缺口转成收入。"] }
  ],
  facts: [
    {"id":"bra-2029","kind":"award","period":["2029/30 delivery","2029/30 年度交付"],"text":["PJM cleared 131,466 MW at $337.83 per UCAP MW-day. Including fixed resource commitments the gap reached 16,313 MW. Four-hour credit was 57%.","PJM 成交 131,466 MW，每认可 MW 日价 337.83 美元。计入固定资源承诺后仍缺 16,313 MW，四小时储能类别认定率为 57%。"],"sourceIds":["bra29","elcc29"]},
    { id: 'auction', kind: 'observed', text: ['The auction cleared at US$325 per UCAP MW-day. Including fixed-resource commitments, supply was 6,831 MW below that auction’s reliability target.', '拍卖以325美元/获认可MW·日出清。计入固定资源承诺后，供给仍比当次可靠性目标少6,831 MW。'], period: ['July 2026 auction for 2028/29', '2026年7月拍卖，交付年度为2028/29'], sourceIds: ['auction'] },
    { id: 'construction', kind: 'pipeline', text: ['PJM identified 51 GW of generation with signed interconnection agreements that had yet to move fully into construction, across all technologies.', '各类电源中，已签并网协议、仍未全部进入施工的容量合计51 GW。'], period: ['October 2026 testimony', '2026年10月听证证词'], sourceIds: ['construction'] },
    { id: 'duration', kind: 'rule', text: ['The four- and eight-hour storage class ratings are 59% and 71% for 2028/29, then 57% and 69% for 2029/30.', '四小时和八小时储能类别在2028/29年度分别按59%和71%认定，2029/30年度分别为57%和69%。'], period: ['2028/29 and 2029/30 delivery years', '2028/29及2029/30交付年度'], sourceIds: ['elcc'] },
    { id: 'backstop', kind: 'pipeline', text: ['The October amendment and November refiling propose a March 2027 bid window, an updated target and deductions for eligible bilateral contracts. No award was reported in those filings.', '10月修订及11月重新提交的申请拟在2027年3月接受报价，重算目标并扣除合资格双边签约量；两份申请均未授标。'], period: ['October–November 2026 filings', '2026年10—11月申报'], sourceIds: ['amendment', 'filing'] }
  ],
  logics: [
    { id: 'L1',
      "takeaway": ["The projected capacity shortfall has grown.","预期容量缺口扩大。"], status: 'proxy', reading: ["PJM’s shortfall grew from 6,831 to 16,313 MW in one delivery year. Load growth favours sites that can serve the tightest hours before grid expansion.","相邻交付年度的可靠容量缺口从 6,831 扩至 16,313 MW。能赶在电网扩容前覆盖紧张时段的站点最先受益。"], metric: ['Revised UCAP gap, load actually connected, duration of stressed hours', '重算认可容量缺口、已投用负荷、连续紧张小时数'], sourceIds: ["auction","bra29","elcc"] },
    { id: 'L2',
      "takeaway": ["Cleared supply fell across delivery years.","新交付年出清供给下降。"], status: 'observed', reading: ["The base auction cleared 138,318 MW for 2028/29 and 131,466 MW for 2029/30. All technologies compete on accredited MW.","基础拍卖成交认可容量从 2028/29 年度的 138,318 MW 降至 2029/30 年度的 131,466 MW。各类资源按认可功率竞争。"], metric: ['Cleared and offered accredited MW by auction and area', '同轮同区申报与成交的认可MW'], sourceIds: ["auction","bra29"] },
    { id: 'L3',
      "takeaway": ["Four-hour credit fell in the latest auction.","新一轮四小时认定率下降。"], status: 'proxy', reading: ["Four-hour credit fell to 57% for 2029/30. An eight-hour unit earns 69% class credit, making the extra duration more valuable during long peaks.","2029/30 年度四小时电池的类别认定率降至 57%，八小时为 69%。高峰越长，额外放电时长越有价值。"], metric: ['Accredited MW and feasible dispatched MWh at the delivery point', '交付点的认可MW和可执行调度MWh'], sourceIds: ["elcc29","bra29"] },
    { id: 'L4',
      "takeaway": ["Apply the price to credited MW.","按认可功率乘出清价。"], status: 'gap', reading: ["Start with the site’s accredited MW and cleared price. Add retained nodal earnings, then deduct penalties, replacements and the purchase price.", "先用本站认可兆瓦乘成交价，再加留存的节点交易收入，扣履约罚款、设备更换和买入成本。"], metric: ['Retained annual cash after full lifecycle costs versus entry price', '全生命周期成本后可留现金与实际买入价'], sourceIds: ['auction'] },
    { id: 'L5',
      "takeaway": ["Grid agreements can precede construction.","接网协议可能早于开工。"], status: 'proxy', reading: ["An interconnection agreement can precede construction by a long time. Compare actual starts and commissioning dates with nearby rival projects.", "签完并网协议后可能很久才开工。判断入市先后，要与同区竞争项目比较实际开工和投产日期。"], metric: ['Signed agreement, construction start and commercial-operation MW by delivery year', '分交付年度跟踪签约、开工、投产MW'], sourceIds: ['construction'] },
    { id: 'L6',
      "takeaway": ["An award covers its delivery year.","中标收入对应特定交付年。"], status: 'proxy', reading: ["Capacity awards cover a specified delivery year. Treat the proposed multi-year procurement as an upside case until binding terms exist.", "已成交容量对应指定交付年度。拟议的多年期采购要等约束性条款落实后，才能用来支撑融资。"], metric: ['Committed term, eligible accredited MW, penalties and counterparty', '签约期限、合资格认可MW、罚则和付款方'], sourceIds: ['auction', 'amendment', 'filing'] },
    { id: 'L7',
      "takeaway": ["Demand response can reduce the peak.","需求响应可削减峰值。"], status: 'gap', reading: ["PJM uses demand response during tight periods. Compare it with peakers, pumped hydro and grid upgrades for the same local event.", "PJM 会在紧张时段调用需求响应。对同一地点、同一次高峰，还要比较燃机、抽蓄和电网扩容。"], metric: ['All-in annual cost per dependable MW at matched hours and location', '同地点、同时段每个可靠MW的全年总成本'], sourceIds: ['auction', 'winter'] }
  ],
  sources: {
    bra29: {"publisher":"PJM","title":"2029/2030 Base Residual Auction Results","url":"https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf","publishedOn":"2026-12-22","checkedOn":"2026-12-23","locator":"Tables 1–2 and the RTO-wide shortfall","access":"full-text","scope":["Total UCAP, FRR commitments and clearing price","全区成交容量、固定资源承诺及出清价格"]},
    elcc29: {"publisher":"PJM","title":"2029/2030 BRA ELCC Class Ratings","url":"https://www.pjm.com/-/media/DotCom/planning/res-adeq/elcc/29-30-bra-elcc-class-ratings.pdf","publishedOn":null,"checkedOn":"2026-12-23","locator":"Storage rows, p. 1","access":"full-text","scope":["Capacity class credit by storage duration","按放电时长划分的类别认定率"]},
    auction: { publisher: 'PJM', title: 'PJM Capacity Auction Procures 138,318 MW of Generation Resources', url: 'https://insidelines.pjm.com/pjm-capacity-auction-procures-138318-mw-of-generation-resources-as-work-continues-to-address-growing-electricity-demand/', publishedOn: '2026-07-14', checkedOn: '2026-12-01', locator: 'Resource Level Short of Standard and Auction Statistics', access: 'full-text', scope: ['RTO-wide auction and fixed-resource commitments for 2028/29', '2028/29年度全区拍卖及固定资源承诺'] },
    construction: { publisher: 'PJM', title: 'Testimony to the Pennsylvania House Energy Committee', url: 'https://www.pjm.com/-/media/DotCom/library/reports-notices/testimony/2026/20261006-bennett-testimony-pa-house-energy-committee.pdf', publishedOn: '2026-10-06', checkedOn: '2026-12-01', locator: 'PDF p. 7, interconnection queue and construction', access: 'full-text', scope: ['All technologies in PJM, including generation with signed agreements', 'PJM全技术类型，含已签并网协议的电源'] },
    elcc: { publisher: 'PJM', title: '2026 PJM Effective Load Carrying Capability and Reserve Requirement Study', url: 'https://www.pjm.com/-/media/DotCom/planning/res-adeq/elcc/2026-pjm-elcc-rrs.pdf', publishedOn: '2026-10-30', checkedOn: '2026-12-01', locator: 'PDF pp. 10 and 43, storage classes by delivery year', access: 'full-text', scope: ['Class-level accreditation in each delivery year', '按交付年度列示的类别容量认定'] },
    amendment: { publisher: 'PJM', title: 'PJM Files Amended Reliability Backstop Proposal', url: 'https://insidelines.pjm.com/pjm-files-amended-reliability-backstop-proposal/', publishedOn: '2026-10-29', checkedOn: '2026-12-01', locator: 'New Procurement Dates', access: 'full-text', scope: ['Amended timing and bilateral offsets proposed to FERC', '向FERC申报的修订时间表与双边扣减'] },
    filing: { publisher: 'PJM filing with FERC', title: 'ER27-454-000, Reliability Backstop Procurement', url: 'https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/9977/20261109%20er27-454-000.pdf', publishedOn: '2026-11-09', checkedOn: '2026-12-01', locator: 'Transmittal letter pp. 1–3 and 52–54, initial target', access: 'full-text', scope: ['Requested tariff and target update, with regulatory decision pending', '待监管裁定的规则申请与采购目标修订方法'] },
    winter: { publisher: 'PJM', title: 'PJM Winter Outlook: Power Supplies Available to Serve Expected Cold Weather Conditions', url: 'https://insidelines.pjm.com/pjm-winter-outlook-power-supplies-available-to-serve-expected-cold-weather-conditions/', publishedOn: '2026-11-05', checkedOn: '2026-12-01', locator: 'Strong Generator Performance Is Critical', access: 'full-text', scope: ['Winter 2026/27 outlook and prior demand-response activations', '2026/27冬季展望及既往需求响应调用'] }
  }
};
