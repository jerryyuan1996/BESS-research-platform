import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { siteHeader, siteFooter, link, eyebrow } from './chrome.js';
import { marketSwitcher } from './marketSwitcher.js';
import './marketNight.css';
import './researchProfile.css';

const topics = {
	market: ['Power market', '电力市场'],
	revenue: ['Revenue', '收入机制'],
	grid: ['Grid access', '并网条件'],
	risk: ['Risk checks', '风险核验'],
};

export function renderProfile(container, manifest, profile) {
	const { id, slug, name, currency } = manifest;
	const { metrics, sections, sources } = profile;
	const refs = Object.keys(sources);
	const cite = (key) => {
		const ref = sources[key];
		const title = ref.publisher + ' · ' + L(ref.title) + ' · ' + L(ref.date);
		return h('a', { class: 'profile-cite', href: ref.url, target: '_blank', rel: 'noopener noreferrer',
			title, 'aria-label': title }, '[' + (refs.indexOf(key) + 1) + '] ', ref.publisher, ' ↗');
	};
	const heatmap = '/returns?matrix=risk&market=' + id;
	const main = h('main', { id: 'ix-main', class: 'ix-container ix-market-page research-profile', tabindex: -1, 'data-profile': id },
		h('nav', { class: 'ix-breadcrumb', 'aria-label': L(['Breadcrumb', '面包屑导航']) },
			link('/returns', ['Global markets', '全球市场']), ' / ', link(heatmap, ['Risk heatmap', '风险热力图']), ' / ', L(name)),
		h('section', { class: 'ix-market-intro' },
			h('img', { class: 'profile-map', alt: '', src: '/country-maps/' + slug + '.svg' }),
			h('div', { class: 'market-masthead' },
				eyebrow([currency + '   /   MARKET RESEARCH', currency + '   /   市场研究']),
				h('h1', {}, L(name)),
				h('div', { class: 'market-locations' },
					link('/?orbit=' + id, ['Locate on globe ↗', '在地球上定位 ↗'], 'market-orbit-link'),
					link('#sources', ['Sources ↓', '资料来源 ↓']))),
			h('div', { class: 'ix-market-controls' }, marketSwitcher(manifest))),
		h('section', { class: 'profile-summary', id: 'overview' },
			h('h2', {}, L(profile.headline)), h('p', {}, L(profile.summary)),
			h('div', { class: 'profile-metrics' }, metrics.map(item =>
				h('div', {}, h('strong', {}, L(item.value)), h('b', {}, L(item.label)),
					h('small', {}, L(item.period)), cite(item.source)))),
			h('p', { class: 'profile-scope' }, L([
				'Market rules and observed data only. Project costs and contracted payments remain unverified, so this market is outside the IRR comparison.',
				'本页展示市场规则和公开数据。项目成本与合同收入尚待核实，暂不纳入 IRR 排名。',
			]))),
		h('nav', { class: 'profile-topics', 'aria-label': L(['Research sections', '研究章节']) },
			sections.map(s => link('#' + s.id, topics[s.id]))),
		sections.map((s, i) => h('section', { class: 'profile-section', id: s.id },
			h('div', {}, eyebrow('0' + (i + 1) + '   /   ' + L(topics[s.id])), h('h2', {}, L(s.title))),
			h('div', {}, h('p', {}, L(s.body)), h('div', { class: 'profile-refs' }, s.sources.map(cite))),
			h('aside', {}, h('b', {}, L(['What to verify', '核验要点'])), h('p', {}, L(s.check))))),
		h('section', { id: 'sources', class: 'profile-sources' }, h('h2', {}, L(['Sources', '资料来源'])),
			h('ol', {}, refs.map(key => {
				const ref = sources[key];
				return h('li', {}, h('a', { href: ref.url, target: '_blank', rel: 'noopener noreferrer' },
					ref.publisher, ' · ', L(ref.title), ' ↗'), h('small', {}, L(ref.date)));
			}))),
		h('div', { class: 'ix-actions' }, link(heatmap, ['Compare market risks ↗', '比较市场风险 ↗'], 'ix-button'),
			link('/markets/' + slug + '/policy', ['Market intelligence ↗', '政策与行业情报 ↗'], 'ix-text-link')));
	container.classList.add('ix-app');
	container.append(siteHeader('market'), main, siteFooter());
	const target = location.hash.slice(1);
	if (['overview', 'sources', ...Object.keys(topics)].includes(target)) {
		const section = main.querySelector('#' + target);
		section.setAttribute('data-route-focus', '');
		requestAnimationFrame(() => section.isConnected && section.scrollIntoView({ block: 'start' }));
	}
}
