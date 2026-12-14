import test from 'node:test';
import assert from 'node:assert/strict';
import { geoMercator } from 'd3-geo';
import { nightWindow } from '../src/components/gridIllumination.js';
import { transmissionSegments } from '../src/components/transmissionGeometry.js';
import { rasterRegion, windows } from '../src/experience/orbitRegions.js';
import { ATLAS } from '../src/experience/orbitAtlas.js';

test('the night texture and grid use the same projected location in all markets', () => {
  for (const [market, data] of Object.entries(ATLAS)) {
    const bounds = windows[rasterRegion(market)];
    const [west, north, east, south] = bounds;
    const points = data.nodes.map(([lonlat]) => lonlat);
    const projection = geoMercator().fitExtent([[36,25],[692,622]], {
      type:'MultiPoint', coordinates:points,
    });
    const window = nightWindow(projection, bounds, 760, 650);
    assert.ok(window.w > 0 && window.h > 0);
    for (const [lon,lat] of points) {
      const [x,y] = projection([lon,lat]);
      const u = window.u + window.du * (x - window.x) / window.w;
      const v = window.v((y - window.y) / window.h);
      assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1, market + ' lies outside the tile');
      assert.ok(Math.abs((west + u * (east - west)) - lon) < 1e-8, market + ' longitude');
      assert.ok(Math.abs((north - v * (north - south)) - lat) < 1e-8, market + ' latitude');
    }
  }
});

test('substation light points keep each recorded location and voltage band', () => {
  const { substations } = transmissionSegments({
    project:coord => coord, dots:true, backboneFloor:220,
    substations:[{ coord:[31.5,50], kv:275 }, { coord:[17,78.5], kv:110 }, { coord:[10,13], kv:400 }],
  });
  assert.deepEqual(substations, [
    { bandClass:'bulk', d:'M31.5 50h0M10 13h0' },
    { bandClass:'detail', d:'M17 78.5h0' },
  ]);
});