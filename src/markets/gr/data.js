import { HISTORY_DATA } from './historyData.js';
import { manifest } from './manifest.js';
import { comparison } from './comparison.js';
import { SRC } from './sources.js';

const official = {
  storageOct2026: { injectionMW: 839, absorptionMW: 850, injectionGWh: 59.6, absorptionGWh: 68.3 },
  rounds: [
    { round: 'I', mw: 400, minimumHours: 2, aidPerKW: 200, targetPerKWYear: 49.7 },
    { round: 'II', mw: 300, minimumHours: 2, aidPerKW: 100, targetPerKWYear: 47.7 },
    { round: 'III', mw: 200, minimumHours: 4, aidPerKW: 200, targetPerKWYear: 52.6 },
  ],
  rankedMW: { transmission: 6366.88, distribution: 1403.88 },
  offerCeilingMW: 4700,
};

const kpiExport = [
  ...Object.entries(official.storageOct2026).map(([kind, value]) => ['Oct 2026 storage ' + kind, value, kind.endsWith('MW') ? 'MW' : 'GWh', 'Official', 'Published', SRC.stock.url]),
  ...official.rounds.map(r => ['Round ' + r.round + ' annual reference', r.targetPerKWYear, 'EUR/kW-year', 'Official', 'Rounded', SRC.rounds.url]),
  ...Object.entries(official.rankedMW).map(([network, mw]) => ['Ranked ' + network, mw, 'MW', 'Official', 'Ranked', SRC.queue.url]),
  ['Maximum final offers', official.offerCeilingMW, 'MW', 'Official', 'Ceiling', SRC.queue.url],
];

export const M = {
  ...HISTORY_DATA,
  title: ["Greece battery investment research","希腊储能投资研究"],
  sub: comparison.narrative.thesis,
  screen: {
    basis: comparison.ranges.merchGross.basis,
    treatment: ['The trading case uses the regional construction cost. Monthly exchange totals can check the price level but cannot establish an individual site’s realised dispatch margin. Test a supported acquisition separately.',
      '交易方案采用区域工程造价。交易所月度数据可核对价格水平，无法证明单站实际调度收益。享受支持的收购项目另算。'],
    refs: [SRC.operations, SRC.marketPrices],
  },
  seedWarn: manifest.sourceHealth,
  nextMilestone: ["Match the operating licence to the award, transfer consent and latest settlement, including repayments.","用运营许可核对中标文件、转让同意书和最新结算单，逐笔确认返还。"],
  footerNote: manifest.sourceHealth,
  official,
  kpiExport,
};
export default M;
