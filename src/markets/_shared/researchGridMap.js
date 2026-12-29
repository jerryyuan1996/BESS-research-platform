import { registerGridMap } from '../gridMapRegistry.js';
import { gridReviews } from '../../experience/gridReview.js';

const boundarySource = {
	label: ['Natural Earth 1:50m · world-atlas', 'Natural Earth 1:5000 万 · world-atlas'],
	url: 'https://github.com/topojson/world-atlas',
};

// Keep geography independent of the portfolio's congestion and valuation data.
export function researchGridMap(id, name, boundary, grid) {
	const checkedAt = gridReviews[id].checkedOn;
	const catalog = new Map();
	function add(url, owner, title, structured = false) {
		if (catalog.has(url)) return;
		catalog.set(url, {
			id: id + '-' + (catalog.size + 1), owner, title, url, checkedAt,
			format: structured ? 'TopoJSON' : /\.pdf/i.test(url) ? 'PDF' : 'HTML',
			automation: structured ? 'B' : 'C', cadence: 'As revised',
			licence: structured ? 'Natural Earth public domain' : 'Publisher terms',
		});
	}
	add(boundarySource.url, 'Natural Earth', boundarySource.label[0], true);
	add(grid.sourceUrl, grid.source, name[0] + ' electricity network');
	for (const item of grid.overview) add(item.url, item.publisher, item.title[0]);
	function feature(item) {
		add(item.sourceUrl, item.source, item.name[0]);
		if (item.periods.length !== 1 || item.periods[0] !== 'future') return item;
		return {
			layer: 'plan', planClass: 'planned', planClassLabel: ['Planned build', '规划建设'],
			planYear: null, planStatus: item.status || item.plannedCapacity || item.note, ...item,
		};
	}
	const map = {
		...grid, id: id + '-grid-map', marketId: id, researchOnly: true,
		title: [name[0] + ' · Electricity network', name[1] + ' · 电网'],
		ariaLabel: [name[0] + ' interactive grid map', name[1] + '交互电网地图'],
		boundary, boundarySource, defaultPeriod: 'current', periodOrder: ['past', 'current', 'future'],
		layers: {
			node: { label: ['Network nodes & storage', '电网节点与储能'] },
			generation: { label: ['Generation', '发电'] },
			load: { label: ['Demand', '用电负荷'] },
			route: { label: ['Corridors', '输电走廊'] },
		},
		points: grid.points.map(feature), routes: grid.routes.map(feature),
		sourceCatalog: [...catalog.values()],
	};
	registerGridMap(map, id);
	return map;
}
