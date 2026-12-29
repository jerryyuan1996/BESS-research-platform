import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { loadMarketResearch } from './marketResearchSource.js';

/** Same geography, periods, selection and sources as the original research map. */
export async function mountMarketGrid(host, marketId) {
	const { module, route } = await loadMarketResearch(marketId);
	if (!host.isConnected) return;
	host.replaceChildren();
	await module.renderOverviewGrid(host, route);
	if (!host.isConnected) return;
	enhanceMarketGrid(host);
}

export function enhanceMarketGrid(host) {
	const root = host.querySelector('.geo-grid-map');
	if (!root) throw new Error('Grid map unavailable');
	const options = h(
		'details',
		{ class: 'market-map-options' },
		h('summary', {}, L(['Map layers & reading notes', '图层与地图说明'])),
		h(
			'div',
			{ class: 'market-map-options-body' },
			root.querySelector('.geo-layer-group'),
			root.querySelector('.geo-detail-toggle-host'),
			root.querySelector('.geo-map-context'),
			root.querySelector('.geo-map-scope'),
		),
	);
	root.append(options);
	fitMapLabels(root);
}

// An overview fits a 760-unit map into a much narrower column. Measure labels
// once it is on screen and keep their apparent size steady when zooming. A
// plain pan still costs one viewport transform. Every place stays selectable.
function fitMapLabels(root) {
	const svg = root.querySelector('.geo-map-pane svg');
	const selection = root.querySelector('.geo-map-detail');
	if (!svg || !selection || !window.ResizeObserver) return;
	const clusterKey = h('span', { class:'geo-cluster-key', hidden:'' }, h('i', { class:'geo-symbol cluster' }),
		L(['Battery clusters · focus or zoom for counts', '储能集群 · 选中或放大查看数量']));
	root.querySelector('.geo-map-legend').append(clusterKey);
	// One tab stop for the entire inventory, including dense urban clusters.
	const clusters = () => [...svg.querySelectorAll('.geo-project.cluster')];
	svg.addEventListener('pointerdown', event => event.target.closest('.geo-project.cluster')?.focus({ preventScroll:true }));
	svg.addEventListener('keydown', event => {
		if (!event.target.matches('.geo-project.cluster') || !/^Arrow(Left|Right|Up|Down)$/.test(event.key)) return;
		event.preventDefault();
		const groups = clusters();
		const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
		const next = groups[(groups.indexOf(event.target) + step + groups.length) % groups.length];
		next.focus({ preventScroll:true });
	});
	let frame, lastZoom;
	function layout() {
		frame = null;
		if (!root.isConnected) {
			resize.disconnect();
			changed.disconnect();
			return;
		}
		const zoom = Number(svg.dataset.zoom) || 1;
		const overview = zoom < 2;
		svg.classList.toggle('geo-grouped', overview);
		const groups = clusters();
		clusterKey.hidden = !overview || !groups.length;
		for (const [index, group] of groups.entries()) {
			if (group.hasAttribute('tabindex')) continue;
			group.setAttribute('tabindex', index === 0 ? '0' : '-1');
			group.setAttribute('aria-label', group.querySelector('title').textContent);
		}
		const { width, height } = svg.viewBox.baseVal;
		const fit = Math.min(svg.clientWidth / width, svg.clientHeight / height);
		const scale = zoom * fit;
		if (!scale) return;
		lastZoom = zoom;
		svg.style.setProperty('--map-label-scale', String(1 / scale));
		svg.style.setProperty('--map-marker-scale', String(1 / fit));
		const active = selection.querySelector('h4')?.textContent;
		const labels = [...svg.querySelectorAll('.geo-label-layer text,.geo-zone-label,.geo-region-label')];
		// All boxes share the viewport coordinate system. Reserve physical
		// space for the actual symbols before trying labels on either side.
		const markers = new Map(), blocked = [];
		for (const marker of svg.querySelectorAll('.geo-marker,.geo-project.cluster')) {
			const { e:x, f:y } = marker.transform.baseVal.getItem(0).matrix;
			const r = (marker.dataset.id ? 6 : overview ? 3 : 8) / scale;
			if (marker.dataset.id) markers.set(marker.dataset.id, { x, y });
			blocked.push({ left:x-r, right:x+r, top:y-r, bottom:y+r });
		}
		const rows = labels.map((node) => {
			const box = node.getBBox();
			const current = node.textContent === active;
			const priority = current ? 0 : node.classList.contains('geo-zone-label') ? 2 :
				node.classList.contains('geo-region-label') ? 3 : 1;
			return { node, box, priority, point:markers.get(node.dataset.point) };
		});
		const used = [];
		const mobile = svg.clientWidth < 410;
		const gap = (mobile ? 9 : 6) / scale;
		const margin = 4 / scale;
		for (const { node, box, priority, point } of rows.sort((a, b) => a.priority - b.priority)) {
			const { x, y, width: w, height: h } = box;
			if (!w || !h) continue;
			const offsets = point ? [
				[point.x + gap, point.y - h - margin],
				[point.x - w - gap, point.y - h - margin],
				[point.x + gap, point.y + margin],
				[point.x - w - gap, point.y + margin],
				[point.x - w / 2, point.y - h - gap],
				[point.x - w / 2, point.y + gap],
			] : [[x,y]];
			const boxAt = ([left, top]) => ({ left, top, right:left + w, bottom:top + h });
			const fits = (b) => zoom !== 1 || (b.left >= margin && b.top >= margin &&
				b.right <= width - margin && b.bottom <= height - margin);
			const clear = (b, others, space) => !others.some(a =>
				b.left < a.right + space && b.right + space > a.left &&
				b.top < a.bottom + space && b.bottom + space > a.top);
			const candidates = offsets.map(boxAt).filter(fits);
			let next = candidates.find(b => clear(b, blocked, 0) && clear(b, used, gap));
			// A choice made in the selector takes precedence over nearby symbols.
			if (!next && priority === 0) next = candidates[0] || boxAt([
				Math.max(margin, Math.min(point ? point.x - w / 2 : x, width - margin - w)),
				Math.max(margin, Math.min(point ? point.y - h - gap : y, height - margin - h)),
			]);
			if (mobile && zoom === 1 && used.length >= 6) next = null;
			node.style.visibility = next ? 'visible' : 'hidden';
			node.toggleAttribute('data-current-place', priority === 0);
			if (next) {
				node.setAttribute('transform', `translate(${next.left - x} ${next.top - y})`);
				used.push(next);
			}
		}
	}
	function schedule() {
		if (frame == null) frame = requestAnimationFrame(layout);
	}
	const resize = new ResizeObserver(schedule);
	const changed = new MutationObserver((records) => {
		if (Number(svg.dataset.zoom) !== lastZoom || records.some((record) => record.type === 'childList')) schedule();
	});
	resize.observe(svg);
	changed.observe(svg, { attributeFilter: ['data-zoom'] });
	changed.observe(svg.querySelector('.geo-viewport'), { childList: true });
	changed.observe(selection, { childList: true });
	for (const layer of svg.querySelectorAll('.geo-label-layer,.geo-zone-label-layer,.geo-project-layer')) {
		changed.observe(layer, { childList: true });
	}
	schedule();
}
