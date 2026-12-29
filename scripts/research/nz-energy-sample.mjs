// node scripts/research/nz-energy-sample.mjs [local copy of the EMI CSV below]
// Read-only. The 12 months are a sensitivity check. The screen uses November alone.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const url = 'https://www.emi.ea.govt.nz/Wholesale/Download/DataReport/CSV/CLA3WR?DateFrom=20251201&DateTo=20261130&POC=GLN0332';
const mean = values => values.reduce((sum, x) => sum + x, 0) / values.length;

// Start empty each day. At 85% round-trip efficiency, charging for 2.5 hours at
// 2/(2.5 × 0.85) of rated power supplies two hours of discharge at full power.
export function replayDay(prices) {
	const charge = i => mean(prices.slice(i, i + 5)) / 0.85;
	const discharge = i => mean(prices.slice(i, i + 4));
	// Start at 01:00 and 17:00 local time. Only the evening TP shifts on DST days.
	const buy = mean(prices.slice(2, 7));
	const sell = discharge(34 + prices.length - 48);
	let cheapest = Infinity, hindsight = 0;
	for (let i = 5; i + 4 <= prices.length; i++) {
		cheapest = Math.min(cheapest, charge(i - 5));
		hindsight = Math.max(hindsight, discharge(i) - cheapest);
	}
	return { buy, sell, fixed: sell - buy / 0.85, hindsight };
}

export function summarizeSpot(csv) {
	const lines = csv.trim().split(/\r?\n/);
	const header = lines.indexOf('Point of connection,Trading date,Trading period,$/MWh,Price status');
	if (header < 0) throw new Error('Unexpected EMI schema');
	const days = new Map();
	for (let t = Date.UTC(2025, 11, 1); t < Date.UTC(2026, 11, 1); t += 86400000) {
		days.set(new Date(t).toISOString().slice(0, 10), []);
	}
	for (const row of lines.slice(header + 1)) {
		const [node, date, tp, value, status, extra] = row.split(',');
		const prices = days.get(date?.split('/').reverse().join('-'));
		const i = Number(tp) - 1;
		if (node !== 'GLN0332' || status !== 'Final' || extra !== undefined || !prices ||
			!value?.trim() || !Number.isFinite(Number(value)) || !Number.isInteger(i) || i < 0 || i >= 50 || i in prices) {
			throw new Error(`Invalid or duplicate GLN0332 observation on ${date} TP${tp}`);
		}
		prices[i] = Number(value);
	}
	const results = Array.from(days, ([date, prices]) => {
		const expected = date === '2026-04-05' ? 50 : date === '2026-09-27' ? 46 : 48;
		if (prices.length !== expected || Object.keys(prices).length !== expected) throw new Error(`Incomplete prices on ${date}`);
		return { date, ...replayDay(prices) };
	});
	return ['2026-11', '2026-07', ''].map(period => {
		const rows = results.filter(day => day.date.startsWith(period));
		const average = key => mean(rows.map(day => day[key]));
		return { period: period || '2025-12 to 2026-11', days: rows.length, losses: rows.filter(d => d.fixed < -1e-8).length,
			buy: average('buy'), sell: average('sell'), fixed: average('fixed'), hindsight: average('hindsight') };
	});
}

async function download() {
	const response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
	if (!response.ok) throw new Error(`EMI HTTP ${response.status}`);
	return response.text();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const csv = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await download();
	console.log(summarizeSpot(csv), url);
}
