import { payoff } from './settlement.js';

export const format = (v) => Number(v.toFixed(2)).toLocaleString('en-US').replace('-', '−');
export const signed = (v) => (v > 0 ? '+' : '') + format(v);

// The settlement function is piecewise linear. Split the fill at the exact
// crossover so the two shaded areas never overlap, even at partial coverage.
export function drawPayoff(el, model, axis, t) {
	const { mode, values, coverage } = model;
	const { x, owner, points, pivot } = payoff(mode, values, coverage, model.hedge);
	const baseline = values.net + (mode === 'guarantee' ? model.hedge.capacity : 0);
	const width = Math.max(260, Math.round(el.clientWidth));
	const height = width < 500 ? 226 : 280;
	const left = 38,
		right = width - 20,
		top = 22,
		bottom = height - 28;
	const range = points.flatMap((p) => [p.site, p.owner]);
	const step = Math.max(...range, 0) - Math.min(...range, 0) > 180 ? 50 : 30;
	const min = Math.floor(Math.min(0, ...range) / step) * step;
	const max = Math.ceil(Math.max(0, ...range) / step) * step || (min === 0 ? step : 0);
	const X = (v) => left + ((v + 30) / 150) * (right - left);
	const Y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top);
	const tick = (a, b, c, d, cls) => `<line class="${cls}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
	let grid = '';
	for (let y = min; y <= max; y += step) {
		grid +=
			tick(left, Y(y), right, Y(y), y === 0 ? 'zero' : 'grid') +
			`<text x="${left - 9}" y="${Y(y) + 4}" text-anchor="end">${format(y)}</text>`;
	}
	for (let v = -30; v <= 120; v += 30) {
		grid +=
			tick(X(v), top, X(v), bottom, 'grid') + `<text x="${X(v)}" y="${bottom + 19}" text-anchor="middle">${format(v)}</text>`;
	}
	const coord = (p, k) => X(p.x) + ',' + Y(p[k]);
	const line = (k) => points.map((p) => coord(p, k)).join(' ');
	const fills = points
		.slice(1)
		.map((b, i) => {
			const a = points[i];
			const side = a.owner + b.owner > a.site + b.site ? 'gain' : 'loss';
			return `<polygon class="${side}" points="${coord(a, 'site')} ${coord(a, 'owner')} ${coord(b, 'owner')} ${coord(b, 'site')}"/>`;
		})
		.join('');
	const label = format(owner);
	const labelWidth = 20 + label.length * 8;
	const cx = Math.min(right - labelWidth / 2, Math.max(left + labelWidth / 2, X(x)));
	const cy = Y(owner) + (Y(owner) < top + 26 ? 23 : -23);
	const pivotMark =
		coverage > 0
			? tick(X(pivot), top, X(pivot), bottom, 'pivot') +
				`<circle class="kink" cx="${X(pivot)}" cy="${Y(points[1].owner)}" r="3.5"/>`
			: '';
	const alt = t(
		`横轴为${axis}，纵轴为业主所得。当前 ${format(x)} 点对应 ${label} 点，自营为 ${format(baseline)} 点。`,
		`Horizontal axis shows ${axis}. Owner receipts at ${format(x)} are ${label} points versus ${format(baseline)} unhedged.`,
	);
	el.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${alt}">
		${grid}${fills}
		<polyline class="baseline" points="${line('site')}"/>
		<polyline class="position" points="${line('owner')}"/>
		${pivotMark}
		${tick(X(x), top, X(x), bottom, 'cursor')}
		<circle class="site-dot" cx="${X(x)}" cy="${Y(baseline)}" r="4"/>
		<circle class="owner-dot" cx="${X(x)}" cy="${Y(owner)}" r="5.5"/>
		<g transform="translate(${cx},${cy})"><rect x="${-labelWidth / 2}" y="-11" rx="4" width="${labelWidth}" height="22"/>
		<text class="value" text-anchor="middle" y="4.5">${label}</text></g></svg>`;
}

export function valueAt(el, clientX) {
	const box = el.getBoundingClientRect();
	const percent = (clientX - box.left - 38) / (box.width - 58);
	return Math.min(120, Math.max(-30, Math.round(percent * 30) * 5 - 30));
}
