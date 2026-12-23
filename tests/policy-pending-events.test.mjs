import test from 'node:test';
import assert from 'node:assert/strict';
import { PENDING_POLICY_EVENTS as items } from '../policy/radar-proposal-20261223.mjs';
import { MARKET_JURISDICTION } from '../src/policy/intelligence.js';
import { macse2029FinalNotice } from '../src/markets/it/data/macse2029FinalNotice.js';

test('local policy leads carry only review status and keep NEM and WEM separate', () => {
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  const covered = new Set(items.flatMap(item => item.markets));
  for (const market of ['de', 'gb', 'it', 'nem', 'wa']) assert.ok(covered.has(market));

  for (const item of items) {
    assert.match(item.id, /^policy-review-[a-z0-9-]+$/);
    assert.equal(item.status, 'pending_review');
    assert.deepEqual(item.jurisdictions, [...new Set(item.markets.map(id => MARKET_JURISDICTION[id]))]);
    for (const field of ['verifiedAt', 'effectiveAt', 'claimIds', 'investmentReview', 'approved']) {
      assert.ok(!Object.hasOwn(item, field));
    }
    for (const date of [item.t, item.checkedAt]) {
      assert.equal(new Date(date).toISOString().slice(0, 10), date);
    }
    assert.ok(item.t <= item.checkedAt);
    for (const pair of [item.title, item.summary, item.watch, item.stage]) {
      assert.equal(pair.length, 2);
      assert.match(pair[0], /[A-Za-z]/);
      assert.match(pair[1], /\p{Script=Han}/u);
    }
  }
});

test('each policy lead cites official sources from the associated market', () => {
  const official = {
    de: ['bundesnetzagentur.de'],
    gb: ['ofgem.gov.uk', 'neso.energy'],
    it: ['arera.it', 'terna.it', 'download.terna.it'],
    nem: ['aemo.com.au'],
    wa: ['aemo.com.au'],
  };
  for (const item of items) {
    for (const { source, url } of [item, ...(item.supporting ?? [])]) {
      const link = new URL(url);
      assert.ok(source.trim());
      assert.equal(link.protocol, 'https:');
      assert.equal(link.username + link.password + link.port, '');
      assert.ok(item.markets.some(id => official[id].includes(link.hostname.replace(/^www\./, ''))), item.id);
    }
  }
});

test('MACSE confirmation uses the same dated Terna notice as the Italy outlook', () => {
  const item = items.find(item => item.url === macse2029FinalNotice.url);
  assert.equal(item.t, macse2029FinalNotice.publishedOn);
  for (const text of item.summary) {
    assert.match(text, /16 GWh/);
    assert.match(text, /9\.6 GWh/);
    assert.match(text, /11,382/);
  }
});
