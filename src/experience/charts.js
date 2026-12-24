import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { marketName, pct, returnPct, share, finite } from './model.js';
import { meetsTarget, situationalQualifier, QUALIFIER_LABEL } from './traceability.js';

function s(tag, attrs = {}, ...children) {
	const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
	for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
	for (const child of children.flat()) if (child != null) node.append(child.nodeType ? child : document.createTextNode(child));
	return node;
}
const text = (x, y, value, attrs = {}) => s('text', { x, y, ...attrs }, value);
const fmt = (n) => Math.round(n).toLocaleString('en-US');

/** Both cases share the fund's all-equity target. Negative IRRs extend left of zero. */
export function hurdleChart(row) {
	const target = row.econ.test?.target;
	const cases = [
		[['Base case', '基准情景'], row.econ.hold],
		[['Downside', '下行情景'], row.investment?.bearHoldIRR],
	].filter(([, value]) => finite(value));
	if (!finite(target) || !cases.length) return null;
	const values = cases.map(([, value]) => value);
	const low = Math.min(0, target, ...values);
	const range = Math.max(0, target, ...values) - low || 1;
	const position = (v) => ((v - low) / range) * 100 + '%';
	const rate = (v) => (v * 100).toFixed(2) + '%';
	return h('figure', { class: 'brief-stress', style: '--target:' + position(target) + ';--zero:' + position(0) },
		h('figcaption', {}, L(['All-equity hold IRR', '全股权持有回报率']),
			h('span', {}, L(['Fund target ', '基金目标 ']), rate(target))),
		cases.map(([label, value]) => h('div', { class: 'brief-stress-row' },
			h('span', {}, L(label)),
			h('div', { class: 'brief-rail', 'aria-hidden': 'true' },
				h('i', { style: 'left:' + position(Math.min(0, value)) + ';width:' + Math.abs(value / range) * 100 + '%',
					'data-negative': String(value < 0), class: value < target ? 'shortfall' : 'clears' })),
			h('strong', {}, rate(value)))),
	);
}

/* Actual returns, without a universal hurdle or a target-dependent position. */
export const MATRIX_BASIS = {
	hold: { label: ['All-equity IRR (%)', '全股权IRR（%）'] },
	levered: { label: ['Levered equity IRR (%)', '杠杆后股权IRR（%）'] },
};

/* Plot frame in viewBox units. The inset keeps 0% and 100% dots clear of the frame. */
const PLOT = { left: 58, top: 46, bottom: 372 };
const LABEL_HEIGHT = 18;

/* Label positions, nearest first: beside the dot, on a corner, above or below, then stepped away. */
function* labelSpots(cx, cy, width, leftFirst) {
	const sides = leftFirst ? [-1, 1] : [1, -1];
	const box = (left, mid) => ({ left, right: left + width, top: mid - LABEL_HEIGHT / 2, bottom: mid + LABEL_HEIGHT / 2 });
	const beside = (side, gap, mid) => box(side === 1 ? cx + gap : cx - gap - width, mid);
	for (const side of sides) yield beside(side, 15, cy);
	for (const side of sides) for (const up of [-1, 1]) yield beside(side, 7, cy + up * 15);
	for (const up of [-1, 1]) yield box(cx - width / 2, cy + up * 18);
	// Dense clusters also need lateral movement. Search outwards from the dot
	// instead of forcing the last label back onto an occupied position.
	for (let ring = 2; ring <= 22; ring++) {
		for (let dx = 0; dx <= ring; dx++) {
			const dy = (ring - dx) * 10;
			for (const side of sides) {
				yield beside(side, 15 + dx * 10, cy - dy);
				if (dy) yield beside(side, 15 + dx * 10, cy + dy);
			}
		}
	}
}

