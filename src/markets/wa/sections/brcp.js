/* ---------------------------------------------------------------------------
   Ten-Year BRCP Forecast, verbatim from the prototype (lines 1983-2170).
   Rendered as the tail of the RCM tab, as in the prototype.
   --------------------------------------------------------------------------- */
import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { card } from '../../../components/card.js';
import { badge, statusBadge } from '../../../components/badge.js';
import { chip } from '../../../components/chip.js';
import { why } from '../../../components/decisionLogic.js';
import { sectionHead } from '../../../components/sectionHeader.js';
import { barChart, waterfall, bandChart } from '../../../charts/index.js';
import { state, render } from '../state.js';
import { fmtN } from '../ui.js';
import { T } from '../text.js';
import { BRCP } from '../data/brcp.js';
import { brcpCRF, brcpScenario, brcpForecast, brcpSensitivities, brcpExpectedRcp } from '../lib/brcpEngine.js';

// ---------------- §6.6 Ten-Year BRCP Forecast ----------------
function knobField(label, val, setter){
  return h('div', {}, h('label', {}, L(label)),
    h('input', { class: 'inp', type: 'number', step: 'any', value: val, onchange: e => { setter(+e.target.value); render(); } }));
}
function renderBrcp(main){
  const F = brcpForecast();
  const yf = v => 'A$' + fmtN(v / 1000) + 'k';
  const real = !!state.brcpReal;
  const disp = arr => real ? arr.map((v, i) => v / Math.pow(1 + BRCP.genInfl, i)) : arr;
  const lowA = F.map(f => f.low), baseA = F.map(f => f.base), highA = F.map(f => f.high);

  sectionHead(main, ['§6.6 Battery cost scenarios from July 2026', '§6.6 2026年7月的电池成本情景'],
    ['The ERA set the 2028/29 benchmark at A$488,500/MW per year for a six-hour battery. Later chart years extend that battery cost model. The Coordinator selected dual-fuel E-Class simple-cycle gas turbines for the 2029/30 benchmark on 20 November 2026.',
     '监管机构以六小时电池核定2028/29年度的基准价为每兆瓦每年488,500澳元。图表中后续年度沿用当时的电池成本模型。州能源协调官于2026年11月20日选定双燃料E级简单循环燃机作为2029/30年度的基准技术。']);

  main.append(h('div', { class: 'warnbox' }, h('b', {}, L(['BRCP is not RCP. ', 'BRCP不等于RCP。'])),
    L(['BRCP is a cost-of-new-entry benchmark — the annualised fixed cost of the benchmark technology. Expected RCP is what Capacity Credit holders are actually paid: BRCP adjusted for supply/demand under the ESM Rules ±5% deadband. Supply-demand tightness does not mechanically change BRCP each year; it changes RCP directly and BRCP only indirectly, through future ESR duration, benchmark-technology reviews and connection cost.',
       'BRCP是新进入者成本基准 — 即基准技术的年化固定成本。预期RCP是容量信用持有人实际获得的价格：在ESM规则±5%不调整区间下按供需调整后的BRCP。供需松紧不会逐年机械地改变BRCP；它直接改变RCP，仅通过未来ESR时长、基准技术审查及并网成本间接影响BRCP。'])));

  const g = h('div', { class: 'grid g2' });

  // 1) fan chart
  const c1 = card(['Battery cost model, low / base / high', '电池成本模型，低／基准／高情景'], [badge('official'), badge('calc'), statusBadge(true)]);
  c1.append(h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0 4px;' },
    h('button', { class: 'btn' + (!real ? ' active' : ''), onclick: () => { state.brcpReal = false; render(); } }, L(['Nominal A$', '名义A$'])),
    h('button', { class: 'btn' + (real ? ' active' : ''), onclick: () => { state.brcpReal = true; render(); } }, L(['Real (2028 A$)', '实际（2028年A$）']))));
  bandChart(c1, { dataset: BRCP, xs: BRCP.years, yfmt: yf, low: disp(lowA), base: disp(baseA), high: disp(highA),
    official: { i: 0, y: BRCP.officialBrcp }, zones: BRCP.zones, h: 300 });
  c1.append(h('div', { class: 'legend' },
    h('span', { class: 'li' }, h('span', { class: 'lg-line', style: 'border-top-color:var(--s1)' }), L(['Base', '基准'])),
    h('span', { class: 'li' }, h('span', { class: 'lg-line dash', style: 'border-top-color:var(--s1)' }), L(['Low / High band', '低/高区间'])),
    h('span', { class: 'li' }, h('span', { class: 'lg-swatch', style: 'background:var(--ink)' }), L(['Official 2028-29', '官方2028-29']))));
  c1.append(h('div', { class: 'cap' }, L(['Confidence widens with horizon: official (2028-29) · near-term high (2029-31) · medium (2031-36) · extrapolated (2036-38; official AEMO demand ends 2035-36).',
    '置信度随时间递减：官方（2028-29）· 近期高置信（2029-31）· 中期（2031-36）· 外推（2036-38；官方AEMO需求止于2035-36）。'])));
  c1.append(why(['The battery scenario shows what falling equipment costs could do to a new battery’s own economics. The official 2029/30 benchmark follows the new gas-turbine specification, which has a different cost structure.',
    '电池情景反映设备降价对新建电池自身成本的影响。2029/30年度的官方基准将按燃机规格测算，其成本结构与电池不同。'],
    ['Battery cost sensitivity', '电池成本敏感性']));
  g.append(c1);

  // 2) forecast table
  const c2 = card(['July 2026 battery model (A$000/MW/yr)', '2026年7月电池模型（千澳元／兆瓦／年）'], [badge('calc'), badge('illus'), statusBadge(true)]);
  const confChip = c => c === 'OFFICIAL' ? chip('good', 'OFFICIAL') : c === 'HIGH' ? chip('info', L(['High', '高'])) : c === 'MEDIUM' ? chip('warn', L(['Medium', '中'])) : chip('serious', L(['Very low', '很低']));
  c2.append(h('div', { class: 'tbl-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, L(['Cap. Year', '容量年度'])), h('th', { class: 'num' }, L(['Dur.', '时长'])), h('th', { class: 'num' }, L(['Low', '低'])), h('th', { class: 'num' }, L(['Base', '基准'])), h('th', { class: 'num' }, L(['High', '高'])), h('th', { class: 'num' }, L(['Real base', '实际基准'])), h('th', {}, L(['Confidence', '置信度'])))),
    h('tbody', {}, F.map(f => h('tr', {},
      h('td', {}, h('b', {}, f.cy)), h('td', { class: 'num' }, f.dur + 'h'),
      h('td', { class: 'num' }, fmtN(f.low / 1000)), h('td', { class: 'num' }, h('b', {}, fmtN(f.base / 1000))), h('td', { class: 'num' }, fmtN(f.high / 1000)),
      h('td', { class: 'num' }, fmtN(f.real / 1000)), h('td', {}, confChip(f.conf))))))));
  c2.append(h('div', { class: 'cap' }, L(['Nominal base rises ~A$488.5k (2028-29) → ~A$550k (2037-38), ≈1.3% CAGR; in constant 2028 dollars it declines to ~A$441k as battery learning and WACC normalisation outweigh longer duration and WA cost inflation.',
    '名义基准由约A$488.5k（2028-29）升至约A$550k（2037-38），约1.3%年化；以2028年不变价计则降至约A$441k，电池学习与WACC正常化超过时长延长与西澳成本通胀。'])));
  c2.append(why(['The first row is the ERA’s six-hour battery determination for 2028/29. The other rows extend the July 2026 battery model under its original assumptions. To assess a fixed or floating capacity contract, use the rules, price and eligible credits for that contract year.',
    '首行是监管机构对2028/29年度六小时电池基准的定价结果。其余各行沿用2026年7月电池模型的原始假设。评估固定或浮动容量合同，应核对合同年度实际适用的规则、价格及合资格容量额度。'],
    ['Official base year and battery scenarios', '官方基准年度及电池成本情景']));
  g.append(c2);

  // 3) cost-stack calibration base
  const c3 = card(['2028-29 cost-stack calibration base (A$m)', '2028-29成本堆栈校准基准（A$m）'], [badge('official'), statusBadge(false)]);
  const stackRows = [[['Modules', '电池模块'], BRCP.stack.modules], [['PCS', 'PCS'], BRCP.stack.pcs], [['BOP', '其他设备'], BRCP.stack.bop],
    [['Construction', '建设'], BRCP.stack.construction], [['Land', '土地'], BRCP.stack.land], [['Connection', '并网'], BRCP.stack.connection],
    [['Indirect', '间接'], BRCP.stack.indirect], [['Cap. WACC', '资本化WACC'], BRCP.stack.financing]];
  barChart(c3, { dataset: BRCP, xs: stackRows.map(r => L(r[0])), yfmt: v => 'A$' + fmtN(v) + 'm', rotX: true,
    series: [{ name: ['Capital cost', '资本成本'], color: 'var(--s1)', vals: stackRows.map(r => r[1]) }], h: 250 });
  c3.append(h('div', { class: 'cap' }, L(['Total capital A$625.64m + fixed O&M A$11.40m/yr, annualised over 15 years at 10.85% WACC ÷ 200 MW = A$488,445/MW/yr — reproducing the official A$488,500 within rounding. Battery modules (35%) are the largest single component and the main lever for learning-driven cost decline.',
    '资本合计A$625.64m + 固定运维A$11.40m/年，按15年、10.85% WACC年化 ÷ 200 MW = A$488,445/MW/年 — 在取整误差内复现官方A$488,500。电池模块（35%）为最大单项，也是学习驱动降本的主要杠杆。'])));
  c3.append(why(['The published six-hour reference plant used a 10.85% WACC and a 15-year annualisation period. Those inputs explain its 2028/29 cost benchmark. Future battery bids require their own capital, financing and operating costs.',
    '公布的六小时参考电站按10.85%的加权平均资本成本和15年年化期估价，可据此复核2028/29年度成本基准。未来电池项目报价仍须按自身建设、融资与运营成本测算。'],
    ['Cost of the 2028/29 reference battery', '2028/29年度参考电池的成本']));
  g.append(c3);

  // 4) driver waterfall (year-selectable)
  if (!state.brcpWfTo) state.brcpWfTo = 1;
  const ti = Math.min(Math.max(1, state.brcpWfTo), 9), fa = brcpScenario('base'), yA = fa[ti - 1], yB = fa[ti];
  const crfA = brcpCRF(yA.wacc), crfB = brcpCRF(yB.wacc), CC = BRCP.expectedCC;
  const keys = [['modules', ['Battery modules', '电池模块']], ['pcs', ['PCS', 'PCS']], ['bop', ['Balance of plant', '其他设备']],
    ['construction', ['Construction', '建设']], ['land', ['Land', '土地']], ['connection', ['Connection', '并网']], ['indirect', ['Indirect', '间接']]];
  const wfSteps = [{ l: [yA.cy + ' base', yA.cy + ' 基准'], v: yA.brcp / 1000, t: 'start' }];
  for (const [k, lab] of keys) wfSteps.push({ l: lab, v: (yB.comp[k] - yA.comp[k]) * crfA / CC * 1e3, t: 'd' });
  wfSteps.push({ l: ['WACC / financing', 'WACC/融资'], v: ((yB.comp.financing - yA.comp.financing) * crfA + yB.capital * (crfB - crfA)) / CC * 1e3, t: 'd' });
  wfSteps.push({ l: ['Fixed O&M', '固定运维'], v: (yB.comp.om - yA.comp.om) / CC * 1e3, t: 'd' });
  wfSteps.push({ l: [yB.cy + ' base', yB.cy + ' 基准'], v: yB.brcp / 1000, t: 'total' });
  const c4 = card(['BRCPDriverWaterfall (base case, A$000/MW/yr)', 'BRCP驱动因素瀑布图（基准，A$000/MW/年）'], [badge('calc'), badge('illus'), statusBadge(true)]);
  c4.append(h('div', { style: 'margin:6px 0;' }, h('label', { style: 'font-size:var(--fs-2xs);color:var(--muted);margin-right:6px;' }, L(['Year transition', '年度过渡'])),
    (() => { const sel = h('select', { class: 'inp', style: 'width:auto;display:inline-block;', onchange: e => { state.brcpWfTo = +e.target.value; render(); } },
      BRCP.years.slice(1).map((cy, idx) => { const o = h('option', { value: idx + 1 }, BRCP.years[idx] + ' → ' + cy); if (idx + 1 === ti) o.selected = true; return o; })); return sel; })()));
  waterfall(c4, { dataset: BRCP, steps: wfSteps, yfmt: v => (v < 0 ? '−' : '') + 'A$' + fmtN(Math.abs(v)) + 'k', floor: Math.min(yA.brcp, yB.brcp) / 1000 - 35, h: 280 });
  c4.append(h('div', { class: 'cap' }, L(['Additive cost-component attribution. Duration step-ups flow through modules, BOP, construction and O&M; the WACC bucket combines the financing-component change and the annualisation (CRF) change.',
    '按成本分项的可加归因。时长阶跃通过模块、其他设备、建设及运维体现；WACC项合并了融资分项变化与年化系数(CRF)变化。'])));
  c4.append(why(['Within this historical battery model, a longer duration adds modules and construction cost. Falling module prices can offset that increase. The selected gas-turbine benchmark for 2029/30 uses a separate cost base.',
    '在这套历史电池模型中，增加时长需要更多电池模块和建设投入，电芯降价可以抵消部分增幅。2029/30年度已选定的燃机基准有独立的成本基础。'],
    ['Drivers of battery cost', '电池成本的影响因素']));
  g.append(c4);
  main.append(g);

  // 5) BRCP vs expected RCP + supply/demand overlay
  const rcp = brcpExpectedRcp(baseA);
  const c5 = card(['BRCPvsRCPBridge — supply/demand overlay (2026 ESOO)', 'BRCP与预期RCP桥接 — 供需叠加（2026 ESOO）'], [badge('official'), badge('illus'), statusBadge(true)]);
  c5.append(h('div', { class: 'tbl-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, L(['Cap. Year', '容量年度'])), h('th', { class: 'num' }, L(['Peak RCT', '峰值RCT'])), h('th', { class: 'num' }, L(['E+C balance', '现有+已承诺'])), h('th', { class: 'num' }, L(['Incl. anticipated', '含预期'])), h('th', { class: 'num' }, L(['Base BRCP', '基准BRCP'])), h('th', { class: 'num' }, L(['Expected RCP', '预期RCP'])), h('th', {}, ''))),
    h('tbody', {}, BRCP.esoo.map((e, i) => h('tr', {},
      h('td', {}, h('b', {}, e.cy)), h('td', { class: 'num' }, fmtN(e.rct)),
      h('td', { class: 'num' }, e.ec == null ? '—' : (e.ec > 0 ? '+' : '') + fmtN(e.ec)), h('td', { class: 'num' }, e.ant == null ? '—' : (e.ant > 0 ? '+' : '') + fmtN(e.ant)),
      h('td', { class: 'num' }, yf(baseA[i])), h('td', { class: 'num' }, rcp[i] == null ? '—' : yf(rcp[i])),
      h('td', {}, e.ec == null ? chip('warn', L(['extrapolated', '外推'])) : (e.ant < 0 ? chip('serious', L(['short', '偏紧'])) : chip('good', L(['surplus', '过剩']))))))))));
  c5.append(h('div', { class: 'note' }, L(['The June 2026 ESOO forecast a 347 MW peak surplus for 2028/29 and a 166 MW peak shortfall for 2029/30 with existing and committed supply. Anticipated projects can alter the result. The price column uses the July model assumptions.',
    '2026年6月规划在既有及已承诺供给下预计，2028/29年度峰值富余347兆瓦，2029/30年度缺口166兆瓦。预期项目投产会改变结果。价格列仍采用7月模型假设。'])));
  c5.append(why(['The 2028/29 Peak Reserve Capacity Price has since been set at A$459,191.55 per credited MW per year. Later payments depend on the applicable benchmark and credit awards. Debt service should be tested against each year’s enforceable cash flow.',
    '2028/29年度峰值容量价格现已确定，为每认定兆瓦每年459,191.55澳元。后续回款取决于相应年度的基准价及获授额度，应按可执行的逐年回款测试偿债能力。'],
    ['Settlement year and credit award', '结算年度与获授额度']));
  c5.style.marginTop = '14px';
  main.append(c5);

  // 6) sensitivities + benchmark timeline
  const g2 = h('div', { class: 'grid g2' });
  const c6 = card(['One-factor sensitivities around the 2028-29 benchmark', '2028-29基准的单因素敏感性'], [badge('calc'), statusBadge(false)]);
  c6.append(h('div', { class: 'tbl-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, L(['Change in input', '输入变化'])), h('th', { class: 'num' }, L(['Approx. BRCP impact', '约BRCP影响'])))),
    h('tbody', {}, brcpSensitivities().map(r => h('tr', {}, h('td', {}, L(r.n)), h('td', { class: 'num' }, (r.v >= 0 ? '+' : '−') + 'A$' + fmtN(Math.abs(r.v)) + '/MW/yr')))))));
  c6.append(h('div', { class: 'cap' }, L(['Computed dynamically from the active cost stack (spec §6.6.11) — duration is the largest single step-change risk. Adding one hour ≈ +A$48k/MW/yr; a 100 bp WACC move ≈ +A$26k; a 10% module-cost fall ≈ −A$19k.',
    '由当前成本堆栈动态计算（规范§6.6.11） — 时长是最大的单一阶跃风险。增加一小时≈+A$48k/MW/年；WACC上升100基点≈+A$26k；模块成本下降10%≈−A$19k。'])));
  c6.append(why(['In the six-hour battery cost model, extra usable energy raises capital cost. The new gas-turbine reference uses a different cost base. Battery duration still governs storage accreditation and the output a project can commit.',
    '在六小时电池成本模型中，增加可用电量会抬高资本开支。新的燃机参考技术采用不同的成本基础。对电池项目，持续出力时长仍决定可认证容量与可承诺出力。'],
    ['Battery design and capacity eligibility', '电池设计与容量资格']));
  g2.append(c6);

  const c7 = card(['BenchmarkTechnologyTimeline', '基准技术时间轴'], [badge('official'), badge('illus'), statusBadge(true)]);
  c7.append(h('div', { class: 'tbl-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, L(['Cap. Year', '容量年度'])), h('th', {}, L(['Benchmark technology', '基准技术'])), h('th', {}, L(['Basis', '依据'])), h('th', {}, L(['Status', '状态'])))),
    h('tbody', {}, BRCP.tech.map(t => h('tr', {},
      h('td', {}, h('b', {}, t.cy)), h('td', {}, L(t.t)), h('td', {}, L(t.m)), h('td', {}, t.off ? badge('official') : badge('illus'))))))));
  c7.append(h('div', { class: 'cap' },
    L(['The Coordinator’s 20 November 2026 determination selects two dual-fuel E-Class simple-cycle gas turbines for the next peak and flexible benchmarks. The official prices for the 2027 capacity cycle are due by 16 March 2027. ', '州能源协调官在2026年11月20日的裁定中，选定两台双燃料E级简单循环燃机作为下一周期峰值及灵活容量的基准技术。2027容量周期的官方价格预计最迟于2027年3月16日公布。']),
    h('a', { href: 'https://www.wa.gov.au/government/document-collections/2026-benchmark-technology-review' }, L(['Official determination', '官方裁定']))));
  g2.append(c7);
  main.append(g2);

  // 7) editable base-case assumption matrix
  const c8 = card(['BRCPAssumptionMatrix — base case (editable)', 'BRCP假设矩阵 — 基准情景（可编辑）'], [badge('illus'), statusBadge(false)]);
  c8.append(h('div', { class: 'frm' },
    knobField(['WACC by 2031-32 %', '2031-32 WACC %'], BRCP.waccMid.base, v => { BRCP.waccMid.base = v; }),
    knobField(['Long-run WACC %', '长期WACC %'], BRCP.waccLR.base, v => { BRCP.waccLR.base = v; }),
    knobField(['WA construction inflation %', '西澳建设通胀 %'], BRCP.inflNear.base, v => { BRCP.inflNear.base = v; }),
    knobField(['Fixed O&M escalation %', '固定运维递增 %'], BRCP.om.base, v => { BRCP.om.base = v; }),
    knobField(['Module learning adj (pts, + = less)', '模块学习调整（点，+ = 更少）'], BRCP.knobs.learnAdj, v => { BRCP.knobs.learnAdj = v; })));
  const asmRows = [
    [['July 2026 battery-duration scenario', '2026年7月电池时长情景'], '6h → 7h → 7.5h → 8h', ['2026 ESOO / analyst', '2026 ESOO/分析'], 'warn'],
    [['Battery-module learning (base)', '电池模块学习（基准）'], '−7% → 0% p.a.', ['BNEF / GenCost, WA-adjusted', 'BNEF/GenCost，西澳调整'], 'warn'],
    [['Long-run nominal pre-tax WACC', '长期名义税前WACC'], BRCP.waccLR.base + '%', ['ERA methodology', 'ERA方法'], 'warn'],
    [['WA construction inflation', '西澳建设通胀'], BRCP.inflNear.base + '% → ' + BRCP.inflLR.base + '%', ['WA project evidence', '西澳项目证据'], 'serious'],
    [['Fixed O&M escalation', '固定运维递增'], BRCP.om.base + '% p.a.', ['ERA determination', 'ERA决定'], 'warn'],
    [['Expected Capacity Credits', '预期容量信用'], '200 MW', ['ERA benchmark', 'ERA基准'], 'info'],
    [['WA localisation premium', '西澳本地化溢价'], ['retained (~26% > GenCost)', '保留（约高于GenCost 26%）'], ['ERA finding', 'ERA结论'], 'info'],
  ];
  c8.append(h('div', { class: 'tbl-wrap' }, h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, L(['Assumption', '假设'])), h('th', {}, L(['Base value', '基准值'])), h('th', {}, L(['Source', '来源'])), h('th', {}, L(['Confidence', '置信度'])))),
    h('tbody', {}, asmRows.map(r => h('tr', {}, h('td', {}, L(r[0])), h('td', {}, Array.isArray(r[1]) ? L(r[1]) : r[1]), h('td', {}, L(r[2])),
      h('td', {}, chip(r[3], r[3] === 'info' ? L(['High', '高']) : r[3] === 'warn' ? L(['Medium', '中']) : L(['Low', '低'])))))))));
  c8.append(why(['Test whether extra battery hours still cover their equipment, construction and financing costs at lower module prices or a higher WACC. For the official 2029/30 price, follow the ERA determination on the reference turbine.',
    '可在不同电芯价格和资本成本下，测试增加的储能时长能否覆盖设备、建设和融资成本。2029/30年度的官方价格须查监管机构对参考燃机的定价结果。'],
    ['Battery cost sensitivity', '电池成本敏感性']));
  c8.style.marginTop = '14px';
  main.append(c8);

  // 8) limitations, source hierarchy & triggers
  const c9 = card(['Limitations, source hierarchy & revision triggers', '局限性、来源层级与修订触发条件'], [statusBadge(false)]);
  c9.append(h('details', {}, h('summary', {}, L(['Key limitations (Appendix B)', '关键局限性（附录B）'])),
    h('ul', { class: 'actions' }, [
      ['The 2029-30 benchmark technology, duration, location and CONE treatment were undetermined at 19 Jul 2026.', '截至2026-07-19，2029-30基准技术、时长、地点及CONE处理均未确定。'],
      ['ERA uses current WA market evidence and does not mechanically apply long-run learning rates; learning rates appear here only to forecast determinations that do not yet exist.', 'ERA采用当前西澳市场证据，不机械套用长期学习率；此处学习率仅用于预测尚不存在的决定。'],
      ['Global battery-cost decline does not imply an equal decline in WA total project cost.', '全球电池成本下降不代表西澳项目总成本等比例下降。'],
      ['Anticipated / EOI capacity is not fully delivered; weather-year duration tails are not the annual benchmark duration.', '预期/意向容量并非已全部交付；气象年时长尾部不等于年度基准时长。'],
      ['For investment analysis only — not an official price determination or investment advice.', '仅供投资分析 — 非官方价格决定或投资建议。'],
    ].map(p => h('li', {}, L(p))))));
  c9.append(h('details', {}, h('summary', {}, L(['Re-run triggers (spec §6.6.16)', '重算触发条件（规范§6.6.16）'])),
    h('ul', { class: 'actions' }, [
      ['ERA publishes a draft or final BRCP determination.', 'ERA发布BRCP草案或最终决定。'],
      ['The Coordinator changes the Benchmark Technology, or AEMO changes the ESR Duration Requirement.', '协调者变更基准技术，或AEMO变更ESR时长要求。'],
      ['WACC moves >50 bp, or WA project-cost / battery-module price changes >10%.', 'WACC变动超过50基点，或西澳项目成本/电池模块价格变动超过10%。'],
      ['Committed/anticipated capacity changes >200 MW, or the supply ratio crosses the ±5% RCP deadband.', '已承诺/预期容量变动超过200 MW，或供给比越过±5% RCP不调整区间。'],
    ].map(p => h('li', {}, L(p))))));
  c9.append(h('div', { class: 'reco' }, h('b', {}, L(['July 2026 battery cost scenario. ', '2026年7月电池成本情景。'])),
    L(['The historical battery model extends the 2028/29 cost benchmark. For 2029/30 the official benchmark will reflect the chosen gas-turbine configuration and its costs. Capacity cash flow depends on the settlement price and the credits awarded to the facility.',
       '历史电池模型以2028/29年度成本基准外推。2029/30年度官方基准将反映已选定的燃机配置及其成本。项目容量回款取决于实际结算价格和获配额度。'])));
  c9.style.marginTop = '14px';
  main.append(c9);
}

export { renderBrcp, knobField };
