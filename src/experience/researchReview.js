import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { DIMENSIONS, VERDICT_LABEL, anchorText } from '../governance/investability.js';
import { reviewDate, revisitBy, screenCase, screenInputs, screenLimits, sensitivities } from '../markets/_shared/researchScreen.js';
import { spotZones } from '../markets/_shared/spotEvidence.js';
import { eyebrow, link } from './chrome.js';

const fmt = (n, digits = 0) => n == null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: digits });
const pct = n => n == null ? '—' : fmt(100 * n, 2) + '%';
const note = text => h('p', { class: 'profile-scope' }, L(text));
const refs = (keys, cite) => h('div', { class: 'profile-refs' }, keys.map(cite));
const label = (title, body) => h('div', {}, h('b', {}, L(title)), h('p', {}, L(body)));
const panel = (id, ...children) => h('section', { id, class: 'review-panel' }, ...children);

// Separate from both ranked tables, even when displayed alongside the heatmap.
export async function draftOverview(markets) {
	const profiles = await Promise.all(markets.map(m => m.load()));
	return h('div', {}, note(['Each case isolates one revenue stream. Grades run from 1 to 5, with 5 most open to new entrants. Drafts are excluded from the rankings.',
		'各情景仅测一项收入。评级为 1–5 分，5 分表示对新进入者最开放。草案不计入正式排名。']),
		profiles.map(({ default: { name, review } }, index) => {
			const path = '/markets/' + markets[index].slug;
			const { requiredPrice } = screenCase(review);
			const unit = review.currency + (review.kind === 'nz-energy' ? '/MWh' : '/MW/h');
			const grades = DIMENSIONS.filter(d => review.ratings[d.id]).map(d =>
				L(d.label) + ' ' + review.ratings[d.id].grade + '/5');
			return h('article', { 'data-draft-market': markets[index].id },
				h('div', {}, link(path + '#decision', L(name) + ' ↗'), h('b', {}, L(VERDICT_LABEL[review.verdict]))),
				h('div', {}, link(path + '#model', L(review.product)),
					h('span', {}, L(['Sample → 10% hurdle', '样本 → 10% 门槛']), ' · ', fmt(review.price,2),
						' → ', fmt(requiredPrice,2), ' ', unit)),
				link(path + '#ratings', grades.join(' · ')));
		}));
}

function table(title, columns, rows, active = -1) {
	return h('div', { class: 'review-scroll', role: 'region', tabindex: 0, 'aria-label': L(title) },
		h('table', {}, h('caption', { class: 'ix-sr' }, L(title)),
			h('thead', {}, h('tr', {}, columns.map(text => h('th', { scope: 'col' }, L(text))))),
			h('tbody', {}, rows.map(([head, ...values], i) =>
				h('tr', { class: active === i ? 'review-current' : '' },
					h('th', { scope: 'row' }, L(head)), values.map(v => h('td', {}, v)))))));
}

export function draftDecision(review) {
	return h('section', { class: 'review-decision', id: 'decision' },
		h('div', {}, eyebrow(['Investment view · for review', '投资建议 · 待审草案']),
			h('h2', {}, L(VERDICT_LABEL[review.verdict])),
			note([reviewDate + ' · Revisit by ' + revisitBy, reviewDate + ' · 建议于 ' + revisitBy + ' 前复核'])),
		h('div', {}, h('p', {}, L(review.thesis)),
			h('div', { class: 'review-triggers' },
				label(['Advance if', '推进条件'], review.upgrade),
				label(['Stop if', '暂停条件'], review.stop)),
			link('#model', ['Test the economics ↓', '测算投资门槛 ↓']), link('#ratings', ['Review grades ↓', '查看分项评级 ↓'])));
}

