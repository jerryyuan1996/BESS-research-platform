import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

// The rail owns its own clock. Neither a frame nor a loop calls select();
// only a deliberate user action can target a market or update the URL.
export function marketTicker(hero, rows, select, preview, signal) {
	const rail = hero.querySelector('.orbit-rail');
	const track = h('div', { class: 'orbit-track' });
	const strip = h('div', {
		class: 'orbit-ticker',
		role: 'group',
		'aria-label': L(['Market previews', '市场预览']),
	}, track);
	rail.prepend(strip);
	let motion, paused = true, hovering = false;
	// The first full card is already visible below. Queue the subsequent
	// markets, then recycle each button without cloning controls or tab stops.
	for (const row of [...rows.slice(1), rows[0]]) {
		track.append(h('button', {
			type: 'button',
			'data-preview-market': row.id,
			tabindex: -1,
			onclick: () => select(row),
		}, L(row.name)));
	}
	function sync() {
		if (!motion || signal.aborted) return;
		if (paused || hovering || document.hidden || document.querySelector('dialog[open]') ||
			hero.matches('.is-opening, .is-immersive') || rail.querySelector(':focus-visible')) motion.pause();
		else motion.play();
	}
	function advance() {
		const first = track.firstElementChild;
		const width = first.getBoundingClientRect().width;
		// Hidden during immersive view. Re-measure when the rail returns.
		if (!width || signal.aborted) return;
		motion = track.animate([{ transform: 'none' }, { transform: 'translateX(-' + width + 'px)' }], {
			duration: width / 28 * 1000,
			easing: 'linear',
			fill: 'forwards',
		});
		motion.onfinish = () => {
			if (signal.aborted) return;
			motion.cancel();
			track.append(first);
			preview(rows.find(r => r.id === first.dataset.previewMarket));
			advance();
		};
		sync();
	}
	const resize = new ResizeObserver(() => {
		motion?.cancel();
		advance();
	});
	resize.observe(strip);
	const ui = new MutationObserver(sync);
	ui.observe(hero, { attributes: true, attributeFilter: ['class'] });
	ui.observe(hero.closest('.ix-app'), { subtree: true, attributes: true, attributeFilter: ['open'] });
	rail.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; sync(); }, { signal });
	rail.addEventListener('pointerleave', () => { hovering = false; sync(); }, { signal });
	rail.addEventListener('focusin', sync, { signal });
	rail.addEventListener('focusout', () => queueMicrotask(sync), { signal });
	document.addEventListener('visibilitychange', sync, { signal });
	signal.addEventListener('abort', () => {
		motion?.cancel();
		resize.disconnect();
		ui.disconnect();
	}, { once: true });
	return (stop) => { paused = stop; sync(); };
}
