/* ---------------------------------------------------------------------------
   ERCOT — interactive grid map.

   Representative regional orientation only: approximate locality centroids, no
   spare capacity, no queue position, no investable connection.

   Drawn on a Texas state outline rather than a cropped US one, for the same
   reason Western Australia gets its own polygon: ERCOT is a state grid that does
   not synchronously connect to either US interconnection, so borrowing the
   national outline would draw Oklahoma and Louisiana as if they were part of the
   market. The outline is Natural Earth's 50m admin-1 Texas feature; ERCOT covers
   about 90% of Texas load rather than the whole state, which the scope note says.

   What the three periods show, and how it differs from every other map here.
   Elsewhere the story is generation moving away from load and a corridor being
   built to close the gap. ERCOT's geography barely changed: wind was always in
   the west and load was always in the Dallas and Houston triangles. What changed
   is the DENSITY of what sits on that geography — 5.3 GW of battery in 2023 and
   14 GW entering 2026 — and what is about to change is the load, with a
   large-load queue of about 474 GW dominated by data centres.

   So this map has no relief corridor and does not pretend to. ERCOT does not
   schedule relief for congestion; it prices it at the node and lets the market
   hedge it through Congestion Revenue Rights. The plan layer therefore carries
   the large-load queue, which is the only thing on the horizon large enough to
   change the price.
   --------------------------------------------------------------------------- */
import { registerGridMap } from '../gridMapRegistry.js';
import boundary from './tx-boundary.json' with { type:'json' };

const URL = {
  queue: 'https://www.ercot.com/gridinfo/resource',
  rtcb: 'https://www.ercot.com/news/release/12052025-ercot-goes-live',
  ancillary: 'https://www.ercot.com/gridmktinfo/dashboards/ancillaryservices',
  markets: 'https://www.ercot.com/mktinfo',
  monitor: 'https://www.potomaceconomics.com/wp-content/uploads/2026/06/2025-State-of-the-Market-Report-for-ERCOT.pdf',
  mora: 'https://www.ercot.com/files/docs/2026/11/06/MORA_February_2027.pdf#page=2',
  atlas: 'https://github.com/nvkelso/natural-earth-vector',
};

const LABEL_KINDS = new Set(['load','generation','node']);
const point = (id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, extra = {}) => ({
  id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, size: 1,
  label:LABEL_KINDS.has(kind), ...extra,
});