export function draftRatings(review, cite) {
	const rated = DIMENSIONS.filter(d => review.ratings[d.id]);
	const missing = DIMENSIONS.filter(d => !review.ratings[d.id]).map(d => L(d.label));
	return panel('ratings',
		h('h2', {}, L(['Proposed grades', '分项评级草案']), ' · ', rated.length, ' / ', DIMENSIONS.length),
		note(['Grades follow the platform criteria. Higher means more open to a new entrant. Drafts have no effect on published scores or rankings.',
			'按平台现有标准分项评估，分数越高表示对新进入者越开放。草案未经批准，不计入正式评分和排名。']),
		rated.map(({ id, label: name }) => {
			const { grade, reason, sources } = review.ratings[id];
			return h('article', { class: 'review-grade', 'data-draft-grade': id },
				h('div', {}, h('b', {}, L(name)), h('strong', {}, grade, '/5')),
				h('div', {}, h('p', {}, L(reason)), refs(sources, cite),
					h('details', {}, h('summary', {}, L(['Grading criterion', '本档评级标准'])), note(anchorText(id, grade)))));
		}),
		note([ 'Pending evidence or a comparable case · ' + missing.join(', '), '待补证据或可比模型 · ' + missing.join('、') ]));
}

function spotEvidence(kind, cite) {
	const zones = spotZones[kind];
	if (!zones) return null;
	const title = ['Can energy trading stand on its own?', '只做日前套利，能赚取多少价差？'];
	return h('article', {}, h('h3', {}, L(title)),
		h('p', {}, L(['Each zone uses 35,040 quarter-hours from December 2025 to November 2026. Charge 11:00–13:30 local time and discharge 18:00–20:00 every day. Spreads are in EUR per MWh delivered after 85% round-trip efficiency, before fees and wear.',
			'每区取 2025 年 12 月至 2026 年 11 月的 35,040 个刻钟。每天当地时间 11:00–13:30 充电，18:00–20:00 放电。下表为按 85% 往返效率扣除购电成本后、未扣费用与损耗折旧的每放电 MWh 价差，单位为欧元。'])),
		table(title, [['Zone','电价区'], ['Fixed hours','固定时段'], ['Loss days / 365','亏损日 / 365'], ['Hindsight','事后择时']],
			zones.map(row => [row.zone, fmt(row.fixed, 2), row.losses, fmt(row.hindsight, 2)])),
		note(['Hindsight picks the best consecutive 2.5 h charge followed by a 2 h discharge, or skips the day. Both averages include all 365 days. This separate two-hour test adds nothing to reserve revenue. Prices apply only in the zone shown.',
			'事后择时每天选最有利的连续 2.5 小时充电、随后连续 2 小时放电，也可放弃交易。两列均按 365 天平均。此项独立测试仅适用于表中电价区，不叠加到备用收入中。']),
		refs(zones.map(row => 'spot' + row.zone), cite),
		h('a', { href: 'https://creativecommons.org/licenses/by/4.0/', target: '_blank', rel: 'noopener noreferrer' },
			L(['Derived statistics · CC BY 4.0 ↗', '衍生统计 · CC BY 4.0 ↗'])));
}

export function deeperEvidence(review, cite) {
	return panel('evidence', h('h2', {}, L(['Market evidence', '市场证据与交易样本'])),
		review.insights.map(item => h('article', {}, h('h3', {}, L(item.title)), h('p', {}, L(item.body)), refs(item.sources, cite))),
		spotEvidence(review.kind, cite));
}

const rules = {
	'se-fcr': ['Bid the lowest of two-way power ÷ 1.34, usable MWh ÷ 2 and 30 MW. Round down to 0.1 MW.',
		'双向功率除以 1.34、可用电量除以 2 小时、单元上限 30 MW 三者取低，按 0.1 MW 向下取整。'],
	'dk-fcr': ['Test 80% of two-way MW and 24 minutes of energy in each direction. Use the lower limit in whole MW, with no exemption.',
		'假设无豁免，按双向功率的 80% 与双向各留 24 分钟电量的约束取低，向下取整至 1 MW。'],
	'fr-fcr': ['Use whole MW strictly below both two-way MW ÷ 1.1 and usable MWh ÷ 0.5 h. Assume divisible bids.',
		'按可分割报价，申报整数 MW 必须同时严格低于双向功率除以 1.1 和可用电量除以 0.5 小时。'],
	'nz-energy': ['Discharge for two hours after charging for 2.5 hours. Limit exports by usable MWh and both grid directions. The spread already deducts purchases at 85% round-trip efficiency.',
		'充电 2.5 小时后放电 2 小时，放电量受双向功率和可用电量限制。输入净价差已按 85% 往返效率扣除购电成本。'],
};

