// One period and one common capacity basis. Points are hypothetical cash
// amounts. This module has no imports from market prices or project finance.
export const structures = ['merchant', 'toll', 'floor', 'virtual', 'dayAhead', 'index', 'guarantee'];
// The public desk varies contract coverage on a given trading statement.
// Only these named statements are accepted from shared links.
export const statements = {
	0: { net: 60, virtual: 55, dayAhead: 45, index: 60 },
	3: { net: 95, virtual: 65, dayAhead: 55, index: 70 },
	5: { net: 110, virtual: 110, dayAhead: 90, index: 110 },
};
export const scenarios = [
	statements[0],
	{ net: 25, virtual: 20, dayAhead: 15, index: 30 },
	{ net: 30, virtual: 85, dayAhead: 25, index: 90 },
	statements[3],
	{ net: -20, virtual: -10, dayAhead: -5, index: 5 },
	statements[5],
];
export const terms = { fixed: 50, floor: 40, upside: 70, fee: 10 };

// Full-site, same-period amounts. The benchmark and trading result both exclude capacity.
// These switches are hypotheses, not terms attributed to the Jodłowa counterparties.
export const exampleHedge = { basis: 'actual', additive: false, floor: 40, capacity: 10 };
export function readHedge(raw) {
	const m = /^v1,(actual|indexed),(inside|additive),(\d{1,3}),(\d{1,2})$/.exec(raw);
	if (!m || +m[3] < 5 || +m[3] > 100 || +m[4] > 30 || +m[3] % 5 || +m[4] % 5) return null;
	return { basis:m[1], additive:m[2]==='additive', floor:+m[3], capacity:+m[4] };
}
export function shareHedge(h) {
	return ['v1',h.basis,h.additive?'additive':'inside',h.floor,h.capacity].join(',');
}
const fallback = { ...exampleHedge, capacity: 0 };
export function settle(mode, values, coverage, hedge = fallback) {
	const net = values.net;
	const share = coverage / 100;
	let transfer;
	switch (mode) {
		case 'guarantee': {
			const {basis, additive, capacity, floor, active = true} = hedge;
			const reference = basis==='indexed' ? values.index : net;
			const change = active ? share * Math.max(0, floor - reference - (additive ? 0 : capacity)) : 0;
			return {owner:net + capacity + change, counterparty:-change, change};
		}
		case 'merchant':
			transfer = (-terms.fee / 100) * Math.max(0, net);
			break;
		case 'toll':
			transfer = terms.fixed - net;
			break;
		case 'floor':
			transfer = terms.floor + (terms.upside / 100) * Math.max(0, net - terms.floor) - net;
			break;
		case 'virtual':
		case 'dayAhead':
		case 'index':
			transfer = terms.fixed - values[mode];
			break;
		default:
			throw new RangeError('Unknown settlement structure');
	}
	// The uncontracted share is traded by the owner. For a physical toll,
	// transfer is the economic change vs self-trading, not a second invoice.
	const change = share * transfer;
	return { owner: net + change, counterparty: -change, change };
}

// For swaps, vary only the reference leg. Moving the physical result with
// that reference would hide the losses a tracking error can create.
export function payoff(mode, values, coverage, hedge = fallback) {
	const thirdParty = mode === 'guarantee';
	const field = thirdParty && hedge.basis === 'indexed' ? 'index' : ['index', 'virtual', 'dayAhead'].includes(mode) ? mode : 'net';
	const pivot = thirdParty ? hedge.floor - (hedge.additive ? 0 : hedge.capacity) : mode === 'floor' ? terms.floor : mode === 'merchant' ? 0 : terms.fixed;
	const points = [-30, pivot, 120].map((x) => {
		const row = { ...values, [field]: x };
		return { x, site: row.net + (thirdParty ? hedge.capacity : 0), owner: settle(mode, row, coverage, hedge).owner };
	});
	return { field, pivot, points, x: values[field], ...settle(mode, values, coverage, hedge) };
}

// Keep shared simulations separate from trading scenarios. Reject malformed
// numbers rather than passing query values through to sliders or SVG.
export function readInputs(inputs) {
	const fields = ['net', 'virtual', 'dayAhead', 'index'];
	const parts = inputs?.split(',') ?? [];
	if (parts.length !== 5 || !parts.every((s) => /^-?\d{1,3}$/.test(s))) return null;
	const [coverage, ...values] = parts.map(Number);
	if (coverage < 0 || coverage > 100 || coverage % 5 || values.some((x) => x < -30 || x > 120 || x % 5)) return null;
	return { coverage, values: Object.fromEntries(fields.map((k, i) => [k, values[i]])) };
}
export function shareInputs({ coverage, values }) {
	return [coverage, values.net, values.virtual, values.dayAhead, values.index].join(',');
}
