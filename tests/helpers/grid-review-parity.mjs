import assert from 'node:assert/strict';

// Check the dated corrections, then put just those fields back on a copy
// for the historical section digests. The original fixtures remain immutable.
export function beforeNetworkReview(sections, id) {
  if (id !== 'ro' && id !== 'nem') return sections;
  const grid = sections.grid;
  const [first, ...others] = grid.blocks;
  const [block, ...rest] = first.blocks;
  assert.equal(block.t, 'geo-grid-map');
  const map = structuredClone(block.data);
  const point = key => map.points.find(p => p.id === key);
  const route = key => map.routes.find(p => p.id === key);
  const source = key => map.sourceCatalog.find(p => p.id === key).url;

  if (id === 'nem') {
    assert.match(point('wagga').note[0], /eastern end/);
    assert.match(point('broken-hill').note[0], /north of/);
    assert.deepEqual(route('pec').coords, [[139.08,-33.98],[142.19,-34.17],[144.09,-34.65],[145.84,-35.21],[147.37,-35.12]]);
    point('wagga').note = ['Where three interconnector-scale flows meet: Project EnergyConnect from South Australia, HumeLink from the Snowy scheme and VNI West from Victoria.',
      '三条互联规模潮流的交汇点：来自南澳的Project EnergyConnect、来自雪山工程的HumeLink，以及来自维多利亚的VNI West。'];
    point('broken-hill').note = ['Far-western NSW node on the Project EnergyConnect alignment.', '新州极西部节点，位于Project EnergyConnect线路走向上。'];
    route('pec').coords = [[139.08,-33.98],[142.19,-34.31],[147.37,-35.12]];
  } else {
    const east = route('cernavoda-stalpu');
    const second = route('gutinas-smardan');
    const west = route('western-ring');
    const current = route('ro-gura-existing');
    assert.deepEqual(current.periods, ['current','future']);
    assert.deepEqual(current.coords.at(-1), east.coords[0]);
    assert.deepEqual(east.periods, ['future']);
    assert.equal(current.sourceUrl, source('ro-network-study'));
    assert.equal(east.sourceUrl, source('ro-eastern-section'));
    assert.equal(second.sourceUrl, source('ro-construction-report'));
    assert.equal(west.sourceUrl, second.sourceUrl);
    assert.match(second.planStatus[0], /Phase II under way/);
    assert.match(west.planStatus[0], /completed in May 2026/);
    assert.match(point('stalpu').note[0], /already connects/);
    assert.match(point('gutinas').note[0], /second implementation phase/);
    assert.equal(east.planYear, null);
    assert.equal(second.planYear, null);
    assert.deepEqual(map.sourceCatalog.splice(0,3).map(s => [s.id,s.checkedAt]),
      ['ro-network-study','ro-construction-report','ro-eastern-section'].map(k => [k,'2026-12-14']));
    map.routes = map.routes.filter(r => r !== current);
    point('stalpu').note = ['The planned Cernavodă–Stâlpu corridor closes part of the south-east-to-centre transfer path.','规划切尔纳沃德—斯特尔普走廊补强东南至中部送电路径。'];
    point('gutinas').note = ['A central-eastern node in the planned double-circuit reinforcement toward Smârdan.','规划通往斯默尔丹双回路增容线路上的中东部节点。'];
    const plan = { source:'Transelectrica RET Development Plan 2026–2035', sourceUrl:source('ro-transelectrica-plan') };
    const status = ['Named work in the adopted RET plan; no published construction start','已列入通过的RET规划的具名工程；未公布开工时间'];
    Object.assign(east, plan, {
      planYear:2030, planStatus:status,
      name:['Cernavodă–Stâlpu 400 kV corridor','切尔纳沃德—斯特尔普400千伏走廊'],
      coords:[[28.04,44.34],[27.45,44.55],[26.72,45.00]],
      note:['A named reinforcement for evacuating nuclear and renewable generation from the south-east.','用于送出东南部核电及新能源的具名增容工程。'],
      endpoints:['Cernavodă ↔ Stâlpu','切尔纳沃德 ↔ 斯特尔普'],
      status:['Development-plan programme; section-by-section delivery must be checked','发展规划工程；须逐区段核查交付状态'],
    });
    Object.assign(second, {
      planYear:2030, planStatus:status,
      note:['Planned eastern double-circuit reinforcement studied for renewable and conventional connections.','面向新能源及常规电源并网研究的规划东部双回路增容线路。'],
      source:'Transelectrica Gutinaș–Smârdan study', sourceUrl:source('ro-transelectrica-smardan'),
      status:['Planned; public studies completed, delivery remains a project milestone','规划中；公共研究已完成，交付仍属项目里程碑'],
    });
    Object.assign(west, plan, {
      planStatus:['Named work group in the adopted RET plan; transfer capability is scenario-dependent','已列入通过的RET规划的具名工程组；输送能力取决于情景'],
    });
  }
  return { ...sections, grid: { ...grid, blocks: [{ ...first, blocks: [{...block, data:map}, ...rest] }, ...others] } };
}
