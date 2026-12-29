/* ---------------------------------------------------------------------------
   CAISO — interactive grid map.

   Representative regional orientation only: approximate locality centroids, no
   spare capacity, no queue position, no investable connection.

   Drawn on the California state outline, for the same reason ERCOT uses Texas
   and Western Australia uses its own state polygon. CAISO is not the whole of
   California — the municipal utilities, LADWP and SMUD among them, sit outside
   the balancing authority — which the scope note says rather than leaving the
   outline to imply otherwise.

   What the three periods show. Unlike Germany or the NEM, the story here is not
   generation moving away from load and a corridor being built to close the gap.
   California's generation and load did not move much; what changed is the SHAPE
   of the day. Solar drove midday prices toward and through zero while the evening
   ramp steepened, and the storage fleet was built to trade the difference. Then
   the constraint moved again — not to a wire, but to the interconnection queue.

   So the plan layer carries the queue rather than a transmission project. There
   is no CAISO equivalent of SuedLink to point at, because the thing standing
   between a developer and this market is a study process rather than a line.
   --------------------------------------------------------------------------- */
import { registerGridMap } from '../gridMapRegistry.js';
import boundary from './ca-boundary.json' with { type:'json' };

const URL = {
  nqc: 'https://www.caiso.com/notices/2026-net-qualifying-capacity-values-for-resource-adequacy-resources',
  sod: 'https://www.cpuc.ca.gov/industries-and-topics/electrical-energy/electric-power-procurement/resource-adequacy-homepage',
  storage: 'https://www.caiso.com/documents/2025-special-report-on-battery-storage-oct-28-2026.pdf',
  rule: 'https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M610/K575/610575803.PDF',
  statistics: 'https://www.caiso.com/documents/key-statistics-oct-2026.pdf',
  summer: 'https://www.caiso.com/documents/2026-summer-loads-and-resources-assessment.pdf',
  atlas: 'https://github.com/nvkelso/natural-earth-vector',
};

const LABEL_KINDS = new Set(['load','generation','node']);
const point = (id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, extra = {}) => ({
  id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, size: 1,
  label:LABEL_KINDS.has(kind), ...extra,
});

