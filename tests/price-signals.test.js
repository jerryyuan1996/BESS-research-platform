import test from 'node:test';
import assert from 'node:assert/strict';
import { datasetById } from '../src/governance/datasets.js';
import { IESO_NOTICE } from '../src/governance/dataNotices.js';
import { PRICE_FEEDS, assessPriceFeed, priceObservation } from '../src/policy/priceSignals.js';

const hour = 3600_000, day = 24 * hour;
const iso = ms => new Date(ms).toISOString();

// Synthetic prices only. The end is local midnight after the last complete day.
function sample(zone, offset, endDate = '2026-07-15') {
  const feed = PRICE_FEEDS.find(f => f.zone === zone);
  const dataset = datasetById(feed.id);
  const end = Date.parse(endDate) - offset * hour;
  const now = end + 2 * hour;
  const daily = Array.from({ length: 14 }, (_, i) => ({
    d: iso(Date.parse(endDate) + (i - 14) * day).slice(0,10),
    n: 1440 / feed.minutes, min: 0, max: i < 7 ? 10 : 13,
  }));
  const snapshot = {
    datasetId: feed.id, schemaVersion: 1, authority: 'observed', marketId: feed.market,
    source: { ...dataset.source }, units: { price: feed.unit }, fetchedAt: iso(now),
    coverage: {
      from: iso(end - 15 * day), to: iso(zone === 'ON' ? end : end - feed.minutes * 60_000),
      resolution: feed.resolution,
    },
    daily,
  };
  if (feed.market === 'nem') snapshot.dispatch = { region:zone, calendar:'AEST UTC+10' };
  if (zone === 'ON') {
    snapshot.daily = [];
    snapshot.zonal = {
      deliveryTimezone: 'EST (UTC-05:00)',
      daily: daily.map(({d,n,min,max}) => ({date:d,hours:n,min,max})),
    };
  }
  return { feed, snapshot, end, now };
}

test('each zone uses one official price product and compares two disjoint market weeks', () => {
  const offsets = { nem:10, wa:8, jp_tokyo:9, jp_kyushu:9, jp_hokkaido:9, pl:2, ca_on:-5 };
  assert.equal(new Set(PRICE_FEEDS.map(feed => feed.id)).size, 11);
  for (const feed of PRICE_FEEDS) {
    const { snapshot, now } = sample(feed.zone, offsets[feed.market]);
    const result = priceObservation(feed, snapshot, now);
    assert.deepEqual(result.markets, [feed.market]);
    assert.equal(result.kind, 'signal');
    assert.equal(result.t, '2026-07-14');
    assert.equal(result.metrics.previous.from, '2026-07-01');
    assert.equal(result.metrics.current.from, '2026-07-08');
    assert.equal(result.metrics.rangeChangePct, 30);
    assert.equal(result.url, datasetById(feed.id).source.url);
    assert.ok(result.notice);
    if (feed.market === 'ca_on') {
      assert.equal(result.notice, IESO_NOTICE);
      assert.equal(result.licenceUrl, 'https://www.ieso.ca/Terms-of-Use');
    }
  }
});

test('two extra negative days trigger one alert, zero prices never count, and no historical first is inferred', () => {
  const { feed, snapshot, now } = sample('NSW1', 10);
  for (const row of snapshot.daily) row.max = 0;
  snapshot.daily[7].min = -1;
  assert.equal(assessPriceFeed(feed, snapshot, now).status, 'quiet');
  snapshot.daily[10].min = -2;
  const item = priceObservation(feed, snapshot, now);
  assert.equal(item.metrics.current.negativeDays, 2);
  assert.equal(item.metrics.previous.negativeDays, 0);
  assert.equal(item.metrics.rangeChangePct, null);
  assert.match(item.title[1], /0 → 2/);
  assert.doesNotMatch(JSON.stringify(item), /首次|first\b/i);
});

test('median ranges suppress spikes, small changes and a zero starting range', () => {
  const { feed, snapshot, now } = sample('WEM', 8);
  for (const row of snapshot.daily.slice(7)) row.max = 7.01;
  snapshot.daily[10].max = 20_000;
  assert.equal(priceObservation(feed, snapshot, now), null);
  for (const row of snapshot.daily.slice(7)) row.max = 7;
  assert.equal(priceObservation(feed, snapshot, now).metrics.rangeChangePct, -30);
  for (const row of snapshot.daily.slice(0,7)) row.max = 0;
  assert.equal(assessPriceFeed(feed, snapshot, now).status, 'quiet');
});

test('published day-ahead prices and partial trailing days never move the cutoff forward', () => {
  for (const [zone, offset] of [['tokyo',9],['WEM',8]]) {
    const { feed, snapshot, end, now } = sample(zone, offset);
    const n = zone === 'WEM' ? 4 : 48;
    snapshot.coverage.to = iso(end + (n - 1) * hour / 2);
    snapshot.daily.push({d:'2026-07-15', n, min:-1, max:500});
    assert.equal(priceObservation(feed, snapshot, now).t, '2026-07-14');
  }
});

test('Warsaw days require 23 or 25 hourly averages at the March and October clock changes', () => {
  for (const [date, offset, n] of [['2026-03-30',2,23],['2026-10-26',1,25]]) {
    const { feed, snapshot, now } = sample('PL', offset, date);
    assert.equal(assessPriceFeed(feed, snapshot, now).status, 'incomplete');
    snapshot.daily.at(-1).n = n;
    assert.equal(assessPriceFeed(feed, snapshot, now).status, 'signal');
  }
});

test('a fresh fetch cannot revive old observations and a stale fetch cannot lend authority to a future schedule', () => {
  const { feed, snapshot, end, now } = sample('kyushu', 9);
  const expiry = end + 96 * hour;
  assert.equal(assessPriceFeed(feed, snapshot, now).expiresAt, expiry);
  assert.equal(assessPriceFeed(feed, snapshot, expiry + 1).status, 'stale');
  snapshot.fetchedAt = iso(end - 6 * hour);
  for (const row of snapshot.daily) row.max = 10;
  const result = assessPriceFeed(feed, snapshot, now);
  assert.equal(result.status, 'quiet');
  assert.equal(result.expiresAt, expiry - 6 * hour);
  assert.equal(assessPriceFeed(feed, snapshot, result.expiresAt + 1).status, 'stale');
});

test('bad provenance, gaps, duplicates and invalid extrema do not produce a price signal', () => {
  const { feed, now, snapshot } = sample('QLD1', 10);
  assert.equal(assessPriceFeed(feed, null, now).status, 'missing');
  for (const change of [
    s => s.datasetId = 'nem-nsw1-prices', s => s.marketId = 'wa', s => s.dispatch.region = 'VIC1',
    s => s.units.price = 'EUR/MWh', s => s.coverage.resolution = 'PT30M', s => s.source.url = 'https://example.org/',
    s => s.fetchedAt = iso(now + 1), s => s.fetchedAt = 'bad', s => s.authority = 'derived',
  ]) {
    const changed = structuredClone(snapshot);
    change(changed);
    assert.equal(assessPriceFeed(feed, changed, now).status, 'invalid');
  }
  for (const change of [
    rows => rows.splice(4,1), rows => rows[0].n--, rows => rows[8].d = rows[7].d,
    rows => rows[2].min = null, rows => rows[0].max = NaN, rows => rows[1].min = 999,
  ]) {
    const changed = structuredClone(snapshot);
    change(changed.daily);
    assert.equal(assessPriceFeed(feed, changed, now).status, 'incomplete');
  }
});
