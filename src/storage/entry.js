// Keep links and the full-screen reader independent of the renderer. A standard
// anchor still works with keyboard shortcuts, copy link and opening a new tab.
import { h } from '../utils/dom.js';
import { app } from '../app/state.js';
import { L } from '../app/i18n.js';
import './entry.css';

export function marketLesson(id, inline = false) {
	const label = L(['Trading simulator', '储能交易模拟']);
	const href = '/storage.html?lang=' + app.lang + '&market=' + encodeURIComponent(id);
	return h(
		'a',
		{
			href,
			class: inline ? 'storage-inline' : 'ix-button ix-outline storage-open',
			'aria-haspopup': 'dialog',
			onclick: (event) => {
				if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !window.HTMLDialogElement)
					return;
				event.preventDefault();
				const opener = event.currentTarget;
				const frame = h('iframe', { title: label, src: href + '&embed=1', referrerpolicy: 'no-referrer' });
				const close = h(
					'button',
					{ type: 'button', autofocus: '', class: 'ix-button', onclick: () => dialog.close() },
					L(['Close ×', '关闭 ×']),
				);
				const dialog = h(
					'dialog',
					{ 'aria-label': label, class: 'storage-dialog' },
					h('div', { class: 'storage-back' }, h('strong', {}, label), close),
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
