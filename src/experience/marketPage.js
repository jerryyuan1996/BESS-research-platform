import { loadInvestmentSummary } from '../opportunities/summaryData.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { currentThesis, decisionPanel, marginText } from './decision.js';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app } from '../app/state.js';
import { marketLesson } from '../storage/entry.js';
import { fundAction } from './fundReading.js';
import { capitalPanel } from './fundCapital.js';
import { markets } from '../markets/registry.js';
import {
	CALLS,
	opportunities,
	caseFor,
	marketName,
	caseUrl,
	compareUrl,
	returnPct,
	share,
	money,
	snapshotDate,
} from './model.js';
import { link, eyebrow, sectionTitle, metric } from './chrome.js';
import { revenueWaterfall } from './charts.js';
import { playTitle } from '../governance/playTitle.js';
import { gateLabel } from './labels.js';
import { navigate, onStoryPlace } from '../app/router.js';
import { storyFor, publicReadingFor } from './story/registry.js';
import { researchPlaced } from './researchPlaced.js';
import { mountMarketReadingNav } from './marketReadingNav.js';
import './story/public/overview.css';
import { bankableInvestmentCase, investmentCaseIdentity, investmentDecisionMetrics } from './investmentCase.js';
import './investmentCase.css';
import './caseReview.css';
import './riskCharts.css';
import './executionRoadmap.css';
import './smallRoute.css';
import { localRevenueBridge, commitmentGates } from './traceability.js';
import { returnComparison, evidenceRegister } from './caseReview.js';
import { primaryChecks } from './primaryChecks.js';
import { positions } from './orbitPositions.js';
import { rasterRegion, windows } from './orbitRegions.js';
import './marketNight.css';
import './marketStrategy.css';

// A crop of the globe's equirectangular image, centred on the same market as
// the orbital view. The panorama is decorative. Network data live in #grid-map.
function regionalPanorama(id) {
	const center = positions[id];
	if (!center) return null;
	const region = rasterRegion(id);
	const [west, north, east, south] = windows[region];
	const x = (center.lon - west) / (east - west);
	const y = (north - center.lat) / (north - south);
	const image = h('img', { src: '/orbit/' + region + '.webp', alt: '', decoding: 'async', draggable: 'false' });
	// Correct the horizontal stretch of the regional raster at this latitude.
	image.style.aspectRatio = String(((east - west) * Math.cos(center.lat * Math.PI / 180)) / (north - south));
	image.style.width = `max(720px, ${Math.max(1.1, (east - west) / 52, 0.46 / (1 - x)) * 100}%)`;
	image.style.transform = `translate(${-x * 100}%, ${-y * 100}%)`;
	return h('div', { class: 'market-panorama', 'aria-hidden': 'true' }, image);
}

/* One closed disclosure: the research behind a chapter. Nothing is fetched
   until it is opened, and then ./researchContext.js fills it. Null for a
   market whose research is not placed yet, so its chapters read as before. */
function researchDisclosure(market, chapter, { slot = null, label = ['Research behind this section', '本节背后的研究'] } = {}) {
	if (!researchPlaced(market, chapter, slot)) return null;
	const body = h('div', { class: 'ix-research-context-body' });
	const node = h(
		'details',
		{
			class: 'ix-details ix-research-context',
			'data-research-chapter': chapter,
			...(slot ? { 'data-research-slot': slot } : {}),
		},
		h('summary', {}, L(label)),
		body,
	);
	let asked = false;
	const fill = () => {
		asked = true;
		body.replaceChildren(
			h('p', { class: 'ix-caption' }, L(['Loading the research behind this section…', '正在载入本节背后的研究…'])),
		);
		import('./researchContext.js')
			.then((module) => module.mountResearchContext(body, market.manifest.id, { chapter, slot }))
			.catch(() => {
				if (body.isConnected)
					body.replaceChildren(
						h('p', {}, L(['The research behind this section could not be loaded.', '本节背后的研究暂未载入。'])),
						h('button', { class: 'ix-button ix-outline', type: 'button', onclick: fill }, L(['Retry', '重试'])),
					);
			});
	};
	node.addEventListener('toggle', () => {
		if (node.open && !asked) fill();
	});
	return node;
}

