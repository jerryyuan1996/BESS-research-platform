import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

// Keep CSS and the evidence reader outside the research engine's Node-importable
// specification layer. A failed import is retryable and never leaves old copy.
export function mountOutlook(host, data) {
  const draw = async () => {
    host.setAttribute('aria-busy', 'true');
    host.replaceChildren(h('p', { role: 'status' }, L(['Loading the current market reading…', '正在载入当前市场判断…'])));
    try {
      const { renderMarketOutlook } = await import('./render.js');
      if (host.isConnected) host.replaceChildren(renderMarketOutlook(data, { compact: true }));
    } catch {
      if (host.isConnected) host.replaceChildren(h('button', { type: 'button', onclick: draw }, L(['Retry current market reading', '重试当前市场判断'])));
    } finally {
      if (host.isConnected) host.setAttribute('aria-busy', 'false');
    }
  };
  draw();
}
