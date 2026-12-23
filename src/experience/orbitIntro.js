import { L } from '../app/i18n.js';
import { h } from '../utils/dom.js';
import { soundtrack } from './orbitScore.js';

const fade = (t, a, b) => {
	const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
	return u * u * (3 - 2 * u);
};
const glide = (t, a, b) => {
	const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
	return x * x * x * (x * (6 * x - 15) + 10);
};
const mix = (a, b, t) => a + (b - a) * t;
const cues = [
	['.orbit-dateline', 4.64, 6.2],
	['.orbit-title h1', 4.95, 6.72],
	['.orbit-deck', 5.56, 6.98],
	['.orbit-actions', 5.94, 7.35],
	['.ix-header', 5.85, 7.35],
	['.orbit-snapshot', 6.32, 7.69],
	['.orbit-navigation', 6.32, 7.69],
	['.orbit-replay', 6.32, 7.69],
	['.orbit-rail', 6.61, 7.8],
	['.fund-check-header', 6.68, 7.68],
	['.fund-identity', 6.75, 7.91],
	['.fund-key>div:nth-child(1)', 6.91, 8.14],
	['.fund-key>div:nth-child(2)', 7.16, 8.45],
	['.fund-key>div:nth-child(3)', 7.45, 8.85],
	['.orbit-pins', 7.34, 8.69],
];

