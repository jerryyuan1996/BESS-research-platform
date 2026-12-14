import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { markets } from '../markets/registry.js';
import { link } from '../experience/chrome.js';
import { INVESTMENT_LOGICS } from './framework.js';
import { loadMarketOutlook } from './load.js';
import { references } from './references.js';
import './methodology.css';

const evidence = {
  observed: ['Direct evidence', '直接证据'],
  proxy: ['Indirect evidence', '间接证据'],
  gap: ['Evidence gap', '证据缺口'],
  unavailable: ['Unable to load', '未能载入'],
};

export async function renderOutlookMethodology(host) {
  const results = await Promise.allSettled(markets.map(({ manifest }) => loadMarketOutlook(manifest.id)));
  if (!host.isConnected) return;
  const records = results.map(result => result.status === 'fulfilled' ? result.value : null);
  const requested = new URLSearchParams(window.location.search).get('logic');
  let selected = INVESTMENT_LOGICS.find(logic => logic.id === requested) || INVESTMENT_LOGICS[0];
  const heading = h('h3', { id: 'market-question-title' });
  const body = h('tbody');
  const coverage = h('div', { class: 'ds-evidence', role: 'status' });
  function renderRows() {
    heading.textContent = L(selected.title);
    const readings = records.map(record => record?.logics.find(item => item.id === selected.id));
    const status = readings.map(item => item?.status || 'unavailable');
    const strip = h('div', { class: 'ds-share', 'aria-hidden': 'true' });
    const legend = h('div', { class: 'ds-key' });
    for (const [id,label] of Object.entries(evidence)) {
      const count = status.filter(x => x === id).length;
      if (!count && id === 'unavailable') continue;
      if (count) strip.append(h('i', { 'data-proof':id, style:'flex:'+count }));
      legend.append(h('span', { 'data-proof':id }, L(label), ' ', h('b', {}, count)));
    }
    const next = selected.id === 'L4' && status.includes('gap')
      ? ['For markets with gaps, check the project’s actual receipts and full costs before relying on its modelled return.',
          '存在证据缺口的市场，须先核实项目实际回款和全周期成本，再判断模型回报是否可信。']
      : ['Open the indicators to see which figures the source directly supports and where a proxy is used.',
          '展开指标与原文，核对哪些数据有直接依据，哪些采用了间接指标。'];
    coverage.replaceChildren(strip, legend, h('p', {}, L(next)));
    body.replaceChildren(...markets.map(({ manifest }, index) => {
      const row = h('tr', { 'data-conclusion-market': manifest.id }, h('th', { scope: 'row' },
        link('/markets/' + manifest.slug + '#overview', manifest.name)));
      const reading = readings[index];
      row.firstChild.append(h('small', { 'data-proof':status[index] }, L(evidence[status[index]])));
      if (!reading) {
        const retry = h('button', { type: 'button', class: 'compare-retry', onclick: async () => {
          retry.disabled = true;
          try {
            records[index] = await loadMarketOutlook(manifest.id);
            if (host.isConnected) {
              renderRows();
              body.querySelector('[data-conclusion-market="' + manifest.id + '"] a').focus();
            }
          } catch {
            const reload = h('button', { type: 'button', onclick: () => window.location.reload() }, L(['Reload page', '重新载入页面']));
            retry.replaceWith(reload);
            reload.focus();
          }
        } }, L(['Retry this market', '重试该市场']));
        row.append(h('td', {}, L(['This market could not load. ', '该市场暂时无法载入。']), retry));
      } else {
        const record = records[index];
        row.append(h('td', { 'data-conclusion-logic': selected.id },
          h('p', { class: 'compare-conclusion' }, L(reading.reading)),
          h('details', { class: 'compare-indicator' }, h('summary', {}, L(['Indicator and sources', '指标与原文'])),
            h('p', {}, L(reading.metric)), references(record, reading.sourceIds))));
      }
      return row;
    }));
  }
  const picker = h('select', { id: 'market-question', onchange: () => {
    selected = INVESTMENT_LOGICS.find(logic => logic.id === picker.value);
    const url = new URL(window.location.href);
    url.searchParams.set('logic', selected.id);
    url.hash = 'market-conclusions';
    window.history.replaceState(window.history.state, '', url);
    renderRows();
  } }, INVESTMENT_LOGICS.map(logic => h('option', { value: logic.id }, logic.id + ' · ' + L(logic.short))));
  picker.value = selected.id;
  renderRows();
  host.replaceChildren(h('section', { class: 'card market-comparison', 'data-market-conclusions': '' },
    h('div', { class: 'compare-head' },
      h('div', {}, h('h2', {}, L(['Compare investment conclusions', '各市场的投资结论'])),
        h('p', {}, L([`Choose one question to compare all ${markets.length} markets. Select a market to read its full background.`, `选一个问题，横向比较 ${markets.length} 个市场。点市场名可查看该市场的全部七项结论。`]))),
      h('div', { class: 'compare-picker' }, h('label', { for: 'market-question' }, L(['Investment question', '投资问题'])), picker)),
    heading, coverage,
    h('table', { class: 'conclusion-table', 'aria-labelledby': 'market-question-title' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L(['Market', '市场'])), h('th', { scope: 'col' }, L(['Conclusion', '结论'])))), body),
    link('/#investment-logics', ['Read the framework on the homepage', '回到首页查看七个问题'], 'ix-text-link')));
  const anchors = ['#market-conclusions', '#outlook-matrix'];
  if (anchors.includes(window.location.hash)) requestAnimationFrame(() => {
    if (host.isConnected && anchors.includes(window.location.hash)) host.scrollIntoView({ block: 'start' });
  });
}
