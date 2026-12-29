import { h } from '../../utils/dom.js';
import { L, lang } from '../../app/i18n.js';
import { link } from '../chrome.js';
import { OFFTAKES, OFFTAKE_REVIEW } from './evidence.js';
import { settlementChoices } from './example.js';
import './panel.css';

const status = {
	signed: ['Signed agreement', '已签约'],
	award: ['Contract awarded', '已授标'],
	conditional: ['Conditional selection', '附条件入选'],
	mandate: ['Trading mandate', '交易委托'],
	operation: ['Operating example', '运营案例'],
	tender: ['Tender terms', '采购条款'],
};

const terms = {
	toll: ['Physical toll', '实物包租'],
	partial: ['Partial toll', '部分包租'],
	floor: ['Revenue floor', '收入保底'],
	index: ['Index swap', '指数互换'],
	virtual: ['Virtual toll', '虚拟包租'],
	swap: ['Financial toll', '金融包租'],
	service: ['Capacity or service payment', '容量或服务付费'],
	optimise: ['Trading optimisation', '委托优化'],
	delivery: ['Energy supply and storage rights', '供电协议与储能使用权'],
};

export const offtakeLabel = ['Offtake & owner risk', '承购与业主风险'];
const jump = (hash, label) => link(hash, label, 'ot-link', { 'data-reading-jump': '' });
const external = { target: '_blank', rel: 'noopener noreferrer' };
const source = (s) =>
	h('a', { href: s.url, ...external }, s.label, ' · ', s.checked ? L(['Checked ', '核对 ']) + s.date : s.date, ' ↗');
const copy = (headline, body) => h('div', {}, h('h4', {}, L(headline)), h('p', {}, L(body)));

