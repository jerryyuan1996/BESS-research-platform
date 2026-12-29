// Public-domain Natural Earth 1:50m, pinned through world-atlas.
// Select whole polygons for the studied grids, excluding remote possessions.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';

const world = createRequire(import.meta.url)('world-atlas/countries-50m.json');
const extents = {
	se: [752,10,25,55,70],
	dk: [208,7.8,15.4,54,58],
	fr: [250,-6,8.4,42,52],
	nz: [554,166,179,-48,-34],
};
for (const [id,[code,w,e,s,n]] of Object.entries(extents)) {
	const country = feature(world, world.objects.countries.geometries.find(g => +g.id === code));
	const polygons = country.geometry.coordinates.filter(([[[x,y]]]) => w <= x && x <= e && s <= y && y <= n);
	if (!polygons.length) throw new Error('Missing polygons for ' + id);
	country.geometry.coordinates = polygons;
	const json = JSON.stringify({ type:'FeatureCollection', features:[country] },
		(_, value) => typeof value === 'number' ? +value.toFixed(3) : value);
	await writeFile(new URL('../src/markets/' + id + '/' + id + '-boundary.json', import.meta.url), json + '\n');
}
