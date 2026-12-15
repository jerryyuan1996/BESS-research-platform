import { themeButton } from '../app/theme.js';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app, toggleLang, requestRender } from '../app/state.js';
import { navigate } from '../app/router.js';

export function link(href, label, className = '', attrs = {}) {
	return h(
		'a',
		{
			href,
			class: className,
			...attrs,
			onclick: (event) => {
				if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
				if (href.startsWith('#')) return;
				event.preventDefault();
				navigate(href);
				window.scrollTo({ top: 0, behavior: 'instant' });
			},
		},
		L(label),
	);
}
export function eyebrow(text) {
	return h('div', { class: 'ix-eyebrow' }, L(text));
}
export function sectionTitle(kicker, title, sub = null) {
	return h('div', { class: 'ix-section-heading' }, eyebrow(kicker), h('h2', {}, L(title)), sub ? h('p', {}, L(sub)) : null);
}
export function metric(label, value, note = null) {
	return h(
		'div',
		{ class: 'ix-metric' },
		h('span', {}, L(label)),
		h('strong', {}, value),
		note ? h('small', {}, L(note)) : null,
	);
}
export const RESOURCE_TITLES = {
	data: ['Data status', '数据状态'],
	changes: ['Investment decision history', '投资判断变更记录'],
	scout: ['Markets under review', '待研究市场'],
	investmentLab: ['Acquisition price and return target', '收购价格与目标回报'],
	desk: ['Analyst review queue', '待复核事项'],
};

