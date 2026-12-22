import { fourHourScreen } from '../_shared/fourHourScreen.js';

// Same-bus energy spread after losses, 2025 monthly blocks. The Nov 2026
// provisional return is scaled against the reference unit's NET initial MW.
const netInitial = 199.4543 * .980278;
const postRecognition = 101.5342976372873 / netInitial;
const power = 8315.89 * 12000 / 916;
export const comparison = fourHourScreen({
  economics: {
    capexPerMW: 722000, screenedBuildCost: true, vatPct: 19, opexPerMW: 15000,
    merchGross: 52.1329675289716 * 365 * 4 * .97 * .85,
    merchantCurve: [1, .95, .90, .85, .80, .75],
    atRiskPowerPerMW: [power * .98 * postRecognition, power * .45],
    transitionYears: 6,
  },
  pathway: ['Northern node, energy and capacity in USD', '北部节点电量及功率收入，美元测算'],
  thesis: ['Reconcile both legs at the same bus and confirm who keeps the capacity settlement. Recheck annual accreditation and currency protection before bidding.', '按同一母线核对充放电价格和功率结算归属，出价前核实年度核定结果和汇率保护。'],
  basis: ['First-year spread from northern solar and evening blocks. Power is at risk, valued separately with a lower assumption after the transition.', '以北部同一母线太阳时段及非太阳时段价差估计首年交易。功率收入单独承担风险，过渡期后下调。'],
  source: 'https://www.coordinador.cl/wp-content/uploads/2026/11/INFORME_SEMESTRAL_UMC_NOV_2026.pdf#page=82',
});
export default comparison;
