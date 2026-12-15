import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app } from '../app/state.js';
import { siteHeader, siteFooter, link } from './chrome.js';
import { FUND_SCREEN } from './fundScreen.js';
import { primaryChecks } from './primaryChecks.js';
import './landing.css';

const percent = (x) => (Number.isFinite(x) ? (100 * x).toFixed(2) + '%' : '—');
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
		h('div', { class: 'orbit-window', 'aria-hidden': 'true' }),
		h(
			'div',
			{ class: 'orbit-title' },
			h('div', { class: 'orbit-dateline' }, L(['INFRASTRUCTURE', '基础设施基金']), '  ·  ', on),
			heading,
		),
		foot,
	);
	const shortlist = h(
		'div',
		{ class: 'fund-cases' },
		h(
			'div',
			{ class: 'orbit-columns' },
			h('span', {}, L(['Market  /  Fund view', '市场  /  基金建议'])),
			h('span', {}, L(['Hold IRR  /  Target', '持有回报率  /  目标'])),
		),
	);
	const railTitle = h('h2', {}, L(['Fund shortlist', '基金关注市场']));
	const panel = h(
		'div',
		{ class: 'orbit-panel', id: 'orbit-panel' },
		shortlist,
		detail,
		h('p', { class: 'orbit-grid-reading' }),
		h(
			'details',
			{ class: 'fund-reading' },
			h('summary', {}, L(['How to read the comparison', '怎么看回报率？'])),
			h('p', {}, L([
				'Figures show nominal annual IRR after project tax with no debt. The comparison starts at ready-to-build, includes construction costs and assumes no purchase price for project rights. The recommended entry stage may differ.',
				'对比采用全股权、项目税后名义年化回报率（IRR）。统一从可开工阶段测算，计入建设成本，项目权购买价按零计算。建议入场阶段可能不同。',
			])),
		),
		h(
			'div',
			{ class: 'orbit-rail-foot' },
			link('/briefing', ['Investment brief →', '查看投资简报 →'], 'landing-enter'),
			link('/returns', ['Compare all markets →', '比较全球市场 →']),
		),
	);
	const fold = h('button', {
		type: 'button', class: 'orbit-fold', 'aria-controls': panel.id,
		onclick: () => setCollapsed(!panel.hidden),
	});
	const rail = h(
		'aside',
		{ class: 'orbit-rail', 'aria-label': L(['Market selection and research', '市场选择与研究']) },
		h('div', { class: 'orbit-kicker' }, railTitle, browse, fold),
		panel,
	);
	const lab = h('a', { class: 'orbit-lab' });
	const hero = h('section', { class: 'landing-hero' }, stage, rail, lab);
	function setCollapsed(closed) {
		panel.hidden = closed;
		hero.classList.toggle('is-collapsed', closed);
		fold.setAttribute('aria-expanded', String(!closed));
		fold.title = L(closed ? ['Show market panel', '展开市场面板'] : ['Hide market panel', '收起市场面板']);
		fold.setAttribute('aria-label', fold.title);
	}
	setCollapsed(false);
	let globe, selected;
	const initial = new URLSearchParams(location.search).get('orbit');
	function select(row, zoom = true) {
		if (!row) return;
		const r = rows.find((x) => x.id === row.id) || row;
		selected = zoom ? r : null;
		heading.textContent = zoom ? L(r.name) : L(overview);
		if (zoom) setCollapsed(false);
		panel.scrollTop = 0;
		railTitle.textContent =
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
					'aria-label': L(r.name) + ' · ' + L(labels[r.call]) + ' · ' + percent(r.hold) + ' / ' + percent(r.target),
					onclick: () => select(r),
				},
				h('span', { class: 'orbit-rank' }, String(index + 1).padStart(2, '0')),
				h('span', { class: 'fund-row-name' }, h('strong', {}, L(r.name).split(' — ')[0]), h('small', {}, L(labels[r.call]))),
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

function researchMenu() {
	const { counts, priced, above, total } = FUND_SCREEN;
	const metric = (number, title) => h('li', {}, h('b', {}, number), L(title));
	const title = L(['Research & sources', '研究与来源']);
	const dialog = h(
		'dialog',
		{ class: 'atlas-resources', 'aria-labelledby': 'atlas-resources-title' },
		h('div', { class: 'orbit-kicker' },
			h('h2', { id: 'atlas-resources-title' }, title),
			h('button', { type: 'button', class: 'orbit-close', 'aria-label': L(['Close', '关闭']), onclick: () => dialog.close() }, '×'),
		),
		h('ol', { class: 'fund-overview' },
			metric(total, ['Markets', '覆盖市场']),
			metric(priced, ['Modelled', '可测算回报']),
			metric(above, ['Meet target', '全股权达标']),
			metric(counts['enter-now'] || 0, ['Advance', '优先推进']),
		),
		h('div', { class: 'fund-counts' },
			Object.entries(labels).filter(([key]) => counts[key]).map(([key, title]) =>
				link('/returns?call=' + key, [title[0] + ' · ' + counts[key], title[1] + ' · ' + counts[key]])),
		),
		h('div', { class: 'atlas-shortcuts' },
			link('/data#market-conclusions', ['Compare investment conclusions →', '对比各市场投资结论 →']),
			link('/policy#event-watch', ['Policy calendar →', '政策日历 →']),
		),
		siteFooter(),
	);
	dialog.addEventListener('click', event => {
		if (event.target.closest('a')) dialog.close();
		else if (event.target === dialog) {
			const box = dialog.getBoundingClientRect();
			if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
				dialog.close();
		}
	});
	const open = h('button', {
		class: 'atlas-open', type: 'button', title, 'aria-label': title, 'aria-haspopup': 'dialog',
		onclick: () => dialog.showModal(),
	});
	return { dialog, open };
}

// Old bookmarks may also be opened while the atlas is already mounted.
function clearRetiredAnchor() {
	if (document.documentElement.hasAttribute('data-atlas') &&
		/^#(investor-perspectives|investment-logics|framework-L[1-7])$/.test(location.hash))
		history.replaceState(history.state, '', location.pathname + location.search);
}
globalThis.addEventListener?.('hashchange', clearRetiredAnchor);

export function renderLanding(container) {
	container.classList.add('ix-app');
	const { dialog, open } = researchMenu();
	const main = h('main', { id: 'ix-main', class: 'landing', tabindex: -1 }, cover(FUND_SCREEN));
	container.replaceChildren(siteHeader('home', open), main, dialog);
	clearRetiredAnchor();
}