const points = [
  /* ---- demand centres --------------------------------------------------- */
  point('la', ['Los Angeles basin — SP15', '洛杉矶盆地 — SP15'], [-118.24, 34.05], 'load', ['Urban load and local capacity area', '城市负荷与本地容量区'], ['past','current','future'],
    ['The largest load region in CAISO and a local capacity area, which supports Resource Adequacy prices above the unconstrained range. Note that LADWP sits outside the CAISO balancing authority.',
     'CAISO最大的负荷区域，同时也是本地容量区，这使其容量充裕度价格高于非受限区间。请注意洛杉矶水电局（LADWP）不在CAISO平衡区之内。'],
    ['A local capacity requirement is the one thing that reliably lifts an RA price above the benchmark. Diligence whether the site qualifies for one before accepting the unconstrained range as the expectation.',
     '本地容量需求是唯一能可靠地使容量充裕度价格高于基准的因素。在以非受限区间作为预期之前，应先核实场址是否符合该资格。'],
    'CPUC Resource Adequacy framework', URL.sod,
    { labelAnchor:'end',
      companies:[['Southern California Edison','南加州爱迪生'],['San Diego Gas & Electric','圣地亚哥燃气电力']],
      demandScale:['CAISO\'s largest load region; a local capacity area with its own requirement','CAISO最大的负荷区域；设有独立需求的本地容量区'] }),

  point('bayarea', ['Bay Area — NP15', '湾区 — NP15'], [-122.20, 37.70], 'load', ['Urban and industrial load', '城市与工业负荷'], ['past','current','future'],
    ['Northern California load, hydro-influenced and less solar-saturated than the south. A different spread shape and a different RA position from SP15.',
     '北加州负荷区，受水电影响，光伏饱和程度低于南部。其价差形态与容量充裕度状况均不同于SP15。'],
    ['Read NP15 and SP15 as separate markets for both legs. The midday trough is shallower here and the RA position differs; a state-wide average describes neither.',
     '应将NP15与SP15视为两个独立市场，对两项收入均是如此。此处午间低谷较浅，容量充裕度状况亦不相同；全州平均值无法反映其中任何一者。'],
    'CAISO nodal market data', URL.storage,
    { companies:[['Pacific Gas & Electric','太平洋燃气电力']],
      demandScale:['Northern California load centre; SMUD sits outside the CAISO balancing authority','北加州负荷中心；萨克拉门托市政公用事业区（SMUD）不在CAISO平衡区之内'] }),

  /* ---- generation ------------------------------------------------------- */
  point('centralvalley', ['Central Valley — ZP26', '中央谷地 — ZP26'], [-119.40, 36.20], 'generation', ['Utility-scale solar', '公用事业级光伏'], ['current','future'],
    ['Central Valley solar output can depress midday prices. A battery can use those hours if its connection permits charging.',
     '中央谷地光伏出力会压低午间电价。能否利用这些时段补电，取决于本站取电权。'],
    ['As batteries crowd the same hours, the ability to refill before each local summer peak becomes more valuable.',
     '电池争抢相同的低价时段后，能在连续几个夏日晚峰前补足电的站点更值钱。'],
    'CAISO Special Report on Battery Storage', URL.storage,
    { operatingCapacity:['CAISO battery capacity on 31 October 2026 was 17,285 MW','截至 2026 年 10 月 31 日，CAISO 电池装机为 17,285 MW'] }),

  point('desertsouth', ['Desert Southwest — Riverside and Imperial', '西南沙漠区 — 里弗赛德与因皮里尔'], [-116.20, 33.60], 'generation', ['Solar and storage cluster', '光伏与储能集群'], ['current','future'],
    ['Where much of the CAISO storage fleet has been built, alongside the solar it charges from, and inside reach of the Los Angeles basin local capacity area.',
     'CAISO大部分储能机组建于此处，与其充电所依托的光伏毗邻，且处于洛杉矶盆地本地容量区的辐射范围内。'],
    ['Co-location with solar and proximity to a local capacity area are the two things that most reliably improve a CAISO project, and they are both siting decisions rather than modelling ones.',
     '与光伏同址布置、以及邻近本地容量区，是最能可靠改善CAISO项目的两项因素，且二者均属选址决策而非建模决策。'],
    'CAISO Special Report on Battery Storage', URL.storage,
    { operatingCapacity:['The densest storage cluster in the balancing authority','该平衡区内储能最密集的集群'] }),

  /* ---- the framework and the queue, as places --------------------------- */
  point('nqc', ['Capacity accreditation and hourly delivery', '容量认定与逐小时交付'], [-120.20, 35.40], 'node', ['Accreditation rule', '核证规则'], ['current','future'],
    ['From the 2027 RA year, CPUC Decision D.26-07-008 lets buyers show storage capable of at least eight consecutive hours at full power across all 24 hourly slices within its limits.',
     '从 2027 容量年度起，按 CPUC 第 D.26-07-008 号决定，能以满功率连续放电至少八小时的储能可按实际能力在全天 24 个时段申报。'],
    ['The reference case holds the payment flat above four hours. Price extra duration on the hours the buyer pays for, with the required charging energy and local delivery constraints.',
     '参考项目在四小时以上保持同一容量费。给更长时长定价时，逐小时核对买方付费范围、补电要求和当地送出条件。'],
    'CPUC D.26-07-008, orders 9–10', URL.rule),

  point('queue', ['Interconnection queue — ~500 GW', '并网排队 — 约500GW'], [-120.90, 39.40], 'node', ['Access constraint', '准入约束'], ['future'],
    ['The summer assessment put generation and storage applications at about 500 GW. Batteries made up about 46% of the queue.',
     '按夏季评估口径，发电及储能排队规模约 500 GW，电池约占 46%。'],
    ['For an operating site, the relevant competitors are projects that can deliver in the same local area by the same summer.',
     '给在运站估值，重点看同一个夏季有多少新项目能向同一受限地区送电。'],
    'CAISO Summer Loads and Resources Assessment', URL.summer,
    { layer:'plan', planClass:'process', planClassLabel:['Process reform, ongoing','流程改革，持续进行'], planYear:null,
      planStatus:['Ongoing reform with no published completion date','持续进行中的改革，无公布的完成日期'],
      plannedCapacity:['≈500 GW queued, batteries ≈46% of it','排队约500GW，其中储能约占46%'] }),
];

