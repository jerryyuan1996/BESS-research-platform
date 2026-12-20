import url from './orbit-score.mp3';
import { L } from '../app/i18n.js';

// One decoded buffer for the whole visit. Only a user gesture unlocks playback.
export function soundtrack(hero, signal) {
	const local = (cn, en) => L([en, cn]);
	const notice = hero.querySelector('#audio-notice');
	const Audio = window.AudioContext || window.webkitAudioContext;
	let context,
		buffer,
		track,
		muted = false,
		blocked = false,
		loading,
		toast;
	function drawButtons() {
		for (const el of hero.querySelectorAll('[data-sound]')) {
			const label = muted ? local('开启配乐', 'Enable music') : local('关闭配乐', 'Mute music');
			el.setAttribute('aria-label', label);
			el.setAttribute('title', label + ' (M)');
			el.textContent = el.id === 'playing-sound' ? local(muted ? '已静音' : '配乐', muted ? 'Muted' : 'Music') : '';
			el.setAttribute('data-muted', String(muted));
		}
	}
	function warn() {
		muted = true;
		blocked = true;
		drawButtons();
		notice.hidden = false;
		notice.textContent = local('暂时无法播放配乐，已切换为静音。', 'Music is unavailable. Playing silently.');
		clearTimeout(toast);
		toast = setTimeout(() => (notice.hidden = true), 3000);
	}
	function glide(node, target, seconds) {
		const now = context.currentTime;
		node.gain.cancelScheduledValues(now);
		node.gain.setValueAtTime(node.gain.value, now);
		node.gain.linearRampToValueAtTime(target, now + seconds);
	}
	function stop() {
		const old = track;
		track = null;
		if (!old) return;
		if (context.state === 'running') {
			glide(old.gain, 0, 0.135);
			old.source.stop(context.currentTime + 0.15);
		} else old.source.stop();
	}
	async function prepare(quiet = muted) {
		stop();
		muted = quiet;
		blocked = false;
		notice.hidden = true;
		drawButtons();
		let timeout;
		try {
			context ??= new Audio({ latencyHint: 'interactive' });
			// Resume in the click handler, before any fetch or decode can yield.
			const resume = context.resume();
			if (!buffer && !loading) {
				loading = fetch(url)
					.then((r) => {
						if (!r.ok) throw Error('Audio');
						return r.arrayBuffer();
					})
					.then((bytes) => context.decodeAudioData(bytes))
					.then((b) => {
						buffer = b;
					})
					.finally(() => {
						loading = null;
					});
			}
			await Promise.race([
				Promise.all([resume, loading]),
				new Promise((_, fail) => {
					timeout = setTimeout(fail, 2400);
				}),
			]);
		} catch {
			if (!muted) warn();
			blocked = true;
		} finally {
			clearTimeout(timeout);
		}
	}
	function begin() {
		if (!buffer || blocked || !context || signal.aborted) return;
		const source = context.createBufferSource(),
			gain = context.createGain();
		source.buffer = buffer;
		gain.gain.value = muted ? 0 : 1;
		source.connect(gain).connect(context.destination);
		source.onended = () => {
			if (track?.source === source) {
				track = null;
				context.suspend().catch(() => {});
			}
			source.disconnect();
			gain.disconnect();
		};
		const start = context.currentTime;
		track = { source, gain, start };
		source.start(start);
	}
	function toggle() {
		if (blocked && muted && hero.classList.contains('is-opening')) {
			warn();
			return;
		}
		muted = !muted;
		if (track) glide(track.gain, muted ? 0 : 1, 0.075);
		drawButtons();
	}
	// The tail can play over the live page. Navigating away never leaves music playing.
	function visibility() {
		if (!context || !track) return;
		if (document.hidden) context.suspend().catch(() => stop());
		else
			context.resume().catch(() => {
				stop();
				warn();
			});
	}
	window.addEventListener('pagehide', stop, { signal });
	signal.addEventListener('abort', () => {
		clearTimeout(toast);
		stop();
		const previous = context;
		if (previous) setTimeout(() => previous.close().catch(() => {}), 190);
	});
	return {
		prepare,
		begin,
		stop,
		toggle,
		drawButtons,
		visibility,
		elapsed: () => (track && context.state === 'running' ? context.currentTime - track.start : null),
	};
}
