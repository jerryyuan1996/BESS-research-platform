import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { publicChapters } from './story/public/chapters.js';
import { readingTrigger } from './story/public/readingTrigger.js';
import { marketResearchLink } from './marketResearchLink.js';
import { researchOutlook } from '../markets/_shared/researchOutlook.js';
import { renderMarketConclusions } from '../marketOutlook/render.js';
import { eyebrow, link } from './chrome.js';
import './story/public/overview.css';

function source(url, publisher) {
	return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', class: 'profile-cite' }, L(publisher), ' ↗');
}

function guide(profile, grid, cite) {
	const { review, sections } = profile;
	const chapters = publicChapters(profile.id);
	const body = h('article', { tabindex: -1, 'aria-live': 'polite' });
	const section = (s) => h('div', {}, h('h4', {}, L(s.title)), h('p', {}, L(s.body)),
		h('p', {}, L(s.check)), h('div', { class: 'profile-refs' }, s.sources.map(cite)));
	const period = (key) => {
		const record = grid.periods[key];
		const items = [...grid.routes, ...grid.points].filter(item => item.periods.includes(key));
		return h('div', {}, eyebrow(record.label), h('h4', {}, L(record.kicker)), h('p', {}, L(record.thesis)),
			h('p', {}, L(record.implication)), source(grid.sourceUrl, grid.source),
			items.map(item => h('details', {}, h('summary', {}, L(item.name)),
				h('p', {}, L(item.factsByPeriod?.[key]?.note || item.note)), h('p', {}, L(item.investor)),
				source(item.sourceUrl, item.source))));
	};
	const chapterBody = {
		history: () => [period('past')],
		overview: () => [section(sections[0]), ...grid.overview.map(fact)],
		system: () => [period('current'), section(sections[2])],
		mechanism: () => [section(sections[1]), h('h4', {}, L(review.product)), h('p', {}, L(review.basis)),
			h('div', { class: 'profile-refs' }, review.refs.map(cite)), h('p', {}, L(review.upgrade))],
		research: () => [section(sections[3]), period('future'), h('h4', {}, L(['When to stop', '何时停止推进'])),
			h('p', {}, L(review.stop))],
	};
	const buttons = chapters.map(([key, title], i) => h('button', {
		type: 'button', 'data-chapter': key, onclick: () => select(i),
	}, i + 1 + ' · ' + L(title)));
	function select(index) {
		const [key, title] = chapters[index];
		buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
		body.replaceChildren(h('h3', {}, L(title)), ...chapterBody[key]());
		body.scrollTop = 0;
		body.focus({ preventScroll: true });
	}
	const dialog = h('dialog', { class: 'research-guide', 'aria-labelledby': 'guide-title' },
		h('header', {}, h('h2', { id: 'guide-title' }, L(profile.name), ' · ', L(['Guided reading', '市场导读'])),
			h('button', { type: 'button', onclick: () => dialog.close() }, L(['Close ×', '关闭 ×']))),
		h('nav', { 'aria-label': L(['Chapters', '章节']) }, buttons), body);
	function open(key) {
		dialog.showModal();
		select(chapters.findIndex(([id]) => id === key));
	}
	return {
		reading: h('aside', { class: 'public-overview-reading' }, readingTrigger(chapters, () => open('history')), dialog),
		gridLink: marketResearchLink(profile.id, 'grid', () => open('system')),
	};
}

function fact({ title, body, publisher, url }) {
	return h('div', { class: 'research-fact' }, h('h4', {}, L(title)), h('p', {}, L(body)), source(url, publisher));
}

export function researchOverview(profile, grid, cite) {
	const { name, id, metrics } = profile;
	const conclusions = renderMarketConclusions(researchOutlook(profile, grid));
	const { reading, gridLink } = guide(profile, grid, cite);
	return h('section', { id: 'overview', class: 'public-overview market-overview', 'data-public-market': id },
		h('div', { class: 'public-overview-heading' },
			eyebrow(name), h('div', { class: 'market-overview-title-row' },
				h('h2', {}, L(['Market background', '市场背景'])),
				link('#investment-conclusions', ['Jump to the seven conclusions ↓', '跳到七项投资结论 ↓'],
					'ix-text-link', { 'data-reading-jump': '' }))),
		h('div', { class: 'market-overview-story' },
			h('div', { class: 'public-overview-copy public-core-storyline', 'aria-busy': 'false', 'data-storyline-market': id },
				h('h3', { class: 'outlook-headline' }, L(profile.headline)), h('p', { class: 'outlook-summary' }, L(profile.summary))),
			h('div', { class: 'profile-metrics' }, metrics.map(item =>
				h('div', {}, h('strong', {}, L(item.value)), h('b', {}, L(item.label)),
					h('small', {}, L(item.period)), cite(item.source))))),
		h('div', { class: 'market-overview-geography', id: 'grid-map' },
			h('div', { class: 'market-map-heading' },
				h('div', {}, eyebrow(['THE GEOGRAPHY OF VALUE', '价值的地理分布']), h('h3', {}, L(grid.title))),
				h('span', { class: 'market-map-hint' }, L(['Select a location to explore', '点击地点，查看影响']))),
			h('div', { class: 'market-overview-map', 'data-grid-market': id, 'aria-busy': 'false' }), gridLink),
		h('div', { class: 'market-overview-context', 'aria-busy': 'false' },
			h('div', { class: 'market-context-card' }, fact(grid.overview[0]),
				grid.overview.slice(1).map(item => h('details', { class: 'market-context-analysis' },
					h('summary', {}, L(item.title)), h('p', {}, L(item.body)), source(item.url, item.publisher))))),
		reading,
		h('div', { id: 'investment-conclusions', class: 'market-overview-conclusions' },
			eyebrow(['DRAFT · DEFAULT SCREEN · OUTSIDE PORTFOLIO RANKINGS', '待审观点 · 默认测算 · 不计入组合排名']),
			conclusions));
}
