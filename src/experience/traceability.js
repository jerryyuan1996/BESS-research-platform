import { evidenceOf } from '../governance/briefing.js';
import { gateLabel } from './labels.js';
import { currentEvent } from './fundEvents.js';
import { eventDue } from '../news/eventDates.js';

const finite = Number.isFinite;
export const QUALIFIER_LABEL = {
	clears: ['clears target', '达到目标'],
	price: ['subject to price', '买价不超过上限'],
	below: ['below target', '低于目标'],
};
export const DEBT_LABEL = {
	adds: ['Borrowing raises equity IRR', '借款提高股权回报'],
	dilutes: ['Borrowing lowers equity IRR', '借款降低股权回报'],
	neutral: ['Borrowing leaves equity IRR unchanged', '借款前后股权回报相同'],
	noIRR: ['No valid levered equity IRR', '杠杆后股权现金流无有效内部收益率'],
	unavailable: ['Financing impact not yet assessed', '暂未测算融资影响'],
};

/** Classify the displayed case, without changing its stored investment call. */
export function meetsTarget(row, basis = 'hold') {
	const target = basis === 'levered' ? row.econ?.test?.leveredTarget : row.econ?.test?.target;
	return finite(row.econ?.[basis]) && finite(target) ? row.econ[basis] >= target : null;
}
export function statedPrice(row) {
	const i = row.investment;
	if (i?.operatingPurchase?.maxPricePerMW > 0) return { amount: i.operatingPurchase.maxPricePerMW, operating: true };
	return i?.maxPricePerMW > 0 ? { amount: i.maxPricePerMW, operating: i.stage === 'operating' } : null;
}
export function returnPosition(row) {
	const meets = meetsTarget(row);
	return meets === null ? null : meets ? 'clears' : statedPrice(row) ? 'price' : 'below';
}
export const situationalQualifier = (row) => (row.call === 'opportunistic' ? returnPosition(row) : null);
export function debtEffect(investment) {
	const { holdIRR, leveredIRR } = investment || {};
	if (finite(holdIRR) && investment.leverage && !finite(leveredIRR)) return 'noIRR';
	return !finite(holdIRR) || !finite(leveredIRR)
		? 'unavailable'
		: leveredIRR < holdIRR
			? 'dilutes'
			: leveredIRR > holdIRR
				? 'adds'
				: 'neutral';
}
export const passLast = (a, b) => Number(a.call === 'avoid') - Number(b.call === 'avoid');
export const canPromote = (row) => !['avoid', 'not-accessible'].includes(row.call);

/** The existing before-committing item, shared with the full decision rationale. */
export function commitmentGates(row) {
	if (row.id === 'fi') return [['Check the signed minimum payment and test how lower reserve prices affect cash flow.', '核对合同约定的最低付款额，测算备用服务降价对现金流的影响。']];
  if (row.id === 'ie') return [['Compare the extra capacity payments and costs of six versus four hours', '比较六小时与四小时方案的容量收入和成本差额']];
  if (row.id === 'ro') return [['Verify the binding revenue floor and the right to transfer it', '核实收入保底是否有约束力以及能否随项目转让']];
  if (row.id === 'pl' && row.play?.route === 'cap') return [['Verify the capacity agreement and any subsidy deductions', '核实容量合同及补助抵扣规则']];
  const gates =
		row.id === 'it' && row.play?.route === 'cap'
			? [
					[
						'Verify the earlier capacity award, credited MW, price and transfer rights',
						'核对原容量合同、获认可的容量、单价和转让条件',
					],
					['Check zonal grid access and trading assumptions', '核验分区并网条件与交易收入假设'],
				]
			: row.market.comparison.refinement?.investmentGate || [];
	return gates.map((g) => (Array.isArray(g) ? g : gateLabel(g)));
}

const dated = (value) => typeof value === 'string' && /^\d{4}-\d{2}(?:-\d{2})?$/.test(value);
const periodEnd = eventDue;
/** Keep month precision. Only dated market events belong in this calendar. */
export function nextDatedEvent(row, triggers, on) {
	// Calendar dates and analyst review dates have distinct meanings.
  const events = triggers.map(currentEvent)
    .filter(t => t.market === row.id && !t.outcome && !t.internal && dated(t.expected))
    .sort((a,b) => a.expected.localeCompare(b.expected));
  const event = events.find(t => periodEnd(t.expected) >= on) || events.at(-1);
	return event ? { ...event, overdue: periodEnd(event.expected) < on } : null;
}
export function decisionTrace(row, triggers = [], on = new Date().toISOString().slice(0, 10)) {
	const gate = commitmentGates(row)[0] || [
		'Verify project contracts, grid access and remaining costs',
		'核验项目合同、并网条件及剩余成本',
	];
	const changes = triggers.map(currentEvent).filter((t) => !t.outcome && (row.changesIf || [row.next]).includes(t.id));
	return {
		gate,
		event: nextDatedEvent(row, triggers, on),
		debt: debtEffect(row.investment),
		evidence: row.evidence || evidenceOf(row.play?.econ || row.legacyEcon || row.econ, []),
		changes: changes.length
			? changes.map((t) => t.label)
			: [['Written project terms confirm the assumptions.', '取得与假设一致的书面项目条款。']],
	};
}

/** A display conversion only: published model results keep their original USD basis. */
export function localRevenueBridge(investment) {
	if (!investment?.bridge || !(investment.fxToUSD > 0)) return null;
	return Object.fromEntries(Object.entries(investment.bridge).map(([key, value]) => [key, finite(value) ? value / investment.fxToUSD : null]));
}
