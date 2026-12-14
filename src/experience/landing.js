import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app } from '../app/state.js';
import { siteHeader, siteFooter, link } from './chrome.js';
import { INVESTMENT_LOGICS } from '../marketOutlook/framework.js';
import { FUND_SCREEN } from './fundScreen.js';
import { primaryChecks } from './primaryChecks.js';
import './landing.css';

const percent = (x) => (Number.isFinite(x) ? (100 * x).toFixed(2) + '%' : '—');
const groups = [
	[
		['What service does the buyer need?', '买方为什么愿意付费？'],
		['L1', 'L6'],
	],
	[
		['Will the site still have an advantage at opening?', '投运后，这个站点还有优势吗？'],
		['L2', 'L3', 'L5', 'L7'],
	],
	[['Will cash after costs and tax meet the hurdle?', '扣掉成本和税，回报够吗？'], ['L4']],
];
const labels = {
	'enter-now': ['Advance', '优先推进'],
	opportunistic: ['Situational', '择机投入'],
	wait: ['Watch', '保持观察'],
	avoid: ['Pass', '暂缓投入'],
	research: ['Research', '继续研究'],
	'build-position': ['Build position', '提前布局'],
	'not-accessible': ['Not accessible', '暂不开放'],
};
const evidence = {
	thin: ['Thin evidence', '证据有限'],
	fair: ['Fair evidence', '证据尚可'],
	strong: ['Strong evidence', '证据充分'],
};
const path = (r) => '/markets/' + r.slug + (r.play ? '?play=' + encodeURIComponent(r.play) : '');
const openQuestions = new Set(['L1']);

