// Preserve the same historical comparison as daily feeds roll forward. The
// archived inputs are prices only. All positions and payments live in cases.js.
import archive from './replay-2026-11.json' with { type: 'json' };
import { INVESTMENT_LOGICS } from '../marketOutlook/framework.js';
import { ELECTRICITY_OVERVIEW as e, installedBatteries, mixEntries } from '../experience/marketAtlasModel.js';
import { GEN, USE } from '../experience/story/public/electricityPalette.js';
const [powe, dur, ener] = INVESTMENT_LOGICS.find((v) => v.id === 'L3').steps.map((t) => parseFloat(t[0]));
const iso = {
	it: 380,
	de: 276,
	es: 724,
	nl: 528,
	gr: 300,
	pt: 620,
	cl: 152,
	uk: 826,
	ie: 372,
	fi: 246,
	pl: 616,
	ro: 642,
	au: 36,
	jp: 392,
	us: 840,
	ca: 124,
	sa: 682,
};
function includeSeries(s, p) {
	if (!s) return null;
	return {
		total: s.total,
		basis: s.basis,
		mix: mixEntries(s)
			.sort((a, b) => b.share - a.share)
			.map((i) => ({
				n: s.sectorLabels?.[i.key] || p[i.key].label,
				c: p[i.key].color,
				p: i.share,
				v: i.value,
			})),
	};
}
const countries = e.countries.map((c) => ({
	id: c.id,
	markets: c.markets,
	num: iso[c.id],
	name: c.name,
	period: c.period,
	checked: c.checkedOn || e.checkedOn,
	scope: c.scope,
	generation: includeSeries(c.generation, GEN),
	demand: includeSeries(c.demand, USE),
	sources: c.sources,
	batteries: installedBatteries(c.id).map((r) => ({
		n: r.name,
		date: r.current.date,
		v: r.current.gw,
		scope: r.scope,
		sources: r.sources,
	})),
}));
export const sample = { ...archive, countries, powe, dur, ener, checked: e.checkedOn };