/** Shared frame for the supporting research pages; their content stays local. */
export function resourcePage(container, { page, title = RESOURCE_TITLES[page], sub, kicker, className = '', busy = false }) {
	document.title = `${L(['Global BESS', '全球储能'])} | ${L(title)}`;
	container.classList.add('ix-app');
	const main = h(
		'main',
		{ id: 'ix-main', class: `ix-container ix-secondary ${className}`, 'data-resource': page || '', tabindex: -1, ...(busy ? { 'aria-busy': 'true' } : {}) },
		h(
			'div',
			{ class: 'ix-secondary-intro' },
			kicker ? eyebrow(kicker) : null,
			h('h1', { tabindex: -1 }, L(title)),
			sub ? h('p', {}, L(sub)) : null,
		),
	);
	container.append(siteHeader(page), main, siteFooter());
	return main;
}
export function marketPlaySearch() {
	return new URLSearchParams(location.search).get('play') === 'nem-sub5' ? '?play=nem-sub5' : '';
}
export function siteHeader(active = 'home', atlasMenu = null) {
	const marketPath = active === 'market' ? window.location.pathname.split('/').slice(0, 3).join('/') : '/returns';
	const nav = h(
		'nav',
		{ class: 'ix-nav', id: 'ix-primary-nav', 'aria-label': L(['Main navigation', '主导航']) },
		link(
			'/',
			['Market atlas', '全球地图'],
			active === 'home' ? 'is-active' : '',
			active === 'home' ? { 'aria-current': 'page' } : {},
		),
		link('/briefing', ['Investment brief', '投资简报'], active === 'briefing' ? 'is-active' : '',
			active === 'briefing' ? { 'aria-current': 'page' } : {}),
		link(
			'/returns',
			['Global markets', '全球市场'],
			active === 'returns' ? 'is-active' : '',
			active === 'returns' ? { 'aria-current': 'page' } : {},
		),
		active === 'market' ? link(
			marketPath + marketPlaySearch(),
			['Market intelligence', '市场详情'],
			'is-active',
			{ 'aria-current': 'page' },
		) : null,
		link(
			active === 'market' ? marketPath + '/policy' : '/policy',
			['Policy & industry intelligence', '政策与行业情报'],
			active === 'policy' ? 'is-active' : '',
			active === 'policy' ? { 'aria-current': 'page' } : {},
		),
		link('/investment-lab', ['Acquisition pricing','收购定价'], active === 'investmentLab' ? 'is-active' : '',
			active === 'investmentLab' ? { 'aria-current': 'page' } : {}),
	);
	const toggle = h(
		'button',
		{
			class: 'ix-menu-toggle',
			type: 'button',
			'aria-label': L(['Toggle navigation', '展开导航']),
			'aria-expanded': 'false',
			'aria-controls': 'ix-primary-nav',
			onclick: () => {
				const open = toggle.getAttribute('aria-expanded') !== 'true';
				toggle.setAttribute('aria-expanded', String(open));
				nav.classList.toggle('is-open', open);
				if (open) nav.querySelector('a').focus();
			},
		},
		'☰',
	);
	return h(
		'header',
		{
			class: 'ix-header',
			onkeydown: event => {
				if (!nav.classList.contains('is-open')) return;
				if (event.key === 'Escape') {
					nav.classList.remove('is-open');
					toggle.setAttribute('aria-expanded', 'false');
					toggle.focus();
				} else if (event.key === 'Tab' && event.shiftKey && event.target === nav.firstElementChild) {
					event.preventDefault();
					toggle.focus();
				}
			},
			onfocusout: event => {
				if (event.currentTarget.contains(event.relatedTarget)) return;
				nav.classList.remove('is-open');
				toggle.setAttribute('aria-expanded', 'false');
			},
		},
		link('#ix-main', ['Skip to content', '跳到正文'], 'ix-skip'),
		h(
			'div',
			{ class: 'ix-header-inner' },
			link('/', 'GLOBAL BESS', 'ix-brand'),
			nav,
			h(
				'div',
				{ class: 'ix-header-actions' },
				atlasMenu ?? themeButton(app.lang),
				h(
					'button',
					{
						class: 'ix-language',
						type: 'button',
						'aria-label': L(['Switch to Chinese', '切换到英文']),
						onclick: () => {
							toggleLang();
							requestRender({ focus: 'language' });
						},
					},
					app.lang === 'zh' ? 'EN' : '中文',
				),
				toggle,
			),
		),
	);
}
export function siteFooter(marketId) {
	return h(
		'footer',
		{ class: 'ix-footer' },
		h(
			'div',
			{ class: 'ix-container ix-footer-inner' },
			h(
				'div',
				{},
				link('/', 'GLOBAL BESS', 'ix-brand'),
				h('p', {}, L(['Battery storage investment research', '电池储能基础设施投资研究'])),
        h('a', { class:'orbit-origin', href:'https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/', target:'_blank', rel:'noopener noreferrer'},'NASA Earth Observatory · Black Marble 2016 ↗'),
        h('a',{class:'orbit-origin',href:'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/',target:'_blank',rel:'noopener noreferrer'},'NASA Earth Observatory · Reto Stöckli · Blue Marble Next Generation ↗'),
        h('div',{class:'orbit-origin'},h('a',{href:'https://science.nasa.gov/earth/earth-observatory/the-blue-marble-2181/',target:'_blank',rel:'noopener noreferrer'},'NASA GSFC · Reto Stöckli · Blue Marble ↗'), ' · ',
          h('a',{href:'https://www.naturalearthdata.com/about/terms-of-use/',target:'_blank',rel:'noopener noreferrer'},'Natural Earth ↗')),
			),
			h(
				'nav',
				{ 'aria-label': L(['Research resources', '研究资源']) },
				link('/returns', ['Global comparison', '全球比较']),
				h('a', { href: '/storage.html?lang=' + app.lang + (marketId ? '&market=' + encodeURIComponent(marketId) : '') }, L(marketId ? ['Trading simulator', '储能交易模拟'] : ['Storage markets in 3D', '储能交易 3D 演示'])),
				link('/data', ['Data & methodology', '数据与方法']),
				link('/policy', ['Policy & industry intelligence', '政策与行业情报']),
				link('/changes', ['View changes', '观点变更']),
				link('/investment-lab', ['Acquisition pricing', '收购定价']),
				link('/scout', ['Watchlist', '观察名单']),
				link('/desk', ['Analyst desk', '分析台']),
			),
			link('#ix-main', ['Back to top ↑', '返回顶部 ↑'], 'ix-text-link'),
		),
	);
}
