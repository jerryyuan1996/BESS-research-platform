import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { bySlug, marketPath, resolveDashboard } from '../markets/registry.js';
import { caseViewFor } from '../markets/caseRegistry.js';
import { link } from './chrome.js';
import { riskColumns } from './riskMatrixModel.js';
import './riskMatrix.css';
export { riskMatrix } from './riskMatrixModel.js';

const levels = [
	['Unrated', '未评级'], ['Low', '低'], ['Low–mid', '较低'], ['Medium', '中'], ['Mid–high', '较高'], ['High', '高'],
];
const level = risk => L(levels[risk ?? 0]);
const rating = risk => risk == null ? level(null) : level(risk) + ' · ' + risk + '/5';
const action = (label, onclick, attrs = {}) => h('button', { type: 'button', onclick, ...attrs }, L(label));

// The board contains only numbers. Request the selected market's own published
// explanation on demand, without putting every dashboard in the comparison page.
async function explain(host, market, column, cell) {
	try {
		if (market.loadProfile) {
			const { default: profile } = await market.loadProfile();
			const draft = profile.review?.ratings[column.id];
			if (draft) {
				if (!host.isConnected) return;
				const source = profile.sources[draft.sources[0]];
				host.replaceChildren(h('strong', {}, L(['Proposed grade', '待审评级']), ' ', draft.grade, '/5 · ',
					L(['Implied risk', '对应风险']), ' ', rating(6 - draft.grade)),
					h('p', {}, L(draft.reason)),
					h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.publisher, ' ↗'));
				return;
			}
			const topic = { gridScarcity: 'grid', revenueCertainty: 'revenue', demandGrowth: 'market' }[column.id] || 'risk';
			const section = profile.sections.find(s => s.id === topic);
			if (!host.isConnected) return;
			const source = profile.sources[section.sources[0]];
			host.replaceChildren(h('strong', {}, L(['Local research', '当地研究'])),
				h('p', {}, L(section.body)), h('p', {}, L(section.check)),
				h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.publisher, ' ↗'));
		} else if (cell.grade != null && !cell.rank && !cell.applied) {
			await resolveDashboard(market);
			if (!host.isConnected) return;
			const entry = caseViewFor(market.manifest.id)?.grades[column.id];
			if (entry?.grade === cell.grade && entry.reason) host.replaceChildren(
				h('strong', {}, L(['Rating rationale', '评级依据']), ' · ', entry.asOf),
				h('p', {}, L(entry.reason)));
		}
	} catch {
		if (host.isConnected) host.replaceChildren(action(['Retry market evidence', '重试市场依据'],
			() => explain(host, market, column, cell)));
	}
}

function inspect(parent, row, column, on) {
	const cell = row.cells[column.id];
	const market = bySlug(row.slug);
	const detail = h('div', { class: 'risk-evidence', 'aria-live': 'polite' });
	const close = action('×', () => dialog.close(), { 'aria-label': L(['Close', '关闭']) });
	const title = L(row.name) + ' · ' + L(column.label);
	const dialog = h('dialog', { class: 'risk-detail', 'aria-label': title },
		h('div', { class: 'risk-tools' }, h('b', { 'data-risk': cell.risk ?? 'na' }, rating(cell.risk)), close),
		h('h2', {}, title), h('p', {}, L(column.question)),
		cell.grade == null
			? h('p', { class: 'risk-anchor' }, L(['No published grade for this dimension. The market is excluded from this ranking.',
				'该维度尚无已发布评级，不参与本列风险排序。']))
			: h('div', { class: 'risk-anchor' },
				h('strong', {}, L(cell.applied ? ['Active analyst grade', '有效分析师评级'] : ['Underlying grade', '原评级']),
					' ', cell.grade, '/5 · ', on),
				h('p', {}, L(cell.anchor)),
				cell.rank ? h('p', {}, L([`All-equity hold IRR ranks ${cell.rank} of ${cell.count} priced markets.`,
					`按全股权持有 IRR，在 ${cell.count} 个可测算市场中排第 ${cell.rank}。`])) : null),
		detail, link(marketPath(market), ['Open market research ↗', '查看市场研究 ↗'], 'ix-text-link'));
	parent.append(dialog);
	dialog.addEventListener('close', () => dialog.remove(), { once: true });
	dialog.showModal();
	explain(detail, market, column, cell);
}

