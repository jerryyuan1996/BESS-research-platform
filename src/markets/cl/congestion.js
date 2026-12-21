import { CAPTURE, RELIEF_STATUS } from '../../governance/congestion.js';
import { CL_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

export const CL_CONGESTION = {
  marketId: 'cl',
  summary: ["North–centre transmission can change local charging opportunities. Recheck the spread after the line enters service.","北部至中部输电能力会影响当地充电机会，线路送电后需重估价差。"],
  gateNote: ["Match quarter-hour dispatch, bus prices and settlement revisions, then test line delays.","对齐每十五分钟调度、母线价格和结算修订，再测试线路延期。"],
  zones: [{
    id: 'cl-north-central',
    name: ["North to centre · SEN","全国互联系统 · 北电中送"],
    shape: 'interface', coords: [[-69.6,-22.3],[-70.9,-33.45]], direction: 'export',
    // Single marker. Keep the map's default radius, with no cross-market severity claim.
    intensity: 0.5,
    metrics: [
      { label: ["Wind and solar curtailment, entire SEN","全国系统弃风弃光"], value: ["5,282.76 GWh","5,282.76吉瓦时"], period: ["Jan–Nov 2026, V1","2026年1至11月，初版"] },
    ],
    capture: {
      mechanism: CAPTURE.NODAL_PRICE,
      text: ["The same bus sets the marginal cost for each charging and discharge interval. Dispatch and grid limits determine the volumes.","每个充放电时段按本站母线边际成本核算。调度与电网限制决定电量。"],
    },
    relief: {
      project: ["Kimal–Lo Aguirre HVDC","基马尔至洛阿吉雷直流输电线"],
      operator: 'Coordinador Eléctrico Nacional',
      scope: ["Test a 3,000 MW transfer path against a delay case. Actual energisation and available transfer capacity govern the effect.","对比3,000兆瓦输电通道按期投运与延期两种情况。实际送电和可用输送容量决定影响。"],
      expected: 2029, status: RELIEF_STATUS.UNDER_CONSTRUCTION,
    },
    investor: ["Reprice each bus after reinforcement. System curtailment covers many constraints and cannot be assigned to this line or battery.","扩网后分别重估各母线。全国弃电由多项约束造成，不能归给这条线路或某座储能站。"],
    source: CONSTRAINT_SOURCE.file, sourceUrl: CONSTRAINT_SOURCE.url,
  }],
};
export default CL_CONGESTION;
