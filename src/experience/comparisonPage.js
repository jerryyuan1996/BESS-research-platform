import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { CALLS, REGIONS, marketName, caseUrl, share, returnPct, finite } from './model.js';
import { link, eyebrow, sectionTitle, metric } from './chrome.js';
import { opportunityMatrix, revenueBar, MATRIX_BASIS } from './charts.js';
import { countryAttrs, projectFacts, operatingPrice } from './projectFacts.js';
import { basisNote, decisionReasons, contractEvidence, marginText, margin } from './decision.js';
import { fundAction } from './fundReading.js';
import { decisionStrip, hurdleSummary } from './decisionStrip.js';
import { passLast, meetsTarget, debtEffect, DEBT_LABEL } from './traceability.js';
import {
	readScenario, saveScenario, scenarioControls, horizontalAxis, tradeLink, fundingReadout, fundingNotes,
	fundingPair, hours as duration, fits, cheque, usd,
} from './entryScreen.js';
import './fundComparison.css';

const targetOf = (row, basis) => basis === 'hold' ? row.econ.test?.target : row.econ.test?.leveredTarget;
const exactRate = value => finite(value) ? (value * 100).toFixed(2) + '%' : '—';
const hoursText = row => finite(duration(row)) ? duration(row) + L([' h', ' 小时']) : '—';
const gapLabel = (row, basis) => {
	const delta = margin(row, basis);
	if (delta === null) return null;
	return h('small', { class: 'screen-gap', 'data-meets': String(delta >= 0) },
		(delta >= 0 ? '+' : '') + (delta * 100).toFixed(2), L([' pp', ' 个百分点']));
};

function screenTotals(rows, basis) {
	const measured = rows.filter(row => meetsTarget(row, basis) != null);
	const count = measured.filter(row => meetsTarget(row, basis)).length;
	const priority = rows.filter(row => row.call === 'enter-now');
	return h('div', { class: 'screen-totals' },
		h('div', {}, h('strong', {}, measured.length ? count : '—', measured.length ? h('small', {}, ' / ', measured.length) : null),
			h('span', {}, L(basis === 'hold' ? ['Meet the all-equity target', '全股权回报达标'] : ['Meet the levered target', '杠杆后回报达标']))),
		h('div', {}, h('strong', {}, priority.length),
			h('span', {}, L(['Advance to diligence', '优先推进尽调']))));
}

// Keep every dated decision in its market row. Additional assumptions stay one click away.
function rowDecision(row, expanded) {
	const trace = decisionStrip(row);
	trace.id = 'trace-' + row.id;
	const toggle = h('button', { type: 'button', class: 'screen-row-toggle',
		'aria-expanded': String(expanded.has(row.id)), 'aria-controls': trace.id,
		'aria-label': L(['Decision details for ', '查看判断依据 · ']) + L(marketName(row)),
		onclick: () => {
			if (expanded.has(row.id)) expanded.delete(row.id);
			else expanded.add(row.id);
			toggle.setAttribute('aria-expanded', String(expanded.has(row.id)));
		},
	}, L(['Decision details', '判断依据']));
	return h('td', { class: 'screen-decision', 'data-label': L(['Fund decision', '基金建议']) }, toggle, trace);
}

// Each observation has its own date and source. Load only the chosen market's evidence.
const contextFacts = {
	wa: 'duration', ie: 'ldes', pjm: 'duration', ca_on: 'delivery', caiso: 'long-duration',
	sa: 'signed', pl: 'credit', fi: 'channel', ro: 'scheme', de: 'offers', es: 'market',
	nem: 'queue', gb: 'queue', ercot: 'rtcb', jp_hokkaido: 'controlled-systems',
	jp_kyushu: 'applications', jp_tokyo: 'balancing-cap',
};
async function loadEntryEvidence(host, row) {
	const key = contextFacts[row.id];
	// Italy's reference investment buys capacity rights, separate from the MACSE auctions.
	if (!key && !row.market.comparison.researchOnly) {
		const source = row.market.sources?.capacityMarket;
		if (source?.url) host.replaceChildren(
			h('h4', {}, L(['Capacity market', '容量市场']), ' · ', source.date),
			h('p', {}, L(row.decision.reason)),
			h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' },
				L(['Capacity auction results ↗', '容量拍卖结果 ↗'])));
		return;
	}
	host.setAttribute('aria-busy', 'true');
	try {
		const { loadMarketOutlook } = await import('../marketOutlook/load.js');
		const data = await loadMarketOutlook(row.id);
		const fact = key ? data.facts.find(fact => fact.id === key) : data.facts[0];
		if (!host.isConnected || !fact) return;
		const sources = fact.sourceIds.map(id => data.sources[id]).filter(Boolean);
		host.replaceChildren(
			h('h4', {}, L(['Market context', '市场依据']), ' · ', L(fact.period)),
			h('p', {}, L(fact.text)),
			...sources.map(s => h('a', { href: s.url, title: s.title + ' · ' + s.locator,
				target: '_blank', rel: 'noopener noreferrer' }, s.publisher,
				s.scope ? ' · ' + L(s.scope) : '', ' ↗')));
	} catch {
		if (host.isConnected) host.replaceChildren(h('button', { type: 'button',
			onclick: () => loadEntryEvidence(host, row) }, L(['Retry source', '重新载入来源'])));
	} finally {
		host.removeAttribute('aria-busy');
	}
}

