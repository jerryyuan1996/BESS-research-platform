import { fourHourScreen, euroService, euroBuild } from '../_shared/fourHourScreen.js';

// Approved first-year owner income assumption, rounded to EUR 100. No exchange
// time series or awarded support is represented as income observed at this site.
export const comparison = fourHourScreen({
  economics: {
    ...euroBuild, ...euroService, vatPct: 24,
    merchGross: 120800 / .9, merchantCurve: [1, .775 / .85, .70 / .85],
  },
  pathway: ['Unsupported trading benchmark', '无补贴交易基准'],
  thesis: ['Screen operating acquisitions against remaining support and actual net settlement. The new-build comparison receives no grant or operating support.', '择机收购在运资产，核对剩余支持和实际净结算。新建站对照方案不计建设补助或运营支持。'],
  basis: ['First-year trading is a house assumption. Monthly market statistics cannot establish interval capture. Competition retention falls from 85% to 70% by year three.', '首年交易采用研究假设。月度统计无法确认分时交易实收。竞争后留存由85%降至第三年的70%。'],
  source: 'https://www.enexgroup.gr/documents/20126/464140/202603%2BElectricity%2Band%2BNGAS%2BMarkets%2BMonthly%2B%28English%29.pdf/5af94a65-bcf7-3228-7f90-a76c81cb37cb?download=true&t=1775136820722#page=12',
});
export default comparison;
