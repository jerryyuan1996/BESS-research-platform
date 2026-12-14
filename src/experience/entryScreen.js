import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { marketName, finite, share } from './model.js';
import { meetsTarget } from './traceability.js';

// The fund's published range only seeds a reader's scenario. Editing it never
// changes the approved call, funding model, return threshold or market order.
const fund = HOME_BRIEFING.investorPerspectives.infraFund.chequeUSD.map(n => n / 1e6);
export const usd = value => finite(value) ? '$' + value.toFixed(2) + 'm' : '—';
const short = row => L(row.market.manifest.shortName);
const label = row => L(marketName(row));
const pct = n => Number(n.toFixed(1)) + '%';
const money = row => row.investment?.peakEquityPerMW * row.investment?.fxToUSD / 1e6;
const whole = row => money(row) * row.investment?.powerMW;
export const cheque = (row, s) => whole(row) * s.stake / 100;
export const hours = row => row.investment?.hours ?? row.play?.hours ?? row.market.comparison.archetype.durationHours;
export const fits = (row, s) => meetsTarget(row, s.basis) === true &&
	cheque(row, s) >= s.lo && cheque(row, s) <= s.hi;
export const tradeLink = (row, className = 'ix-text-link', compact = false) => h('a', {
	href: '/storage.html?lang=' + L(['en','zh']) + '&market=' + row.id, class: className,
	'aria-label': L(['Simulate trading · ', '模拟交易 · ']) + label(row),
}, L(compact ? ['Simulate ↗', '交易模拟 ↗'] : ['Simulate trading ↗', '模拟储能交易 ↗']));

export function readScenario(p, rows) {
	const number = (key, fallback, min, max) => {
		const value = Number(p.get(key));
		return p.get(key)?.trim() && finite(value) && value >= min && value <= max ? value : fallback;
	};
	const lo = number('min', fund[0], 0, 1e6), hi = number('max', fund[1], 0, 1e6);
	const valid = id => rows.some(r => r.id === id && whole(r) > 0);
	return {
		stake: Math.round(number('stake', 100, .1, 100) * 10) / 10,
		showGap: p.get('y') === 'gap',
		axis: ['hours', 'fixed'].includes(p.get('axis')) ? p.get('axis') : 'cash',
		lo: lo < hi ? lo : fund[0], hi: lo < hi ? hi : fund[1],
		length: rows.some(r => String(hours(r)) === p.get('hours')) ? p.get('hours') : '',
		onlyFit: p.get('fit') === '1', perMW: p.get('per') === 'mw',
		left: valid(p.get('left')) ? p.get('left') : 'wa',
		right: valid(p.get('right')) ? p.get('right') : 'fi',
	};
}

export function saveScenario(p, s) {
	if (s.showGap) p.set('y', 'gap');
	if (s.stake !== 100) p.set('stake', s.stake);
	if (s.lo !== fund[0]) p.set('min', s.lo);
	if (s.hi !== fund[1]) p.set('max', s.hi);
	if (s.axis !== 'cash') p.set('axis', s.axis);
	if (s.length) p.set('hours', s.length);
	if (s.onlyFit) p.set('fit', '1');
	if (s.perMW) p.set('per', 'mw');
	if (s.left !== 'wa') p.set('left', s.left);
	if (s.right !== 'fi') p.set('right', s.right);
}

