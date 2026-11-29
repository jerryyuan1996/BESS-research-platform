import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { connectionOutlookPanel } from './connectionOutlookPanel.js';
import { connectionOutlookFor } from './connectionOutlook.js';

function sourcesList(sources) {
	if (!sources?.length) return null;
	return h(
		'ul',
		{ class: 'grid-research-sources' },
		sources.map(({ label, url }) =>
			h('li', {}, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, L(label), ' ↗')),
		),
	);
}

function gridConnectionPanel({ steps, entry, conditions, entrySources }) {
	return h(
		'div',
		{ class: 'grid-research' },
		h(
			'ol',
			{ class: 'grid-connection-steps' },
			steps.map(({ title, text, sources }) => h('li', {}, h('h4', {}, L(title)), h('p', {}, L(text)), sourcesList(sources))),
		),
		h(
			'section',
			{ class: 'grid-entry', 'data-grid-entry': 'true' },
			h('h4', {}, L(['Suggested entry point', '建议入场点'])),
			h('p', {}, L(entry)),
			h('h5', {}, L(['Conditions and exceptions', '先决条件与例外'])),
			h('p', {}, L(conditions)),
			sourcesList(entrySources),
		),
	);
}

function gridRegionsPanel(regions) {
	return h(
		'div',
		{ class: 'grid-research grid-research-regions' },
		regions.map(({ name, opportunity, limits, sources }) =>
			h(
				'article',
				{ class: 'grid-region' },
				h('h4', {}, L(name)),
				h('h5', {}, L(['Revenue opportunity', '收益机会'])),
				h('p', {}, L(opportunity)),
				h('h5', {}, L(['Where constraints cut revenue', '约束如何侵蚀收益'])),
				h('p', {}, L(limits)),
				sourcesList(sources),
			),
		),
	);
}

function gridSettlementPanel(notes) {
	return h(
		'div',
		{ class: 'grid-research' },
		notes.map(({ title, text, sources }, index) =>
			h(
				'details',
				{ class: 'ix-research-card grid-settlement-detail', ...(index === 0 ? { open: true } : {}) },
				h('summary', {}, L(title)),
				h('p', {}, L(text)),
				sourcesList(sources),
			),
		),
	);
}

export async function gridChapters(market, group, isSa) {
	const { id, timezone } = market.manifest;
	const { grid, settlement } = await loadGrid(id, timezone, isSa);
	const chapters = [
		{ id: 'connection', title: ['Connection process & fees', '并网流程与费用'], render: () => gridConnectionPanel(grid) },
		{
			id: 'regions',
			title: ['Regional opportunities & constraints', '区域机会与约束'],
			render: () => gridRegionsPanel(grid.regions),
		},
	];
	if (group)
		chapters.push({
			id: 'grid',
			group,
			cards: group.cards,
			omitMap: true,
			title: ['Network evidence & upgrades', '电网证据与扩建'],
		});
	if (settlement)
		chapters.push({
			id: 'settlement',
			title: ['Settlement, losses & capture', '结算、线损与捕获率'],
			render: () => gridSettlementPanel(settlement),
		});
	if (!isSa && connectionOutlookFor(id))
		chapters.push({
			id: 'outlook',
			title: ['Connection value', '并网权价值'],
			render: () => connectionOutlookPanel(id),
		});
	return chapters;
}

async function loadGrid(id, timezone, isSa) {
	if (id === 'nem') {
		const { NEM_GRID, SA_DISTRIBUTION_GRID, NEM_SETTLEMENT } = await import('./gridConnectionsNem.js');
		return { grid: isSa ? SA_DISTRIBUTION_GRID : NEM_GRID, settlement: NEM_SETTLEMENT };
	}
	if (timezone?.startsWith('Europe/')) {
		const { EUROPE_GRID } = await import('./gridConnectionsEurope.js');
		return { grid: EUROPE_GRID[id] };
	}
	const { OTHER_GRID } = await import('./gridConnectionsOther.js');
	return { grid: OTHER_GRID[id] };
}
