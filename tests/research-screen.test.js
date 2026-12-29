import test from 'node:test';
import assert from 'node:assert/strict';
import { offerMW, screenInputs, screenCase, sensitivities } from '../src/markets/_shared/researchScreen.js';
import { replayDay as europe, summarizeSpot } from '../scripts/research/europe-spot-sample.mjs';
import { replayDay as nz, summarizeSpot as summarizeNZ } from '../scripts/research/nz-energy-sample.mjs';
import se from '../src/markets/se/review.js';
import dk from '../src/markets/dk/review.js';
import fr from '../src/markets/fr/review.js';
import glenbrook from '../src/markets/nz/review.js';

test('FCR bid sizes observe energy, headroom, steps and strict equality boundaries', () => {
	assert.equal(offerMW('se-fcr',10,20), 7.4);
	assert.equal(offerMW('se-fcr',10,10.19), 5);
	assert.equal(offerMW('se-fcr',100,200), 30);
	assert.equal(offerMW('dk-fcr',10,20), 8);
	assert.equal(offerMW('dk-fcr',10,6.4), 8);
	assert.equal(offerMW('dk-fcr',10,6.39), 7);
	assert.equal(offerMW('fr-fcr',120,240), 109);
	assert.equal(offerMW('fr-fcr',110,240), 99);
	assert.equal(offerMW('fr-fcr',120,40), 79);
	assert.equal(offerMW('fr-fcr',120,40.1), 80);
	assert.equal(offerMW('fr-fcr',120,0), 0);
	assert.throws(() => offerMW('unknown',10,20));
});

test('hourly prices never get a second block multiplier, energy costs are deducted once', () => {
	assert.equal(screenCase(se).annual[0].gross, 7.4 * 6132 * 15.6);
	assert.equal(screenCase(dk).annual[0].gross, 8 * 6132 * dk.price);
	assert.equal(screenCase(fr).annual[0].gross, 109 * 6132 * (42/4));
	const { annual } = screenCase(glenbrook);
	assert.equal(annual[0].units, 400 * 300);
	assert.ok(Math.abs(annual[0].gross - (glenbrook.sell - glenbrook.buy / 0.85) * 120000) < 1e-5);
	assert.equal(annual[1].units, 400 * 0.985 * 300);
	assert.equal(offerMW('nz-energy',150,400), 150);
	assert.equal(offerMW('nz-energy',200,300), 150);
});

test('missing access, no revenue and invalid inputs cannot produce a spurious IRR or threshold', () => {
	for (const market of [se, dk, fr, glenbrook]) {
		const params = screenInputs(market);
		for (const key of ['power','volume','energy']) {
			const result = screenCase(market, { ...params, [key]:0 });
			assert.equal(result.requiredPrice, null);
			assert.equal(result.irr, null);
			assert.equal(result.annual[0].cash, -params.opex);
		}
		for (const patch of [{power:market.mw + 1},{years:1.5},{hurdle:NaN},{costShare:100},{price:null},{volume:8761}])
			assert.throws(() => screenCase(market, {...params,...patch}), RangeError);
		const [low, middle, high] = sensitivities(market,{...params,price:-10});
		assert.ok(low.npv < middle.npv && middle.npv < high.npv);
		assert.equal(middle.annual[0].cost,0);
		assert.equal(middle.irr,null);
	}
});

test('local days, cycle order, loss days and changing clock lengths are respected', () => {
	for (const n of [92,96,100]) {
		const p = Array(n).fill(85);
		const sell = n - 24;
		p.fill(150,sell,sell + 8);
		assert.deepEqual(europe(p,n-52,sell), { fixed:50, hindsight:50 });
		assert.deepEqual(europe(Array(n).fill(85),n-52,sell), {fixed:-15,hindsight:0});
		assert.equal(europe([...Array(8).fill(200),...Array(n-8).fill(0)],n-52,sell).hindsight,0);
	}
	for (const n of [46,48,50]) {
		const p = Array(n).fill(85);
		p.fill(150,n-14,n-10);
		assert.deepEqual(nz(p), {buy:85,sell:150,fixed:50,hindsight:50});
	}
	assert.throws(() => summarizeSpot({unit:'EUR / MWh',license_info:'internal use only'}),/licence/);
	assert.throws(() => summarizeNZ('Point of connection,Trading date,Trading period,$/MWh,Price status\nGLN0332,01/12/2025,1,21,Interim'),/Invalid/);
});
