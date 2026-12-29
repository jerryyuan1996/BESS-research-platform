import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSummary, setLiveDataEnabled } from '../src/live/client.js';

const id = 'example-retry';
const valid = () => Response.json({ datasetId: id, schemaVersion: 1 });

function setup(t, fetcher) {
  setLiveDataEnabled(false);
  setLiveDataEnabled(true);
  t.after(() => {
    setLiveDataEnabled(false);
    setLiveDataEnabled(true);
  });
  return t.mock.method(globalThis, 'fetch', fetcher);
}

for (const status of [408, 429, 503, 'offline', 'bad-json']) {
  test('a later reader can recover from ' + status + ' without duplicate requests', async t => {
    let first = true;
    const fetch = setup(t, async () => {
      if (!first) return valid();
      first = false;
      if (status === 'offline') throw new TypeError('offline');
      if (status === 'bad-json') return new Response('{');
      return new Response(null, { status });
    });
    const request = loadSummary(id);
    assert.equal(loadSummary(id), request);
    assert.equal(await request, null);
    assert.equal(fetch.mock.callCount(), 1);
    const retry = loadSummary(id);
    assert.equal((await retry).datasetId, id);
    assert.equal(loadSummary(id), retry);
    assert.equal(fetch.mock.callCount(), 2);
  });
}

test('a missing publication stays cached without polling', async t => {
  const fetch = setup(t, async () => new Response(null, { status: 404 }));
  assert.equal(await loadSummary(id), null);
  assert.equal(await loadSummary(id), null);
  assert.equal(fetch.mock.callCount(), 1);
});

test('a late failure cannot remove a newer request', async t => {
  const first = Promise.withResolvers();
  const fetch = setup(t, () => first.promise);
  const old = loadSummary(id);
  setLiveDataEnabled(false);
  assert.equal(await loadSummary(id), null);
  setLiveDataEnabled(true);
  fetch.mock.mockImplementation(async () => valid());
  const current = loadSummary(id);
  first.reject(new TypeError('old request failed'));
  assert.equal(await old, null);
  assert.equal((await current).datasetId, id);
  assert.equal(loadSummary(id), current);
  assert.equal(fetch.mock.callCount(), 2);
});
