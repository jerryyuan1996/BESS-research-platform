import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { marketName, finite } from './model.js';
export const usd = value => finite(value) ? '$' + value.toFixed(2) + 'm' : '—';
const short = row => L(row.market.manifest.shortName);
const label = row => L(marketName(row));
const money = row => row.investment?.peakEquityPerMW * row.investment?.fxToUSD / 1e6;
const whole = row => money(row) * row.investment?.powerMW;
export const cheque = (row, s) => whole(row) * s.stake / 100;
export const hours = row => row.investment?.hours ?? row.play?.hours ?? row.market.comparison.archetype.durationHours;
export const tradeLink = (row, className = 'ix-text-link', compact = false) => h('a', {
	href: '/storage.html?lang=' + L(['en','zh']) + '&market=' + row.id, class: className,
	'aria-label': L(['Simulate trading · ', '模拟交易 · ']) + label(row),
}, L(compact ? ['Simulate ↗', '交易模拟 ↗'] : ['Simulate trading ↗', '模拟储能交易 ↗']));

// A comparison has one basis. Retired stake, range, axis and gap parameters never alter the plot.
export function readScenario(p, rows) {
	const valid=id=>rows.some(r=>r.id===id && whole(r)>0);
	return {
		stake:100, basis:'hold', length: rows.some(r=>String(hours(r))===p.get('hours'))?p.get('hours'):'',
		perMW:p.get('per')==='mw',
		left:valid(p.get('left'))?p.get('left'):'wa',
		right:valid(p.get('right'))?p.get('right'):'fi',
	};
}
export function saveScenario(p,s){
	if (s.length) p.set('hours', s.length);
	if (s.perMW) p.set('per', 'mw');
	if (s.left !== 'wa') p.set('left', s.left);
	if (s.right !== 'fi') p.set('right', s.right);
}

export const fixedAxis={
	kind:'fixed',
	title:['Fixed share of first-year revenue','首年固定收入占比'],
	ticks:[0,25,50,75,100],tick:x=>x+'%',
	value:r=>finite(r.investment?.secured)?r.investment.secured*100:null,
	read:r=>finite(r.investment?.secured)?(r.investment.secured*100).toFixed(2)+'%':'—'
};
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