// The same scale applies from 25% to 100%. For smaller stakes zoom in by
// powers of two to keep low contributions readable. Clip only the range band.
export function horizontalAxis(rows, s) {
	const shared = { kind: s.axis, fits: row => fits(row, s) };
	if (s.axis === 'fixed') return { ...shared,
		title: ['Fixed share of first-year revenue', '首年固定收入占比'],
		ticks: [0,25,50,75,100], tick: x => x + '%',
		value: r => finite(r.econ.secured) ? r.econ.secured * 100 : null, read: r => share(r.econ.secured),
	};
	if (s.axis === 'hours') {
		const max = Math.max(2, ...rows.map(r => hours(r) || 0));
		const step = Math.ceil(max / 5);
		return { ...shared, title: ['Design duration at full power', '设计满功率放电时长'],
			ticks: Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step), tick: x => x + 'h',
			value: hours, read: r => hours(r) + 'h',
		};
	}
	const zoom = 2 ** Math.max(0, Math.ceil(Math.log2(25 / s.stake)));
	const highest = Math.max(.001, ...rows.map(r => whole(r) || 0)) / zoom;
	const base = 10 ** Math.floor(Math.log10(highest / 5));
	const step = base * [1,1.5,2,2.5,3,4,5,6,8,10].find(x => x * base >= highest / 5);
	return { ...shared, title: ['Fund equity at peak · USD m', '基金峰值出资 · 百万美元'],
		ticks: Array.from({ length: Math.ceil(highest / step) + 1 }, (_, i) => i * step), tick: x => Number(x.toFixed(4)),
		value: r => cheque(r, s), read: r => usd(cheque(r, s)), band: [s.lo, s.hi],
	};
}

export function scenarioControls(s, update) {
	const stake = h('input', { type: 'range', id: 'entry-stake', min: .1, max: 100, step: .1, value: s.stake });
	const pctValue = h('output', { for: stake.id });
	const applyStake = (value, final) => {
		s.stake = value;
		refresh();
		update(final);
	};
	const presets = h('div', { class: 'entry-presets' }, [20,50,100].map(value =>
		h('button', { type: 'button', 'data-share': value, onclick: () => applyStake(value, true) }, value + '%')));
	const input = (key, text) => h('input', {
		type: 'number', 'aria-label': L(text), required: '', min: 0, max: 1e6,
		step: 'any', value: s[key], inputmode: 'decimal', oninput: () => hi.setCustomValidity(''),
	});
	const lo = input('lo', ['Minimum equity in USD millions', '最低出资额（百万美元）']);
	const hi = input('hi', ['Maximum equity in USD millions', '最高出资额（百万美元）']);
	const refresh = () => {
		stake.value = s.stake;
		pctValue.value = s.stake + '%';
		stake.setAttribute('aria-valuetext', pctValue.value);
		for (const b of presets.children) b.setAttribute('aria-pressed', String(Number(b.dataset.share) === s.stake));
	};
	const reset = () => {
		[s.lo, s.hi] = fund;
		lo.value = s.lo;
		hi.value = s.hi;
		hi.setCustomValidity('');
		applyStake(100, true);
	};
	const bounds = h('form', { class: 'entry-range', onsubmit: ev => {
		ev.preventDefault();
		if (lo.valueAsNumber >= hi.valueAsNumber) {
			hi.setCustomValidity(L(['Maximum must exceed minimum.', '上限须高于下限。']));
			hi.reportValidity();
			return;
		}
		s.lo = lo.valueAsNumber;
		s.hi = hi.valueAsNumber;
		update(true);
	} },
		h('span', {}, L(['Equity range · USD m', '出资区间 · 百万美元'])),
		h('div', {}, lo, '–', hi, h('button', { type: 'submit' }, L(['Apply', '应用'])),
			h('button', { type: 'button', onclick: reset }, L(['Reset', '重置']))));
	stake.addEventListener('input', () => applyStake(stake.valueAsNumber, false));
	stake.addEventListener('change', () => applyStake(stake.valueAsNumber, true));
	refresh();
	const matches = h('div', { class: 'entry-matches', 'aria-live': 'polite' });
	const root = h('div', { class: 'entry-controls' }, bounds,
		h('div', { class: 'entry-ownership' },
			h('label', { for: stake.id }, L(['Fund stake', '拟持股比例']), pctValue),
			h('div', {}, stake, presets)), matches);
	return { root, show(rows, pick) {
		const passing = rows.filter(r => fits(r, s));
		matches.replaceChildren(h('strong', {},
			L([passing.length + ' meet both tests', passing.length + ' 个市场出资与回报均达标'])),
			h('div', {}, passing.length ? passing.map(r => h('button', {
				type: 'button', onclick: () => pick(r), 'aria-label': L(['Inspect ', '查看']) + label(r),
			}, label(r))) : L(['Change the stake or equity range.', '可调整持股比例或出资区间。'])));
	} };
}

