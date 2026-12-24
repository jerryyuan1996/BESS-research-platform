const logicReaders = { it: () => import('./logicChapter.js') };
const loadMarketLogic = () => import('./marketLogic.js');
const loadLogicChapter = (id) => (logicReaders[id] || loadMarketLogic)();
/* Public reading shell. Reuses the native dialog, story navigation styles and
   whitelisted history-place API. Investment figures enter through page-owned
   render callbacks, keeping their selected-case and reference-case scopes. */
import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { app, setLang, requestRender } from '../../../app/state.js';
import { recordStoryPlace as recordPlace, onStoryPlace as onPlaceChange, navigate } from '../../../app/router.js';
import { loadPublicContent, publicPlace, readPublicPlace } from './content.js';
import { PUBLIC_VERSION } from './catalog.js';
import { PUBLIC_READING_CATALOG } from './historyCatalog.js';
import './public.css';
import { publicChapters, resolvePublicChapter } from './chapters.js';
import { compactSourceDrawers } from '../../../components/sourcePopup.js';

// A saved guide can open and close while the map, outlook or local context
// above its entrance is still loading. Recheck the entrance once they settle,
// unless the reader has already moved on.
function restoreEntrance(trigger) {
	if (!trigger) return;
	trigger.focus({ preventScroll: true });
	const keepVisible = () => {
		const bounds = trigger.getBoundingClientRect();
		if (bounds.top < 88 || bounds.bottom > window.innerHeight)
			trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
	};
	keepVisible();
	const overview = trigger.closest('#overview');
	const pending = () => overview?.querySelector(
		':is(.public-core-storyline, .market-overview-map, .market-overview-context)[aria-busy="true"]',
	);
	if (!pending()) return;
	const events = new AbortController();
	const observer = new MutationObserver(() => {
		if (pending()) return;
		stop();
		if (document.activeElement === trigger) keepVisible();
	});
	function stop() {
		observer.disconnect();
		events.abort();
	}
	observer.observe(overview, { attributes: true, subtree: true, attributeFilter: ['aria-busy'] });
	trigger.addEventListener('blur', stop, { signal: events.signal });
	for (const type of ['keydown', 'wheel', 'pointerdown', 'touchstart'])
		window.addEventListener(type, stop, { capture: true, passive: true, signal: events.signal });
}

