import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { siteHeader, siteFooter, link, eyebrow } from './chrome.js';
import { marketSwitcher } from './marketSwitcher.js';
import { draftDecision, draftRatings, deeperEvidence, researchModel } from './researchReview.js';
import { spotSources } from '../markets/_shared/spotEvidence.js';
import { researchOverview } from './researchOverview.js';
import { enhanceMarketGrid } from './marketGrid.js';
import { drawOverviewGrid } from '../markets/_shared/overviewGrid.js';
import { mountMarketReadingNav } from './marketReadingNav.js';
import { offtakeLabel, offtakePanel, unpricedReview } from './offtake/panel.js';
import './marketNight.css';
import './researchProfile.css';

const topics = {
	market: ['Power market', '电力市场'],
	revenue: ['Revenue', '收入机制'],
	grid: ['Grid access', '并网条件'],
	risk: ['Risk checks', '风险核验'],
};

export function renderProfile(container, manifest, profile, grid) {
	const { id, slug, name, currency } = manifest;
	const { sections, review } = profile;
	const sources = { ...profile.sources, ...spotSources(review.kind) };
	const refs = Object.keys(sources);
	const cite = (key) => {
		const ref = sources[key];
		const title = ref.publisher + ' · ' + L(ref.title) + ' · ' + L(ref.date);
		return h('a', { class: 'profile-cite', href: ref.url, target: '_blank', rel: 'noopener noreferrer',
			title, 'aria-label': title }, '[' + (refs.indexOf(key) + 1) + '] ', ref.publisher, ' ↗');
	};
	const heatmap = '/returns?matrix=risk&market=' + id;
	const topic = (s, i) =>
		h(
			'section',
			{ class: 'profile-section', id: s.id },
			h('div', {}, eyebrow('0' + (i + 1) + '   /   ' + L(topics[s.id])), h('h2', {}, L(s.title))),
			h('div', {}, h('p', {}, L(s.body)), h('div', { class: 'profile-refs' }, s.sources.map(cite))),
			h('aside', {}, h('b', {}, L(['What to verify', '核验要点'])), h('p', {}, L(s.check))),
		);
	const chapters = sections.flatMap((s, i) => {
		const section = topic(s, i);
		if (s.id !== 'revenue') return [[s.id, topics[s.id], section]];
		const revenue = h(
			'div',
			{ id: 'revenue-drivers' },
			section,
			offtakePanel(id, ['Single-stream screen · for review', '单项收入测算 · 待审']),
		);
		return [
			[s.id, topics[s.id], revenue],
			['revenue-offtake', offtakeLabel],
			['bankable', ['Financing checks', '融资核验'], unpricedReview(id, true)],
			['model', ['Model', '投资测算'], researchModel(review, cite)],
		];
	});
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
					link('#grid-map', ['Explore the grid ↓', '查看电网分布 ↓'], 'ix-text-link', { 'data-reading-jump': '' }),
					link('#sources', ['Sources ↓', '资料来源 ↓']))),
			h('div', { class: 'ix-market-controls' }, marketSwitcher(manifest))),
		draftDecision(review),
		researchOverview(profile, grid, cite),
		chapters.map(([, , section]) => section),
		draftRatings(review, cite),
		deeperEvidence(review, cite),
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
	const host = main.querySelector('.market-overview-map');
	drawOverviewGrid(host, id);
	enhanceMarketGrid(host);
	mountMarketReadingNav(main, [
		['decision', ['Draft view', '投资建议']], ['overview', ['Market background', '市场背景']],
		['grid-map', ['Grid map', '电网地图']],
		['investment-conclusions', ['Seven conclusions', '七项投资结论']],
		...chapters.map(([key, label]) => [key, label]),
		['ratings', ['Draft grades', '分项评级']],
		['evidence', ['Evidence', '市场证据']],
		['sources', ['Sources', '资料来源']],
	]);
}
