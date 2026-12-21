import { unpricedComparison } from '../_shared/researchMarket.js';

export const comparison = unpricedComparison({
  pathway: ["Nodal dispatch and capacity","节点调度与容量认定"],
  thesis: ["Compare the same battery at a northern and a central bus. Value its own charging and discharge intervals, then add only the capacity actually accredited.","将同一电站放在北部与中部母线分别测算。先核本站充放电时段与结算电价，再核实际认可的容量。"],
  pipelineRatio: '—',
  capacity: true,
  gaps: {
    merchGross: ["Match charging and injection settlements to dispatch intervals at the actual bus.","需按实际母线逐时段核对充电、注入和调度结算。"],
    services: ["Check the service assignment and performance settlement for this site.","需核实本站获派服务与履约结算。"],
    contracted: ["The duration schedule gives an initial quantity. Obtain final credited MW and the applicable unit payment.","时长表仅给出初始量。需取得最终核定容量和适用单价。"],
    contractYears: ["Annual accreditation does not lock a contract for the ten-year transition.","按年认定容量不会锁定十年过渡期的合同。"],
    postFactor: ["Reassess accreditation under the rule that follows the transition.","需按过渡期后适用的规则重新认定容量。"],
  },
});
export default comparison;
