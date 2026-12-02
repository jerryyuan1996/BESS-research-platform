import assert from 'node:assert/strict';

// Published copies are pinned on both sides of this review. Only the listed
// leaves are restored to their pre-December values for the original digest.
// A change to any other field still reaches the frozen section hash.
const snowyFields = [
  ["points.8.note",
    ["The 2,200 MW Snowy 2.0 pumped-hydro project is scheduled to commission six units progressively from March to September 2029.", "Snowy 2.0抽蓄项目规划装机2,200兆瓦，六台机组计划在2029年3月至9月分批调试。"],
    ["2,200 MW of pumped hydro currently stranded behind the southern NSW constraint that HumeLink is built to relieve.", "2,200MW抽水蓄能目前受困于新南威尔士南部约束之后，而HumeLink正是为缓解该约束而建。"]],
  ["points.8.investor",
    ["Competition in southern NSW depends on the output available from each unit and on HumeLink transfer capability during the relevant hours. Both schedules matter for a battery opening in winter 2029.", "新州南部的实际竞争取决于各机组可用出力及相应时段HumeLink的输送能力。评估2029年冬季投运的电池，应分别核实两项工程的进度。"],
    ["This is the competitor a southern NSW battery inherits when the constraint clears. Relief and new competition arrive on the same date.", "这是约束解除后新南威尔士南部储能将面对的竞争者。缓解与新增竞争在同一天到来。"]],
  ["points.8.source",
    "AEMO December 2026 ESOO update",
    "Snowy Hydro"],
  ["points.8.sourceUrl",
    "https://www.aemo.com.au/-/media/files/electricity/nem/planning_and_forecasting/nem_esoo/2026/december-2026-update-to-the-2026-esoo.pdf",
    "https://www.snowyhydro.com.au/snowy-20/about/"],
  ["points.8.plannedCapacity",
    ["2,200 MW planned in stages, effective transfer depends on HumeLink", "规划2,200兆瓦，分批投产，外送能力受HumeLink约束"],
    ["2,200 MW, unlocked by HumeLink", "2,200MW，由HumeLink释放"]],
  ["sourceCatalog.7.owner",
    "AEMO",
    "Snowy Hydro"],
  ["sourceCatalog.7.title",
    "December update to the 2026 NEM Electricity Statement of Opportunities",
    "Snowy 2.0"],
  ["sourceCatalog.7.url",
    "https://www.aemo.com.au/-/media/files/electricity/nem/planning_and_forecasting/nem_esoo/2026/december-2026-update-to-the-2026-esoo.pdf",
    "https://www.snowyhydro.com.au/snowy-20/about/"],
  ["sourceCatalog.7.format",
    "PDF",
    "HTML"],
  ["sourceCatalog.7.licence",
    "AEMO reuse terms",
    "Publisher reuse terms"],
  ["sourceCatalog.7.checkedAt",
    "2026-12-01",
    "2026-08-01"],
];

const tokyoRouteFields = [
  ["3.planYear",
    2031,
    2027],
  ["3.planStatus",
    ["Staged works, with full completion targeted for November 2031", "工程分期实施，整体目标为2031年11月完工"],
    ["Approved plan; completion targeted end of FY2027", "规划已批准；目标2027财年末完工"]],
  ["3.factsByPeriod.future.plannedCapacity",
    ["900 MW of additional converter nameplate, bringing the total to 3,000 MW. Equipment milestones precede full project completion.", "换流设备规划新增900兆瓦，铭牌总容量将达3,000兆瓦。部分设备计划先于整体工程投用。"],
    ["3,000MW by end-FY2027 (+900MW)", "计划FY2027末达到3,000MW（增加900MW）"]],
  ["3.source",
    "OCCTO November 2026 grid reinforcement progress, Tokyo–Chubu",
    "OCCTO reinforcement status"],
  ["3.sourceUrl",
    "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/106/seibi_106_04_01.pdf.pdf",
    "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/cost/2024/files/cost_40_01_01.pdf"],
];

