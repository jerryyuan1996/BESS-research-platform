import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app, setLang, requestRender } from '../app/state.js';
import { navigate } from '../app/router.js';
import './researchContext.css';
import { byId } from '../markets/registry.js';
import { loadMarketResearch } from './marketResearchSource.js';
import './marketResearchDialog.css';

const TITLES = {
	grid: ['Grid & connection', '电网与并网'],
	revenue: ['Revenue & design', '收入与设计'],
};

// The overview, including its reader button, can mount after a language change.
function restoreReaderFocus(trigger, marketId, kind) {
	const findOrigin = () =>
		trigger?.isConnected ? trigger : document.querySelector(`[data-market-research="${kind}"][data-market="${marketId}"]`);
	const origin = findOrigin();
	if (origin) {
		origin.focus({ preventScroll: true });
		return;
	}
	const root = document.getElementById('app');
	if (!root) return;
	const returnUrl = window.location.href;
	const observer = new MutationObserver(() => {
		const target = findOrigin();
		if (window.location.href !== returnUrl || document.activeElement !== document.body || document.querySelector('dialog[open]')) {
			stop();
		} else if (target) {
			stop();
			target.focus({ preventScroll: true });
		}
	});
	const timeout = setTimeout(stop, 15000);
	function stop() {
		observer.disconnect();
		clearTimeout(timeout);
	}
	observer.observe(root, { childList: true, subtree: true });
}

