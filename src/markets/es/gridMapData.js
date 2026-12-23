/* ---------------------------------------------------------------------------
   Spain — interactive grid map.

   A THEMATIC MAP, not a network map. Spain publishes no project-level storage
   register with locations (src/governance/projectPipelineSources.js), so the
   map carries the two references the case rests on — the single day-ahead
   price and the access queue — and no project markers. REE's grid, about
   22,000 km at 400 kV and 20,200 km at 220 kV, is not drawn.
   --------------------------------------------------------------------------- */
import { registerGridMap } from '../gridMapRegistry.js';
import boundary from './es-boundary.json' with { type: 'json' };

const URL = {
  omie: 'https://www.omie.es/es/file-download?parents=marginalpdbc&filename=marginalpdbc_20251231.1',
  guarantee: 'https://ficheiros-web.xunta.gal/cei/enerxia/guia-garantias-redes-enerxia-electrica-cas.pdf',
  ree: 'https://www.ree.es/en/press-release-type/transmission',
  pinalm: 'https://www.miteco.gob.es/es/prensa/ultimas-noticias/2026/noviembre/el-miteco-adjudica-56-millones-a-tres-nuevos-proyectos-de-almace.html',
  ne: 'https://github.com/topojson/world-atlas',
};

const point = (id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, extra = {}) => ({
  id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, size: 1,
  label: true, ...extra,
});

const points = [
  point('omie-price', ['Spanish day-ahead price — the trading reference', '西班牙日前电价 — 交易参照'], [-3.70, 40.42], 'node',
    ['Price reference', '价格参照'], ['past', 'current', 'future'],
    ['A perfect-foresight replay of 2025 Spanish day-ahead prices gives a four-hour battery about €111,300/MW for the year. The realised margin depends on execution and charging access.',
     '按 2025 年西班牙日前价格做完全预见回放，四小时电池每 MW 全年可得约 11.13 万欧元。实际利润取决于成交价格和充电条件。'],
    ['The 2028 reference case uses €103,000/MW of annual trading revenue. I expect midday charging to become more expensive as grant-funded sites enter service.',
     '2028 年投运的参考项目按每 MW 每年 10.3 万欧元交易收入测算。我预计获资助项目陆续投运后，午间充电会变贵。'],
    'OMIE — day-ahead marginal prices', URL.omie),

  point('access-queue', ['Access and connection — the queue', '接入与并网 — 排队'], [-4.75, 38.90], 'node',
    ['Connection mechanism', '并网机制'], ['current', 'future'],
    ['Storage that exports applies like a generator and posts €40/kW, returned at operation; saturated nodes are allocated by tender. 7.6 GW of storage was in permitting at the end of 2025.',
     '可向电网送电的储能按发电设施申请并缴每kW €40担保，投运后退还；饱和节点通过招标分配。2025年底审批中的储能达7.6GW。'],
    ['A solar site with spare connection capacity can save grid costs and reach the market sooner. Check how much power can enter and leave the site in the most valuable hours.',
     '有剩余接入容量的光伏电站能节省工程费，提前进入市场。先核对低价时能充多少电，晚峰能送出多少电。'],
    'Xunta de Galicia — guide to access and connection guarantees', URL.guarantee),

  point('pinalm', ['PINALM — the grant cohort', 'PINALM — 受资助机组'], [-2.50, 38.00], 'node',
    ['Grant programme', '补贴项目'], ['future'],
    ['The 25 November 2026 update puts PINALM funding at €826 million across 130 projects. The portfolio targets 2.2 GW and 9.4 GWh across several technologies by the end of 2029.',
     '按 2026 年 11 月 25 日更新，PINALM 向 130 个项目分配 8.26 亿欧元。多种技术合计计划在 2029 年底前建成 2.2 GW、9.4 GWh。'],
    ['Track the commissioning of batteries that will buy during the same midday hours. Pumped hydro and thermal storage have different operating profiles.',
     '判断午间买电竞争时，先看同一时段充电的电池何时投产。抽蓄和热储能要按各自的运行方式分别计算。'],
    'MITECO — PINALM award update, 25 November 2026', URL.pinalm),
];