const kyushuRouteFields = [
  ["3.planClass",
    "approved",
    "process"],
  ["3.planClassLabel",
    ["Approved, dated", "已批准且有目标日期"],
    ["In planning process", "计划制定流程中"]],
  ["3.planYear",
    2039,
    2038],
  ["3.planStatus",
    ["OCCTO adopted the plan in October 2025. Commercial operation is targeted for March 2039.", "广域机构于2025年10月确定规划，目标为2039年3月投运。"],
    ["In the planning process; operation planned for end of FY2038, with an acceleration target of FY2036", "处于计划制定流程；计划2038财年末投运，加速目标为2036财年"]],
  ["3.plannedCapacity",
    ["1,000 MW of additional planned transfer capacity, targeted for March 2039", "规划新增输电能力1,000兆瓦，目标为2039年3月投运"],
    ["+1,000MW; 2,780MW → 3,780MW, targeted around 2030–2033", "增加1,000MW；由2,780MW升至3,780MW，目标约2030—2033年"]],
  ["3.status",
    ["Approved reinforcement, with directional flows subject to system conditions", "已批准增容，实际输送量取决于方向及系统运行条件"],
    ["Basic requirements decided; not current capacity", "基本要求已确定；并非当前容量"]],
  ["3.note",
    ["For 2027–29 the existing Kanmon interface and its operating limits still determine export headroom.", "在2027—2029年，九州可外送空间仍取决于现有关门联络线及其运行限制。"],
    ["The committed planning process is narrower than the larger long-term master-plan scenarios.", "已进入规划程序的增容规模小于更大规模的长期总规情景。"]],
  ["3.source",
    "OCCTO November 2026 grid reinforcement progress, Chugoku–Kyushu",
    "OCCTO future operational capacity material"],
  ["3.sourceUrl",
    "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/106/seibi_106_04_01.pdf.pdf",
    "https://www.occto.or.jp/assets/iinkai/chouseiryoku/jukyuchousei/2024/files/unyouyouryousagyoukai_2_05.pdf"],
];

const hokkaidoRouteFields = [
  ["4.planYear",
    null,
    2030],
  ["4.planStatus",
    ["Implementation proposals are due 25 December 2026. Commercial operation awaits an approved schedule.", "实施方案须于2026年12月25日前提交，商运日期仍待正式工期。"],
    ["Operator selection targeted for March 2026; completion indicated for the early 2030s", "业主选定原定于2026年3月；完工时点指示为2030年代前期"]],
  ["4.source",
    "OCCTO Japan Sea route proposal timetable",
    "OCCTO future operational capacity material"],
  ["4.sourceUrl",
    "https://www.occto.or.jp/news/kouikikeitou_seibikeikaku_higashi-area_20241030_renkeisetsubi_jissi_boshu_jisshian.html",
    "https://www.occto.or.jp/assets/iinkai/chouseiryoku/jukyuchousei/2024/files/unyouyouryousagyoukai_2_05.pdf"],
];


const routesByMap = {
  'jp-tokyo-grid-map': tokyoRouteFields,
  'jp-kyushu-grid-map': kyushuRouteFields,
  'jp-hokkaido-grid-map': hokkaidoRouteFields,
};