export function researchModel(review, cite) {
	const energy = review.kind === 'nz-energy';
	const unit = review.currency + (energy ? '/MWh' : '/MW/h');
	const initial = screenInputs(review);
	const limits = screenLimits(review);
	const labels = {
		price: energy ? ['Net spread', '净价差'] : ['Capacity price', '容量单价'],
		volume: energy ? ['Cycles per year', '年循环次数'] : ['Awarded hours per year', '年中标小时'],
		capex: ['Total investment', '总投资'], opex: ['Annual fixed cost', '年固定费用'],
		power: ['Two-way limit · MW', '双向较小功率 · MW'], energy: ['Usable energy · MWh', '可用电量 · MWh'],
		hurdle: ['Target return · %', '目标回报 · %'], years: ['Operating years', '运营年限'],
		costShare: ['Variable costs · %', '变动费用率 · %'], fade: ['Annual energy fade · %', '年电量衰减 · %'],
	};
	const inputs = {};
	const output = h('div', { class: 'review-output', 'aria-live': 'polite' });
	const schedule = h('details', {}, h('summary', {}, L(['Annual cash flows', '逐年现金流'])));
	const cash = h('div', {});
	schedule.append(cash);
	const grid = h('div', { class: 'review-inputs' }, Object.keys(labels).map(key => {
		const [min, max] = limits[key];
		const input = h('input', { type: 'number', 'data-screen': key, step: key === 'years' ? 1 : 'any',
			required: '', min, max, value: initial[key], oninput: draw });
		inputs[key] = input;
		return h('label', {}, h('span', {}, L(labels[key]), key === 'price' ? ' · ' + unit : ''), input);
	}));
	function useCase(overrides = {}) {
		for (const [key, input] of Object.entries(inputs)) input.value = overrides[key] ?? initial[key];
		draw();
	}
	const reset = h('button', { type: 'button', class: 'ix-text-link', onclick: () => useCase() }, L(['Reset inputs', '恢复初始值']));
	const checks = h('div', { class: 'review-tests' }, review.checks.map(check =>
		h('button', { type: 'button', onclick: () => useCase(check.values) }, L(check.label))));

	function draw() {
		const params = {};
		for (const [key, field] of Object.entries(inputs)) {
			if (!field.validity.valid) {
				output.replaceChildren(note([labels[key][0] + ' · Enter a valid value in ' + limits[key].join('–'),
					labels[key][1] + ' · 请填入 ' + limits[key].join('–') + ' 范围内的有效数值']));
				cash.replaceChildren();
				schedule.hidden = true;
				return;
			}
			params[key] = field.valueAsNumber;
		}
		schedule.hidden = false;
		const scenarios = sensitivities(review, params);
		const { annual, annualGap, requiredPrice, irr, npv } = scenarios[1];
		const first = annual[0];
		const stat = (name, value) => h('div', {}, h('span', {}, L(name)), h('strong', {}, value));
		output.replaceChildren(
			h('div', { class: 'review-results' },
				stat(energy ? ['Year 1 export', '首年放电量'] : ['Year 1 bid', '首年可报功率'],
					energy ? fmt(first.units) + ' MWh' : fmt(first.mw, 1) + ' MW'),
				stat([ 'Required ' + unit, '达标所需 ' + unit ], fmt(requiredPrice, 2)),
				stat(['Pre-tax IRR', '税前 IRR'], pct(irr)),
				stat(annualGap > 0 ? ['Annual shortfall', '等额年缺口'] : ['Annual surplus', '等额年结余'], fmt(Math.abs(annualGap)))),
			note(npv + params.capex > 0
				? ['Maximum upfront investment at this target, with all other inputs held flat · ' + review.currency + ' ' + fmt(npv + params.capex),
					'其他参数不变，达到目标回报可承受的最高初始投资为 ' + fmt(npv + params.capex) + ' ' + review.currency + '。']
				: ['Operating cash flows have no positive present value at this target.', '按当前目标折现，运营现金流现值不为正，无法支撑正的初始投资。']),
			table(['Price sensitivity', '价格敏感性'],
				[['Scenario', '情景'], unit, ['Year 1 gross', '首年毛收入'], ['Year 1 net', '首年净现金流'], 'NPV', 'IRR'],
				scenarios.map((s, i) => [[['Down 25%', '下调 25%'], ['Input', '当前输入'], ['Up 25%', '上调 25%']][i],
					fmt(s.price, 2), fmt(s.annual[0].gross), fmt(s.annual[0].cash), fmt(s.npv), pct(s.irr)]), 1),
			note(['The required price sets NPV to zero at the target return. The annual gap spreads the NPV shortfall over the operating life. A dash means no saleable volume or no unique IRR reported in the model range.',
				'达标单价使目标回报率下的净现值为零。年缺口为净现值缺口折算的等额年金。无可售量或无法在模型范围内报告唯一 IRR 时显示横线。']));
		cash.replaceChildren(table(['Annual cash flows', '逐年现金流'],
			[['Year', '年份'], 'MWh', 'MW', energy ? 'MWh/y' : 'MW·h/y', ['Gross', '毛收入'], ['Variable', '变动费'], ['Fixed', '固定费'], ['Cash flow', '净现金流']],
			[[0, '—', '—', '—', '—', '—', '—', fmt(-params.capex)], ...annual.map(r =>
				[r.year, fmt(r.usable, 2), fmt(r.mw, 2), fmt(r.units), fmt(r.gross), fmt(r.cost), fmt(params.opex), fmt(r.cash)])]));
	}
	draw();
	return panel('model', eyebrow(['Single revenue stream · ' + review.currency, '单一收入来源测算 · ' + review.currency]),
		h('h2', {}, L(review.project)), h('p', {}, review.mw, ' MW / ', review.mwh, ' MWh · ', L(review.product)),
		h('p', {}, L(review.basis)), refs([...new Set([...review.refs, ...review.checks.map(c => c.source)])], cite),
		h('div', { class: 'review-tools' }, h('h3', {}, L(['Test assumptions', '情景参数'])), reset),
		note(['Volume, return target, energy fade and variable cost share are assumptions. Each preset starts from the original case. Edits leave the draft view unchanged.',
			'交易量、目标回报、衰减和变动费用率均为测试假设。下列情景均从初始值重新测算，调参不改变待审建议。']),
		!energy ? note(['The initial 6,132 hours assume awards for 70% of a year. Actual accepted hours and prices can move together.',
			'初始 6,132 小时相当于全年 70% 时段中标。实际中标时长可能随价格变化。']) : null,
		review.opex == null ? note(['Annual fixed cost starts at an illustrative 2% of initial investment.', '年固定费用暂按初始总投资的 2% 测试。']) : null,
		checks, grid, output, schedule,
		h('details', {}, h('summary', {}, L(['Method and exclusions', '计算方法与未计入项目'])),
			h('p', {}, L(rules[review.kind])),
			h('p', {}, L(energy
				? ['Annual margin is delivered MWh times net spread. No reserve or portfolio income is added.',
					'年毛收益为放电量乘净价差。不计备用收入和组合协同收益。']
				: ['Annual capacity fees equal eligible MW times awarded hours times hourly price. No spot, activation or other reserve revenue is added.',
					'年容量费等于可报功率乘中标小时数再乘小时单价。不叠加现货、调用电量或其他备用收入。'])),
			h('p', {}, L(['Pay investment at year zero. At each year end, deduct a share of positive gross margin and annual fixed cost. Usable energy declines from year two. Real prices stay flat. No debt, tax, residual value, replacement or construction lag. Confirm grid fees, penalties, degradation and contract terms before pricing a deal.',
				'第零年支付总投资，年末从正毛收益中按比例扣除变动费，再扣年固定费。可用电量自第二年起逐年递减，实际价格持平。未计融资、税费、残值、换电和建设等待期。交易前另核实并网收费、罚款、衰减及合同条款。']))));
}