function stakeWindow(row, s) {
	const lower = 100 * s.lo / whole(row), upper = Math.min(100, 100 * s.hi / whole(row));
	const start = Math.ceil(lower * 10 - 1e-8) / 10;
	const end = Math.floor(upper * 10 + 1e-8) / 10;
	const text = lower > 100 ? L(['Below minimum at 100%', '全资也低于下限']) :
		end < start ? L(['Under 0.1 pp', '不足 0.1 个百分点']) : pct(start) + (end === start ? '' : ' – ' + pct(end));
	return h('div', { class: 'entry-window' },
		h('div', { class: 'entry-rail', 'aria-hidden': 'true' },
			h('i', { style: 'left:' + Math.min(lower, 100) + '%;width:' + Math.max(0, upper - lower) + '%' }),
			h('b', { style: 'left:' + s.stake + '%' })),
		h('span', {}, L(['Stake in range', '区间对应持股比例']), h('strong', {}, text)));
}

export function fundingReadout(row, s, rows, choose, durationView) {
	const i = row.investment, amount = cheque(row, s);
	const picker = h('select', {
		'aria-label': L(['Inspect a market', '查看市场']), onchange: ev => choose(rows.find(r => r.id === ev.target.value)),
	}, rows.map(r => h('option', { value: r.id }, label(r))));
	picker.value = row.id;
	const panel = h('div', { class: 'entry-ledger', 'data-inspect': row.id }, picker);
	if (!finite(amount)) {
		panel.append(h('p', {}, L(['Awaiting project pricing. No equity or return test is available.',
			'项目尚待定价，暂无出资和回报测算。'])), tradeLink(row));
		return panel;
	}
	const above = amount - s.hi, below = s.lo - amount;
	const message = above > 0 ? L([usd(above) + ' over limit', '超过上限 ' + usd(above)]) :
		below > 0 ? L([usd(below) + ' below minimum', '低于下限 ' + usd(below)]) : L(['In range', '区间内']);
	const item = (name, value) => h('div', {}, h('dt', {}, L(name)), h('dd', {}, value));
	panel.append(
		h('div', { class: 'entry-bill' },
			h('span', {}, L(['Peak equity to operation', '投运前峰值出资']), ' · ', s.stake, '%'),
			h('strong', {}, usd(amount)),
			h('span', { 'data-in-range': String(above <= 0 && below <= 0) }, message)),
		stakeWindow(row, s),
		h('dl', {},
			item(['Reference design', '参考方案'], i.powerMW + ' MW · ' + Number((i.hours * i.powerMW).toFixed(2)) + ' MWh'),
			item(['Time to operation', '至投运'], i.rtbMonths + L([' months', ' 个月'])),
			item(['Whole project', '整站峰值出资'], usd(whole(row)))),
		h('div', { class: 'entry-actions' },
			h('button', { type: 'button', onclick: durationView },
				L(['Check ' + i.hours + 'h design →', '核实 ' + i.hours + ' 小时方案 →'])),
			tradeLink(row)),
	);
	return panel;
}

export function fundingNotes(row) {
	const i = row.investment;
	if (!finite(whole(row))) return null;
	return h('p', { class: 'entry-method' },
		L(['Peak funding equals the largest cumulative cash shortfall through operation. Multiply by the stake to size the fund’s contribution. Debt draws at operation. Check the stake available with the seller.',
			'峰值出资取投运前累计现金缺口的最大值，乘以拟持股比例得到基金出资额。贷款在投运时提取。实际可交易份额须与卖方核实。']),
		' ', i.currency, ' ', i.peakEquityPerMW.toLocaleString('en-US', { maximumFractionDigits: 2 }),
		'/MW × ', i.powerMW, ' MW × ', i.fxToUSD, ' USD/', i.currency, ' ≈ ', usd(whole(row)), '.');
}