const interconnectorTableAndReading = [
  ["0.rows.0.2",
    ["Hokkaido Electric Power Network / Tohoku Electric Power Network", "Hokkaido Electric Power Network / Tohoku Electric Power Network"],
    ["HEPCO Network / TEPCO Power Grid", "HEPCO Network / TEPCO Power Grid"]],
  ["0.rows.0.4",
    ["The existing intertie rises from 0.9 GW to 1.2 GW. Charging access still depends on the local substation.", "既有联络线从0.9吉瓦增至1.2吉瓦。电池能否充电仍取决于当地变电站。"],
    ["Existing intertie from 0.9 GW to 1.2 GW; the constraint behind Hokkaido curtailment and charging control", "既有联络线由0.9GW扩容至1.2GW；北海道弃电与充电控制背后的约束"]],
  ["0.rows.1.5",
    "2031",
    "2027"],
  ["0.rows.1.6",
    ["Staged works, with full completion targeted for November 2031", "工程分期实施，整体目标为2031年11月完工"],
    ["Approved plan; completion targeted end of FY2027", "规划已批准；目标2027财年末完工"]],
  ["0.rows.2.6",
    ["Implementation proposals are due 25 December 2026. Commercial operation awaits an approved schedule.", "实施方案须于2026年12月25日前提交，商运日期仍待正式工期。"],
    ["Operator selection was targeted for March 2026; completion indicated for the early 2030s", "业主选定原定于2026年3月；完工时点指示为2030年代前期"]],
  ["0.rows.3.2",
    ["Chugoku Electric Power Network / Kyushu Electric Power T&D / J-POWER Transmission Network", "Chugoku Electric Power Network / Kyushu Electric Power T&D / J-POWER Transmission Network"],
    ["To be appointed by OCCTO tender", "To be appointed by OCCTO tender"]],
  ["0.rows.3.3.chip",
    "warn",
    "critical"],
  ["0.rows.3.3.text",
    ["Approved, dated", "已批准且有日期"],
    ["In planning process", "计划制定流程中"]],
  ["0.rows.3.4",
    ["About 1 GW of additional transfer capability. Usable exports still depend on direction and operating conditions.", "规划增加约1吉瓦输电能力，实际可外送规模仍取决于方向和运行条件。"],
    ["About 1 GW of additional capacity, taking the intertie to roughly 3.0–3.5 GW; this is the constraint Kyushu curtailment sits behind", "新增约1GW容量，使联络线达到约3.0–3.5GW；这正是九州弃电所对应的约束"]],
  ["0.rows.3.5",
    "2039",
    "2038"],
  ["0.rows.3.6",
    ["OCCTO adopted the plan in October 2025. Commercial operation is targeted for March 2039.", "广域机构于2025年10月确定规划，目标为2039年3月投运。"],
    ["In the planning process; operation planned for end of FY2038, with an acceleration target of FY2036", "处于计划制定流程；计划2038财年末投运，加速目标为2036财年"]],
  ["3.text",
    ["Kyushu’s planned 1 GW of additional Kanmon transfer targets March 2039. Through 2027–29, test actual export capacity, local charging rights and evening discharge opportunities. Hokkaido’s existing link targets a 300 MW uprate by March 2028. Tokyo–Chubu equipment enters in stages, with full works due in November 2031. Each project needs its own hourly comparison.", "关门联络线规划增容1吉瓦，目标为2039年3月。在2027—2029年应逐时核对九州实际外送能力、站点充电条件及晚间放电机会。北海道既有联络线增容300兆瓦的目标为2028年3月。东京—中部设备分期投用，整体工程目标为2031年11月。各站点须按自身可运行时段比较。"],
    ["Put this table next to the curtailment days and the regional ranking changes shape. Kyushu's 50 verified curtailment days are the worst in the set, and the reinforcement that would fix them — Kanmon — is planned for the end of FY2038, with an acceleration target of FY2036. That is beyond any reasonable holding period, so Kyushu curtailment should be modelled as a permanent feature of the asset rather than a window that closes. Hokkaido is the opposite case in the near term and the same case beyond it: the 0.9 to 1.2 GW uprate is approved and dated for FY2027, but the ~2 GW Japan Sea HVDC that would actually change Hokkaido economics has not even fixed its delivery entity. Tokyo is the least exposed, because the frequency-converter expansion is approved, dated and modest in what it changes. The ranking that matters is therefore not curtailment today but how far each region's relief sits from a date.", "将本表与弃电天数并置，区域排序的形态就会改变。九州已核验的50天弃电为样本中最差，而能够解决该问题的增容工程 — 关门断面 — 计划于2038财年末投运，加速目标为2036财年。这已超出任何合理的持有期，因此九州弃电应作为资产的永久特征建模，而非一个会关闭的窗口。北海道在近期属相反情形，而在更长期则属相同情形：0.9GW至1.2GW的扩容已批准并定于2027财年，但真正能改变北海道经济性的约2GW日本海高压直流线路甚至尚未确定交付主体。东京敞口最小，因为变频设备扩容已获批准、有明确日期，且其改变的幅度有限。因此真正重要的排序，不是当下的弃电水平，而是各区域的缓解措施距离一个确定日期还有多远。"]],
  ["3.sig",
    ["Regional transfer and site charging rights", "区域输电与站点充电条件"],
    ["Rank by distance to a date, not by curtailment", "按距离确定日期的远近排序，而非按弃电水平"]],
];

