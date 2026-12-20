import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { ITEM_KIND_LABEL, ITEM_STATUS_LABEL, itemUSD } from '../entry/ledger.js';
import { revenueRoute } from './investmentCase.js';

const sources = import.meta.glob('../markets/*/entryLedger.js');
const phase = {
	site: ['Site control', '落实场址'],
	application: ['Application', '提交申请'],
	studies: ['Studies', '接入研究'],
	procurement: ['Procurement', '采购'],
	consent: ['Permitting', '许可审批'],
	construction: ['Construction', '建设'],
	entry: ['Market entry', '进入市场'],
	revenue: ['First revenue', '首笔收入'],
};
const stage = (v) => L(phase[v] || ['Confirm timing', '时点待核']);
const format = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 3 });
const line = (label, value) => (value ? h('div', {}, h('dt', {}, L(label)), h('dd', {}, value)) : null);
function fee(item, basis, refs) {
	const a = item.amount;
	const rule = a
		? a.currency +
			' ' +
			format(a.perMW ?? a.perKW ?? a.fixed) +
			(a.perMW != null ? '/MW' : a.perKW != null ? '/kW' : L([' fixed', ' 固定金额']))
		: null;
	// Use the ledger's own sizing rule in the invoice currency. No FX or additional cost is added.
	const total = a ? itemUSD(item, basis, { [a.currency]: 1 }) : null;
	const refund = item.refundable ? L(['Releasable', '可退还或解除']) : L(['Non-refundable', '不退还']);
	const flow = stage(item.postedAt) + ' → ' + (item.refundable ? stage(item.releasedAt) : refund);
	const links = (item.evidence || [])
		.map((source) => (typeof source === 'string' ? refs?.[source] : source))
		.filter((s) => /^https?:/.test(s?.url || ''));
	return h(
		'details',
		{ class: 'capital-item', 'data-fee': item.id },
		h(
			'summary',
			{},
			h('span', {}, h('b', {}, L(item.label)), h('small', {}, L(ITEM_KIND_LABEL[item.kind]), ' · ', flow)),
			h(
				'span',
				{},
				Number.isFinite(total) ? a.currency + ' ' + format(total) : L(['To confirm', '金额待核']),
				h('small', {}, L(ITEM_STATUS_LABEL[item.status])),
			),
		),
		h(
			'dl',
			{},
			line(['Calculation', '计费依据'], rule || L(['Confirm the amount in the offer', '按项目报价核实'])),
			line(['Terms', '收费条件'], item.amountNote && L(item.amountNote)),
			line(['Payment form', '支付方式'], item.form && L(item.form)),
			line(['Due', '缴付阶段'], stage(item.postedAt)),
			line(
				['Timing relative to investment approval', '资金安排'],
				item.beforeFid == null
					? null
					: L(
							item.beforeFid
								? ['Before the final investment decision', '最终投资决策前需落实']
								: ['At or after the final investment decision', '最终投资决策时或之后落实'],
						),
			),
			line(['Release', '退回或解除'], item.refundable ? refund + ' · ' + stage(item.releasedAt) : refund),
			line(['At risk if', '可能损失的情形'], item.lostIf && L(item.lostIf)),
		),
		links.map((s, n) =>
			h(
				'a',
				{ href: s.url, rel: 'noopener noreferrer', target: '_blank', class: 'ix-text-link' },
				L(['Source ', '资料来源 ']),
				n + 1,
				' ↗ ',
			),
		),
	);
}
export function capitalPanel(row) {
	const host = h(
		'section',
		{ hidden: '', class: 'ix-section fund-capital' },
		h('h2', {}, L(['Capital tied up and how fees are charged', '资金占用与收费方式'])),
		h('p', {}, L(['Project income · ', '电站如何收款 · ']), L(revenueRoute(row))),
		h(
			'p',
			{},
			L([
				'Check which fees the seller has paid and which guarantees the buyer must replace. Fees and refundable security can fall due at different times. Neither their sum nor the guarantee amount alone measures peak cash funding.',
				'核对卖方已付费用、买方尚需支付的金额，以及交割时要替换的保函。各笔款项的占用时间不同。计算现金峰值时需逐笔核对，避免将可退保证金重复计入建设成本。',
			]),
		),
	);
	const body = h('div', { 'aria-busy': 'true', role: 'region', 'aria-label': L(['Fee schedule', '收费明细']) });
	host.append(body);
	async function read() {
		body.setAttribute('aria-busy', 'true');
		try {
			const isJapan = row.id.startsWith('jp_');
			const owner = isJapan ? 'jp' : row.id;
			const mod = await sources['../markets/' + owner + '/entryLedger.js']();
			const ledger = isJapan ? mod[row.id.slice(3).toUpperCase() + '_ENTRY_LEDGER'] : mod.ENTRY_LEDGER;
			if (!ledger || ledger.marketId !== row.id) throw new Error('Ledger mismatch');
			if (
				!ledger.items.some(
					(item) => item.status === 'verified' && Number.isFinite(itemUSD(item, ledger.basis, { [item.amount?.currency]: 1 })),
				)
			) {
				host.remove();
				return;
			}
			host.id = 'capital-at-risk';
			host.hidden = false;
			body.replaceChildren(
				h(
					'p',
					{ class: 'ix-caption' },
					L(['Fee example · ', '费用示例 · ']),
					ledger.basis.powerMW,
					' MW / ',
					ledger.basis.durationHours,
					' h · ',
					L([
						'Amounts use the reference site and local currency. Open each item to check timing and refund conditions.',
						'按台账示例项目和原币种计算。展开查看计费、缴付与退还条件。',
					]),
				),
				...ledger.items.map((item) => fee(item, ledger.basis, row.market.sources)),
				ledger.limit
					? h(
							'details',
							{ class: 'fund-limits' },
							h('summary', {}, L(['What the fee example covers', '收费示例的适用范围'])),
							h('p', {}, L(ledger.limit)),
						)
					: null,
			);
		} catch {
			host.hidden = false;
			body.replaceChildren(
				h(
					'button',
					{ class: 'ix-button ix-outline', type: 'button', onclick: read },
					L(['Retry fee schedule', '重新载入收费明细']),
				),
			);
		} finally {
			body.setAttribute('aria-busy', 'false');
		}
	}
	read();
	return host;
}