export function renderRiskMatrix(rows, { on, selected, sort, onSort }) {
	const root = h('section', { class: 'risk-matrix', 'aria-label': L(['Risk heatmap', '风险热力图']) });
	const full = h('dialog', { class: 'risk-full', 'aria-label': L(['Full risk heatmap', '全屏风险热力图']) });
	const body = h('tbody', {});
	const header = h('tr', {});
	const scroll = h('div', { class: 'risk-scroll', tabindex: 0, role: 'region',
		'aria-label': L(['Scroll to explore risk dimensions and markets', '滚动查看风险维度与市场']) },
		h('table', {}, h('caption', { class: 'ix-sr' }, L(['Market risk by dimension', '各市场的分项风险'])),
			h('thead', {}, header), body));
	const expand = action(['Expand ⛶', '全屏 ⛶'], () => {
		const { scrollTop, scrollLeft } = scroll;
		if (full.open) {
			restore();
		} else {
			full.append(panel);
			expand.textContent = L(['Exit full screen ×', '退出全屏 ×']);
			full.showModal();
			scroll.scrollTo(scrollLeft, scrollTop);
			expand.focus({ preventScroll: true });
		}
	}, { class: 'risk-expand' });
	const legend = h('div', { class: 'risk-legend' }, [1, 2, 3, 4, 5, null].map(n =>
		h('span', { 'data-risk': n ?? 'na' }, n ?? '—', ' ', level(n))));
	const panel = h('div', { class: 'risk-panel' },
		h('div', { class: 'risk-tools' }, h('strong', {}, L([
			`${rows.length} markets · ${riskColumns.length} dimensions`, `${rows.length} 个市场 · ${riskColumns.length} 个维度`,
		])), legend, expand),
		h('p', { class: 'risk-hint' }, L([
			'Risk = 6 − grade. A high grade means lower risk. Select a column to sort, or a cell for evidence. Draft grades stay outside the heatmap.',
			'风险档位 = 6 − 评级。评级越高，风险越低。点列名排序，点色块查证据。待审评级不进热力图。',
		])),
		scroll,
		h('p', { class: 'risk-hint' }, on, ' · ', L([
			'Low returns are relative to the full priced set. Filters do not recalculate rank. Dimensions are independent and do not form a total risk score.',
			'回报偏低指相对全部已测算市场的表现。筛选不改变排名，各维度独立展示，不合成总风险分。',
		])));
	root.append(panel, full);
	const restore = () => {
		const { scrollTop, scrollLeft } = scroll;
		full.close();
		root.prepend(panel);
		expand.textContent = L(['Expand ⛶', '全屏 ⛶']);
		scroll.scrollTo(scrollLeft, scrollTop);
		expand.focus({ preventScroll: true });
	};
	full.addEventListener('cancel', event => { event.preventDefault(); restore(); });

	let key = riskColumns.find(c => c.id === sort)?.id || '';
	const entries = rows.map(row => {
		const tr = h('tr', { 'data-risk-market': row.id, class: row.id === selected ? 'is-current' : '' },
			h('th', { scope: 'row' }, link('/markets/' + row.slug, row.name)),
			riskColumns.map(column => {
				const { risk } = row.cells[column.id];
				const title = [L(row.name), L(column.label), rating(risk)].join(' · ');
				return h('td', {}, action(risk == null ? '—' : level(risk), () => inspect(panel, row, column, on), {
					'data-risk': risk ?? 'na', 'data-dimension': column.id, title, 'aria-label': title, 'aria-haspopup': 'dialog',
				}));
			}));
		return { tr, row };
	});
	const columns = [{ id: '', label: ['Market', '市场'] }, ...riskColumns];
	function order() {
		const ordered = key ? [...entries].sort((a, b) => (b.row.cells[key].risk ?? 0) - (a.row.cells[key].risk ?? 0)) : entries;
		body.replaceChildren(...ordered.map(item => item.tr));
		const index = columns.findIndex(column => column.id === key);
		for (const { tr } of entries) {
			tr.querySelector('.is-sorted')?.classList.remove('is-sorted');
			if (index > 0) tr.cells[index].classList.add('is-sorted');
		}
		for (const th of header.children) {
			const active = th.dataset.sort === key;
			th.setAttribute('aria-sort', active ? (key ? 'descending' : 'other') : 'none');
			th.querySelector('button').setAttribute('aria-pressed', String(active));
		}
		scroll.scrollTop = 0;
	}
	for (const { id, label } of columns) {
		header.append(h('th', { scope: 'col', 'data-sort': id }, action(label, () => {
			key = id === key ? '' : id;
			order();
			onSort(key);
		})));
	}
	order();
	const current = body.querySelector('.is-current');
	if (current && !key) requestAnimationFrame(() => {
		if (scroll.isConnected && current.offsetTop > scroll.clientHeight - current.offsetHeight) {
			scroll.scrollTop = current.offsetTop - scroll.clientHeight / 2;
		}
	});
	return root;
}