const undatedColumn = "0.rows.2.5";
const undatedEn = "Undated";
const undatedZh = "日期待定";
const previousHokkaidoYear = "2030";

const currentTextFields = [
  ["story.blocks.3.blocks.0.items.3.1",
    ["HEPCO’s 23 October 2026 notice lists 28 grid systems for early connection subject to charging controls, up from 27 in April.", "北海道电力网络4月曾列出27个可限充提前接网的电网区域，2026年10月23日扩大为28个。"],
    ["HEPCO's charging-control framework covers 27 specified systems.", "北海道电力网络的充电控制机制覆盖27个指定系统。"]],
  ["grid.blocks.6.blocks.5.items.1.0",
    ["HEPCO listed 27 grid systems on 10 April 2026 and 28 on 23 October. Some systems await future energisation.", "北海道电力网络4月10日列有27个可限充提前接入的电网区域，10月23日更新为28个，其中部分区域尚待投运。"],
    ["Charging-control early-connection scheme covered 27 specified systems as of 10 Apr 2026", "充电控制早期并网机制截至2026年4月10日覆盖27个指定系统"]],
];

const novemberMapSource = {"id": "occto-november-plans", "owner": "OCCTO", "title": "106th Wide-Area Grid Development Committee, progress through September 2026", "url": "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/106/seibi_106_04_01.pdf.pdf", "format": "PDF", "cadence": "Committee updates", "licence": "Public official document", "automation": "C", "checkedAt": "2026-12-01"};
const japanSeaMapSource = {"id": "occto-japan-sea-proposals", "owner": "OCCTO", "title": "Hokkaido–Honshu Japan Sea route proposal timetable", "url": "https://www.occto.or.jp/news/kouikikeitou_seibikeikaku_higashi-area_20241030_renkeisetsubi_jissi_boshu_jisshian.html", "format": "HTML", "cadence": "Procurement updates", "licence": "Public official notice", "automation": "C", "checkedAt": "2026-12-01"};

