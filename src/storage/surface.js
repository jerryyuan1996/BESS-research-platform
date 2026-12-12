import { sample } from './sample.js';
import * as T from 'three';
const v = (...p) => new T.Vector3(...p),
	bound = (a, b, c) => Math.max(b, Math.min(a, c));
export const priceColor = (p) => {
	const ramp = [
		[-155, 0x1486b2],
		[-48, 0x29c6bf],
		[0, 0x83e9bd],
		[115, 0xd6df88],
		[250, 0xfeae56],
		[460, 0xff7853],
	];
	let i = 1;
	while (i < ramp.length - 1 && p > ramp[i][0]) i++;
	const [a, x] = ramp[i - 1],
		[b, y] = ramp[i];
	return new T.Color(x).lerp(new T.Color(y), bound((p - a) / (b - a), 0, 1));
};
const f = (n) => n.toFixed(2),
	hour = (h) => String(h).padStart(2, '0') + ':00';
export function surface({ scene, camera, S, change, pin, place, xy, request }) {
	let w,
		h,
		az = 0.278,
		tilt = 0.565,
		scale = 1,
		peek = null,
		pts = [],
		snap = null;
	const floor = -1.4,
		Y = (p) => p * 0.0065,
		X = (i) => (i - 11.5) * 0.6,
		Z = (d) => (d - 3) * 1.24;
	function stroke(points, color, opacity = 1) {
		const m = new T.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
		const o = new T.Line(new T.BufferGeometry().setFromPoints(points), m);
		scene.add(o);
		return o;
	}
	const axes = [],
		dayTags = [],
		ribbons = [];
	const label = (txt, pos, css, off) => {
		const node = pin('axis ' + css);
		node.textContent = txt;
		axes.push([node, pos, off]);
		return node;
	};
	for (const hh of [0, 4, 8, 12, 16, 20, 23]) {
		const x = X(hh);
		stroke([v(x, floor, Z(6)), v(x, floor, Z(0)), v(x, 3.01, Z(0))], 0xa5d5ca, 0.22);
		label(hour(hh), v(x, floor, Z(6) + 0.21), 'hh', 11);
	}
	for (const p of [-150, 0, 150, 300, 450]) {
		stroke(
			[v(X(0), Y(p), Z(6)), v(X(0), Y(p), Z(0)), v(X(23), Y(p), Z(0))],
			p === 0 ? 0xb6f3e0 : 0x9ccbc1,
			p === 0 ? 0.65 : 0.22,
		);
		label(p + '', v(X(0) - 0.57, Y(p), Z(0)), p === 0 ? 'zero' : 'amount', 0);
	}
	const markers = [];
	sample.week.forEach((day, d) => {
		const z = Z(d),
			points = day.map(([p], i) => v(X(i), Y(p), z));
		const tag = label('11/' + (20 + d), v(X(23) + 0.86, floor, z), 'day', 0);
		dayTags.push(tag);
		stroke([v(X(0), floor, z), v(X(23), floor, z)], 0xb1ecdf, 0.29);
		stroke([v(X(0), 0, z), v(X(23), 0, z)], 0xb1ecdf, 0.32);
		const wall = [],
			ids = [],
			colors = [],
			lineCols = [],
			baseCols = [];
		points.forEach((pt, i) => {
			const c = priceColor(day[i][0]);
			wall.push(pt.x, pt.y, pt.z, pt.x, floor, z);
			colors.push(...c.toArray(), ...c.clone().multiplyScalar(0.108).toArray());
			lineCols.push(...c.toArray());
			baseCols.push(c);
			if (i > 0) {
				const j = i * 2;
				ids.push(j - 2, j - 1, j, j, j - 1, j + 1);
			}
			markers.push({ pos: pt, d, h: i });
		});
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(wall, 3));
		g.setIndex(ids);
		g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
		const face = new T.Mesh(
			g,
			new T.MeshBasicMaterial({
				vertexColors: true,
				transparent: true,
				side: T.DoubleSide,
				depthWrite: false,
				forceSinglePass: true,
			}),
		);
		scene.add(face);
		const top = stroke(points, 0xffffff);
		top.geometry.setAttribute('color', new T.Float32BufferAttribute(lineCols, 3));
		top.material.vertexColors = true;
		const curve = new T.CurvePath();
		for (let i = 1; i < points.length; i++) curve.add(new T.LineCurve3(points[i - 1], points[i]));
		const tg = new T.TubeGeometry(curve, 180, 0.032, 6, false);
		const tcolors = [];
		for (let i = 0; i < tg.attributes.position.count; i++) {
			const ix = bound(tg.attributes.position.getX(i) / 0.6 + 11.5, 0, 23),
				fl = Math.floor(ix);
			tcolors.push(
				...baseCols[fl]
					.clone()
					.lerp(baseCols[Math.min(23, fl + 1)], ix - fl)
					.toArray(),
			);
		}
		tg.setAttribute('color', new T.Float32BufferAttribute(tcolors, 3));
		const ridge = new T.Mesh(tg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
		scene.add(ridge);
		ribbons.push({ face, ridge, top, points });
	});
	const dot = new T.Mesh(
		new T.SphereGeometry(0.118, 24, 18),
		new T.MeshBasicMaterial({ color: 0xfffefa, transparent: true, depthTest: false }),
	);
	dot.renderOrder = 44;
	scene.add(dot);
	const ring = new T.Mesh(
		new T.SphereGeometry(0.24, 20, 14),
		new T.MeshBasicMaterial({ transparent: true, color: 0xa6fff7, depthTest: false, opacity: 0.25 }),
	);
	ring.renderOrder = 43;
	scene.add(ring);
	const plumb = stroke([v(0, 0, 0), v(0, 1, 0)], 0xffffff, 0.86);
	plumb.material.depthTest = false;
	plumb.renderOrder = 41;
	const info = pin('spot'),
		hovercard = pin('hovercard');
	hovercard.hidden = true;
	function update() {
		const ac = Math.abs(Math.cos(az)),
			as = Math.abs(Math.sin(az));
		const vertical = (15.15 * as + 7.6 * ac) * Math.sin(tilt) + 4.46 * Math.cos(tilt);
		const horizontal = 15.6 * ac + 7.53 * as;
		const usableW = w - (w < 540 ? 42 : 72),
			usableH = h - (w < 540 ? 103 : 114);
		const span = Math.max((horizontal * w) / usableW, (vertical * w) / usableH) / scale;
		camera.left = -span / 2;
		camera.right = span / 2;
		camera.top = (span * h) / w / 2;
		camera.bottom = -camera.top;
		camera.updateProjectionMatrix();
		camera.position.set(26 * Math.sin(az) * Math.cos(tilt), 0.86 + 26 * Math.sin(tilt), 26 * Math.cos(az) * Math.cos(tilt));
		camera.lookAt(0, 0.86, 0);
		ribbons.forEach(({ face, ridge, top }, d) => {
			const selected = d === S.day;
			face.material.opacity = selected ? 0.95 : d > S.day ? 0.16 : 0.42;
			face.renderOrder = d * 3;
			ridge.material.opacity = selected ? 1 : d > S.day ? 0.45 : 0.85;
			ridge.renderOrder = selected ? 39 : d * 3 + 1;
			top.material.opacity = selected ? 1 : d > S.day ? 0.29 : 0.54;
			top.renderOrder = selected ? 40 : d * 3 + 2;
			dayTags[d].classList.toggle('bold', selected);
		});
		const m = ribbons[S.day].points[S.hour];
		dot.position.copy(m);
		ring.position.copy(m);
		plumb.position.copy(m);
		plumb.position.y = floor;
		plumb.scale.y = m.y - floor;
		info.textContent = hour(S.hour) + '  ·  ' + f(sample.week[S.day][S.hour][0]);
		return false;
	}
	function project() {
		pts = markers.map((p) => ({ ...p, pt: xy(p.pos) }));
		const boxes = [];
		for (const [el, point, off] of [...axes].reverse()) {
			const [x, y0] = xy(point),
				y = y0 + off;
			const isDay = el.classList.contains('day'),
				isHour = el.classList.contains('hh'),
				full = isDay || isHour;
			const rw = full ? (w < 540 ? 13 : 18) : 11;
			const small = w < 575 && isHour && !['00:00', '08:00', '16:00', '23:00'].includes(el.textContent);
			if (
				small ||
				x < rw ||
				x > w - rw ||
				y < 12 ||
				y > h - 12 ||
				(y < 58 && (x < 138 || x > w - 110)) ||
				(y > h - 39 && (x < 110 || x > w - 204)) ||
				boxes.some((p) => Math.abs(x - p[0]) < rw + p[2] + 4 && Math.abs(y - p[1]) < (w < 540 ? 11 : 15))
			) {
				el.hidden = true;
				continue;
			}
			boxes.push([x, y, rw]);
			place(el, point, off, rw);
		}
		place(info, dot.position, -26, 65);
		if (peek) {
			const p = peek;
			hovercard.textContent = '11/' + (20 + p.d) + ' · ' + hour(p.h) + '   ' + f(sample.week[p.d][p.h][0]);
			hovercard.hidden = false;
			place(hovercard, p.pos, -48, 79);
			info.hidden = true;
		} else hovercard.hidden = true;
	}
	function nearest(x, y) {
		let dist = 34,
			ans = null;
		for (const p of pts) {
			const delta = Math.hypot(p.pt[0] - x, p.pt[1] - y);
			if (delta < dist) {
				dist = delta;
				ans = p;
			}
		}
		return ans;
	}
	function hover(x, y) {
		const m = nearest(x, y);
		if (peek?.d !== m?.d || peek?.h !== m?.h) {
			peek = m;
			request();
		}
	}
	function pick(x, y) {
		const p = nearest(x, y);
		peek = null;
		if (p) change('spot', [p.d, p.h]);
	}
	return {
		size: (a, b) => {
			w = a;
			h = b;
		},
		reset: () => {
			tilt = 0.565;
			az = 0.278;
			scale = 1;
			peek = null;
		},
		pick,
		hover,
		leave: () => {
			peek = null;
			request();
		},
		drag: (x, y) => {
			peek = null;
			az = bound(az - x * 2, -0.64, 0.72);
			tilt = bound(tilt + y * 1.7, 0.25, 1.46);
		},
		zoom: (d) => {
			scale = bound(scale + d * 0.105, 0.8, 1.4);
		},
		update,
		project,
	};
}