const points = [
  /* ---- demand centres --------------------------------------------------- */
  point('dfw', ['Dallas–Fort Worth — North zone', '达拉斯-沃斯堡 — 北部区'], [-97.00, 32.90], 'load', ['Urban and data-centre load', '城市与数据中心负荷'], ['past','current','future'],
    ['The North load zone, and where the large-load queue is growing fastest. ERCOT\'s large-load queue reached about 474 GW by August 2026, about 90% of it data centres.',
     '北部负荷区，也是大负荷排队增长最快的区域。截至2026年8月，ERCOT大负荷排队量约达474GW，其中约90%为数据中心。'],
    ['This is where the bull case has to land. Spread recovery in ERCOT depends on load arriving faster than generation, and the rules governing how fast very large loads may connect had not been written at the seed date.',
     '看多逻辑必须在此兑现。ERCOT的价差回升取决于负荷增速快于电源增速，而截至种子日期，规范超大型负荷接入速度的规则尚未出台。'],
    'ERCOT large-load interconnection queue', URL.queue,
    { labelAnchor:'end',
      companies:[['Oncor service territory','Oncor 供电区']],
      demandScale:['One of ERCOT\'s two largest load zones; the fastest-growing block of the large-load queue','ERCOT两大负荷区之一；大负荷排队中增长最快的部分'] }),

  point('houston', ['Houston — coastal industrial load', '休斯顿 — 沿海工业负荷'], [-95.37, 29.76], 'load', ['Industrial load pocket', '工业负荷孤岛'], ['past','current','future'],
    ['A dense import-constrained load pocket with heavy petrochemical demand. The largest concentration of ERCOT battery capacity sits around it.',
     '密集的受入受限负荷孤岛，石化需求集中。ERCOT储能装机最集中的区域即环绕于此。'],
    ['An import constraint lifts the price LEVEL without necessarily widening the daily SPREAD, and a battery earns the spread. Houston is a good location for load and retirement reasons, not automatically because it is constrained.',
     '受入约束抬高的是价格水平，未必拉大日内价差，而储能赚取的是价差。休斯顿之所以是良好选址，原因在于负荷与机组退役，而非仅因其受到约束。'],
    'ERCOT nodal market information', URL.markets,
    { companies:[['CenterPoint Energy service territory','CenterPoint Energy 供电区']],
      demandScale:['ERCOT\'s other large load zone; petrochemical and refining demand','ERCOT另一大负荷区；石化与炼油需求'] }),

  /* ---- generation ------------------------------------------------------- */
  point('permian', ['Permian Basin — West zone', '二叠盆地 — 西部区'], [-102.20, 31.90], 'generation', ['Wind, solar and oilfield load', '风电、光伏与油田负荷'], ['past','current','future'],
    ['Wind and solar compete for export capacity in West Texas while oilfield demand grows in the Permian Basin. In 2025 the West Zone had the highest average price in ERCOT.',
     '西部风光电源争夺外送通道，二叠纪盆地油田用电也在增长。2025 年西区平均电价在 ERCOT 各区中最高。'],
    ['A line constraint can leave cheap power on one side and an expensive load pocket on the other. Test whether the same node can recharge between the morning and evening peaks.',
     '线路受限时，送出侧电价可能很低，负荷侧却要高价买电。判断两小时电站的价值，要看同一节点能否在早晚高峰之间低价补电。'],
    'Potomac Economics — 2025 ERCOT State of the Market', URL.monitor,
    { operatingCapacity:['ERCOT fleet average duration at year-end 2025 was 1.83 hours', '2025 年末 ERCOT 在运储能平均时长为 1.83 小时'] }),

  point('southtx', ['South Texas — Rio Grande Valley and the coast', '南德州 — 格兰德河谷与沿海'], [-98.20, 27.20], 'generation', ['Solar-heavy generation', '光伏为主的电源'], ['current','future'],
    ['Solar-heavy and export-constrained toward the Houston and North load centres. Several of the named tolled batteries — Ferdinand, Padua 2, Lower Rio — sit in this zone.',
     '光伏占比高，向休斯顿与北部负荷中心送出受限。多个具名租赁储能项目 — Ferdinand、Padua 2、Lower Rio — 均位于该区域。'],
    ['A deep midday trough is what pays a two-hour battery here. It is also what a four-hour asset needs to extend into, and the named four-hour tolled builds are in this zone rather than the west.',
     '深度的午间低谷正是此处两小时储能的收入来源。它同时也是四小时资产需要延伸覆盖的时段，而具名的四小时租赁项目正位于该区域而非西部。'],
    'ERCOT nodal market information', URL.markets,
    { operatingCapacity:['Named four-hour tolled builds: Ferdinand 200 MW / 800 MWh and Padua 2 150 MW / 600 MWh, both 2026','具名四小时租赁项目：Ferdinand 200MW/800MWh与Padua 2 150MW/600MWh，均于2026年投运'] }),

  /* ---- the market design, as a place ------------------------------------ */
  point('rtcb', ['RTC+B — real-time co-optimization, market-wide', 'RTC+B — 实时联合优化，覆盖全市场'], [-99.90, 31.30], 'node', ['Market design', '市场机制'], ['current','future'],
    ['Live since 5 December 2025. Energy and ancillary services now clear together every five minutes, and the duration requirements fell — ECRS from two hours to one, RRS and Regulation from one hour to thirty minutes, Non-Spin unchanged at four.',
     '自2025年12月5日起上线。电能量与辅助服务现每五分钟同时出清，且时长要求下调 — ECRS由两小时降至一小时，RRS与调频由一小时降至三十分钟，非旋转备用维持四小时不变。'],
    ['Drawn as a point because it has no geography and applies everywhere. Better dispatch flexibility for an individual asset, and a larger qualifying pool competing for an ancillary quantity that did not grow.',
     '之所以绘制为一个点，是因为它没有地理位置且在全市场适用。对单个资产而言调度灵活性提升，但争夺同一未增长辅助服务采购量的合格资源池也随之扩大。'],
    'ERCOT RTC+B go-live', URL.rtcb),

  point('largeload', ['Large-load queue — 474 GW', '大负荷排队 — 474GW'], [-98.50, 33.60], 'node', ['Demand-side queue', '需求侧排队'], ['future'],
    ['About 474 GW of large load had applied by August 2026, about 90% of it data centres, double the 238.6 GW of March 2026.',
     '截至2026年8月，已申请大负荷约474GW，其中约90%为数据中心，为2026年3月238.6GW的两倍。'],
    ['Larger than ERCOT\'s entire generation fleet, and the only credible path back to 2023-style spreads. A queue is not a commitment, and the rules governing how fast it connects were still being written at the seed date.',
     '其规模大于ERCOT全部发电机组总量，也是回到2023年式价差水平的唯一可信路径。但排队并非承诺，且截至种子日期，规范其接入速度的规则仍在制定之中。'],
    'ERCOT large-load interconnection queue', URL.queue,
    { layer:'plan', planClass:'load', planClassLabel:['Demand-side rulemaking','需求侧规则制定'], planYear:null,
      planStatus:['Applied, not committed; connection rules under development','已申请，未承诺；接入规则制定中'],
      plannedCapacity:['≈474 GW applied, about 90% data centres','已申请约474GW，其中约90%为数据中心'] }),
];

