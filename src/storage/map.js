// Download the atlas geometry only when readers select the globe.
import { geoPath, geoEquirectangular } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
const draw = geoPath(
	geoEquirectangular()
		.scale(2048 / Math.PI)
		.translate([2048, 1024]),
).digits(1);
export const geog = feature(world, world.objects.countries).features.map((f) => [Number(f.id || 0), draw(f)]);
