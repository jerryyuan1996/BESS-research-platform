import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { sectionTitle, link } from './chrome.js';
import { tradingExercise } from './marketStrategy.js';
import { loadMarketResearch } from './marketResearchSource.js';
import { networkServiceNote } from './networkServiceNote.js';
import { REVENUE_SUMMARIES } from './revenueSummaries.js';
import { revenueRoute } from './investmentCase.js';
import { offtakePanel } from './offtake/panel.js';
import './researchContext.css';
import './marketRevenueResearch.css';

// Read each market's concise research and promote its own
// decision blocks. No second copy of the research or its model figures.
const ROMANIA_DECISION = {
	capacity: 'Grant mechanics — budget, minimum and award',
	energy: 'Captured spread by COD year — the competition discount',
	services: 'Evidence ladder — underwrite only to the tier the project has reached',
	duration: 'Duration answers three different questions',
};
const CHAPTERS = [
	['capacity', ['Support & adequacy', '支持机制与充裕度']],
	['energy', ['Wholesale & intraday markets', '批发与日内市场']],
	['services', ['Balancing & reserves', '平衡与备用']],
	['duration', ['Storage duration', '储能时长']],
];
const PREFERRED_DECISIONS = {
	jp: {
		capacity: 'Revenue classification',
		energy: 'Area price shape',
		services: 'Product matrix',
		duration: 'Reference duration path',
	},
	ca_on: { capacity: 'The terms that decide the case' },
	ercot: { energy: 'The disagreement, stated as a band' },
};

function promoteDecision(why) {
	why.querySelector(':scope > b')?.remove();
	const signal = why.querySelector(':scope > .sig');
	if (signal) why.prepend(signal);
	why.prepend(h('p', { class: 'ix-eyebrow' }, L(['INVESTMENT DECISION', '投资决策'])));
}

async function mountChapter(body, row, section) {
	const source = await loadMarketResearch(row.id);
	if (!body.isConnected) return;
	const groups = await source.module.researchExcerpt(source.route, [{ section }], { isCurrent: () => body.isConnected });
	if (!body.isConnected) return;
	const group = groups[0];
	if (!group?.cards.length) throw new Error('Research unavailable');
	const owner = row.market.manifest.dashboardId || row.id;
	const preferred = owner === 'ro' ? ROMANIA_DECISION[section] : PREFERRED_DECISIONS[owner]?.[section];
	const decisionCard = preferred ? group.cards.find((card) => card.key.includes(preferred)) : null;
	const decision = h('div', { class: 'market-revenue-decision' });
	const lead = h('div', { class: 'ix-research-lead' });
	group.lead(lead);
	lead.querySelector('.sect > h2')?.remove();
	if (section === 'services' || section === 'fcess') lead.append(networkServiceNote(row.id, true));
	const cards = h('div', { class: 'market-revenue-cards' });
	body.replaceChildren(
		h('button', {type:'button',class:'ix-button ix-outline revenue-return',onclick:()=>{
			const chapter = body.closest('details');
			chapter.open=false;
			history.pushState(history.state,'','#revenue-drivers');
			const control=chapter.querySelector('summary');
			control.focus({preventScroll:true});
			control.scrollIntoView({block:'center'});
		}},L(['↑ Back to summaries','↑ 返回四项概览'])),decision,
		lead,
		cards,
		link('#sources', ['Sources & evidence ↗', '来源与证据 ↗'], 'ix-text-link'),
	);
	for (const card of group.cards) {
		const host = h('article', { class: 'market-revenue-card ix-research-card-body', 'data-research-card': card.key });
		cards.append(host);
		card.draw(host, (el) => {
			let placed = false;
			for (const content of el.querySelectorAll('.card')) {
				const why = content.querySelector(':scope > .why');
				if (!why) continue;
				promoteDecision(why);
				if (
					(!decisionCard || card === decisionCard) &&
					!placed &&
					(!decision.children.length || decision.dataset.decisionCard === card.key)
				) {
					decision.setAttribute('data-decision-card', card.key);
					decision.replaceChildren(why);
					placed = true;
				} else content.querySelector(':scope > h3')?.after(why);
			}
			// WA also has section-level decisions above its hand-written cards.
			for (const why of el.querySelectorAll(':scope > .why')) {
				promoteDecision(why);
				if (!decision.children.length) {
					decision.setAttribute('data-decision-card', card.key);
					decision.replaceChildren(why);
				}
			}
		});
	}
	if (!decision.children.length) {
		// Markets without a separate reserve product state their zero revenue
		// decision in the existing paragraph rather than a "why" block.
		const paragraph = cards.querySelector('.card > .research-paragraph');
		if (!paragraph) throw new Error('Decision unavailable');
		const sourceCard = paragraph.parentElement,
			origin = sourceCard.closest('[data-research-card]');
		paragraph.removeAttribute('style');
		const why = h('div', { class: 'why' }, group.head ? h('span', { class: 'sig' }, L(group.head)) : null, paragraph);
		promoteDecision(why);
		decision.setAttribute('data-decision-card', origin.dataset.researchCard);
		decision.append(why);
		// A paragraph-only card has become the decision; leave no empty card below.
		if ([...sourceCard.children].every((child) => child.tagName === 'H3')) origin.hidden = true;
	}
}

