import { fundAction } from './fundReading.js';
import { loadInvestmentSummary } from '../opportunities/summaryData.js';
import { basisNote, marginText } from './decision.js';
import { h } from '../utils/dom.js';
import { researchMarkets } from '../markets/research.js';
import { L } from '../app/i18n.js';
import {
	opportunities,
	marketName,
	caseUrl,
	returnPct,
	share,
	money,
	finite,
	snapshotDate,
	featuredOpportunity,
} from './model.js';
import { siteHeader, siteFooter, link, eyebrow, sectionTitle, metric } from './chrome.js';
import { hurdleChart } from './charts.js';
import { specialRecommendations } from '../opportunities/home.js';
import { countryAttrs, projectFacts } from './projectFacts.js';
import { playTitle } from '../governance/playTitle.js';
import { labField } from '../comparison/ranges.js';
import { homeState } from '../home/state.js';
import { navigate } from '../app/router.js';
import { decisionStrip, callTag } from './decisionStrip.js';
import { canPromote } from './traceability.js';
import { positions } from './orbitPositions.js';
import './fundBrief.css';

const lens = () => 'infraFund';
const button = (label, onclick, cls = '') => h('button', { type: 'button', class: `ix-button ${cls}`, onclick }, L(label));
const name = (row) => L(marketName(row));
const tag = callTag;
/* Returns, 29 Oct 2026: the all-equity hold is the headline. The levered equity
   return, the debt ratio and the 5-year-sale test sit beside it, and the target
   test is two-layered: all-equity against the target, levered against target + 2. */
const HOLD_LABEL = ['All-equity IRR (hold)', '全股权持有 IRR'];
const LEVERED_LABEL = ['Levered equity IRR', '杠杆后股权 IRR'];
const testText = (t) =>
	!t
		? ['—', '—']
		: t.basis === 'all-equity'
			? ['Meets target all-equity', '全股权即达标']
			: t.basis === 'levered'
				? ['Meets target with debt', '加杠杆后达标']
				: ['Below target both ways', '两种口径均未达标'];
// Both views use the loan model's coverage assumptions, including cases with no contracted revenue.
const coverage = (l, compact) => {
	const parts = [
		[l.contractedDSCR, ['contracted', '合同收入']],
		[l.merchantDSCR, ['merchant', '市场交易收入']],
	].filter(([value]) => Number.isFinite(value));
	if (!parts.length) return ['', ''];
	const ratios = parts.map(([v]) => v.toFixed(2)).join('/');
	return compact
		? [' · DSCR ' + ratios + '×', ' · 偿债覆盖倍数 ' + ratios + ' 倍']
		: [' · DSCR ' + parts.map(([v,label]) => label[0] + ' ' + v.toFixed(2) + '×').join(', '),
		   ' · 偿债覆盖倍数要求（' + parts.map(([v,label]) => label[1] + ' ' + v.toFixed(2) + ' 倍').join('，') + '）'];
};
const debtText = (inv) =>
	inv?.leverage
		? [
				`Debt covers ${share(inv.leverage.gearing)} of capital costs${coverage(inv.leverage,false)[0]}`,
				`贷款占建设投资的 ${share(inv.leverage.gearing)}${coverage(inv.leverage,false)[1]}`,
			]
		: ['No debt sized', '未测算债务'];
const usText = (inv) =>
	inv?.usAlternative
		? [
				`Chinese DC block, no credit: ${returnPct(inv.usAlternative.holdIRR)} all-equity, ${returnPct(inv.usAlternative.leveredIRR)} levered`,
				`中国电池舱、无抵免：全股权${returnPct(inv.usAlternative.holdIRR)}，杠杆后${returnPct(inv.usAlternative.leveredIRR)}`,
			]
		: null;
/* Short forms for the opportunity-set table, so each row stays two lines. */
const debtShort = (inv) =>
	inv?.leverage
		? [
				`Debt ${share(inv.leverage.gearing)}${coverage(inv.leverage,true)[0]}`,
				`贷款占比 ${share(inv.leverage.gearing)}${coverage(inv.leverage,true)[1]}`,
			]
		: ['No debt sized', '未测算债务'];
