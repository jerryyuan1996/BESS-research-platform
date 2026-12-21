import { sample } from './sample.js';
const cap = (v, a, b) => Math.max(a, Math.min(v, b));
const centres = {
	it: [12.5, 42.7],
	de: [10.6, 51.2],
	uk: [-2.5, 54],
	ie: [-8, 53],
	fi: [25.5, 64],
	ro: [25, 45.8],
	es: [-3.9, 40.5],
	nl: [5.3, 52.2],
	gr: [22.3, 39],
	pt: [-8, 39.5],
	cl: [-71, -31],
	pl: [19.2, 52],
	us: [-100, 39],
	ca: [-107, 56],
	au: [134, -25],
	jp: [137.2, 36.4],
	sa: [44, 24],
};

export function atlas({ S, change, pin, request, holder: stage }) {
	const { frame, makePlanet, geog } = sample.map;
	const current = () => sample.countries[S.country];
	const host = pin('atlas-sky');
	const layer = pin('atlas-ink');
	const ink = document.createElement('canvas');
	layer.append(ink);
	const ctx = ink.getContext('2d');
	const big = pin('worldlabel'),
		small = pin('worldhover');
	const pins = sample.countries.map((country, i) => ({ i, position: centres[country.id] }));
	let [lon, lat] = centres[current().id],
		targetLon = lon,
		targetLat = lat,
		zoom = 1,
		targetZoom = 1;
	let w,
		h,
		peek = null,
		planet,
		seconds = 0,
		camera,
		painted,
		lastCPU = 0;
	stage.dataset.basemap = 'vector';
	makePlanet(host, request)
		.then((engine) => {
			if (!host.isConnected) {
				engine?.destroy();
				return;
			}
			if (!engine) return;
			planet = engine;
			stage.dataset.basemap = 'lights';
			painted = null;
			request();
		})
		.catch(() => {
			/* The vector globe below remains interactive. */
		});
	function size(x, y) {
		w = x;
		h = y;
		const ratio = Math.min(2, window.devicePixelRatio || 1);
		ink.width = w * ratio;
		ink.height = h * ratio;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		painted = null;
	}
	function focus(reset = false) {
		const [east, north] = centres[current().id];
		targetLon = lon + ((((east - lon + 540) % 360) + 360) % 360) - 180;
		targetLat = north;
		targetZoom = reset ? 1 : 1.55;
		peek = null;
	}
	function update(time, dt) {
		const speed = S.animate && S.motion ? 1 - Math.exp(-6 * dt) : 1;
		const move = (a, b) => (Math.abs(a - b) < 0.002 ? b : a + (b - a) * speed);
		lon = move(lon, targetLon);
		lat = move(lat, targetLat);
		zoom = move(zoom, targetZoom);
		const moving = lon !== targetLon || lat !== targetLat || zoom !== targetZoom;
		camera = frame({ lon, lat, zoom }, w, h);
		if (S.motion) seconds += dt;
		// A GPU loss can switch this layer to the CPU sampler. Render the
		// settled photograph once in that mode, then only on camera changes.
		const pose = [lon, lat, zoom, w, h, planet?.cpu].join('/');
		if (planet && (!planet.cpu || pose !== lastCPU)) {
			planet.draw(camera, seconds, moving);
			lastCPU = pose;
		}
		return moving || (S.motion && !!planet && !planet.cpu);
	}
	function outline(num) {
		ctx.beginPath();
		for (const ring of geog.get(num) || []) {
			let connect = false;
			for (const [a, b] of ring) {
				const [x, y, z] = camera.project(a, b);
				if (z <= 0) {
					connect = false;
					continue;
				}
				if (connect) ctx.lineTo(x, y);
				else ctx.moveTo(x, y);
				connect = true;
			}
		}
		ctx.stroke();
	}
	function project() {
		const key = [lon, lat, zoom, w, h, S.country, peek].join('/');
		if (painted === key) return;
		painted = key;
		ctx.clearRect(0, 0, w, h);
		if (!planet) {
			ctx.fillStyle = '#0a1a2a';
			ctx.beginPath();
			ctx.arc(camera.x, camera.y, camera.radius, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = '#6b869b88';
			ctx.lineWidth = 0.6;
			for (const number of geog.keys()) outline(number);
		}
		ctx.strokeStyle = '#ffcb7caa';
		ctx.lineWidth = 0.8;
		outline(current().num);
		for (const mark of pins) {
			const [x, y, z] = camera.project(...mark.position);
			mark.x = x;
			mark.y = y;
			mark.visible = z > 0.05;
			if (!mark.visible) continue;
			const active = mark.i === S.country;
			ctx.fillStyle = active ? '#ffe6b0' : '#b8e4ed';
			ctx.strokeStyle = active ? '#f7bd78' : '#122333';
			ctx.beginPath();
			ctx.arc(x, y, active ? 5.5 : 3, 0, Math.PI * 2);
			ctx.lineWidth = active ? 1 : 1.5;
			ctx.stroke();
			if (active) {
				ctx.beginPath();
				ctx.arc(x, y, 2.4, 0, Math.PI * 2);
			}
			ctx.fill();
		}
		const { x, y, visible } = pins[S.country];
		const name = current().name[S.zh ? 1 : 0];
		big.textContent = name;
		const gap = w < 360 ? 29 : w < 550 ? 43 : 60;
		const width = name.length * (S.zh ? 14 : 8) + 24;
		const score = (side) => {
			const end = x + side * (gap + width);
			if ((y < 110 && Math.max(x, end) > w - 136) || end < 5 || end > w - 5) return Infinity;
			return pins.filter(
				(pin) =>
					pin.visible && side * (pin.x - x) > gap - 12 && side * (pin.x - x) < gap + width + 10 && Math.abs(y - pin.y) < 27,
			).length;
		};
		const west = score(-1) < score(1);
		big.hidden =
			!visible || peek !== null || y < 72 || y > h - 49 || x < 6 || x > w - 6 || !Number.isFinite(score(west ? -1 : 1));
		big.classList.toggle('west', west);
		big.style.setProperty('--leader', gap + 'px');
		big.style.left = x + (west ? -gap : gap) + 'px';
		big.style.top = y + 'px';
		small.hidden = peek === null;
		if (peek !== null) {
			small.textContent = sample.countries[peek].name[S.zh ? 1 : 0];
			small.style.left = cap(pins[peek].x, 63, w - 63) + 'px';
			small.style.top = cap(pins[peek].y - 30, 20, h - 10) + 'px';
		}
	}
	function nearest(x, y) {
		let found = null,
			r = 18;
		for (const m of pins) {
			if (!m.visible) continue;
			const d = Math.hypot(m.x - x, m.y - y);
			if (d < r) {
				r = d;
				found = m.i;
			}
		}
		return found;
	}
	return {
		external: true,
		size,
		focus,
		update,
		project,
		reset: () => focus(true),
		zoom: (d) => {
			targetZoom = cap(targetZoom + d * 0.24, 0.83, 2.6);
		},
		hover: (x, y) => {
			const near = nearest(x, y);
			if (near !== peek) {
				peek = near;
				request();
			}
		},
		pick: (x, y) => {
			const id = nearest(x, y);
			if (id !== null) change('country', id);
		},
		leave: () => {
			peek = null;
			request();
		},
		drag: (dx, dy) => {
			peek = null;
			lon = targetLon = lon - (((dx * w) / h) * 140) / zoom;
			lat = targetLat = cap(lat + (dy * 145) / zoom, -82, 82);
		},
		dispose: () => {
			delete stage.dataset.basemap;
			planet?.destroy();
		},
	};
}
