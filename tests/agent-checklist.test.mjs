import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildChecklist, renderChecklist } from '../agent/run.mjs';
import { SCOUT_REGION_IDS, scoutIdsIn } from '../src/governance/scout.js';
import { emptyCard } from '../view/schema/scout.mjs';

const now = new Date('2026-10-01T02:00:00Z');

test('CI checklist selects only due trigger IDs and needs no page, credential or writer', async t => {
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('unexpected request'); });
  const store = { readAll: async () => [
    { marketId: 'gb', triggers: [
      { id: 'past', expected: '2026-09-10', label: 'omitted' },
      { id: 'today', expected: '2026-10-01' },
      { id: 'later', expected: '2099-12' },
    ] },
    { marketId: 'wa', triggers: [{ id: 'undated', expected: null }] },
  ] };
  const result = await buildChecklist({ store, now });
  assert.deepEqual(result.markets, [{ market: 'gb', due: ['past', 'today'] }]);
  assert.equal(result.model, null);
  assert.equal(result.written, 0);
  assert.equal(result.providerRequests, 0);
  assert.match(renderChecklist(result), /gb .*past, today/);
  assert.doesNotMatch(renderChecklist(result), /omitted|later|undated/);
  assert.match(renderChecklist(await buildChecklist({ store: { readAll: async () => [] }, now })), /No triggers due/);
  assert.equal(network.mock.callCount(), 0);
});

test('regional checklist stays inside its roster and never fetches or writes', async t => {
  const network = t.mock.method(globalThis, 'fetch', () => { throw new Error('unexpected request'); });
  const region = SCOUT_REGION_IDS[0], ids = scoutIdsIn(region);
  const seen = [];
  const store = { async readCard(id){ seen.push(id); return emptyCard(id); } };
  const result = await buildChecklist({ store, now, scout: true, region });
  assert.deepEqual(seen, ids);
  assert.equal(result.passes.length, 1);
  assert.equal(result.pass.written, 0);
  assert.equal(result.providerRequests, 0);
  assert.ok(result.passes[0].cards.every(c => c.empty && c.admitted >= 0 && c.admitted <= c.sources));
  assert.ok(renderChecklist(result).includes(region));
  await assert.rejects(buildChecklist({ store, scout: true, region: 'unknown' }), /Unknown scout region/);
  assert.deepEqual(seen, ids);
  const all = await buildChecklist({ store, scout: true, now });
  assert.deepEqual(all.passes.map(p => p.region), SCOUT_REGION_IDS);
  assert.deepEqual(all.passes.map(p => p.cards.map(c => c.card)), SCOUT_REGION_IDS.map(scoutIdsIn));
  assert.match(renderChecklist({ ...all, passes: [{ region, cards: [] }] }), /No cards currently assigned/);
  assert.equal(network.mock.callCount(), 0);
});

test('checklist CLI refuses local execution', () => {
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('../agent/run.mjs', import.meta.url))],
    { encoding: 'utf8', env: { GITHUB_ACTIONS: 'false' } });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /CI only/);
});
