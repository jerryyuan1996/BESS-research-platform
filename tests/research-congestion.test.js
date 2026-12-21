import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPTURE, CAPTURE_LABEL, CAPTURE_FLOW, CAPTURE_PAYS, validateCongestion, reliefRunway,
} from '../src/governance/congestion.js';
import { CL_CONGESTION } from '../src/markets/cl/congestion.js';
import { GR_CONGESTION } from '../src/markets/gr/congestion.js';
import { NL_CONGESTION } from '../src/markets/nl/congestion.js';
import { PT_CONGESTION } from '../src/markets/pt/congestion.js';

test('market constraints distinguish settlement, eligibility and an access payment', () => {
  for (const [record, type, flow] of [
    [CL_CONGESTION, CAPTURE.NODAL_PRICE, 'pays'],
    [GR_CONGESTION, CAPTURE.CONNECTION_RANKING, 'neither'],
    [NL_CONGESTION, CAPTURE.BALANCING, 'pays'],
    [PT_CONGESTION, CAPTURE.ACCESS_AUCTION, 'charges'],
  ]) {
    assert.deepEqual(validateCongestion(record), []);
    const [zone] = record.zones;
    assert.equal(zone.capture.mechanism, type);
    assert.equal(CAPTURE_FLOW[type], flow);
    assert.equal(CAPTURE_PAYS[type], flow === 'pays');
    assert.equal(CAPTURE_LABEL[type].length, 2);
    assert.ok(CAPTURE_LABEL[type].every(s => s.trim()));
    assert.equal(zone.bearsOn, undefined, 'no unverified cash input');
  }
  assert.notEqual(CAPTURE.NODAL_PRICE, CAPTURE.ZONAL_PRICE);
  assert.notEqual(CAPTURE.CONNECTION_RANKING, CAPTURE.CONNECTION_MORATORIUM);
  assert.equal(reliefRunway(CL_CONGESTION.zones[0], 2026), 3);
  assert.equal(reliefRunway(GR_CONGESTION.zones[0], 2026), null);
});
