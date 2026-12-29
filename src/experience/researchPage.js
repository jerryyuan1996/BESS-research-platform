// The app shell and comparison table need no map dependencies. Resolve the
// selected geography alongside its reader and model on detail routes only.
const maps = {
	se: () => import('../markets/se/gridMapData.js'),
	dk: () => import('../markets/dk/gridMapData.js'),
	fr: () => import('../markets/fr/gridMapData.js'),
	nz: () => import('../markets/nz/gridMapData.js'),
};

export const loadResearchGrid = id => maps[id]();

export function loadResearchPage(market) {
	return Promise.all([
		import('./researchProfile.js'), market.loadProfile(), loadResearchGrid(market.manifest.id),
	]);
}