function cover({ rows, on, total }) {
	const overview = ['Global BESS atlas', '全球储能投资地图'];
	const heading = h('h1', {}, L(overview));
	const map = h('div', { class: 'orbit-map' });
	const foot = h('div', { class: 'orbit-grid-note' });
	const detail = h('div', { class: 'fund-check', id: 'case-check', 'aria-live': 'polite', 'aria-atomic': 'true' });
	const browse = h(
		'button',
		{ class: 'orbit-browse', type: 'button', 'aria-haspopup': 'dialog', disabled: '' },
		L(['All ' + total + ' markets', '全部 ' + total + ' 个市场']),
		'  ↗',
	);
	const stage = h(
		'section',
		{ class: 'orbit-stage', 'aria-label': L(['Night lights and grid map', '夜光与电网分布图']) },
		map,
		h(
			'div',
			{ class: 'orbit-title' },
			h('div', { class: 'orbit-dateline' }, 'BESS  /  ', L(['INFRASTRUCTURE', '基础设施基金']), '  ·  ', on),
			heading,
		),
		foot,
	);
	const shortlist = h(
		'div',
		{ class: 'fund-cases' },
		h('div', { class: 'orbit-kicker' }, h('h2', {}, L(['Fund shortlist', '基金关注市场'])), browse),
		h(
			'div',
			{ class: 'orbit-columns' },
			h('span', {}, L(['Market  /  Fund view', '市场  /  基金建议'])),
			h('span', {}, L(['Hold IRR  /  Target', '持有回报率  /  目标'])),
		),
	);
	const rail = h(
		'aside',
		{ class: 'orbit-rail', 'aria-label': L(['Market selection and research', '市场选择与研究']) },
		shortlist,
		detail,
		h(
			'details',
			{ class: 'fund-reading' },
			h('summary', {}, L(['How to read the comparison', '怎么看回报率？'])),
			h(
				'p',
				{},
				L([
					'The comparison uses nominal, annual, all-equity IRR after project tax for a ready-to-build asset. It includes construction costs and assumes zero purchase cost for project rights. The recommended entry stage may differ.',
					'为便于比较，统一从可开工阶段测算全股权、项目税后名义年化回报率（IRR）。计入建设成本，项目权购买价按零计算。基金建议的实际入场阶段可能不同。',
				]),
			),
		),
		h(
			'div',
			{ class: 'orbit-rail-foot' },
			link('/briefing', ['Investment brief →', '查看投资简报 →'], 'landing-enter'),
			link('/returns', ['Compare all markets →', '比较全球市场 →']),
		),
	);
	const lab = h('a', { class: 'orbit-lab' });
	const hero = h('section', { class: 'landing-hero' }, stage, rail, lab);
	let globe, selected;
	const initial = new URLSearchParams(location.search).get('orbit');
	function select(row, zoom = true) {
		if (!row) return;
		const r = rows.find((x) => x.id === row.id) || row;
		selected = zoom ? r : null;
		heading.textContent = zoom ? L(r.name) : L(overview);
		shortlist.querySelector('h2').textContent =
			zoom && !rows.includes(r) ? L(['Market research', '市场研究']) : L(['Fund shortlist', '基金关注市场']);
		hero.classList.toggle('is-focused', zoom);
		lab.href = '/storage.html?lang=' + app.lang + (zoom ? '&market=' + encodeURIComponent(r.id) : '');
		lab.textContent = zoom
			? L(['Trading simulator ↗', '模拟交易策略 ↗'])
			: L(['Battery dispatch in 3D ↗', '储能交易 3D 演示 ↗']);
		lab.setAttribute('aria-label', zoom ? L(r.name) + ' · ' + lab.textContent : lab.textContent);
		for (const b of shortlist.querySelectorAll('[data-fund-row]'))
			b.setAttribute('aria-pressed', String(b.dataset.fundRow === r.id));
		const b = r.parts,
			check = primaryChecks[r.play];
		const gap = r.priced ? (r.hold - r.target) * 100 : null;
		detail.replaceChildren(
			h(
				'div',
				{ class: 'fund-explain' },
				h('div', { class: 'fund-check-header' }, h('strong', {}, L(r.name)), h('span', {}, L(labels[r.call]))),
				h(
					'div',
					{ class: 'fund-design' },
					L(r.label || ['Research only', '仅作研究']),
					r.evidence ? '  ·  ' + L(evidence[r.evidence] || evidence.thin) : '',
				),
				r.priced
					? h(
							'div',
							{ class: 'fund-key' },
							h('div', {}, h('b', {}, percent(r.hold)), L(['All-equity IRR', '全股权持有回报'])),
							h('div', {}, h('b', {}, percent(r.target)), L(['Fund target', '基金目标回报'])),
							h(
								'div',
								{ class: gap >= 0 ? 'above' : 'below' },
								h('b', {}, gap >= 0 ? '+' : '', gap.toFixed(2)),
								L(['Gap (pp)', '差额（百分点）']),
							),
						)
					: h(
							'p',
							{ class: 'orbit-unpriced' },
							L(['Insufficient inputs to price this case', '资料不足，暂不测算回报']),
						),
				h('p', { class: 'orbit-action' }, L(check?.note || r.action)),
				b
					? h(
							'p',
							{ class: 'fund-parts' },
							r.currency,
							' · ',
							L(['Target ', '目标 ']),
							percent(r.target),
							' = ',
							L(['base ', '基准 ']),
							percent(b.government),
							' + ',
							L(['stage ', '阶段 ']),
							percent(b.investorStage),
							' + ',
							L(['risk ', '风险 ']),
							percent(b.merchant),
						)
					: null,
				link(
					path(r),
					r.play ? ['Review investment case →', '查看投资方案 →'] : ['Market research →', '查看市场研究 →'],
					'ix-text-link',
				),
			),
			...(check
				? [
						h(
							'div',
							{ class: 'fund-sources', role: 'group', 'aria-label': L(['Primary sources', '原始资料']) },
							...check.sources.map(([href, title]) =>
								h('a', { href, rel: 'noopener noreferrer', target: '_blank' }, L(title), ' ↗'),
							),
						),
					]
				: []),
		);
		if (zoom) detail.querySelector('.fund-explain').after(lab);
		else hero.append(lab);
		if (!hero.isConnected) return;
		const url = new URL(location.href);
		if (zoom) url.searchParams.set('orbit', r.id);
		else url.searchParams.delete('orbit');
		history.replaceState(history.state, '', url);
		globe?.focus(selected);
		if (matchMedia('(max-width: 900px)').matches && stage.getBoundingClientRect().top < -48)
			stage.scrollIntoView({ block: 'start', behavior: 'instant' });
	}
	for (const [index, r] of rows.entries()) {
		shortlist.append(
			h(
				'button',
				{
					type: 'button',
					class: 'fund-row',
					'data-fund-row': r.id,
					'aria-controls': detail.id,
					onclick: () => select(r),
				},
				h('span', { class: 'orbit-rank' }, String(index + 1).padStart(2, '0')),
				h('span', { class: 'fund-row-name' }, h('strong', {}, L(r.name)), h('small', {}, L(labels[r.call]))),
				h('span', { class: 'fund-rate' }, percent(r.hold), h('small', {}, ' / ', percent(r.target))),
			),
		);
	}
	select(rows[0], false);
	import('./orbit.js')
		.then(({ mountOrbit, ORBIT_ROWS }) => {
			if (!hero.isConnected) return;
			globe = mountOrbit({ stage, map, browse, foot, select, labels, rows, hero });
			const deepLink = ORBIT_ROWS.find((r) => r.id === initial);
			if (selected || deepLink) select(selected || deepLink);
		})
		.catch(() => {
			if (!hero.isConnected) return;
			browse.replaceWith(link('/returns', ['All markets →', '全部市场 →']));
			foot.replaceChildren(
				L(['The map is unavailable. The fund research is still accessible.', '地图暂时无法加载，仍可查阅投资研究。']),
			);
		});
	return hero;
}

