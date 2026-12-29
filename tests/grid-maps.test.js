import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/* The aggregator first: maps register themselves as market chunks load, and
   these assertions are properties of the whole COLLECTION. See
   src/markets/gridMapRegistry.all.js. */
import '../src/markets/gridMapRegistry.all.js';
import { allGridMaps } from '../src/markets/gridMapRegistry.js';
import { loadMarketOutlook } from '../src/marketOutlook/load.js';
import {
  gridMapSources, validateGridMapCollection,
} from './helpers/grid-map-validation.js';

test('every public market has its own public-source grid map', () => {
  assert.equal(allGridMaps().length, 26);
  assert.deepEqual(
    allGridMaps().map(map => map.id),
    [
      'wa-grid-map', 'nem-grid-map', 'gb-grid-map', 'de-grid-map', 'it-grid-map',
      'ie-grid-map', 'ro-grid-map', 'pl-grid-map',
      'jp-tokyo-grid-map', 'jp-kyushu-grid-map', 'jp-hokkaido-grid-map',
      'pjm-grid-map', 'ercot-grid-map', 'caiso-grid-map', 'fi-grid-map', 'ca_on-grid-map', 'sa-grid-map', 'es-grid-map',
      'nl-grid-map', 'gr-grid-map', 'pt-grid-map', 'cl-grid-map',
      'se-grid-map', 'dk-grid-map', 'fr-grid-map', 'nz-grid-map',
    ],
  );
  assert.deepEqual(validateGridMapCollection(allGridMaps()), []);
});

test('map details and the investment outlook cite the same grants, fleet sample and capacity rules', async () => {
  const get = id => allGridMaps().find(m => m.marketId === id);
  const es = await loadMarketOutlook('es');
  const grant = get('es').points.find(p => p.id === 'pinalm');
  assert.equal(grant.sourceUrl, es.sources.aid.url);
  const ca = await loadMarketOutlook('caiso');
  const rule = get('caiso').points.find(p => p.id === 'nqc');
  assert.equal(rule.sourceUrl, ca.sources.duration.url);
  const tx = await loadMarketOutlook('ercot');
  const west = get('ercot').points.find(p => p.id === 'permian');
  assert.equal(west.sourceUrl, tx.sources.imm.url);
  for (const i of [0, 1]) {
    const cohort = es.facts.find(f => f.id === 'aid').text[i];
    const fleet = ca.facts.find(f => f.id === 'fleet').text[i];
    const duration = tx.logics.find(l => l.id === 'L3').reading[i];
    for (const [a, b, pattern] of [
      [cohort, grant.note[i], /130/],
      [fleet, get('caiso').periods.current.thesis[i], /17,285/],
      [duration, west.operatingCapacity[i], /1\.83/],
      [ca.facts.find(f => f.id === 'long-duration').text[i], rule.note[i], /2027/],
    ]) {
      assert.match(a, pattern);
      assert.match(b, pattern);
    }
  }
});

test('map source records are unique, public and future-refreshable', () => {
  const sources = gridMapSources(allGridMaps());
  const keys = sources.map(source => `${source.marketMapId}:${source.id}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(sources.length >= allGridMaps().length * 3);

  for (const map of allGridMaps()){
    assert.ok(map.sourceCatalog.some(source => ['A', 'B'].includes(source.automation)),
      `${map.id}: at least one structured/downloadable source is required`);
    const catalogUrls = new Set(map.sourceCatalog.map(source => source.url));
    for (const item of [...map.points, ...map.routes]){
      assert.ok(catalogUrls.has(item.sourceUrl), `${map.id}/${item.id}: source is outside the refresh register`);
    }
  }
});

test('the repository exposes a read-only reachability checker for map sources', async () => {
  const script = await readFile(new URL('../etl/verify-grid-map-sources.mjs', import.meta.url), 'utf8');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(script, /method,\s*redirect:'follow'/);
  assert.match(script, /allGridMaps()/);
  assert.doesNotMatch(script, /writeFile|appendFile|createWriteStream/);
  assert.equal(pkg.scripts['etl:verify:grid-maps'], 'node etl/verify-grid-map-sources.mjs');
});