const routes = [
  { id: 'west-to-load', kind:'route', name:['West to load — the constraint that pays','由西部至负荷 — 带来收益的约束'],
    coords:[[-102.20, 31.90], [-99.90, 31.30], [-97.00, 32.90]],
    periods:['past','current','future'], source:'ERCOT nodal market information', sourceUrl:URL.markets,
    endpoints:['Permian Basin – Dallas–Fort Worth','二叠盆地 — 达拉斯-沃斯堡'],
    note:['West Texas wind and solar exports share the network with growing Permian demand.',
          '西部风光外送与二叠纪盆地新增用电共用输电网络。'],
    investor:['Price the battery on its settlement node. Value a congestion revenue right separately for its covered path, volume and hours.',
              '按电站结算节点估算交易收益。拥塞收入权另按覆盖路径、数量和时段定价。'],
    operatingCapacity:['ERCOT fleet average duration at year-end 2025 was 1.83 hours','2025 年末 ERCOT 在运储能平均时长为 1.83 小时'] },

  { id: 'south-to-houston', kind:'route', name:['South Texas to Houston — the solar trough','南德州至休斯顿 — 光伏低谷'],
    coords:[[-98.20, 27.20], [-96.80, 28.60], [-95.37, 29.76]],
    periods:['current','future'], source:'ERCOT nodal market information', sourceUrl:URL.markets,
    endpoints:['Rio Grande Valley – Houston','格兰德河谷 — 休斯顿'],
    note:['Solar-heavy generation in the south serving the coastal industrial load, producing the midday trough a two-hour battery charges into.',
          '南部以光伏为主的电源为沿海工业负荷供电，形成两小时储能赖以充电的午间低谷。'],
    investor:['The named four-hour tolled builds sit on this path rather than in the west — Ferdinand and Padua 2, both commissioning in 2026. Duration and route to market are chosen together in ERCOT.',
              '具名的四小时租赁项目位于该路径而非西部 — Ferdinand与Padua 2，均于2026年投运。在ERCOT，时长与售电路径是一并选择的。'],
    operatingCapacity:['Ferdinand 200 MW / 800 MWh and Padua 2 150 MW / 600 MWh, both 2026','Ferdinand 200MW/800MWh与Padua 2 150MW/600MWh，均于2026年投运'] },

  { id: 'no-external-tie', kind:'route', name:['No synchronous tie — ERCOT is an island','无同步联络线 — ERCOT是一座孤岛'],
    coords:[[-100.00, 36.40], [-97.00, 33.80], [-94.20, 31.00]],
    periods:['past','current','future'], source:'ERCOT market information', sourceUrl:URL.markets,
    endpoints:['Northern and eastern boundary of the ERCOT interconnection','ERCOT互联电网的北部与东部边界'],
    note:['ERCOT does not synchronously connect to either the Eastern or the Western Interconnection. Transfers across this boundary run over a small number of DC ties and are immaterial to price formation.',
          'ERCOT与东部及西部互联电网均无同步连接。跨越该边界的输送仅通过少数直流联络线进行，对价格形成无实质影响。'],
    investor:['This is why ERCOT can run an energy-only market with its own scarcity pricing and its own regulator. It is also why there is no neighbouring market to import cheap energy from when scarcity does arrive — the price has nowhere to go but up, and nothing to cap it but the offer cap.',
              '这正是ERCOT能够运行拥有自身稀缺定价机制与独立监管机构的纯电能量市场的原因。这同时也意味着：稀缺真正来临时，没有相邻市场可供输入廉价电力 — 价格除上行外别无去处，除报价上限外亦无任何约束。'],
    operatingCapacity:['A small number of DC ties; no synchronous interconnection','少数直流联络线；无同步互联'] },
];

