import {h} from '../utils/dom.js';
import {L} from '../app/i18n.js';
import {spacedCard} from '../components/card.js';
import {navigate} from '../app/router.js';

const labels = {
  observed: ['Public data', '公开观测'],
  derived: ['Calculated metric', '衍生指标'],
  analyst: ['Assumption', '模型假设'],
  view: ['Investment view', '投资判断'],
  methodology: ['Methodology', '方法论'],
};
const authChip = authority => h('span', {class:'ds-auth '+authority}, L(labels[authority]));

export function renderGovernance(main, AUTHORITY){
  const c = spacedCard(
    ['What automation may and may not change', '自动化的权限边界'],
    []);

  c.append(h('p', { class: 'cap' }, L([
    'The model recalculates under approved assumptions. Rules flag threshold crossings. Only the analyst can change an investment call. ',
    '模型按已批准的假设重新计算，规则提示哪些指标越过了阈值。只有分析师可以调整投资判断。',
  ]), h('a', { href: '/changes', onclick: (e) => { e.preventDefault(); navigate('/changes'); } },
    L(['See who made each change and why →', '查看变更人及依据 →']))));

  const rows = [
    [AUTHORITY.OBSERVED, ['Fetched from a public source', '取自公开来源'],
      ['Published automatically after validation', '经校验后自动发布']],
    [AUTHORITY.DERIVED, ['Computed from observed data by a fixed formula', '按固定公式从实测数据计算'],
      ['Published automatically after validation', '经校验后自动发布']],
    [AUTHORITY.ANALYST, ['An assumption a public observation bears on', '有公开观测可参照的假设'],
      ['The system can propose a revision. The analyst decides whether to apply it.', '系统可提出修订建议，由分析师决定是否采用。']],
    [AUTHORITY.VIEW, ['Market ratings, calls, strategies and watchlist entries', '市场评级、投资判断、策略和观察名单'],
      ['Analysts decide. Automated checks and research reports can flag evidence for review.', '由分析师决定。自动检查与研究报告可提示需要复核的证据。']],
    [AUTHORITY.METHODOLOGY, ['Scoring weights, grade anchors, limits, score bands, discount rates', '评分权重、评级锚定标准、限额、评分区间、折现率'],
      ['Human-set only. Automation may not change one and may not even propose it.', '仅由人工设定；自动化不得改动，也不得提出建议']],
  ];

  const t = h('table', { class: 'ds-table' },
    h('thead', {}, h('tr', {},
      h('th', {}, L(['Class', '类别'])),
      h('th', {}, L(['What it covers', '涵盖范围'])),
      h('th', {}, L(['What automation may do', '自动化权限'])))),
    h('tbody', {}, ...rows.map(([a, what, may]) => h('tr', {},
      h('td', {}, authChip(a)),
      h('td', {}, L(what)),
      h('td', {}, L(may))))));

  c.append(h('div', { class: 'ix-table-scroll', tabindex: 0, role: 'region',
    'aria-label': L(['Approval responsibilities', '审批职责']) }, t));
  main.append(c);
}