const saleText = (row) => [
	`With 5-yr sale test: ${returnPct(row.econ.lowerOf)}`,
	`含5年出售检验：${returnPct(row.econ.lowerOf)}`,
];
/* The design, at the stage this investor's call enters it. */
const routeName = (row) => (row.play ? playTitle(row.play, row.stage) : row.market.comparison.narrative.archetype);
const card = (...children) => h('div', { class: 'ix-panel' }, ...children);
const main = () => h('main', { id: 'ix-main', class: 'ix-container', tabindex: -1 });
const chartFrame = (chart) =>
	h(
		'div',
		{ class: 'ix-chart-frame' },
		h(
			'div',
			{
				class: 'ix-chart-scroll',
				tabindex: 0,
				role: 'group',
				'aria-label': L([
					'Chart. Scroll horizontally to view all years or categories.',
					'图表。可左右滚动查看全部年度或分类。',
				]),
			},
			chart,
		),
		h('p', { class: 'ix-chart-hint' }, L(['Swipe to explore the full chart →', '左右滑动，查看完整图表 →'])),
	);
function inputLabel(key, value, currency) {
	const field = labField(key);
	const extra = {
		taxTariffPct: ['Tax and tariff rate', '税费率'],
		gridContributionPerMW: ['Grid contribution / MW', '并网支出 / MW'],
	};
	const unit = field?.unit;
	const formatted =
		unit === 'cur'
			? money(value, currency)
			: unit === 'pct'
				? value.toFixed(2) + '%'
				: unit === 'frac'
					? share(value)
					: Number(value.toFixed(2)).toLocaleString();
	return h('div', {}, h('span', {}, L(field?.label || extra[key] || key)), h('strong', {}, formatted));
}
function metaBar(number, title) {
	return h(
		'div',
		{ class: 'ix-meta-bar' },
		h('span', { class: 'ix-mono' }, `${number} / ${L(title)} · ${snapshotDate}`),
	);
}
// Use the globe's geographic focus for the night scene in each investment view.
// On the equirectangular image, (0°, 0°) is at its midpoint.
function gridScene(row, label) {
	const center = positions[row.id];
	if (!center) return label || null;
	const x = (180 + center.lon) / 3.6;
	const y = (90 - center.lat) / 1.8;
	const scene = link('/?orbit=' + row.id, '', 'fund-grid-scene', {
		style: '--x:' + x + '%;--y:' + y + '%',
		'aria-label': L(['View regional grid · ', '查看区域电网 · ']) + name(row),
	});
	scene.append(label || h('span', { class: 'fund-grid-label' }, name(row)),
		h('span', { class: 'fund-grid-link' }, L(['View regional grid ↗', '查看区域电网 ↗'])));
	return scene;
}
function nextSection(title, text, href, label) {
	return h(
		'section',
		{ class: 'ix-next' },
		h('div', {}, eyebrow(['YOUR NEXT MOVE', '下一步']), h('h2', {}, L(title)), h('p', {}, L(text))),
		link(href, label, 'ix-button ix-light'),
	);
}
function openUnderwriting(row) {
	homeState.labMarket = row.id;
	homeState.labStrategy = row.play?.route || null;
	homeState.acquisitionSelection = null;
	if (row.play) {
		const stage = row.stage === 'co-invest' ? 'ready-to-build' : row.stage;
		const play = {
			id: row.play.id,
			route: row.play.route,
			hours: row.play.hours,
			...(finite(row.play.grantPct) ? { grantPct: row.play.grantPct } : {}),
		};
		homeState.acquisitionStage = stage;
		homeState.acquisitionSelection = {
			key: [lens(), row.id, play.id, stage].join('/'),
			market: row.id,
			stage,
			play,
			runOptions: row.econ.runOptions || {},
		};
	}
	navigate('/investment-lab');
	window.scrollTo({ top: 0, behavior: 'instant' });
}

const pageLoaders = {
	market: () => import('./marketPage.js'),
	returns: () => import('./comparisonPage.js'),
};

let renderVersion = 0,
	marketRenderer = null,
	comparisonRenderer = null;
