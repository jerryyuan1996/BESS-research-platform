// Build and test only. The client never imports the complete market dashboards,
// narratives, planning scenarios, or raw point catalogues to draw the globe.
import '../markets/gridMapRegistry.all.js';
import { allGridMaps } from '../markets/gridMapRegistry.js';
import { researchCities } from './orbitCities.js';

// Landmarks are approximate localities, in label priority order. A point key
// reuses a current location from the existing grid chapter. Extra city centers
// orient the reader where that chapter covers price areas or contracts only.
// A route key reuses the chapter's current schematic. Explicit connections
// below symbolize regional exchanges from the linked operators' maps, never
// trace surveyed circuits or imply that a specific site can connect.
const focus = {
  wa: {
    places: [
      ['perth-demand','Perth','珀斯'], ['collie-node','Collie','科利'],
      ['three-springs-node','Three Springs','三泉镇'], ['merredin-node','Merredin','梅里登'],
    ],
    route: ['wa-current-north-ac','wa-current-south-ac','wa-current-east-ac'],
    source: 'Energy Policy WA',
    text: ['Perth and coastal industry share the southwest grid. Check how much power the site can export during capacity calls.',
      '珀斯和沿海工业区共用西南电网。先核对容量调用时，场站能向电网送出多少功率。'],
  },
  nem: {
    places: [
      ['sydney','Sydney','悉尼'], ['melbourne','Melbourne','墨尔本'], ['brisbane','Brisbane','布里斯班'],
      ['adelaide','Adelaide','阿德莱德'], ['cairns','Cairns','凯恩斯'], ['hobart','Hobart','霍巴特'],
    ],
    // The second section was energised in November. Reuse the staged-release
    // corridor from the market map and keep the Victorian spur distinct.
    route: ['pec'],
    paths: [
      ['cairns','mackay','rockhampton','gladstone','bundaberg','brisbane','armidale','tamworth','hunter','newcastle','sydney'],
      ['sydney','wollongong','bannaby','wagga',[146.9,-36.1],'melbourne'],
      ['adelaide','mount-gambier',[141.63,-38.14],'ballarat','melbourne','latrobe',[146.87,-41.06],'launceston','hobart'],
      ['adelaide','robertstown'], [[142.19,-34.31],[142.19,-34.17]],
      ['adelaide',[140.6,-34.28],[142.19,-34.31],'kerang','bendigo','melbourne'],
    ],
    source: 'AEMO',
    url: 'https://www.aemo.com.au/-/media/files/initiatives/project-energyconnect/meeting-documents/2026/pec-mi-constraints-and-loop-flows-6-august.pdf?rev=fc26c0769ffd4aceb156a883af12a40d&sc_lang=en#page=8',
    text: ['Interconnectors link five price regions. Test how often local constraints keep a battery from selling at the regional price.',
      '联络线连接五个电价区。先查当地线路受限时，电池有多少次无法按区域价格卖电。'],
  },
  gb: {
    places: [
      ['london-load','London','伦敦'], ['central-belt-load','Central Belt','苏格兰中部'],
      ['humber-load','Humber','亨伯'], ['south-wales-load','South Wales','南威尔士'],
      ['peterhead','Peterhead','彼得黑德'],
    ],
    route: ['existing-ac-backbone','western-link'],
    source: 'NESO',
    text: ['Scottish wind and southern demand sit on opposite sides of key constraints. Check which dispatch instructions the site can serve.',
      '苏格兰风电和南部负荷分处输电瓶颈两侧。先查项目所在位置能响应哪些调度指令。'],
  },
  de: {
    places: [
      ['ruhr','Rhine–Ruhr','莱茵–鲁尔'], ['munich','Munich','慕尼黑'],
      [[9.99,53.55],'Hamburg','汉堡'], [[13.4,52.52],'Berlin','柏林'],
    ],
    paths: [
      ['north-wind',[9.99,53.55],[9.73,52.37],[9.48,51.31],'grafenrheinfeld','munich'],
      [[9.99,53.55],[8.8,53.08],'ruhr',[8.68,50.11],[9.18,48.78]],
    ],
    source: 'BNetzA',
    url: 'https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Versorgungssicherheit/Strom_FAQ/start.html',
    text: ['Northern wind must reach western and southern loads. Check whether congestion limits charging, discharge or both at this site.',
      '北部风电要送往西部和南部负荷中心。核实当地拥堵会限制充电、放电，还是两者都受限。'],
  },
  it: {
    places: [
      ['milan','Milan','米兰'], ['rome','Rome','罗马'], [[14.27,40.85],'Naples','那不勒斯'],
      [[13.36,38.12],'Palermo','巴勒莫'], [[9.12,39.22],'Cagliari','卡利亚里'],
    ],
    // Adjacent bidding zones. No proposed subsea cables appear in this layer.
    paths: [
      ['milan',[11.34,44.5],[11.25,43.77],'rome',[14.27,40.85],'south-renewables',[16.6,38.9],[15.55,38.19],[13.36,38.12]],
      [[9.12,39.22],[9.65,40.15],[11.8,42.1],'rome'],
    ],
    source: 'Terna',
    url: 'https://dati.terna.it/en/market-adequacy/transit-limit-between-market-zones',
    text: ['Transfer limits separate the islands and southern generation from northern demand. Verify the project’s price zone before valuing its revenues.',
      '岛屿和南部电源向北部负荷中心送电，受跨区输电能力限制。估算收入前，先确认项目在哪个电价区结算。'],
  },
  ie: {
    places: [
      [[-6.26,53.35],'Dublin','都柏林'], [[-5.93,54.6],'Belfast','贝尔法斯特'],
      [[-8.47,51.9],'Cork','科克'], ['moneypoint-node','Moneypoint','莫尼波因特'],
    ],
    route: ['ie-current-ac-backbone','ie-existing-north-south','ie-ewic','ie-greenlink','ie-moyle'],
    source: 'EirGrid',
    text: ['Wind output in the west and demand around Dublin can diverge. Check the local export limit before valuing peak sales.',
      '西部风电与都柏林周边负荷并不同步。测算高峰售电收入前，先查项目所在地的送出上限。'],
  },
  ro: {
    places: [
      ['bucharest-demand','Bucharest','布加勒斯特'], ['arad','Arad','阿拉德'],
      ['smardan','Galați','加拉茨'], ['sibiu-south','Sibiu','锡比乌'],
    ],
    route: ['ro-current-backbone','ro-gura-existing'],
    source: 'Transelectrica',
    text: ['Generators and batteries in the southeast compete for export capacity. Check which network upgrades must finish before the site can discharge.',
      '东南部电源与储能共用有限的送出通道。查清哪些电网扩建工程投运后，项目才能放电上网。'],
  },
  pl: {
    places: [
      ['warsaw-demand','Warsaw','华沙'], ['gdansk-demand','Gdańsk','格但斯克'],
      ['silesia-demand','Upper Silesia','上西里西亚'], ['lower-silesia-demand','Lower Silesia','下西里西亚'],
    ],
    route: ['pl-current-backbone'],
    source: 'PSE',
    text: ['Northern coastal supply must reach demand inland. Check which reinforcements the offered connection depends on.',
      '北部沿海电源要送往内陆负荷中心。核实并网方案依赖哪些线路扩建。'],
  },
  jp_tokyo: {
    places: [
      ['tokyo-core-load','Tokyo','东京'], ['tokyo-shin-fuji','Shin-Fuji','新富士'],
      ['tokyo-choshi','Chōshi','铫子'], ['tokyo-inzai','Inzai','印西'],
    ],
    route: ['tokyo-current-backbone','tokyo-tohoku-intertie','tokyo-chubu-fc'],
    source: 'TEPCO PG',
    text: ['Tokyo draws on regional ties as well as local supply. Check whether the charging window overlaps peak industrial demand around the bay.',
      '东京用电由本地电源和跨区联络线共同供应。核对电池充电窗口是否撞上湾区工业用电高峰。'],
  },
  jp_kyushu: {
    places: [
      ['kyushu-fukuoka-load','Fukuoka','福冈'], ['kyushu-kumamoto-load','Kumamoto','熊本'],
      ['kyushu-moji','Moji','门司'], [[130.56,31.59],'Kagoshima','鹿儿岛'],
    ],
    route: ['kyushu-current-backbone','kyushu-kanmon'],
    source: ['Kyushu Electric','九州电力'],
    url: 'https://www.kyuden.co.jp/td/service/wheeling/disclosure.html',
    text: ['The Kanmon tie links Kyushu with Honshu. Check whether the battery can take surplus solar when exports are constrained.',
      '关门联络线连接九州与本州。外送受限时，要确认电池能否充电、吸收富余光伏电量。'],
  },
  jp_hokkaido: {
    places: [
      ['hokkaido-sapporo-load','Sapporo','札幌'], ['hokkaido-hokuto','Hokuto','北斗'],
      ['hokkaido-kita-shintoku','Shintoku','新得'], [[144.2,43.05],'Kushiro area','钏路地区'],
    ],
    route: ['hokkaido-current-backbone','hokkaido-kitahon-existing'],
    source: ['HEPN','北海道电力网络'],
    text: ['The link to Honshu limits exports from the island. Test whether local buyers can absorb the battery’s output when that link is full.',
      '北海道向本州送电受联络线容量限制。通道满载时，要核实岛内买方能否消纳电池放出的电量。'],
  },
  pjm: {
    places: [
      ['novadc','N. Virginia','弗吉尼亚北部'], ['ohiovalley','Ohio Valley','俄亥俄河谷'],
      ['njload','New Jersey','新泽西'], ['chicago','Chicago','芝加哥'],
    ],
    // The capacity and regulation footprints are market definitions, not
    // transmission paths. Only show the west-to-east transfer.
    route: ['west-east'],
    paths: [['ohiovalley','appalachia','baltdc','njload']],
    source: 'PJM',
    url: 'https://www.pjm.com/-/media/DotCom/committees-groups/committees/teac/2026/20260106/20260106-2025-rtep-window-1-constructability-and-cost-analysis-report.pdf#page=8',
    text: ['Demand in northern Virginia and the Mid-Atlantic puts pressure on west-to-east transfers. Check delivery rights into the target load zone.',
      '弗吉尼亚北部和大西洋中部沿岸的用电增长，加大了西电东送压力。先查项目能否向目标负荷区交付容量。'],
  },
  ercot: {
    places: [
      ['dfw','Dallas–Fort Worth','达拉斯–沃思堡'], ['houston','Houston','休斯敦'],
      ['permian','Permian Basin','二叠纪盆地'], ['southtx','South Texas','南得州'],
    ],
    route: ['west-to-load','south-to-houston'],
    paths: [['dfw',[-96.38,30.63],'houston']],
    source: 'ERCOT',
    url: 'https://www.ercot.com/files/docs/2021/07/26/ERCOT_Transmission_Planning_Overview_072621.pdf#page=5',
    text: ['West Texas generation and coastal demand face different constraints. Use prices at the project’s own node to test the trading margin.',
      '得州西部电源和沿海负荷面临不同的输电限制。应按项目实际节点电价测算充放电价差。'],
  },
  caiso: {
    places: [
      ['la','Los Angeles','洛杉矶'], ['bayarea','Bay Area','旧金山湾区'],
      ['centralvalley','Central Valley','中央谷地'], ['desertsouth','Inland south','南部内陆'],
    ],
    route: ['north-south','solar-to-load'],
    source: 'CAISO',
    url: 'https://stakeholdercenter.caiso.com/InitiativeDocuments/Presentation-2026-2027-Transmission-Planning-Process-Feb-24-2026.pdf#page=42',
    text: ['North–south transfers face limits at peak demand. Verify that the site can deliver capacity to the intended buyer during those hours.',
      '用电高峰时，南北输电通道可能受限。核实场站在这些时段能否向目标买方交付容量。'],
  },
  fi: {
    places: [
      ['helsinki','Helsinki','赫尔辛基'], [[25.47,65.01],'Oulu','奥卢'],
      [[21.61,63.1],'Vaasa','瓦萨'], [[27.68,62.89],'Kuopio','库奥皮奥'],
    ],
    // Four internal corridors plus the operational tie to northern Sweden. P1 is a monitored
    // cross-section, not a physical substation.
    paths: [
      [[20.34,66.68],[23.87,66.36],[24.54,65.8],[26.02,64.86]],
      [[24.54,65.8],[25.47,65.01],[21.61,63.1],[22.27,60.45]],
      [[25.47,65.01],[23.82,63],[24.07,61.46],'helsinki'],
      [[25.47,65.01],[27.68,62.89],[27.27,61.69],[28.19,61.06]],
      [[25.47,65.01],[25.19,62.26]],
    ],
    source: 'Fingrid',
    url: 'https://www.fingrid.fi/en/grid/development/main-electricity-transmission-lines/',
    text: ['Four corridors carry power across central Finland. Check which side of the P1 transfer boundary the site sits on and when it can charge.',
      '四条主通道穿过芬兰中部。先看场站位于南北输电分界线 P1 的哪一侧，再查允许充电的时段。'],
  },
  ca_on: {
    places: [
      [[-79.38,43.65],'Toronto','多伦多'], [[-81.58,44.33],'Bruce','布鲁斯'],
      [[-79.1,43.09],'Niagara','尼亚加拉'], [[-75.7,45.42],'Ottawa','渥太华'],
      [[-83.04,42.31],'Windsor','温莎'],
    ],
    // Southern transfer interfaces, not the province's full circuit map.
    paths: [
      [[-81.58,44.33],[-79.88,43.52],[-79.38,43.65],[-78.86,43.9],[-76.49,44.23],[-75.7,45.42]],
      [[-83.04,42.31],[-81.25,42.98],[-79.88,43.52],[-79.69,44.39]],
      [[-79.1,43.09],[-79.87,43.25],[-79.88,43.52]],
    ],
    source: 'IESO',
    url: 'https://www.ieso.ca/-/media/Images/Maps/OES/index.html',
    text: ['Toronto draws power from Bruce, Niagara and the southwest. Check how constraints on these transfers affect the site’s local price.',
      '多伦多从布鲁斯、尼亚加拉和西南部受电。先查这些通道受限时，项目节点电价如何变化。'],
  },
  nl: {
    places: [[[4.9,52.37],"Amsterdam","阿姆斯特丹"],[[4.48,51.92],"Rotterdam","鹿特丹"],[[6.57,53.22],"Groningen","格罗宁根"],[[5.12,52.09],"Utrecht","乌得勒支"],[[5.48,51.44],"Eindhoven","埃因霍温"],[[6.9,53.14],"Meeden","梅登"]],
    paths: [
      [[6.57,53.22],[6.9,53.14],[6.1,52.5],[5.12,52.09],[4.9,52.37]],
      [[4.9,52.37],[4.6,52.1],[4.48,51.92]],
      [[4.48,51.92],[4.8,51.6],[5.48,51.44],[5.9,51.2]],
    ],
    source: ['ACM · Transport tariffs', 'ACM · 输电费率'],
    url: 'https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027',
    text: ["Network tariffs distinguish contracted capacity from measured peak use. Check the connection voltage and the tariff year together.","电网费用区分合同容量和实测峰值。核对接入电压和适用费率年度。"],
  },
  gr: {
    places: [[[23.73,37.98],"Athens","雅典"],[[22.94,40.64],"Thessaloniki","塞萨洛尼基"],[[21.73,38.25],"Patras","帕特雷"],[[22.42,39.64],"Larissa","拉里萨"],[[21.68,40.51],"Ptolemaida","托勒迈达"],[[21.68,40.69],"Amyntaio","阿明泰奥"]],
    paths: [
      [[22.94,40.64],[22.42,39.64],[22.45,38.9],[23.73,37.98]],
      [[21.68,40.69],[21.68,40.51],[21.78,40.28],[22.42,39.64]],
      [[23.73,37.98],[22.9,37.95],[21.73,38.25]],
    ],
    source: ['IPTO · Transmission assets', 'IPTO · 输电资产'],
    url: 'https://www.admie.gr/en/grid/description/asset-management-data',
    text: ["The mainland grid includes 400 and 150 kV assets. An island link does not establish local headroom.","大陆电网包含400和150千伏设备。海岛互联不能证明当地有接入余量。"],
  },
  pt: {
    places: [[[-9.14,38.72],"Lisbon","里斯本"],[[-8.61,41.15],"Porto","波尔图"],[[-7.93,37.02],"Faro","法鲁"],[[-8.43,40.21],"Coimbra","科英布拉"],[[-8.93,39.34],"Rio Maior","里奥马约尔"],[[-8.87,37.96],"Sines","锡尼什"]],
    paths: [
      [[-8.61,41.15],[-8.43,40.21],[-8.93,39.34],[-9.14,38.72]],
      [[-9.14,38.72],[-8.87,37.96],[-8.28,37.25],[-7.93,37.02]],
      [[-8.93,39.34],[-8.35,39.42],[-7.65,39.75]],
    ],
    source: ['REN · National transmission network', 'REN · 国家输电网'],
    url: 'https://www.ren.pt/en-gb/activity/electricity',
    text: ["The map simplifies mainland transmission links. A tender lot needs a separate check of both operating directions.","地图简化了大陆输电联系。各标段须单独核对充电和放电两个方向的约束。"],
  },
  cl: {
    places: [[[-70.67,-33.45],"Santiago","圣地亚哥"],[[-70.4,-23.65],"Antofagasta","安托法加斯塔"],[[-73.05,-36.83],"Concepción","康塞普西翁"],[[-71.62,-33.05],"Valparaíso","瓦尔帕莱索"],[[-68.93,-22.46],"Calama","卡拉马"],[[-72.94,-41.47],"Puerto Montt","蒙特港"],[[-71.25,-32.88],"Quillota","基约塔"]],
    paths: [
      [[-68.93,-22.46],[-70.4,-23.65],[-70.25,-26.4],[-70.34,-27.45],[-71.17,-30.3],[-71.25,-32.88],[-70.67,-33.45]],
      [[-71.25,-32.88],[-71.62,-33.05]],
      [[-70.67,-33.45],[-71.65,-35.4],[-73.05,-36.83],[-72.58,-38.74],[-72.94,-41.47]],
    ],
    source: ['SEN · Diagnóstico zonal', 'SEN · 分区分析'],
    url: 'https://www.coordinador.cl/wp-content/uploads/2026/11/Anexo-III-Analisis-del-Diagnostico-Zonal-PET-2027.pdf#page=7',
    text: ["The north–central axis is schematic. Check flows and marginal costs at the actual settlement bus.","南北主轴为示意。应在实际结算母线核对潮流与边际成本。"],
  },
  sa: {
    places: [
      [[46.68,24.71],'Riyadh','利雅得'], [[39.19,21.49],'Jeddah','吉达'],
      [[50.1,26.43],'Dammam','达曼'], [[39.61,24.47],'Medina','麦地那'], ['qassim','Qassim','卡西姆'],
    ],
    // Existing regional ties only, excluding planned connections. The separate
    // market chapter's procurement markers are province references only.
    paths: [
      [[39.19,21.49],[39.22,22.8],[39.61,24.47],'qassim',[46.68,24.71],[48.52,25.94],[50.1,26.43]],
      [[39.19,21.49],'makkah',[40.42,21.27],[41.47,20.01],[42.5,18.22]],
      ['qassim',[41.69,27.52]],
      [[50.1,26.43],[49.66,26.96],[49.01,27.82]],
    ],
    source: 'KAPSARC · 2025',
    url: 'https://www.kapsarc.org/media/bl0blmlj/are-there-adequate-materials-and-land-resources-for-the-saudi-power-sector-to-achieve-net-zero-by-2060.pdf#page=29',
    text: ['The map shows connections between regional grids. Check the latest tender for the actual delivery point and grid works.',
      '图中示意各区域电网之间的联络关系。要确认实际交付点和配套电网工程，需查最新招标文件。'],
  },
  es: {
    places: [
      [[-3.7,40.42],'Madrid','马德里'], [[2.17,41.39],'Barcelona','巴塞罗那'],
      [[-5.99,37.39],'Seville','塞维利亚'], [[-0.38,39.47],'Valencia','瓦伦西亚'],
      [[-0.89,41.65],'Zaragoza','萨拉戈萨'],
    ],
    paths: [
      [[-8.41,43.36],[-6.59,42.55],[-4.73,41.65],[-3.7,40.42],[-2.35,40.07],[-0.38,39.47]],
      [[-3.7,40.42],[-2.64,41.17],[-0.89,41.65],[0.62,41.62],[2.17,41.39]],
      [[-5.99,37.39],[-4.78,37.89],[-3.78,38.09],[-3.93,38.99],[-3.7,40.42]],
      [[-0.38,39.47],[0.07,40.01],[1.24,41.12],[2.17,41.39]],
      [[-5.99,37.39],[-6.34,38.92],[-5.7,39.81],[-3.7,40.42]],
    ],
    source: 'Red Eléctrica',
    url: 'https://www.ree.es/sites/default/files/00_CONOCENOS/Documentos/Red_Electrica_Digital_ESP.pdf#page=8',
    text: ['Mainland Spain has a meshed grid. Check the site’s import and export permits separately before relying on a daily price spread.',
      '西班牙本土电网呈网状分布。按日内价差估值前，先分别核实场站获准充电和送出的功率。'],
  },
};

