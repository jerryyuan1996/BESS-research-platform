import { h } from '../utils/dom.js';
import { app } from '../app/state.js';
import { L } from '../app/i18n.js';
import { ORBIT_ROWS } from './orbitRows.js';
import { positions } from './orbitPositions.js';
import { network } from './lineLight.js';
import { orbitalFrame as frame, makePlanet } from './planet.js';
import { outlinePlanet } from './orbitOutline.js';
import { opening } from './orbitIntro.js';
import { placePins, pinText } from './orbitLabels.js';
import { cities, researchCities } from './orbitCities.js';
import { marketTicker } from './orbitTicker.js';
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

function marketDirectory(hero, browse, select, labels, catalog) {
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
		[['Europe', '欧洲'], 'it fi de pl gb ie es ro nl gr pt', 'europe'],
		[['North America', '北美洲'], 'caiso ercot pjm ca_on'],
		[['South America', '南美洲'], 'cl'],
		[['Asia Pacific & Middle East', '亚太及中东'], 'wa nem jp_tokyo jp_kyushu jp_hokkaido sa', 'apac'],
	];
	const render = () => {
		const query = search.value.trim().toLowerCase();
		list.replaceChildren();
		for (const [region, ids, code] of regions) {
			const rows = ids
				.split(' ')
				.map((id) => catalog.find((r) => r.id === id))
				.concat(catalog.filter((r) => r.researchOnly && r.region === code))
				.filter((r) => r && [...region, ...r.name, r.id, r.slug, ...r.interest, ...(labels[r.call] || []), r.currency]
					.join(' ').toLowerCase().includes(query));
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
						h('small', {}, L(row.interest), ' · ', row.researchOnly ? row.currency : L(labels[row.call]), '  ↗'),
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

export function mountOrbit({ stage, map, browse, foot, select, preview, labels, rows, hero }) {
	marketDirectory(hero, browse, select, labels, rows);
	const lang = app.lang;
	const projection = h('div', { class: 'orbit-projection' });
	projection.setAttribute('role', 'img');
	const nightLabel = L(['Satellite composite of Earth at night. Lighting is illustrative.', '卫星夜光合成图，明暗变化为示意。']);
	projection.setAttribute('aria-label', nightLabel);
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
	const events = new AbortController();
	const pauseTicker = marketTicker(hero, rows, select, preview, events.signal);
	let intro,
		marks = true,
		zoom = 1;
	const tools = hero.querySelector('.orbit-tools');
	function measure() {
		w = map.clientWidth;
		hgt = map.clientHeight;
		area = { width: viewport.clientWidth, height: viewport.clientHeight, top: viewport.offsetTop, left: viewport.offsetLeft };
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

	const mark = button('orbit-mark', ['Market labels', '市场标注'], {
		'aria-pressed': 'true',
		onclick: () => {
			if (focused) showCities = !showCities;
			else marks = !marks;
			mark.setAttribute('aria-pressed', String(focused ? showCities : marks));
			invalidate();
		},
	});
	function changeZoom(by) {
		if (focused || flight) return;
		zoom = clamp(zoom * by, 0.68, 1.75);
		view = { ...view, zoom };
		invalidate();
	}
	const more = button('orbit-plus', '+', { 'aria-label': L(['Zoom in', '放大']), onclick: () => changeZoom(1.17) });
	const less = button('orbit-minus', '−', { 'aria-label': L(['Zoom out', '缩小']), onclick: () => changeZoom(1 / 1.17) });
	const expand = button('orbit-expand', '⛶', { onclick: () => immersive(!hero.classList.contains('is-immersive')) });
	function immersive(yes) {
		hero.classList.toggle('is-immersive', yes);
		expand.setAttribute('aria-pressed', String(yes));
		expand.setAttribute('aria-label', L(yes ? ['Exit immersive view', '退出沉浸模式'] : ['Immersive view', '沉浸模式']));
		expand.title = expand.getAttribute('aria-label');
		if (yes) window.scrollTo({ top: 0, behavior: 'instant' });
		if (intro) invalidate();
	}
	immersive(false);
	window.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && !hero.querySelector('dialog[open]') && hero.classList.contains('is-immersive'))
				immersive(false);
			if (
				intro?.active() ||
				!hero.isConnected ||
				document.querySelector('dialog[open]') ||
				e.target.closest?.('input,select,textarea')
			)
				return;
			if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
				e.preventDefault();
				hero.querySelectorAll('.focus-step')[e.key === 'ArrowRight' ? 1 : 0].click();
			}
		},
		{ signal: events.signal },
	);
	const pins = rows.map((row) => {
		const name = L(row.name);
		const pin = button('orbit-pin', '', {
			'data-orbit-pin': row.id,
			'aria-label': name,
			title: name,
			onclick: () => select(row),
		});
		const label = h('span', {}, pinText(row));
		pin.append(label);
		return { id: row.id, pin, label, p: row.position || positions[row.id] };
	});
	const targets = h(
		'div',
		{ class: 'orbit-pins' },
		pins.map((p) => p.pin),
	);
	const cityLayer = h('div', { class: 'orbit-cities', hidden: '' });
	let cityPins = [], showCities = true;
	map.append(projection, overlay, sparks, targets, cityLayer);
	targets.addEventListener('focusout', invalidate);
	targets.addEventListener('pointerout', invalidate);
	tools.append(h('div', { class: 'orbit-navigation' }, level, mark, less, more, reset, pause, expand));
	function state() {
		pauseTicker(stop);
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
		for (const p of [...pins, ...cityPins]) p.width = 0;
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
		clearTimeout(loading);
		events.abort();
		resize.disconnect();
		watch.disconnect();
		life.disconnect();
		cancelAnimationFrame(raf);
		media.removeEventListener('change', reduce);
		document.removeEventListener('visibilitychange', invalidate);
		planet?.destroy();
	});
	life.observe(hero.closest('.ix-app') || document.body, { childList: true });
	// Slow image downloads must not leave the opening or the markets blank.
	// A late photo takes over at the current orientation, even during a zoom.
	function outline() {
		if (!alive || planet) return;
		planet = outlinePlanet(projection, invalidate);
		projection.setAttribute('aria-label', L(['Globe with geographic grid', '经纬网地球仪']));
		invalidate();
	}
	const loading = setTimeout(outline, 1500);
	function loadRegion(row) {
		// Research in Europe shares the existing night-light tile. New Zealand
		// falls outside all regional crops and uses the global composite.
		if (row && (!row.researchOnly || row.region === 'europe')) planet?.region(row.id);
	}
	makePlanet(projection, invalidate)
		.then((p) => {
			if (!alive) {
				p?.destroy();
				return;
			}
			if (!p) return;
			planet?.destroy();
			planet = p;
			projection.setAttribute('aria-label', nightLabel);
			loadRegion(focused);
			invalidate();
		})
		.catch(outline)
		.finally(() => clearTimeout(loading));
	function target(row) {
		if (!row) return { ...world, lon: shortest(view.lon, world.lon) };
		const { lon, lat, span } = row.position || positions[row.id];
		const radius = frame(world, w, hgt, area).radius;
		const extent = Math.min(area.width * 0.97, area.height * (area.width < 560 ? 0.75 : 0.85));
		return { lon: shortest(view.lon, lon), lat, zoom: extent / (((span * Math.PI) / 180) * radius) };
	}
	// World rotation has its own clock. A market preview never steers the globe.
	function canSpin() {
		return planet && !stop && !focused && !flight && !drag &&
			(intro?.waiting() || (!intro?.active() && !targets.matches(':hover, :focus-within')));
	}
	function tick(now) {
		raf = 0;
		if (!alive || !visible || !w || !hgt || document.hidden) return;
		const active = !!(flight || drag || intro?.running());
		const circulating = !!(focused && grid && !stop && !flight && !sparks.hidden);
		const spinning = canSpin();
		const animated = circulating || spinning;
		if (!dirty && !active && (!animated || now - last < (spinning && planet.cpu ? 165 : 32))) {
			if (animated) schedule();
			return;
		}
		const dt = Math.min(0.18, (now - last) / 1000);
		last = now;
		if (!stop) clock += dt;
		const shot = intro?.frame(now, !!planet, w, hgt, area, clock);
		if (!shot && spinning) view.lon = ((view.lon + dt * 1.6 + 540) % 360) - 180;
		if (!shot && flight) {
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
		}
		const cam = frame(shot?.view || view, w, hgt, shot?.area || area);
		if (!focused || dirty || active) planet?.draw(cam, clock, !!flight || !!drag || (!!shot && intro.running()));
		const refreshLabels = dirty || active;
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
		targets.hidden = !!(focused || flight || !planet || !marks);
		if (!targets.hidden) placePins(pins, cam);
		cityLayer.hidden = !focused || !!flight || !showCities || !!shot;
		if (!cityLayer.hidden && refreshLabels) placePins(cityPins, cam);
		if (flight || (illuminate && !stop && !sparks.hidden) || intro?.running() || canSpin()) schedule();
	}
	function showGrid(data) {
		grid = { ...data, coast: shore?.[focused.id] };
		const mapped = data.kind === 'mapped';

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
		mark.textContent = row ? L(['City labels', '城市标注']) : L(['Market labels', '市场标注']);
		mark.setAttribute('aria-label', mark.textContent);
		mark.setAttribute('aria-pressed', String(row ? showCities : marks));
		cityLayer.hidden = true;
		cityPins = (cities[row?.id] || researchCities[row?.id] || []).map(([lon, lat, en, zh]) => {
			const label = h('span', {}, L([en, zh]));
			const line = h('i', { 'aria-hidden': 'true' });
			const pin = h('div', { class: 'orbit-city', 'data-orbit-city': en }, line, label);
			return { id: en, pin, label, line, p: { lon, lat } };
		});
		cityLayer.replaceChildren(...cityPins.map(c => c.pin));
		zoom = 1;
		map.classList.remove('satellite-only');
		sparks.hidden = overlay.hidden = false;
		grid = null;
		level.hidden = true;
		drag = null;
		foot.replaceChildren();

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
		loadRegion(row);
		if (row.researchOnly) {
			sparks.hidden = overlay.hidden = true;
			foot.textContent = L(['City landmarks only. Grid lines are not mapped.', '地图仅标注主要城市，暂未绘制输电线路。']);
			return;
		}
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
		if (intro?.active() || focused || flight || e.button !== 0 || e.target.closest('button')) return;
		drag = { x: e.clientX, y: e.clientY, id: e.pointerId, from: view };
		map.setPointerCapture(e.pointerId);
	});
	map.addEventListener('pointermove', (e) => {
		if (drag?.id !== e.pointerId) return;
		const factor = 115 / Math.min(w, hgt);
		view = {
			lon: drag.from.lon - (e.clientX - drag.x) * factor,
			lat: clamp(drag.from.lat + (e.clientY - drag.y) * factor, -79, 79),
			zoom,
		};
		invalidate();
	});
	map.addEventListener('lostpointercapture', () => {
		drag = null;
		invalidate();
	});
	intro = opening(
		hero,
		world,
		() => {
			if (focused) select(rows[0], false);
			flight = null;
			view = { ...world };
			zoom = 1;
			drag = null;
			immersive(false);
		},
		invalidate,
		events.signal,
	);
	invalidate();
	return { focus };
}
