import { irrOf, npvOf } from '../../utils/finance.js';

// A stand-alone, pre-tax merchant sensitivity. Nothing here enters a published
// card, quintile, house assumption or investment history.
export const reviewDate = '2026-12-28';
export const revisitBy = '2027-03-31';

export function screenInputs(review) {
	return {
		capex: review.capex,
		opex: review.opex ?? review.capex * 0.02,
		price: review.price,
		power: review.mw,
		energy: review.mwh,
		years: review.years,
		hurdle: 10,
		fade: 1.5,
		costShare: 10,
		// Effective awarded hours after downtime, or full-window cycles.
		volume: review.kind === 'nz-energy' ? 300 : 6132,
	};
}

// Symmetric headroom, then lot rounding. French Pmax > 110% of RPmax
// and available MWh > 0.5 × RPmax are both strict. A 4 h auction block
// is an availability window, not a 4 h continuous discharge requirement.
export function offerMW(kind, power, energy) {
	switch (kind) {
		case 'se-fcr':
			return Math.floor(Math.min(30, power / 1.34, energy / 2) * 10 + 1e-9) / 10;
		case 'dk-fcr':
			return Math.floor(Math.min(0.8 * power, energy / (2 * 24 / 60)) + 1e-9);
		case 'fr-fcr':
			return Math.max(0, Math.ceil(Math.min(power * 10 / 11, 2 * energy)) - 1);
		case 'nz-energy':
			// A two-hour export follows a 2.5 h import window at 85% RTE.
			return Math.min(power, energy / 2, power * 2.5 * 0.85 / 2);
		default:
			throw new Error('Unknown research product');
	}
}

export function screenLimits(review) {
	return {
		capex: [1, 1e11], opex: [0, 1e10], price: [-1e5, 1e5],
		power: [0, review.mw], energy: [0, review.mwh], years: [1, 40],
		hurdle: [0, 50], fade: [0, 10], costShare: [0, 99],
		volume: [0, review.kind === 'nz-energy' ? 365 : 8760],
	};
}

export function screenCase(review, inputs = screenInputs(review)) {
	for (const [key, [min, max]] of Object.entries(screenLimits(review))) {
		const x = inputs[key];
		if (!Number.isFinite(x) || x < min || x > max) throw new RangeError(key);
	}
	const { capex, opex, price, power, energy, years, hurdle, fade, costShare, volume } = inputs;
	if (!Number.isInteger(years)) throw new RangeError('years');
	const rate = hurdle / 100;
	const retained = 1 - costShare / 100;
	const annual = Array.from({ length: years }, (_, index) => {
		const usable = energy * (1 - fade / 100) ** index;
		const mw = offerMW(review.kind, power, usable);
		const units = mw * volume * (review.kind === 'nz-energy' ? 2 : 1);
		const gross = price * units;
		const cost = Math.max(0, gross) * (1 - retained);
		return { year: index + 1, usable, mw, units, gross, cost, cash: gross - cost - opex };
	});
	const pv = fn => npvOf(rate, [0, ...annual.map(fn)]);
	const factor = pv(() => 1);
	const paid = pv(row => row.units) * retained;
	const flows = [-capex, ...annual.map(row => row.cash)];
	const npv = npvOf(rate, flows);
	// A shrinking operating margin can change sign again in late years.
	// Keep the NPV, but quote no single IRR for a non-conventional stream.
	const irr = annual[0].cash > 0 && annual.at(-1).cash >= 0 ? irrOf(flows) : null;
	return {
		annual, irr, npv, annualGap: -npv / factor,
		requiredPrice: paid > 0 ? (capex + opex * factor) / paid : null,
	};
}

export function sensitivities(review, inputs, { includeStress = true } = {}) {
	const delta = Math.abs(inputs.price) * 0.25;
	const prices = [inputs.price, inputs.price + delta];
	if (includeStress) prices.unshift(inputs.price - delta);
	return prices.map(price =>
		({ price, ...screenCase(review, { ...inputs, price }) }));
}
