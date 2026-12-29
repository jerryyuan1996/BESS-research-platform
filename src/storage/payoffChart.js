import { settle } from './settlement.js';

export const format = (v) => Number(v.toFixed(2)).toLocaleString('en-US').replace('-', '−');
export const signed = (v) => (v > 0 ? '+' : '') + format(v);

// At fixed site and benchmark values, settlement is linear in the covered share.
export function drawPayoff(el, model, t) {
	const { mode, values, coverage: x } = model;
	const { owner } = settle(mode, values, x, model.hedge);
	const baseline = values.net + (mode === 'guarantee' ? model.hedge.capacity : 0);
	const points = [0,100].map(coverage => ({
		x: coverage, site: baseline, owner: settle(mode, values, coverage, model.hedge).owner,
	}));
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
	const X = (v) => left + (v / 100) * (right - left);
	const Y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top);
	const tick = (a, b, c, d, cls) => `<line class="${cls}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
	let grid = '';
	for (let y = min; y <= max; y += step) {
		grid +=
			tick(left, Y(y), right, Y(y), y === 0 ? 'zero' : 'grid') +
			`<text x="${left - 9}" y="${Y(y) + 4}" text-anchor="end">${format(y)}</text>`;
	}
	for (let v = 0; v <= 100; v += 25) {
		grid +=
			tick(X(v), top, X(v), bottom, 'grid') + `<text x="${X(v)}" y="${bottom + 19}" text-anchor="middle">${format(v)}%</text>`;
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
	const alt = t(
		`横轴为合同覆盖比例。覆盖 ${format(x)}% 时，业主所得 ${label} 点，全自营 ${format(baseline)} 点。`,
		`Contracted share on the horizontal axis. At ${format(x)}% coverage the owner receives ${label} points versus ${format(baseline)} unhedged.`,
	);
	el.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${alt}">
		${grid}${fills}
		<polyline class="baseline" points="${line('site')}"/>
		<polyline class="position" points="${line('owner')}"/>
		${tick(X(x), top, X(x), bottom, 'cursor')}
		<circle class="site-dot" cx="${X(x)}" cy="${Y(baseline)}" r="4"/>
		<circle class="owner-dot" cx="${X(x)}" cy="${Y(owner)}" r="5.5"/>
		<g transform="translate(${cx},${cy})"><rect x="${-labelWidth / 2}" y="-11" rx="4" width="${labelWidth}" height="22"/>
		<text class="value" text-anchor="middle" y="4.5">${label}</text></g></svg>`;
}

export function valueAt(el, clientX) {
	const box = el.getBoundingClientRect();
	const percent = (clientX - box.left - 38) / (box.width - 58);
	return Math.min(100, Math.max(0, Math.round(percent * 20) * 5));
}
