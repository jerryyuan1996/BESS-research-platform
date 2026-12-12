/* ---------------------------------------------------------------------------
   Investment Case and Entry tabs.

   Not from the prototype: these two sections are the investment-view revision.
   WA's dashboard is hand-written, so they are wired here; the content comes
   from the same shared component every other dashboard uses, which reads the
   view store and the capital-at-risk ledger by market id and is fetched on
   demand so it stays out of this market's own chunk.
   --------------------------------------------------------------------------- */
import { sectionHead } from '../../../components/sectionHeader.js';
import { mountInvestmentCase } from '../../../components/investmentCaseLoader.js';

export const CASE_HEAD = [
  ['What the fund needs to check', '基金投资前要核实什么'],
  ['Confirm the available stake and the security due before the site earns revenue.',
   '核实可收购的股权比例，以及电站首次收款前需要提供的担保。'],
];

export const ENTRY_HEAD = [
  ['Entry — what it costs before the first dollar of revenue', '进入成本 — 第一笔收入之前要付出什么'],
  ['What is spent or pledged before the investment decision, when, and how it is lost. The security rule is verified against the market operator\'s page; the amount assumes the whole 200 MW is certified.',
   '最终投资决策之前要支出或提交什么、在何时、如何损失。保证金规则已对照市场运营机构页面核实；金额按200MW全额获得认证推算。'],
];

export function renderCase(main){
  sectionHead(main, ...CASE_HEAD);
  mountInvestmentCase(main, 'wa', 'case');
}

export function renderEntry(main){
  sectionHead(main, ...ENTRY_HEAD);
  mountInvestmentCase(main, 'wa', 'entry');
}