function screen({ counts, priced, above, total }) {
	const stage = (number, label) => h('li', {}, h('b', {}, number), L(label));
	return h(
		'section',
		{ class: 'fund-overview', 'aria-label': L(['Fund screening', '基金筛选']) },
		h(
			'ol',
			{},
			stage(total, ['Markets', '覆盖市场']),
			stage(priced, ['Modelled', '可测算回报']),
			stage(above, ['Meet target', '全股权达标']),
			stage(counts['enter-now'] || 0, ['Advance', '优先推进']),
		),
		link('/policy#event-watch', ['Policy calendar ↗', '政策日历 ↗'], 'ix-text-link'),
	);
}

function illustration(logic) {
	const diagram = h('span', { class: 'framework-diagram' });
	logic.steps.forEach((step, index) => {
		if (index) diagram.append(h('span', { class: 'framework-operator' }, logic.signs[index - 1]));
		diagram.append(h('span', { class: 'framework-step' }, L(step)));
	});
	return h(
		'span',
		{ class: 'framework-visual' },
		logic.example ? h('small', { class: 'framework-example' }, L(['Example', '计算示例'])) : null,
		diagram,
	);
}

function frameworkQuestion(logic) {
	const detail = h(
		'details',
		{ class: 'landing-logic', 'data-logic': logic.id, id: 'framework-' + logic.id },
		h(
			'summary',
			{},
			h(
				'span',
				{ class: 'framework-question' },
				h('span', { class: 'framework-id' }, logic.id),
				h('strong', {}, L(logic.title)),
			),
			illustration(logic),
			h('span', { class: 'framework-toggle', 'aria-hidden': 'true' }, '+'),
		),
		h(
			'div',
			{ class: 'framework-body' },
			h('p', {}, L(logic.explanation)),
			h(
				'dl',
				{},
				h('dt', {}, L(['What to compare', '看哪些数'])),
				h('dd', {}, L(logic.indicators)),
				h('dt', {}, L(['How to use it', '怎么判断'])),
				h('dd', {}, L(logic.decision)),
			),
			link(
				'/data?logic=' + logic.id + '#market-conclusions',
				['See how the markets compare', '查看各市场对这个问题的结论'],
				'ix-text-link',
			),
		),
	);
	detail.open = openQuestions.has(logic.id);
	detail.addEventListener('toggle', () => {
		if (!detail.isConnected) return;
		if (detail.open) openQuestions.add(logic.id);
		else openQuestions.delete(logic.id);
	});
	return detail;
}
export function renderLanding(container) {
	container.classList.add('ix-app');
	const { counts } = FUND_SCREEN;
	const main = h(
		'main',
		{ id: 'ix-main', class: 'landing', tabindex: -1 },
		cover(FUND_SCREEN),
		screen(FUND_SCREEN),
		h(
			'div',
			{ class: 'ix-container fund-counts' },
			h('span', {}, L(['Browse by decision', '按基金建议查看'])),
			Object.entries(labels)
				.filter(([k]) => counts[k])
				.map(([key, title]) =>
					link('/returns?call=' + key, [title[0] + ' · ' + counts[key], title[1] + ' · ' + counts[key]], 'fund-count'),
				),
		),
		h(
			'section',
			{ id: 'investment-logics', class: 'ix-container landing-framework' },
			h('h2', {}, L(['How a battery earns its return', '一座储能电站如何赚钱'])),
			h(
				'p',
				{ class: 'framework-intro' },
				L([
					'Follow the money from the buyer to the owner. Open a question to compare markets.',
					'从买方付费到业主收款，逐步核对现金流。展开问题可对比各市场依据。',
				]),
			),
			h(
				'a',
				{ class: 'ix-text-link', href: '/storage.html?lang=' + app.lang + '&product=fi-fcr' },
				L(['Why pay for standby capacity? See the 3D example →', '电池没放电，为什么也能收费？查看 3D 算例 →']),
			),
			groups.map(([q, ids], n) =>
				h(
					'section',
					{ class: 'fund-question' },
					h('h3', {}, '0' + (n + 1) + '  ', L(q)),
					ids.map((id) => frameworkQuestion(INVESTMENT_LOGICS.find((x) => x.id === id))),
				),
			),
		),
	);
	container.replaceChildren(siteHeader('home'), main, siteFooter());
	const hash = window.location.hash;
	if (hash === '#investor-perspectives') window.history.replaceState({}, '', location.pathname + location.search);
	if (hash === '#investment-logics') requestAnimationFrame(() => main.querySelector(hash)?.scrollIntoView());
}
