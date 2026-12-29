import { loadInvestmentSummary } from '../opportunities/summaryData.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { nemPricePanel } from '../components/nemPrices.js';
import { marginText } from './decision.js';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app } from '../app/state.js';
import { marketLesson } from '../storage/entry.js';
import { fundJudgement } from './fundJudgement.js';
import { capitalPanel } from './fundCapital.js';
import { marketSwitcher } from './marketSwitcher.js';
import { CALLS, opportunities, caseFor, marketName, caseUrl, compareUrl, returnPct, snapshotDate } from './model.js';
import { link, eyebrow, sectionTitle, metric } from './chrome.js';
import { marketRisks } from './marketRisks.js';
import { playTitle } from '../governance/playTitle.js';
import { gateLabel } from './labels.js';
import { navigate, onStoryPlace } from '../app/router.js';
import { storyFor, publicReadingFor } from './story/registry.js';
import { researchPlaced } from './researchPlaced.js';
import { mountMarketReadingNav } from './marketReadingNav.js';
import './story/public/overview.css';
import { bankableInvestmentCase } from './investmentCase.js';
import './investmentCase.css';
import './caseReview.css';
import './riskCharts.css';
import './executionRoadmap.css';
import './smallRoute.css';
import { commitmentGates } from './traceability.js';
import { evidenceRegister } from './caseReview.js';
import { investmentRowsFor } from './investmentRows.js';
import { selectedInvestmentCase } from './selectedInvestmentCase.js';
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
	image.style.aspectRatio = String(((east - west) * Math.cos((center.lat * Math.PI) / 180)) / (north - south));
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

// Keep preload callbacks outside the page closure so they cannot retain its DOM.
const loadOpportunityModules = () => Promise.all([import('../opportunities/ui.js'), import('./marketRevenueResearch.js')]);