function example() {
	const controls = h('div', { class: 'ot-controls', role: 'group', 'aria-label': L(['Contract structure', '合同结构']) });
	const result = h('div', { class: 'ot-lesson', 'aria-live': 'polite', 'aria-atomic': 'true' });
	function select(index) {
		const { income, risk, proof } = settlementChoices[index];
		Array.from(controls.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
		result.replaceChildren(
			copy(['How the owner is paid', '业主怎么收钱'], income),
			copy(['What the owner still bears', '业主还承担什么'], risk),
			copy(['Before lending', '银行还要查什么'], proof),
		);
	}
	settlementChoices.forEach(({ label }, i) => controls.append(h('button', { type: 'button', onclick: () => select(i) }, L(label))));
	select(2);
	return h(
		'details',
		{ class: 'ot-example' },
		h('summary', {}, L(['Who takes the risk under different contracts?', '换一种合同，风险由谁承担？'])),
		h('p', {}, L(['Illustrative structures only. Check the signed terms for each asset.', '以下只说明常见安排。具体项目按签署的合同核对。'])),
		controls,
		result,
	);
}

export function offtakePanel(id, selectedRoute) {
	const entry = OFFTAKES[id];
	if (!entry) return null;
	const { kind, deal, title, owner, risk, proof, sources, contrast, lesson } = entry;
	const checks = copy(['What a lender needs to verify', '融资前要核验'], proof);
	if (entry.policy) {
		const [dossier, label] = entry.policy;
		checks.append(link('/policy/dossiers/' + dossier, label, 'ot-policy'));
	}
	// A comparison, when present, has its own final source.
	const primary = contrast ? sources.slice(0, -1) : sources;
	return h(
		'section',
		{ id: 'revenue-offtake', class: 'ot-panel', 'aria-labelledby': 'ot-heading', 'data-offtake': id },
		h(
			'div',
			{ class: 'ot-meta' },
			h('strong', {}, L(['OFFTAKE', 'OFFTAKE · 承购结构']), '  /  ', L(terms[kind])),
			h(
				'span',
				{},
				L(['External case · ', '外部案例 · ']),
				L(status[entry.status]),
				' · ',
				L(['Reviewed ', '核对 ']),
				OFFTAKE_REVIEW,
			),
		),
		h('h3', { id: 'ot-heading' }, L(title)),
		h(
			'div',
			{ class: 'ot-case' },
			h('b', {}, deal),
			h('p', {}, L(entry.terms)),
			h('div', { class: 'ot-sources' }, primary.map(source)),
		),
		h(
			'div',
			{ class: 'ot-allocation' },
			copy(['What the owner gets', '业主拿到什么'], owner),
			copy(['What can still go wrong', '还会在哪里亏钱'], risk),
		),
		h(
			'div',
			{ class: 'ot-tools' },
			contrast
				? h(
						'details',
						{},
						h('summary', {}, L(['Compare a second structure', '对照另一种安排'])),
						h('p', {}, L(contrast)),
						source(sources.at(-1)),
					)
				: null,
			example(),
			lesson
				? h(
						'a',
						{ href: '/storage.html?tab=contracts&market=' + id + '&contract=' + lesson + '&lang=' + lang(), ...external },
						L(['Explore the settlement simulator ↗', '打开合同结算模拟 ↗']),
					)
				: null,
		),
		h(
			'div',
			{ class: 'ot-proof' },
			checks,
			h(
				'div',
				{ class: 'ot-next' },
				h('span', {}, L(['Public example only. The selected model stays unchanged.', '公开案例仅供对照，不改动本页测算。'])),
				h('b', {}, L(selectedRoute)),
				jump('#bankable', ['Review bankability ↓', '查看可融资性 ↓']),
			),
		),
	);
}

export function unpricedReview(id, isScreen = false) {
	return h(
		'section',
		{ id: 'bankable', class: 'ot-unpriced' },
		h('div', { class: 'ix-eyebrow' }, L(['BANKABILITY · EVIDENCE NEEDED', '可融资性 · 待补证据'])),
		h('h2', {}, L(['What could support debt here?', '哪些现金流有望支持贷款？'])),
		h(
			'p',
			{},
			L(
				{
					se: [
						'Rebuild a year of SE3 receipts from awarded reserve hours. Remove overlapping trades and stress lower clearing prices before allowing for debt.',
						'按 SE3 实际中标小时重建全年回款。剔除与备用重叠的交易，再测出清价下跌时的偿债余量。',
					],
					dk: [
						'Isolate the battery’s net cash from the solar plant. A lender would need to know who can export first when both assets want to sell.',
						'先把电池的净现金从光伏项目中拆出。两者同时要卖电时，须证明谁可以优先送出。',
					],
					fr: [
						'Test the floor after availability deductions and any offset for capacity receipts. Compare the dates of top-ups with actual debt-service dates.',
						'模拟可用率扣款与容量费抵扣后的保底金额，再核对补差到账日能否赶上还本付息日。',
					],
					nz: [
						'Use the actual node, charging cost and dispatch constraints. Show separately how the project would perform if a flexibility contract were cancelled.',
						'按实际节点、购电成本与调度约束计算。把灵活性服务提前终止后的回款缺口单列出来。',
					],
					'nem-sub5': [
						'Stress a high demand charge in a month with few profitable dispatches. Confirm when the aggregator pays the owner.',
						'测试盈利交易很少但需量费很高的月份，确认聚合商向业主付款的时间。',
					],
				}[id],
			),
		),
		h(
			'p',
			{},
			L(
				isScreen
					? [
							'The local screen tests a single revenue stream. It does not size a loan. Test the contract term, counterparty security and net cash after costs against a repayment schedule.',
							'下方只测单项收入的经济门槛，尚未测算贷款。须拿合同期限、付款担保和扣费后现金流逐期对照还本付息表。',
						]
					: [
							'No debt amount is modelled. Reconcile net receipts to the payment schedule and test early termination before estimating coverage.',
							'本页未测算可贷金额。先按付款时点核对净回款，再测试合同提前终止时能否还本付息。',
						],
			),
		),
		isScreen
			? jump('#model', ['Test the single revenue stream ↓', '查看单项收入测算 ↓'])
			: jump('#revenue-offtake', ['Review the payment terms ↑', '返回承购条款 ↑']),
	);
}