const routes = [
  { id: 'solar-to-load', kind:'route', name:['Solar to load — the shape that pays','光伏至负荷 — 带来收益的形态'],
    coords:[[-119.40, 36.20], [-118.90, 35.20], [-118.24, 34.05]],
    periods:['current','future'], source:'CAISO Special Report on Battery Storage', sourceUrl:URL.storage,
    endpoints:['Central Valley – Los Angeles basin','中央谷地 — 洛杉矶盆地'],
    note:['Solar generation in the Central Valley and southern deserts supplies the coast. Low midday prices can help batteries recharge before the evening ramp.',
          '中央谷地和南部沙漠的光伏向沿海负荷送电。午间低价时段为电池在晚峰前补电提供机会。'],
    investor:['I favour plants that can replenish their charge and meet local delivery commitments throughout a heatwave.',
              '我更看好能在热浪持续期间每天补足电、按约向本地负荷送电的项目。'],
    operatingCapacity:['CAISO counted 17,285 MW of batteries by 31 October 2026','截至 2026 年 10 月 31 日，CAISO 电池装机为 17,285 MW'] },

  { id: 'north-south', kind:'route', name:['NP15 to SP15 — two price regions, one state','NP15至SP15 — 一州之内的两个价格区'],
    coords:[[-122.20, 37.70], [-120.50, 36.50], [-118.24, 34.05]],
    periods:['past','current','future'], source:'CAISO nodal market data', sourceUrl:URL.storage,
    endpoints:['Bay Area – Central Valley – Los Angeles basin','湾区 — 中央谷地 — 洛杉矶盆地'],
    note:['Northern California is hydro-influenced and less solar-saturated; the southern regions carry the deeper midday trough and the local capacity requirements that lift RA prices.',
          '北加州受水电影响、光伏饱和度较低；南部区域则拥有更深的午间低谷，以及推高容量充裕度价格的本地容量需求。'],
    investor:['Both legs differ between the two regions — the spread shape and the RA position. A state-wide average describes neither, and the RA difference matters more than the spread difference.',
              '两项收入在两个区域间均有差异 — 价差形态与容量充裕度状况皆然。全州平均值无法反映其中任何一者，且容量充裕度的差异比价差的差异更为重要。'],
    operatingCapacity:['SP15, NP15 and ZP26 settle separately','SP15、NP15与ZP26分别结算'] },
];