/** Market details are loaded only on a market route. Shared UI conventions are passed unchanged. */
export function createMarketRenderer(ui) {
	const { lens, button, name, tag, routeName, main, nextSection, openUnderwriting } = ui;
	let stopStoryPlace = null;
	function renderMarket(container, row, route) {
		const m = row.market,
			mf = m.manifest;
		const heading = name(row).replace(/^the /, '');
		const isSaDistribution = row.play?.id === 'nem-sub5';
		// Preserve bookmarks from market notes that linked to the old detail blocks.
		if (location.hash === '#decision') history.replaceState(history.state, '', '#investment-options');
		if (location.hash === '#revenue')
			history.replaceState(history.state, '', isSaDistribution ? '#tariff-replay' : '#revenue-drivers');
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
		const select = marketSwitcher(mf);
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
						positions[mf.id] ? link(`/?orbit=${mf.id}`, ['Locate on globe ↗', '在地球上定位 ↗'], 'market-orbit-link') : null,
						publicEntry ? link('#grid-map', ['Explore grid ↓', '查看电网分布 ↓'], '', { 'data-reading-jump': '' }) : null,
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
		{
			const choices = h('div', { 'data-case-selector': '' });
			const focusOption = window.location.hash === '#investment-options';
			if (focusOption) content.setAttribute('aria-busy', 'true');
			content.append(choices);
			const investor = lens();
			storyReady = import('./playChoices.js')
				.then(({ renderPlayChoices, storyRowsFor }) => {
					storyRows = storyRowsFor(row, investor);
					// Keep the unpriced distribution study accessible through its original
					// research URL without advertising it as an investable small route.
					const options = investmentRowsFor(row, investor)
						.filter((option) => !option.play?.referenceOnly || option.play.id === row.play?.id)
						.map((option) => {
							const same =
								option.play?.id === row.play?.id && (!option.supplyCase || option.supplyCase === row.investment?.usSupply);
							const priced = same ? row : selectedInvestmentCase(row, investor, option.play?.id, option.supplyCase);
							return {
								...option,
								hold: priced.investment?.holdIRR,
								title: option.play ? playTitle(option.play, option.stage) : routeName(row),
							};
						});
					if (choices.isConnected) {
						if (options.length) {
							choices.replaceWith(
								renderPlayChoices(options, row, tag, (selected) => {
									if (
										selected.play?.id === row.play?.id &&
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
					if (choices.isConnected) choices.remove();
					if (focusOption) content.removeAttribute('aria-busy');
				});
		}
		if (mf.id === 'nem') content.append(nemPricePanel());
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
				['tariff-replay', ['Revenue and tariff replay', '收入与费率回放']],
				['revenue-offtake', ['Offtake & owner risk', '承购与业主风险']],
				['bankable', ['Financing checks', '融资核验']],
				['downside', ['Regional risk', '地区风险']],
			]);
			return;
		}
		const judgement = fundJudgement(row);
		if (judgement) content.append(judgement);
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
									result: caseFor(row),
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
						if (publicHost.isConnected) {
							publicHost.setAttribute('aria-busy', 'false');
							publicHost.replaceChildren(button(['Retry market background', '重试市场背景'], loadOverview, 'ix-outline'));
						}
					});
			loadOverview();
		}
		stopStoryPlace?.();
		const unsubscribe = onStoryPlace((r, { samePage }) =>
			queueMicrotask(() => {
				if (!content.isConnected) {
					unsubscribe();
					if (stopStoryPlace === unsubscribe) stopStoryPlace = null;
					return;
				}
				if (!samePage || !r.story || storyOpen()) return;
				if (r.story.shot?.startsWith('public-') && publicEntry) openPublicFrom(r.story);
				else if (storyFor(mf.id)) openFrom(r.story);
			}),
		);
		stopStoryPlace = unsubscribe;
		/* Revenue drivers sit under the overview. Only show a small route if it beats the conventional case using the existing comparison rule. The special-opportunity comparison appears only
     where one is valid, and then at the foot of the case, above the downside. */
		const opportunityHost = h(
			'div',
			{ 'data-revenue-host': '', 'aria-busy': 'true' },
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
			loadOpportunityModules()
				.then(([module, research]) => {
					if (!opportunityHost.isConnected) return;
					const revenue = research.revenueResearchSection(row, initialRevenue);
					opportunityHost.replaceChildren(revenue);
					opportunityHost.setAttribute('aria-busy', 'false');
					if (location.hash === '#revenue-drivers') revenue.scrollIntoView({ block: 'start' });

					const screen = module.specialOpportunityScreen(row, investor);
					// Only a priced like-for-like advantage earns a second route and timetable.
					const small = screen.small?.valid ? module.smallRoutePanel(row, investor, screen) : null;
					if (small) smallHost.replaceChildren(small);
					else smallHost.remove();
					timeline.small = small ? screen.small.c : null;
					timeline.smallId = small ? screen.small.o.id : null;
					timeline.base = screen.conventional;
					const others = screen.valid.filter((o) => o.kind !== 'small');
					const special = others.length ? module.opportunityComparison(row, investor, { only: others }) : null;
					if (special) specialHost.replaceChildren(special);
					else dropSpecial();
					drawTimeline();
					if (window.location.hash === '#route-options') content.querySelector('#investment-options')?.scrollIntoView();
				})
				.catch(() => {
					if (!opportunityHost.isConnected) return;
					opportunityHost.replaceChildren(
						button(['Retry the investment comparison', '重新载入投资比较'], loadOpportunity, 'ix-outline'),
					);
					opportunityHost.setAttribute('aria-busy', 'false');
				});
		loadOpportunity();
		if (row.investment) {
			content.append(bankableSection(row));
		} else
			content.append(
				h(
					'section',
					{ id: 'bankable', class: 'ix-panel ix-section' },
					h('h2', {}, L(['Investment case in research', '投资方案研究中'])),
					h(
						'p',
						{},
						L(
							mf.id === 'sa'
								? [
										'Saudi Arabia does not yet have a complete return model. The public agreement identifies the buyer and term. We need the payment schedule, deductions and termination compensation to estimate cash available for debt service. Debt and returns remain unpriced.',
										'沙特尚无完整回报模型。公开协议能说明买方和期限。缺少付款表、扣款规则与解约补偿，就无法核算每年可用于还本付息的现金流。贷款和回报暂不定价。',
									]
								: [
										'Verify payment terms and costs before estimating debt capacity.',
										'核准付款条款和成本后，才能估算可贷金额。',
									],
						),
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
			const host = execution.querySelector('.ix-execution-timeline-host');
			host.setAttribute('aria-busy', 'true');
			try {
				const { executionTimelines } = await import('../opportunities/deliveryUI.js');
				if (!host.isConnected || version !== timelineVersion) return;
				host.replaceChildren(executionTimelines(timeline.base, row, investor, { small: timeline.small }));
			} catch {
				if (host.isConnected && version === timelineVersion)
					host.replaceChildren(button(['Retry delivery timeline', '重试交付时间轴'], drawTimeline, 'ix-outline'));
			} finally {
				if (version === timelineVersion) host.setAttribute('aria-busy', 'false');
			}
		}
		content.addEventListener('opportunitychange', (event) => {
			const c = event.detail;
			if (timeline.smallId && c?.opportunity?.id === timeline.smallId) timeline.small = c;
			else timeline.base = c;
			drawTimeline();
		});
		const risks = marketRisks(row.id);
		if (risks) content.append(risks);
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
			['investment-options', ['Investment options', '投资方案']],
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
			['revenue-offtake', ['Offtake & owner risk', '承购与业主风险']],
			['bankable', ['Bankability', '可融资性核验']],
			['small-route', ['Small-connection route', '小规模接入路径']],
			['capital-at-risk', ['Capital and fees', '资金占用与收费']],
			['execution', ['Execution', '执行步骤']],
			['opportunity-comparison', ['Special opportunity', '特殊机会']],
			['downside', ['Downside', '下行风险']],
			['sources', ['Sources', '来源与证据']],
		]);
	}

	function bankableSection(row) {
		return h(
			'section',
			{ id: 'bankable', class: 'ix-section' },
			sectionTitle(
				['BANKABILITY', '可融资性核验'],
				['How much debt can the project support?', '项目能借多少钱？'],
				[
					'Model estimate only. Start with receipts the owner can keep after settlement. Deduct operating costs, reinvestment and tax to get cash available for debt service (CFADS). A lender must confirm the terms.',
					'以下为模型测算。从合同结算后归业主的收入中扣除运营成本、再投资和税费，得到可用于还本付息的现金流（CFADS）。实际授信须由贷款方确认。',
				],
			),
			bankableInvestmentCase(row),
			researchDisclosure(row.market, 'bankable'),
		);
	}

	// Capacity awards and grants are separate routes. Keep the remaining market checks.
	function executionChecks(row) {
		const gates = row.market.comparison.refinement?.investmentGate || [];
		if ((row.id === 'it' || row.id === 'pl') && row.play?.route === 'cap') {
			const excluded = row.id === 'it' ? 'Executed MACSE award or separately evidenced toll' : 'Named grant eligibility';
			return [...commitmentGates(row), ...gates.filter((g) => g !== excluded).map(gateLabel)];
		}
		return gates.map((g) => Array.isArray(g) ? g : gateLabel(g));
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
