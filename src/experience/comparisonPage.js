import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { CALLS, REGIONS, marketName, caseUrl, share, returnPct, finite, snapshotDate } from './model.js';
import { researchMarkets } from '../markets/research.js';
import { link, eyebrow, sectionTitle, metric } from './chrome.js';
import { opportunityMatrix, revenueBar } from './charts.js';
import { countryAttrs, projectFacts, operatingPrice } from './projectFacts.js';
import { basisNote, decisionReasons, contractEvidence, marginText, margin } from './decision.js';
import { fundAction } from './fundReading.js';
import { decisionStrip, hurdleSummary } from './decisionStrip.js';
import { passLast, meetsTarget, debtEffect, DEBT_LABEL } from './traceability.js';
import {
	readScenario, saveScenario, fixedAxis, tradeLink, fundingNotes,
	fundingPair, hours as duration, cheque, usd,
} from './entryScreen.js';
import './fundComparison.css';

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
function fitMatrix(rows, state, choose, preview) {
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
		const next = Math.max(290,Math.round(space));
		if (!force && width === next) return;
		width = next;
		const active = frame.contains(document.activeElement) && document.activeElement.dataset.market;
		frame.replaceChildren(opportunityMatrix(rows, state.selected, choose, {
			width,axis:fixedAxis,equity:r=>cheque(r,state),preview,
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
			view: ['overview', 'duration', 'risk'].includes(params.get('matrix')) ? params.get('matrix') : 'irr',
			riskSort: params.get('riskSort') || '',
			research: researchMarkets.find(m => m.id === params.get('market'))?.id,
			unit: params.get('unit') === 'gwh' ? 'gwh' : 'gw',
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
		const lead = h('p', { class: 'ix-lead' });
		const spot = h('div', { class: 'fund-region-view' });
		const mast = h('div', { class: 'fund-mast' }, metaBar('02', ['GLOBAL OPPORTUNITIES', '全球机会']));
		content.append(mast);
		mast.append(
			h(
				'section',
				{ class: 'ix-page-intro' },
				h('div', {},
					h('h1', {}, L(['Compare storage markets', '比较储能市场'])),
					lead),
				totals,
				spot,
			),
		);
		const saveFilters = () => {
			const p = new URLSearchParams();
			saveScenario(p, state);
			if (['zh','en'].includes(params.get('lang'))) p.set('lang',params.get('lang'));
			if (state.region !== 'all') p.set('region', state.region);
			if (state.call) p.set('call', state.call);
			if (state.query) p.set('q', state.query);
			if (state.sort !== 'priority') p.set('sort', state.sort);
			if (state.view !== 'irr') p.set('matrix', state.view);
			if (state.view === 'risk' && state.riskSort) p.set('riskSort', state.riskSort);
			if (state.view === 'risk' && state.research) p.set('market', state.research);
			else if (state.selected && state.selected !== rows[0].id) p.set('market', state.selected);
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
		const matrixPanel = h('section', { class: 'ix-panel ix-matrix-panel' });
		let atlasModule = null, riskRows,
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
			const research = researchMarkets.filter(m => !state.length && !state.call &&
				(state.region === 'all' || state.region === m.region) &&
				[...m.name, m.id, m.slug].join(' ').toLowerCase().includes(state.query.toLowerCase().trim()));
			if (!research.some(m => m.id === state.research)) state.research = null;
			const isRisk = state.view === 'risk';
			content.classList.toggle('risk-active', isRisk);
			lead.textContent = L(
				{
					risk: [
						'Higher numbers mean higher risk. A dash means there is no published score for that cell.',
						'数字越大，风险越高。横线表示该项尚无正式评分。',
					],
					overview: [
						'Compare local power systems. A national fleet figure does not establish a site’s connection rights.',
						'比较电力系统和储能规模。全国装机量无法证明具体站点能接入。',
					],
					duration: [
						'Compare full-power discharge hours. Verify the paid capacity and required delivery window for each award.',
						'先看满功率能放几小时，再查合同按多少功率付费、要在哪些时段交付。',
					],
					irr: [
						'Compare first-year fixed share, all-equity IRR and peak equity at 100% ownership. Verify eligibility, contracts and fund limits separately.',
						'按 100% 持股比较首年固定占比、全股权 IRR 和峰值出资。达标后还要核实准入、合同和出资上限。',
					],
				}[state.view],
			);
			if (state.view === 'irr') {
				// Show the complete set only when it fits the existing three-column
				// comparison. Opening it leaves the reader’s own shortlist untouched.
				const passing = filtered.filter((row) => meetsTarget(row, state.basis));
				if (passing.length > 1 && passing.length <= 3) {
					lead.append(
						' ',
						h(
							'button',
							{
								type: 'button',
								class: 'fund-hurdle-link',
								'aria-haspopup': 'dialog',
								onclick: () => compareDialog(passing, true),
							},
							L(['Compare qualifying returns · ', '对照达标方案 · ']),
							passing.map(name).join(L([', ', '、'])),
							' ↗',
						),
					);
				} else if (passing.length === 1) {
					lead.append(
						' ',
						link(
							caseUrl(passing[0]),
							L(['Review the qualifying return · ', '查看达标方案 · ']) + name(passing[0]) + ' ↗',
							'fund-hurdle-link',
						),
					);
				}
			}
			const selected = filtered.find(r => r.id === state.selected) || filtered[0];
			if (selected && !(isRisk && state.research)) selectMarket(selected);
			else {
				next.replaceChildren();
				spot.replaceChildren();
				delete spot.dataset.selected;
				if (isRisk && state.research) {
					const market = research.find(m => m.id === state.research);
					spot.append(link('/markets/' + market.slug, L(market.name) + ' ↗', 'ix-text-link'));
				}
			}
			totals.replaceChildren(...(isRisk ? [] : [screenTotals(filtered, state.basis)]));
			const views =
				h(
					'div',
					{ class: 'ix-segments ix-matrix-view-switch', role: 'group', 'aria-label': L(['Matrix view', '矩阵视图']) },
					[
						['irr', ['Investment returns', '投资回报 · IRR']],
						['risk', ['Risk heatmap', '风险热力图']],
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
				);
			matrixPanel.replaceChildren(
				views,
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
								isRisk ? ['Market risk heatmap', '市场风险热力图'] : state.view === 'irr'
									? ['Fixed revenue and returns','固定收入占比与投资回报']
									: state.view === 'duration'
										? ['How long must the battery deliver?', '电站需要持续放电多久？']
										: ['Who uses the power, and how much storage is online?', '谁在用电，已有多少储能投运？'],
							),
						),
					),
				),
			);
			if (!isRisk && research.length) {
				matrixPanel.append(h('div', { class: 'research-links' },
					h('span', {}, L(['Draft models & ratings · outside the IRR ranking', '模型与评级草案 · 暂不参与 IRR 排名'])),
					research.map(m => link('/markets/' + m.slug, L(m.name) + ' ↗', '', { 'data-research-market': m.id, title: L(m.focus) }))));
			}
			if (research.length && (isRisk || state.view === 'irr')) {
				const body = h('div', {});
				const drafts = h('details', { class: 'research-drafts' },
					h('summary', {}, L(['Review proposed ratings and model thresholds', '查看待审评级、投资建议与测算门槛']), ' · ', research.length),
					body);
				drafts.addEventListener('toggle', async () => {
					if (!drafts.open || body.dataset.loaded) return;
					body.dataset.loaded = 'true';
					body.textContent = L(['Loading scenarios…', '正在读取情景…']);
					try {
						const { draftOverview } = await import('./researchReview.js');
						const overview = await draftOverview(research);
						if (drafts.isConnected) body.replaceChildren(overview);
					} catch {
						delete body.dataset.loaded;
						body.textContent = L(['Reopen to retry.', '重新展开即可重试。']);
					}
				});
				matrixPanel.append(drafts);
			}
			if (!filtered.length && !research.length)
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
			else if (isRisk) {
				const host = h('div', { 'aria-busy': 'true' }, L(['Loading risk data…', '正在读取风险数据…']));
				matrixPanel.append(host);
				const load = async () => {
					try {
						const { riskMatrix, renderRiskMatrix } = await import('./riskMatrix.js');
						if (run !== matrixDraw || !host.isConnected) return;
						// Filtering changes visibility only. A rank always uses the full priced set.
						riskRows ??= riskMatrix(rows.map(r => ({ ...r, labels: marketName(r) })), snapshotDate);
						const ids = new Set([...filtered, ...research].map(r => r.id));
						const visible = riskRows.filter(r => ids.has(r.id));
						const graded = visible.filter(r => Object.values(r.cells).every(c => c.risk != null)).length;
						totals.replaceChildren(h('div', { class: 'screen-totals' },
							h('div', {}, h('strong', {}, graded), h('span', {}, L(['Fully rated markets', '评级完整的市场']))),
							h('div', {}, h('strong', {}, visible.length - graded), h('span', {}, L(['Incomplete or unrated', '部分或尚未评级'])))));
						host.replaceChildren(renderRiskMatrix(visible, {
							on: snapshotDate, sort: state.riskSort, selected: state.research || selected?.id,
							onSort: key => { state.riskSort = key; saveFilters(); },
						}));
						host.removeAttribute('aria-busy');
					} catch {
						if (run === matrixDraw && host.isConnected) {
							host.removeAttribute('aria-busy');
							host.replaceChildren(button(['Retry risk heatmap', '重试风险热力图'], load, 'ix-outline'));
						}
					}
				};
				load();
			} else if (!filtered.length) {
				matrixPanel.append(research.map(m => h('div', { class: 'research-match' },
					eyebrow(m.name), h('h3', {}, L(m.focus)),
					link('/markets/' + m.slug, ['Read market research ↗', '阅读市场研究 ↗'], 'ix-text-link'))));
			} else if (state.view === 'duration') {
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
				const selectedPanel=h('aside',{class:'ix-matrix-detail bubble-detail','aria-live':'polite'});
				const info=h('div',{class:'bubble-readout'});
				const evidence=h('details',{class:'ix-details ix-selected-evidence'});
				const preview=row=>{
					row ??= filtered.find(r=>r.id===state.selected) || selected;
					const years=row.investment?.securedYears;
					info.replaceChildren(
						h('h3',{},name(row)),
						metric(['Modelled fixed · Y1','模型首年固定占比'],fixedAxis.read(row)),
						metric(['All-equity IRR','全股权 IRR'],exactRate(row.econ.hold)),
						metric(['Peak fund equity','基金峰值出资'],usd(cheque(row,state))),
						metric(['Fixed term','固定期限'],!finite(years)?'—':years?years+L([' years',' 年']):L(['None','无'])),
						link(caseUrl(row),['Open market ↗','查看市场 ↗'],'ix-text-link'),tradeLink(row));
				};
				const selectRow=row=>{
					if(state.selected!==row.id)selectMarket(row);
					preview(row);
					evidence.open=false;
					evidence.replaceChildren(h('summary',{},L(['Contract evidence and assumptions','合同依据与测算假设'])),
						h('p',{},L(routeName(row))),h('p',{},L(fundAction(row))),
						fundingNotes(row),hurdleSummary(row),basisNote(row),decisionReasons(row),contractEvidence(row),projectFacts(row.investment));
					Object.entries(countryAttrs(row.id)).forEach(([k,v])=>selectedPanel.setAttribute(k,v));
				};
				selectedPanel.append(info,evidence);
				selectRow(selected);
				const chart=fitMatrix(filtered,state,selectRow,preview);
				const peakScale=Math.max(400,...filtered.filter(r=>finite(r.econ.hold)&&finite(fixedAxis.value(r))).map(r=>cheque(r,state)).filter(finite));
				const key=h('div',{class:'bubble-key ix-legend'},L(['Peak fund equity · USD m','基金峰值出资 · 百万美元']),
					[50,200,400].map(v=>h('span',{},h('i',{style:'--scale:'+Math.sqrt(v/peakScale)}),v)));
				matrixPanel.append(h('div',{class:'ix-matrix-body'},key,chart.frame,selectedPanel));
				const pick=row=>{
					matrixPanel.querySelector('.ix-matrix-svg')?.dispatchEvent(new Event('ix:deselect'));
					selectRow(row);
				};
				const unpriced=filtered.filter(r=>!finite(r.econ.hold)||!finite(fixedAxis.value(r))||!finite(cheque(r,state))||cheque(r,state)<=0);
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
									!finite(row.econ.hold)?L([' · Awaiting payment terms (N/M)',' · 付款条款待核（N/M）']):L([' · Incomplete funding data (N/M)',' · 资金数据待核（N/M）']),
								),
							),
						),
					);
				matrixPanel.append(
					h(
						'p',
						{ class: 'ix-caption' },
						L([
							'Fixed share uses modelled first-year gross receipts. Check contract status and term before relying on it. Select a label or tap overlapping bubbles again to cycle markets.',
							'固定占比按模型首年总收入计算，需核实合同状态和期限。可点选市场标签，重复点击重叠气泡可切换市场。',
						]),
					),
				);
			}
			if(filtered.length>1&&state.view==='duration'){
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
			const ledger=filtered;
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
					h('div',{class:'entry-sorting'},sort),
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
			filters,
			matrixPanel,
			results,
			next,
			tray,
		);
		container.append(content);
		draw();
	}

	function compareDialog(rows, byReturn = false) {
		const dialog = h('dialog', { class: 'ix-dialog fund-side-by-side', 'aria-label': L(['Market comparison', '市场并排比较']) });
		const close = button(['Close ×', '关闭 ×'], () => dialog.close(), 'ix-ghost');
		dialog.append(
			h(
				'div',
				{ class: 'ix-heading-row' },
				h(
					'h2',
					{},
					L(
						byReturn
							? ['What still needs checking after returns clear the target?', '回报达标后，还要核实什么？']
							: ['Your shortlist, side by side.', '重点市场，并排比较。'],
					),
				),
				close,
			),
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
						h('p', { class: 'screen-action' }, L(fundAction(row))),
						metric(['Reference duration', '参考放电时长'], hoursText(row)),
						metric(HOLD_LABEL, returnPct(row.econ.hold), marginText(row)),
						metric(LEVERED_LABEL, returnPct(row.econ.levered), marginText(row, 'levered')),
						metric(['Target test', '目标检验'], L(testText(row.econ.test))),
						metric(
							['Modelled fixed income · year one', '模型首年固定收入占比'],
							share(row.econ.secured),
							row.play?.id === 'fi-toll-2h'
								? [
										'Includes hourly reserves in the denominator. Verify the required floor separately.',
										'分母含逐时备用收入。须另核保底是否达到筛选要求。',
									]
								: null,
						),
						metric(
							['Fixed revenue tenor', '固定收入年限'],
							finite(row.investment?.securedYears) ? row.investment.securedYears + L([' years', '年']) : '—',
						),
						h(
							'div',
							{ class: 'comparison-evidence' },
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
