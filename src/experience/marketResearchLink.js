import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

const ICON = {
	grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21 12 3l4 18"/><path d="M4.5 7h15M6.5 11.5h11M9.6 15.5h4.8"/><path d="M4.5 7v2.2M19.5 7v2.2"/></svg>',
	revenue:
		'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 20v-6M11 20V8M16 20v-9M21 20V4"/></svg>',
};

const READER = {
	grid: {
		title: ['Grid & connection', '电网专题'],
		description: ['Connection rights, regional constraints and settlement', '并网权、区域约束与结算'],
	},
	revenue: {
		kicker: ['Revenue reader', '收入专题'],
		title: ['Explore revenue & design', '收入与设计详解'],
		description: ['Capacity, energy, balancing & storage duration', '容量机制、电能量、辅助服务与储能时长'],
	},
};

/** Each research reader loads when the user opens its card. */
export function marketResearchLink(marketId, kind, open) {
	const copy = READER[kind];
	const title = h('strong', {}, L(copy.title));
	const trigger = h(
		'button',
		{
			type: 'button',
			class: 'market-research-link',
			'data-market-research': kind,
			'data-market': marketId,
			'aria-haspopup': 'dialog',
			onclick: open || (async () => {
				trigger.disabled = true;
				trigger.setAttribute('aria-busy', 'true');
				try {
					const { openMarketResearch } = await import('./marketResearchDialog.js');
					if (trigger.isConnected) openMarketResearch(marketId, kind, trigger);
					title.textContent = L(copy.title);
				} catch {
					title.textContent = L(['Could not load — click to retry', '暂未载入，点击重试']);
				} finally {
					trigger.disabled = false;
					trigger.removeAttribute('aria-busy');
				}
			}),
		},
		h('span', { class: 'market-research-icon', 'aria-hidden': 'true', html: ICON[kind] }),
		h(
			'span',
			{ class: 'market-research-text' },
			copy.kicker ? h('small', { class: 'market-research-kicker' }, L(copy.kicker)) : null,
			title,
			h('small', {}, L(copy.description)),
		),
		h('span', { class: 'market-research-arrow', 'aria-hidden': 'true' }, '→'),
	);
	return trigger;
}
