import { L } from '../app/i18n.js';

// Use grid names where a country appears more than once. Hidden-hemisphere
// markets stay in the directory. A projected point never changes geography.
const regions = {
	jp_tokyo: ['Tokyo', '东京'],
	jp_kyushu: ['Kyushu', '九州'],
	jp_hokkaido: ['Hokkaido', '北海道'],
	pjm: 'PJM',
	ercot: 'ERCOT',
	caiso: 'CAISO',
	nem: ['Australia NEM', '澳洲 NEM'],
	wa: ['Western Australia', '西澳'],
};
export const pinText = (row) => L(regions[row.id] || row.name).split(' — ')[0];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function labelPositions(points, box) {
	const gap = box.width < 500 ? 20 : 24;
	const margin = box.width < 500 ? 7 : 12;
	const left = box.left + margin,
		right = box.left + box.width - margin;
	const mid = (left + right) / 2;
	const top = box.top + gap * 0.55,
		bottom = box.top + box.height - gap * 0.55;
	const sorted = points.slice().sort((a, b) => a.y - b.y);
	const placed = [];
	// Fan names out to either side of each cluster. Move the label rather
	// than the dot, and keep every name interactive, even in northern Europe.
	for (const p of sorted) {
		const width = Math.min(p.width, (right - left) / 2 - 6);
		const west = p.x < mid;
		let best,
			score = Infinity;
		for (const sign of west ? [-1, 1] : [1, -1]) {
			const x = clamp(p.x + (sign < 0 ? -width - 20 : 20), left, right - width);
			const end = sign < 0 ? x + width : x;
			for (let i = 0; i <= points.length; i++) {
				for (const step of i === 0 ? [0] : [-i, i]) {
					const y = clamp(p.y + step * gap, top, bottom);
					if (placed.some((b) => Math.abs(b.y - y) < gap - 1 && b.x < x + width + 5 && x < b.x + b.width + 5)) continue;
					const covers = points.some((q) => q.x >= x - 6 && q.x <= x + width + 6 && Math.abs(y - q.y) < gap * 0.51);
					const cost = Math.abs(y - p.y) + Math.abs(end - p.x) * 0.62 + (covers ? 300 : 0) + (west === sign < 0 ? 0 : 9);
					if (cost < score) {
						score = cost;
						best = { x, y, end, width, id: p.id };
					}
				}
				if (score <= i * gap) break;
			}
		}
		placed.push(best || { x: left, y: top, width, end: left + width, id: p.id });
	}
	return placed;
}
// Unconnected names stay beside their own marker, even near the horizon.
// Try the same side first throughout a turn so labels do not flip at the meridian.
const westLabels = new Set(['ie', 'gb', 'nl', 'es', 'pt', 'wa', 'caiso', 'jp_kyushu']);
function placeCountries(points, area) {
	const placed = [];
	const gap = area.width < 500 ? 20 : 23;
	const left = area.left + 4, right = left + area.width - 8;
	const top = area.top + gap / 2, bottom = top + area.height - gap;
	for (const p of points) {
		const side = westLabels.has(p.id) ? -1 : 1;
		const w = p.width;
		const offsets = [[side, 0], [-side, 0], [0, -1], [0, 1], [side, -1], [side, 1], [-side, -1], [-side, 1]];
		let best;
		for (const [dx, dy] of offsets) {
			const x = p.x - w / 2 + dx * (w / 2 + (dy ? 0 : 7));
			const y = p.y + dy * (gap - 3);
			if (x < left || x + w > right || y < top || y > bottom) continue;
			if (placed.some(b => Math.abs(y - b.y) < gap && b.x < x + w + 4 && x < b.end + 4)) continue;
			if (points.some(q => q !== p && q.x >= x - 4 && q.x <= x + w + 4 && Math.abs(y - q.y) < gap / 2 + 2)) continue;
			best = { x, y, end: x + w };
			break;
		}
		// In a dense cluster, leave the dot selectable and reveal its name on focus.
		p.pin.classList.toggle('is-crowded', !best);
		if (best) placed.push(best);
		const x = best?.x ?? clamp(p.x - w / 2, left, right - w);
		const y = best?.y ?? clamp(p.y - gap, top, bottom);
		p.label.style.transform = 'translate(' + (x - p.x) + 'px,' + (y - p.y) + 'px) translateY(-50%)';
	}
}

export function placePins(pins, cam) {
	const points = [];
	for (const entry of pins) {
		const { pin, p } = entry;
		const [x, y, z] = cam.project(p.lon, p.lat);
		pin.hidden =
			z < 0.035 ||
			x < cam.area.left ||
			x > cam.area.left + cam.area.width ||
			y < cam.area.top ||
			y > cam.area.top + cam.area.height;
		if (pin.hidden) continue;
		pin.style.transform = 'translate(' + x + 'px,' + y + 'px)';
		if (!entry.width) entry.width = entry.label.offsetWidth;
		points.push({ ...entry, width: entry.width || 70, x, y });
	}
	if (!points.length) return;
	if (!points[0].line) return placeCountries(points, cam.area);
	const labels = labelPositions(points, cam.area);
	for (const place of labels) {
		const p = points.find((x) => x.id === place.id);
		p.label.style.transform = 'translate(' + (place.x - p.x) + 'px,' + (place.y - p.y) + 'px) translateY(-50%)';
		const dx = place.end - p.x,
			dy = place.y - p.y;
		p.line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad) scaleX(' + Math.hypot(dx, dy) + ')';
	}
}
