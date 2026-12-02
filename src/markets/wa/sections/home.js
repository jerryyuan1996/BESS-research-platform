/* ---------------------------------------------------------------------------
   WA Overview tab, verbatim from the prototype (lines 1425-1622).
   --------------------------------------------------------------------------- */
import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { card } from '../../../components/card.js';
import { badge, statusBadge } from '../../../components/badge.js';
import { chip } from '../../../components/chip.js';
import { why } from '../../../components/decisionLogic.js';
import { kpi, bandFor } from '../../../components/metricCard.js';
import { state, render } from '../state.js';
import { NF1, fmtN, fmtA, fmtAk, fmtAM, fmtPct } from '../ui.js';
import { T } from '../text.js';
import { SEED } from '../data/seed.js';
import { dniScore, esrAtYear, shadowRcpFactor } from '../lib/scores.js';
import { waDesign, waDesignText } from '../lib/design.js';
import CURRENT_MARKET_OUTLOOK from '../../../marketOutlook/data/wa.js';
import { mountOutlook } from '../../../marketOutlook/mount.js';

// ---------------- HOME ----------------
function renderHome(main){
  main.append(h('div', { class: 'warnbox' }, '⚠ ' + L(T.seedWarn)));

  const intro = card(['Institutional Investor Walkthrough — six questions, one decision path', '机构投资人导览 — 六个问题，一条决策路径'], [badge('official'), statusBadge(false)]);
  const currentReading = h('div', { class: 'story-band' });
  intro.append(currentReading);
  mountOutlook(currentReading, CURRENT_MARKET_OUTLOOK);
  intro.append(h('div', { style: 'font-size:var(--fs-xs);color:var(--ink2);margin:8px 0;' },
    L(['Target COD window: ' + SEED.overall.codWindow, '目标投运窗口：' + SEED.overall.codWindow])));
  const steps = [
    ['01', ['Overview', '总览'], ['What is the house view today?', '当前总体判断是什么？'], 'home'],
    ['02', ['Market evolution', '市场演进'], ['Why did BESS become necessary — and what changed after entry?', '为何储能成为必需？进入后发生了什么？'], 'story'],
    ['03', ['Revenue stack', '收入结构'], ['Are RCM, Energy and FCESS durable at COD?', '投运时RCM、现货与FCESS是否可持续？'], 'rcm'],
    ['04', ['Asset design', '资产设计'], ['What duration and location survive the next rule vintage?', '什么时长与区位能跨越下一规则版本？'], 'duration'],
    ['05', ['Underwriting', '项目承销'], ['Can the project connect, finance and withstand downside?', '项目能否并网、融资并承受下行情景？'], 'grid'],
    ['06', ['Portfolio application', '组合应用'], ['Which screened WEM opportunity actually passes the gates?', '所筛选的西澳机会中哪一个能通过门槛？'], 'portfolio'],
  ];
  intro.append(h('div', { class: 'walk' }, steps.map(x => h('button', { class: 'walk-step', onclick: () => { state.tab=x[3]; render(); window.scrollTo(0,0); } },
    h('span', { class: 'n' }, x[0] + ' · ' + L(x[1])), h('b', {}, L(x[2]))))));
  intro.append(why(['The six questions are sequenced so each one can veto the next. A market that needs storage (02) is not the same as a revenue stack that survives to your COD (03), a design that stays compliant (04), an asset that can actually connect and fund (05), or a specific opportunity worth committing capital to (06). Any single failure ends the case, so the decision is made in this order rather than on a blended score.',
    '六个问题按“逐级否决”排序：市场需要储能（02）不等于收入结构能延续至投运（03），不等于设计能持续合规（04），不等于资产能真正并网并融资（05），也不等于某个具体机会值得投入资本（06）。任一环节不成立即终止，因此决策按此顺序作出，而非依赖综合评分。'],
    ['Sequential veto, not a scorecard', '逐级否决，而非评分卡']));
  main.append(intro);

  const grid = h('div', { class: 'grid g2' });

  // Card A — RCM signal
  const ratio = SEED.supplyRatio, shadow = shadowRcpFactor(ratio) * SEED.brcp2829;
  const cA = card(['Capacity credits and the June 2026 planning case', '容量授予结果与2026年6月规划情景'], [statusBadge(false)]);
  cA.append(h('div', { style: 'margin:8px 0;' }, chip('serious',
    L(['2028/29 awarded peak credits exceed the requirement by 6.2%', '2028/29年度已授峰值容量额度高于要求6.2%']))));
  cA.append(h('div', { class: 'kpis' },
    kpi('2028-29 BRCP', fmtA(SEED.brcp2829) + '<small>/MW/yr</small>', null, [badge('official')]),
    kpi(L(['2027-28 published Peak RCP', '2027-28已公布峰值RCP']), fmtA(SEED.rcp2728) + '<small>/MW/yr</small>', null, [badge('official')]),
    kpi(L(['2028-29 Peak RCR', '2028-29峰值RCR']), fmtN(SEED.peakRcr2829) + '<small> MW</small>', null, [badge('official')]),
    kpi(L(['Expected Capacity Credits (E&C)', '预期容量信用（现有+已承诺）']), fmtN(SEED.expectedCC) + '<small> MW</small>',
      { text: L(['June ESOO planning forecast, 347 MW above requirement', '6月规划预测，高于要求347兆瓦']) }, [badge('calc')]),
    kpi(L(['June planning supply ratio', '6月规划供给比']), fmtPct(ratio * 100),
      { text: L(['deadband ±5%: 95%–105%', '价格不调整区间±5%：95%–105%']) }, [badge('calc')]),
    kpi(L(['June planning margin to deadband', '6月规划预测距价格区间上沿的余量']), fmtN(SEED.upperDeadbandHeadroom) + '<small> MW</small>',
      { text: L(['negative = above the +5% edge', '负值 = 已越过+5%上沿']), cls: 'down' }, [badge('calc')]),
    kpi(L(['July 2026 model, estimated RCP', '2026年7月模型估算容量价格']), fmtAk(shadow) + '<small>/MW/yr</small>',
      { text: L(['≈ ' + fmtPct(shadowRcpFactor(ratio) * 100, 0) + ' of BRCP — validate vs exact ESM Rules', '≈BRCP的' + fmtPct(shadowRcpFactor(ratio) * 100, 0) + ' — 须以ESM规则精确公式验证']) }, [badge('illus')]),
    kpi(L(['July 2026 model probabilities below / at / above BRCP', '2026年7月模型的低于／等于／高于基准价概率']), '55 / 25 / 20<small> %</small>', null, [badge('illus')])));
  cA.append(h('div', { class: 'note', style: 'margin-top:8px;' },
    L(['For 2029/30 the Coordinator selected dual-fuel E-Class simple-cycle gas turbines for the peak and flexible price benchmarks. Prices are due by 16 March 2027. The ten-year model below retains its July 2026 battery assumptions. ', '州能源协调官已为2029/30年度的峰值及灵活容量基准定价选定双燃料E级简单循环燃机，价格预计最迟于2027年3月16日公布。下方十年模型沿用2026年7月的电池情景。']),
    h('a', { href: CURRENT_MARKET_OUTLOOK.sources.wbench.url }, L(['WA determination', '西澳州政府裁定']))));
  cA.append(why(['AEMO assigned 6,715.022 MW of peak credits against a 6,323 MW requirement for 2028/29. The resulting Peak Reserve Capacity Price is A$459,191.55 per credited MW per year. This cycle yields no additional flexible-capacity payment. Facility obligations and deductions determine what each project receives.',
    '2028/29年度，AEMO在6,323兆瓦峰值容量要求下授予了6,715.022兆瓦额度。峰值容量价格为每认定兆瓦每年459,191.55澳元，该年度灵活容量不产生额外加付。单站实际回款还取决于履约及扣款。'],
    ['2028/29 capacity payment', '2028/29年度容量付费']));
  grid.append(cA);

  // Card B — merchant signal
  const cB = card(['Card B — Merchant Revenue Signal', 'Card B — 现货收入信号'], [statusBadge(false)]);
  cB.append(h('div', { style: 'margin:8px 0;' }, chip('critical', L(['Weakening — rapid cannibalisation', '走弱 — 收益侵蚀显著']))));
  cB.append(h('div', { class: 'kpis' },
    kpi(L(['Q1 2026 energy price spread', '2026年一季度现货价差']), 'A$' + SEED.spreadNow + '<small>/MWh</small>',
      { text: L(['from A$51/MWh — down ~75% ', '由A$51/MWh下降约75% ']) + L(T.yoy), cls: 'down' }, [badge('official')]),
    kpi(L(['Trailing optimised revenue (2h / 4h)', '滚动优化收入（2h/4h）']), 'A$36k / 64k<small>/MW/yr</small>', null, [badge('illus')]),
    kpi(L(['Trailing optimised revenue (8h / 10h)', '滚动优化收入（8h/10h）']), 'A$101k / 112k<small>/MW/yr</small>',
      { text: L(['longer windows hold value better', '长时段价值保持更好']) }, [badge('illus')]),
    kpi(L(['Negative-price hours (Q1 2026)', '负电价小时数（2026Q1）']), '~350<small> h</small>', null, [badge('illus')]),
    kpi(L(['Battery fleet entering market', '电池装机进入市场']), fmtN(SEED.fleetMW) + '<small> MW</small> / ' + fmtN(SEED.fleetMWh) + '<small> MWh</small>',
      { text: 'Q1 2026 (AEMO)' }, [badge('official')])));
  cB.append(why(['The first-quarter fleet expansion and falling spread occurred together. By Q3 2026 the fleet’s average spread was A$2/MWh, against A$51/MWh a year earlier. The energy measure excludes capacity payments and bilateral contracts. Check real charging and discharge opportunities at the site.',
    '一季度电池扩张与价差回落同时出现。到2026年第三季度，电池平均价差为2澳元/兆瓦时，上年同期为51澳元/兆瓦时。该电能交易指标未计容量付费及双边合同，单站仍需核实可执行的充放电时段。'],
    ['Quarterly battery spreads', '季度电池价差']));
  grid.append(cB);

  // Card C — FCESS signal
  const cC = card(['Card C — FCESS Signal', 'Card C — FCESS信号'], [statusBadge(false)]);
  cC.append(h('div', { style: 'margin:8px 0;' }, chip('warn', L(['Supplementary revenue only — do not underwrite as core', '仅作补充收益 — 不得作为核心测算基础']))));
  cC.append(h('div', { class: 'kpis' },
    kpi(L(['Battery FCESS revenue (Q1 2026)', '电池FCESS收入（2026Q1）']), fmtAM(SEED.fcessBattRevNow * 1e6),
      { text: L(['from A$8.6M ', '由A$8.6M ']) + L(T.vsPrior) + ' (−51%)', cls: 'down' }, [badge('official')]),
    kpi(L(['FCESS enablement cost (Q1 2026)', 'FCESS成交成本（2026Q1）']), fmtAM(SEED.fcessCostNow * 1e6),
      { text: '−75% ' + L(T.yoy), cls: 'down' }, [badge('official')]),
    kpi(L(['Battery share of contingency + regulation volume', '电池在事故+调频成交量中的份额']), '83%',
      { text: L(['rising while revenue falls (Q1 2026)', '份额上升而收入下降（2026Q1）']) }, [badge('official')]),
    kpi(L(['Unit revenue per enabled MW-hour', '单位成交MW·h收入']), '↓ ~60% ' + L(T.yoy), null, [badge('illus')])));
  cC.append(why(['The first-quarter share above reached 93% in Q3 2026 for enabled contingency and regulation volumes combined, excluding rate-of-change-of-frequency control. Compare awards and unit payments for the product the project qualifies to provide.',
    '上列一季度份额在2026年第三季度升至93%，口径为事故备用与调频服务合计启用量，剔除频率变化率控制。评估单站应看其具备资格品种的获配量与单位付费。'],
    ['Competition by service', '分品种看竞争']));
  grid.append(cC);

  // Card D — duration signal
  const dni = dniScore(), dband = bandFor(SEED.dniBands, dni);
  const fit = waDesign(), dText = waDesignText();
  const cD = card(['Card D — Duration Signal', 'Card D — 时长信号'], [statusBadge(false)]);
  cD.append(h('div', { style: 'margin:8px 0;' }, chip('good', L(['Strengthening — duration-driven market', '走强 — 时长驱动市场']))));
  cD.append(h('div', { class: 'kpis' },
    kpi(L(['ESR Duration Requirement at COD (' + state.codYear + ')', '投运时ESR时长要求（' + state.codYear + '）']),
      esrAtYear(state.codYear) + '<small> h</small>', null, [badge('official')]),
    kpi(L(['Duration-Need Index', '时长需求指数']), dni + '<small> / 100</small>',
      { text: L(dband.n) }, [badge('calc'), badge('illus')]),
    kpi(L(['Fleet weighted-average duration', '存量加权平均时长']), NF1.format(SEED.fleetAvgHours) + '<small> h</small>',
      { text: L(['vs first-credit 2026 cohort’s 7 h', '对比2026周期首次获配额度的7小时要求']) }, [badge('calc')]),
    kpi(L(['P90 net-load gap duration', 'P90净负荷缺口时长']), '~6.5<small> h</small>', null, [badge('illus')]),
    kpi(L(['Recommended build', '建议配置']),
      fit ? fit.hours + '<small> h</small>' : '—',
      { text: L(fit && fit.low < fit.high ? ['engine’s best; band ' + fit.low + '–' + fit.high + ' h', '引擎最佳；区间' + fit.low + '–' + fit.high + '小时'] : ['engine’s best design', '引擎最佳设计']) }, [badge('calc')])));
  cD.append(h('div', { class: 'flow' },
    h('span', { class: 'fbox' }, L(['Falling minimum net demand', '最小净负荷持续下降'])), h('span', { class: 'farr' }, '+'),
    h('span', { class: 'fbox' }, L(['Thermal retirement gap', '火电退出缺口'])), h('span', { class: 'farr' }, '+'),
    h('span', { class: 'fbox' }, L(['Short-duration MW saturation', '短时MW饱和'])), h('span', { class: 'farr' }, '+'),
    h('span', { class: 'fbox' }, L(['Duration-differentiated capacity rules', '按时长差异化的容量规则'])), h('span', { class: 'farr' }, '='),
    h('span', { class: 'fbox', style: 'border-color:var(--good);font-weight:var(--fw-medium);' }, L(['Longer-duration investment signal', '更长时长投资信号']))));
  cD.append(why(['This is the only signal strengthening, and it is the one WA pays for through a recurring rule rather than a one-off tender. The fleet averages ' + NF1.format(SEED.fleetAvgHours) + ' h against a ' + esrAtYear(state.codYear) + ' h requirement, so most existing MW is de-rated and the incumbent fleet cannot simply extend. Build ' + dText[0] + ', the engine’s best capacity design, and judge any hour beyond it on its own incremental value — hours are the asset’s scarcest and most policy-exposed attribute.',
    '这是唯一走强的信号，且西澳通过周期性规则而非一次性招标为其付费。存量加权平均' + NF1.format(SEED.fleetAvgHours) + '小时，对应' + esrAtYear(state.codYear) + '小时要求，因此多数既有MW已被折减且难以简单延长。建议按' + dText[1] + '建设，即引擎的最佳容量设计；超出部分的每一小时须以其自身增量价值判断 — 时长是资产最稀缺、最受政策影响的属性。'],
    ['Incumbent fleet cannot follow', '存量机组难以跟随']));
  grid.append(cD);

  // Card E — grid connection signal
  const cE = card(['Card E — Grid Connection Signal', 'Card E — 并网风险信号'], [statusBadge(false), badge('illus')]);
  cE.append(h('div', { class: 'kpis' },
    kpi(L(['Western Power stage', 'Western Power阶段']), L(SEED.connection.wpStage), null),
    kpi(L(['GPS stage', 'GPS阶段']), SEED.connection.gpsStage,
      { text: L(['Access Offer: ', '接入报价：']) + L(SEED.connection.aoStatus) }),
    kpi(L(['NAQ / nameplate', 'NAQ/铭牌容量比']), fmtPct(SEED.connection.naqToNameplate * 100, 0),
      { text: L(['<90% triggers wait / re-price', '低于90%应等待或重新定价']) }),
    kpi(L(['Critical-path float', '关键路径裕度']), SEED.connection.floatMonths + '<small> ' + L(['months', '个月']) + '</small>',
      { text: L(['<6 months triggers schedule protection', '低于6个月须要求进度保护']) })));
  cE.append(h('div', { class: 'note' },
    L(['Required protection: no material non-refundable payment before executed access contracts and verifiable NAQ evidence. An Access Offer alone does not prove full Capacity Credit value — see the nameplate → revenue bridge in the Grid Connection tab.',
       '必要保护：在接入合同签署及NAQ证据可验证前，不支付重大不可退还款项。仅有接入报价并不代表足额容量信用价值 — 详见“并网”页的铭牌容量至收入桥。'])));
  cE.append(why(['Connection is the open risk because study maturity, GPS status and network-capex certainty are all unproven, not because the site is bad. That distinction drives deal structure rather than pricing: an unsettled connection converts into conditions precedent, holdbacks and long-stop dates. NAQ at ' + fmtPct(SEED.connection.naqToNameplate * 100, 0) + ' of nameplate and ' + SEED.connection.floatMonths + ' months of float are the two numbers to re-test monthly — both can move without any change in the market.',
    '并网之所以仍是未决风险，原因是研究成熟度、GPS状态与电网造价确定性均未证实，而非场址本身不佳。这一区分影响交易结构而非定价：尚未落定的并网应转化为先决条件、保留款与最终截止日。NAQ为铭牌的' + fmtPct(SEED.connection.naqToNameplate * 100, 0) + '、关键路径裕度' + SEED.connection.floatMonths + '个月，是需每月复核的两个数字 — 两者均可在市场不变的情况下变动。'],
    ['Structure risk, don’t re-price it', '以结构而非定价应对']));
  grid.append(cE);
  main.append(grid);

  // Card F — actions (full width)
  const actions = [
    [['Underwrite FCESS at no more than the trailing 12-month unit-revenue level unless contracted.', '除非已签合同，FCESS测算不得高于过去12个月单位收入水平。'],
     ['Applies when: FCESS unit revenue down >20% year on year', '适用条件：FCESS单位收入同比下降超过20%']],
    [['Use 90%–100% of BRCP as the base RCM range only while probability-weighted supply remains within the deadband.', '仅当概率加权供给仍处于价格区间内时，方可以BRCP的90%–100%作为RCM基准区间。'],
     ['Applies when: supply ratio 105.5% — currently just above the +5% edge', '适用条件：供给比105.5% — 目前略高于+5%上沿']],
    [['Require full NAQ, Access Offer and GPS evidence before releasing material development consideration.', '在取得完整NAQ、接入报价及GPS证据前，不支付重大开发对价。'],
     ['Applies when: Access Offer / GPS / NAQ evidence incomplete or not independently verifiable', '适用条件：接入报价/GPS/NAQ证据不完整或无法独立核验']],
    [['Compare 7h, 8h and 10h designs using incremental NPV of the final added hour, not headline project IRR alone.', '以最后新增小时的增量NPV而非仅项目IRR比较7h、8h与10h方案。'],
     ['Applies when: Duration-Need Index ≥ 55 and ESR requirement rising', '适用条件：时长需求指数≥55且ESR要求上升']],
    [['Re-run merchant economics after every major battery COD.', '每个大型电池项目投运后重新测算现货经济性。'],
     ['Applies when: new operating battery capacity >100 MW in a quarter', '适用条件：单季度新增投运电池容量超过100 MW']],
  ];
  const cF = card(['Card F — Underwriting rules', 'Card F — 承保规则'], [statusBadge(false), badge('illus')]);
  cF.append(h('ol', { class: 'actions' }, actions.map(([a, t]) =>
    h('li', {}, L(a), h('span', { class: 'trig' }, L(t))))));
  cF.append(why(['Each rule pairs an underwriting step with the condition that brings it into force, so the decision is reviewable rather than recalled. Three of the five conditions hold at today’s snapshot (supply ratio above the deadband, FCESS unit revenue down more than 20%, Duration-Need Index above 55), so the protections listed here are mandatory, not optional. The call itself is on the Brief.',
    '每条规则都将一项承保步骤与使其生效的条件配对，使决策可复核而非凭记忆判断。按当前快照，五项条件中已有三项成立（供给比越过价格区间上沿、FCESS单位收入同比下降超20%、时长需求指数高于55），因此上列保护措施为必须而非可选。结论本身见要点页。'],
    ['3 of 5 conditions hold', '5项条件已有3项成立']));
  cF.style.marginTop = '14px';
  main.append(cF);

  // Revenue Driver Bridge — nameplate → capacity + net merchant + FCESS = net operating revenue
  const cRD = card(['Revenue Driver Bridge — how nameplate MW becomes net operating revenue', '收入驱动桥 — 铭牌MW如何变为净运营收入'], [badge('calc'), statusBadge(false)]);
  const fbox = (t, strong) => h('span', { class: 'fbox', style: strong ? 'border-color:var(--s1);font-weight:var(--fw-medium);' : '' }, L(t));
  const arr = () => h('span', { class: 'farr' }, '→');
  cRD.append(h('div', { style: 'font-size:var(--fs-2xs);color:var(--muted);margin-bottom:4px;' }, L(['Capacity channel (RCM)', '容量通道（RCM）'])));
  cRD.append(h('div', { class: 'flow' },
    fbox(['Nameplate MW / MWh', '铭牌MW/MWh']), arr(), fbox(['DSOC / CMD', 'DSOC/CMD']), arr(),
    fbox(['CRC × duration de-rating', 'CRC×时长折减']), arr(), fbox(['NAQ', 'NAQ']), arr(),
    fbox(['Capacity Credits × RCP', '容量信用×RCP'], true)));
  cRD.append(h('div', { style: 'font-size:var(--fs-2xs);color:var(--muted);margin:8px 0 4px;' }, L(['Merchant channel (net, not gross)', '市场化通道（净值，非毛值）'])));
  cRD.append(h('div', { class: 'flow' },
    fbox(['Gross discharge sales', '毛放电销售额']), arr(), fbox(['− charging cost', '− 充电成本']), arr(),
    fbox(['− loss / MLF / curtailment', '− 损失/MLF/限电']), arr(), fbox(['− degradation & fees', '− 衰减与费用']), arr(),
    fbox(['+ FCESS / RoCoF net value', '+ FCESS/RoCoF净值']), arr(), fbox(['Net operating revenue', '净运营收入'], true)));
  cRD.append(h('div', { class: 'note' }, L(['Two separate locational multipliers: capacity revenue follows DSOC→CRC→NAQ→Credits×RCP; merchant revenue follows MLF + curtailment + import/export limits. A project can have a supportive BRCP yet weak capacity revenue via NAQ, a duration shortfall or oversupply — BRCP alone is not a revenue forecast. Binding driver for a WA ' + (fit ? fit.hours : '—') + 'h project, the engine’s design, reaching COD in ' + state.codYear + ': capacity deliverability (NAQ) and the ' + esrAtYear(state.codYear) + 'h duration requirement; merchant margin is net after charging cost, never gross discharge sales.',
    '两个相互独立的位置乘数：容量收入沿 DSOC→CRC→NAQ→信用×RCP；市场化收入沿 MLF+限电+进出口限额。项目可能有支撑性的BRCP，却因NAQ、时长不足或供给过剩而容量收入偏弱 — BRCP本身不是收入预测。对' + state.codYear + '投运、按引擎设计' + (fit ? fit.hours : '—') + '小时建设的西澳项目，起约束作用的驱动为：容量可交付性（NAQ）与' + esrAtYear(state.codYear) + '小时时长要求；市场化收益为扣除充电成本后的净值，绝非毛放电销售额。'])));
  cRD.append(why(['This bridge is the dashboard’s single organising idea: every later tab is one link in it. The capacity chain is where value is lost administratively (a de-rating or an NAQ cut removes revenue with no physical change to the asset); the merchant chain is where value is lost economically (charging cost and losses routinely consume two-thirds of gross discharge sales). Diligence therefore has to price the weakest link, not the headline MW — and the two chains must be stress-tested separately because they fail for unrelated reasons.',
    '本桥是整个看板的组织主线：后续每个页面都是其中一环。容量链是价值被行政性削减之处（折减或NAQ下调可在资产完全不变的情况下抹去收入）；市场化链是价值被经济性削减之处（充电成本与损耗通常吞噬毛放电销售额的三分之二）。因此尽调应对最弱环节定价，而非铭牌MW；且两条链须分别压力测试，因其失效原因互不相关。'],
    ['Price the weakest link', '对最弱环节定价']));
  cRD.style.marginTop = '14px';
  main.append(cRD);
}

export { renderHome };