function durationView(rows, selected, selectMarket, routeName) {
	const ordered = [...rows].sort((a, b) => (duration(b) || 0) - (duration(a) || 0));
	const max = Math.max(1, ...ordered.map(row => duration(row) || 0));
	const list = h('div', { class: 'duration-list', style: '--rows:' + ordered.length });
	const detail = h('aside', { class: 'duration-detail', 'aria-live': 'polite' });
	const choose = (row, button) => {
		for (const b of list.querySelectorAll('[data-duration-market]')) b.setAttribute('aria-pressed', String(b === button));
		selectMarket(row);
		const evidence = h('div', { class: 'duration-evidence' });
		const power = row.investment?.powerMW ?? (row.market.comparison.researchOnly ? row.market.comparison.archetype.powerMW : null);
		const energy = finite(power) && finite(duration(row)) ? Number((power * duration(row)).toFixed(1)) : null;
		detail.replaceChildren(
			eyebrow(['REFERENCE DESIGN', '参考设计']),
			h('h3', {}, L(marketName(row)), ' · ', hoursText(row)),
			...(finite(energy) ? [h('strong', {}, power, ' MW × ', hoursText(row), ' = ', energy, ' MWh')] : []),
			h('p', {}, L(routeName(row))),
			h('h4', {}, L(['Verify before investing', '投资前核验'])),
			h('p', {}, L(fundAction(row))),
			evidence,
			link(caseUrl(row), ['Review the case ↗', '查看投资方案 ↗'], 'ix-text-link'),
			link('/?orbit=' + row.id, ['Grid map ↗', '区域电网 ↗'], 'ix-text-link'),
			tradeLink(row),
			link(caseUrl(row) + '#sources', ['Source register ↗', '查看全部来源 ↗'], 'ix-text-link'));
		button.after(detail);
		if (button.isConnected && button.getBoundingClientRect().top < 0)
			button.scrollIntoView({ block: 'start', behavior: 'instant' });
		loadEntryEvidence(evidence, row);
	};
	let current;
	for (const row of ordered) {
		const hours = duration(row);
		const button = h('button', { type: 'button', 'data-duration-market': row.id,
			onclick: () => choose(row, button) },
			h('span', {}, L(marketName(row))),
			h('span', { class: 'duration-track', 'aria-hidden': 'true', style: '--cell:' + 100 / max + '%' },
				finite(hours) ? h('i', { style: 'width:' + hours / max * 100 + '%' }) : null),
			h('strong', {}, hoursText(row)));
		list.append(button);
		if (row === selected) current = button;
	}
	choose(selected, current);
	return h('div', { class: 'duration-view' },
		h('p', {}, L([
			'Each segment is one hour at full power in the reference design. Check the contract for required hours and paid capacity.',
			'每格代表参考方案满功率放电一小时。实际要求放电多久、按多少容量付费，须逐项核对合同。',
		])), list);
}

// Resize the plot to the actual column and keep the keyboard selection across redraws.
function fitMatrix(rows, state, choose) {
	const frame = h('div', { class: 'ix-chart-frame ix-fit-matrix' });
	if (!rows.some(row => finite(row.econ[state.basis]))) {
		frame.append(h('p', { class: 'ix-caption' }, L([
			'No comparable IRR is available in this selection. Check the missing contract terms below.',
			'所选市场暂未测算回报。请查看下方待核实的合同条款。',
		])));
		return { frame, refresh() {} };
	}
	let width;
	const draw = (space, force) => {
		const next = Math.min(1000, Math.max(304, Math.round(space)));
		if (!force && width === next) return;
		width = next;
		const active = frame.contains(document.activeElement) && document.activeElement.dataset.market;
		frame.replaceChildren(opportunityMatrix(rows, state.selected, choose, {
			basis: state.basis, width, axis: horizontalAxis(rows, state),
			gap: state.showGap ? r => margin(r, state.basis) : null,
		}));
		if (active) frame.querySelector('[data-market="' + active + '"]')?.focus({ preventScroll: true });
	};
	draw(document.documentElement.clientWidth - 64);
	const observer = new ResizeObserver(([entry]) => {
		if (!frame.isConnected) return observer.disconnect();
		if (entry.contentRect.width > 0) draw(entry.contentRect.width);
	});
	observer.observe(frame);
	return { frame, refresh: () => draw(width, true) };
}

