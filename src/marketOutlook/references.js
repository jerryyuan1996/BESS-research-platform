import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

export function sourceLink(source) {
  return h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' },
    source.publisher + ' · ' + L(source.title));
}

export function references(data, ids = []) {
  const sources = ids.map(id => data.sources[id]).filter(Boolean);
  if (!sources.length) return null;
  return h('ul', { class: 'outlook-refs', 'aria-label': L(['Sources', '来源']) },
    sources.map(source => h('li', {}, sourceLink(source))));
}
