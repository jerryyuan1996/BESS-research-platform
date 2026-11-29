import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_CYCLES_PER_DAY, cycleSensitivity } from '../src/economics/cycleSensitivity.js';
import { replaySa1Cycles, sa1ReplayDays } from '../src/derive/nemCycleReplay.js';

test('cycling sensitivity caps discharge by the tightest operating limit', () => {
  const inputs = { targetCycles: BASE_CYCLES_PER_DAY, usableMWh: 18, importMW: 4.5, exportMW: 4.5,
    chargeHours: 12, dischargeHours: 12, roundTripEfficiency: 0.85, availability: 1 };
  assert.equal(cycleSensitivity(inputs).cyclesPerDay, 1.5);
  assert.equal(cycleSensitivity(inputs).annualVariableMargin, null);
  const limited = cycleSensitivity({ ...inputs, contractLimit: 1, warrantyLimit: 0.75, marginPerMWh: 20 });
  assert.equal(limited.annualDischargeMWh, 0.75 * 18 * 365);
  assert.equal(limited.annualVariableMargin, 0.75 * 18 * 365 * 20);
  assert.equal(cycleSensitivity({ ...inputs, importMW: 0 }).cyclesPerDay, 0);
  assert.equal(cycleSensitivity({ ...inputs, dischargeHours: 2 }).cyclesPerDay, 0.5);
});

test('the replay uses earlier prices for dispatch and strict observed threshold counts for scoring', () => {
  const series = Array.from({ length: 8 * 288 }, (_, i) => ({
    t: new Date(Date.UTC(2026, 6, 15, 14) + i * 300_000).toISOString(),
    v: i % 288 < 144 ? 10 : i < 7 * 288 ? 450 : (i % 2 ? 301 : 300),
  }));
  const result = replaySa1Cycles(sa1ReplayDays(series), {
    energyMWh: 18, importMW: 4.5, exportMW: 4.5, cyclesPerDay: 0.5,
  });
  assert.equal(result.from, '2026-07-23');
  assert.equal(result.days, 1);
  assert.equal(result.actualCycles, 0.5);
  assert.equal(result.highIntervals, 72);
  assert.equal(result.allIntervals, 288);
  assert.ok(Math.abs(result.highReceipts - 4.5 * 301) < 1e-9);
  assert.ok(Math.abs(result.receipts - 9 * 300.5) < 1e-9);
  assert.ok(Math.abs(result.grossMargin - (9 * 300.5 - 9 / 0.85 * 10)) < 1e-9);
  assert.equal(sa1ReplayDays(series.filter((_, i) => i !== 288 * 4 + 2)), null);
});

test('the replay cannot profit from a high export price before the first affordable charge', () => {
  const block = price => ({ mean: price, prices: Array(6).fill(price) });
  const blocks = [...Array(24).fill(block(400)), ...Array(24).fill(block(10))];
  const days = Array.from({ length: 8 }, () => ({ date: '2026-07-23', blocks }));
  const result = replaySa1Cycles(days, { energyMWh: 18, importMW: 4.5, exportMW: 4.5, cyclesPerDay: 1.5 });
  assert.equal(result.actualCycles, 0);
  assert.equal(result.grossMargin, 0);
});
