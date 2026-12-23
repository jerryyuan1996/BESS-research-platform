// One period and one common capacity basis. Points are hypothetical cash
// amounts. This module has no imports from market prices or project finance.
export const structures = ['merchant', 'toll', 'floor', 'virtual', 'dayAhead', 'index'];
export const scenarios = [
	{ net: 60, virtual: 55, dayAhead: 45, index: 60 },
	{ net: 25, virtual: 20, dayAhead: 15, index: 30 },
	{ net: 30, virtual: 85, dayAhead: 25, index: 90 },
	{ net: 95, virtual: 65, dayAhead: 55, index: 70 },
];
export const terms = { fixed: 50, floor: 40, upside: 70, fee: 10 };

export function settle(mode, values, coverage) {
	const net = values.net;
	const share = coverage / 100;
	let transfer;
	switch (mode) {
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
