import { registerGridMap } from './gridMapRegistry.js';

const outline = 'https://github.com/topojson/world-atlas';
const source = (id, [owner, title, url], boundary = false) => ({
  id, owner, title, url, format: boundary ? 'TopoJSON' : url.includes('.pdf') ? 'PDF' : 'HTML',
  cadence: 'Periodic', licence: boundary ? 'Public domain (Natural Earth)' : 'Public reference, link only',
  automation: boundary ? 'B' : 'C', checkedAt: '2026-12-21',
});

// Locations are city anchors for questions. They carry no project MW or inferred network rating.
export function researchGrid(id, boundary, { title, thesis, implication, references, locations }) {
  const sourceCatalog = [
    ...references.map((ref, i) => source(id + '-map-' + i, ref)),
    source(id + '-map-boundary', ['Natural Earth via world-atlas', 'Countries, 110m', outline], true),
  ];
  const points = locations.map(([key, name, coord, note, investor]) => ({
    id: key, name, coord, note, investor, kind: 'node', subtype: ['City reference', '城市参考点'],
    periods: ['current', 'future'], source: references[1][1], sourceUrl: references[1][2], size: 1, label: true,
  }));
  const map = {
    id: id + '-grid-map', title, ariaLabel: title, defaultPeriod: 'current', defaultSelectedId: points[0].id,
    boundary, boundarySource: { label: ['Natural Earth 110m via world-atlas', 'Natural Earth 110m（world-atlas）'], url: outline },
    periodOrder: ['current', 'future'],
    periods: {
      current: { label: ['Today', '当前'], kicker: title, thesis, implication },
      future: { label: ['Stress test', '压力测试'], kicker: ['Change one constraint', '改变一项约束'], thesis: implication,
        implication: ['Obtain written terms for the specific site before assigning a value.', '取得具体场站的书面条款后再估值。'] },
    },
    layers: { node: { label: ['Regional checks', '区域核查'] }, generation: { label: ['Generators', '电源'] },
      load: { label: ['Demand', '负荷'] }, route: { label: ['Corridors', '通道'] }, plan: { label: ['Planned build', '规划建设'] } },
    points, routes: [], sourceCatalog,
    scope: ['Markers locate cities for regional checks. Confirm substation coordinates and available capacity with the operator.',
      '标记为城市位置，供分区核查。变电站位置和可接入容量须向运营商确认。'],
  };
  registerGridMap(map, id);
  return map;
}
