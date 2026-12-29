import test from 'node:test';
import assert from 'node:assert/strict';
import { statusForMarket } from '../src/governance/review.js';
import { renderDigest } from '../src/briefing/markdown.js';

const globalFeeds = {
  'fx-ecb': { marketId: null, coverage: { to: '2026-12-28' }, fetchedAt: '2026-12-29T12:00:00Z' },
  'industry-news': { fetchedAt: '2026-12-29T18:00:00Z' },
  'pl-day-ahead': { marketId: 'pl', coverage: { to: '2026-12-30' } },
};
const reserve = { marketId: 'fi', coverage: { to: '2026-12-20T23:00:00+02:00' }, fetchedAt: '2026-12-21T10:00:00Z' };
const local = { 'fi-fcr-n': reserve, 'fi-storage-capacity': { marketId: 'fi', coverage: { to: '2026-12-20T22:00:00Z' },
  dailyTimezone: 'Europe/Helsinki', fetchedAt: '2026-12-21T08:00:00Z' } };

test('FX, news and other markets leave local coverage and fetch time untouched', () => {
  const fi = summaries => statusForMarket({ market: 'fi', summaries });
  const before = fi(local);
  assert.deepEqual(fi({ ...globalFeeds, ...local }), before);
  assert.equal(before.coverageTo, '2026-12-20T22:00:00Z');
  assert.equal(before.fetchedAt, reserve.fetchedAt);
  assert.equal(before.observations[0].coverageTo, reserve.coverage.to);
  assert.equal(before.observations[1].calendar, 'Europe/Helsinki');
  const refetch = fi({ ...local, 'fi-fcr-n': { ...reserve, fetchedAt: '2026-12-29' } });
  assert.equal(refetch.latestObservation, before.latestObservation);
  assert.equal(refetch.coverageTo, before.coverageTo);
  assert.notEqual(refetch.fetchedAt, before.fetchedAt);
  assert.equal(refetch.lastAnalysedSnapshot, null);
  assert.equal(refetch.approvedStrategyVersion, null);
});

test('an unknown checked snapshot remains unlinked and a fetch-only feed has no coverage date', () => {
  const unknown = statusForMarket({ market: 'fi', summaries: globalFeeds });
  assert.equal(unknown.status, null);
  assert.equal(unknown.latestObservation, null);
  assert.equal(unknown.fetchedAt, null);
  const fetched = statusForMarket({ market: 'fi', summaries: { only: { ...reserve, coverage: { to: 'unknown' } } } });
  assert.equal(fetched.coverageTo, null);
  assert.equal(fetched.fetchedAt, reserve.fetchedAt);
  const markdown = renderDigest({ defaultLens: 'infraFund', markets: { fi: { slug: 'finland' } }, reviewStatus: [fetched],
    changes: [], builtAt: '2026-12-29T00:00:00Z', lenses: { infraFund: { actions: [] } }, plays: {}, build: [], catalysts: [], queue: [] });
  assert.match(markdown, /\| — \| 2026-12-21T10:00:00Z \| Snapshot unlinked/);
  assert.match(markdown, /快照未关联/);
  assert.doesNotMatch(markdown, /analysis not started|尚未分析/i);
});