const sourceCatalog = [
  { id: 'es-map-omie', owner: 'OMIE', title: 'Day-ahead marginal prices (marginalpdbc)', url: URL.omie, format: 'CSV', cadence: 'Daily', licence: 'Free use with the source cited', automation: 'A', checkedAt: '2026-10-29' },
  { id: 'es-map-guarantee', owner: 'Xunta de Galicia', title: 'Guide to grid access and connection guarantees', url: URL.guarantee, format: 'PDF', cadence: 'As revised', licence: 'Public official guidance', automation: 'C', checkedAt: '2026-10-29' },
  { id: 'es-map-ree', owner: 'Red Eléctrica', title: 'Transmission', url: URL.ree, format: 'HTML', cadence: 'As revised', licence: 'Publisher reuse terms', automation: 'C', checkedAt: '2026-10-29' },
  { id: 'es-map-pinalm', owner: 'MITECO', title: 'PINALM revised award totals, 25 November 2026', url: URL.pinalm, format: 'HTML', cadence: 'Award updates', licence: 'Publisher reuse terms', automation: 'C', checkedAt: '2026-12-23' },
  { id: 'es-map-boundary', owner: 'Natural Earth via world-atlas', title: 'Countries, 110m', url: URL.ne, format: 'TopoJSON', cadence: 'Periodic', licence: 'Public domain (Natural Earth)', automation: 'B', checkedAt: '2026-10-29' },
];

export const ES_GRID_MAP = {
  id: 'es-grid-map',
  ariaLabel: ['Interactive Spain storage map', '西班牙储能交互地图'],
  title: ['Spain: the price, the queue and the grant fleet', '西班牙：电价、排队与受资助机组'],
  defaultPeriod: 'current',
  defaultSelectedId: 'omie-price',
  boundary,
  boundarySource: {
    label: ['Natural Earth 110m via world-atlas', 'Natural Earth 110m（world-atlas）'],
    url: URL.ne,
  },
  periodOrder: ['past', 'current', 'future'],
  periods: {
    past: {
      label: ['Past · 2023–24', '过去 · 2023–24'],
      kicker: ['A spread with nobody to trade it', '有价差无人交易'],
      thesis: ['A four-hour battery would have earned about €76.5k/MW a year on day-ahead prices in both years, and Spain\'s storage was pumped hydro.',
               '两年间四小时储能按日前电价每MW每年约可得7.65万欧元，而西班牙的储能以抽水蓄能为主。'],
      implication: ['The spread was there before the batteries.', '价差先于储能存在。'],
    },
    current: {
      label: ['Current · 2025–26', '当前 · 2025–26'],
      kicker: ['Solar troughs, a capacity market in law', '光伏低谷，容量市场立法'],
      thesis: ['The 2025 day-ahead replay favoured four-hour batteries. Spain established a capacity market in September 2026. The reference project earns trading revenue only.',
               '2025 年日前回放显示四小时电池有较大的套利空间。西班牙于 2026 年 9 月建立容量市场，参考项目仍只计交易收入。'],
      implication: ['I favour solar sites that can add batteries before new neighbours start buying midday electricity.', '我更看好能赶在附近项目开始午间充电前完成配储的光伏电站。'],
    },
    future: {
      label: ['Building · 2027–30', '建设期 · 2027–30'],
      kicker: ['The grant fleet and the first auctions', '受资助机组与首批拍卖'],
      thesis: ['PINALM includes batteries, pumped hydro and thermal storage. The rate at which those 130 projects start charging will shape the price of surplus solar.',
               'PINALM 的 130 个项目涵盖电池、抽蓄和热储能。它们开始消纳午间光伏的速度，将决定低价时段收窄得有多快。'],
      implication: ['Value each capacity award on its accredited MW, bid and obligations. Test the trading case against tighter spreads.', '按每份中标合同的认可功率、报价与义务计算容量收入。纯交易项目要经得住价差收窄。'],
    },
  },
  layers: {
    node: { label: ['Prices and mechanisms', '价格与机制'] },
    generation: { label: ['Storage', '储能'] },
    load: { label: ['Demand centres', '负荷中心'] },
    route: { label: ['Network paths', '网络路径'] },
    plan: { label: ['Planned build', '规划建设'] },
  },
  points,
  routes: [],
  sourceCatalog,
  scope: [
    'A THEMATIC MAP, not a network map. Markers are references for a price, a mechanism and a grant programme, not project or substation positions, and show no spare capacity, queue position or investable connection. REE\'s 400 and 220 kV grid is not drawn.',
    '这是一张主题地图，而非电网结构图。标记为价格、机制与补贴项目的参照，并非项目或变电站位置，且不显示可用容量、队列位置或可投资并网权利。REE的400与220kV电网未予绘制。',
  ],
};

registerGridMap(ES_GRID_MAP, 'es');

export default ES_GRID_MAP;
