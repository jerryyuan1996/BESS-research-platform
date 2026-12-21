import {gridReviews, gridReviewDate} from '../src/experience/gridReview.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import briefing from '../vite-plugin-briefing.js';
import { gridFor, positions } from '../src/experience/orbitGrid.js';
import { ATLAS } from '../src/experience/orbitAtlas.js';
import { allGridMaps } from '../src/markets/gridMapRegistry.js';

const exclusions = {de:51, it:4};
const ids = Object.keys(positions);
const offline = async () => ({ ok: false });
const read = async url => JSON.parse(await readFile(new URL('../public' + url, import.meta.url), 'utf8'));
const local = async url => ({ ok: true, json: () => read(url) });
const valid = ([x,y]) => Number.isFinite(x) && Math.abs(x) <= 180 && Number.isFinite(y) && Math.abs(y) <= 90;

test('globe frames, allocation maps and bilingual fallback corridors cover the same markets', async () => {
  assert.deepEqual([...ids].sort(), allGridMaps().map(m => m.marketId).sort());
  assert.deepEqual(Object.keys(ATLAS).sort(), [...ids].sort());
  assert.equal(await gridFor('__proto__', 'en', offline), null);
  for (const id of ids) {
    const { lon, lat, span } = positions[id];
    assert.ok(valid([lon,lat]) && span > 0 && span < 90, id);
    const en = await gridFor(id, 'en', offline);
    const zh = await gridFor(id, 'zh', offline);
    assert.equal(en.kind, 'schematic', id);
    assert.equal(en.kv, null);
    assert.ok(en.source && zh.source && en.url.startsWith('https://'), id);
    assert.equal(en.url, zh.url);
    assert.ok(en.lines.length && en.lines.every(l => l.length >= 2 && l.every(valid)), id);
    assert.deepEqual(en.lines, zh.lines);
    assert.match(zh.description, /[一-龥]/u);
    assert.doesNotMatch(en.description, /[一-龥]/u);
    assert.ok(en.nodes.length >= 3 && en.nodes.some(n => Math.hypot(
      (n.lon - lon) * Math.cos(lat * Math.PI / 180), n.lat - lat
    ) < span / 3), id);
    for (const [i,n] of en.nodes.entries()) {
      assert.ok(valid([n.lon,n.lat]) && n.name && zh.nodes[i].name, id);
      assert.equal(n.lon, zh.nodes[i].lon);
      assert.equal(n.lat, zh.nodes[i].lat);
    }
  }
});

test('the default grid request uses only the whole attributed backbone', async () => {
  for (const m of allGridMaps()) {
    const requested = [];
    const result = await gridFor(m.marketId, 'en', url => { requested.push(url); return local(url); });
    if (!m.transmissionManifest) {
      assert.deepEqual(requested, []);
      assert.equal(result.kind, 'schematic');
      continue;
    }
    const meta = await read(m.transmissionManifest);
    const backbone = meta.bands.filter(b => b.backbone);
    assert.deepEqual(requested, [m.transmissionManifest, ...backbone.flatMap(b => b.urls)]);
    assert.equal(result.kind, 'mapped', m.marketId);
    assert.equal(result.kv, Math.min(...backbone.map(b => b.minKV)));
    assert.equal(result.fetchedAt, meta.fetchedAt);
    assert.equal(result.source, meta.licence.attribution);
    assert.equal(result.url, meta.licence.url);
    assert.equal(result.lines.length, backbone.reduce((sum,b) => sum + b.lines, 0) - (exclusions[m.marketId] || 0));
    assert.ok(result.lines.every(l => l.length >= 2 && l.every(valid)), m.marketId);
  }
});

test('the expanded line layer includes all voltage bands and retains attribution', async () => {
  for (const id of ids.filter(key => ATLAS[key].manifest)) {
    const meta=await read(ATLAS[id].manifest);
    const data=await gridFor(id,'zh',local,true);
    assert.equal(data.kind,'mapped');
    assert.equal(data.kv,Math.min(...meta.bands.map(b => b.minKV)));
    assert.equal(data.source,meta.licence.attribution);
    assert.equal(data.lines.length,meta.bands.reduce((n,b)=>n+b.lines,0) - (exclusions[id] || 0));
  }
});

test('a missing or mismatched backbone part entirely reverts to the planning schematic', async () => {
  const { manifest } = ATLAS.it;
  const meta = await read(manifest);
  const last = meta.bands.filter(b => b.backbone).at(-1).urls.at(-1);
  const fallback = await gridFor('it', 'zh', offline);
  for (const part of [null, {marketId:'wa'}, {marketId:'it',fetchedAt:'stale'}]) {
    const result = await gridFor('it', 'zh', url => url === last ?
      { ok: !!part, json: () => part } : local(url));
    assert.deepEqual(result, fallback);
  }
});

test('the globe build serves the projection without raw map modules or complete market cases', async () => {
  const plugin = briefing();
  plugin.configResolved({root:fileURLToPath(new URL('../', import.meta.url))});
  const js = await plugin.load(fileURLToPath(new URL('../src/experience/orbitAtlas.js', import.meta.url)));
  assert.equal(js, 'export const ATLAS=' + JSON.stringify(ATLAS) + ';');
  assert.ok(gzipSync(js).length < 24 * 1024);
  assert.doesNotMatch(js, /gridMapData|"(?:sourceCatalog|constraints|substations)":/);
});

test('each market distinguishes its public network review from the geometry vintage', async () => {
  assert.deepEqual(Object.keys(gridReviews).sort(), [...ids].sort());
  for (const id of ids) {
    const map = await gridFor(id, 'en', local);
    assert.equal(map.reviewDate, gridReviews[id].checkedOn || gridReviewDate);
    assert.match(map.reviewDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(map.review, /^https:\/\//);
    assert.doesNotMatch(gridReviews[id].note[0], /[一-龥]/u);
    assert.match(gridReviews[id].note[1], /[一-龥]/u);
    if (map.kind === 'mapped') assert.ok(map.fetchedAt < map.reviewDate);
    else assert.equal(map.fetchedAt, undefined);
  }
  assert.ok(ATLAS.fi.lines.some(line => line.some(([x,y]) => x < 22 && y > 66)));
  const pec = allGridMaps().find(m => m.marketId === 'nem').routes.find(r => r.id === 'pec');
  assert.ok(ATLAS.nem.lines.some(line => JSON.stringify(line) === JSON.stringify(pec.coords)));
});

test('planned German and misclassified Italian lines cannot carry the illustrative flow', async () => {
  for (const id of ['de','it']) {
    const manifest = await read(ATLAS[id].manifest);
    const raw = await read(manifest.bands.find(b => b.band === '380plus').urls[0]);
    const grid = await gridFor(id, 'en', local);
    const paths = new Set(grid.lines.map(p => JSON.stringify(p)));
    const dropped = raw.lines.filter(l => !paths.has(JSON.stringify(l.path)));
    assert.equal(dropped.length, exclusions[id]);
    for (const line of dropped) assert.match(line.name, id === 'de' ? /^(?:Südlink|SuedLink|SuedOstLink|BEI-Interkonnektor)/ : /^Arsiero /);
    const operating = raw.lines.find(l => id === 'de' ? l.name === 'NordLink' : l.name === 'HVDC SA.PE.I.');
    assert.ok(operating && paths.has(JSON.stringify(operating.path)));
  }
});
