import { unpricedComparison } from '../_shared/researchMarket.js';

export const comparison = unpricedComparison({
  pathway: ["Four-hour fixed lease","四小时固定租赁"],
  thesis: ["Start with a four-hour lease. Confirm that the offtaker keeps paying during grid restrictions and check the tariff against the actual connection.","先查四小时租赁合同。电网受限时承租方是否继续付租金，取决于免责条款。网费需按接入电压和负荷曲线复核。"],
  pipelineRatio: '—',
  toll: true,
  gaps: {
    merchGross: ["Replay Dutch prices within the connection schedule and exclude rights assigned to the lessee.","需按接网时段回放荷兰价格，剔除已交给承租方的交易权。"],
    services: ["Confirm which reserve and congestion payments accrue to the owner.","需确认备用与拥堵管理收入中归业主的份额。"],
    toll: ["The issuer confirms fixed rent but omits its amount and availability deductions.","业主确认有固定租金，未披露租金水平与可用率扣款。"],
    tollYears: ["The published lease announcement gives no exact term.","公开租赁公告未说明准确年限。"],
  },
});
export default comparison;
