import { CAPTURE, RELIEF_STATUS } from '../../governance/congestion.js';
import { GR_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

export const GR_CONGESTION = {
  marketId: 'gr',
  summary: ["At least 3,070.76 MW of the ranked volume exceeds the national offer ceiling. Check the network and category of the individual project.","入围规模超过全国报价上限3,070.76兆瓦。逐站核实所属电网和项目类别。"],
  gateNote: ["Rank, final offer, acceptance and commissioning are separate milestones.","入围、正式报价、接受报价及投运分别核验。"],
  zones: [{
    id: 'gr-ranking',
    name: ["Mainland · connection offers","希腊大陆 · 接网报价"],
    shape: 'zone', coord: [22.5,39.5], direction: 'both',
    // Single marker. Keep the map's default radius, with no cross-market severity claim.
    intensity: 0.5,
    metrics: [
      { label: ["Ranked applications across both networks","两级电网入围申请"], value: ["7,770.76 MW","7,770.76兆瓦"], period: ["13 Nov 2026","2026年11月13日"] },
      { label: ["Maximum volume of final offers","最终接网报价容量上限"], value: ["4,700 MW","4,700兆瓦"], period: ["National process","全国程序"] },
    ],
    capture: {
      mechanism: CAPTURE.CONNECTION_RANKING,
      text: ["The ranking controls the order of examination. Revenue depends on a connection offer and separate market access.","排序决定审查先后。收入仍取决于取得接网报价和市场准入。"],
    },
    relief: {
      project: ["Grid operator review","电网运营商审查"],
      operator: 'ADMIE / HEDNO',
      scope: ["Network operators must check spare capacity at each node. The national list has no site commissioning date.","电网运营商逐节点核实可用容量。全国名单没有给出单站投产日。"],
      expected: null, status: RELIEF_STATUS.RULE_CHANGE,
    },
    investor: ["Ask for the final offer, technical conditions, security and acceptance date before valuing queue position.","取得最终接网报价、技术条件、担保及接受日期后，才能评估排位价值。"],
    source: CONSTRAINT_SOURCE.file, sourceUrl: CONSTRAINT_SOURCE.url,
  }],
};
export default GR_CONGESTION;
