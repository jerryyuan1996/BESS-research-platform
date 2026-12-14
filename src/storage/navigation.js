import { sessionLanguage, rememberLanguage } from '../app/language.js';
import { ORBIT_ROWS } from '../experience/orbitRows.js';
import { products, tabs } from './products.js';
const params = new URLSearchParams(location.search);
export const embedded = window.parent !== window && params.get('embed') === '1';
// Preserve the original teaching examples and their URLs. A regional entry
// can only reuse a price example drawn from that exact market.
const examples = {
	fi: ['fi-fcr', 'fi-frr'],
	nem: ['au-spot'],
	jp_tokyo: ['jp-day-ahead'],
	de: ['de-intraday', 'de-tolling'],
	gb: ['gb-dcl', 'gb-voltage', 'gb-local'],
};
export const strategyId = products.length;
export const lessonsFor = (market) => examples[market.id]?.map((p) => products.indexOf(p)) || [strategyId];
export const desks = ORBIT_ROWS;
const market = desks.find((r) => r.id === params.get('market')) || null;
const requested = products.indexOf(params.get('product'));
const options = market ? lessonsFor(market) : [];
export const selection = {
	market,
	product: market && !options.includes(requested) ? options[0] : Math.max(0, requested),
	scenario: params.get('scenario') ? Number(params.get('scenario')) : null,
	tab: tabs.includes(params.get('tab')) ? tabs.indexOf(params.get('tab')) : 3,
	zh: (['en', 'zh'].includes(params.get('lang')) ? params.get('lang') : sessionLanguage()) === 'zh',
};

if (!embedded && ['zh', 'en'].includes(params.get('lang'))) rememberLanguage(params.get('lang'));
export function updateLocation(tab, zh, product, scenario) {
	const lang = zh ? 'zh' : 'en';
	const url = new URL('/storage.html', location.origin);
	const local = selection.market;
	if (tab !== 3) url.searchParams.set('tab', tabs[tab]);
	else if (products[product]) url.searchParams.set('product', products[product]);
	url.searchParams.set('lang', lang);
	if (local) url.searchParams.set('market', local.id);
	if (tab === 3 && scenario != null) url.searchParams.set('scenario', scenario);
	const home = document.getElementById('home');
	const back = document.getElementById('back');
	if (embedded) {
		home.target = '_blank';
		home.rel = 'noopener';
		home.href = url.href;
		back.textContent = zh ? '新窗口打开 ↗' : 'Full page ↗';
		// The parent already has one history entry. Avoid adding iframe entries.
		return;
	}
	home.href = (local ? '/markets/' + local.slug : '/') + '?lang=' + lang;
	back.textContent = local ? (zh ? '返回市场' : 'Market brief') : zh ? '返回平台' : 'GLOBAL BESS';
	home.setAttribute(
		'aria-label',
		local
			? zh
				? '返回市场投资分析'
				: 'Back to market brief'
			: zh
				? '返回全球储能投资框架'
				: 'Back to the investment framework',
	);
	if (location.href !== url.href) history.replaceState(null, '', url);
}
export function saveLanguage(zh) {
	if (!embedded) rememberLanguage(zh ? 'zh' : 'en');
}
