import { L } from '../app/i18n.js';
import { h } from '../utils/dom.js';
import { compareProjectDebt } from '../economics/debtComparison.js';

const dollars = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = n => dollars.format(n);
const ratio = n => n == null ? '—' : n.toFixed(2) + '×';

function table(title, headings, rows) {
  return h('div', { class: 'tbl-wrap', tabindex: 0, role: 'region', 'aria-label': L(title) },
    h('table', {},
      h('thead', {}, h('tr', {}, headings.map(label => h('th', { scope: 'col' }, L(label))))),
      h('tbody', {}, rows.map(([label, ...cells]) => h('tr', {},
        h('th', { scope: 'row' }, label), cells.map(value => h('td', { class: 'num' }, value)))))));
}

function explanation({ zeroYears, tailYears, zeroReasons }) {
  const inside = zeroYears.join(', '), tail = tailYears.join(', ');
  const reasons = {
    'no-contract': ['No cash flow is locked in.', '没有锁定现金流。'],
    'no-tenor': ['The permitted repayment term is zero.', '允许的还款期限为零。'],
    'in-contract-zero': [
      `Secured cash available for debt service falls to zero during the contract in year(s) ${inside}.`,
      `合同内第 ${inside} 年锁定可偿债现金为零。`,
    ],
    'unsecured-tail': [
      `The current test includes year(s) ${tail} after expiry. Those years have no secured cash flow, so the lowest annual amount is zero.`,
      `原方案考察了合同到期后的第 ${tail} 年。这些年份没有锁定现金流，拉低了整个考察期的年度最低值，使其归零。`,
    ],
    'zero-ceiling': ['The borrowing limit is zero.', '贷款额度上限为零。'],
  };
  return zeroReasons.map(key => L(reasons[key])).join(' ');
}

function ledger(title, plan, comparison) {
  return h('details', {}, h('summary', {}, L(title)), table(title, [
    ['Operating year', '运营年'], ['Secured CFADS', '锁定可偿债现金'], ['Market CFADS', '市场可偿债现金'],
    ['Opening', '期初余额'], ['Interest', '利息'], ['Scheduled principal', '计划还本'],
    ['Balloon', '到期尾款'], ['Closing', '期末余额'], ['DSCR', '偿债覆盖倍数'], ['Cash shortfall', '现金缺口'],
  ], plan.rows.map((row, i) => [
    row.year, money(comparison.securedCfads[i]), money(comparison.marketCfads[i]),
    money(row.opening), money(row.interest), money(row.scheduledPrincipal),
    money(row.maturityRepayment), money(row.closing), ratio(row.dscr), money(row.fundingGap),
  ])));
}

/** Render only for the selected strategy, directly below its unchanged Lab KPIs. */
export function debtComparisonPanel(result, debt, conventions) {
  const comparison = compareProjectDebt(result, debt, conventions);
  const { current, contractOnly, securedYears, rate, warrantyYears, legalYears, life } = comparison;
  const summary = ['Tranche A and annual debt service', 'A 档贷款与逐年偿债'];
  const row = (name, plan) => [
    L(name), plan.trancheA.tenor, ratio(plan.trancheA.dscr), money(plan.trancheA.amount),
    money(plan.trancheB.amount), money(plan.totalDebt), L(plan.ceilingBinds ? ['Yes', '是'] : ['No', '否']),
  ];
  const panel = h('details', { class: 'ix-details', 'data-debt-comparison': '' },
    h('summary', {}, L(summary), ' · ', money(current.trancheA.amount), ' USD/MW',
      current.zeroReasons.length ? ' · ' + explanation(current) : ''),
    h('p', { class: 'note' }, L([
      `Illustrative amounts in USD per installed MW. The comparison caps repayment at the shortest of the secured term (${securedYears} years), warranty (${warrantyYears}), legal limit (${legalYears}) and remaining life (${life}). Both use ${(100 * rate).toFixed(2)}% interest. The original result stays in the case. Only a lender can commit funding.`,
      `金额按每装机 MW 美元列示。对照方案取锁定期（${securedYears} 年）、质保（${warrantyYears} 年）、法定上限（${legalYears} 年）和剩余寿命（${life} 年）中的最短期限。两者均采用 ${(100 * rate).toFixed(2)}% 利率。情景保留原测算结果，对照金额仅作演示，不代表贷款人承诺。`,
    ])),
    table(summary, [
      ['Method', '口径'], ['A window (yr)', 'A 档考察期（年）'], ['A target DSCR', 'A 档目标覆盖倍数'],
      ['A amount', 'A 档金额'], ['B amount', 'B 档金额'], ['Total debt', '合计贷款'], ['Gearing capped', '触及杠杆上限'],
    ], [row(['Current', '原方案'], current), row(['Contract term comparison', '合同期对照'], contractOnly)]),
    h('p', { class: 'cap' }, L([
      'Annual balances cover both tranches. Regular DSCR excludes the balloon. The cash shortfall includes any balloon due after applying operating cash, with equity funding any gap at maturity.',
      '年度余额合计 A、B 两档。日常偿债覆盖倍数不含到期尾款。现金缺口计入尾款并扣除经营现金，到期缺口由股东补足。',
    ])),
    ledger(['Current annual schedule', '原方案逐年明细'], current, comparison));
  if (contractOnly !== current) {
    if (contractOnly.zeroReasons.length) panel.append(h('p', { class: 'note' },
      L(['Tranche A is also zero in the comparison. ', '对照方案 A 档同样为零。']), explanation(contractOnly)));
    panel.append(ledger(['Contract term comparison schedule', '合同期对照逐年明细'], contractOnly, comparison));
  }
  return panel;
}
