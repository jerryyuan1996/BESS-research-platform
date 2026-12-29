import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { PUBLIC_READING_CATALOG } from './historyCatalog.js';
import { marketResearchLink } from '../../marketResearchLink.js';
import { publicChapters } from './chapters.js';
import { readingTrigger } from './readingTrigger.js';

// CSS preload callbacks can outlive an overview. Only capture module paths.
const loadGrid = () => import('../../marketGrid.js');
const loadOverviewContext = () => import('../../marketOverviewContext.js');
const loadStoryline = () => import('../../marketCoreStoryline.js');

export function renderPublicOverview(id, { name, open }) {
	const c = PUBLIC_READING_CATALOG[id];
	if (!c) return null;
	/* The one entrance to the guided reading: an obvious card that says what
	   is inside (the reader's own chapter list), not a plain button. */
	const chapters = publicChapters(id, c.historyOnly);
	const trigger = readingTrigger(chapters, () => open(trigger));
	const context = h('div', { class: 'market-overview-context', 'aria-busy': 'true' });
	const section = h(
		'section',
		{
			id: 'overview',
			class: 'public-overview',
			'data-public-market': id,
			'data-version': c.version,
			'data-status': c.status,
			'aria-labelledby': 'public-overview-title',
		},
		h(
			'div',
			{ class: 'public-overview-heading' },
			h('p', { class: 'ix-eyebrow' }, L(name)),
			h('div', { class: 'market-overview-title-row' },
				h('h2', { id: 'public-overview-title' }, L(['Market background', '市场背景'])),
				h('a', { href: '#investment-conclusions', class: 'ix-text-link', 'data-reading-jump': '' },
					L(['Jump to the seven conclusions ↓', '跳到七项投资结论 ↓']))),
		),
		h(
			'div',
			{ class: 'public-overview-grid' },
			h(
				'div',
				{ class: 'public-overview-copy public-core-storyline', 'aria-busy': 'true' },
				h('p', { class: 'ix-caption' }, L(['Loading the core storyline…', '正在载入核心叙事…'])),
			),
			h('aside', { class: 'public-overview-reading' }, trigger, h('p', { class: 'public-status', role: 'status' })),
		),
	);
	{
		section.classList.add('market-overview');
		const heading = section.querySelector('.public-overview-heading');
		const reading = section.querySelector('.public-overview-reading');
		const conclusions = h('div', { class: 'market-overview-conclusions' });
		const left = h(
			'div',
			{ class: 'market-overview-story' },
			section.querySelector('.public-overview-copy'),
		);
		const host = h('div', { class: 'market-overview-map', 'aria-busy': 'true' });
		const load = async () => {
			host.setAttribute('aria-busy', 'true');
			host.replaceChildren(h('p', { class: 'ix-caption' }, L(['Loading the grid map…', '正在载入电网地图…'])));
			try {
				const { mountMarketGrid } = await loadGrid();
				if (host.isConnected) await mountMarketGrid(host, id);
			} catch {
				if (host.isConnected)
					host.replaceChildren(
						h(
							'button',
							{ type: 'button', class: 'ix-button ix-outline', onclick: load },
							L(['Retry grid map', '重试电网地图']),
						),
					);
			} finally {
				host.setAttribute('aria-busy', 'false');
			}
		};
		section.replaceChildren(
			heading,
			left,
			h(
				'div',
				{ class: 'market-overview-geography', id: 'grid-map' },
				h(
					'div',
					{ class: 'market-map-heading' },
					h(
						'div',
						{},
						h('p', { class: 'ix-eyebrow' }, L(['THE GEOGRAPHY OF VALUE', '价值的地理分布'])),
						h('h3', {}, L(name) + ' · ' + L(['Electricity network', '电网'])),
					),
					h('span', { class: 'market-map-hint' }, L(['Select a location to explore', '点击地点，查看影响'])),
				),
				host,
				marketResearchLink(id, 'grid'),
			),
			conclusions, context, reading,
		);
		// The host is connected by the caller before this import resolves.
		load();
		const loadContext = async () => {
			context.setAttribute('aria-busy', 'true');
			context.replaceChildren(h('p', { class: 'ix-caption' }, L(['Loading market context…', '正在载入市场格局…'])));
			try {
				const { mountMarketOverviewContext } = await loadOverviewContext();
				if (context.isConnected) await mountMarketOverviewContext(context, id);
			} catch {
				if (context.isConnected)
					context.replaceChildren(
						h(
							'button',
							{ type: 'button', class: 'ix-button ix-outline', onclick: loadContext },
							L(['Retry market context', '重试市场格局']),
						),
					);
			} finally {
				context.setAttribute('aria-busy', 'false');
			}
		};
		// Both readers use the same cached market payload, with independent retries.
		loadContext();
		const copy = section.querySelector('.public-core-storyline');
		const loadNarrative = async () => {
			copy.setAttribute('aria-busy', 'true');
			try {
				const { mountCoreStoryline } = await loadStoryline();
				if (copy.isConnected) await mountCoreStoryline(copy, id, conclusions);
			} catch {
				if (copy.isConnected)
					copy.replaceChildren(
						h(
							'button',
							{ type: 'button', class: 'ix-button ix-outline', onclick: loadNarrative },
							L(['Retry core storyline', '重试核心叙事']),
						),
					);
			} finally {
				copy.setAttribute('aria-busy', 'false');
			}
		};
		loadNarrative();
	}
	return section;
}
