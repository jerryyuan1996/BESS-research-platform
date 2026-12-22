import { HISTORY_DATA } from './historyData.js';
import { manifest } from './manifest.js';
import { comparison } from './comparison.js';
import { SRC } from './sources.js';

const official = {
  largeBatteries: [
    { year: 2023, units: 40, mw: 229, mwh: 343 },
    { year: 2024, units: 84, mw: 350, mwh: 620 },
    { year: 2025, units: 286, mw: 753, mwh: 1575, provisional: true },
  ],
  tdtrMinimumFraction: 0.85,
  ehs2027ChangePct: { contracted: 16, weightedPeak: -28 },
};

const kpiExport = [
  ...official.largeBatteries.flatMap(({ year, mw, mwh, provisional }) =>
    [['Installed power', mw, 'MW'], ['Installed energy', mwh, 'MWh']].map(([name, value, unit]) =>
      [year + ' ' + name, value, unit, 'Official', provisional ? 'Provisional' : 'Published', SRC.fleet.url])),
  ['TDTR minimum full access', official.tdtrMinimumFraction, 'fraction', 'Official', 'Published', SRC.right.url],
];

export const M = {
  ...HISTORY_DATA,
  title: ["Netherlands battery investment research","荷兰储能投资研究"],
  sub: comparison.narrative.thesis,
  screen: {
    basis: comparison.ranges.merchGross.basis,
    treatment: ['The tenant pays the principal network charges and keeps trading proceeds. At expiry the owner pays the metered peak charge and trades for its own account. Verify the rent against an assignable lease.',
      '承租方负担主要网费并取得交易收入。到期后由业主支付实测峰值费并自行交易。租金须用可转让租约核实。'],
    refs: [SRC.networkRate, SRC.rentSurvey],
  },
  seedWarn: manifest.sourceHealth,
  nextMilestone: ["Request the signed fee schedule, grid notices and a statement reconciling deductions with the meter.","取得租金附表、限电通知及表计与扣款对账单。"],
  footerNote: manifest.sourceHealth,
  official,
  kpiExport,
};
export default M;
