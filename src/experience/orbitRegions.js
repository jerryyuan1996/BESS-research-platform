// Pixel-aligned windows of the NASA Earth Observatory Black Marble (2016)
// 3 km global raster. Longitudes/latitudes are degrees west, north, east, south.
// Use one texture per region so a phone never has to decode a 13500 px image.
export const windows = {
	europe: [-20, 76, 46, 30],
	america: [-134, 60, -56, 18],
	chile: [-88, -10, -54, -58],
	japan: [120, 50, 154, 24],
	australia: [100, -6, 166, -50],
	zealand: [160, -28, 180, -54],
	arabia: [22, 42, 68, 6],
};
// Finer resolution for small, densely populated market windows. Kept apart
// from the 3 km windows because each set is cropped on its own pixel grid.
export const detailWindows = {
	europe: [-11.25, 73.125, 33.75, 30.9375],
	japan: [118.125, 50.625, 157.5, 22.5],
};
export function rasterRegion(id) {
	if (id === 'nz') return 'zealand';
	if (id === 'cl') return 'chile';
	if (id.startsWith('jp_')) return 'japan';
	if (['ca_on', 'ercot', 'caiso', 'pjm'].includes(id)) return 'america';
	if (id === 'wa' || id === 'nem') return 'australia';
	if (id === 'sa') return 'arabia';
	return 'europe';
}