// The night atlas renders both the introduction and the live view. The
// optional audio clock also drives the pan and the three return disclosures.
export function opening(hero, world, reset, invalidate, signal) {
	const app = hero.closest('.ix-app');
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const header = app.querySelector('.ix-header');
	const button = (id, label) => h('button', { id, type: 'button' }, L(label));
	const start = button('play-score', ['Play with music', '播放有声开场']);
	const quiet = button('play-silent', ['Play silently', '静音播放']);
	const skip = button('skip-opening', ['Skip intro', '跳过开场']);
	// Muting must not depend on how quickly a frame renders. Keep the same
	// button in the toolbar from the first audio frame through the final fade.
	const mute = hero.querySelector('[data-sound]');
	mute.id = 'playing-sound';
	const listen = h('div', { class: 'orbit-listen' }, start, quiet);
	const hud = h(
		'div',
		{ class: 'orbit-intro' },
		listen,
		skip,
		h('div', { id: 'audio-notice', hidden: '', role: 'status' }),
	);
	hero.append(hud);
	const audio = soundtrack(hero, signal);
	const replay = hero.querySelector('.orbit-replay');
	const map = hero.querySelector('.orbit-map');
	const groups = [header, ...hero.querySelectorAll('.orbit-title,.orbit-navigation,.orbit-rail,.orbit-pins')];
	let playing = false,
		phase = 'end',
		last,
		elapsed = 0,
		version = 0,
		restore = false,
		lines = [];
	const enable = (yes) =>
		groups.forEach((el) => {
			el.inert = !yes;
		});
	function paint(t) {
		for (const [node, a, b] of lines) node.style.opacity = String(fade(t, a, b));
		skip.style.opacity = String(0.78 * (1 - fade(t, 4.75, 5.76)));
		skip.hidden = t >= 5.76;
		if (t >= 6.25 && header.inert) enable(true);
	}
	function finish(natural = false) {
		if (!playing) return;
		playing = false;
		phase = 'end';
		version++;
		if (natural !== true) audio.stop();
		for (const [node] of lines) node.style.removeProperty('opacity');
		map.style.removeProperty('opacity');
		hero.classList.remove('is-opening', 'is-waiting', 'is-arming');
		hud.hidden = true;
		mute.hidden = false;
		replay.inert = false;
		enable(true);
		if (restore && document.activeElement !== mute) replay.focus({ preventScroll: true });
		invalidate();
	}
	function prepare(initial) {
		playing = true;
		phase = initial ? 'poster' : 'arming';
		elapsed = 0;
		last = null;
		hero.classList.add('is-opening');
		hero.classList.toggle('is-waiting', initial);
		hud.hidden = false;
		mute.hidden = true;
		replay.inert = true;
		listen.hidden = !initial;
		listen.inert = false;
		lines = cues.map(([s, a, b]) => [app.querySelector(s), a, b]).filter(([node]) => node);
		enable(false);
		paint(0);
		map.style.opacity = initial ? '1' : '0';
		window.scrollTo({ top: 0, behavior: 'instant' });
		invalidate();
	}
	async function launch(silent) {
		const token = ++version;
		const first = phase === 'poster';
		phase = 'arming';
		listen.inert = true;
		hero.classList.add('is-arming');
		map.style.opacity = '0';
		await Promise.all([audio.prepare(silent), first ? new Promise((r) => setTimeout(r, 330)) : null]);
		if (signal.aborted || version !== token) return;
		phase = 'ready';
		listen.hidden = true;
		hero.classList.remove('is-waiting', 'is-arming');
		invalidate();
	}
	function frame(now, ready, w, height, area, clock) {
		if (!playing) return null;
		if (phase === 'ready' && ready) {
			phase = 'running';
			mute.hidden = false;
			audio.begin();
		}
		if (phase === 'running') {
			elapsed = audio.elapsed() ?? elapsed + (last == null ? 0 : Math.min(0.2, (now - last) / 1000));
			last = now;
			if (elapsed >= 8.85) {
				finish(true);
				return null;
			}
			paint(elapsed);
			map.style.opacity = String(0.055 + 0.945 * fade(elapsed, 0, 1.85));
		}
		const t = elapsed;
		// Keep the opening screen alive without starting the soundtrack. The
		// fade to black resets the camera for the scored sequence.
		const drift = phase === 'poster' || phase === 'arming' ? clock * 1.6 : 0;
		height = Math.min(height, window.innerHeight);
		const turn = Math.max(0, 1 - (Math.min(t, 3.7) + 3.65 * integral(t)) / 5.525);
		const x = glide(t, 2.45, 7.08),
			y = glide(t, 2.09, 6.84),
			z = glide(t, 1.84, 6.98);
		const width = mix(w, area.width, z),
			h = mix(height, area.height, z);
		return {
			view: { ...world, lon: world.lon + 17.4 * turn + drift, lat: world.lat + 2.8 * (1 - y) },
			area: {
				width,
				height: h,
				left: mix(w / 2, area.left + area.width / 2, x) - width / 2,
				top: mix(height * 0.48, area.top + area.height / 2, y) - h / 2,
			},
		};
	}
	function integral(t) {
		const q = Math.max(0, Math.min(1, (t - 3.7) / 3.65));
		return q - q ** 3 + 0.5 * q ** 4;
	}
	start.onclick = () => launch(false);
	quiet.onclick = () => launch(true);
	replay.onclick = () => {
		if (playing) return;
		restore = true;
		reset();
		prepare(false);
		launch();
		skip.focus({ preventScroll: true });
	};
	skip.onclick = finish;
	hero.addEventListener(
		'click',
		(e) => {
			if (e.target.closest('[data-sound]')) audio.toggle();
		},
		{ signal },
	);
	window.addEventListener(
		'keydown',
		(e) => {
			if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('dialog,input,select,textarea')) return;
			if (e.key.toLowerCase() === 'm' && phase !== 'poster' && !e.repeat) {
				audio.toggle();
				return;
			}
			if (!playing) return;
			if (e.key === 'Escape') {
				e.preventDefault();
				finish();
			}
			if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button,a')) {
				e.preventDefault();
				if (phase === 'poster') launch(false);
				else finish();
			}
		},
		{ signal },
	);
	document.addEventListener(
		'pointerdown',
		(e) => {
			if (playing && elapsed > 4.5 && !e.target.closest('.orbit-intro,[data-sound]')) finish();
		},
		{ signal, capture: true },
	);
	window.addEventListener(
		'wheel',
		(e) => {
			if (playing && Math.abs(e.deltaY) > 2) finish();
		},
		{ signal, passive: true },
	);
	document.addEventListener(
		'visibilitychange',
		() => {
			last = null;
			audio.visibility();
			if (!document.hidden) invalidate();
		},
		{ signal },
	);
	reduced.addEventListener(
		'change',
		() => {
			if (reduced.matches) finish();
		},
		{ signal },
	);
	audio.drawButtons();
	hud.hidden = true;
	if (hero.classList.contains('is-opening')) prepare(true);
	return { frame, finish, active: () => playing, running: () => phase === 'running', waiting: () => phase === 'poster' };
}
