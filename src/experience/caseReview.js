import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
export function returnCheck(investment) {
	const { holdIRR: base, bearHoldIRR: stress, test } = investment || {};
	const target = test?.target;
	if (!Number.isFinite(base) || !Number.isFinite(target)) return null;
	const scenarios = [base, stress].map((value) => (Number.isFinite(value) ? value - target : null));
	const range = Math.max(...scenarios.map((gap) => Math.abs(gap ?? 0)));
	return scenarios.map((gap) =>
		gap === null
			? null
			: {
					gap,
					width: range ? (50 * Math.abs(gap)) / range : 0,
				},
	);
}

const labels = {
	official: ['Official releases and data', '官方发布与数据'],
	draft: ['Drafts and consultations', '草案与征求意见稿'],
	other: ['Other public references', '其他公开参考资料'],
	check: ['Evidence gaps and items to verify', '证据缺口与待核实事项'],
};

export function sourceGroup(provenance) {
	if (provenance?.verification !== 'verified' || provenance.availability !== 'public') return 'check';
	if (provenance.publication !== 'final') return 'draft';
	return provenance.authority === 'official' ? 'official' : 'other';
}

export function evidenceRegister(sources) {
	const groups = Object.entries(labels).map(([id, label]) => {
		const items = sources.filter(([, s]) => sourceGroup(s.provenance) === id);
		if (!items.length) return null;
		return h(
			'details',
			{ class: 'ix-details ix-source-list', 'data-evidence-group': id },
			h('summary', {}, L(label), ' · ', items.length),
			id === 'check'
				? h(
						'p',
						{ class: 'ix-caption' },
						L([
							'Use these links to investigate open questions. The cited pages may omit the terms needed for pricing.',
							'这些链接可用于追查未决问题。报价所需条款仍须另行核实。',
						]),
					)
				: null,
			items.map(([key, source]) =>
				h(
					'a',
					{ href: source.url, target: '_blank', rel: 'noopener noreferrer' },
					h('span', {}, L(source.file || source.title || key)),
					h('small', {}, L(source.status), source.date ? ' · ' + source.date : ''),
					h('span', { 'aria-hidden': 'true' }, '↗'),
				),
			),
		);
	});
	return h('div', { class: 'ic-sources' }, groups);
}
