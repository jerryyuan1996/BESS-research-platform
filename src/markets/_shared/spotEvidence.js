// Derived with scripts/research/europe-spot-sample.mjs. Do not feed these
// independent spot-only cases into the reserve models or a different zone.
export const spotZones = {
	'se-fcr': [{ zone: 'SE4', fixed: 53.91, hindsight: 101.08, losses: 66 }],
	'dk-fcr': [
		{ zone: 'DK1', fixed: 71.15, hindsight: 117.28, losses: 53 },
		{ zone: 'DK2', fixed: 69.95, hindsight: 122.03, losses: 59 },
	],
	'fr-fcr': [{ zone: 'FR', fixed: 70.54, hindsight: 116.91, losses: 22 }],
};

export function spotSources(kind) {
	return Object.fromEntries((spotZones[kind] || []).map(({ zone }) => ['spot' + zone, {
		publisher: 'Bundesnetzagentur | SMARD.de · Energy-Charts.info',
		title: [zone + ' day-ahead data · CC BY 4.0', zone + ' 日前电价 · CC BY 4.0'],
		date: ['1 Dec 2025 – 30 Nov 2026', '2025 年 12 月 1 日至 2026 年 11 月 30 日'],
		url: 'https://api.energy-charts.info/price?bzn=' + zone + '&start=2025-12-01&end=2026-11-30',
	}]));
}