/** Market details are loaded only on a market route. Shared UI conventions are passed unchanged. */
export function createMarketRenderer(ui) {
	const { lens, button, name, tag, HOLD_LABEL, routeName, card, main, chartFrame, inputLabel, nextSection, openUnderwriting } =
		ui;
	let stopStoryPlace = null;
	function renderMarket(container, row, route) {
		const m = row.market,
			mf = m.manifest;
		const heading = name(row).replace(/^the /, '');
		const isSaDistribution = row.play?.id === 'nem-sub5';
		const publicEntry = isSaDistribution ? null : publicReadingFor(mf.id);
		let storyRows = [row],
			storyReady = Promise.resolve();
		const content = main();
		content.classList.add('ix-market-page');
		if (publicEntry) content.classList.add('public-market');
		content.append(
			h(
				'nav',
				{ class: 'ix-breadcrumb', 'aria-label': L(['Breadcrumb', '面包屑导航']) },
				link('/briefing', ['Investment brief', '投资简报']),
				' / ',
				link('/returns', ['Global markets', '全球市场']),
				' / ',
				h('span', {}, heading),
			),
		);
		const select = h(
			'select',
			{
				'aria-label': L(['Switch market', '切换市场']),
				onchange: (e) => {
					const anchor = link(`/markets/${e.target.value}`, '');
					anchor.click();
				},
			},
			markets.map(({ manifest }) =>
				h(
					'option',
					{ value: manifest.slug },
					manifest.id === mf.id ? L(['Switch · ', '切换 · ']) + L(manifest.shortName) : L(manifest.name),
				),
			),
		);
		select.value = mf.slug;
		content.append(
			h(
				'section',
				{ class: 'ix-market-intro' },
				regionalPanorama(mf.id),
				h(
					'div',
					{ class: 'market-masthead' },
					eyebrow(['FUND BRIEF · ' + snapshotDate, '基金简报 · ' + snapshotDate]),
					h('h1', {}, heading),
					h(
						'div',
						{ class: 'market-locations' },
						positions[mf.id]
							? link(`/?orbit=${mf.id}`, ['Locate on globe ↗', '在地球上定位 ↗'], 'market-orbit-link')
							: null,
						publicEntry ? link('#grid-map', ['Explore grid ↓', '查看电网分布 ↓'], '', { 'data-reading-jump': '' }) : null,
					),
					h('p', { class: 'ix-lead' }, L(routeName(row))),
					h(
						'div',
						{ class: 'ix-actions' },
						tag(row),
						h(
							'span',
							{ class: 'ix-mono' },
							`${row.investment?.currency || mf.currency} · ${row.play?.hours || m.comparison.archetype.durationHours}H`,
						),
					),
				),
				h(
					'div',
					{ class: 'ix-market-controls' },
					select,
					marketLesson(mf.id),
					button(['Print investment brief ↗', '打印投资简报 ↗'], () => window.print(), 'ix-outline'),
				),
			),
		);
		const publicHost = publicEntry
			? h(
					'div',
					{ class: 'public-overview-loading', 'aria-busy': 'true' },
					L(['Loading market background…', '正在加载市场背景…']),
				)
			: null;
		if (row.play) {
			const choices = h('div', { 'data-case-selector': '' });
			const focusOption = window.location.hash === '#investment-options';
			if (focusOption) content.setAttribute('aria-busy', 'true');
			content.append(choices);
			const investor = lens();
			storyReady = import('./playChoices.js')
				.then(({ renderPlayChoices, storyRowsFor, investmentRowsFor }) => {
					storyRows = storyRowsFor(row, investor);
					const options = investmentRowsFor(row, investor);
					if (choices.isConnected) {
						if (options.length > 1) {
							choices.replaceWith(
								renderPlayChoices(options, row, tag, (selected) => {
									if (
										selected.play.id === row.play.id &&
										(!selected.supplyCase || selected.supplyCase === row.investment?.usSupply)
									)
										return;
									const params = new URLSearchParams(window.location.search);
									for (const key of ['view', 'chapter', 'shot']) params.delete(key);
									params.set('play', selected.play.id);
									if (selected.supplyCase) params.set('supply', selected.supplyCase);
									else params.delete('supply');
									navigate(`${caseUrl(row)}?${params}#investment-options`);
								}),
							);
							if (focusOption || window.location.hash === '#route-options') {
								const selected = content.querySelector('.ic-play-option[aria-pressed=true]');
								if (focusOption) selected?.setAttribute('data-route-focus', '');
								else selected?.focus({ preventScroll: true });
								content.querySelector('#investment-options')?.scrollIntoView({ block: 'start' });
							}
						} else choices.remove();
					}
				})
				.finally(() => {
					if (focusOption) content.removeAttribute('aria-busy');
				});
		}
		if (isSaDistribution) {
			stopStoryPlace?.();
			stopStoryPlace = null;
			const host = h('div', { 'aria-busy': 'true' });
			content.append(host);
			container.append(content);
			const drawDistribution = () =>
				import('./nemDistributionCase.js')
					.then(({ nemDistributionCase }) => {
						if (!host.isConnected) return;
						host.replaceWith(nemDistributionCase(row));
					})
					.catch(() => {
						if (host.isConnected)
							host.replaceChildren(button(['Retry the distribution case', '重试配网方案'], drawDistribution, 'ix-outline'));
					});
			drawDistribution();
			mountMarketReadingNav(content, [
				['investment-options', ['Investment options', '投资方案']],
				['decision', ['Investment decision', '投资判断']],
				['revenue', ['Revenue and tariff replay', '收入与费率回放']],
				['downside', ['Regional risk', '地区风险']],
			]);
			return;
		}
		const data = caseFor(row);
		const panel = decisionPanel(row, {
			identity: investmentCaseIdentity,
			metrics: (selection, margin) =>
				h(
					'details',
					{ class: 'ic-funding-details' },
					h('summary', {}, L(['Project budget, timing and income mix', '项目预算、投运时间与收入构成'])),
					investmentDecisionMetrics(selection, margin),
				),
		});
		// The approved action already appears in the decision strip. Keep it in one place.
		panel.querySelector('[data-strip-element=call]').classList.add('ix-next-action');
		// Expose the current IRR in the headline even when budget details are closed.
		if (Number.isFinite(row.investment?.holdIRR)) panel.querySelector('[data-strip-element=target] dd')?.classList.add('ix-metric');
		const check = primaryChecks[row.play?.id];
		if (check) {
			panel.querySelector('[data-strip-element=gate] dd').append(
				h('details', { class: 'ic-primary-checks' },
					h('summary', {}, L(['Check the original sources', '核对原文'])),
					h('p', {}, L(check.note)),
					...check.sources.map(([href, label]) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, L(label), ' ↗')),
				),
			);
		}
		content.insertBefore(panel, content.querySelector('[data-case-selector]'));
		const comparison = !data.unavailable && returnComparison(row);
		if (comparison) content.append(comparison);
		if (publicHost) content.append(publicHost);
		// One visible reader entrance. Original story links remain compatible;
		// their complete material is also embedded in the unified reader below.
		const openResearch = (trigger) =>
			import('./researchDialog.js').then((module) => {
				if (trigger.isConnected) module.openResearchDialog(m, name(row), trigger);
			});
		/* A link or Back to ?view=story opens the story at its place (WP-04);
     place is null when the reader pressed the button. */
		const storyOpen = () => Boolean(document.querySelector('.ix-story-dialog'));
		const openFrom = (place) => {
			const trigger = content.querySelector('.public-story-trigger');
			if (!trigger) return;
			trigger.disabled = true;
			const story = storyFor(mf.id);
			(story
				? storyReady
						.then(() => story.load())
						.then((pack) => {
							if (
								trigger.isConnected &&
								!storyOpen() &&
								!pack.open({
									row,
									rows: storyRows,
									lens: lens(),
									result: data,
									name: marketName(row),
									trigger,
									openResearch,
									place,
									ui: { CALLS, returnPct, marginText, metric, playTitle },
								})
							)
								return openResearch(trigger);
						})
				: openResearch(trigger)
			)
				.catch(() => {
					trigger.textContent = L(['Could not load; click to retry', '暂未载入，点击重试']);
				})
				.finally(() => {
					trigger.disabled = false;
				});
		};
		const openPublicFrom = async (place = null, trigger = content.querySelector('.public-story-trigger')) => {
			if (!publicEntry || storyOpen()) return;
			if (trigger?.dataset.loadFailed) {
				const params = new URLSearchParams(window.location.search);
				const edition = trigger.closest('[data-version]')?.dataset.version;
				if (!edition) {
					window.location.reload();
					return;
				}
				params.set('view', 'story');
				params.set('chapter', 'history');
				params.set('shot', `public-${app.lang}-${edition.replace('.', '-')}-history`);
				window.history.replaceState({}, '', `${window.location.pathname}?${params}${window.location.hash}`);
				window.location.reload();
				return;
			}
			trigger?.setAttribute('aria-busy', 'true');
			try {
				const pack = await publicEntry.load();
				if (content.isConnected && !storyOpen())
					pack.open({
						id: mf.id,
						name: marketName(row),
						trigger,
						place,
						openResearch,
						researchUrl: `${caseUrl(row)}#sources`,
						hasMaterials: Boolean(storyFor(mf.id)),
						currentCase: () =>
							h(
								'section',
								{ class: 'unified-current-case' },
								eyebrow(['YOUR SELECTED INVESTMENT CASE', '您选定的投资方案']),
								tag(row),
								investmentCaseIdentity(row),
								row.investment && row.econ.priced !== false
									? investmentDecisionMetrics(row, marginText(row))
									: h(
											'p',
											{},
											L([
												'Return remains unpriced until the commercial terms are verified.',
												'商业条款核验前，回报保持未定价。',
											]),
										),
								h('p', {}, L(currentThesis(row))),
								h('p', {}, L(fundAction(row))),
							),
						researchSummary: () => {
							const host = h('div', { class: 'unified-research-summary' });
							import('./researchSummary.js').then((module) => {
								if (host.isConnected) host.append(module.marketResearchSummary(m));
							});
							return host;
						},
						loadMaterials: async (callbacks) => {
							const entry = storyFor(mf.id);
							if (!entry) return null;
							const [, pack, { storyRowsFor }] = await Promise.all([
								loadInvestmentSummary('infraFund'),
								entry.load(),
								import('./storyRows.js'),
							]);
							const reference = opportunities('infraFund').find((r) => r.id === mf.id);
							return pack.open({
								embed: true,
								row: reference,
								rows: storyRowsFor(reference, 'infraFund'),
								lens: 'infraFund',
								result: caseFor(reference),
								name: marketName(reference),
								ui: { CALLS, returnPct, marginText, metric, playTitle },
								...callbacks,
							});
						},
					});
			} catch {
				if (trigger) trigger.dataset.loadFailed = 'true';
				const status = content.querySelector('.public-status');
				if (status)
					status.textContent = L([
						'Story could not load. The summary remains available; press the button to retry.',
						'叙事未能加载。摘要仍可阅读；再次点击按钮重试。',
					]);
			} finally {
				trigger?.removeAttribute('aria-busy');
			}
		};
		if (publicEntry) {
			const loadOverview = () =>
				publicEntry
					.loadOverview()
					.then((module) => {
						if (!publicHost.isConnected) return;
						publicHost.replaceWith(
							module.renderPublicOverview(mf.id, {
								name: marketName(row),
								open: (trigger, chapter) => openPublicFrom(chapter ? { chapter } : null, trigger),
								researchUrl: `${caseUrl(row)}#sources`,
							}),
						);
						if (route?.story && !storyOpen()) {
							if (route.story.shot?.startsWith('public-')) openPublicFrom(route.story);
							else if (storyFor(mf.id)) openFrom(route.story);
						}
						if (window.location.hash === '#overview') content.querySelector('#overview')?.scrollIntoView();
					})
					.catch(() => {
						if (publicHost.isConnected)
							publicHost.replaceChildren(button(['Retry market background', '重试市场背景'], loadOverview, 'ix-outline'));
					});
			loadOverview();
		}
		stopStoryPlace?.();
		stopStoryPlace = onStoryPlace((r, { samePage }) =>
			queueMicrotask(() => {
				if (!samePage || !r.story || !content.isConnected || storyOpen()) return;
				if (r.story.shot?.startsWith('public-') && publicEntry) openPublicFrom(r.story);
				else if (storyFor(mf.id)) openFrom(r.story);
			}),
		);
		/* Revenue drivers sit under the overview. Every market's small-connection
     route sits just before the execution guidance, whose timetable compares it
     with the conventional play. The special-opportunity comparison appears only
     where one is valid, and then at the foot of the case, above the downside. */
		const opportunityHost = h(
			'div',
			{ 'aria-busy': 'true' },
			h('p', { class: 'ix-caption' }, L(['Loading revenue drivers…', '正在载入收入动因…'])),
		);
		const specialHost = h('div');
		const smallHost = h('div');
		/* The execution plans: the conventional case (or a valid special
		   comparison) and the small route, each replaced when its workbench
		   redraws. */
		const timeline = { base: null, small: null, smallId: null };
		content.append(opportunityHost);
		const investor = lens();
		const dropSpecial = () => specialHost.remove();
		const initialRevenue = window.location.hash.match(/^#revenue-(capacity|rcm|services|energy|duration|fcess)$/)?.[1] || null;
		const loadOpportunity = () =>
			import('../opportunities/ui.js')
				.then(async (module) => {
					if (!opportunityHost.isConnected) return;
					const revenue = (await import('./marketRevenueResearch.js')).revenueResearchSection(row, initialRevenue);
					if (!opportunityHost.isConnected) return;
					opportunityHost.replaceChildren(revenue);
					opportunityHost.setAttribute('aria-busy', 'false');
					if (initialRevenue) revenue.querySelector('[open]')?.scrollIntoView();
					const screen = module.specialOpportunityScreen(row, investor);
					const small = module.smallRoutePanel(row, investor, screen);
					if (small) smallHost.replaceChildren(small);
					else smallHost.remove();
					timeline.small = screen.small?.c ?? null;
					timeline.smallId = screen.small?.o.id ?? null;
					timeline.base = screen.conventional;
					const special = screen.valid.length ? module.opportunityComparison(row, investor, { only: screen.valid }) : null;
					if (special) specialHost.replaceChildren(special);
					else dropSpecial();
					drawTimeline();
					if (window.location.hash === '#route-options') content.querySelector('#investment-options')?.scrollIntoView();
					if (window.location.hash === '#opportunity-comparison')
						specialHost.querySelector('#opportunity-comparison')?.scrollIntoView();
				})
				.catch(() => {
					if (!opportunityHost.isConnected) return;
					opportunityHost.replaceChildren(
						button(['Retry the investment comparison', '重新载入投资比较'], loadOpportunity, 'ix-outline'),
					);
					opportunityHost.setAttribute('aria-busy', 'false');
				});
		loadOpportunity();
		if (!data.unavailable) {
			content.append(bankableSection(data), revenueSection(data));
		} else
			content.append(
				h(
					'section',
					{ id: 'bankable', class: 'ix-panel ix-section' },
					h('h2', {}, L(['Investment case in research', '投资方案研究中'])),
					h(
						'p',
						{},
						L([
							'This market does not yet have a complete return model. Continue with the market research and execution plan.',
							'本市场尚无完整回报模型，可继续查看市场研究与执行计划。',
						]),
					),
					researchDisclosure(m, 'bankable'),
				),
			);
		const execution = executionSection(row);
		content.append(smallHost, capitalPanel(row), execution, specialHost);
		let timelineVersion = 0;
		async function drawTimeline() {
			const version = ++timelineVersion;
			if (!timeline.base) return;
			const { executionTimelines } = await import('../opportunities/deliveryUI.js');
			if (!execution.isConnected || version !== timelineVersion) return;
			execution
				.querySelector('.ix-execution-timeline-host')
				.replaceChildren(executionTimelines(timeline.base, row, investor, { small: timeline.small }));
		}
		content.addEventListener('opportunitychange', (event) => {
			const c = event.detail;
			if (timeline.smallId && c?.opportunity?.id === timeline.smallId) timeline.small = c;
			else timeline.base = c;
			drawTimeline();
		});
		if (!data.unavailable) content.append(downsideSection(data));
		content.append(sourcesSection(row));
		content.append(
			nextSection(
				['Compare this investment with other markets', '与其他市场比较'],
				['Compare the fund’s reference cases on the same return basis.', '回到基金的参考方案，按同一回报口径横向比较。'],
				compareUrl([row.id]),
				['Back to global comparison ↗', '返回全球比较 ↗'],
			),
		);
		container.append(content);
		mountMarketReadingNav(content, [
			['decision', ['Investment decision', '投资判断']],
			['investment-options', ['Investment options', '投资方案']],
			['investment-overview', ['Return under stress', '回报压力测试']],
			['overview', ['Market background', '市场背景']],
			['revenue-drivers', ['Revenue drivers', '收入动因']],
			...[
				['capacity', 'Support & adequacy', '支持机制与充裕度'],
				['rcm', 'Support & adequacy', '支持机制与充裕度'],
				['energy', 'Wholesale & intraday', '批发与日内'],
				['services', 'Balancing & reserves', '平衡与备用'],
				['fcess', 'Balancing & reserves', '平衡与备用'],
				['duration', 'Storage duration', '储能时长'],
			].map(([id, en, zh]) => ['revenue-' + id, [en, zh], true]),
			['bankable', ['Bankable case', '可融资方案']],
			['revenue', ['Cash flow', '现金流拆解']],
			['small-route', ['Small-connection route', '小规模接入路径']],
			['capital-at-risk', ['Capital and fees', '资金占用与收费']],
			['execution', ['Execution', '执行步骤']],
			['opportunity-comparison', ['Special opportunity', '特殊机会']],
			['downside', ['Downside', '下行风险']],
			['sources', ['Sources', '来源与证据']],
		]);
		if (window.location.hash === '#opportunity-comparison')
			requestAnimationFrame(() => content.querySelector('#opportunity-comparison')?.scrollIntoView());
	}

	function bankableSection(data) {
		return h(
			'section',
			{ id: 'bankable', class: 'ix-section' },
			sectionTitle(['THE BANKABLE CASE', '可融资方案'], ['How much debt can the project support?', '项目能借多少钱？']),
			bankableInvestmentCase(data.row),
			researchDisclosure(data.row.market, 'bankable'),
		);
	}

	function revenueSection(data) {
		const currency = data.investment?.currency || data.row.market.manifest.currency;
		const b = localRevenueBridge(data.investment) || data.bridge;
		const parts = [
			[['Fixed revenue', '固定收入'], b.fixed],
			[['Auction renewal', '拍卖续约'], b.renewal],
			[['Trading & ancillary services', '交易及辅助服务'], b.trading],
			[['Operating / lifecycle costs incl. OEM service', '运营及生命周期成本（含设备服务）'], -b.operating],
			[['Project tax', '项目税费'], -(b.tax || 0)],
			[['After-tax operating cash', '税后经营现金流'], b.net],
		];
		return h(
			'section',
			{ id: 'revenue', class: 'ix-section' },
			sectionTitle(['REVENUE BREAKDOWN', '收益拆解'], ['Where does project cash flow come from?', '电站的钱从哪里来？']),
			h(
				'div',
				{ class: 'ix-revenue-layout' },
				h(
					'aside',
					{ class: 'ix-assumptions' },
					eyebrow(['THE CASE IN NUMBERS', '核心经济参数']),
					metric(['Gross revenue / MW / year', '首年总收入 / MW'], money(b.gross, currency)),
					metric(['Fixed income share', '固定收入占比'], share(b.gross > 0 ? b.fixed / b.gross : 0)),
					metric(['After-tax operating cash / MW / year', '首年税后经营现金流 / MW'], money(b.net, currency)),
					h(
						'p',
						{},
						L([
							'Basis: first complete operating year, nominal; fixed income includes model contract indexation from closing. Trading includes ancillary services; operating costs include OEM service.',
							'口径：投运后首个完整运营年度的名义值；固定收入包含交割起的模型合同指数化。交易收入含辅助服务，运营成本含设备服务费。',
						]),
					),
				),
				card(
					h(
						'div',
						{ class: 'ix-panel-heading' },
						h('h3', {}, L(['Revenue → operating cash flow', '收入 → 经营现金流'])),
						h('span', { class: 'ix-mono' }, currency + ' k / MW · Y1'),
					),
					chartFrame(revenueWaterfall(b, currency)),
					h(
						'details',
						{ class: 'ix-details' },
						h('summary', {}, L(['See the exact breakdown', '查看精确拆解'])),
						h(
							'table',
							{ class: 'ix-table' },
							h(
								'tbody',
								{},
								parts.map(([label, val]) =>
									h('tr', {}, h('th', { scope: 'row' }, L(label)), h('td', { class: 'ix-table-number' }, money(val, currency))),
								),
							),
						),
					),
				),
			),
			researchDisclosure(data.row.market, 'revenue'),
		);
	}

	// Capacity awards and grants are separate routes. Keep the remaining market checks.
	function executionChecks(row) {
		const gates = row.market.comparison.refinement?.investmentGate || [];
		if ((row.id === 'it' || row.id === 'pl') && row.play?.route === 'cap') {
			const excluded = row.id === 'it' ? 'Executed MACSE award or separately evidenced toll' : 'Named grant eligibility';
			return [...commitmentGates(row), ...gates.filter((g) => g !== excluded).map(gateLabel)];
		}
		return gates.map(gateLabel);
	}

	function executionSection(row) {
		const section = h(
			'section',
			{ id: 'execution', class: 'ix-section' },
			sectionTitle(
				['DELIVERY AND FUNDING', '交付与资金安排'],
				['When is equity needed, and when does cash come back?', '何时投入股权资金，何时开始回款？'],
			),
			h(
				'div',
				{ class: 'ix-execution-timeline-host', 'aria-live': 'polite' },
				L(
					row.investment
						? ['Preparing project milestones…', '正在准备项目里程碑…']
						: [
								'No priced model yet. Verify the payment terms before estimating when the fund invests and receives cash.',
								'目前无法定价。先核实付费条款，再测算出资与回款时间。',
							],
				),
			),
		);
		section.append(
			h(
				'div',
				{ class: 'ix-market-gates' },
				eyebrow(['CHECKS FOR THIS CASE', '本方案的核查重点']),
				h(
					'ul',
					{},
					executionChecks(row).map((check) => h('li', {}, L(check))),
				),
			),
		);
		const research = researchDisclosure(row.market, 'execution');
		if (research) section.append(research);
		return section;
	}

	function downsideSection(data) {
		const { row, base } = data;
		const downsideIRR = Number.isFinite(row.investment?.bearHoldIRR)
			? returnPct(row.investment.bearHoldIRR)
			: L(['No meaningful IRR', '无法得出有效 IRR']);
		const riskRows = [
			[HOLD_LABEL, returnPct(row.econ.hold), downsideIRR],
			[
				['Year-one after-tax cash / MW', '首年税后经营现金流 / MW'],
				money(localRevenueBridge(row.investment)?.net, row.investment?.currency),
				money(
					Number.isFinite(row.investment?.bearNetUSD) && row.investment.fxToUSD > 0
						? row.investment.bearNetUSD / row.investment.fxToUSD
						: null,
					row.investment?.currency,
				),
			],
		];
		const profile = row.market.comparison.refinement;
		const explanation = h(
			'div',
			{ class: 'ix-downside-explanation', 'aria-busy': 'true' },
			h('p', {}, L(['Loading the compound adverse conditions…', '正在载入组合不利条件…'])),
		);
		import('./downsideNarrative.js')
			.then((module) => {
				if (explanation.isConnected) explanation.replaceChildren(module.downsideNarrative(row, lens(), data.overrides));
			})
			.catch(() => {
				explanation.replaceChildren(
					h(
						'p',
						{},
						L([
							'The explanation could not load. See the stress inputs below.',
							'暂时无法载入说明，请查看下方的压力测试参数。',
						]),
					),
				);
			})
			.finally(() => explanation.setAttribute('aria-busy', 'false'));
		/* Downside reads as a closed fold on every market. The ranked
		   sensitivities re-run the model, so they load the first time the fold
		   opens, and open with it. */
		const analysis = h(
			'details',
			{ class: 'ix-details ix-risk-analysis-host', open: '' },
			h(
				'summary',
				{},
				L(['Ranked sensitivities, fixed-debt stress and contract expiry', '敏感性排序、固定贷款压力与合同到期']),
			),
		);
		let loading = false;
		const loadAnalysis = async () => {
			if (loading) return;
			loading = true;
			try {
				const module = await import('./riskAnalysis.js');
				analysis.append(module.riskAnalysis(row, lens(), data.overrides));
			} catch {
				loading = false;
				analysis.append(
					h('p', {}, L(['Analysis unavailable. Close and reopen to retry.', '分析暂未载入，可关闭后重新展开。'])),
				);
			}
		};
		analysis.addEventListener('toggle', () => {
			if (analysis.open && fold.open) loadAnalysis();
		});
		const fold = h(
			'details',
			{ class: 'ix-downside-fold', 'data-reading-fold': '' },
			h(
				'summary',
				{ class: 'ix-fold-summary' },
				h(
					'span',
					{ class: 'ix-fold-text' },
					h(
						'strong',
						{},
						h('span', { class: 'ix-fold-closed' }, L(['Show the downside case', '展开下行情景'])),
						h('span', { class: 'ix-fold-opened' }, L(['Hide the downside case', '收起下行情景'])),
					),
					h(
						'span',
						{ class: 'ix-fold-teaser' },
						L(['Base all-equity IRR ', '基准全股权 IRR ']),
						h('b', {}, returnPct(row.econ.hold)),
						' → ',
						h('b', { class: 'ix-risk-value' }, downsideIRR),
						L([' with every adverse input at once', '（所有不利输入同时发生）']),
					),
				),
				h('span', { class: 'ix-fold-icon', 'aria-hidden': 'true' }),
			),
		);
		fold.addEventListener('toggle', () => {
			if (fold.open && analysis.open) loadAnalysis();
		});
		/* A printed brief keeps the downside. */
		const printOpen = () => {
			if (!fold.isConnected) return window.removeEventListener('beforeprint', printOpen);
			fold.open = true;
		};
		window.addEventListener('beforeprint', printOpen);
		fold.append(
			analysis,
			card(
				h(
					'div',
					{ class: 'ix-panel-heading' },
					h('h3', {}, L(['Compound adverse case · all factors at once', '组合不利情景 · 所有因素同时施压'])),
					h('span', { class: 'ix-mono' }, L(['ONE CASH-FLOW BASIS', '统一现金流口径'])),
				),
				h(
					'div',
					{ class: 'ix-table-scroll' },
					h(
						'table',
						{ class: 'ix-table ix-downside-table' },
						h(
							'thead',
							{},
							h(
								'tr',
								{},
								...[
									['Metric', '指标'],
									['Base', '基准'],
									['Downside', '下行'],
								].map((x) => h('th', { scope: 'col' }, L(x))),
							),
						),
						h(
							'tbody',
							{},
							riskRows.map(([label, a, b]) =>
								h(
									'tr',
									{},
									h('th', { scope: 'row' }, L(label)),
									h('td', { class: 'ix-table-number', 'data-label': L(['Base', '基准']) }, a),
									h('td', { class: 'ix-table-number ix-risk-value', 'data-label': L(['Downside', '下行']) }, b),
								),
							),
						),
					),
				),
				h(
					'p',
					{ class: 'ix-caption' },
					L([
						'Both cases use the same ready-to-build closing date, asset life, tax rules and ownership structure.',
						'两个情景采用相同的可开工项目交割日、运营年限、税务规则与持有结构。',
					]),
				),
				explanation,
				h(
					'details',
					{ class: 'ix-details' },
					h('summary', {}, L(['Inspect the downside inputs', '查看下行情景输入'])),
					h(
						'div',
						{ class: 'ix-input-grid' },
						Object.entries(data.overrides).map(([key, value]) => inputLabel(key, value, row.market.manifest.currency)),
					),
				),
			),
			h(
				'div',
				{ class: 'ix-risk-grid' },
				h(
					'article',
					{},
					eyebrow(['01 / REVENUE', '01 / 收入']),
					h('h3', {}, L(['Which payments are signed?', '哪些收入有合同支持？'])),
					h(
						'p',
						{},
						L(
							base.fixedRevenueEvidence?.basis || [
								'Project contract evidence remains to be collected.',
								'仍需收集项目合同证据。',
							],
						),
					),
					h('span', { class: 'ix-risk-stat' }, L(['Project contract documents not verified', '项目合同文件尚未核验'])),
				),
				h(
					'article',
					{},
					eyebrow(['02 / DELIVERY', '02 / 交付']),
					h('h3', {}, L(['What could delay first revenue?', '哪些因素会推迟首笔收入？'])),
					h('p', {}, L(profile?.currentUpdate || row.market.comparison.narrative.thesis)),
				),
				h(
					'article',
					{},
					eyebrow(['03 / FUNDING', '03 / 资金']),
					h('h3', {}, L(['When must equity be available?', '股权资金何时必须到位？'])),
					h(
						'p',
						{},
						L([
							'Match equity funding to the construction, grid and revenue-qualification dates above. Keep a reserve for delayed works and the first operating period. Test project-specific financing in the Investment Lab.',
							'按上方建设、并网与收入资格节点落实股权资金，为工程延期及初期运营预留现金。项目融资条件可在投资测算中另行核验。',
						]),
					),
				),
			),
			researchDisclosure(row.market, 'downside'),
		);
		return h(
			'section',
			{ id: 'downside', class: 'ix-section' },
			sectionTitle(['DOWNSIDE RISK', '下行风险'], ['What could reduce the return?', '哪些风险会拉低回报？']),
			fold,
		);
	}

	function sourcesSection(row) {
		const sources = Object.entries(row.market.sources || {}).filter(([, source]) => /^https?:/.test(source.url || ''));
		const meta = row.market.manifest;
		return h(
			'section',
			{ id: 'sources', class: 'ix-section' },
			sectionTitle(['RESEARCH & PROVENANCE', '研究与来源'], ['Sources and review dates', '数据来源与复核日期']),
			h(
				'div',
				{ class: 'ix-source-meta' },
				metric(['Market data vintage', '市场数据口径'], meta.dataDate),
				metric(['View last approved', '观点最近批准日期'], HOME_BRIEFING.lastApproved?.[row.id]?.slice(0, 10) || '—'),
				metric(['Market model', '市场模型版本'], meta.modelVersion),
				metric(['Briefing built on', '简报生成日期'], snapshotDate),
			),
			evidenceRegister(sources),
			h(
				'div',
				{ class: 'ix-actions' },
				link('/data#market-conclusions', ['Data & methodology ↗', '数据与方法 ↗'], 'ix-text-link'),
				row.investment ? button(['Model this market ↗', '进入本市场测算 ↗'], () => openUnderwriting(row), 'ix-outline') : null,
			),
			researchDisclosure(row.market, 'sources'),
		);
	}

	return renderMarket;
}
