import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { loadMarketOutlook } from '../marketOutlook/load.js';
import { renderMarketOutlook, renderMarketConclusions } from '../marketOutlook/render.js';

// The current public reading is shared with research and the investment brief.
// Dated observations and interpretation stay separate from financial results.
export async function mountCoreStoryline(host, id, conclusions) {
	const data = await loadMarketOutlook(id);
	if (!host.isConnected) return;
	host.setAttribute('data-storyline-market', id);
	host.replaceChildren(h('p', { class: 'ix-visually-hidden' }, L(['CORE STORYLINE', '核心叙事'])), renderMarketOutlook(data, { includeConclusions: !conclusions }));
	if (conclusions?.isConnected) {
		const findings = renderMarketConclusions(data);
		findings.id = 'investment-conclusions';
		conclusions.replaceChildren(findings);
		if (window.location.hash === '#investment-conclusions') requestAnimationFrame(() => {
			if (findings.isConnected && window.location.hash === '#investment-conclusions') findings.scrollIntoView({ block: 'start', behavior: 'instant' });
		});
	}
}