export async function renderExperience(container, route, market) {
	const version = ++renderVersion,
		investor = lens(),
		pathname = window.location.pathname;
	const pending = h('p', { class: 'ix-container', role: 'status' }, L(['Preparing the investor case…', '正在准备投资方案…']));
	container.append(pending);
	// Load the requested view alongside its data. An abandoned render may
	// never await this promise. Active renders still handle its rejection below.
	const pageModule = pageLoaders[route.name]?.();
	pageModule?.catch(() => {});
	try {
		await loadInvestmentSummary(investor);
	} catch {
		if (pending.isConnected) {
			pending.replaceChildren(
				button(['Retry', '重试'], () => {
					pending.remove();
					return renderExperience(container, route, market);
				}),
			);
		}
		return;
	}
	if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
	container.replaceChildren();
	container.classList.add('ix-app');
	const rows = opportunities(lens());
	container.append(siteHeader(route.name));
	if (route.name === 'briefing') renderHome(container, rows);
	else if (route.name === 'returns') {
		try {
			const module = await pageModule;
			if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
			comparisonRenderer ??= module.createComparisonRenderer({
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
			});
			comparisonRenderer(container, rows);
		} catch {
			if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
			container.append(button(['Reload global markets', '重新载入全球市场'], () => window.location.reload()));
		}
	} else {
		try {
			const module = await pageModule;
			if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
			marketRenderer ??= module.createMarketRenderer({
				lens,
				button,
				name,
				tag,
				HOLD_LABEL,
				LEVERED_LABEL,
				testText,
				debtText,
				usText,
				saleText,
				routeName,
				card,
				main,
				chartFrame,
				inputLabel,
				metaBar,
				nextSection,
				openUnderwriting,
			});
			let row = rows.find((r) => r.id === market.manifest.id);
			if (row) {
				const { selectedInvestmentCase } = await import('./selectedInvestmentCase.js');
				if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
				const params = new URLSearchParams(window.location.search);
				row = selectedInvestmentCase(row, investor, params.get('play'), params.get('supply'));
			}
			marketRenderer(container, row, route);
		} catch {
			if (version !== renderVersion || window.location.pathname !== pathname || lens() !== investor) return;
			container.append(button(['Reload market case', '重新载入市场方案'], () => window.location.reload()));
		}
	}
	container.append(siteFooter(market?.manifest.id));
	// Policy sidecars belong to the requested market page, not the eager shell.
	// Recheck this render after the lazy module arrives, just as above.
	if (market)
		import('../policy/notice.js')
			.then((module) => {
				if (version === renderVersion && window.location.pathname === pathname && lens() === investor)
					module.attachReviewNotice(container, market);
			})
			.catch(() => {});
}

/** The headline already gives the call and action. Keep the same trace for the rest. */
function briefTrace(row, featured = false) {
	const trace = decisionStrip(row);
	trace.querySelector('[data-strip-element=call]').remove();
	const extra = h('dl', { class: 'ix-decision-strip' });
	if (featured) {
		for (const item of [...trace.children]) {
			if (!['target', 'evidence'].includes(item.dataset.stripElement)) extra.append(item);
		}
	}
	return [
		featured ? trace : null,
		h('details', { class: 'brief-more' },
			h('summary', {}, L(['Financing, evidence and project costs', '融资、判断依据与项目成本'])),
			featured ? extra : trace, basisNote(row), projectFacts(row.investment)),
	];
}