// The comparison table and atlas are needed only on /returns, not on arrival.
export function createComparisonRenderer(ui) {
	const {
		gridScene,
		button,
		name,
		tag,
		HOLD_LABEL,
		LEVERED_LABEL,
		testText,
		debtText,
		usText,
		debtShort,
		saleText,
		routeName,
		main,
		metaBar,
		nextSection,
	} = ui;
	function renderComparison(container, rows) {
		const params = new URLSearchParams(window.location.search);
		const state = {
			...readScenario(params, rows),
			region: params.get('region') || 'all',
			call: rows.some(r => r.call === params.get('call')) ? params.get('call') : '',
			query: params.get('q') || '',
			sort: params.get('sort') || 'priority',
			selected: rows.find(row => row.id === params.get('market'))?.id || rows[0].id,
			view: ['overview', 'duration'].includes(params.get('matrix')) ? params.get('matrix') : 'irr',
			unit: params.get('unit') === 'gwh' ? 'gwh' : 'gw',
			basis: Object.hasOwn(MATRIX_BASIS, params.get('basis')) ? params.get('basis') : 'hold',
			expanded: new Set(),
			compare: new Set(
				(params.get('compare') || '')
					.split(',')
					.filter((id) => rows.some((r) => r.id === id))
					.slice(0, 3),
			),
		};
		if (!Object.hasOwn(REGIONS, state.region)) state.region = 'all';
		const content = main();
		content.classList.add('fund-comparison');
		const totals = h('div', { 'aria-live': 'polite', 'aria-atomic': 'true' });
		const spot = h('div', { class: 'fund-region-view' });
		const mast = h('div', { class: 'fund-mast' }, metaBar('02', ['GLOBAL OPPORTUNITIES', '全球机会']));
		content.append(mast);
		mast.append(
			h(
				'section',
				{ class: 'ix-page-intro' },
				h('div', {},
					h('h1', {}, L(['Compare storage markets', '比较储能市场'])),
					h('p', { class: 'ix-lead' }, L([
						'Size the equity stake, check the return and verify how long the battery must discharge.',
						'先算持股需要多少资金，再看回报能否达标，最后核实电站要持续放电多久。',
					]))),
				totals,
				spot,
			),
		);
		const saveFilters = () => {
			const p = new URLSearchParams();
			saveScenario(p, state);
			if (state.region !== 'all') p.set('region', state.region);
			if (state.call) p.set('call', state.call);
			if (state.query) p.set('q', state.query);
			if (state.sort !== 'priority') p.set('sort', state.sort);
			if (state.basis !== 'hold') p.set('basis', state.basis);
			if (state.view !== 'irr') p.set('matrix', state.view);
			if (state.selected && state.selected !== rows[0].id) p.set('market', state.selected);
			if (state.unit !== 'gw') p.set('unit', state.unit);
			if (state.compare.size) p.set('compare', [...state.compare].join(','));
			const path = `/returns${p.size ? '?' + p : ''}${window.location.hash}`;
			if (window.location.pathname + window.location.search + window.location.hash !== path)
				window.history.replaceState(window.history.state, '', path);
		};
		const filters = h('div', { class: 'ix-filter-bar' });
		const regions = h('div', { class: 'ix-segments', role: 'group', 'aria-label': L(['Market region', '市场地区']) });
		for (const [id, title] of [
			['all', ['All markets', '全部市场']],
			...Object.entries(REGIONS),
		]) {
			regions.append(
				h(
					'button',
					{
						type: 'button',
						'aria-pressed': String(state.region === id),
						onclick: () => {
							state.region = id;
							for (const b of regions.children)
								b.setAttribute('aria-pressed', String(b === regions.querySelector(`[data-region="${id}"]`)));
							saveFilters();
							draw();
						},
						'data-region': id,
					},
					L(title),
				),
			);
		}
		const search = h('input', {
			type: 'search',
			value: state.query,
			placeholder: L(['Search a market…', '搜索市场…']),
			'aria-label': L(['Search markets', '搜索市场']),
			oninput: (event) => {
				state.query = event.target.value;
				saveFilters();
				draw();
			},
		});
		const callFilter = h('select', { 'aria-label': L(['Fund decision', '基金建议']), onchange: ev => {
			state.call = ev.target.value;
			saveFilters();
			draw();
		} }, h('option', { value: '' }, L(['All decisions', '所有建议'])),
			[...new Set(rows.map(r => r.call))].map(call => h('option', { value: call }, L(CALLS[call]))));
		callFilter.value = state.call;
		const lengths = h('select', { 'aria-label': L(['Design duration', '设计时长']), onchange: ev => {
			state.length = ev.target.value;
			saveFilters();
			draw();
		} }, h('option', { value: '' }, L(['All durations', '全部时长'])),
			[...new Set(rows.map(duration).filter(finite))].sort((a,b) => a - b)
				.map(v => h('option', { value: v }, v, L([' h', ' 小时']))));
		lengths.value = state.length;
		filters.append(regions, lengths, callFilter, h('div', { class: 'ix-search' }, search));
		mast.append(filters);
		const matrixPanel = h('section', { class: 'ix-panel ix-matrix-panel' });
		let atlasModule = null,
			matrixDraw = 0;
		const results = h('section', { id: 'market-list', class: 'ix-section ix-results' });
		const next = h('div', {});
		const tray = h('div', { class: 'ix-compare-tray', 'aria-live': 'polite' });
		const visibleRows = () =>
			rows
				.filter(
					(r) =>
						(!state.length || String(duration(r)) === state.length) && (!state.call || r.call === state.call) && (state.region === 'all' || r.region === state.region) &&
						`${marketName(r).join(' ')} ${r.id} ${r.market.manifest.name.join(' ')}`
							.toLowerCase()
							.includes(state.query.toLowerCase().trim()),
				)
				.sort(
					(a, b) =>
						passLast(a, b) ||
						(state.sort === 'size' ? (cheque(a, state) || Infinity) - (cheque(b, state) || Infinity)
							: state.sort === 'duration' ? (duration(b) || 0) - (duration(a) || 0)
							: state.sort === 'gap'
							? (margin(b, state.basis) ?? -Infinity) - (margin(a, state.basis) ?? -Infinity)
							: state.sort === 'return'
							? (b.econ.hold ?? -99) - (a.econ.hold ?? -99)
							: state.sort === 'income'
								? (b.econ.secured ?? -1) - (a.econ.secured ?? -1)
								: a.rank - b.rank),
				);

		function drawTray() {
			tray.replaceChildren();
			tray.hidden = !state.compare.size;
			if (!state.compare.size) return;
			tray.append(
				h('span', {}, L([`${state.compare.size}/3 markets selected`, `已选${state.compare.size}/3个市场`])),
				h(
					'span',
					{ class: 'ix-tray-names' },
					rows
						.filter((r) => state.compare.has(r.id))
						.map(name)
						.join(' · '),
				),
				button(
					['Clear', '清空'],
					() => {
						state.compare.clear();
						saveFilters();
						draw();
					},
					'ix-ghost',
				),
				button(['Compare side by side ↗', '并排比较 ↗'], () => compareDialog(rows.filter((r) => state.compare.has(r.id)))),
			);
		}
		function toggleCompare(row, checkbox) {
			if (state.compare.has(row.id)) state.compare.delete(row.id);
			else if (state.compare.size < 3) state.compare.add(row.id);
			else {
				checkbox.checked = false;
				tray.querySelector('span').textContent = L([
					'Compare up to three markets. Remove one to add another.',
					'最多比较三个市场，请先移除一个。',
				]);
				return;
			}
			saveFilters();
			drawTray();
		}
		function selectMarket(row) {
			if (spot.dataset.selected !== row.id) {
				spot.dataset.selected = row.id;
				spot.replaceChildren(gridScene(row));
			}
			state.selected = row.id;
			saveFilters();
			for (const item of results.querySelectorAll('[data-market-row]'))
				item.classList.toggle('is-selected', item.dataset.marketRow === row.id);
			next.replaceChildren(nextSection(marketName(row),
				fundAction(row), caseUrl(row), ['Open the investment case ↗', '查看投资方案 ↗']));
		}
		function goToView(view) {
			state.view = view;
			saveFilters();
			draw();
			matrixPanel.querySelector('[data-matrix-view="' + view + '"]')?.focus({ preventScroll: true });
		}
		function draw() {
			matrixPanel.classList.toggle('entry-active', state.view === 'irr');
			const run = ++matrixDraw;
			const filtered = visibleRows();
			const selected = filtered.find(r => r.id === state.selected) || filtered[0];
			if (selected) selectMarket(selected);
			else {
				next.replaceChildren();
				spot.replaceChildren();
				delete spot.dataset.selected;
			}
			totals.replaceChildren(screenTotals(filtered, state.basis));
			matrixPanel.replaceChildren(
				h(
					'div',
					{ class: 'ix-segments ix-matrix-view-switch', role: 'group', 'aria-label': L(['Matrix view', '矩阵视图']) },
					[
						['irr', ['Investment returns', '投资回报 · IRR']],
						['duration', ['Duration & entry', '时长与准入']],
						['overview', ['Power systems', '电力与储能']],
					].map(([id, label]) =>
						h(
							'button',
							{
								type: 'button',
								'data-matrix-view': id,
								'aria-pressed': String(state.view === id),
								onclick: () => goToView(id),
							},
							L(label),
						),
					),
				),
				h(
					'div',
					{ class: 'ix-panel-heading' },
					h(
						'div',
						{},
						h(
							'h2',
							{},
							L(
								state.view === 'irr'
									? state.axis === 'cash' ? ['Which projects fit the fund?', '哪些项目符合基金出资和回报要求？']
										: state.axis === 'hours' ? ['Which durations meet the target?', '哪些放电时长的项目能达标？']
										: ['Fixed revenue and returns', '固定收入占比与投资回报']
									: state.view === 'duration'
										? ['How long must the battery deliver?', '电站需要持续放电多久？']
										: ['Who uses the power, and how much storage is online?', '谁在用电，已有多少储能投运？'],
							),
						),
					),
					state.view === 'irr'
						? h(
								'div',
								{ class: 'ix-matrix-controls' },
								h('div', { class: 'ix-segments entry-axes', role: 'group', 'aria-label': L(['Compare IRR against', '回报比较维度']) },
									[
										['cash', ['Equity cheque', '单笔出资']],
										['hours', ['Duration', '时长']],
										['fixed', ['Fixed revenue', '固定收入']],
									].map(([key, title]) => h('button', {
										type: 'button', 'data-axis': key, 'aria-pressed': String(key === state.axis),
										onclick: () => {
											state.axis = key;
											saveFilters();
											draw();
											matrixPanel.querySelector('.entry-axes [aria-pressed=true]')?.focus({ preventScroll: true });
										},
									}, L(title)))),
								h(
									'div',
									{ class: 'ix-segments ix-basis-switch', role: 'group', 'aria-label': L(['Return basis', '回报口径']) },
									[
										['hold', ['All-equity', '全股权']],
										['levered', ['Levered', '杠杆后']],
									].map(([id, label]) =>
										h(
											'button',
											{
												type: 'button',
												'aria-pressed': String(state.basis === id),
												onclick: () => {
													if (state.basis === id) return;
													state.basis = id;
													saveFilters();
													draw();
													matrixPanel.querySelector('.ix-basis-switch [aria-pressed=true]')?.focus();
												},
											},
											L(label),
										),
									),
								),
							)
						: null,
				),
			);
			if (!filtered.length)
				matrixPanel.append(
					h(
						'div',
						{ class: 'ix-empty', role: 'status' },
						h('h3', {}, L(['No markets match your search.', '没有匹配的市场。'])),
						button(['Reset filters', '重置筛选'], () => {
							state.query = '';
							state.call = callFilter.value = '';
							state.length = lengths.value = '';
							state.region = 'all';
							search.value = '';
							for (const b of regions.children) b.setAttribute('aria-pressed', String(b.dataset.region === 'all'));
							saveFilters();
							draw();
						}),
					),
				);
			else if (state.view === 'duration') {
				matrixPanel.append(durationView(filtered, selected, selectMarket, routeName));
			} else if (state.view === 'overview') {
				const host = h(
					'div',
					{ 'aria-busy': 'true', class: 'ix-atlas-host' },
					L(['Loading the country matrix…', '正在载入国家对比矩阵…']),
				);
				matrixPanel.append(host);
				const load = async () => {
					try {
						atlasModule ||= await import('./marketAtlas.js');
						if (run !== matrixDraw || !host.isConnected) return;
						const render = () => {
							host.replaceChildren(
								atlasModule.renderMarketAtlas(filtered, {
									selected: state.selected,
									unit: state.unit,
									onSelect: selectMarket,
									onUnit: (unit) => {
										state.unit = unit;
										saveFilters();
										render();
										host.querySelector('.atlas-unit button[aria-pressed="true"]')?.focus({ preventScroll: true });
									},
								}),
							);
						};
						render();
						host.setAttribute('aria-busy', 'false');
					} catch {
						if (run === matrixDraw && host.isConnected) {
							host.setAttribute('aria-busy', 'false');
							host.replaceChildren(button(['Retry country matrix', '重试国家矩阵'], load, 'ix-outline'));
						}
					}
				};
				load();
			} else {
				const inspector = h('aside', { class: 'entry-inspector', 'aria-live': 'polite' });
				const selectedPanel = h('aside', { class: 'ix-matrix-detail', 'aria-live': 'polite' });
				const pick = row => {
					const point = matrixPanel.querySelector('.ix-point[data-market="' + row.id + '"]');
					if (point) point.dispatchEvent(new Event('click'));
					else {
						matrixPanel.querySelector('.ix-matrix-svg')?.dispatchEvent(new Event('ix:deselect'));
						selectRow(row);
					}
				};
				const read = row => {
					const keepFocus = inspector.contains(document.activeElement);
					inspector.replaceChildren(fundingReadout(row, state, filtered, pick, () => {
						goToView('duration');
						matrixPanel.querySelector('[data-duration-market][aria-pressed=true]')?.scrollIntoView({ block: 'center' });
					}));
					if (row.id === 'wa') {
						const evidence = h('div', { class: 'duration-evidence' });
						inspector.append(evidence);
						loadEntryEvidence(evidence, row);
					}
					if (keepFocus) inspector.querySelector('select')?.focus({ preventScroll: true });
				};
				const selectRow = (row) => {
					read(row);
					if (state.selected !== row.id) selectMarket(row);
					selectedPanel.replaceChildren(
						h(
							'div',
							{ class: 'ix-selected-summary' },
							h(
								'div',
								{ class: 'ix-selected-identity' },
								h('div', { class: 'ix-selected-title' }, h('h3', {}, name(row)), tag(row)),
								h('p', {}, L(routeName(row))),
								h('p', { class: 'screen-action' }, L(fundAction(row))),
							),
							h(
								'div',
								{ class: 'ix-selected-metrics' },
								metric(state.basis === 'hold' ? HOLD_LABEL : LEVERED_LABEL, exactRate(row.econ[state.basis])),
								metric(['Fund target', '基金目标'], exactRate(targetOf(row, state.basis))),
								metric(['Fixed share', '固定收入占比'], share(row.econ.secured)),
								h('p', { class: 'screen-spread' }, L(marginText(row, state.basis))),
							),
							h('div', { class: 'screen-links' },
								link(caseUrl(row), ['Open market case ↗', '查看市场方案 ↗'], 'ix-button'),
								link('/?orbit=' + row.id, ['View regional grid ↗', '查看区域电网 ↗'], 'ix-text-link')),
						),
						h(
							'details',
							{ class: 'ix-details ix-selected-evidence' },
							h('summary', {}, L(['Hurdle breakdown and project assumptions', '目标构成与项目参数'])),
							fundingNotes(row),
							hurdleSummary(row),
							basisNote(row),
							decisionReasons(row),
							contractEvidence(row),
							projectFacts(row.investment),
						),
					);
					Object.entries(countryAttrs(row.id)).forEach(([k, v]) => selectedPanel.setAttribute(k, v));
				};
				selectRow(selected);
				const chart = fitMatrix(filtered, state, selectRow);
				const controls = scenarioControls(state, final => {
					if (final) {
						const active = matrixPanel.contains(document.activeElement) ? document.activeElement : null;
						const index = [...matrixPanel.querySelectorAll('.entry-controls :is(input, button)')].indexOf(active);
						saveFilters();
						draw();
						matrixPanel.querySelectorAll('.entry-controls :is(input, button)')[index]?.focus({ preventScroll: true });
						return;
					}
					chart.refresh();
					controls.show(filtered, pick);
					read(filtered.find(r => r.id === state.selected));
				});
				controls.show(filtered, pick);
				const vertical = h('button', { type: 'button', class: 'entry-gap',
					'aria-pressed': String(state.showGap),
					onclick: () => {
						state.showGap = !state.showGap;
						vertical.setAttribute('aria-pressed', String(state.showGap));
						saveFilters();
						chart.refresh();
					},
				}, L(['Gap to target', '回报减目标']));
				const key = h('div', { class: 'ix-legend ix-matrix-key' },
					h('span', { class: 'entry-fit' }, L(['Meets target · in range', '回报达标 · 出资匹配'])),
					h('span', { class: 'entry-off' }, L(['Meets target · outside range', '回报达标 · 出资不匹配'])),
					h('span', { class: 'entry-low' }, L(['Below target', '回报未达标'])),
					state.axis === 'cash' ? h('span', { class: 'entry-window-key' }, L(['Equity range', '出资区间'])) : null, vertical);
				matrixPanel.append(controls.root,
					h('div', { class: 'entry-deck' },
						h('div', { class: 'ix-matrix-body' }, key, chart.frame, selectedPanel),
						inspector));
				const axis = horizontalAxis(filtered, state);
				const unpriced = filtered.filter(row => !finite(row.econ[state.basis]) || !finite(axis.value(row)));
				if (unpriced.length)
					matrixPanel.append(
						h(
							'div',
							{ class: 'ix-unpriced-markets' },
							h('strong', {}, L(['Outside the selected chart', '当前图表无法显示的市场'])),
							unpriced.map((row) =>
								h(
									'button',
									{
										type: 'button',
										class: 'ix-unpriced-market',
										'data-unpriced-market': row.id,
										onclick: () => pick(row),
									},
									name(row),
									state.basis === 'levered' && debtEffect(row.investment) === 'noIRR'
										? ' · ' + L(DEBT_LABEL.noIRR) + ' (N/M)'
										: L([' · Return not yet available (N/M)', ' · 暂无法测算回报（N/M）']),
								),
							),
						),
					);
				matrixPanel.append(
					h(
						'p',
						{ class: 'ix-caption' },
						L([
							'Compare ready-to-build projects on a nominal, after-tax basis. Each project has its own fund hurdle. Where the fund seeks operating assets, a separate target sets the maximum price.',
							'以可开工项目的税后名义回报作比较。每个方案有自己的基金目标。拟收购在运资产时，按在运目标单独计算最高买价。',
						]),
					),
				);
			}
			if (filtered.length > 1 && state.view !== 'overview') {
				const pair = fundingPair(filtered, state, saveFilters);
				if (pair) matrixPanel.append(pair);
			}
			if (filtered.length) matrixPanel.append(link('#market-list', ['Compare project assumptions ↓', '逐项比较投资方案 ↓'], 'ix-text-link'));
			const sort = h(
				'select',
				{
					'aria-label': L(['Sort markets', '市场排序']),
					onchange: (event) => {
						state.sort = event.target.value;
						saveFilters();
						draw();
						results.querySelector('select')?.focus({ preventScroll: true });
					},
				},
				...[
					['priority', ['Investment priority', '投资优先级']],
					['size', ['Lowest fund equity', '出资额升序']],
					['duration', ['Longest duration', '时长降序']],
					['gap', state.basis === 'hold' ? ['All-equity gap to target', '全股权回报与目标之差'] : ['Levered gap to target', '杠杆后回报与目标之差']],
					['return', ['Highest all-equity IRR', '全股权回报降序']],
					['income', ['Highest fixed share', '固定收入占比降序']],
				].map(([id, label]) => h('option', { value: id }, L(label))),
			);
			sort.value = state.sort;
			const ledger = state.onlyFit ? filtered.filter(r => fits(r, state)) : filtered;
			const matchButton = h('button', {
				type: 'button', class: 'entry-only', 'aria-pressed': String(state.onlyFit), onclick: () => {
					state.onlyFit = !state.onlyFit;
					saveFilters();
					draw();
					results.querySelector('.entry-only')?.focus({ preventScroll: true });
				},
			}, L(['Meets IRR & equity tests', '回报和出资均匹配']));
			results.replaceChildren(
				h(
					'div',
					{ class: 'ix-heading-row' },
					sectionTitle(
						['PROJECT COMPARISON', '项目比较'],
						[
							`${ledger.length} ${ledger.length === 1 ? 'market' : 'markets'}`,
							`${ledger.length} 个市场`,
						],
						['Compare up to three markets. Each gap is IRR less the target for that financing structure, in percentage points.',
							'可勾选最多三个市场并排比较。差额为该融资方式下的回报率减去对应目标，单位为百分点。'],
					),
					h('div', { class: 'entry-sorting' }, matchButton, sort),
				),
			);
			const headers = [
				['Compare', '对比'],
				['Market / investment route', '市场 / 投资路径'],
				HOLD_LABEL,
				LEVERED_LABEL,
				['Target test', '目标检验'],
				['Fixed share', '固定占比'],
				['Fund decision', '基金建议'],
			];
			const table = h(
				'table',
				{ class: 'ix-table ix-opportunity-set' },
				h('caption', { class: 'ix-sr' }, L(['Comparable market investment cases', '跨市场投资方案对比'])),
				h(
					'thead',
					{},
					h(
						'tr',
						{},
						headers.map((label) => h('th', { scope: 'col' }, L(label))),
					),
				),
				h(
					'tbody',
					{},
					ledger.map((row) => {
						const checkbox = h('input', {
							type: 'checkbox',
							'aria-label': L([`Compare ${name(row)}`, `比较${name(row)}`]),
							onchange: () => toggleCompare(row, checkbox),
						});
						checkbox.checked = state.compare.has(row.id);
						return h(
							'tr',
							{ 'data-market-row': row.id, class: [row.call === 'avoid' ? 'is-pass' : '', state.selected === row.id ? 'is-selected' : ''].join(' ') },
							h('td', {}, checkbox),
							h('th', { scope: 'row' }, link(caseUrl(row), name(row)),
								link('/?orbit=' + row.id, ['Grid ↗', '电网 ↗'], 'screen-grid', {
									'aria-label': L(['View regional grid · ', '查看区域电网 · ']) + name(row),
								}),
								tradeLink(row, 'screen-grid', true),
								h('small', {}, L(routeName(row))),
								h('small', { class: 'entry-size' }, hoursText(row),
									finite(cheque(row, state)) ? ' · ' + usd(cheque(row, state)) + L([' at ', ' 持股 ']) + state.stake + '%' : null)),
							h(
								'td',
								{ class: 'ix-table-number', 'data-label': L(HOLD_LABEL) },
								exactRate(row.econ.hold),
								gapLabel(row, 'hold'),
								h('small', { class: 'ix-operating-note' }, L(saleText(row))),
								usText(row.investment) ? h('small', { class: 'ix-operating-note' }, L(usText(row.investment))) : null,
								operatingPrice(row.investment)
									? h(
											'small',
											{ class: 'ix-operating-note' },
											L(['New build. ', '新建情景。']),
											L(operatingPrice(row.investment)),
										)
									: null,
							),
							h(
								'td',
								{ class: 'ix-table-number', 'data-label': L(LEVERED_LABEL) },
								exactRate(row.econ.levered),
								gapLabel(row, 'levered'),
								h('small', { class: 'ix-operating-note', title: L(debtText(row.investment)) }, L(debtShort(row.investment))),
							),
							h(
								'td',
								{ 'data-label': L(['Target test', '目标检验']) },
								h('span', { class: `ix-target-test ${row.econ.test?.basis || 'neither'}` }, L(testText(row.econ.test))),
							),
							h(
								'td',
								{ 'data-label': L(['Modelled fixed revenue', '模型固定收入']) },
								h('span', { class: 'ix-table-number' }, share(row.econ.secured)),
								revenueBar(row),
							),
							rowDecision(row, state.expanded),
						);
					}),
				),
			);
			results.hidden = !filtered.length;
			if (!ledger.length) results.append(h('p', { role: 'status' }, L([
				'No project meets both tests. Adjust the stake or turn off the filter.',
				'暂无同时匹配的项目，请调整持股比例或取消该筛选。',
			])));
			results.append(
				h(
					'div',
					{
						class: 'ix-table-scroll',
						tabindex: 0,
						'aria-label': L(['Scrollable market comparison table', '可横向滚动的市场对比表']),
					},
					table,
				),
			);
			drawTray();
		}
		content.append(
			matrixPanel,
			results,
			next,
			tray,
		);
		container.append(content);
		draw();
	}

	function compareDialog(rows) {
		const dialog = h('dialog', { class: 'ix-dialog fund-side-by-side', 'aria-label': L(['Market comparison', '市场并排比较']) });
		const close = button(['Close ×', '关闭 ×'], () => dialog.close(), 'ix-ghost');
		dialog.append(
			h('div', { class: 'ix-heading-row' }, h('h2', {}, L(['Your shortlist, side by side.', '重点市场，并排比较。'])), close),
			h(
				'div',
				{ class: 'ix-dialog-grid', style: `--compare-count:${rows.length}` },
				rows.map((row) =>
					h(
						'article',
						{ class: 'ix-comparison-card', ...countryAttrs(row.id) },
						tag(row),
						h('h3', {}, name(row)),
						h('p', {}, L(routeName(row))),
						metric(['Reference duration', '参考放电时长'], hoursText(row)),
						metric(HOLD_LABEL, returnPct(row.econ.hold), marginText(row)),
						metric(LEVERED_LABEL, returnPct(row.econ.levered), marginText(row, 'levered')),
						metric(['Target test', '目标检验'], L(testText(row.econ.test))),
						metric(['Modelled fixed income', '模型固定收入占比'], share(row.econ.secured)),
						metric(
							['Fixed revenue tenor', '固定收入年限'],
							finite(row.investment?.securedYears) ? row.investment.securedYears + L([' years', '年']) : '—',
						),
						h('p', { class: 'screen-action' }, L(fundAction(row))),
						h('p', {}, L(debtText(row.investment))),
						hurdleSummary(row),
						basisNote(row),
						decisionReasons(row, true),
						contractEvidence(row),
						projectFacts(row.investment),
						link(caseUrl(row), ['Open market ↗', '进入市场 ↗'], 'ix-button'),
						tradeLink(row),
					),
				),
			),
		);
		const previous = document.activeElement;
		dialog.addEventListener('close', () => {
			dialog.remove();
			previous?.focus();
		});
		dialog.addEventListener('click', (e) => {
			if (e.target === dialog) dialog.close();
		});
		document.body.append(dialog);
		dialog.showModal();
		close.focus();
		// SPA links remove the modal as part of navigation, keeping its focus trap out
		// of the new route. Escape and the close button retain native dialog behavior.
		dialog.querySelectorAll('a').forEach((a) =>
			a.addEventListener('click', (e) => {
				if (!e.metaKey && !e.ctrlKey) dialog.close();
			}),
		);
	}

	return renderComparison;
}
