import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSnapshot } from '../etl/lib/envelope.mjs';
import { PENDING_POLICY_EVENTS } from '../policy/pending-events.mjs';
import { scanNews, scanRadar } from '../scripts/radar/scan.mjs';
import { datasetById } from '../src/governance/datasets.js';
import { OUTLOOK_MARKETS } from '../src/marketOutlook/load.js';
import { MARKET_NOTES } from '../src/policy/marketNotes.js';

const now = Date.parse('2026-12-23T13:00:00Z'), week = 7 * 86400000;
const iso = ms => new Date(ms).toISOString();
const row = (title, path, extra = {}) => ({
  title, source:'pv magazine', t:iso(now), url:'https://example.org/' + path, ...extra,
});
function snapshot(series, fetchedAt = iso(now)) {
  return buildSnapshot({
    dataset:datasetById('industry-news'), series, coverage:{points:series.length}, units:{}, fetchedAt,
    derived:{sourceStatus:[
      {source:'pv magazine', status:'ok'}, {source:'Modo Energy', status:'ok'},
      {source:'Utility Dive', status:'retained-previous'},
    ]},
  });
}

test('news requires a covered market, fresh successful source and a title trigger within 168 hours', () => {
  const news = scanNews(snapshot([
    row('German storage outlook', 'outlook', {t:iso(now-week)}),
    row('Italy auction', 'expired', {t:iso(now-week-1)}),
    row('Italy auction tomorrow', 'future', {t:iso(now+1)}),
    row('Brazil solar forecast', 'outside'),
    row('Italian project', 'no-title-trigger', {summary:'a forecast for batteries'}),
    row('UK storage forecast', 'manual-only', {source:'Modo Energy'}),
    row('Texas auction', 'retained', {source:'Utility Dive'}),
    row('UK storage forecasts', 'bad-link', {url:'javascript:alert(1)'}),
    row('Western Australia tariffs', 'rules'),
    row('Spanish solar capture price reaches €1.25/MWh', 'price', {summary:'not for redistribution'}),
  ]), now);
  assert.equal(news.status, 'ok');
  assert.deepEqual(news.candidates.map(x => x.topic).sort(), ['价格与市场结构','规则与采购','展望'].sort());
  assert.deepEqual(news.candidates.find(x => x.topic === '规则与采购').markets, ['wa']);
  assert.ok(news.candidates.every(x => x.status === 'candidate' && !('summary' in x)));
  assert.match(news.candidates.find(x => x.topic === '价格与市场结构').title[0], /€1\.25\/MWh/);
});

test('links collapse tracking variants and keep distinct article IDs and multi-market scope', () => {
  const {candidates} = scanNews(snapshot([
    row('German storage outlook', 'story?id=2&utm_source=feed#top', {t:iso(now-1)}),
    row('Poland and Germany offtake', 'story?id=2'),
    row('Germany consultation', 'story?id=3'),
  ]), now);
  assert.equal(candidates.length, 2);
  assert.deepEqual(candidates.find(x => x.url.endsWith('id=2')).markets, ['de','pl']);
});

test('bad, missing and stale news never masquerade as a quiet scan', () => {
  const news = snapshot([row('UK outlook','one')]);
  assert.equal(scanNews(null, now).status, 'missing');
  assert.equal(scanNews(news, now+week+1).status, 'stale');
  assert.equal(scanNews(news, now-1).status, 'invalid');
  news.series[0].title = 'altered';
  assert.equal(scanNews(news, now).status, 'invalid');
  assert.deepEqual(scanNews(news, now).candidates, []);
});

test('the queue links each market to its own watchlist, pending policies, price triggers and due outlooks', async () => {
  const report = await scanRadar(now);
  assert.equal(report.mode, 'local_review');
  assert.deepEqual(report.markets.map(m => m.market), OUTLOOK_MARKETS);
  for (const m of report.markets) {
    assert.ok(m.indicators.length);
    assert.deepEqual(m.queueIds, report.queue.filter(q => q.markets.includes(m.market)).map(q => q.id));
    assert.deepEqual(m.trackingIds, report.tracking.filter(n => n.markets.includes(m.market)).map(n => n.id));
  }
  const policy = report.queue.filter(q => q.kind === 'policy');
  assert.deepEqual(policy.map(q => q.id), PENDING_POLICY_EVENTS.filter(p => p.checkedAt <= report.asOf.slice(0,10)).map(p => p.id));
  assert.ok(policy.every(q => q.status === 'pending_review'));
  assert.equal(report.queue.filter(q => q.kind === 'signal').length, report.prices.filter(p => p.status === 'signal').length);
  const note = MARKET_NOTES.find(n => n.reviewBy);
  const due = await scanRadar(Date.parse(note.reviewBy));
  assert.ok(due.queue.some(q => q.id === note.id && q.status === 'review_due'));
  assert.ok(!due.tracking.some(n => n.id === note.id));
});

test('the standalone command emits either readable text or a single JSON report', () => {
  const script = fileURLToPath(new URL('../scripts/radar/scan.mjs', import.meta.url));
  const run = (...args) => execFileSync(process.execPath, [script,...args], {encoding:'utf8', windowsHide:true});
  assert.match(run(), /^本地情报复核/);
  assert.equal(JSON.parse(run('--json')).markets.length, OUTLOOK_MARKETS.length);
});
