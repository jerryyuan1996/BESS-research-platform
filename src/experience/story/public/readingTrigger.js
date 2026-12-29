import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';

const BOOK =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.6c2.9-1.3 5.9-1.2 9 .9 3.1-2.1 6.1-2.2 9-.9v13.1c-2.9-1.3-5.9-1.2-9 .9-3.1-2.1-6.1-2.2-9-.9z"/><path d="M12 6.5v13.1"/></svg>';

export function readingTrigger(chapters, open) {
	return h(
		'button',
		{ type: 'button', class: 'ix-button public-story-trigger ix-entry-card', onclick: open },
		h('span', { class: 'ix-entry-icon', 'aria-hidden': 'true', html: BOOK }),
		h(
			'span',
			{ class: 'ix-entry-text' },
			h(
				'small',
				{ class: 'ix-entry-kicker' },
				L([`Guided reading · ${chapters.length} chapters`, `导读 · ${chapters.length} 章`]),
			),
			h('strong', {}, L(['Market background & investment logic', '市场背景与投资逻辑'])),
			h('span', { class: 'ix-entry-chapters' }, chapters.map(([, title]) => L(title)).join(' · ')),
		),
		h('span', { class: 'ix-entry-go', 'aria-hidden': 'true' }, '→'),
	);
}
