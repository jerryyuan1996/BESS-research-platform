import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link } from './chrome.js';

export function developerQuotePriorities() {
  return h('section', { class: 'ix-developer-priorities', 'aria-labelledby': 'developer-quote-title' },
    h('h3', { id: 'developer-quote-title' }, L(['Developer pricing priorities', '开发商核价优先级'])),
    h('p', {},
      link('/markets/romania', ['Romania · 4h', '罗马尼亚 · 4小时']), ' · ',
      L([
        'Price first and keep on Watch. Verify firm two-way access and obtain a priced grid and build scope.',
        '优先核价，维持观察。核对确定的双向并网权，并取得有报价的并网与建设范围。',
      ])),
    h('p', {},
      link('/markets/germany', ['Germany · 4h / 6h', '德国 · 4／6小时']), ' · ',
      link('/markets/ireland', ['Ireland · 2h / 4h', '爱尔兰 · 2／4小时']), ' · ',
      L([
        'Alternatives to price at those durations. Confirm feasible dispatch and, where applicable, qualified contract revenues.',
        '按所列时长备选核价。核实可执行调度，以及适用时满足资格条件的合同收入。',
      ])),
    h('p', {},
      link('/markets/caiso', ['California · fully merchant', '加州 · 完全市场化']), ' · ',
      L([
        'Keep on Watch pending enough local dispatch and price evidence for a financeable case.',
        '维持等待，待当地调度和价格证据足以支持可融资的方案。',
      ])),
    h('p', {}, link('/investment-lab#cycle-sensitivity', ['Test cycles and operating limits', '测算循环与运行限制'])));
}
