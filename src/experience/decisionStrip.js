import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { CALLS, money, returnPct } from './model.js';
import { RATE_SNAPSHOT } from '../acquisition/parameters.js';
import { fundAction, fundReview } from './fundReading.js';
import { interestLevels, marketFocus } from '../briefing/marketFocus.js';
import { decisionTrace, situationalQualifier, QUALIFIER_LABEL, DEBT_LABEL, statedPrice } from './traceability.js';

export function callTag(row) {
	const qualifier = situationalQualifier(row);
	return h(
		'span',
		{ class: `ix-tag ${row.call}${qualifier ? ' ix-qualified-' + qualifier : ''}`, 'data-call': row.call },
		h('span', {}, L(CALLS[row.call] || CALLS.research)),
		qualifier
			? h('span', { class: 'ix-call-qualifier', 'data-qualifier': qualifier }, ' · ', L(QUALIFIER_LABEL[qualifier]))
			: null,
	);
}
const rate = (value) => (Number.isFinite(value) ? ((Math.abs(value) < 1e-12 ? 0 : value) * 100).toFixed(2) + '%' : '—');
const evidenceLabel = { strong: ['Strong', '充分'], fair: ['Fair', '尚可'], thin: ['Thin', '有限'] };

export function hurdleSummary(row) {
  const i=row.investment;
  if (row.market.comparison.researchOnly) return h('p',{class:'ix-unpriced'},L(['Research only · return pending','研究阶段 · 暂未测算回报']));
  if (!Number.isFinite(i?.test?.target)) return h('p',{class:'ix-unpriced'},L(['Awaiting payment terms','待核实付费条件']));
  const op=i.operatingPurchase;
  const delta=(i.holdIRR-i.test.target)*100;
  const gap=Number.isFinite(i.holdIRR) ? (delta>=0?'+':'')+delta.toFixed(2)+L([' pp',' 个百分点']) : '—';
  const showParts = (parts) => {
    if (!parts) return null;
    const source = RATE_SNAPSHOT[i.currency];
    return h('small',{class:'ix-target-build-up'},
      h('span',{},L(['Base rate','基准利率']),' ',rate(parts.government)),' + ',
      h('span',{},L(['Stage','阶段加点']),' ',rate(parts.investorStage)),' + ',
      h('span',{},L(['Market exposure','市场风险加点']),' ',rate(parts.merchant)),
      h('span',{class:'ix-target-basis'},i.currency,' · ',source?.source ?
        h('a',{href:source.source, target:'_blank',rel:'noopener noreferrer'}, L(['Rate observed ','利率观察日 ']),source.observed):null));
  };
  const terms=(label,parts,more)=>h('details',{class:'fund-target-detail'},
    h('summary',{},L(label)),showParts(parts),more);
  return h('div',{class:'fund-hurdle'},
    op?h('div',{class:'fund-operating'},
      h('b',{},L(['Operating asset · hurdle ','在运收购 · 目标 ']),rate(op.targetReturn)),
      h('small',{class:'ix-stated-price'},L(['Price ceiling ','最高买价 ']),money(op.maxPricePerMW,i.currency),'/MW'),
      terms(['Operating hurdle breakdown','在运目标构成'],op.targetBuildUp,
        h('small',{},L(['Newly commissioned, debt-free. Reprice at the seller’s quote.', '按刚投运、无存量债务测算。取得卖方报价后再算实际回报。'])))):null,
    h('span',{class:'fund-rtb'},L(['Ready to build · all-equity hold IRR / target','可开工 · 全股权持有 IRR / 目标'])),
    h('strong',{},rate(i.holdIRR),' / ',rate(i.test.target)),
    h('span',{class:'fund-gap'},gap),
    terms(['Hurdle breakdown & debt','目标构成与融资'],i.targetBuildUp,
      h('small',{}, L(['Levered IRR / hurdle ','杠杆后 IRR / 目标 ']),
        Number.isFinite(i.leveredIRR)?rate(i.leveredIRR):L(['No valid IRR','无有效 IRR']),' / ',rate(i.test.leveredTarget),
        Number.isFinite(i.saleTarget)?h('span',{class:'fund-sale'},h('br'),L(['Year-five sale / target ','第五年出售 / 目标 ']),rate(i.saleIRR),' / ',rate(i.saleTarget)):null,
        h('br'),L(['IRR is the annualised return implied by project cash flows. The all-equity case assumes no borrowing and no payment for project rights. Construction costs are included. Returns are nominal and after project tax.', '内部收益率（IRR）是按现金流测算的年化回报率。全股权方案不借款，项目权收购价按零计算，建设成本已计入。这里显示项目税后的名义回报。']))));
}

/** The same six-part reading order on brief cards, comparison rows and decisions. */
export function decisionStrip(row) {
	const i = row.investment,
		trace = decisionTrace(row, Object.values(HOME_BRIEFING.triggers)),
		price = statedPrice(row);
	const item = (key, label, ...content) =>
		h('div', { class: 'ix-strip-item', 'data-strip-element': key }, h('dt', {}, L(label)), h('dd', {}, ...content));
	return h(
		'dl',
		{
			class: 'ix-decision-strip',
			'data-market': row.id,
			'data-investor': row.investor,
			'aria-label': L(['Decision trace', '投资判断依据']),
		},
		item(
			'call',
      ['Market appeal / Reference project', '市场吸引力 / 基准项目评级'],
      marketFocus[row.id] ? h('strong',{class:'ix-market-interest'},L(interestLevels[marketFocus[row.id].level])) : null,
			callTag(row),
      h('small', {class:'fund-action'}, L(fundAction(row))),
		),
		item(
			'target',
      ['Return and target','回报与目标'],
      hurdleSummary(row),
      price && !price.operating && situationalQualifier(row) === 'price'
				? h(
						'small',
						{ class: 'ix-stated-price' },
            L(['Project rights ceiling · ', '项目权买价上限 · ']),
						money(price.amount, i.currency),
						'/MW',
					)
				: null,
		),
		item(
			'debt',
			['Debt effect', '债务影响'],
			h('strong', { class: 'ix-debt-effect ' + trace.debt, 'data-debt-effect': trace.debt }, L(DEBT_LABEL[trace.debt])),
			Number.isFinite(i?.leveredIRR) ? h('small', {}, L(['Levered IRR ', '杠杆后 IRR ']), returnPct(i.leveredIRR)) : null,
		),
		item('gate', ['Before committing', '投入前核验'], L(trace.gate)),
		trace.event
			? item(
					'event',
          trace.event.overdue ? ['Market event awaiting confirmation', '市场事件待核实'] : ['Next market event', '下一项市场事件'],
					h('time', { datetime: trace.event.expected }, trace.event.expected),
					' · ',
					L(trace.event.label),
					trace.event.expected.length === 7
						? h('small', {}, L(['Expected month. Exact date unconfirmed', '预计月份，具体日期待确认']))
						: null,
				)
			: null,
    fundReview(row) ? item('review',['Fund review', '基金复核'],h('time',{datetime:fundReview(row)},fundReview(row)),
      fundReview(row) < new Date().toISOString().slice(0,10) ? L([' · pending',' · 待复核']) : null) : null,
    item(
			'evidence',
			['Evidence', '证据'],
			h(
				'strong',
				{ class: 'ix-evidence-marker ' + trace.evidence, 'data-evidence': trace.evidence },
				L(evidenceLabel[trace.evidence]),
			),
      h('small', {}, h('b', {}, L(['Reassess when · ', '复核条件 · '])), trace.changes.map(L).join(' · ')),
		),
	);
}
