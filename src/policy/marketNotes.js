// Independent summaries of dated public releases. 't' is the publication
// date, distinct from the event date and the outlook's review horizon.
export const MARKET_NOTES = [
  {
    id: 'it-mgp-south-20261014', kind: 'change', markets: ['it'],
    t: '2026-11-16', eventDate: '2026-10-14', source: 'GME · Newsletter 208, p. 3',
    url: 'https://www.mercatoelettrico.org/Portals/0/Documents/Newsletter/20261116Newsletter.pdf#page=3',
    title: ['Italy’s first negative day-ahead prices appeared in three southern zones', '意大利日前市场首次出现负价，落在南部三个价区'],
    summary: [
      'On 14 October the South, Calabria and Sicily each reached −€0.01/MWh. GME also reported −€5/MWh in Sardinia on 27 October. These are zonal minima in the MGP day-ahead auction.',
      '10 月 14 日，南部、卡拉布里亚和西西里分区最低价均为 −0.01 欧元/MWh。10 月 27 日，撒丁岛最低价又到 −5 欧元/MWh。这里比较的是日前市场（MGP）的分区最低价。'
    ],
    watch: [
      'Separate zero from negative quarter-hours. Compare renewable output and export limits on those days with unconstrained days to see whether the surplus recurs.',
      '分别统计零价和负价的 15 分钟时段。对照可再生能源出力和跨区外送上限，看通道恢复后当地是否仍反复出现富余电量。'
    ],
  },
  {
    id: 'nem-solar-hybrids-2026q3', kind: 'change', markets: ['nem'],
    t: '2026-10-21', source: 'AEMO · NEM Connections Scorecard, Sep 2026, p. 1',
    url: 'https://www.aemo.com.au/-/media/files/electricity/nem/network_connections/connections-scorecard/2026/september-2026.pdf#page=1',
    supporting: [{source: 'AEMO · Sep 2025, p. 1', url: 'https://www.aemo.com.au/-/media/files/electricity/nem/network_connections/connections-scorecard/2025/september-2025.pdf#page=1'}],
    title: ['Four of five new NEM solar approvals included storage', '澳洲 NEM 五个获批光伏项目中，四个配置了储能'],
    summary: [
      'In July–September 2026, four solar hybrids and one standalone solar project received connection application approval. A year earlier the split was one each. The sample counts projects at approval, before full output.',
      '2026 年第三季度通过并网申请审批的光伏项目中，光储混合有 4 个，独立光伏有 1 个。上年同期两类各 1 个。样本较小，统计的是获批项目数，尚不能据此推算投运容量占比。'
    ],
    watch: [
      'Track how many projects reach registration and full output. Check whether battery charging coincides with low solar capture prices in each region.',
      '继续跟踪注册和满出力两个阶段的光储占比。分区核对电池充电时段与光伏发电加权电价偏低的时段是否重合。'
    ],
  },
  {
    id: 'ca-on-winter-2026q4', kind: 'outlook', markets: ['ca_on'],
    t: '2026-12-21', reviewBy: '2027-03-31', source: 'IESO · Reliability Outlook Q4 2026',
    url: 'https://www.ieso.ca/en/Sector-Participants/IESO-News/2026/12/Dec-21---IESO-Reliability-Outlook---System-Prepared-for-Winter',
    title: ['Ontario expects sufficient winter supply as nuclear work continues', '安大略预计冬季供应充足，核电翻修仍在进行'],
    summary: [
      'IESO expects sufficient supply for winter 2026/27. Nearly 1,900 MW procured under long-term contracts is expected online over the 18-month outlook. Its contribution depends on commissioning dates.',
      'IESO 预计 2026/27 年冬季电力供应充足。长期采购中近 1,900 MW 新容量预计在未来 18 个月内陆续投运，今冬实际可用多少取决于投运时间。'
    ],
    watch: [
      'Compare commissioning dates with Pickering refurbishment and weeks of low forecast reserves.',
      '把新增容量的实际投运时间与皮克灵核电站翻修进度、预计备用偏低的周次对照。'
    ],
  },
  {
    id: 'ercot-mora-202702', kind: 'outlook', markets: ['ercot'],
    t: '2026-12-04', reviewBy: '2027-02-28', source: 'ERCOT · MORA, Feb 2027, p. 2',
    url: 'https://www.ercot.com/files/docs/2026/11/06/MORA_February_2027.pdf#page=2',
    supporting: [{source:'ERCOT · MORA',url:'https://www.ercot.com/gridinfo/resource'}],
    title: ['ERCOT’s February stress window is highest before 8 am', '得州 2 月展望中，早上 7 至 8 点的应急预警概率最高'],
    summary: [
      'On the modelled peak day in February 2027, ERCOT estimates the probability of an Energy Emergency Alert at 1.46% for 07:00–08:00 CST and 1.30% for 21:00–22:00. Neither figure measures outage probability.',
      'ERCOT 模拟的 2027 年 2 月峰荷日中，美中标准时间 7 至 8 点触发能源紧急预警（EEA）的概率为 1.46%，21 至 22 点为 1.30%。这两个数字都不能解读成停电概率。'
    ],
    watch: [
      'Test how morning heating demand, low wind and available battery charge overlap before solar ramps up.',
      '对照日出前后的供暖负荷、低风时段和电池剩余电量，检查三者是否同时收紧。'
    ],
  },
  {
    id: 'au-summer-2026', kind: 'outlook', markets: ['nem', 'wa'],
    t: '2026-11-20', reviewBy: '2027-02-28', source: 'AEMO · Summer readiness 2026/27',
    url: 'https://www.aemo.com.au/newsroom/media-release/aemo-prepares-for-summer-as-energy-supplies-forecast-to-remain-sufficient',
    title: ['Australia faces heatwave peaks and low daytime grid demand in the same summer', '澳洲夏季同时面临热浪高峰和日间低负荷'],
    summary: [
      'AEMO expects adequate supply under forecast conditions for summer 2026/27. Heatwaves could lift peak demand in both NEM and WEM, while rooftop solar can sharply reduce grid demand on holidays.',
      'AEMO 预计在基准天气条件下，2026/27 年夏季供应充足。热浪可能推高 NEM 和西澳 WEM 的用电峰值，屋顶光伏又可能在节假日显著压低日间电网负荷。'
    ],
    watch: [
      'Track midday minimum demand, the evening ramp and outages separately in each market.',
      '分别跟踪两个市场的午间最低负荷、傍晚净负荷爬坡和机组停运情况。'
    ],
  },
  {
    id: 'pjm-winter-2026', kind: 'outlook', markets: ['pjm'],
    t: '2026-11-05', reviewBy: '2027-03-31', source: 'PJM · Winter Outlook 2026/27',
    url: 'https://insidelines.pjm.com/pjm-winter-outlook-power-supplies-available-to-serve-expected-cold-weather-conditions/',
    title: ['PJM expects a winter peak near 147.5 GW as reserves tighten', 'PJM 冬季峰荷预计接近 147.5 GW，备用空间收窄'],
    summary: [
      'PJM expects to serve normal winter conditions. Demand is growing faster than new supply, so extreme cold makes generator performance more important.',
      'PJM 预计正常冬季条件下供给可满足需求。用电需求增长快于新增供给，极寒日的机组实际可用性因而更关键。'
    ],
    watch: [
      'Compare cold-day outages, exports and actual demand response with the winter forecast.',
      '在严寒日核对机组停运、跨区外送和需求响应实际兑现量。'
    ],
  },
  {
    id: 'gb-winter-2026', kind: 'outlook', markets: ['gb'],
    t: '2026-10-23', reviewBy: '2027-03-31', source: 'NESO · Winter Outlook 2026/27',
    url: 'https://www.neso.energy/news/britains-electricity-supplies-expected-remain-secure-winter',
    title: ['Great Britain enters winter with a forecast 5.9 GW surplus', '英国冬季预计有 5.9 GW 运行裕度'],
    summary: [
      'NESO estimates a buffer of 9.5% over peak demand for winter 2026/27. A cold spell or constrained transmission can still tighten local conditions.',
      'NESO 预计 2026/27 年冬季运行裕度相当于峰值需求的 9.5%。寒潮或输电受限仍可能使局部供需趋紧。'
    ],
    watch: [
      'Check daily margins against wind output, unit outages and local network constraints.',
      '将逐日裕度与风电出力、机组停运和局部网络约束对照。'
    ],
  },
  {
    id: 'fi-winter-2026', kind: 'outlook', markets: ['fi'],
    t: '2026-09-24', reviewBy: '2027-03-31', source: 'Fingrid · Winter 2026/27',
    url: 'https://www.fingrid.fi/en/news/news/2026/electricity-is-expected-to-be-sufficient-this-winter-provided-that-domestic-production-and-transmission-lines-operate-reliably/',
    title: ['Finland’s cold, calm winter scenario depends on imports', '芬兰极寒低风情景下，跨境进口是关键变量'],
    summary: [
      'Fingrid estimates 15.2 GW of demand and 12 GW of domestic supply on a very cold, calm day. Imports from Sweden and Estonia could cover the remaining 3.2 GW if links operate normally.',
      'Fingrid 估计极寒低风日需求为 15.2 GW，国内供给约 12 GW。若联络线正常运行，其余 3.2 GW 可由瑞典和爱沙尼亚进口补足。'
    ],
    watch: [
      'Compare cross-border availability with low wind and outages at large domestic plants.',
      '检查跨境可用输电容量下降时，是否恰逢国内低风和大型机组停运。'
    ],
  },
];
