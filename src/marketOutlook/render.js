import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link } from '../experience/chrome.js';
import { INVESTMENT_LOGICS } from './framework.js';
import './outlook.css';

export function renderMarketConclusions(data) {
  return h('section', { class: 'outlook-conclusions', 'data-conclusions-market': data.marketId },
    h('h3', {}, L(['Seven investment conclusions', '七个投资结论'])),
    h('dl', { class: 'outlook-findings' }, data.logics.map((logic, index) =>
      h('div', { class: 'outlook-finding', 'data-outlook-logic': logic.id },
        h('dt', {}, h('span', { class: 'finding-id' }, logic.id), h('strong', {}, L(INVESTMENT_LOGICS[index].short))),
        h('dd', {}, L(logic.reading))))),
    h('div', { class: 'outlook-implications' },
      h('div', {}, h('h4', {}, L(['Before setting a price', '给项目出价前'])), h('p', {}, L(data.investmentMeaning))),
      h('div', {}, h('h4', {}, L(['What would change the outlook', '什么变化会影响判断'])), h('p', {}, L(data.whatWouldChange)))));
}

export function renderMarketOutlook(data, { compact = false, includeConclusions = true } = {}) {
  const section = h('section', {
    class: 'market-outlook' + (compact ? ' is-compact' : ''),
    'data-outlook-market': data.marketId, 'data-outlook-asof': data.asOf,
  },
    h('div', { class: 'outlook-meta' }, h('span', {}, L(['Market snapshot', '当前市场'])),
      h('time', { datetime: data.asOf }, L(['As of ', '截至 ']) + data.asOf)),
    h('h3', { class: 'outlook-headline' }, L(data.headline)),
    h('p', { class: 'outlook-stage' }, L(data.stage)),
    h('p', { class: 'outlook-summary' }, L(data.summary)),
    h('div', { class: 'outlook-demand' }, h('h4', {}, L(data.horizon) + ' · ' + L(['Demand outlook', '需求展望'])), h('p', {}, L(data.demandOutlook))));
  if (includeConclusions) section.append(renderMarketConclusions(data));
  return section;
}

export function renderBriefingOutlook(data, href) {
  return h('aside', { class: 'briefing-outlook', 'data-briefing-outlook': data.marketId },
    h('p', { class: 'ix-eyebrow' }, L(['Market background', '市场背景'])),
    h('h3', {}, L(data.headline)), h('p', {}, L(data.demandOutlook)),
    h('div', {}, h('time', { datetime: data.asOf }, data.asOf), link(href + '#investment-conclusions', ['Read the seven conclusions', '查看七个投资结论'], 'ix-text-link')));
}
