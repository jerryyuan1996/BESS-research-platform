/* ---------------------------------------------------------------------------
   Market map boundaries, extracted from the vendored world-atlas TopoJSON.

   Ireland, Romania and Poland took their outlines from Eurostat GISCO over the
   network. Germany, Italy and the NEM take theirs from `world-atlas`, which is
   already a dependency of this project — the home-page globe renders from the
   same file. That means these boundaries regenerate offline and carry the same
   attribution the globe already shows: Natural Earth, via world-atlas.

   The maps are declared "representative national orientation only", so 110m
   resolution is the right resolution: a finer outline would imply a precision
   the markers on top of it do not have.

       npm run refresh:market-boundaries

   Re-run only when world-atlas is upgraded. The output is committed.
   --------------------------------------------------------------------------- */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/* ISO 3166-1 numeric ids, which is how Natural Earth keys its country features.
   The NEM covers the eastern and southern Australian states rather than the
   whole continent; the outline is the country and the market's extent is carried
   by `viewBounds` on its map, exactly as WA's map narrows to one state. */
const TARGETS = [
  { id: 528, out: 'src/markets/nl/nl-boundary.json', name: 'Netherlands' },
  { id: 300, out: 'src/markets/gr/gr-boundary.json', name: 'Greece' },
  { id: 620, out: 'src/markets/pt/pt-boundary.json', name: 'Portugal' },
  { id: 152, out: 'src/markets/cl/cl-boundary.json', name: 'Chile' },
  { id: 276, out: 'src/markets/de/de-boundary.json', name: 'Germany' },
  { id: 380, out: 'src/markets/it/it-boundary.json', name: 'Italy' },
  { id: 36, out: 'src/markets/nem/au-boundary.json', name: 'Australia' },
  /* PJM covers thirteen states and the District of Columbia. Like the NEM, the
     outline is the country and the market's extent is carried by `viewBounds` on
     its map — a US map framed on the whole country would put the PJM footprint
     in one corner of it. The 110m outline includes Alaska and Hawaii, which the
     view bounds crop out. */
  { id: 840, out: 'src/markets/pjm/us-boundary.json', name: 'United States' },
  /* Finland is a single bidding zone covering the whole country, so unlike
     the NEM and PJM the outline IS the market and no view-bounds crop is
     needed. */
  { id: 246, out: 'src/markets/fi/fi-boundary.json', name: 'Finland' },
  /* Spain and Saudi Arabia (2026-10-29): one system operator and one price
     each, so the country is the market. Spain's 110m outline is the peninsula
     alone, which is also the capacity market's scope. */
  { id: 724, out: 'src/markets/es/es-boundary.json', name: 'Spain' },
  { id: 682, out: 'src/markets/sa/sa-boundary.json', name: 'Saudi Arabia' },
];

const round = (n, dp = 3) => Number(n.toFixed(dp));
const roundRing = (ring) => ring.map(([x, y]) => [round(x), round(y)]);
const roundGeometry = (geometry) => {
  if (geometry.type === 'Polygon'){
    return { ...geometry, coordinates: geometry.coordinates.map(roundRing) };
  }
  if (geometry.type === 'MultiPolygon'){
    return { ...geometry, coordinates: geometry.coordinates.map(p => p.map(roundRing)) };
  }
  return geometry;
};

const atlasPath = resolve(ROOT, 'node_modules/world-atlas/countries-110m.json');
const atlas = JSON.parse(await readFile(atlasPath, 'utf8'));
const countries = feature(atlas, atlas.objects.countries).features;

for (const target of TARGETS){
  const match = countries.find(c => Number(c.id) === target.id);
  if (!match) throw new Error(`${target.name}: no feature with id ${target.id} in world-atlas`);

  const out = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: { name: target.name, source: 'Natural Earth 110m via world-atlas' },
      geometry: roundGeometry(match.geometry),
    }],
  };

  const path = resolve(ROOT, target.out);
  await writeFile(path, JSON.stringify(out) + '\n');
  const rings = out.features[0].geometry.type === 'Polygon'
    ? 1 : out.features[0].geometry.coordinates.length;
  console.log(`${target.name.padEnd(14)} → ${target.out}  (${rings} polygon${rings === 1 ? '' : 's'})`);
}

/* ---------------------------------------------------------------------------
   Sub-national outlines.

   ERCOT is a state grid, not a country one — it covers about 90% of the Texas
   load and does not synchronously connect to either interconnection. Cropping
   the US outline to a Texas-shaped window would draw Oklahoma and Louisiana as
   if they were part of the market, so ERCOT takes a state polygon the way
   Western Australia does.

   Unlike the country targets above, this one needs the NETWORK: world-atlas
   ships countries only. Natural Earth's 50m admin-1 file carries subdivisions
   for a handful of large countries, the United States among them, and it is the
   same source scripts/generate-market-zones.mjs already uses for the Australian
   states. The output is committed, so this runs by hand and rarely.
   --------------------------------------------------------------------------- */
const NE_ADMIN1_50M = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson';

const ADMIN1_TARGETS = [
  { match: f => f.properties?.iso_3166_2 === 'US-TX',
    out: 'src/markets/ercot/tx-boundary.json', name: 'Texas' },
  /* CAISO is not the whole of California — the municipal utilities, LADWP and
     SMUD among them, sit outside it — but the state outline is the right frame
     for the same reason Texas is for ERCOT, and the scope note says so. */
  { match: f => f.properties?.iso_3166_2 === 'US-CA',
    out: 'src/markets/caiso/ca-boundary.json', name: 'California' },
  /* Ontario is one province and one system operator, so the provincial outline
     is the market, as it is for Finland. */
  { match: f => f.properties?.iso_3166_2 === 'CA-ON',
    out: 'src/markets/ca_on/on-boundary.json', name: 'Ontario' },
];

if (ADMIN1_TARGETS.length){
  const res = await fetch(NE_ADMIN1_50M);
  if (!res.ok) throw new Error(`Natural Earth admin-1 fetch failed: ${res.status}`);
  const admin1 = await res.json();

  for (const target of ADMIN1_TARGETS){
    const match = admin1.features.find(target.match);
    if (!match) throw new Error(`${target.name}: no matching admin-1 feature`);

    const out = {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: { name: target.name, source: 'Natural Earth 50m admin-1' },
        geometry: roundGeometry(match.geometry),
      }],
    };

    const path = resolve(ROOT, target.out);
    await writeFile(path, JSON.stringify(out) + '\n');
    const rings = out.features[0].geometry.type === 'Polygon'
      ? 1 : out.features[0].geometry.coordinates.length;
    console.log(`${target.name.padEnd(14)} → ${target.out}  (${rings} polygon${rings === 1 ? '' : 's'})`);
  }
}
