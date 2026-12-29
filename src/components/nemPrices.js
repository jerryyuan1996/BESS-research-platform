import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

function download(report){
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  h('a', { href: url, download: 'nem-price-opportunities.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function priceDetails(report){
  const title = L(report.title), headers = L(report.headers);
  return h('details', { class: 'nem-prices' },
    h('summary', {}, title),
    h('p', {}, L(report.method)),
    h('div', { class: 'nem-price-scroll', tabindex: 0, role: 'region', 'aria-label': title },
      h('table', { 'aria-label': title },
        h('thead', {}, h('tr', {}, headers.map(label => h('th', { scope: 'col' }, label)))),
        h('tbody', {}, report.rows.map(row => h('tr', { 'data-region': row.region },
          L(row.cells).map((cell, i) => i ? h('td', {}, cell) : h('th', { scope: 'row' }, cell))))))),
    h('button', { type: 'button', class: 'ix-outline', onclick: () => download(report) },
      L(['Download regional data · JSON', '下载分区数据 · JSON'])));
}

/** Keep the observations apart from the historical record and author filters. */
export function nemPricePanel(){
  const host = h('div', { 'aria-busy': 'true' }, L(['Loading NEM prices…', '正在载入 NEM 电价…']));
  import('../briefing/nemPriceData.js').then(({ NEM_PRICES }) => {
    if (!host.isConnected) return;
    if (NEM_PRICES) host.replaceWith(priceDetails(NEM_PRICES));
    else host.remove();
  }).catch(() => {
    host.removeAttribute('aria-busy');
    host.textContent = L(['NEM price data unavailable. Reload to retry.', '暂无法载入 NEM 电价，请刷新重试。']);
  });
  return host;
}
