import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link, eyebrow } from './chrome.js';
import { formatPercent } from '../utils/locale.js';

// Keep the comparison on the selected RTB case. An unavailable IRR has no position on the axis.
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

const rate = (value) => (value * 100).toFixed(2) + '%';
const heading = ([base, stress]) => {
	if (!stress)
		return base.gap >= 0 ? ['The base case meets the target', '基准回报达标'] : ['The base case falls short', '基准回报未达标'];
	if (base.gap < 0 && stress.gap < 0) return ['Both cases fall short', '基准与下行情景均未达标'];
	if (base.gap < 0) return ['The base case falls short', '基准回报未达标'];
	if (stress.gap < 0) return ['Only the base case meets the target', '基准回报达标，下行情景跌破目标'];
	return ['Both cases meet the target', '基准与下行情景均达标'];
};

export function returnComparison(row) {
	const i = row.investment;
	const check = returnCheck(i);
	if (!check) return null;
	const scenario = (name, value, entry) => {
		const gap = entry?.gap;
		const direction = !entry ? 'unavailable' : gap >= 0 ? 'above' : 'below';
		return h(
			'div',
			{ class: 'ic-spread-row', 'data-position': direction },
			h('span', {}, L(name)),
			h('strong', {}, entry ? formatPercent(value) : L(['No IRR', '无有效值'])),
			h(
				'span',
				{ class: 'ic-spread-track', 'aria-hidden': 'true' },
				entry ? h('i', { style: 'width:' + entry.width + '%' }) : null,
			),
			h('b', {}, entry ? (gap > 0 ? '+' : '') + (gap * 100).toFixed(2) : '—'),
		);
	};
	return h(
		'section',
		{ class: 'ic-spread', id: 'investment-overview' },
		h(
			'div',
			{},
			eyebrow(['READY TO BUILD · ALL-EQUITY HOLD', '可开工项目 · 全股权持有']),
			h('h2', {}, L(heading(check))),
			link('#downside', ['See the stress assumptions ↓', '查看下行情景假设 ↓'], 'ix-text-link', { 'data-reading-jump': '' }),
		),
		h(
			'div',
			{ class: 'ix-thesis' },
			h(
				'div',
				{ class: 'ic-spread-head' },
				h('span', {}, L(['Scenario', '情景'])),
				h('span', {}, 'IRR'),
				h('span', {}, L(['Target ', '目标 ']), rate(i.test.target)),
				h('span', {}, L(['Gap (pp)', '差额 / 百分点'])),
			),
			scenario(['Base', '基准'], i.holdIRR, check[0]),
			scenario(['Downside', '下行'], i.bearHoldIRR, check[1]),
			h(
				'small',
				{},
				L(
					check[1]
						? [
								'All adverse assumptions apply together. Gaps use unrounded returns.',
								'下行情景同时叠加各项不利条件。差额按未取整的回报计算。',
							]
						: [
								'The downside has no meaningful IRR. Compare after-tax cash in the stress table.',
								'下行情景无法得出有效 IRR，可在压力测试表中对比税后现金流。',
							],
				),
			),
		),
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
