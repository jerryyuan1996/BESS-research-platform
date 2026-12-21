import { CAPTURE, RELIEF_STATUS } from '../../governance/congestion.js';
import { NL_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

export const NL_CONGESTION = {
  marketId: 'nl',
  summary: ["At Meeden, compare lost operating windows with the tariff saving under the restricted right.","在梅登接入时，对比输电受限损失与采用相应权利节省的网费。"],
  gateNote: ["Obtain daily restriction notices and the lessee’s payment rules.","索取逐日限制通知和承租方付款规则。"],
  zones: [{
    id: 'nl-meeden',
    name: ["Meeden · conditional transmission","梅登一带 · 有条件输电"],
    shape: 'zone', coord: [6.91,53.14], direction: 'both',
    // Single marker. Keep the map's default radius, with no cross-market severity claim.
    intensity: 0.5,
    metrics: [
      { label: ["Minimum share of full access under TDTR","TDTR 全额输电权最低时间占比"], value: ["85% of hours","全年时数的85%"], period: ["Annual, TenneT network","全年，TenneT 输电网"] },
    ],
    capture: {
      mechanism: CAPTURE.BALANCING,
      text: ["A separate congestion order may earn a payment. Verify location, accepted volume, metering and allocation under the lease.","单独获调的拥堵管理服务可能收费。需核实地点、成交量、计量和租约分配。"],
    },
    relief: {
      project: ["TDTR instructions and connection terms","TDTR 指令与接网条款"],
      operator: 'TenneT',
      scope: ["Full access depends on the daily notice. The local lease precedent gives no firm date for removing constraints.","逐日通知决定何时可全额输送。当地租赁案例未提供确定的解限日期。"],
      expected: null, status: RELIEF_STATUS.RULE_CHANGE,
    },
    investor: ["Replay orders against actual dispatch rights. A reduction in transmission access alone creates no balancing fee.","按实际调度权回放指令。输电权被削减本身不会产生平衡服务费。"],
    source: CONSTRAINT_SOURCE.file, sourceUrl: CONSTRAINT_SOURCE.url,
  }],
};
export default NL_CONGESTION;
