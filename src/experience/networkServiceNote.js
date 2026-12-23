import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { sourceButton } from '../components/sourcePopup.js';
import { networkServices } from './networkServices.js';

// Keep the short local observation in the existing location narrative. The
// balancing chapter carries the settlement example, using the same sources.
export function networkServiceNote(id, detailed = false) {
	const note = networkServices[id];
	if (!note) return null;
	const reference = sourceButton(
		() =>
			h(
				'div',
				{},
				h('p', {}, L(note.context)),
				h('p', {}, L(note.detail)),
				note.settlement && h('p', {}, L(note.settlement)),
				h(
					'p',
					{},
					L([
						'For an optional upgrade, compare the same project with and without the service. Keep existing capacity and trading income once. Count only the owner’s share during the contract, less lost margin, penalties, testing, extra operating cost and up-front investment. Include it only if the full holding-period project IRR rises.',
						'可选改造按同一项目有无该服务分别测算。原有容量费和交易收入只算一次。仅在合同期内计入业主分成，扣除少赚的交易利润、考核扣款、测试、额外运维和前期投入。只有整个持有期的项目 IRR 提高才纳入。',
					]),
				),
				h(
					'ul',
					{},
					note.sources.map(([name, href]) =>
						h('li', {}, h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, name)),
					),
				),
			),
		['Terms & sources', '条款与来源'],
	);
	return h(
		'p',
		{ class: 'network-service-note' },
		L(detailed ? note.detail : note.context),
		detailed && note.settlement ? ' ' + L(note.settlement) : '',
		' ',
		reference,
	);
}
