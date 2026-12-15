import { h } from '../utils/dom.js';
import { app } from '../app/state.js';
import { L } from '../app/i18n.js';
import { ORBIT_ROWS } from './orbitRows.js';
import { positions } from './orbitPositions.js';
import { network } from './lineLight.js';
import { orbitalFrame as frame, makePlanet } from './planet.js';
export { ORBIT_ROWS };

const world = { lon: 30, lat: 31, zoom: 1 };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const smooth = (t) => {
	t = clamp(t, 0, 1);
	return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const shortest = (a, b) => a + ((((b - a) % 360) + 540) % 360) - 180;
const button = (cls, label, attrs = {}) => h('button', { class: cls, type: 'button', ...attrs }, L(label));
const source = (url, name) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name, ' ↗');

function marketDirectory(hero, browse, select, labels) {
	const close = button('orbit-close', '×', { 'aria-label': L(['Close', '关闭']), onclick: () => dialog.close() });
	const search = h('input', {
		type: 'search',
		placeholder: L(['Find a market or grid', '搜索国家、市场或电网']),
		'aria-label': L(['Find a market', '查找市场']),
	});
	const list = h('div', { class: 'orbit-results' });
	const dialog = h(
		'dialog',
		{ class: 'orbit-directory', 'aria-labelledby': 'orbit-dir-title' },
		h('div', { class: 'orbit-kicker' }, h('h2', { id: 'orbit-dir-title' }, L(['All markets', '全部市场'])), close),
		search,
		list,
	);
	const regions = [
		[['Europe', '欧洲'], 'it fi de pl gb ie es ro'],
		[['North America', '北美洲'], 'caiso ercot pjm ca_on'],
		[['Asia Pacific & Middle East', '亚太及中东'], 'wa nem jp_tokyo jp_kyushu jp_hokkaido sa'],
	];
	const render = () => {
		const query = search.value.trim().toLowerCase();
		list.replaceChildren();
		for (const [region, ids] of regions) {
			const rows = ids
				.split(' ')
				.map((id) => ORBIT_ROWS.find((r) => r.id === id))
				.filter(
					(r) => r && [...region, ...r.name, r.id, r.slug, ...labels[r.call]].join(' ').toLowerCase().includes(query),
				);
			if (!rows.length) continue;
			list.append(h('h3', {}, L(region)));
			for (const row of rows) {
				list.append(
					h(
						'button',
						{
							type: 'button',
							'data-orbit-market': row.id,
							onclick: () => {
								dialog.close();
								select(row);
							},
						},
						h('span', {}, L(row.name)),
						h('small', {}, L(labels[row.call]), '  ↗'),
					),
				);
			}
		}
		if (!list.children.length) list.append(h('p', {}, L(['No matching market', '没有匹配的市场'])));
	};
	hero.append(dialog);
	browse.disabled = false;
	browse.onclick = () => {
		search.value = '';
		render();
		dialog.showModal();
		list.scrollTop = 0;
		search.focus({ preventScroll: true });
	};
	search.addEventListener('input', render);
	dialog.addEventListener('click', (e) => {
		if (e.target === dialog) {
			const b = dialog.getBoundingClientRect();
			if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
		}
	});
}

