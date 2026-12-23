import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MARKET_NOTES } from '../src/policy/marketNotes.js';
import { MARKET_JURISDICTION, coverageRows, filterNews } from '../src/policy/intelligence.js';
import { currentResearch, filterNotes } from '../src/policy/observations.js';
import { PENDING_POLICY_EVENTS } from '../policy/radar-proposal-20261223.mjs';
import { PRICE_FEEDS } from '../src/policy/priceSignals.js';
import { checkSummary } from '../scripts/radar/projection.mjs';
import { safeURL } from '../policy/schema.mjs';

const now = Date.parse('2026-12-23T12:00:00Z');
const snapshot = currentResearch({prices:[],watch:[]}, MARKET_NOTES, PENDING_POLICY_EVENTS, now);
const query = (q,market) => filterNotes(snapshot, new URLSearchParams(q), market);

test('research cards have dated original sources, a defined scope and a follow-up in both languages', () => {
  assert.equal(new Set(MARKET_NOTES.map(n=>n.id)).size,MARKET_NOTES.length);
  for(const note of MARKET_NOTES) {
    assert.ok(note.markets.length && note.markets.every(id => MARKET_JURISDICTION[id]));
    for(const source of [note,...note.supporting||[]]) assert.ok(safeURL(source.url) && source.source);
    assert.equal(new Date(note.t).toISOString().slice(0,10),note.t);
    if(note.kind==='outlook') assert.ok(note.reviewBy > note.t);
    for (const pair of [note.title, note.summary, note.watch]) {
      assert.match(pair[0],/[a-z]/i); assert.match(pair[1],/\p{Script=Han}/u);
    }
  }
});

test('observation, news, draft and historical views remain distinct', () => {
  for(const q of ['type=news','type=policy','review=pending','lifecycle=draft','category=grid','version=old']) assert.deepEqual(query(q),[]);
  assert.ok(query('').every(n=>n.kind!=='pending'));
  for(const q of ['type=pending','type=observation','topic=outlook']) assert.deepEqual(filterNews([{id:'unrelated'}], new URLSearchParams(q)),[]);
  assert.equal(query('type=pending').length,PENDING_POLICY_EVENTS.length);
  assert.ok(query('type=pending&market=de').some(n=>n.title[0].includes('AgNes')));
  assert.equal(query('type=observation&topic=change&q=负价')[0].eventDate,'2026-10-14');
  assert.equal(query('q=solar&topic=change','wa').length,0);
  assert.ok(query('topic=change&jurisdiction=AU-NEM','nem').some(n=>n.id==='nem-solar-hybrids-2026q3'));
  assert.ok(query('topic=outlook&market=ercot').every(n=>n.kind==='outlook'));
  const rows = coverageRows([],[],()=>'',query('type=pending'));
  const germany = rows.find(r=>r.id==='DE');
  assert.ok(germany.pendingCount && germany.pendingCount === germany.count);
  assert.equal(germany.policyCount,0);
  const au = coverageRows([],[],()=>'',query('topic=outlook&q=AEMO'));
  for(const id of ['AU-WA','AU-NEM']) assert.equal(au.find(r=>r.id===id).observationCount,1);
});

test('when a build ages, stale prices and expired outlooks drop out without affecting research notes', () => {
  const projection={prices:[{status:'signal',expiresAt:now,observation:{kind:'signal',markets:['gb'],id:'test'}}]};
  const later=currentResearch(projection,MARKET_NOTES,[],Date.parse('2027-04-01'));
  assert.equal(later.prices[0].status,'stale');
  assert.equal(later.prices[0].observation,null);
  assert.ok(later.observations.some(n=>n.kind==='change'));
  assert.ok(!later.observations.some(n=>n.kind==='signal'||n.id==='gb-winter-2026'));
  assert.ok(!currentResearch(projection,MARKET_NOTES,[],Date.parse('2025-01-01')).observations.some(n=>n.id==='gb-winter-2026'));
});

test('the projection rejects altered ETL summaries before computing extrema', () => {
  const feed=PRICE_FEEDS[0];
  const summary=JSON.parse(readFileSync(new URL('../public/data/public/'+feed.id+'.summary.json',import.meta.url)));
  assert.notEqual(checkSummary(feed, summary, Date.parse(summary.fetchedAt)).status,'invalid');
  summary.daily.at(-1).min=-123456;
  assert.equal(checkSummary(feed, summary, Date.parse(summary.fetchedAt)).status,'invalid');
});