const currentPlanningSources = [
  {"t": "src", "src": {"file": "OCCTO — Progress on regional grid reinforcement plans", "status": ["Official progress report", "官方进展报告"], "date": "26 Nov 2026", "cy": "Progress through September 2026, pp. 1–7", "url": "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/106/seibi_106_04_01.pdf.pdf"}, "use": ["Dated scope and delivery target of each approved intertie", "获批联络线的规模及工期目标"]},
  {"t": "src", "src": {"file": "OCCTO — Hokkaido–Honshu Japan Sea route proposal timetable", "status": ["Official procurement notice", "官方征集公告"], "date": "24 Dec 2025", "cy": "Submission deadline for the implementation proposal", "url": "https://www.occto.or.jp/news/kouikikeitou_seibikeikaku_higashi-area_20241030_renkeisetsubi_jissi_boshu_jisshian.html"}, "use": ["Proposals due on 25 December 2026", "实施方案须在2026年12月25日前提交"]},
  {"t": "src", "src": {"file": "Hokkaido Electric Power Network — Early grid connection with charging control", "status": ["Official network notice", "电网官方公告"], "date": "23 Oct 2026", "cy": "Eligible grid systems and their energisation dates", "url": "https://www.hepco.co.jp/network/info/info2026/1253223_2078.html"}, "use": ["Updated scope of charging controls", "限充提前接网的最新适用范围"]},
];
const previousPlanningSource = {"t": "src", "src": {"file": "OCCTO — wide-area grid master plan and grid-development planning processes", "status": ["Official — Public", "官方 — 公开"], "provenance": {"authority": "official", "publication": "final", "availability": "public", "verification": "verified"}, "date": "2026", "cy": "Interconnector reinforcements by planning stage, with in-service targets where published", "url": "https://www.occto.or.jp/institution/kouikikeitou/seibikeikaku/", "authority": "official-forecast", "historical": "Approved grid-development plans and their delivery years", "forecast": "Long-term wide-area scenario to the 2040s; targets for interties in the planning process", "frequency": "Master plan periodically; planning-committee papers continuously", "format": "PDF (Japanese)", "machineReadable": "No", "automation": "C — fetchable; Japanese-language extraction requires review", "lastChecked": "2026-08-02", "freshness": "Current planning-committee round"}, "use": ["Interconnector reinforcements by planning stage and their published in-service targets", "按规划阶段列示的联络线增容工程及其公布的投运目标"]};

// Section specs contain formatter functions. Keep them as-is while copying the
// editable grid and story branches, so repeated lens reads remain independent.
function cloneBranch(value) {
  if (Array.isArray(value)) return value.map(cloneBranch);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, cloneBranch(child)]));
}

function restoreFields(target, fields) {
  for (const [path, current, previous] of fields) {
    const keys = path.split('.');
    const leaf = keys.pop();
    const parent = keys.reduce((value, key) => value[key], target);
    assert.deepEqual(parent[leaf], current, 'unexpected public update at ' + path);
    parent[leaf] = previous;
  }
}

export function beforeNemGridRefresh(sections) {
  const grid = cloneBranch(sections.grid);
  const map = grid.blocks[0].blocks[0].data;
  assert.equal(map.points[8].id, 'snowy');
  assert.equal(map.sourceCatalog[7].id, 'nem-map-snowy');
  restoreFields(map, snowyFields);
  return { ...sections, grid };
}

export function beforeJapanGridRefresh(sections, region, language) {
  const result = { ...sections, grid: cloneBranch(sections.grid), story: cloneBranch(sections.story) };
  restoreFields(result, currentTextFields);

  const regional = result.grid.blocks[2];
  const cards = regional.cards || [regional];
  const areas = region === 'compare' ? ['tokyo', 'kyushu', 'hokkaido'] : [region];
  assert.equal(cards.length, areas.length);
  for (const [i, card] of cards.entries()) {
    const map = card.blocks[0].data;
    assert.equal(map.id, 'jp-' + areas[i] + '-grid-map');
    restoreFields(map.routes, routesByMap[map.id]);
    const sources = map.sourceCatalog;
    assert.deepEqual(sources[4], novemberMapSource);
    if (areas[i] === 'hokkaido') {
      assert.deepEqual(sources[7], japanSeaMapSource);
      sources.splice(7, 1);
    }
    sources.splice(4, 1);
  }

  const planning = result.grid.blocks[7].blocks;
  restoreFields(planning, interconnectorTableAndReading);
  restoreFields(planning, [[undatedColumn, language === 'zh' ? undatedZh : undatedEn, previousHokkaidoYear]]);
  assert.deepEqual(planning.slice(4, 7), currentPlanningSources);
  planning.splice(4, 3, previousPlanningSource);
  return result;
}
