import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { playTitle } from '../governance/playTitle.js';
export { storyRowsFor } from './storyRows.js';

/** The legacy reader uses cards. The market summary uses a compact, selectable list. */
export function renderPlayChoices(rows, selected, tag, onSelect = null) {
	if (onSelect) {
		const many = rows.length > 1;
		return h(
			'section',
			{
				id: 'investment-options',
				class: 'market-options',
				'data-investor': selected.investor || 'infraFund',
				'data-market': selected.id,
				'aria-labelledby': 'case-title',
			},
			h(
				'div',
				{ class: 'market-options-heading' },
				h('h2', { id: 'case-title' }, L(['Investment options', '投资方案'])),
				h('span', {}, L(['All-equity hold IRR', '全股权持有 IRR'])),
			),
			h(
				'div',
				{ class: 'market-options-list' },
				rows.map((row) => {
					const active =
						row.play?.id === selected.play?.id && (!row.supplyCase || row.supplyCase === selected.investment?.usSupply);
					const attributes = many ? { type: 'button', 'aria-pressed': String(active), onclick: () => onSelect(row) } : {};
					return h(
						many ? 'button' : 'div',
						{
							class: 'ic-play-option market-option',
							...attributes,
							'data-play': row.play?.id || 'reference',
							...(row.supplyCase ? { 'data-supply': row.supplyCase } : {}),
						},
						h('span', {}, L(row.title), row.caseLabel ? h('small', {}, L(row.caseLabel)) : null),
						h(
							'strong',
							{ class: 'option-irr' },
							Number.isFinite(row.hold) ? (100 * row.hold).toFixed(2) + '%' : L(['Unpriced', '暂未测算']),
						),
					);
				}),
			),
		);
	}
	return h(
		'section',
		{ class: 'ix-panel ix-play-choices', 'aria-label': L(['Two separate opportunities', '两类独立投资机会']) },
		h('h2', {}, L(['Two separate opportunities', '两类独立投资机会'])),
		h(
			'div',
			{ class: 'ix-dialog-grid', style: '--compare-count:2' },
			rows.map((row) =>
				h(
					'article',
					{ class: 'ix-story-play', 'data-play': row.play.id },
					tag(row),
					h('h3', {}, L(playTitle(row.play, row.stage))),
					row.play.why ? h('p', {}, L(row.play.why)) : null,
					row.play.action?.text ? h('p', {}, L(row.play.action.text)) : null,
				),
			),
		),
		h(
			'p',
			{ class: 'ix-basis-note' },
			L(['Financial case below: ', '下方财务测算对应：']),
			L(playTitle(selected.play, selected.stage)),
		),
	);
}
