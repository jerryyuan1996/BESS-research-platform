/* ---------------------------------------------------------------------------
   RCM & Capacity tab, verbatim from the prototype (lines 1869-1981).
   Ends by delegating to the ten-year BRCP forecast section, then to the
   RCM × Energy × FCESS co-optimisation.

   The co-optimisation used to be the tail of the Investment Lab tab. That tab is
   gone — the Lab is now one cross-market section on the home page — but the
   co-optimiser did not go with it, and should not have: it models how ONE WEM
   battery serves three revenue streams under shared MW, MWh, headroom and SOC
   limits, which is a fact about this market's dispatch rather than an investment
   model. Its natural home was always the capacity tab, because the RCM Energy
   Floor is what couples the three.
   --------------------------------------------------------------------------- */
import { h } from '../../../utils/dom.js';
import { L } from '../../../app/i18n.js';
import { card } from '../../../components/card.js';
import { badge, statusBadge } from '../../../components/badge.js';
import { why } from '../../../components/decisionLogic.js';
import { sectionHead } from '../../../components/sectionHeader.js';
import { lineChart, barChart, waterfall } from '../../../charts/index.js';
import { fmtN, fmtA, fmtAk, fmtPct } from '../ui.js';
import { SEED } from '../data/seed.js';
import { shadowRcpFactor } from '../lib/scores.js';
import { renderBrcp } from '../sections/brcp.js';
import { renderOptimizer } from '../sections/optimizer.js';