const sourceCatalog = [
  { id:'caiso-map-nqc', owner:'CAISO', title:'Net Qualifying Capacity values for Resource Adequacy Resources', url:URL.nqc, format:'XLSX', cadence:'Annual', licence:'Publisher reuse terms', automation:'B', checkedAt:'2026-08-04' },
  { id:'caiso-map-sod', owner:'CPUC', title:'Resource Adequacy and Slice of Day framework', url:URL.sod, format:'HTML + PDF', cadence:'Annual', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-08-04' },
  { id:'caiso-map-storage', owner:'CAISO', title:'2025 Special Report on Battery Storage', url:URL.storage, format:'PDF', cadence:'Annual', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-12-23' },
  { id:'caiso-map-rule', owner:'CPUC', title:'Decision D.26-07-008, orders 9–10', url:URL.rule, format:'PDF', cadence:'Decision', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-12-23' },
  { id:'caiso-map-stats', owner:'CAISO', title:'Key Statistics, October 2026', url:URL.statistics, format:'PDF', cadence:'Monthly', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-12-23' },
  { id:'caiso-map-summer', owner:'CAISO', title:'Summer Loads and Resources Assessment', url:URL.summer, format:'PDF', cadence:'Annual', licence:'Publisher reuse terms', automation:'C', checkedAt:'2026-08-04' },
  { id:'caiso-map-boundary', owner:'Natural Earth', title:'Admin-1 states and provinces, 50m', url:URL.atlas, format:'GeoJSON', cadence:'Periodic', licence:'Public domain (Natural Earth)', automation:'B', checkedAt:'2026-08-04' },
];

export const CAISO_GRID_MAP = {
  id:'caiso-grid-map',
  ariaLabel:['Interactive CAISO electricity map','CAISO电力交互地图'],
  title:['CAISO grid structure by period','CAISO不同时期电网结构'],
  defaultPeriod:'current',
  defaultSelectedId:'centralvalley',
  boundary,
  boundarySource: {
    label: ['Natural Earth 50m admin-1', 'Natural Earth 50m一级行政区'],
    url: URL.atlas,
  },
  periodOrder: ['past','current','future'],
  periods: {
    past: {
      label: ['Past · 2015', '过去 · 2015'],
      kicker: ['The duck curve appears', '鸭形曲线出现'],
      thesis: ['Utility-scale and behind-the-meter solar drove midday prices down while the evening ramp steepened. The shape that made storage necessary was created by policy rather than by weather.','公用事业级与用户侧光伏压低午间电价，同时晚间爬坡愈发陡峭。使储能成为必需的这一形态源于政策而非天气。'],
      implication: ['The arbitrage opportunity was manufactured, and it is durable for the same reason it was created.','套利机会是被创造出来的，且因其被创造的同一原因而具有持续性。'],
    },
    current: {
      label: ['Current · 2026', '当前 · 2026'],
      kicker: ['A capacity contract with a trading option', '一份附带交易期权的容量合约'],
      thesis: ['By October 2026 CAISO had 17,285 MW of batteries. Annual net market revenue for the full-year sample fell from $53/kW in 2024 to $45/kW in 2025. Bilateral resource adequacy fees are separate.','截至 2026 年 10 月，CAISO 已有 17,285 MW 电池。全年在运样本的市场净收入从 2024 年每 kW 53 美元降至 2025 年的 45 美元。双边容量费另按合同结算。'],
      implication: ['I would pay more for a site that can earn its local capacity fee on consecutive hot days. Check delivery, recharge and deductions month by month.','我愿意为能在连续高温日保住本地容量费的站点出更高价。逐月核对其实际交付、补电和扣款。'],
    },
    future: {
      label: ['Planned · 2030s', '规划 · 2030年代'],
      kicker: ['The constraint is the queue', '约束在于排队'],
      thesis: ['Roughly 500 GW sits in the interconnection queue with batteries about 46% of it. Interconnection has overtaken technology cost as the binding constraint on deployment, and the reform has no published completion date.','并网排队量约500GW，其中储能约占46%。并网已取代技术成本成为建设的约束性瓶颈，且相关改革没有公布的完成日期。'],
      implication: ['I expect the local premium to fade where new grid capacity lets competing resources serve the same evening peaks.','当输电扩容让更多电源能覆盖同一晚峰时，我预计当地容量溢价将收窄。'],
    },
  },
  layers: {
    node: { label:['Framework and queues','制度框架与排队'] },
    generation: { label:['Generation','发电'] },
    load: { label:['Demand centres','负荷中心'] },
    route: { label:['Network paths','网络路径'] },
    plan: { label:['Planned build','规划建设'] },
  },
  points,
  routes,
  sourceCatalog,
  scope: [
    'Representative regional orientation only. Markers use approximate locality centroids and do not show spare capacity, queue position, curtailment probability or an investable connection. The outline is the state of California; CAISO is the balancing authority for most but not all of it — LADWP and SMUD among others sit outside it.',
    '仅用于代表性区域方位展示。标记采用近似地点中心坐标，不显示可用容量、队列位置、限电概率或可投资并网权利。底图轮廓为加利福尼亚州；CAISO是该州大部分（但非全部）区域的平衡机构 — 洛杉矶水电局与萨克拉门托市政公用事业区等不在其范围内。',
  ],
};

export default CAISO_GRID_MAP;

/* Self-registration. The registry no longer imports the map modules — it would
   have pulled all twelve into every visitor's first download — so each map
   announces itself as its market's chunk loads. See gridMapRegistry.js. */
registerGridMap(CAISO_GRID_MAP, 'caiso');
