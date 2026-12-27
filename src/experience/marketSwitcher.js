import { publicMarkets } from '../markets/registry.js';
import { L } from '../app/i18n.js';
import { h } from '../utils/dom.js';
import { link } from './chrome.js';

export function marketSwitcher(current) {
	const select = h('select', {
		'aria-label': L(['Switch market', '切换市场']),
		onchange: () => link('/markets/' + select.value, '').click(),
	}, publicMarkets.map(({ manifest }) =>
		h('option', { value: manifest.slug }, manifest.id === current.id
			? L(['Switch · ', '切换 · ']) + L(manifest.shortName || manifest.name)
			: L(manifest.name)),
	));
	select.value = current.slug;
	return select;
}
