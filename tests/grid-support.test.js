import test from 'node:test';
import assert from 'node:assert/strict';
import { byId, engineReadyMarkets } from '../src/markets/registry.js';
import { LIFE } from '../src/comparison/assumptions.js';
import { runCase } from '../src/comparison/engine.js';
import { supportedStrategies } from '../src/comparison/strategies.js';
import { gridSupportSchedule } from '../src/economics/gridSupport.js';
import { operatingReference } from '../src/acquisition/operating.js';
import { networkServices } from '../src/experience/networkServices.js';
import { markets } from '../src/markets/registry.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} vs ${b}`);

// Synthetic rights and settlement replay. No mutation of the registered markets.
function project(id = 'de', route = 'mer'){
  const market = byId(id);
  const { archetype, economics } = market.comparison;
  const gridSupport = {
    marketId:id, currency:market.manifest.currency, route, ...archetype,
    source:'Synthetic test award', executed:true, incremental:true, dispatchVerified:true,
    firstYear:2, lastYear:4, capexPerMW:2000,
    years:Array.from({ length:LIFE }, (_, i) => ({
      gross:i >= 1 && i <= 3 ? 20000 : 0, ownerShare:0.5,
      deductions:i === 1 ? 11000 : 0, lostMargin:i >= 1 && i <= 3 ? 500 : 0, opex:100,
    })),
  };
  const revenueStackConstraints = {
    connectionMW:archetype.powerMW, usableMWh:300, availabilityPct:95,
    commitments:[
      { id:'trading', simultaneousMW:70, reservedMWh:290 },
      { id:'gridSupport', simultaneousMW:10, reservedMWh:10 },
    ],
  };
  return { ...market, comparison:{ ...market.comparison,
    economics:{ ...economics, gridSupport, revenueStackConstraints } } };
}

test('Germany excludes the unsupported annual inertia estimate from merchant and toll returns', () => {
  const de = byId('de');
  assert.equal(de.comparison.economics.services, 0);
  assert.equal(de.comparison.ranges.services, undefined);
  near(runCase(de, 'mer', 5).irrHold, 0.13028691208);
  near(runCase(de, 'toll', 5).irrHold, 0.11301635753);
});

test('every local service example is bilingual and has a public source', () => {
  for (const { manifest } of markets){
    const note = networkServices[manifest.id];
    for (const [en, zh] of [note.context, note.detail, ...(note.settlement ? [note.settlement] : [])]){
      assert.ok(en.length && /[\u4e00-\u9fff]/.test(zh), manifest.id);
    }
    assert.ok(note.sources.length && note.sources.every(([name, url]) => name && new URL(url).protocol === 'https:'));
  }
});

test('year 15 availability payments are excluded from the post-contract trading tail', () => {
  const market = project();
  const award = market.comparison.economics.gridSupport;
  award.lastYear = LIFE;
  award.years[LIFE - 1].gross = 25000;
  const updated = operatingReference(market, 'mer', LIFE + 1);
  const base = operatingReference(byId('de'), 'mer', LIFE + 1);
  assert.ok(updated.annual[LIFE - 1].merchant > base.annual[LIFE - 1].merchant);
  near(updated.annual[LIFE].merchant, base.annual[LIFE].merchant);
});

test('no market or strategy earns a grid support premium without an award', () => {
  for (const market of engineReadyMarkets()){
    for (const { id } of supportedStrategies(market)){
      assert.equal(runCase(market, id, 5).gridSupport, undefined, market.manifest.id + '/' + id);
    }
  }
});

test('eligible owner receipts and costs flow once on both engines, independent of exit date', () => {
  for (const [id, route] of [['de', 'mer'], ['de', 'toll'], ['pjm', 'cap']]){
    const market = project(id, route);
    const base = runCase(byId(id), route, 5);
    const early = runCase(market, route, 1);
    const late = runCase(market, route, 8);
    assert.ok(early.irrHold > base.irrHold);
    near(early.gridSupport.baseIrrHold, base.irrHold);
    near(early.gridSupport.uplift, early.irrHold - base.irrHold);
    assert.equal(early.irrHold, late.irrHold);
    assert.deepEqual(early.holdFlows, late.holdFlows);
    assert.deepEqual(early.secY, base.secY);
    near(early.net - base.net, 2000 * base.fxRate);
    for (let i = 0; i < LIFE; i++){
      const delta = i === 1 ? -1600 : i === 2 || i === 3 ? 9400 : -100;
      near(early.eb[i] - base.eb[i], delta * base.fxRate);
    }
  }
});

test('missing evidence, non-incremental receipts and infeasible commitments fail closed', () => {
  for (const invalidate of [
    a => a.source = ' ', a => a.executed = false, a => a.incremental = false,
    a => a.dispatchVerified = false, a => a.route = 'toll', a => a.marketId = 'other',
    a => a.currency = 'USD', a => a.durationHours++, a => a.powerMW++, a => a.years.pop(),
    a => a.years[0].gross = 1, a => a.years[4].gross = 1, a => a.years[2].ownerShare = 1.1,
    a => delete a.years[2].lostMargin, a => a.years[1].opex = -1,
    (_, limits) => limits.commitments.pop(), (_, limits) => limits.commitments.shift(),
    (_, limits) => limits.availabilityPct = 79, (_, limits) => limits.usableMWh = 299,
    (_, limits) => { limits.connectionMW = 150; limits.commitments[0].simultaneousMW = 92; },
    (_, limits) => { limits.usableMWh = 600; limits.commitments[0].reservedMWh = 395; },
    (_, limits) => limits.commitments.push({id:'gridSupport', simultaneousMW:1, reservedMWh:0}),
  ]){
    const market = project();
    const e = market.comparison.economics;
    invalidate(e.gridSupport, e.revenueStackConstraints);
    assert.equal(gridSupportSchedule(market, 'mer', LIFE), null, String(invalidate));
  }
});

test('gross receipts cannot override a worse whole-project return or a different route', () => {
  for (const change of [
    a => a.capexPerMW = 50000,
    a => a.years[2].lostMargin = 30000,
    a => a.years.forEach(row => row.ownerShare = 0),
    a => a.route = 'toll',
  ]){
    const market = project();
    change(market.comparison.economics.gridSupport);
    const result = runCase(market, 'mer', 5);
    assert.equal(result.gridSupport, undefined);
    assert.deepEqual(result.holdFlows, runCase(byId('de'), 'mer', 5).holdFlows);
  }
});
