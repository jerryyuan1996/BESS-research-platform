import { unpricedComparison } from '../_shared/researchMarket.js';

export const comparison = unpricedComparison({
  pathway: ["Mainland standalone storage","大陆独立储能"],
  thesis: ["Start with the Portuguese price series and a feasible connection date. The winning bidder pays for access. Exclude prospective capacity revenue from a bid.","先按葡萄牙分区价格和实际接网工期反推竞标上限。中标人需支付接入对价。尚未获授的容量收入不计入报价。"],
  pipelineRatio: '—',
  gaps: {
    merchGross: ["Replay the Portuguese bidding zone under the awarded injection, charging and congestion limits.","需按获授的注入和充电上限及拥堵限制回放葡萄牙分区价格。"],
    services: ["Confirm local qualification, volumes and fees for each service before adding revenue.","需逐项确认本地服务资格、成交量和费用后才能计入收入。"],
  },
});
export default comparison;
