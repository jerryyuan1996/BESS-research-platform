// Keep links and the full-screen reader independent of the renderer. A standard
// anchor still works with keyboard shortcuts, copy link and opening a new tab.
import { h } from '../utils/dom.js';
import { app } from '../app/state.js';
import { L } from '../app/i18n.js';
import './entry.css';

const markets = {
	nem: ['au-spot', 'Spot prices', '实时现货'],
	fi: ['fi-fcr', 'Frequency reserves', '调频与备用'],
	gb: ['gb-dcl', 'Fast response', '快速响应'],
	de: ['de-intraday', 'Intraday cover', '日内补电'],
	caiso: ['us-demand', 'Peak demand', '工厂削峰'],
	jp_tokyo: ['jp-day-ahead', 'Day ahead', '日前交易'],
	jp_hokkaido: ['jp-day-ahead', 'Day ahead · Tokyo', '东京日前交易'],
	jp_kyushu: ['jp-day-ahead', 'Day ahead · Tokyo', '东京日前交易'],
};
export function marketLesson(id) {
	const lesson = markets[id];
	if (!lesson) return null;
	const [product, en, zh] = lesson;
	const label = L(['Explore · ' + en, '交易演示 · ' + zh]);
	const href = '/storage.html?product=' + product + '&lang=' + app.lang;
	return h(
		'a',
		{
			href,
			class: 'ix-button ix-outline storage-open',
			'aria-haspopup': 'dialog',
			onclick: (event) => {
				if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !window.HTMLDialogElement)
					return;
				event.preventDefault();
				const opener = event.currentTarget;
				const frame = h('iframe', { title: label, src: href + '&embed=1', referrerpolicy: 'no-referrer' });
				const close = h(
					'button',
					{ type: 'button', autofocus: '', class: 'ix-button ix-outline', onclick: () => dialog.close() },
					L(['Close ×', '关闭 ×']),
				);
				const dialog = h(
					'dialog',
					{ 'aria-label': label, class: 'storage-dialog' },
					h('div', { class: 'storage-back' }, h('strong', {}, L(['How storage gets paid', '储能如何获得收入'])), close),
					frame,
				);
				// Close the outer reader on Escape only when the inner source sheet is closed.
				frame.addEventListener('load', () => {
					frame.contentDocument?.addEventListener('keydown', (e) => {
						if (e.key === 'Escape' && !e.defaultPrevented && !frame.contentDocument.querySelector('dialog[open]')) {
							e.preventDefault();
							dialog.close();
						}
					});
				});
				dialog.addEventListener(
					'close',
					() => {
						dialog.remove();
						opener.focus({ preventScroll: true });
					},
					{ once: true },
				);
				dialog.addEventListener('click', (e) => {
					if (e.target === dialog) dialog.close();
				});
				opener.closest('main').append(dialog);
				dialog.showModal();
			},
		},
		label,
	);
}