/** Combine published network evidence with sourced connection and siting research. */
export function openMarketResearch(marketId, kind, trigger, initialSection = null) {
	if (document.querySelector('.market-research-dialog')) return;
	const market = byId(marketId);
	if (!market) return;
	const marketName = market.manifest.name;
	const basePath = '/markets/' + market.manifest.slug;
	const openingLanguage = app.lang;
	const openingPath = window.location.pathname;
	const openingSearch = window.location.search;
	const isSa = marketId === 'nem' && new URLSearchParams(openingSearch).get('play') === 'nem-sub5';
	const previousOverflow = document.body.style.overflow;
	const dialog = h('dialog', {
		class: 'ix-dialog market-research-dialog',
		'aria-labelledby': 'market-research-title',
		'data-kind': kind,
		'data-market': marketId,
	});
	let active = null,
		version = 0,
		closed = false;
	let body, nav, closeButton;

	function finish() {
		if (closed) return;
		closed = true;
		version++;
		document.body.style.overflow = previousOverflow;
		window.removeEventListener('popstate', close);
		dialog.remove();
		if (window.location.pathname !== openingPath || window.location.search !== openingSearch) return;
		if (initialSection !== null)
			window.history.replaceState(
				window.history.state,
				'',
				basePath + window.location.search + (kind === 'grid' ? '#overview' : '#revenue-drivers'),
			);
		// Keep the underlying page mounted while the reader is open.
		if (app.lang !== openingLanguage) requestRender();
		restoreReaderFocus(trigger, marketId, kind);
	}
	function close() {
		dialog.close();
	}

	function drawCard(card, open, omitMap = false) {
		const target = h('div', { class: 'ix-research-card-body' });
		const title = card.title || ['Supporting evidence', '支持证据'];
		const node = h(
			'details',
			{ class: 'ix-research-card', 'data-research-card': card.key },
			h('summary', {}, L(title)),
			target,
		);
		let drawn = false;
		const draw = () => {
			if (drawn) return;
			drawn = true;
			card.draw(target, (el) => {
				// The interactive map is already on the market page; all of its
				// accompanying analysis, congestion register and sources remain here.
				if (omitMap) {
					el.querySelector('.geo-grid-map')?.remove();
					for (const caption of el.querySelectorAll('.cap')) {
						if (!caption.children.length)
							caption.textContent = caption.textContent
								.replace('on the map above', 'on the market page’s grid map')
								.replace('在上方地图中', '在市场页面的电网地图中');
					}
				}
				const heading = el.querySelector(':scope > .card > h3');
				if (heading) {
					const badges = [...heading.children];
					heading.replaceWith(h('div', { class: 'ix-research-card-badges' }, badges));
				}
			});
		};
		node.addEventListener('toggle', () => {
			if (node.open) draw();
		});
		if (open) {
			node.open = true;
			draw();
		}
		return node;
	}

	function renderChapter(chapter) {
		active = chapter.id;
		const lead = h('div', { class: 'ix-research-lead' });
		chapter.group?.lead(lead);
		// The reader supplies the chapter heading. Retain captions and evidence.
		lead.querySelector('.sect > h2')?.remove();
		const fullUrl = basePath + window.location.search + '#sources';
		const sourceLink = h(
			'a',
			{
				href: fullUrl,
				class: 'ix-text-link',
				onclick: (event) => {
					if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
					event.preventDefault();
					close();
					navigate(fullUrl);
					document.getElementById('sources')?.scrollIntoView();
				},
			},
			L(['Sources & evidence ↗', '来源与证据 ↗']),
		);
		body.setAttribute('aria-labelledby', 'market-reader-tab-' + chapter.id);
		body.replaceChildren(
			h(
				'div',
				{ class: 'market-reader-chapter-heading' },
				h('p', { class: 'ix-eyebrow' }, L(marketName) + ' · ' + L(['RESEARCH LIBRARY', '研究资料'])),
				h('h3', {}, L(chapter.title)),
			),
			lead,
			chapter.render
				? chapter.render()
				: h(
						'div',
						{ class: 'ix-research-cards' },
						chapter.cards.map((card, i) => drawCard(card, i === 0, chapter.omitMap)),
					),
			h('div', { class: 'market-reader-source-link' }, sourceLink),
		);
		body.scrollTop = 0;
		for (const button of nav.querySelectorAll('[role="tab"]')) {
			const selected = button.dataset.chapter === active;
			button.setAttribute('aria-selected', String(selected));
			button.tabIndex = selected ? 0 : -1;
		}
	}

	async function loadChapters() {
		const current = ++version;
		body.setAttribute('aria-busy', 'true');
		body.replaceChildren(
			h('p', { class: 'ix-caption', role: 'status' }, L(['Loading the full research…', '正在载入完整研究…'])),
		);
		try {
			const [source, grid] = await Promise.all([
				kind === 'grid' && isSa ? null : loadMarketResearch(marketId),
				kind === 'grid' ? import('./gridConnectionPanel.js') : null,
			]);
			if (closed || current !== version) return;
			const groups = source
				? await source.module.researchExcerpt(
						source.route,
						source.sections(kind).map((section) => ({ section })),
						{ isCurrent: () => !closed && current === version },
					)
				: [];
			if (closed || current !== version) return;
			const chapters =
				kind === 'grid'
					? await grid.gridChapters(
							market,
							groups.find(({ section }) => section === 'grid'),
							isSa,
						)
					: groups.map((group) => ({ id: group.section, group, cards: group.cards, title: group.label }));
			if (closed || current !== version) return;
			const requested =
				kind === 'grid' && (initialSection === 'entry' || (isSa && initialSection === 'grid')) ? 'connection' : initialSection;
			if (!chapters.length) throw new Error('Research unavailable');
			nav.replaceChildren(
				...chapters.map((chapter) =>
					h(
						'button',
						{
							type: 'button',
							role: 'tab',
							id: 'market-reader-tab-' + chapter.id,
							'data-chapter': chapter.id,
							'aria-controls': 'market-reader-panel',
							'aria-selected': 'false',
							tabindex: '-1',
							onclick: () => renderChapter(chapter),
						},
						h('span', {}, L(chapter.title)),
						h('span', { class: 'market-reader-chevron', 'aria-hidden': 'true' }, '↗'),
					),
				),
			);
			renderChapter(
				chapters.find((chapter) => chapter.id === active) ||
					chapters.find((chapter) => chapter.id === requested) ||
					chapters[0],
			);
		} catch {
			if (closed || current !== version) return;
			body.replaceChildren(
				h('p', {}, L(['Research could not be loaded.', '研究内容暂未载入。'])),
				h('button', { type: 'button', class: 'ix-button ix-outline', onclick: loadChapters }, L(['Retry', '重试'])),
			);
		} finally {
			if (!closed && current === version) body.setAttribute('aria-busy', 'false');
		}
	}

	function build() {
		dialog.lang = app.lang === 'zh' ? 'zh-CN' : 'en';
		closeButton = h(
			'button',
			{ type: 'button', class: 'ix-button ix-outline', 'aria-label': L(['Close research', '关闭研究']), onclick: close },
			L(['Close', '关闭']),
			' ×',
		);
		const language = h(
			'button',
			{
				type: 'button',
				class: 'ix-button ix-outline',
				onclick: () => {
					setLang(app.lang === 'en' ? 'zh' : 'en');
					build();
					dialog.querySelector('.market-reader-language').focus();
				},
			},
			app.lang === 'en' ? '中文' : 'EN',
		);
		language.classList.add('market-reader-language');
		nav = h('nav', {
			class: 'market-reader-nav',
			role: 'tablist',
			'aria-orientation': 'vertical',
			'aria-label': L(['Research chapters', '研究章节']),
			onkeydown: (event) => {
				const buttons = [...nav.querySelectorAll('[role="tab"]')];
				const index = buttons.indexOf(document.activeElement);
				if (index < 0 || !['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
				event.preventDefault();
				const next =
					event.key === 'Home'
						? 0
						: event.key === 'End'
							? buttons.length - 1
							: (index + (['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
				buttons[next].click();
				buttons[next].focus();
			},
		});
		body = h('div', {
			id: 'market-reader-panel',
			class: 'market-reader-panel ix-research-context-body',
			role: 'tabpanel',
			tabindex: '0',
		});
		dialog.replaceChildren(
			h(
				'header',
				{ class: 'market-reader-header' },
				h(
					'div',
					{},
					h('p', { class: 'ix-eyebrow' }, L(marketName) + ' · ' + L(['FULL MARKET RESEARCH', '完整市场研究'])),
					h('h2', { id: 'market-research-title' }, L(TITLES[kind])),
					h(
						'p',
						{ class: 'market-reader-intro' },
						L(
							kind === 'grid'
								? ['Check access rights, fees and delivery dates before valuing a connection.', '估算并网权价值前，先核实接入权、费用和可用日期。']
								: ['Check which services the battery can provide and who pays for them.', '核实电站能提供哪些服务，以及谁为这些服务付费。'],
						),
					),
				),
				h('div', { class: 'market-reader-tools' }, language, closeButton),
			),
			h(
				'div',
				{ class: 'market-reader-workspace' },
				h(
					'aside',
					{ class: 'market-reader-sidebar' },
					h('p', { class: 'ix-eyebrow' }, L(['IN THIS RESEARCH', '本篇内容'])),
					nav,
					h(
						'p',
						{ class: 'market-reader-provenance' },
						L(['Complete market research, charts and sources.', '本市场的完整研究、图表与原始来源。']),
					),
				),
				body,
			),
		);
		loadChapters();
	}

	build();
	dialog.addEventListener('close', finish, { once: true });
	dialog.addEventListener('click', (event) => {
		if (event.target !== dialog) return;
		const rect = dialog.getBoundingClientRect();
		if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)
			close();
	});
	window.addEventListener('popstate', close);
	document.body.append(dialog);
	document.body.style.overflow = 'hidden';
	dialog.showModal();
	closeButton.focus();
	return dialog;
}
