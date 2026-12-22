import { HISTORY_DATA } from './historyData.js';
import { manifest } from './manifest.js';
import { comparison } from './comparison.js';
import { SRC } from './sources.js';

const official = {
  installedNov2026MW: { batteries: 109, pumping: 3585 },
  lotCapsMVA: [100, 100, 200, 200, 200, 200, 400, 200, 200],
  nationalCapMVA: 750,
  equivalentHours: 500,
  convergencePct: { 2024: 95.2, 2025: 93.3 },
  pumpedStorage2025GWh: { pumping: 5117, generation: 4081 },
};

const kpiExport = [
  ...Object.entries(official.installedNov2026MW).map(([kind, mw]) => ['Nov 2026 ' + kind, mw, 'MW', 'Official', 'Published', SRC.stock.url]),
  ...official.lotCapsMVA.map((cap, i) => ['Lot ' + (i + 1), cap, 'MVA', 'Official', 'Ceiling', SRC.procedure.url]),
  ['National ceiling', official.nationalCapMVA, 'MVA', 'Official', 'Ceiling', SRC.auction.url],
  ['Annual access restrictions', official.equivalentHours, 'equivalent hours', 'Official', 'Terms', SRC.procedure.url],
  ...Object.entries(official.convergencePct).map(([year, pct]) => [year + ' price difference below EUR 1 per MWh', pct, '%', 'Official', 'Published', SRC.market.url]),
];

export const M = {
  ...HISTORY_DATA,
  title: ["Portugal battery investment research","葡萄牙储能投资研究"],
  sub: comparison.narrative.thesis,
  screen: {
    basis: comparison.ranges.merchGross.basis,
    treatment: ['The budget starts from a co-located plant and allows for separate grid works. Include the guarantee fee once. A winning access bid, a grant and a capacity award are all excluded.',
      '以共址电站预算为起点，另计独立接网工程。担保费用仅计一次，未计入接入权中标价格、建设补助或容量中标收入。'],
    refs: [SRC.siteCost, SRC.prices],
  },
  seedWarn: manifest.sourceHealth,
  nextMilestone: ["Check amendments, the final award and connection contract, including responsibility for shared works.","核对最新修订、最终分配和接网合同，查清共用工程分摊。"],
  footerNote: manifest.sourceHealth,
  official,
  kpiExport,
};
export default M;
