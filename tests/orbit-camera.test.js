import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalFrame as frame } from '../src/experience/planet.js';
import { positions } from '../src/experience/orbitPositions.js';
import { cities } from '../src/experience/orbitCities.js';
import { rasterRegion, windows } from '../src/experience/orbitRegions.js';

test('each market has bilingual city landmarks in its own night-light tile and camera frame', () => {
  assert.deepEqual(Object.keys(cities).sort(), Object.keys(positions).sort());
  for (const [id, places] of Object.entries(cities)) {
    const [west,north,east,south] = windows[rasterRegion(id)];
    const view = positions[id];
    const cam = frame({...view,zoom:3},1000,1000);
    const span = cam.radius * view.span * Math.PI / 180;
    assert.ok(places.length >= 3, id);
    assert.equal(new Set(places.map(p=>p[2])).size, places.length, id);
    for (const [lon,lat,en,zh] of places) {
      const label = id+' / '+en;
      assert.match(en, /[a-z]/i, label);
      assert.match(zh, /\p{Script=Han}/u, label);
      assert.ok(lon>west && lon<east && lat>south && lat<north, label);
      const [x,y,z] = cam.project(lon,lat);
      assert.ok(z>0 && Math.abs(x-cam.x)<span/2 && Math.abs(y-cam.y)<span/2, label);
    }
  }
});

test('city pins, night lights and the network project to the same location across the antimeridian and zoom', () => {
  for(const [w,h] of [[390,480],[970,802]]) {
    for(const zoom of [1,1.35,1.8,2,7,15]) {
      for(const center of [{lon:179,lat:-20},{lon:-176,lat:68}, ...Object.values(positions)]) {
        const cam=frame({...center,zoom},w,h);
        for(const [dx,dy] of [[0,0],[12,3],[-32,-8],[60,5],[2,-7]]) {
          const east=center.lon+dx, north=center.lat+dy;
          const [sx,sy,visible]=cam.project(east,north);
          if(visible<=0)continue;
          const x=(sx-cam.x)/cam.radius, y=(cam.y-sy)/cam.radius;
          const mu=Math.sqrt(Math.max(0,1-x*x-y*y));
          const scale=cam.focal/(1+cam.inverse*mu);
          const z=(mu+cam.inverse)/(1+cam.inverse*mu);
          const lon=cam.lon+Math.atan2(x*scale,z*cam.cos-y*scale*cam.sin)*180/Math.PI;
          const lat=Math.asin(y*scale*cam.cos+z*cam.sin)*180/Math.PI;
          assert.ok(Math.abs(visible-mu)<1e-8);
          assert.ok(Math.abs(lon-east)<1e-8&&Math.abs(lat-north)<1e-8);
        }
      }
    }
  }
});
