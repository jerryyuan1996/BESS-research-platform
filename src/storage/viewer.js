import * as T from 'three';
import { sample } from './sample.js';
import { station } from './station.js';
import { surface } from './surface.js';
import { atlas } from './atlas.js';
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export function viewer(S, change, dialog, cancel) {
	const canvas = document.querySelector('#webgl'),
		holder = canvas.parentElement,
		labels = document.querySelector('#pins');
	const ctx = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
	if (!ctx) return null;
	const renderer = new T.WebGLRenderer({ canvas, context: ctx, antialias: true, alpha: true });
	renderer.setClearColor(0x000000, 0);
	renderer.shadowMap.type = T.PCFSoftShadowMap;
	renderer.shadowMap.autoUpdate = false;
	let current,
		rect,
		last = 0,
		raf = 0,
		w = 0,
		h = 0,
		dirty = true,
		pointer = null,
		shown = true;
	function pin(klass = '') {
		const e = document.createElement('div');
		e.className = 'pin ' + klass;
		labels.append(e);
		return e;
	}
	const vec = new T.Vector3();
	function xy(v) {
		vec.copy(v).project(current.camera);
		return [((vec.x + 1) * w) / 2, ((1 - vec.y) * h) / 2];
	}
	function place(el, pos, offset = 0, border = 14) {
		const [x, y] = xy(pos);
		el.hidden = x < -2 || x > w + 2 || y < 0 || y > h;
		el.style.left = clamp(x, border, w - border) + 'px';
		el.style.top = clamp(y + offset, 19, h - 8) + 'px';
	}
	function size() {
		if (!current) return;
		rect = canvas.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		w = rect.width;
		h = rect.height;
		renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.65));
		renderer.setSize(w, h, false);
		current.size(w, h);
		request();
	}
	function request() {
		dirty = true;
		if (!raf && shown && !document.hidden && current) raf = requestAnimationFrame(frame);
	}
	function frame(t) {
		raf = 0;
		if (!current || !shown || document.hidden || dialog.open) return;
		const dt = Math.min((t - last) * 0.001, 0.09);
		if (!dirty && dt < 1 / 34) {
			raf = requestAnimationFrame(frame);
			return;
		}
		last = t;
		const again = current.update(t * 0.001, dt);
		current.camera.updateMatrixWorld();
		current.project?.();
		if (!current.external) renderer.render(current.scene, current.camera);
		dirty = false;
		if (again) raf = requestAnimationFrame(frame);
	}
	function clear() {
		cancelAnimationFrame(raf);
		raf = 0;
		pointer = null;
		labels.replaceChildren();
		if (!current) return;
		const seen = new Set();
		current.scene.traverse((o) => {
			for (const item of [o.geometry, o.material, o.material?.map, o.shadow, o.isInstancedMesh ? o : null])
				if (item && !seen.has(item)) {
					item.dispose?.();
					seen.add(item);
				}
		});
		current.dispose?.();
		current = null;
		renderer.renderLists.dispose();
	}
	function open() {
		clear();
		canvas.hidden = !S.three;
		if (!S.three) return;
		if (S.tab === 2) renderer.clear();
		if (S.tab === 2 && !sample.map) {
			holder.setAttribute('aria-busy', 'true');
			import('./map.js')
				.then((map) => {
					sample.map = map;
					if (S.three && S.tab === 2) open();
				})
				.catch(() => {
					if (S.three && S.tab === 2) cancel();
				})
				.finally(() => holder.removeAttribute('aria-busy'));
			return;
		}
		renderer.shadowMap.enabled = S.tab === 0 || S.tab === 3;
		renderer.shadowMap.needsUpdate = true;
		const scene = new T.Scene(),
			camera = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 120);
		current = {
			scene,
			camera,
			...[station, surface, atlas, station][S.tab]({ scene, camera, S, change, pin, place, xy, holder, request, renderer }),
		};
		size();
	}
	function rel(e) {
		const r = canvas.getBoundingClientRect();
		return [e.clientX - r.left, e.clientY - r.top];
	}
	canvas.addEventListener('pointerdown', (e) => {
		if (pointer || e.button !== 0 || !current) return;
		pointer = { x: e.clientX, y: e.clientY, id: e.pointerId, drag: false };
		canvas.setPointerCapture(e.pointerId);
	});
	canvas.addEventListener('pointermove', (e) => {
		if (!current) return;
		if (!pointer) {
			if (e.pointerType === 'mouse') current.hover?.(...rel(e));
			return;
		}
		if (e.pointerId !== pointer.id) return;
		const dx = e.clientX - pointer.x,
			dy = e.clientY - pointer.y;
		if (!pointer.drag && Math.abs(dx) + Math.abs(dy) < 4) return;
		pointer.drag = true;
		current.drag(dx / w, dy / h);
		request();
		pointer.x = e.clientX;
		pointer.y = e.clientY;
	});
	canvas.addEventListener('pointerup', (e) => {
		if (e.pointerId !== pointer?.id) return;
		if (!pointer.drag) current?.pick?.(...rel(e));
		pointer = null;
		request();
	});
	canvas.addEventListener('lostpointercapture', () => {
		pointer = null;
	});
	canvas.addEventListener('pointerleave', () => current?.leave?.());
	holder.addEventListener('keydown', (e) => {
		if (!current || e.target !== holder) return;
		if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
			e.preventDefault();
			current.drag(
				e.key === 'ArrowLeft' ? -0.045 : e.key === 'ArrowRight' ? 0.045 : 0,
				e.key === 'ArrowUp' ? -0.05 : e.key === 'ArrowDown' ? 0.05 : 0,
			);
			request();
		}
	});
	canvas.addEventListener('webglcontextlost', (e) => {
		e.preventDefault();
		clear();
		cancel();
	});
	new ResizeObserver(size).observe(holder);
	// A paused simulation still needs one redraw when its lighting changes.
	new MutationObserver(request).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	new IntersectionObserver((entries) => {
		shown = entries[0].isIntersecting;
		if (shown) request();
	}).observe(holder);
	document.addEventListener('visibilitychange', request);
	return {
		open,
		request,
		reset: () => {
			current?.reset();
			request();
		},
		focus: () => {
			current?.focus?.();
			request();
		},
		zoom: (delta) => {
			current?.zoom?.(delta);
			request();
		},
	};
}
