import { HISTORY_DATA } from './historyData.js';
import { manifest } from './manifest.js';
import { comparison } from './comparison.js';
import { SRC } from './sources.js';

const official = {
  initialPowerPct: [36, 65, 85, 98, 100],
  transitionStart: '2024-07-01',
  installedSep2026GW: 5.1,
  marginalCostOct2026USDPerMWh: { Crucero: 16.8, Quillota: 16.4 },
  curtailmentJanNov2026GWh: { wind: 1652.53, solar: 3630.23 },
  batteryOutputNovGWh: { 2025: 215.91, 2026: 616.26 },
};

const kpiExport = [
  ...official.initialPowerPct.map((pct, i) => [(i === 4 ? '5+' : i + 1) + ' h initial power', pct, '%', 'Official', 'Transitional', SRC.rule.url]),
  ['September 2026 battery power', official.installedSep2026GW, 'GW', 'Official', 'Published', SRC.stock.url],
  ...Object.entries(official.curtailmentJanNov2026GWh).map(([type, gwh]) => ['Jan-Nov 2026 ' + type + ' curtailment', gwh, 'GWh', 'Official', 'V1', SRC.operation.url]),
  ...Object.entries(official.batteryOutputNovGWh).map(([year, gwh]) => ['November ' + year + ' battery output', gwh, 'GWh', 'Official', 'V1', SRC.operation.url]),
  ...Object.entries(official.marginalCostOct2026USDPerMWh).map(([bus, price]) => ['October 2026 ' + bus, price, 'USD/MWh', 'Official', 'Published', SRC.monthly.url]),
];

export const M = {
  ...HISTORY_DATA,
  title: ["Chile battery investment research","智利储能投资研究"],
  sub: comparison.narrative.thesis,
  seedWarn: manifest.sourceHealth,
  nextMilestone: ["Obtain final site accreditation, interval dispatch and settlement records in the contract currency.","取得最终容量核定结果、逐时段调度及原币结算单。"],
  footerNote: manifest.sourceHealth,
  official,
  kpiExport,
};
export default M;