// ---------------- RCM ----------------
function renderRcm(main){
  sectionHead(main, ['RCM & Capacity — is supply short, balanced or surplus at COD?', '容量机制 — 项目投运时容量供给是偏紧、均衡还是过剩？'],
    ['For 2028/29 AEMO assigned 6,715.022 MW of peak credits against 6,323 MW required. The 6.2% surplus set the Peak Reserve Capacity Price at A$459,191.55 per credited MW per year. The June forecast below used existing and committed projects.',
     '2028/29年度，AEMO按6,323兆瓦峰值要求授予了6,715.022兆瓦额度，富余6.2%。峰值容量价格为每认定兆瓦每年459,191.55澳元。下方6月预测采用既有及已承诺项目。']);

  const g = h('div', { class: 'grid g2' });

  const c1 = card(['BRCP vs published RCP by Capacity Year', '各容量年度BRCP与已公布RCP'], [badge('official'), badge('illus'), statusBadge(true)]);
  lineChart(c1, { dataset: SEED,
    xs: SEED.capYears, yfmt: fmtAk,
    series: [
      { name: ['BRCP', '基准容量价格BRCP'], color: 'var(--s1)', vals: SEED.brcpSeries, dash: true },
      { name: ['Published RCP', '已公布RCP'], color: 'var(--s8)', vals: SEED.rcpSeries, dash: true },
    ],
    ann: [{ si: 0, i: 3, text: 'A$488.5k (official)' }, { si: 1, i: 2, text: 'A$360.7k (official)' }],
  });
  c1.append(h('div', { class: 'cap' }, L(['Only the two annotated points are official; the history shown is an illustrative seed shape.', '仅两个标注点为官方数值；历史走势为示例种子形态。'])));
  c1.append(why(['The benchmark measures new-entry costs. Under the 2026 cycle rules, a peak credit pays the benchmark price within a ±5% supply band. The 2028/29 award fell above that band, resulting in a lower peak price. The flexible price was lower still, so this cycle pays no flexible top-up.',
    '基准价格反映新进入者成本。2026周期规则规定，峰值容量供给在需求上下5%范围内时，峰值价格等于基准价。2028/29年度获配容量超过上沿，峰值价格因此低于基准。灵活容量价格更低，该年度没有额外补差。'],
    ['Assigned capacity and settlement', '获配容量及结算价格']));
  c1.append(h('a', { href: 'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/reserve-capacity-price' }, L(['AEMO 2028/29 determination', 'AEMO 2028/29年度定价结果'])));
  g.append(c1);

  const bal = SEED.capBalance;
  const c2 = card(['June 2026 forecast for the 2028/29 peak balance', '2026年6月对2028/29年度峰值容量平衡的预测'], [badge('calc'), badge('illus'), statusBadge(true)]);
  barChart(c2, { dataset: SEED,
    xs: ['2028-29'], mode: 'stack', bw: 56, yfmt: v => fmtN(v),
    series: [
      { name: ['Existing', '现有容量'], color: 'var(--s1)', vals: [bal.existing] },
      { name: ['Committed', '已承诺'], color: 'var(--s2)', vals: [bal.committed] },
      { name: ['Anticipated (prob-wt)', '预期（概率加权）'], color: 'var(--s3)', vals: [bal.anticipatedPwt] },
      { name: ['EOI (prob-wt)', '意向（概率加权）'], color: 'var(--s5)', vals: [bal.eoiPwt] },
    ],
    refs: [
      { y: SEED.peakRcr2829, label: ['Peak RCR 6,323 MW', '峰值RCR 6,323 MW'], color: 'var(--ink)' },
      { y: SEED.peakRcr2829 * 1.05, label: ['+5% deadband', '+5%区间上沿'], color: 'var(--critical)' },
      { y: SEED.peakRcr2829 * 0.95, label: ['−5% deadband', '−5%区间下沿'], color: 'var(--good)' },
    ], h: 290,
  });
  c2.append(h('div', { class: 'cap' }, L(['The June ESOO forecast 6,670 MW of existing and committed peak capacity, 347 MW above the target. Anticipated capacity and expressions of interest are scenario inputs.', '6月规划预计现有及已承诺峰值容量6,670兆瓦，高于目标347兆瓦。预期项目及意向项目为情景输入。'])));
  c2.append(why(['The June planning case put peak supply 347 MW above the requirement. October assignments put the margin at 392.022 MW. A project targeting later years should compare its credit award and delivery date with competing capacity at the same time.',
    '6月规划预计峰值供给高于要求347兆瓦，10月实际授予额度后富余392.022兆瓦。面向后续年度的项目，应将自身获配额度和交付日期与届时可用的竞争容量比较。'],
    ['Forecast and awarded capacity', '预测容量与已授额度']));
  g.append(c2);

  const ratios = []; for (let r = 0.90; r <= 1.1501; r += 0.025) ratios.push(+r.toFixed(3));
  const c3 = card(['RCP rule curve vs capacity supply ratio (stylised)', 'RCP规则曲线与容量供给比（简化）'], [badge('illus'), statusBadge(true)]);
  lineChart(c3, { dataset: SEED,
    xs: ratios.map(r => fmtPct(r * 100, 0)), yfmt: fmtAk,
    series: [{ name: ['Shadow RCP', '影子RCP'], color: 'var(--s1)', vals: ratios.map(r => shadowRcpFactor(r) * SEED.brcp2829), dash: true }],
    ann: [{ si: 0, i: ratios.findIndex(r => r >= 1.05), text: L(['June forecast ≈105.5%', '6月预测约105.5%']) }],
  });
  c3.append(h('div', { class: 'warnbox' }, L(['This curve is a stylised illustration only. Spec §6.4: use the exact formula in the current ESM Rules and validate against published RCPs — never infer coefficients from a chart.',
    '该曲线仅为简化示意。规范§6.4：须使用现行ESM规则的精确公式并对照已公布RCP验证 — 不得从图表反推系数。'])));
  c3.append(why(['The shape is the point, not the coefficients: price is flat inside the deadband and falls steeply outside it, which is the 2016 reform working as designed. Two underwriting consequences. First, RCM revenue is non-linear in market-wide build volume, so a scenario that adds 300 MW of competitor capacity is not 5% worse than base — it can be a step down. Second, this is why the Lab runs discrete HIGH/BASE/LOW RCM scenarios rather than a single point estimate, and why the base case caps RCP at 90–100% of BRCP.',
    '此处关键是曲线形状而非系数：价格在区间内平坦、区间外陡降，正是2016年改革的设计意图。承销上有两点结论。其一，RCM收入相对全市场建设量呈非线性，因此新增300MW竞争容量的情景并非仅比基准差5%，而可能是阶跃式下降。其二，这正是投资测算采用离散的高/基准/低RCM情景而非单点估计、且基准情景将RCP限于BRCP的90–100%的原因。'],
    ['Non-linear in competitor volume', '对竞争容量呈非线性']));
  g.append(c3);

  const c4 = card(['Demand decomposition — RCR growth drivers', '需求分解 — RCR增长驱动'], [badge('illus'), statusBadge(true)]);
  waterfall(c4, { dataset: SEED, steps: SEED.demandWaterfall.map(s => ({ l: s.l, v: s.v, t: s.t === 'd' ? 'd' : s.t })), yfmt: fmtN, floor: 5900, zeroBase: false, h: 280 });
  c4.append(h('div', { class: 'cap' }, L(['Bottom-up decomposition is calculated / indicative and is shown beside — never blended into — the official AEMO series (spec §6.5.1).',
    '自下而上分解为计算/示意口径，与官方AEMO序列并列展示、绝不混合（规范§6.5.1）。'])));
  c4.append(why(['Demand growth, not storage scarcity, is what eventually reopens the capacity market — so the composition of that growth is the forward signal to track. Committed industrial load and confirmed data centres are the only bars a lender will accept; the probability-weighted speculative bars are the reason the near-term case cannot be built on RCR growth. Watch this decomposition each ESOO: a large load converting from speculative to committed moves the whole capacity balance and is the single cheapest early indicator of a tightening cycle.',
    '最终重新打开容量市场的是需求增长而非储能稀缺，因此该增长的构成才是需跟踪的前瞻信号。已承诺工业负荷与已确认数据中心是贷款人唯一会接受的部分；概率加权的投机性部分正是近期方案不能建立在RCR增长之上的原因。应在每期ESOO跟踪该分解：一个大负荷由投机转为已承诺即可改变整体容量平衡，是判断周期趋紧最廉价的早期指标。'],
    ['Watch speculative → committed', '关注投机转为已承诺']));
  g.append(c4);

  main.append(g);


  renderBrcp(main);
  renderOptimizer(main);
}

export { renderRcm };
