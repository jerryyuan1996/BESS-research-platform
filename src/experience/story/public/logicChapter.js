import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { s, uid } from '../kit/svg.js';
import { sourceButton } from '../../../components/sourcePopup.js';
import { SYSTEM_STEPS, REVENUE_ROUTES, PAYMENT_STEPS, deliveryState } from './logicChapterContent.js';
import './logicChapter.css';

const P = (value, cls = '') => h('p', { class: cls }, L(value));
const replace = (target, ...children) => target.replaceChildren(...children.filter((child) => child != null));
const button = (label, fn, attrs = {}) => h('button', { type: 'button', onclick: fn, ...attrs }, L(label));
const label = (x, y, value, cls = '') => s('text', { x, y, 'text-anchor': 'middle', class: cls }, L(value));
// Line elevations keep project equipment distinct from instructions and money.
// Node centres and ports are shared by the desktop and compact diagrams.
const elevations = {
	solar: 'M-32 19h64 M-23 13v6 M22 13v6 M-34 11l9-27h50l9 27z M-31 2h62 M-28-7h56 M-13-16l-4 27 M0-16v27 M13-16l4 27',
	wind: 'M-29 28h58 M-4 28l3-36h2l3 36 M0-9l-3-7 3-17 2 18z M0-9l8 1 14 12-18-8z M0-9l-5 7-17 6 14-11z',
	hybrid: 'M-32 25h64 M-22 25l2-35h2l2 35 M-19-10l-2-7 2-13 2 16z M-19-10l5 1 12 9-14-6z M-19-10l-3 5-13 5 10-9z M-8 19l6-18h30l6 18z M-5 10h36 M8 1L6 19 M18 1l2 18 M0 19v6 M26 19v6',
	battery: 'M-35-17h70v37h-70z M-35-13h70 M-35 16h70 M-29 20v4h8v-4 M21 20v4h8v-4 M-19-13v29 M-6-13v29 M7-13v29 M20-13v29 M-31-8h8 M-31-4h8 M-31 0h8 M-31 4h8 M-31 8h8 M24-8h7 M24-4h7 M24 0h7 M24 4h7 M24 8h7',
	grid: 'M-26 30h52 M-19 30l11-29 4-28 4-5 4 5 4 28 11 29 M-4-27l12 28h-16l12-28 M-8 1l27 29 M8 1l-27 29 M-12 13h24 M-24-17h48l-20-6h-8z M-29-3h58L7-10H-7z M-24-17v6 M24-17v6 M-29-3v6 M29-3v6',
	load: 'M-33 26h66 M-29 26v-40h12v10l14-10v10l14-10v10l14-10v40 M-30-14l1-15h9l2 15 M-24 2h9v7h-9z M-9 2h9v7h-9z M6 26V9h13v17 M8 14h9 M8 19h9',
	contract: 'M-20-27h30l11 11v43h-41z M10-27v11h11 M-13-16h13 M-13-7h26 M-13 0h26 M-13 7h15 M-13 19h6l6-8 2 7 6-4 6 4',
	signal: 'M-30-20h60v38h-60z M0 18v6 M-15 24h30 M-26 0h9l5-8 7 18 7-24 7 20 5-6h12',
	payer: 'M-31 26h62 M-25 26v-44h19v44 M-6-8h25v34 M-19-25h10v7 M-22-10h13 M-22-3h13 M-22 4h13 M-22 11h13 M0-1h13 M0 6h13 M0 13h13 M1 26v-7h10v7',
};
const supply = { wa: 'solar', ie: 'wind', nem: 'hybrid', ercot: 'hybrid', de: 'hybrid', jp_hokkaido: 'wind' };
function node(x, y, kind, title, active = false) {
	return s(
		'g',
		{ class: 'il-node' + (active ? ' is-active' : ''), transform: `translate(${x} ${y})` },
		s('rect', { x: -44, y: -44, width: 88, height: 88, class: 'il-frame' }),
		s('path', { d: 'M-44-31v-13h13 M31-44h13v13 M44 31v13h-13 M-31 44h-13v-13', class: 'il-corners' }),
		s('path', { d: elevations[kind], class: 'il-icon' }),
		label(0, 68, title),
	);
}
// Narrow three-column diagrams need room for words such as “Emergency demand”.
// Retain one accessible text node per label, with a second baseline when needed.
function wrapNodeLabels(svg) {
	for (const el of svg.querySelectorAll('.il-node text')) {
		const words = el.textContent.split(' ');
		if (words.length < 2 || el.textContent.length < 15) continue;
		let split = 1;
		for (let i = 2; i < words.length; i++) {
			if (
				Math.abs(words.slice(0, i).join(' ').length - el.textContent.length / 2) <
				Math.abs(words.slice(0, split).join(' ').length - el.textContent.length / 2)
			)
				split = i;
		}
		el.replaceChildren(
			words.slice(0, split).join(' ') + ' ',
			s('tspan', { x: el.getAttribute('x'), dy: '1.2em' }, words.slice(split).join(' ')),
		);
	}
}

