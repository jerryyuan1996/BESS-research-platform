import { CAPTURE, RELIEF_STATUS } from '../../governance/congestion.js';
import { PT_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

export const PT_CONGESTION = {
  marketId: 'pt',
  summary: ["The auction allocates conditional injection rights. Shared works can delay a winning project.","竞标分配有条件的注入权。共用工程可能推迟中标项目投运。"],
  gateNote: ["Check the signed connection schedule and the final bid payment.","核实接网工期约定和最终中标付款。"],
  zones: [{
    id: 'pt-rio-maior',
    name: ["Rio Maior · lot 1","里奥马约尔 · 第1标段"],
    shape: 'zone', coord: [-8.94,39.335], direction: 'both',
    // Single marker. Keep the map's default radius, with no cross-market severity claim.
    intensity: 0.5,
    metrics: [
      { label: ["Lot limit","标段上限"], value: ["100 MVA","100兆伏安"], period: ["October 2026 procedure","2026年10月程序文件"] },
      { label: ["Access restriction budget, both directions","双向接网限制合计"], value: ["500 equivalent hours","500等效小时"], period: ["Full calendar year","完整日历年"] },
    ],
    capture: {
      mechanism: CAPTURE.ACCESS_AUCTION,
      text: ["The developer pays its winning price per allocated MVA. Confirm maximum active power separately.","开发商按获配兆伏安支付中标对价，有功功率上限另行确认。"],
    },
    relief: {
      project: ["Lot 1 connection works","第1标段接网工程"],
      operator: 'REN',
      scope: ["Allow an indicative 30 months from the signed grid agreement for network availability. Confirm the construction and testing sequence separately.","从签署接网协议起，预计约30个月具备电网条件。需另核施工及测试顺序。"],
      expected: null, status: RELIEF_STATUS.PROPOSED,
    },
    investor: ["Test charge and discharge restrictions together. Compare with the extra shared infrastructure exposure at Abrantes.","把充电与放电限制合并测试，再与阿布兰特什共用设施带来的额外风险比较。"],
    source: CONSTRAINT_SOURCE.file, sourceUrl: CONSTRAINT_SOURCE.url,
  }],
};
export default PT_CONGESTION;
