import test from 'node:test';
import assert from 'node:assert/strict';
import { researchMarkets } from '../src/markets/research.js';
import { orbitalFrame } from '../src/experience/planet.js';
import { positions } from '../src/experience/orbitPositions.js';
import { researchCities } from '../src/experience/orbitCities.js';
import { rasterRegion, windows } from '../src/experience/orbitRegions.js';

test('research locations provide bilingual landmarks in frame without creating a network', () => {
  assert.deepEqual(Object.keys(researchCities).sort(),researchMarkets.map(m=>m.id).sort());
  for (const {id,coordinates:[lon,lat],span,region} of researchMarkets) {
    assert.equal(positions[id],undefined,id);
    const places = researchCities[id];
    assert.ok(places.length >= 3,id);
    assert.equal(new Set(places.map(p=>p[2])).size,places.length,id);
    const [west,north,east,south] = region === 'europe' ? windows[rasterRegion(id)] : [-180,90,180,-90];
    const camera = orbitalFrame({lon,lat,zoom:3},1000,1000);
    const radius = camera.radius*span*Math.PI/360;
    for (const [eastDeg,northDeg,en,zh] of places) {
      assert.match(en,/[a-z]/i,id);
      assert.match(zh,/\p{Script=Han}/u,id);
      assert.ok(eastDeg>west && eastDeg<east && northDeg>south && northDeg<north,en);
      const [x,y,z] = camera.project(eastDeg,northDeg);
      assert.ok(z>0 && Math.abs(x-camera.x)<radius && Math.abs(y-camera.y)<radius,en);
    }
  }
});