function svgBase(title, desc, small) {
	const id = uid('italy-logic'),
		svg = s('svg', {
			viewBox: small ? '0 0 380 390' : '0 0 860 390',
			role: 'img',
			'aria-labelledby': id + '-title ' + id + '-desc',
			class: 'il-diagram',
		});
	svg.append(s('title', { id: id + '-title' }, L(title)), s('desc', { id: id + '-desc' }, L(desc)));
	const arrow = id + '-arrow';
	svg.dataset.arrow = arrow;
	svg.append(
		s(
			'defs',
			{},
			s(
				'marker',
				{ id: arrow, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' },
				s('path', { d: 'M0 0L10 5L0 10z', fill: 'context-stroke' }),
			),
		),
	);
	return svg;
}
function powerDiagram(step, blocked, small, system, market) {
	if (system) return marketPowerDiagram(system, step, blocked, small, market);
	const state = deliveryState(step, blocked),
		charging = state === 'charging',
		discharging = state === 'discharging';
	const svg = svgBase(SYSTEM_STEPS[step].title, SYSTEM_STEPS[step].body, small);
	const solar = small ? [80, 82] : [110, 112],
		grid = small ? [290, 82] : [435, 112],
		battery = small ? [80, 270] : [275, 275],
		load = small ? [290, 270] : [750, 112];
	const flow = (d, on, cls = '') =>
		svg.append(
			s('path', {
				d,
				class: `il-wire ${on ? 'il-flow' : ''} ${cls}`,
				...(on ? { 'marker-end': `url(#${svg.dataset.arrow})` } : {}),
			}),
		);
	flow(`M${solar[0] + 46} ${solar[1]}H${grid[0] - 46}`, step === 0);
	flow(small ? 'M80 128V224' : 'M110 158V275H229', charging);
	flow(small ? 'M126 270H190V82H244' : 'M321 275H435V158', discharging, 'il-discharge');
	flow(small ? 'M290 128V224' : 'M481 112H704', discharging, 'il-discharge');
	svg.append(
		node(...solar, 'solar', ['Solar generation', '光伏发电'], step < 2),
		node(...grid, 'grid', ['Grid connection', '并网连接'], discharging),
		node(...battery, 'battery', ['Battery storage', '电池储能'], step > 0),
		node(...load, 'load', ['Electricity demand', '用电需求'], discharging),
	);
	if (step === 2 && blocked) {
		const x = small ? 290 : 590,
			y = small ? 177 : 112;
		svg.append(
			s('circle', { cx: x, cy: y, r: 17, class: 'il-blocked' }),
			s('path', { d: `M${x - 7} ${y - 7}l14 14 M${x + 7} ${y - 7}l-14 14`, class: 'il-cross' }),
		);
	}
	svg.append(
		label(
			small ? 190 : 605,
			small ? 374 : 285,
			charging
				? ['Charging · losses apply', '充电中 · 存在损耗']
				: discharging
					? ['Discharging · export available', '放电中 · 具备送出条件']
					: state === 'constrained'
						? ['Export constrained · delivery limited', '出口受限 · 交付受到限制']
						: ['Surplus is local and hourly', '富余具有地点和时段属性'],
			'il-state-label',
		),
	);
	return svg;
}
function marketPowerDiagram(system, step, blocked, small, market) {
	const svg = svgBase(system.steps[step].title, system.steps[step].body, small),
		w = small ? 380 : 860;
	svg.dataset.physicalKind = system.kind;
	const constrained = step === 2 && blocked,
		on = step === 2 && !blocked;
	const wire = (d, active, cls = '') =>
		svg.append(
			s('path', {
				d,
				class: `il-wire ${active ? 'il-flow' : ''} ${cls}`,
				...(active ? { 'marker-end': `url(#${svg.dataset.arrow})` } : {}),
			}),
		);
	const cross = (x, y) =>
		svg.append(
			s('circle', { cx: x, cy: y, r: 17, class: 'il-blocked' }),
			s('path', { d: `M${x - 7} ${y - 7}l14 14 M${x + 7} ${y - 7}l-14 14`, class: 'il-cross' }),
		);
	if (system.kind === 'shift') {
		const a = small ? [80, 82] : [110, 112],
			g = small ? [290, 82] : [435, 112],
			b = small ? [80, 270] : [275, 275],
			d = small ? [290, 270] : [750, 112];
		wire(`M${a[0] + 46} ${a[1]}H${g[0] - 46}`, step === 0);
		wire(small ? 'M80 128V224' : 'M110 158V275H229', step === 1);
		wire(small ? 'M126 270H190V82H244' : 'M321 275H435V158', on, 'il-discharge');
		wire(small ? 'M290 128V224' : 'M481 112H704', on, 'il-discharge');
		svg.append(
			node(...a, supply[market] || 'solar', system.sourceLabel, step < 2),
			node(...g, 'grid', system.gridLabel, on),
			node(...b, 'battery', ['Battery', '电池'], step > 0),
			node(...d, 'load', system.loadLabel, on),
		);
		if (constrained) cross(small ? 290 : 590, small ? 177 : 112);
	} else if (system.kind === 'response') {
		const xs = small ? [65, 190, 315] : [120, 430, 740],
			y = 110;
		wire(`M${xs[0] + 44} ${y}H${xs[1] - 44}`, step > 0, 'il-obligation');
		wire(`M${xs[1] + 44} ${y}H${xs[2] - 44}`, on, 'il-obligation');
		wire(`M${xs[2]} 198V260H${xs[0]}V198`, on, 'il-discharge');
		svg.append(
			node(xs[0], y, 'grid', system.sourceLabel, step === 0 || on),
			node(xs[1], y, 'signal', system.gridLabel, step > 0),
			node(xs[2], y, 'battery', ['Response', '电池响应'], step > 0),
		);
		// Qualitative frequency trace, with no numerical axis or fabricated observation.
		svg.append(
			s('path', { d: `M${w * 0.22} 304h${w * 0.56}`, class: 'il-reference' }),
			s('path', {
				d: on
					? `M${w * 0.22} 304q${w * 0.07} -36 ${w * 0.14} 0t${w * 0.14} 0q${w * 0.07} -7 ${w * 0.14} 0h${w * 0.14}`
					: `M${w * 0.22} 304q${w * 0.07} -36 ${w * 0.14} 0t${w * 0.14} 0t${w * 0.14} 0t${w * 0.14} 0`,
				class: 'il-frequency' + (on ? ' is-restored' : ''),
			}),
		);
		if (constrained) cross(xs[2], 260);
	} else {
		const xs = small ? [65, 190, 315] : [120, 430, 740],
			y = 125;
		wire(`M${xs[0] + 44} ${y}H${xs[1] - 44}`, system.kind === 'connection' ? step > 0 && !constrained : step === 0);
		wire(`M${xs[1] + 44} ${y}H${xs[2] - 44}`, on, 'il-discharge');
		svg.append(
			node(xs[0], y, supply[market] || 'grid', system.sourceLabel, step < 2),
			node(xs[1], y, 'battery', ['Battery', '电池'], step > 0),
			node(xs[2], y, 'load', system.loadLabel, on),
		);
		if (system.kind === 'connection') {
			const gate = (xs[0] + xs[1]) / 2;
			svg.append(
				s('path', { d: `M${gate - 9} ${y - 25}v50 M${gate + 9} ${y - 25}v50`, class: 'il-access-gate' }),
				label(w / 2, 270, system.gridLabel, 'il-state-label'),
			);
			if (constrained) cross(gate, y);
		} else {
			svg.append(s('rect', { x: w / 2 - 76, y: 255, width: 152, height: 38, rx: 5, class: 'il-energy-store' }));
			for (let i = 0; i < 4; i++)
				svg.append(
					s('rect', {
						x: w / 2 - 68 + i * 35,
						y: 263,
						width: 30,
						height: 22,
						rx: 2,
						class: 'il-energy-block' + ((step === 1 || on || i === 0) && (!constrained || i === 0) ? ' is-filled' : ''),
					}),
				);
			svg.append(label(w / 2, 325, ['Usable energy for the obligation', '用于履约的可用电量'], 'il-state-label'));
			if (constrained) cross((xs[1] + xs[2]) / 2, y);
		}
	}
	svg.append(
		label(
			w / 2,
			small ? 378 : 375,
			constrained ? ['Constraint reached · delivery limited', '触及约束 · 交付受限'] : system.states[step],
			'il-state-label',
		),
	);
	return svg;
}
function paymentDiagram(route, step, delivered, small, routes = REVENUE_ROUTES) {
	const r = routes[route],
		svg = svgBase(r.label, [r.promise[0] + '. ' + r.net[0], r.promise[1] + '。' + r.net[1]], small);
	svg.dataset.paymentKind = r.kind || 'contract';
	const xs = small ? [62, 190, 318] : [125, 430, 735],
		y = small ? 116 : 140;
	for (let i = 0; i < 2; i++)
		svg.append(
			s('path', {
				d: `M${xs[i] + 44} ${y}H${xs[i + 1] - 44}`,
				class: 'il-wire il-obligation' + (step < 2 ? ' il-flow' : ''),
				'marker-end': `url(#${svg.dataset.arrow})`,
			}),
		);
	svg.append(
		node(xs[0], y, 'battery', r.kind === 'grant' ? ['Eligible build', '合格建设'] : ['Project', '项目'], true),
		node(
			xs[1],
			y,
			'contract',
			r.unit === 'Contract'
				? ['Contract rights', '合同权利']
				: [r.unit + ' · ' + (r.kind === 'grant' ? 'cost' : 'rights'), r.unit + ' · ' + (r.kind === 'grant' ? '成本' : '权利')],
			step > 0,
		),
		node(xs[2], y, 'payer', ['Payer / user', '付费／使用方'], step > 0),
	);
	const baseY = small ? 260 : 288;
	svg.append(
		s('path', {
			d: `M${xs[2]} ${y + 88}V${baseY}H${xs[0]}V${y + 88}`,
			class: 'il-wire il-payment' + (step === 2 && delivered && r.kind !== 'procurement' ? ' il-flow' : ''),
			'marker-end': `url(#${svg.dataset.arrow})`,
		}),
	);
	const cash = {
		grant: ['Eligible capital reimbursement', '合格建设成本报销'],
		toll: ['Contract fee for dispatch rights', '调度权换取合同费'],
		floor: ['Contract floor / sharing settlement', '合同保底／分成结算'],
		underwriting: ['Revenue support / sharing', '收入支持／收益分成'],
		clawback: ['Capacity payment after profit returns', '利润返还后的容量付款'],
		procurement: ['Payment terms still required', '仍需实际付款条款'],
	};
	svg.append(
		label(
			small ? 190 : 430,
			baseY + 28,
			step === 2
				? delivered
					? cash[r.kind] || ['Earned settlement → project cash', '履约结算 → 项目现金']
					: r.kind === 'grant'
						? ['Reimbursement delayed / reduced', '报销延迟／扣减']
						: r.kind === 'procurement'
							? ['Payment terms still required', '仍需实际付款条款']
							: ['Deductions / penalties may apply', '可能扣减／罚款']
				: ['Rights and delivery come before cash', '先明确权利，再履约结算'],
			'il-state-label',
		),
	);
	if (r.kind === 'toll' && step === 1)
		svg.append(
			s('path', {
				d: `M${xs[2]} ${y - 54}V${y - 78}H${xs[0]}V${y - 54}`,
				class: 'il-wire il-control il-flow',
				'marker-end': `url(#${svg.dataset.arrow})`,
			}),
			label(xs[1], y - 90, ['Dispatch instruction', '调度指令'], 'il-state-label'),
		);
	if (['clawback', 'underwriting'].includes(r.kind) && step === 2)
		svg.append(
			s('path', {
				d: `M${xs[0]} ${baseY + 53}H${xs[2]}`,
				class: 'il-wire il-return',
				'marker-end': `url(#${svg.dataset.arrow})`,
			}),
			label(xs[1], baseY + 78, ['Required revenue return / sharing →', '应返还收益／分成 →'], 'il-state-label'),
		);
	if (step === 2 && !delivered)
		svg.append(s('circle', { cx: xs[1], cy: baseY, r: 13, class: 'il-blocked' }), label(xs[1], baseY + 5, '!', 'il-warning'));
	return svg;
}
function references(data, keys) {
	return sourceButton(
		() =>
			h(
				'div',
				{},
				h('h4', {}, L(['Evidence for this explanation', '本章解释的依据'])),
				h(
					'ul',
					{},
					keys
						.map((key) => data.sources[key])
						.filter(Boolean)
						.map((source) =>
							h(
								'li',
								{},
								h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.title),
								source.locator ? P(source.locator) : null,
								source.checkedOn ? P(['Checked ' + source.checkedOn, '核对日期 ' + source.checkedOn]) : null,
							),
						),
				),
			),
		['Official evidence & scope', '官方依据与适用范围'],
	);
}