const sourceCatalog = [
  { id:'ercot-map-queue', owner:'ERCOT', title:'Generation interconnection status and large-load queue', url:URL.queue, format:'XLSX', cadence:'Monthly', licence:'Publisher reuse terms', automation:'B', checkedAt:'2026-08-04' },
  { id:'ercot-map-rtcb', owner:'ERCOT', title:'RTC+B go-live announcement', url:URL.rtcb, format:'HTML', cadence:'One-off market change', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-08-04' },
  { id:'ercot-map-ancillary', owner:'ERCOT', title:'Ancillary services dashboard', url:URL.ancillary, format:'HTML + CSV', cadence:'Continuous', licence:'Publisher reuse terms', automation:'B', checkedAt:'2026-08-04' },
  { id:'ercot-map-markets', owner:'ERCOT', title:'Nodal market information', url:URL.markets, format:'HTML + CSV', cadence:'Continuous', licence:'Publisher reuse terms', automation:'B', checkedAt:'2026-08-04' },
  { id:'ercot-map-monitor', owner:'Potomac Economics', title:'2025 State of the Market Report for ERCOT', url:URL.monitor, format:'PDF', cadence:'Annual', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-12-23' },
  { id:'ercot-map-winter', owner:'ERCOT', title:'Monthly Outlook for Resource Adequacy, February 2027', url:URL.mora, format:'PDF', cadence:'Monthly', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-12-23' },
  { id:'ercot-map-boundary', owner:'Natural Earth', title:'Admin-1 states and provinces, 50m', url:URL.atlas, format:'GeoJSON', cadence:'Periodic', licence:'Public domain (Natural Earth)', automation:'B', checkedAt:'2026-08-04' },
];

export const ERCOT_GRID_MAP = {
  id:'ercot-grid-map',
  ariaLabel:['Interactive ERCOT electricity map','ERCOT电力交互地图'],
  title:['ERCOT grid structure by period','ERCOT不同时期电网结构'],
  defaultPeriod:'current',
  defaultSelectedId:'permian',
  boundary,
  boundarySource: {
    label: ['Natural Earth 50m admin-1', 'Natural Earth 50m一级行政区'],
    url: URL.atlas,
  },
  periodOrder: ['past','current','future'],
  periods: {
    past: {
      label: ['Past · 2021', '过去 · 2021'],
      kicker: ['Uri, and the case for storage', 'Uri风暴与储能的投资逻辑'],
      thesis: ['Winter Storm Uri established both the scarcity value an energy-only market can produce and the political limit on it. The ORDC was recalibrated and the offer cap lowered, but the design was kept. The battery fleet was negligible.','Uri冬季风暴既确立了纯电能量市场所能产生的稀缺价值，也确立了对该价值的政治约束。ORDC经重新校准、报价上限下调，但市场设计得以保留。当时储能装机规模微不足道。'],
      implication: ['A market that pays for scarcity also decides how much scarcity it will tolerate. That ceiling has bound every ERCOT revenue forecast since.','为稀缺付费的市场，同时也决定其愿意容忍多少稀缺。此后每一份ERCOT收入预测都受该上限约束。'],
    },
    current: {
      label: ['Current · 2026', '当前 · 2026'],
      kicker: ['The morning peak sets up the second trade', '早峰放电后，能否赶在晚峰前补电'],
      thesis: ['ERCOT storage net revenue rose about 8% in 2025 while revenue per MW fell nearly 37%. The February 2027 outlook puts the highest alert probability at 7–8 am Central Standard Time, before solar ramps up.','2025 年储能全行业净市场收入增长约 8%，每 MW 收入却下降近 37%。2027 年 2 月展望中，警报概率最高的是中部标准时间早上 7 至 8 点，此时光伏尚未充分出力。'],
      implication: ['A second cycle only earns its place if the extra energy margin covers wear and displaced reserve income. I favour sites that can recharge cheaply after the morning peak.','我更看好早峰过后能低价补电的站点。第二轮充放电多赚的价差要能覆盖额外衰减和放弃的备用收入。'],
    },
    future: {
      label: ['Planned · 2030', '规划 · 2030'],
      kicker: ['A load queue larger than the grid', '大于电网自身规模的负荷排队'],
      thesis: ['The large-load queue reached about 474 GW in August 2026. Actual metered demand and the timing of new battery connections will shape local spreads.','截至 2026 年 8 月，大负荷接入申请约 474 GW。实际用电增长与附近电池的投运先后，将共同决定节点价差。'],
      implication: ['Where new load connects first, follow the morning peak. Where batteries arrive first, expect tighter margins on the second trade.','负荷先接电的区域，重点看早峰是否走高。电池先投产的区域，我预计第二轮交易的利润会先收窄。'],
    },
  },
  layers: {
    node: { label:['Market design and queues','市场机制与排队'] },
    generation: { label:['Generation','发电'] },
    load: { label:['Demand centres','负荷中心'] },
    route: { label:['Network paths','网络路径'] },
    plan: { label:['Planned build','规划建设'] },
  },
  points,
  routes,
  sourceCatalog,
  scope: [
    'Representative regional orientation only. Markers use approximate locality centroids and do not show spare capacity, queue position, curtailment probability or an investable connection. The outline is the state of Texas; ERCOT covers about 90% of Texas load rather than the whole state, and does not synchronously connect to either US interconnection.',
    '仅用于代表性区域方位展示。标记采用近似地点中心坐标，不显示可用容量、队列位置、限电概率或可投资并网权利。底图轮廓为德克萨斯州；ERCOT覆盖约90%的德州负荷而非全州，且与美国东部及西部互联电网均无同步连接。',
  ],
};

export default ERCOT_GRID_MAP;

/* Self-registration. The registry no longer imports the map modules — it would
   have pulled all twelve into every visitor's first download — so each map
   announces itself as its market's chunk loads. See gridMapRegistry.js. */
registerGridMap(ERCOT_GRID_MAP, 'ercot');
