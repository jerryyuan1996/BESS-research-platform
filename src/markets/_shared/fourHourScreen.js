import { limits } from '../../comparison/ranges.js';
import { merchantVintage } from '../../comparison/vintage.js';
import { quotedEconomics } from '../../comparison/supplierQuote.js';

// The three EUR references use the same four-hour service schedule as Spain.
// Only Greece uses the European turnkey cost and the sponsor adjustment.
const eu = quotedEconomics({ currency: 'EUR', hours: 4, method: 'held', total: 880000, opexSeed: 10000 });
export const euroService = {
  opexPerMW: eu.otherOpexPerMW + 3000,
  serviceSchedulePerMW: eu.serviceSchedulePerMW,
};
export const euroBuild = { capexPerMW: 880000, capexQuotedPerMW: eu.capexQuotedPerMW, capexStack: eu.capexStack };

export function fourHourScreen({ economics, pathway, thesis, basis, source }) {
  const tolling = economics.toll > 0;
  const e = {
    devCostPct: 0, rtbPremiumPct: 0, constructionMonths: 18,
    vatRecoverable: true, vatLagMonths: 6,
    contracted: 0, contractYears: 0, postFactor: 0, services: 0,
    degr: 2, grantPct: 0, feePct: 10, ...economics,
    ...(economics.merchantCurve ? { merchantCurveBasis: { yearOne: 2028, text: basis } } : {}),
  };
  const range = (key, min, max, text, citation = source) =>
    limits(e[key], min, max, { basis: text, source: citation });
  const ranges = {
    capexPerMW: range('capexPerMW', e.capexPerMW * .90, e.capexPerMW * 1.15,
      ['Test a 10% saving or a 15% overrun on the construction scope.', '工程预算按节约10%或超支15%测试。']),
    merchGross: range('merchGross', e.merchGross * .8, e.merchGross * 1.2, basis),
    opexPerMW: range('opexPerMW', e.opexPerMW * .9, e.opexPerMW * 1.1,
      ['Stress fixed costs by 10%. The service schedule is separate.', '固定费用上下浮动10%，逐年服务费用单列。']),
    constructionMonths: range('constructionMonths', 12, 30,
      ['Timing from ready to build to operation. Check the connection contract.', '从可开工到投运的工期需按接网合同复核。']),
  };
  if (tolling) {
    ranges.toll = range('toll', 150000, 190000,
      ['Illustrative indexed rent. Obtain the executed rent and deduction schedule.', '假设租金随通胀调整，须核实实际租金与扣费表。'],
      'https://www.energystoragenl.nl/wp-content/uploads/2026/11/Marktonderzoek-2026-Energieopslag_-Energy-Storage-NL.pdf#page=40');
    ranges.tollYears = range('tollYears', 5, 10,
      ['Five to eight years is the survey range. Ten years tests a longer lease.', '调查期限为五至八年，十年仅用于测算长租。'],
      'https://www.energystoragenl.nl/wp-content/uploads/2026/11/Marktonderzoek-2026-Energieopslag_-Energy-Storage-NL.pdf#page=40');
  }
  return {
    engineReady: true, archetype: { powerMW: 50, durationHours: 4 },
    durationResponse: { hours: [4], merchantCapture: [1], merchantCaptureBasis: 'seed', opexEnergyShare: .5 },
    capabilities: { capacityMarket: false, merchant: true, ancillaryServices: false, tolling },
    baseStrategy: tolling ? 'toll' : 'mer',
    economics: e, ranges,
    merchantVintage: merchantVintage(tolling ? e.tollYears + 1 : 1, e, ranges, basis),
    narrative: { archetype: [`50 MW, 4 h · ${pathway[0]}`, `50兆瓦、4小时 · ${pathway[1]}`], thesis, pipelineRatio: '—' },
  };
}
