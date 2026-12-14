// The same physical renderer powers the landing page and the country reader.
// Load it with the country outlines only when the atlas is opened.
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
export { orbitalFrame as frame, makePlanet } from '../experience/planet.js';
export const geog = new Map(
	feature(world, world.objects.countries).features.map(({ id, geometry: g }) => [
		Number(id),
		g.type === 'Polygon' ? g.coordinates : g.coordinates.flat(),
	]),
);
