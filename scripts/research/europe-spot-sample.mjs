// Run with node scripts/research/europe-spot-sample.mjs [directory of review-<zone>.json files].
// Only use bidding zones redistributed by Energy-Charts.info under SMARD's CC BY 4.0 licence.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const first = '2025-12-01';
const last = '2026-11-30';
const zones = ['SE4', 'DK1', 'DK2', 'FR'];
const start = Date.parse(first + 'T00:00:00+01:00') / 1000;
const n = 365 * 96;
const dayClock = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris',
	year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const round = x => Math.round(x * 100) / 100;

// Per delivered MWh. A 2 h usable battery charges at 2 / (2.5 × 0.85) of rated MW
// for 10 quarters, then discharges at full power for 8. No initial or closing energy.
export function replayDay(prices, noonStart, eveningStart) {
	const cumulative = [0];
	for (const p of prices) cumulative.push(cumulative.at(-1) + p);
	const charge = i => (cumulative[i + 10] - cumulative[i]) / 10 / 0.85;
	const sell = i => (cumulative[i + 8] - cumulative[i]) / 8;
	const fixed = sell(eveningStart) - charge(noonStart);
	let cheapest = Infinity, hindsight = 0;
	for (let i = 10; i + 8 <= prices.length; i++) {
		cheapest = Math.min(cheapest, charge(i - 10));
		hindsight = Math.max(hindsight, sell(i) - cheapest);
	}
	return { fixed, hindsight };
}

export function summarizeSpot({ price, unix_seconds: time, unit, license_info: license }) {
	if (unit !== 'EUR / MWh' || !/CC BY 4\.0.*SMARD/.test(license)) throw Error('Check price unit and licence');
	if (time.length !== n || price.length !== n) throw Error('Expected a full year of quarter-hours');
	const days = new Map();
	for (let i = 0; i < n; i++) {
		if (time[i] !== start + i * 900 || !Number.isFinite(price[i])) throw Error('Incomplete data at interval ' + i);
		const [date, clock] = dayClock.format(time[i] * 1000).split(' ');
		if (!days.has(date)) days.set(date, { prices: [] });
		const day = days.get(date);
		if (clock === '11:00') day.buy = day.prices.length;
		if (clock === '18:00') day.sell = day.prices.length;
		day.prices.push(price[i]);
	}
	if (days.size !== 365) throw Error('Missing local day');
	const results = Array.from(days.values(), ({ prices, buy, sell }) => {
		if (![92,96,100].includes(prices.length) || buy == null || sell == null) throw Error('Incomplete local day');
		return replayDay(prices, buy, sell);
	});
	const mean = key => round(results.reduce((sum, d) => sum + d[key], 0) / days.size);
	return { fixed: mean('fixed'), hindsight: mean('hindsight'), losses: results.filter(d => d.fixed < -1e-8).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	for (const zone of zones) {
		const url = 'https://api.energy-charts.info/price?bzn=' + zone + '&start=' + first + '&end=' + last;
		const data = process.argv[2]
			? JSON.parse(await readFile(join(process.argv[2], 'review-' + zone + '.json'), 'utf8'))
			: await (await fetch(url)).json();
		console.log(zone, summarizeSpot(data), url);
	}
}
