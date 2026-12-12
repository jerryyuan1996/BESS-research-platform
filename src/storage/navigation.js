import { LS } from '../utils/storage.js';
import { products, tabs } from './products.js';
const params = new URLSearchParams(location.search);
export const embedded = window.parent !== window && params.get('embed') === '1';
export const selection = {
	product: Math.max(0, products.indexOf(params.get('product'))),
	tab: tabs.includes(params.get('tab')) ? tabs.indexOf(params.get('tab')) : 3,
	zh: (params.get('lang') || LS.get('hub_lang')) === 'zh',
};

export function updateLocation(tab, zh, product) {
	const lang = zh ? 'zh' : 'en';
	const url = new URL('/storage.html', location.origin);
	if (tab === 3) url.searchParams.set('product', products[product]);
	else url.searchParams.set('tab', tabs[tab]);
	url.searchParams.set('lang', lang);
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
	back.textContent = zh ? '返回平台' : 'GLOBAL BESS';
	home.setAttribute('aria-label', zh ? '返回全球储能投资框架' : 'Back to the investment framework');
	if (location.href !== url.href) history.replaceState(null, '', url);
}
export function saveLanguage(zh) {
	if (!embedded) LS.set('hub_lang', zh ? 'zh' : 'en');
}