export function opportunityMatrix(rows, selected, onSelect, {width=1000, axis, equity, preview}={}) {
	const value = r => r.econ.hold;
	const vertical = MATRIX_BASIS.hold.label;
	const dots=rows.filter(row=>finite(value(row))&&finite(axis.value(row))&&equity(row)>0&&finite(equity(row)));
	const compact=width<555;
	const maxEquity=Math.max(400,...dots.map(equity));
	const radius=row=>Math.sqrt(equity(row)/maxEquity)*(compact?14:24);
	const returns = dots.map((r) => value(r) * 100);
	const low = Math.min(0, Math.floor(Math.min(...returns, 0) / 5) * 5);
	const high = Math.max(10, Math.ceil(Math.max(...returns, 0) / 5) * 5);
	const PL=compact?44:PLOT.left, PR=width-(compact?8:22), PT=PLOT.top, PB=compact?448:PLOT.bottom, inset=compact?17:30;
	const x = (v) => PL + inset + v / axis.ticks.at(-1) * (PR - PL - inset * 2);
	const y = (v) => PB - ((v * 100 - low) / (high - low)) * (PB - PT);
	const svg = s('svg', {
		viewBox: '0 0 ' + width + ' ' + (PB+60),
		class: 'ix-matrix-svg', 'data-axis': axis.kind, 'data-y-axis': 'irr',
		role: 'group',
		'aria-label': L([
			L(axis.title) + '. Bubble area represents peak fund equity. Select a market with Enter or Space.',
			L(axis.title) + '。气泡面积代表基金峰值出资。按回车或空格选择市场。',
		]),
	});
	for (let tick = low; tick <= high; tick += 5) {
		const at = y(tick / 100),
			label = text(PL - 10, at + 4, `${tick}%`, { 'text-anchor': 'end' });
		svg.append(
			s('line', { x1: PL, y1: at, x2: PR, y2: at, class: tick === 0 ? 'ix-grid-line ix-grid-base' : 'ix-grid-line' }),
			label,
		);
	}
	for (const tick of axis.ticks) {
		const at = x(tick),
			label = text(at, PB + 20, axis.tick(tick), { 'text-anchor': 'middle' });
		svg.append(s('line', { x1: at, y1: PB, x2: at, y2: PB + 5, class: 'ix-grid-line ix-grid-base' }), label);
	}
	svg.append(
		text(14, 22, L(vertical), { class: 'ix-chart-axis' }),
		text((PL + PR) / 2, PB + 46, L(axis.title), {
			'text-anchor': 'middle',
			class: 'ix-chart-axis',
		}),
	);
	const deselect=()=>{
		for (const p of svg.querySelectorAll('.ix-point')) {
			p.classList.remove('selected');
			p.setAttribute('aria-pressed', 'false');
		}
	};
	svg.addEventListener('ix:deselect',deselect);
	// Labels sit beside their dot. A leader line appears only where crowding pushes one away.
	const occupied = dots.map((row) => ({
		id: row.id,
		left: x(axis.value(row)) - radius(row) - 2,
		right: x(axis.value(row)) + radius(row) + 2,
		top: y(value(row)) - radius(row) - 2,
		bottom: y(value(row)) + radius(row) + 2,
	}));
	const free = (box) =>
		box.left >= PL + 4 &&
		box.right <= PR - 4 &&
		box.top >= PT - 12 &&
		box.bottom <= PB - 3 &&
		!occupied.some(
			(o) =>
				box.left < o.right + 2 && box.right > o.left - 2 && box.top < o.bottom + 2 && box.bottom > o.top - 2,
		);
	[...dots]
		.sort((a, b) => y(value(a)) - y(value(b)) || a.id.localeCompare(b.id))
		.forEach((row) => {
			const basis='hold',R=radius(row);
			const meets = meetsTarget(row, basis),
				qualifier = situationalQualifier(row);
			const status = L(meets ? ['Meets target', '达到目标'] : ['Below target', '低于目标']);
			const label = L(row.market.manifest.shortName);
			const description =
				`${L(marketName(row))} · ${L(vertical)} ${returnPct(value(row))} · ${status} · ${L(axis.title)} ${axis.read(row)} · USD ${equity(row).toFixed(2)}m` +
				(qualifier ? ' · ' + L(QUALIFIER_LABEL[qualifier]) : '');
			const point = s('g', {
				class: `ix-point ${row.call} ${qualifier ? 'ix-qualified-' + qualifier : ''} ${row.id === selected ? 'selected' : ''}`,
				role: 'button',
				tabindex: 0,
				'data-market': row.id, 'data-peak-usd-m':equity(row),
				'data-meets-target': String(meets),
				'aria-label': description,
				'aria-pressed': String(row.id === selected),
			});
			const cx = x(axis.value(row)),
				cy = y(value(row));
			point.append(
				s('circle', { cx, cy, r: R, class: 'ix-point-dot' }),
				s('circle', { cx, cy, r: Math.max(11,R+3), class: 'ix-point-halo' }),
				s('title', {}, description),
			);
			// Conservative character widths cover both English and Chinese at 13px.
			const labelWidth = [...label].reduce((n, c) => n + (/[^\x00-\x7f]/.test(c) ? 15 : 9), 3);
			const spots = labelSpots(cx, cy, labelWidth, cx > (PL + PR) / 2 + (compact ? 24 : 220));
			let box;
			for(const spot of spots) if(free(spot)){box=spot;break;}
			if (box) {
			occupied.push(box);
			const nearX = Math.max(box.left, Math.min(box.right, cx)),
				nearY = Math.max(box.top, Math.min(box.bottom, cy)),
				gap = Math.hypot(nearX - cx, nearY - cy);
			if (gap > R+12) {
				const ux = (nearX - cx) / gap,
					uy = (nearY - cy) / gap;
				point.append(
					s('line', {
						x1: cx + ux * (R + 2),
						y1: cy + uy * (R + 2),
						x2: nearX - ux * 2,
						y2: nearY - uy * 2,
						class: 'ix-label-leader',
						'aria-hidden': 'true',
					}),
				);
			}
			point.append(text(box.left, box.top + LABEL_HEIGHT / 2 + 4, label, { 'text-anchor': 'start', class: 'ix-point-label' }));
			}
			point.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') preview(row)});
			point.addEventListener('pointerleave',()=>preview(null));
			point.addEventListener('focus',()=>preview(row));
			point.addEventListener('blur',()=>preview(null));
			const choose = () => {
				deselect();
				point.classList.add('selected');
				point.setAttribute('aria-pressed', 'true');
				selected=row.id;
				onSelect(row);
			};
			point.addEventListener('click',event=>{
				// Keep coincident points at their measured locations. Repeated taps cycle the cluster.
				if(event.detail && event.target.tagName==='circle'){
					const loc=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
					const hit=dots.filter(d=>Math.hypot(x(axis.value(d))-loc.x,y(value(d))-loc.y)<=Math.max(11,radius(d)+3));
					if(hit.length>1){
						const next=hit[(hit.findIndex(d=>d.id===selected)+1)%hit.length];
						svg.querySelector('[data-market="'+next.id+'"]').dispatchEvent(new Event('click'));
						return;
					}
				}
				choose();
			});
			point.addEventListener('keydown', (e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					choose();
				}
			});
			svg.append(point);
		});
	return svg;
}

export function revenueBar(row) {
	if (!finite(row.econ.secured)) return null;
	const fixed = Math.max(0, Math.min(100, row.econ.secured * 100));
	return h(
		'div',
		{
			class: 'ix-revenue-bar',
			role: 'img',
			'aria-label': `${L(marketName(row))}: ${share(row.econ.secured)} ${L(['modelled fixed income', '模型固定收入'])}`,
		},
		h('span', { style: `width:${fixed}%` }),
		h('span', { style: `width:${100 - fixed}%` }),
	);
}