// Only public-domain outlines are copied here. These are geographic cues,
// never a claim about a market operator's territory. A country-wide outline
// is unhelpful for an interstate region like PJM.
function outlines(m) {
  if (!m.boundarySource.label[0].startsWith('Natural Earth') || m.marketId === 'pjm') return [];
  return m.boundary.features.flatMap(({geometry:g}) => {
    const polygons = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    return polygons.map(p => p[0]);
  });
}

export function projectOrbit() {
  const maps = new Map(allGridMaps().map(m => [m.marketId, m]));
  const atlas = Object.fromEntries(Object.entries(focus).map(([id,f]) => {
    const m = maps.get(id);
    const location = key => Array.isArray(key) ? key :
      m.points.find(p => p.id === key && p.periods.includes('current')).coord;
    const routes = (f.route || []).map(k => m.routes.find(r => r.id === k && r.periods.includes('current')));
    const nodes = f.places.map(([point,en,zh]) => [location(point),en,zh]);
    const lines = [...routes.map(r => r.coords), ...(f.paths || []).map(p => p.map(location))];
    return [id,{ nodes, lines, boundary: outlines(m), source: f.source, url: f.url || routes[0].sourceUrl,
      text: f.text, manifest: m.transmissionManifest }];
  }));
  for (const [id, places] of Object.entries(researchCities)) {
    const m = maps.get(id);
    atlas[id] = {
      nodes: places.map(([x,y,en,zh]) => [[x,y],en,zh]),
      lines: m.routes.filter(r => r.periods.includes('current')).map(r => r.coords),
      boundary: [], source: m.source, url: m.sourceUrl, text: m.periods.current.implication,
    };
  }
  return atlas;
}