export function open(ctx) {
	const summary = PUBLIC_READING_CATALOG[ctx.id];
	if (!summary) return null;
	const chapters = publicChapters(ctx.id, summary.historyOnly);
	const initial = readPublicPlace(ctx.place);
	// Old public Decision bookmarks now point to the selected case on the market page.
	if (initial.chapter === 'investment') {
		recordPlace(null, 'replace');
		window.history.replaceState(history.state, '', '#investment-options');
		document.getElementById('investment-options')?.scrollIntoView({ block: 'start' });
		return;
	}
	initial.chapter = resolvePublicChapter(ctx.id, initial.chapter);
	let chapter = chapters.some(([id]) => id === initial.chapter) ? initial.chapter : 'history',
		data = null,
		closed = false,
		stop = null,
		version = 0;
	let locale = initial.locale || app.lang;
	const origin = window.history.state?.publicReadingOrigin;
	const savedOrigin =
		ctx.place &&
		origin?.market === ctx.id &&
		origin?.path === window.location.pathname &&
		Array.isArray(origin.scroll) &&
		origin.scroll.length === 2 &&
		origin.scroll.every((n) => Number.isFinite(n) && n >= 0);
	const previousOverflow = document.body.style.overflow,
		previousScroll = savedOrigin ? origin.scroll : [window.scrollX, window.scrollY];
	const dialog = h('dialog', {
		class: 'ix-dialog ix-story-dialog public-story-dialog',
		'aria-labelledby': 'public-story-title',
		'data-market': ctx.id,
		'data-version': PUBLIC_VERSION,
	});
	// Keep each chapter's selections local to this market and this open dialog.
	// Redrawing in a new language must not silently switch the revenue route.
	const selections = new Map();
	let body, nav, closeBtn, langBtn, chapterEvents;
	const alive = () => !closed;
	const remember = (how = 'push') => {
		recordPlace(publicPlace(chapter, locale), how);
		// Keep the originating page position across chapter changes and a reload.
		// A different market/path cannot inherit another reading's return position.
		window.history.replaceState(
			{
				...window.history.state,
				publicReadingOrigin: {
					market: ctx.id,
					path: window.location.pathname,
					scroll: previousScroll,
				},
			},
			'',
			window.location.href,
		);
	};
	function close({ fromHistory = false, restore = true } = {}) {
		if (closed) return;
		closed = true;
		chapterEvents?.abort();
		version++;
		stop?.();
		if (!fromHistory) recordPlace(null, 'push');
		if (dialog.open) dialog.close();
		dialog.remove();
		document.body.style.overflow = previousOverflow;
		if (restore) {
			// Finish restoring before measuring the translated entrance; a smooth
			// root scroll can otherwise move it away after the visibility correction.
			window.scrollTo({ left: previousScroll[0], top: previousScroll[1], behavior: 'instant' });
			restoreEntrance(ctx.trigger?.isConnected ? ctx.trigger : document.querySelector('.public-story-trigger'));
		}
	}
	const research = () => show('research');
	function readingPlace() {
		const viewport = body.getBoundingClientRect(),
			top = viewport.top;
		// Save a readable field, not event padding. A translated paragraph can be
		// shorter: preserve progress within that field when its top is off screen.
		const field = [...body.querySelectorAll('.tl-body [data-history-field]')].find((el) => {
			const bounds = el.getBoundingClientRect();
			return Math.min(bounds.bottom, viewport.bottom) - Math.max(bounds.top, top) >= Math.min(24, bounds.height) - 0.5;
		});
		const bounds = field?.getBoundingClientRect(),
			offset = bounds?.top - top;
		return {
			node: field?.closest('[data-history-node]').dataset.historyNode,
			field: field?.dataset.historyField,
			offset,
			progress: offset < 0 ? Math.min(1, -offset / bounds.height) : 0,
			scroll: body.scrollTop,
			materialOpen: body.querySelector('.unified-material')?.open,
			details: [...body.querySelectorAll('details')].flatMap((el, i) => (el.open ? [i] : [])),
		};
	}
	function build() {
		dialog.lang = locale;
		dialog.dataset.locale = locale;
		closeBtn = h(
			'button',
			{
				type: 'button',
				class: 'ix-button ix-outline',
				'aria-label': L(['Close market background', '关闭市场背景']),
				onclick: () => close(),
			},
			L(['Close ×', '关闭 ×']),
		);
		langBtn = h(
			'button',
			{
				type: 'button',
				class: 'ix-button ix-outline',
				'aria-label': L(['Switch to Chinese', '切换到英文']),
				onclick: () => {
					const reading = readingPlace();
					locale = locale === 'en' ? 'zh' : 'en';
					setLang(locale);
					requestRender();
					build();
					remember('replace');
					show(chapter, { history: false, focus: false, reading });
					langBtn.focus();
				},
			},
			locale === 'en' ? '中文' : 'EN',
		);
		const regions = {
			jp_tokyo: ['Tokyo / Kanto', '东京／关东'],
			jp_kyushu: ['Kyushu', '九州'],
			jp_hokkaido: ['Hokkaido', '北海道'],
		};
		const regionSelect = ctx.id.startsWith('jp_')
			? h(
					'select',
					{
						'aria-label': L(['Japan region', '日本地区']),
						onchange: (e) => {
							const slug = { jp_tokyo: 'japan-tokyo', jp_kyushu: 'japan-kyushu', jp_hokkaido: 'japan-hokkaido' }[
								e.target.value
							];
							const params = new URLSearchParams(location.search);
							const p = publicPlace(chapter, locale);
							params.set('view', 'story');
							params.set('chapter', p.chapter);
							params.set('shot', p.shot);
							navigate('/markets/' + slug + '?' + params);
						},
					},
					Object.entries(regions).map(([id, label]) =>
						h('option', { value: id, ...(id === ctx.id ? { selected: '' } : {}) }, L(label)),
					),
				)
			: null;
		const head = h(
			'header',
			{ class: 'public-story-head' },
			h(
				'div',
				{},
				h('h2', { id: 'public-story-title' }, L(ctx.name)),
				h(
					'p',
					{ class: 'public-story-meta' },
					L(['Infrastructure fund · Market guide', '基础设施基金 · 市场导读']),
					' · ',
					PUBLIC_VERSION,
				),
			),
			h(
				'div',
				{ class: 'public-story-tools' },
				...(regionSelect ? [regionSelect] : []),
				langBtn,
				h(
					'button',
					{ type: 'button', class: 'ix-button ix-outline public-research-button', onclick: research },
					L(['Sources ↗', '查看资料来源 ↗']),
				),
				closeBtn,
			),
		);
		const shortcuts = {
			history: ['History', '市场沿革'],
			overview: ['Power mix', '电力结构'],
			system: ['Grid needs', '电网需求'],
			mechanism: ['Payments', '收入机制'],
			research: ['Research', '研究来源'],
		};
		nav = h(
			'nav',
			{ class: 'public-story-nav', 'aria-label': L(['Market guide chapters', '市场导读章节']) },
			chapters.map(([id, title], i) =>
				h(
					'button',
					{ type: 'button', 'data-chapter': id, title: L(title), onclick: () => show(id) },
					h('span', { 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
					L(shortcuts[id]),
				),
			),
		);
		body = h('div', { class: 'public-story-body', tabindex: '-1', 'aria-live': 'polite' });
		dialog.replaceChildren(head, nav, body);
	}
	async function show(id, { history = true, focus = true, reading = null } = {}) {
		id = resolvePublicChapter(ctx.id, id);
		chapter = chapters.some((c) => c[0] === id) ? id : 'history';
		chapterEvents?.abort();
		chapterEvents = new AbortController();
		if (!selections.has(chapter)) selections.set(chapter, {});
		const run = ++version;
		nav.querySelectorAll('button').forEach((b) => {
			if (b.dataset.chapter === chapter) b.setAttribute('aria-current', 'step');
			else b.removeAttribute('aria-current');
		});
		if (history) remember();
		body.replaceChildren(h('p', { class: 'public-loading' }, L(['Loading this chapter…', '正在加载本章…'])));
		body.setAttribute('aria-busy', 'true');
		try {
			const [content, renderer, researchHistory, logicSources, integration] = await Promise.all([
				data || loadPublicContent(ctx.id),
				chapter === 'overview'
					? import('./marketOverview.js')
						: ['system', 'mechanism'].includes(chapter)
							? loadLogicChapter(ctx.id)
							: import('./chapter.js'),
				chapter === 'history' || (summary.historyOnly && chapter === 'research')
					? import('./history.js').then((module) => module.loadResearchHistory(ctx.id))
					: null,
				chapter === 'research' ? import('./logicSources.js').then((m) => m.LOGIC_SOURCES[ctx.id]) : null,
				import('./integration.js'),
			]);
			if (closed || run !== version) return;
			data = content;
			const invest = (anchor = 'investment-options') => {
				close({ restore: false });
				const target = document.getElementById(anchor);
				target?.scrollIntoView({ block: 'start', behavior: 'instant' });
				target?.querySelector('h2')?.focus({ preventScroll: true });
			};
			const node = renderer.renderChapter(
				{ ...data, marketName: ctx.name, historyResearch: researchHistory, logicSources },
				chapter,
				{
					alive: () => alive() && run === version,
					signal: chapterEvents.signal,
					selection: selections.get(chapter),
					research: () => navigate(ctx.researchUrl),
					researchUrl: ctx.researchUrl,
					investment: () => invest(),
				},
			);
			renderer.bindChapterControls?.(node, chapter);

			const restoreMaterial = integration.integrateChapter(node, chapter, {
				alive: () => alive() && run === version,
				hasMaterials: ctx.hasMaterials,
				researchSummary: ctx.researchSummary,
				researchUrl: ctx.researchUrl,
				materials: () => ctx.loadMaterials({ onInvest: invest, onChapter: show }),
			});
			compactSourceDrawers(node);
			const versionNote =
				initial.version && initial.version !== PUBLIC_VERSION
					? h(
							'p',
							{ role: 'status', class: 'public-version-note' },
							L(['This link names an older edition. Showing the current edition: ', '链接指向其他版本。当前显示最新版本：']),
							PUBLIC_VERSION,
						)
					: null;
			const current = chapters.findIndex(([key]) => key === chapter);
			const next = chapters[current + 1];
			body.replaceChildren(
				...(versionNote ? [versionNote] : []),
				node,
				h(
					'footer',
					{ class: 'public-chapter-footer' },
					h(
						'span',
						{},
						L(
							chapter === 'overview'
								? ['Official electricity statistics', '官方电力统计']
								: summary.historyOnly
									? ['Existing research history', '既有研究历程']
									: ['Market background & investment logic', '市场背景与投资逻辑'],
						),
					),
					next
						? h(
								'button',
								{
									type: 'button',
									class: 'ix-button ix-outline',
									onclick: () => show(next[0]),
								},
								L(next[1]),
								' →',
							)
						: h(
								'button',
								{ type: 'button', class: 'ix-button ix-outline', onclick: () => close() },
								L(['Return to overview', '返回市场概况']),
							),
				),
			);
			body.scrollTop = 0;
			if (reading) {
				if (reading.materialOpen) await restoreMaterial?.();
				if (closed || run !== version) return;
				const details = body.querySelectorAll('details');
				reading.details.forEach((i) => {
					if (details[i]) details[i].open = true;
				});
				const anchor = [...body.querySelectorAll('[data-history-node]')].find((el) => el.dataset.historyNode === reading.node);
				const field = anchor?.querySelector(`[data-history-field="${reading.field}"]`),
					bounds = field?.getBoundingClientRect();
				const offset =
					reading.offset < 0 && bounds
						? -Math.min(reading.progress * bounds.height, Math.max(0, bounds.height - Math.min(24, bounds.height)))
						: reading.offset;
				body.scrollTop = field ? bounds.top - body.getBoundingClientRect().top - offset : reading.scroll;
			}
			if (focus) node.querySelector('h3')?.focus({ preventScroll: true });
		} catch {
			if (closed || run !== version) return;
			body.replaceChildren(
				h('h3', {}, L(['Chapter could not load', '本章未能加载'])),
				h('p', {}, L(summary.history)),
				summary.logic ? h('p', {}, L(summary.logic)) : null,
				h(
					'button',
					{ type: 'button', class: 'ix-button', onclick: () => window.location.reload() },
					L(['Retry chapter', '重试本章']),
				),
				h('a', { class: 'ix-text-link', href: ctx.researchUrl }, L(['Market sources ↗', '市场资料来源 ↗'])),
			);
		} finally {
			if (!closed && run === version) body.setAttribute('aria-busy', 'false');
		}
	}
	if (locale !== app.lang) {
		setLang(locale);
		requestRender();
	}
	build();
	document.body.append(dialog);
	document.body.style.overflow = 'hidden';
	dialog.showModal();
	closeBtn.focus();
	remember(ctx.place ? 'replace' : 'push');
	show(chapter, { history: false, focus: false });
	dialog.addEventListener('cancel', (e) => {
		e.preventDefault();
		close();
	});
	dialog.addEventListener('close', () => close());
	dialog.addEventListener('click', (e) => {
		if (e.target !== dialog) return;
		const r = dialog.getBoundingClientRect();
		if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
	});
	stop = onPlaceChange((route, { samePage }) => {
		if (!samePage || !route.story?.shot?.startsWith('public-')) return close({ fromHistory: true, restore: samePage });
		const place = readPublicPlace(route.story);
		if (place.locale && place.locale !== locale) {
			locale = place.locale;
			setLang(locale);
			requestRender();
			build();
		}
		if (place.chapter === 'investment') {
			close({ fromHistory: true, restore: false });
			recordPlace(null, 'replace');
			window.history.replaceState(history.state, '', '#investment-options');
			document.getElementById('investment-options')?.scrollIntoView({ block: 'start' });
			return;
		}
		show(place.chapter, { history: false });
	});
	return dialog;
}