function renderHome(container, rows) {
	const investor = lens();
	const lead = featuredOpportunity(rows, investor);
	const content = main();
	content.classList.add('fund-brief');
	const mast = h('div', { class: 'fund-mast' }, metaBar('01', ['INFRA FUND BRIEF', '基础设施基金 · 投资简报']));
	content.append(mast);
	if (!lead) {
		content.append(h('h1', {}, L(['No qualifying projects', '暂无符合条件的项目'])),
			link('/returns', ['Compare all markets →', '比较全球市场 →'], 'ix-text-link'));
		container.append(content);
		return;
	}
	const priced = rows.filter((r) => finite(r.econ.hold)).length;
	const hero = h(
		'section',
		{ class: 'ix-home-hero' },
		h(
			'div',
			{ class: 'ix-hero-copy' },
			tag(lead),
			h('h1', {}, name(lead)),
			h('p', { class: 'ix-lead' }, L(routeName(lead))),
			lead.decision?.reason ? h('p', { class: 'brief-reason' }, L(lead.decision.reason)) : null,
			hurdleChart(lead),
			h('p', { class: 'ix-fund-next' }, L(fundAction(lead))),
			h(
				'div',
				{ class: 'ix-actions' },
				link(caseUrl(lead), ['Explore the investment case ↗', '查看投资方案 ↗'], 'ix-button'),
				link('/returns', ['Compare all markets →', '比较全球市场 →'], 'ix-text-link'),
			),
			h(
				'div',
				{ class: 'ix-home-scope' },
				h('span', { class: 'ix-status-dot' }),
				L([
					`${rows.length + researchMarkets.length} markets covered · ${rows.length} fund cases (${priced} priced, ${rows.length - priced} pending) · ${researchMarkets.length} draft screens`,
					`研究覆盖 ${rows.length + researchMarkets.length} 个市场。基金跟踪 ${rows.length} 个，其中 ${priced} 个已测算、${rows.length - priced} 个待定价。另有 ${researchMarkets.length} 个初筛草案。`,
				]),
			),
		),
		h(
			'article',
			{ class: 'ix-featured', ...countryAttrs(lead.id) },
			gridScene(lead, h('div', { class: 'ix-feature-market' },
				eyebrow(['REFERENCE PROJECT', '参考项目测算']),
				h('h2', {}, name(lead)),
				h('span', { class: 'ix-mono' },
					lead.investment?.currency || lead.market.manifest.currency,
					' / ', lead.investment?.hours ?? lead.play?.hours ?? lead.market.comparison.archetype.durationHours,
					L([' h', ' 小时'])))),
			h(
				'div',
				{ class: 'ix-feature-metrics' },
				metric(HOLD_LABEL, returnPct(lead.econ.hold)),
				metric(LEVERED_LABEL, returnPct(lead.econ.levered)),
				metric(['Modelled fixed share · Y1', '模型首年固定收入占比'], share(lead.econ.secured)),
			),
			...briefTrace(lead, true),
			h(
				'div',
				{ class: 'ix-feature-foot' },
				h('span', {}, L(['Nominal after project tax · gaps use unrounded rates', '项目税后名义回报 · 差额按未取整数据计算'])),
				link(caseUrl(lead), ['Open case ↗', '打开方案 ↗']),
			),
		),
	);
	mast.append(hero);
	if (lead) {
		const context = h('div', { class: 'briefing-outlook-loading', 'aria-busy': 'true' });
		content.append(context);
		const loadContext = async () => {
			context.setAttribute('aria-busy', 'true');
			try {
				const [{ loadMarketOutlook }, { renderBriefingOutlook }] = await Promise.all([
					import('../marketOutlook/load.js'), import('../marketOutlook/render.js'),
				]);
				const outlook = await loadMarketOutlook(lead.id);
				if (context.isConnected) context.replaceChildren(renderBriefingOutlook(outlook, caseUrl(lead)));
			} catch {
				if (context.isConnected) context.replaceChildren(button(['Retry market context', '重试市场背景'], loadContext, 'ix-outline'));
			} finally { context.setAttribute('aria-busy', 'false'); }
		};
		loadContext();
	}

	const picks = rows.filter((r) => r.id !== lead.id && r.play && canPromote(r)).slice(0, 3);
	content.append(
		h(
			'section',
			{ class: 'ix-section' },
			h(
				'div',
				{ class: 'ix-heading-row' },
				sectionTitle(['WATCHLIST', '同时关注'], ['What to verify before bidding', '报价前还要核实什么']),
				link('/returns', ['View the full opportunity set ↗', '查看全部机会 ↗'], 'ix-text-link'),
			),
			h(
				'div',
				{ class: 'ix-picks' },
				picks.map((row, i) =>
					h(
						'article',
						{ class: 'ix-pick', ...countryAttrs(row.id) },
						h('div', { class: 'ix-pick-top' }, h('span', { class: 'ix-number' }, `0${i + 1}`), tag(row)),
						h('h3', {}, name(row)),
						h('p', {}, L(routeName(row))),
						h(
							'div',
							{ class: 'ix-pick-value' },
							returnPct(row.econ.hold),
							h('span', {}, L(HOLD_LABEL), ' · ', L(LEVERED_LABEL), ' ', returnPct(row.econ.levered)),
						),
						h('p', { class: 'ix-margin' }, L(marginText(row))),
						h('p', { class: 'brief-check' }, L(fundAction(row))),
						...briefTrace(row),
						h('div', { class: 'brief-pick-links' },
							link(caseUrl(row), ['Read the market case ↗', '进入市场详情 ↗'], 'ix-text-link'),
							link('/?orbit=' + row.id, ['Grid map ↗', '区域电网 ↗'], 'ix-text-link')),
					),
				),
			),
		),
	);

	content.append(specialRecommendations(rows, lens()));
	content.append(
		nextSection(
			['Compare market returns', '比较各市场回报'],
			['Check each project against its own hurdle.', '查看每个方案与基金目标相差多少。'],
			'/returns',
			['Open global markets ↗', '打开全球市场 ↗'],
		),
	);
	container.append(content);
}
