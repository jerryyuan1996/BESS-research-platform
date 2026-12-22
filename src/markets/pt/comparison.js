import { fourHourScreen, euroService } from '../_shared/fourHourScreen.js';

// A co-located four-hour budget. No grant or capacity payment transfers to a new site.
export const comparison = fourHourScreen({
  economics: {
    ...euroService, capexPerMW: 26762518 / 30, screenedBuildCost: true, vatPct: 23,
    merchGross: 101133.86 * .97 * .95 * .90,
    merchantCurve: [1, .89 / .90, .88 / .90],
  },
  pathway: ['Standalone trading with restricted access', '受限接网下的独立储能交易'],
  thesis: ['Pay no premium for access while the reference fails the exit test. Verify both charging and export limits and the release of guarantees.', '退出测算达标前不为接入权付溢价。核实充放电双向限制和担保释放条件。'],
  basis: ['First-year Portuguese scheduling assumption with 97% availability, 5% lost value and 90% retention before fees. No access award assumed.', '按葡萄牙本区排程测算首年，假设可用率97%、损失5%价值、扣费前保留90%。未假定获配接入权。'],
  source: 'https://edp.com/en/innovation/innovation-projects/bess-cerca-co-located-energy-storage-project',
});
export default comparison;
