import { unpricedComparison } from '../_shared/researchMarket.js';

export const comparison = unpricedComparison({
  pathway: ["Unsupported trading comparison","无补助交易对照"],
  thesis: ["Value support only for the remaining eligible years after a transfer. Price a new, unsupported plant on its own dispatch and grid offer.","存量收购只评估过户后仍有效的剩余支持。无补助新建项目另按自身调度记录和接入条件估值。"],
  pipelineRatio: '1.65×',
  gaps: {
    merchGross: ["A plant needs a Greek price series and its own dispatch constraints, separate from settlement support.","需按希腊电价和本站调度限制测算，运营支持另行结算。"],
    services: ["Match awarded reserve volumes with activations, energy costs and paybacks.","需将备用中标量与调用、购电成本和返还账单核对。"],
    grantPct: ["Round-specific grants are denominated in euros per kW. Confirm eligibility, receipts and repayment exposure before converting to a share of cost.","分轮次补助以欧元/千瓦计。折算为成本比例前需核实资格、到账及追索风险。"],
  },
});
export default comparison;
