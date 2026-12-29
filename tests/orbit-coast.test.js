import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { positions } from '../src/experience/orbitPositions.js';
import { frame } from '../src/experience/planet.js';

const raw = await readFile(new URL('../public/orbit/coast.json', import.meta.url));
const research = await readFile(new URL('../public/orbit/research-coast.json', import.meta.url));
const coast = {...JSON.parse(raw), ...JSON.parse(research)};

test('regional shoreline files cover every globe frame within their lazy load budgets', () => {
  assert.deepEqual(Object.keys(coast).sort(), Object.keys(positions).sort());
  assert.ok(gzipSync(raw).length < 100 * 1024);
  assert.ok(gzipSync(research).length < 30 * 1024);
  for (const [id,lines] of Object.entries(coast)) {
    const view = positions[id];
    const camera = frame({...view,zoom:1},1000,1000);
    const unit = camera.radius * view.span * Math.PI / 180;
    let visible = 0;
    for (const line of lines) {
      assert.ok(line.length > 1, id);
      for (const [lon,lat] of line) {
        assert.ok(Number.isFinite(lon) && Math.abs(lon) <= 180, id);
        assert.ok(Number.isFinite(lat) && Math.abs(lat) <= 90, id);
        const [x,y,z] = camera.project(lon,lat);
        const dx = Math.abs(x-camera.x)/unit, dy = Math.abs(y-camera.y)/unit;
        assert.ok(z > 0 && dx < 1.08 && dy < .80, id + ' is outside the regional crop');
        if (dx < .51 && dy < .51) visible++;
      }
    }
    assert.ok(visible > 5, id + ' has no shoreline in the visible frame');
  }
});

test('both inland markets retain Great Lakes shores and the main island markets retain their coasts', () => {
  // These are reference locations on the coast, not grid connection points.
  for (const [id,x,y] of [
    ['ca_on',-79.38,43.64], ['pjm',-81.7,41.51], ['jp_tokyo',139.8,35.6],
    ['jp_kyushu',130.4,33.6], ['jp_hokkaido',141.33,43.2],
    ['wa',115.74,-32.05], ['nem',151.25,-33.85], ['gb',-3.18,55.98],
  ]) {
    assert.ok(coast[id].flat().some(([lon,lat]) => Math.hypot(lon-x,lat-y) < .20), id);
  }
});
