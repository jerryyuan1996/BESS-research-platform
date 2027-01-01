import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { money, pct, returnPct, share, finite } from './model.js';
import { link, metric } from './chrome.js';
import { STAGE_LABEL } from '../acquisition/parameters.js';
import { gateLabel } from './labels.js';
import { commitmentGates } from './traceability.js';
import { decisionStrip } from './decisionStrip.js';
import { fixedSupportLabel } from '../acquisition/floorTrial.js';

export const margin = (row, basis = 'hold') => {
	const target = basis === 'levered' ? row.econ.test?.leveredTarget : row.econ.test?.target;
	return finite(row.econ[basis]) && finite(target) ? row.econ[basis] - target : null;
};
export const marginText = (row, basis = 'hold') => {
	const d = margin(row, basis);
	return d == null
		? ['Not assessed', '未检验']
		: [
				(d >= 0 ? '+' : '') + (d * 100).toFixed(2) + ' pp vs target' + (d >= 0 && d < 0.005 ? ' · thin margin' : ''),
				(d === 0 ? '与目标持平' : (d > 0 ? '高于目标 ' : '低于目标 ') + Math.abs(d * 100).toFixed(2) + ' 个百分点') + (d > 0 && d < 0.005 ? ' · 余量较小' : ''),
			];
};
export function availability(row) {
	if (row.market.comparison.researchOnly) return row.market.comparison.refinement.currentUpdate;
	return row.market.comparison.engineReady === false
		? [
				'The contracted payment is unpublished. To estimate a return, check the fee schedule, payment formula and availability requirements in the storage services agreement (SSA).',
				'储能服务协议（SSA）的费率尚未公开。取得费率、付款公式及可用率要求后，才能测算回报。',
			]
		: ['Reference case. Verify the project documents before pricing.', '参考投资情景；项目文件仍待核验。'];
}
export function currentThesis(row) {
	const i = row.investment;
	if (!i) return availability(row);
	return [
		'The current ' +
			i.hours +
			'h RTB reference case returns ' +
			returnPct(i.holdIRR) +
			' all-equity over ' +
			i.lifeYears +
			' operating years, nominal after project tax. Modelled first-year fixed revenue is ' +
			share(i.secured) +
			' for a ' +
			i.securedYears +
			'-year contract assumption.',
		'按' +
			i.hours +
			'小时可开工方案测算，' +
			i.lifeYears +
			'年运营期内，全股权持有的税后名义回报为' +
			returnPct(i.holdIRR) +
			'。模型假设首年固定收入占比为' +
			share(i.secured) +
			'，合同期限为' +
			i.securedYears +
			'年。',
	];
}
export function basisNote(row) {
	const i = row.investment;
	return h(
		'p',
		{ class: 'ix-basis-note' },
		L(
			i
				? [
						'The model starts at acquisition of the ready-to-build project (RTB) · ' +
							i.lifeYears +
							' operating years · nominal after project tax · project-rights price ' +
							money(i.purchasePricePerMW, i.currency) +
							'/MW. Construction costs are additional. Recommended entry · ' +
							L(
								STAGE_LABEL[row.stage] ||
									(row.stage === 'co-invest' ? ['Co-investment', '共同投资'] : null) || ['Research', '研究中'],
							) +
							'.',
						'从具备开工条件（RTB）时收购项目算起 · ' +
							i.lifeYears +
							' 年运营期 · 项目税后名义回报 · 项目权收购价 ' +
							money(i.purchasePricePerMW, i.currency) +
							'/MW，另计建设成本。建议投资方式为' +
							L(
								STAGE_LABEL[row.stage] ||
									(row.stage === 'co-invest' ? ['Co-investment', '共同投资'] : null) || ['Research', '研究中'],
							) +
							'。',
					]
				: availability(row),
		),
	);
}
export function decisionReasons(row, compact = false) {
	const d = row.decision || {},
		box = h('div', { class: 'ix-decision-reasons' });
	if (d.reason) box.append(h('p', {}, h('strong', {}, L(['Why this ranks here · ', '排序依据 · '])), L(d.reason)));
	const gates = commitmentGates(row).slice(0, compact ? 1 : 3);
	if (gates.length)
		box.append(
			h(
				'p',
				{},
				h('strong', {}, L(['Before committing: ', '投入前必须核查：'])),
				gates.map((g) => L(Array.isArray(g) ? g : gateLabel(g))).join(' · '),
			),
		);
	if (!compact && d.counterpoint)
		box.append(h('p', {}, h('strong', {}, L(['What could go wrong · ', '主要风险 · '])), L(d.counterpoint)));
	if (!compact)
		box.append(
			h(
				'small',
				{},
				L(['Last reviewed · ', '上次复核 · ']),
				d.asOf || '—',
				' · ',
				L(['Next review · ', '下次复核 · ']),
				d.reviewBy || '—',
			),
		);
	return box;
}
export function decisionPanel(row, presentation) {
	const i = row.investment;
	const panel = h(
		'section',
		{ class: 'ix-panel ix-decision-panel ic-decision-panel', id: 'decision' },
		h('h2', {}, L(['What the fund would do', '基金如何判断'])),
	);
  panel.append(decisionStrip(row), presentation.identity(row));
	if (i) panel.append(presentation.metrics(row, marginText(row)));
	else panel.append(h('p', { role: 'status' }, L(availability(row))));
	return panel;
}
export function contractEvidence(row) {
	const i = row.investment,
		c = row.market.comparison.refinement?.contractRisk;
	if (!i) return null;
	return h(
		'details',
		{ class: 'ix-details ix-contract-evidence' },
		h(
			'summary',
			{},
			L([
				'Modelled fixed revenue ' + share(i.secured) + ' · project contract not verified',
				'模型固定收入' + share(i.secured) + ' · 项目合同未核验',
			]),
		),
		h(
			'p',
			{},
			L([
				'Mechanism eligibility and a model assumption do not prove an executed project contract.',
				'市场机制适用与模型假设不代表已核验的项目合同。',
			]),
		),
		h(
			'dl',
			{ class: 'ix-project-facts' },
			...[
				[['Model contract tenor', '模型合同期限'], i.securedYears + L([' years', '年'])],
				[['Counterparty reference', '交易对手参考'], c?.counterparty ? L(c.counterparty) : '—'],
				[['Contract indexation to verify', '须核验的合同指数化'], c?.indexation ? L(c.indexation) : '—'],
			].map(([k, v]) => h('div', {}, h('dt', {}, L(k)), h('dd', {}, v))),
		),
		h(
			'p',
			{},
			L(['Comparison assumption: ', '比较模型假设：']),
			i.revenueSupport
				? L(fixedSupportLabel)
				: i.securedIndexation === 'fixed'
					? L(['fixed nominal contract revenue', '合同收入名义固定'])
					: L(['indexed contract revenue; verify actual terms', '合同收入按模型指数化，须核验实际条款']),
			' · ',
			L(['Model inflation: ', '模型通胀：']),
			pct(i.inflationRate),
			h('br'),
			L([
				'Verify tenor, caps, availability deductions, termination and lender acceptance before calling cash bankable.',
				'将现金流认定为可融资前，核验期限、上限、可用率扣款、终止及贷款人接受度。',
			]),
		),
	);
}