export function fundingPair(rows, s, save) {
	const eligible = rows.filter(r => whole(r) > 0 && hours(r) > 0);
	if (eligible.length < 2) return null;
	const market = (key, text) => h('select', {
		'aria-label': L(text), onchange: ev => {
			s[key] = ev.target.value;
			refresh();
			save();
		},
	}, eligible.map(r => h('option', { value: r.id }, label(r))));
	const first = market('left', ['First market', '对比市场一']);
	const second = market('right', ['Second market', '对比市场二']);
	const basis = h('div', { class: 'ix-segments', role: 'group', 'aria-label': L(['Comparison basis', '对比口径']) },
		[['Per project', '整站'], ['Per MW', '每 MW']].map((name, i) => h('button', {
			type: 'button', onclick: () => { s.perMW = !!i; refresh(); save(); },
		}, L(name))));
	const data = h('div', { class: 'entry-drivers', 'aria-live': 'polite' });
	const refresh = () => {
		const a = eligible.find(r => r.id === s.left) || eligible[0];
		const b = eligible.find(r => r.id === s.right && r !== a) || eligible.find(r => r !== a);
		first.value = a.id;
		second.value = b.id;
		for (const [select, other] of [[first, b], [second, a]]) {
			for (const option of select.options) option.disabled = option.value === other.id;
		}
		for (const [i, button] of [...basis.children].entries()) button.setAttribute('aria-pressed', String(!!i === s.perMW));
		const power = r => r.investment.powerMW;
		const cost = r => r.investment.capexTotal * r.investment.fxToUSD / (hours(r) * power(r) * 1000);
		const metric = (name, unit, value, precision = 0) => {
			const max = Math.max(value(a), value(b));
			const longestName = Math.max(...[a,b].map(row => [...short(row)].reduce((acc, c) => acc + (c.charCodeAt(0) > 255 ? 1.8 : 1), 0)));
			const width = max.toFixed(precision).length + (max >= 1000 ? 1 : 0);
			return h('div', { class: 'entry-column',
				style: '--name-width:' + (longestName + 1) + 'ch;--value-width:' + width + 'ch' },
				h('h4', {}, L(name), h('span', {}, unit)),
				[a,b].map(row => h('div', {},
					h('span', { title: label(row) }, short(row)),
					h('div', { class: 'entry-bar' },
						h('i', { style: 'width:' + value(row) / max * 100 + '%' })),
					h('strong', {}, value(row).toLocaleString('en-US', { minimumFractionDigits: precision, maximumFractionDigits: precision })))));
		};
		const ratio = value => (value(a) / value(b)).toFixed(2) + '×';
		data.replaceChildren(
			...(s.perMW ? [] : [metric(['Power', '额定功率'], 'MW', power)]),
			metric(['Duration', '时长'], 'h', hours),
			s.perMW ? metric(['Build & grid', '建设及并网'], 'USD/kWh', cost, 1)
				: metric(['Energy', '储能容量'], 'MWh', r => power(r) * hours(r)),
			metric(['Peak equity', '峰值出资'], s.perMW ? 'USD m/MW' : 'USD m', s.perMW ? money : whole, 2),
			h('div', { class: 'entry-ratio' },
				h('div', {},
					h('span', {}, L(s.perMW ? ['Peak equity per MW', '每 MW 峰值出资'] : ['Peak equity per project', '整站峰值出资'])),
					h('strong', {}, ratio(s.perMW ? money : whole))),
				h('p', {}, L(s.perMW
					? [short(a) + ' / ' + short(b) + ' · Compare duration and local build costs.',
						label(a) + '每 MW 峰值出资相对' + label(b) + '的倍数。留意时长和当地造价差异。']
					: [short(a) + ' / ' + short(b) + ' · Power ' + ratio(power) + ' × equity per MW ' + ratio(money) + '.',
						label(a) + '整站峰值出资相对' + label(b) + '的倍数。功率比为 ' + ratio(power) + '，每 MW 出资比为 ' + ratio(money) + '。']))));
	};
	refresh();
	return h('section', { class: 'entry-pair' },
		h('header', {}, h('h3', {}, L(['What drives the funding gap?', '单站出资差在哪？'])),
			h('div', { class: 'entry-pair-select' }, first, ' / ', second), basis),
		data);
}