export function renderChapter(data, id, ctx, config = null) {
	const system = id === 'system',
		root = h('article', {
			class: 'public-chapter market-logic',
			'data-chapter': id,
			'data-market': data.marketId,
			'data-market-logic': data.marketId,
		});
	const systemConfig = config?.system,
		systemSteps = systemConfig?.steps || SYSTEM_STEPS,
		routes = config?.routes || REVENUE_ROUTES;
	const saved = ctx.selection ?? {};
	let step = saved.step ?? 0,
		route = saved.route ?? Object.keys(routes)[0],
		blocked = saved.blocked ?? false,
		delivered = saved.delivered ?? true,
		timer = null,
		playing = false;
	const compact = globalThis.matchMedia?.('(max-width:720px)');
	const steps = system ? systemSteps.map((s) => s.label) : PAYMENT_STEPS;
	const title = system
		? systemConfig?.title || [
				'Storage moves energy through time. Location decides whether it can deliver.',
				'储能搬移电量，选址决定能否兑现。',
			]
		: ['Choose the revenue route. Who pays and for what?', '谁付钱，买的是什么？'];
	root.append(
		h('h3', { tabindex: -1 }, L(title)),
		P(
			system
				? [
						'Select the last step to test what happens when delivery is constrained.',
						'进入第三步，看看履约受限会带来什么影响。',
					]
				: [
						'Compare each route separately. Count revenue together only when the obligations can be met at the same time.',
						'逐项比较收入。只有确认电站能同时履约，才能合并计算。',
					],
			'il-intro',
		),
	);
	const routeControls = h('div', { class: 'il-routes', role: 'group', 'aria-label': L(['Revenue route', '收入路径']) });
	if (!system) {
		Object.entries(routes).forEach(([key, r]) =>
			routeControls.append(
				button(
					r.label,
					() => {
						route = key;
						stop();
						step = 0;
						delivered = true;
						draw();
					},
					{ 'data-revenue-route': key },
				),
			),
		);
		root.append(routeControls);
	}
	// The diagram and named settlement party come first, with the full breakdown below.
	const brief = h('div', { class: 'il-route-brief' });
	const nav = h('div', { class: 'il-steps', role: 'group', 'aria-label': L(['Explanation steps', '逻辑步骤']) });
	const illustration = h('div', { class: 'il-illustration' }),
		copy = h('div', { class: 'il-copy', 'aria-live': 'polite' }),
		controls = h('div', { class: 'il-controls' });
	const shell = h('div', { class: 'il-storyboard' }, illustration, copy);
	const play = button(
		['Play the sequence', '播放流程'],
		() => {
			if (playing) {
				stop();
				root.classList.add('is-paused');
				return;
			}
			step = 0;
			playing = true;
			draw();
			tick();
		},
		{ class: 'il-play' },
	);
	function stop() {
		playing = false;
		clearTimeout(timer);
		play.textContent = L(['Replay the sequence', '重播流程']);
		play.setAttribute('aria-pressed', 'false');
		root.dataset.playing = 'false';
	}
	function tick() {
		timer = setTimeout(() => {
			if (!ctx.alive() || !root.isConnected || document.hidden) {
				stop();
				return;
			}
			if (step === 2) {
				stop();
				return;
			}
			step++;
			draw();
			tick();
		}, 2800);
	}
	steps.forEach((label, index) =>
		nav.append(
			button(
				label,
				() => {
					stop();
					step = index;
					draw();
				},
				{ 'data-logic-step': index },
			),
		),
	);
	nav.addEventListener('keydown', (event) => {
		const index = Number(event.target.dataset.logicStep);
		if (!Number.isInteger(index)) return;
		const next =
			event.key === 'ArrowRight'
				? Math.min(2, index + 1)
				: event.key === 'ArrowLeft'
					? Math.max(0, index - 1)
					: event.key === 'Home'
						? 0
						: event.key === 'End'
							? 2
							: null;
		if (next === null) return;
		event.preventDefault();
		stop();
		step = next;
		draw();
		nav.querySelectorAll('button')[next].focus();
	});
	controls.append(
		play,
		P(['Schematic · no numerical dispatch or price simulation', '机制示意 · 非数值调度或价格模拟'], 'il-schematic'),
	);
	const takeaway = h('div', { class: 'il-takeaway', 'aria-live': 'polite' });
	root.append(nav, shell, controls, takeaway);
	if (!system) root.append(brief);
	function draw() {
		const small = compact?.matches;
		Object.assign(saved, { step, route, blocked, delivered });
		const restoreConditionFocus = copy.querySelector('.il-condition') === document.activeElement;
		root.classList.remove('is-paused');
		nav.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(step === i)));
		routeControls
			.querySelectorAll('button')
			.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.revenueRoute === route)));
		play.textContent = L(playing ? ['Pause', '暂停'] : ['Play the sequence', '播放流程']);
		play.setAttribute('aria-pressed', String(playing));
		root.dataset.playing = String(playing);
		root.dataset.step = String(step);
		root.dataset.route = system ? 'physical' : route;
		if (system) {
			const content = systemSteps[step],
				constrained = step === 2 && blocked,
				condition = systemConfig?.condition;
			illustration.replaceChildren(powerDiagram(step, blocked, small, systemConfig, data.marketId));
			illustration.dataset.flow = systemConfig
				? constrained
					? 'constrained'
					: `${systemConfig.kind}-${step}`
				: deliveryState(step, blocked);
			illustration.dataset.physicalKind = systemConfig?.kind || 'shift';
			replace(
				copy,
				P(steps[step], 'il-eyebrow'),
				h('h4', {}, L(content.title)),
				P(content.body),
				step === 2
					? button(
							blocked
								? condition?.restore || ['Restore export access', '恢复送出条件']
								: condition?.try || ['Try: export constrained', '试试看：出口受限'],
							() => {
								stop();
								blocked = !blocked;
								draw();
							},
							{ class: 'il-condition', 'aria-pressed': String(blocked) },
						)
					: null,
				constrained
					? P(
							condition?.alert || [
								'The energy remains available in the battery, but grid access limits delivery. A high evening price alone does not secure the sale.',
								'电量仍可能留在电池内，但并网条件限制交付。仅有晚间高价，并不能保证卖出电量。',
							],
							'il-alert',
						)
					: null,
			);
			takeaway.replaceChildren(
				h('strong', {}, L(['Check before investing', '投资前核验'])),
				P(
					constrained
						? condition?.check || [
								'Test both import and export limits in the connection agreement, including when each limit applies.',
								'核验并网协议的充电、放电上限，以及各上限生效的时段。',
							]
						: content.takeaway,
				),
			);
		} else {
			const r = routes[route];
			brief.hidden = !(r.uses?.length || r.parties?.length);
			replace(
				brief,
				r.uses?.length
					? h(
							'section',
							{ class: 'il-uses' },
							h('h4', {}, L(['What the battery does on this route', '电池在这条路径上的具体用途'])),
							h(
								'ol',
								{},
								r.uses.map((use) => h('li', {}, h('strong', {}, L(use.title)), h('span', {}, L(use.body)))),
							),
						)
					: null,
				r.parties?.length
					? h(
							'section',
							{ class: 'il-parties' },
							h('h4', {}, L(['Who pays, who uses', '谁付费，谁使用'])),
							h(
								'dl',
								{},
								r.parties.map((party) =>
									h(
										'div',
										{},
										h('dt', {}, L(party.role)),
										h('dd', {}, h('strong', {}, L(party.who)), h('span', {}, L(party.note))),
									),
								),
							),
						)
					: null,
			);
			illustration.replaceChildren(paymentDiagram(route, step, delivered, small, routes));
			replace(
				copy,
				P(L(r.label), 'il-eyebrow'),
				h('h4', {}, L(step === 0 ? r.promise : step === 1 ? r.right : r.pay)),
				P(
					step === 0
						? [
								'The contract or trade defines the service and its measurement. Installed battery size alone does not establish a payment.',
								'合同或交易先定义服务与计量口径。电池建成的规模，本身不等于有权获得的收入。',
							]
						: step === 1
							? [
									'Identify who may schedule the battery and which obligations reserve its capacity. One unit of capacity cannot be promised twice in the same period.',
									'确认谁有权安排电池运行、哪些义务占用了容量。同一时段的一份容量，不能重复承诺。',
								]
							: r.net,
				),
				h(
					'div',
					{ class: 'il-counterparty' },
					h('span', {}, L(r.parties?.[0]?.role || ['Counterparty / user', '交易对手／使用者'])),
					h('strong', {}, L(r.parties?.[0]?.who || r.counterparty)),
				),
				step === 2 && r.kind !== 'procurement'
					? button(
							delivered
								? r.kind === 'grant'
									? ['Try: expenditure fails eligibility', '试试看：支出不符合资格']
									: ['Try: delivery obligation missed', '试试看：未完成交付义务']
								: ['Restore eligibility / delivery', '恢复资格／履约'],
							() => {
								stop();
								delivered = !delivered;
								draw();
							},
							{ class: 'il-condition', 'aria-pressed': String(!delivered) },
						)
					: null,
				step === 2 && !delivered
					? P(
							r.kind === 'grant'
								? [
										'Ineligible costs or unmet milestones can delay or reduce support and may trigger repayment under the grant agreement.',
										'不合格成本或未完成节点可能延迟、减少拨款，并可能触发资助协议的返还要求。',
									]
								: [
										'The contract or market settlement determines deductions and penalties. A headline premium is not unconditional net cash.',
										'扣减与罚款由合同或市场结算规则确定。名义费用并非无条件到账的净现金。',
									],
							'il-alert',
						)
					: null,
			);
			takeaway.replaceChildren(h('strong', {}, L(['Check before counting this income', '计入收入前核验'])), P(r.check));
		}
		if (small) wrapNodeLabels(illustration);
		const alert = copy.querySelector('.il-alert');
		if (alert) illustration.querySelector('desc').textContent += ' ' + alert.textContent;
		if (restoreConditionFocus) copy.querySelector('.il-condition')?.focus({ preventScroll: true });
	}
	if (ctx.signal) {
		compact?.addEventListener('change', draw, { signal: ctx.signal });
		ctx.signal.addEventListener('abort', stop, { once: true });
	}
	draw();
	root.append(
		h(
			'div',
			{ class: 'il-next-read' },
			P(
				system
					? [
							'Next, check who pays for this service and when they can reduce payment.',
							'接下来核对谁为这项服务付款，以及什么情况下会扣款。',
						]
					: [
							'Check the signed agreement, grid limits and full project cost against the return assumptions.',
							'逐项核对已签合同、并网限制和项目总成本是否支持回报测算。',
						],
			),
			!system
				? button(['Return to the investment case →', '回到当前投资方案 →'], ctx.investment, { class: 'ix-button' })
				: null,
			references(
				data,
				system
					? systemConfig?.sources || ['SRC-IT-21', 'SRC-IT-05', 'SRC-IT-06']
					: Object.values(routes)
							.flatMap((r) => r.sources)
							.filter((v, i, a) => a.indexOf(v) === i),
			),
		),
	);
	return root;
}