export function revenueResearchSection(row, initialSection = null) {
	const chapters = CHAPTERS.map(([key, title]) => [
		row.market.tabs.find(
			([id]) => id === key || (key === 'capacity' && id === 'rcm') || (key === 'services' && id === 'fcess'),
		)?.[0],
		title, key,
	]).filter(([id]) => id);
	const section = h(
		'section',
		{ class: 'ix-section market-revenue-research', id: 'revenue-drivers' },
		sectionTitle(
			['WHY THE REVENUE EXISTS', '收入背后的经济动因'],
			['Who pays, and why?', '谁在付钱，为什么付钱？'],
			[
				'Check delivery hours and which services can share the same capacity. Then follow the offtake terms to see how much the owner keeps.',
				'先查每项服务要持续多久，哪些能同时收费，避免重复出售同一份功率。再看承购合同如何分账，业主最终能留下多少。',
			],
		),
		tradingExercise(row.market),
	);
	const paths = ['M4 28H22V7H82V28H104', 'M4 13L24 25H46L74 5L92 15L104 10', 'M4 18H23L29 6L38 28L46 13L56 18H68L73 7L84 27L91 18H104', 'M5 28V8H51V28M57 28V8H103V28'];
	chapters.forEach(([id, title, key], i) => {
		const body = h('div', { class: 'market-revenue-body ix-research-context-body' });
		const disclosure = h(
			'details',
			{ class: 'market-revenue-chapter', name: 'market-revenue-' + row.id, id: 'revenue-' + id, 'data-revenue-section': id },
			h('summary', {},
				h('span', {class:'revenue-number'}, String(i + 1).padStart(2,'0')),
				h('strong', {}, L(title)),
				h('span', {class:'revenue-symbol','aria-hidden':'true',html:'<svg viewBox="0 0 108 34" fill="none" stroke="currentColor" stroke-width="2"><path d="'+paths[i]+'"/></svg>'}),
				h('span', {class:'revenue-takeaway'},L(REVENUE_SUMMARIES[row.id][key])),
				h('span',{class:'revenue-open'},L(['Read detail ↓','查看详情 ↓'])),
				h('span',{class:'revenue-close'},L(['Close detail ↑','收起详情 ↑']))),
			body,
		);
		let requested = false;
		const load = async () => {
			requested = true;
			body.setAttribute('aria-busy', 'true');
			body.replaceChildren(h('p', { class: 'ix-caption', role: 'status' }, L(['Loading the research…', '正在载入研究…'])));
			try {
				await mountChapter(body, row, id);
			} catch {
				if (body.isConnected)
					body.replaceChildren(
						h('p', {}, L(['Research could not be loaded.', '研究内容暂未载入。'])),
						h('button', { type: 'button', class: 'ix-button ix-outline', onclick: load }, L(['Retry', '重试'])),
					);
			} finally {
				body.setAttribute('aria-busy', 'false');
			}
		};
		const summary = disclosure.querySelector('summary');
		summary.addEventListener('click', (event) => {
			if (event.defaultPrevented) return;
			const hash = disclosure.open ? '#revenue-drivers' : '#' + disclosure.id;
			if (location.hash !== hash) history.pushState(history.state, '', hash);
		});
		disclosure.addEventListener('toggle', () => {
			if (!disclosure.open) return;
			if (!requested) load();
			if (disclosure.isConnected && location.hash === '#' + disclosure.id) {
				body.scrollIntoView({block:'start',behavior:'instant'});
			}
		});
		if (id === initialSection || key === initialSection) disclosure.open = true;
		section.append(disclosure);
	});
	const route = row.investment && revenueRoute(row);
	const term = row.investment?.securedYears;
	const offtake = offtakePanel(
		row.id,
		route
			? [
					`Selected model · ${route[0]}` + (term > 0 ? ' · ' + term + (term === 1 ? ' year' : ' years') : ''),
					`本页测算 · ${route[1]}` + (term > 0 ? ' · ' + term + ' 年' : ''),
				]
			: ['Payment schedule required · unpriced', '待核实付款表 · 暂不定价'],
	);
	if (offtake) section.append(offtake);
	return section;
}
