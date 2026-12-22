// A priced market needs its own calibrated inputs. These are research files only.
// Keep the public evidence, the reason for each missing input and the route independent.
export function unpricedComparison({ thesis, pathway, pipelineRatio, gaps, capacity = false, toll = false }) {
  const unavailable = {
    capexPerMW: ['Need a priced scope covering the plant, civil works and connection at this site.', '缺少覆盖本站设备、土建与接网工程的完整报价。'],
    opexPerMW: ['Confirm recurring grid, maintenance, insurance and land costs at the site.', '需核实项目每年承担的网费、运维、保险和用地成本。'],
    feePct: ['Obtain the signed dispatch agreement and its fee basis.', '需取得已签调度协议及收费基数。'],
    grantPct: ['Check eligibility, cash received and any recovery rights for the specific asset.', '需核实项目资格、已收补助与追回条款。'],
    degr: ['Obtain the warranted usable energy at the intended cycling rate.', '需取得与计划循环次数匹配的可用电量质保曲线。'],
    ...gaps,
  };
  return {
    researchOnly: true,
    engineReady: false,
    archetype: { powerMW: 50, durationHours: 4 },
    capabilities: {
      capacityMarket: capacity, merchant: true, ancillaryServices: true, tolling: toll,
    },
    baseStrategy: toll ? 'toll' : 'mer',
    economics: {
      ...Object.fromEntries(Object.keys(unavailable).map(key => [key, null])),
      unavailable,
    },
    ranges: {},
    narrative: {
      archetype: [`50 MW, 4 h · ${pathway[0]}`, `50兆瓦、4小时 · ${pathway[1]}`],
      thesis, pipelineRatio,
    },
  };
}

// The source drawers and dataset register share the same evidence records.
export function researchSource(file, date, cy, url, use, { issuer = false, format = 'HTML', frequency = 'On update', checked = '2026-12-21' } = {}) {
  return {
    file, date, cy, url, use,
    status: issuer ? ['Issuer disclosure', '业主披露'] : ['Public authority or operator', '监管或运营机构'],
    provenance: {
      authority: issuer ? 'counterparty-reported' : 'official',
      publication: 'final', availability: 'public', verification: 'verified',
    },
    authority: 'observed', historical: date, forecast: '—', frequency, format,
    machineReadable: 'No', automation: 'D — read', lastChecked: checked, freshness: 'Current',
  };
}

export const researchTabs = ({ name, support, energy, services }) => [
  ['home', ['Overview', '总览']],
  ['case', ['Investment Case', '投资判断']],
  ['entry', ['Entry costs', '进入成本']],
  ['story', [name[0] + ' market history', name[1] + '市场演进']],
  ['capacity', support],
  ['energy', energy],
  ['services', services],
  ['duration', ['Duration', '储能时长']],
  ['pipeline', ['Market competition', '项目竞争']],
  ['grid', ['Grid connection', '并网']],
  ['portfolio', ['Capital and exit', '资本与退出']],
  ['data', ['Evidence and method', '证据与方法']],
];
