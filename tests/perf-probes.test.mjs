import test from 'node:test';
import assert from 'node:assert/strict';
import { chunkLinks } from '../scripts/perf/chunk-links.mjs';
import { marketRoutes, routes, selectRoutes } from '../scripts/perf/routes.mjs';
import { parseRoute } from '../src/app/router.js';

test('chunk accounting handles comments, re-exports and imports inside functions', () => {
  const { imports, dynamics } = chunkLinks(`/* empty css */import './side.js';
    import item, {a as b} from "./data.js";
    export {thing} from './source.js';
    export * from './all.js';
    const ignored = 'import("./string.js")';
    // import "./comment.js"
    export const delayed = () => import(/* split */ './next.js');
  `);
  assert.deepEqual(imports, new Set(['side.js','data.js','source.js','all.js']));
  assert.deepEqual(dynamics, new Set(['next.js']));
});

test('performance probes stay on public routes and reject unknown subsets', () => {
  assert.equal(new Set(routes.map(r => r.id)).size, 11);
  for (const r of [...routes, ...['gb','pl','ie','ro'].flatMap(marketRoutes)]){
    const url = new URL(r.path, 'https://example.invalid');
    const parsed = parseRoute(url.pathname);
    if (url.pathname.startsWith('/markets/')) assert.equal(parsed.name, 'market', r.id);
    assert.ok(r.ready);
  }
  assert.deepEqual(selectRoutes(routes, ['home']).map(r => r.id), ['home']);
  assert.throws(() => selectRoutes(routes, ['home','typo']));
  assert.throws(() => selectRoutes(routes, []));
  assert.throws(() => marketRoutes('unknown'));
});