export function mountOrbit({ stage, map, browse, foot, select, labels, rows, hero }) {
	marketDirectory(hero, browse, select, labels);
	const lang = app.lang;
	const projection = h('div', { class: 'orbit-projection' });
	projection.setAttribute('role', 'img');
	projection.setAttribute(
		'aria-label',
		L(['Satellite composite of Earth at night. Lighting is illustrative.', '卫星夜光合成图，明暗变化为示意。']),
	);
	const overlay = h('canvas', { class: 'orbit-overlay', 'aria-hidden': 'true' });
	const sparks = h('canvas', { class: 'orbit-overlay orbit-flow', 'aria-hidden': 'true' });
	const layer = sparks.getContext('2d');
	let illuminate;
	const ctx = overlay.getContext('2d');
	const media = matchMedia('(prefers-reduced-motion: reduce)');
	let stop = media.matches,
		visible = true,
		view = { ...world },
		flight = null,
		planet,
		drag,
		focused,
		grid;
	let raf,
		alive = true,
		dirty = true,
		last = 0,
		clock = 0,
		request = 0,
		shore,
		coastRequest;
	let w, hgt, area;
	const viewport = stage.querySelector('.orbit-window');
	const reading = hero.querySelector('.orbit-grid-reading');
	function measure() {
		w = map.clientWidth;
		hgt = map.clientHeight;
		area = { width: viewport.clientWidth, height: viewport.clientHeight, top: viewport.offsetTop };
	}
	const level = button('orbit-level', '', { hidden: '', onclick: () => changeLevel() });
	const pause = button('orbit-pause', '', {
		onclick: () => {
			stop = !stop;
			state();
			invalidate();
		},
	});
	const reset = button('orbit-global', ['Global view', '全球视角'], { onclick: () => select(rows[0], false) });
	reset.setAttribute('aria-label', reset.textContent);
	const hint = h(
		'span',
		{ class: 'orbit-hint' },
		L(['Drag to rotate  ·  Select a market to zoom', '拖动旋转地球  ·  选择市场放大']),
	);
	const tools = h('div', { class: 'orbit-tools' }, level, reset, pause);
	const credit = h(
		'div',
		{ class: 'orbit-credit' },
		source('https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/', 'NASA  ·  Black Marble 2016'),
		h('span', {}, L(['Illustrative lighting', '灯光动效为示意'])),
	);
	const pins = ORBIT_ROWS.map((row) => {
		const lead = rows.some((r) => r.id === row.id);
		const pin = button('orbit-pin' + (lead ? ' is-lead' : ''), '', {
			'data-orbit-pin': row.id,
			'aria-label': L(row.name),
			title: L(row.name),
			onclick: () => select(row),
		});
		if (lead) pin.append(h('span', {}, L(row.name).split(' — ')[0]));
		return { pin, p: positions[row.id], lead };
	});
	const targets = h(
		'div',
		{ class: 'orbit-pins' },
		pins.map((p) => p.pin),
	);
	map.append(projection, overlay, sparks, targets);
	targets.addEventListener('focusout', invalidate);
	targets.addEventListener('pointerout', invalidate);
	stage.append(tools, hint, credit);
	function state() {
		pause.textContent = L(stop ? ['Play', '播放'] : ['Pause', '暂停']);
		pause.setAttribute('aria-pressed', String(stop));
		pause.setAttribute('aria-label', pause.textContent);
		pause.dataset.paused = String(stop);
	}
	state();
	const reduce = () => {
		stop = media.matches;
		state();
		if (stop && flight) {
			view = flight.end;
			flight = null;
		}
		invalidate();
	};
	media.addEventListener('change', reduce);
	const schedule = () => {
		if (alive && visible && !document.hidden && !raf) raf = requestAnimationFrame(tick);
	};
	function invalidate() {
		dirty = true;
		schedule();
	}
	const resize = new ResizeObserver(() => {
		measure();
		if (!w || !hgt) return;
		const dpr = Math.min(2, 2800 / w);
		overlay.width = Math.round(w * dpr);
		overlay.height = Math.round(hgt * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		sparks.width = overlay.width;
		sparks.height = overlay.height;
		layer.setTransform(dpr, 0, 0, dpr, 0, 0);
		if (flight) flight.end = target(focused);
		else if (focused) view = target(focused);
		invalidate();
	});
	resize.observe(map);
	resize.observe(viewport);
	const watch = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible) invalidate();
	});
	watch.observe(stage);
	document.addEventListener('visibilitychange', invalidate);
	const life = new MutationObserver(() => {
		if (hero.isConnected) return;
		alive = false;
		resize.disconnect();
		watch.disconnect();
		life.disconnect();
		cancelAnimationFrame(raf);
		media.removeEventListener('change', reduce);
		document.removeEventListener('visibilitychange', invalidate);
		planet?.destroy();
	});
	life.observe(hero.closest('.ix-app') || document.body, { childList: true });
	makePlanet(projection, invalidate)
		.then((p) => {
			if (!alive) {
				p?.destroy();
				return;
			}
			planet = p;
			if (focused) planet?.region(focused.id);
			invalidate();
		})
		.catch(() => {
			projection.dataset.projection = 'missing';
			hint.textContent = L(['Night imagery unavailable', '夜光底图暂时不可用']);
		});
	function target(row) {
		if (!row) return { ...world, lon: shortest(view.lon, world.lon) };
		const { lon, lat, span } = positions[row.id];
		const radius = frame(world, w, hgt, area).radius;
		const extent = Math.min(area.width * 0.97, area.height * (area.width < 560 ? 0.75 : 0.85));
		return { lon: shortest(view.lon, lon), lat, zoom: extent / (((span * Math.PI) / 180) * radius) };
	}
	function tick(now) {
		raf = 0;
		if (!alive || !visible || !w || !hgt || document.hidden) return;
		const active = !!(flight || drag);
		const circulating = !!(focused && grid && !stop && !flight && !sparks.hidden);
		const animated =
			circulating ||
			(planet &&
				!stop &&
				!focused &&
				!drag &&
				!targets.matches(':focus-within') &&
				!targets.querySelector('button:hover'));
		if (!dirty && !active && (!animated || now - last < (circulating ? 32 : planet?.cpu ? 165 : 31))) {
			if (animated) schedule();
			return;
		}
		const dt = Math.min(0.18, (now - last) / 1000);
		last = now;
		if (!stop) clock += dt;
		if (flight) {
			const { begin, end, start, duration } = flight;
			const t = clamp((now - start) / duration, 0, 1);
			const far = begin.zoom > 1.3,
				near = end.zoom > 1.3;
			const pan = smooth((t - (far ? 0.21 : 0)) / (far && near ? 0.54 : 0.69));
			const out = smooth(t / (near ? 0.36 : 0.75)),
				into = smooth((t - (far ? 0.53 : 0.36)) / (far ? 0.47 : 0.64));
			view = {
				lon: mix(begin.lon, end.lon, pan),
				lat: mix(begin.lat, end.lat, pan),
				zoom: Math.exp((1 - out) * Math.log(begin.zoom) + into * Math.log(end.zoom)),
			};
			if (t >= 1) {
				view = end;
				flight = null;
				dirty = true;
			}
		} else if (animated && !focused) view.lon = ((view.lon + dt * 0.56 + 540) % 360) - 180;
		const cam = frame(view, w, hgt, area);
		if (!focused || dirty || active) planet?.draw(cam, clock, !!flight || !!drag);
		if (dirty) {
			ctx.clearRect(0, 0, w, hgt);
			layer.clearRect(0, 0, w, hgt);
			illuminate = focused && grid && !flight ? network(ctx, cam, grid) : null;
			map.dataset.orbit = flight ? 'moving' : focused?.id || 'world';
			dirty = false;
		}
		if (illuminate) {
			layer.clearRect(0, 0, w, hgt);
			illuminate(layer, clock);
		}
		targets.hidden = !!(focused || flight || !planet);
		if (!targets.hidden) {
			for (const { pin, p, lead } of pins) {
				const [x, y, z] = cam.project(p.lon, p.lat);
				pin.hidden = z < 0.15;
				if (!pin.hidden) {
					pin.style.transform = 'translate(' + x + 'px,' + y + 'px)';
					if (lead) pin.classList.toggle('on-left', x > area.width * 0.65);
				}
			}
		}
		if (flight || animated) schedule();
	}
	function showGrid(data) {
		grid = { ...data, coast: shore?.[focused.id] };
		const mapped = data.kind === 'mapped';
		reading.textContent = data.description;
		const toggleLayer = button('orbit-layer', '', {
			onclick: () => {
				sparks.hidden = overlay.hidden = !sparks.hidden;
				map.classList.toggle('satellite-only', sparks.hidden);
				updateLayer();
				invalidate();
			},
		});
		function updateLayer() {
			toggleLayer.textContent = L(sparks.hidden ? ['Show grid', '显示电网'] : ['Hide grid', '隐藏电网']);
			pause.hidden = sparks.hidden;
			level.hidden = sparks.hidden || !mapped || !data.detailKV;
		}
		const name = mapped ? L(['Transmission lines', '输电线路地理分布']) : L(['Schematic corridors', '电网走廊示意']);
		foot.replaceChildren(
			h(
				'div',
				{ class: 'orbit-grid-key' },
				h('b', { class: mapped ? 'mapped' : 'schematic' }, name, data.kv ? ' · ' + data.kv + ' kV+' : ''),
				source(data.url, data.source),
				data.fetchedAt ? h('span', {}, L(['Mapped ', '底图 ']) + data.fetchedAt) : null,
				source(data.review, L(['Grid review ', '资料核对 ']) + data.reviewDate),
				h('span', {}, L(['Illustrative flow', '潮流动效为示意'])),
				toggleLayer,
			),
			h('p', {}, data.description),
		);
		updateLayer();
		level.disabled = false;
		const detailed = data.detailKV === data.kv;
		level.textContent = detailed ? L(['Backbone only', '只看主干']) : L(['Add ', '叠加 ']) + data.detailKV + ' kV+';
		if (mapped) level.setAttribute('aria-pressed', String(detailed));
		invalidate();
	}
	async function changeLevel() {
		const token = ++request;
		level.disabled = true;
		const detailed = grid.detailKV !== grid.kv;
		const id = focused.id;
		const mod = await import('./orbitGrid.js');
		const data = await mod.gridFor(id, lang, globalThis.fetch, detailed);
		if (!alive || token !== request) return;
		if (data?.kind === 'mapped') showGrid(data);
		else {
			level.disabled = false;
			level.textContent = L(['Retry', '加载失败，重试']);
		}
	}
	function focus(row) {
		const token = ++request;
		focused = row;
		map.classList.remove('satellite-only');
		sparks.hidden = overlay.hidden = pause.hidden = false;
		grid = null;
		level.hidden = true;
		drag = null;
		foot.replaceChildren();
		reading.textContent = '';
		measure();
		const end = target(row);
		if (
			stop ||
			!planet ||
			!visible ||
			w === 0 ||
			hgt === 0 ||
			(view.lon === end.lon && view.lat === end.lat && end.zoom === view.zoom)
		) {
			flight = null;
			view = end;
		} else {
			flight = { begin: view, end, start: performance.now(), duration: view.zoom > 1.3 && row ? 2100 : 1590 };
		}
		invalidate();
		if (!row) return;
		planet?.region(row.id);
		foot.textContent = L(['Loading the regional grid…', '正在加载区域电网…']);
		// Optional geographic context loads once, after the first selection.
		coastRequest ??= fetch('/orbit/coast.json')
			.then((r) => r.json())
			.then((data) => {
				shore = data;
				if (grid && focused) {
					grid.coast = shore[focused.id];
					invalidate();
				}
			})
			.catch(() => {
				coastRequest = null;
			});
		import('./orbitGrid.js')
			.then((m) => m.gridFor(row.id, lang, globalThis.fetch, row.id === 'wa'))
			.then((data) => {
				if (!alive || token !== request) return;
				if (!data) throw Error('Missing layer');
				showGrid(data);
			})
			.catch(() => {
				if (token === request)
					foot.textContent = L([
						'Grid layer unavailable. Open the market for details.',
						'电网图暂时无法加载，可在市场详情中查看。',
					]);
			});
	}
	map.addEventListener('pointerdown', (e) => {
		if (focused || flight || e.button !== 0 || e.target.closest('button')) return;
		drag = { x: e.clientX, y: e.clientY, id: e.pointerId, from: view };
		map.setPointerCapture(e.pointerId);
	});
	map.addEventListener('pointermove', (e) => {
		if (drag?.id !== e.pointerId) return;
		const factor = 115 / Math.min(w, hgt);
		view = {
			lon: drag.from.lon - (e.clientX - drag.x) * factor,
			lat: clamp(drag.from.lat + (e.clientY - drag.y) * factor, -79, 79),
			zoom: 1,
		};
		invalidate();
	});
	map.addEventListener('lostpointercapture', () => {
		drag = null;
		invalidate();
	});
	invalidate();
	return { focus };
}
