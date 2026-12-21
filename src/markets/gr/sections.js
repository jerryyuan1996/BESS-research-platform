import CURRENT_MARKET_OUTLOOK from '../../marketOutlook/data/gr.js';
import {
  evidenceSections, card, table, paragraph, implication, kpi, bars,
} from '../_shared/evidenceSections.js';
import { researchHistory } from './history.js';
import { TABS } from './tabs.js';
import { manifest } from './manifest.js';

export function buildSections(api) {
  const { M, SRC } = api;
  const { rounds, rankedMW, offerCeilingMW } = M.official;
  const ranked = rankedMW.transmission + rankedMW.distribution;
  const excess = (ranked - offerCeilingMW).toFixed(2);
  return evidenceSections(api, TABS, CURRENT_MARKET_OUTLOOK, researchHistory(api), {
    kpis: [
      kpi(['Three tender rounds', '三轮招标'], '≈900 MW', ['2023–25, supported route', '2023至2025年，有支持路径']),
      kpi(['Support period', '运营支持期'], '10 yr', ['from the operating licence', '从取得运营许可起算']),
      kpi(['Ranked applications', '入围申请'], '7,770.76 MW', ['13 Nov 2026, both networks', '2026年11月13日，两级电网']),
      kpi(['Final connection offers', '最终接网报价'], '≤4,700 MW', ['volume ceiling', '容量上限']),
    ],
    refs: [SRC.rounds, SRC.regulator, SRC.queue],
    capacity: [
      card(['What does the operating contract pay?', '运营支持合同支付什么？'], [
        paragraph('For an eligible award, check the ten-year agreement with DAPEEP from the operating licence date. The settlement compares the award reference with benchmark group net revenue. A high benchmark can create a payment back.',
          '对符合条件的中标项目，核对与DAPEEP签订的十年协议，期限从取得运营许可起算。结算用中标参考值与组别净收入基准比较，基准较高时可能需要返还。'),
        table([['Example, € per MW-year', '演示，欧元/兆瓦年'], ['Group net revenue', '组别净收入'], ['Simple difference', '简化差额']], [
          ['50,000', '40,000', '+10,000'], ['50,000', '80,000', '−30,000'],
        ], [0, 1, 2]),
        implication('The illustration isolates the direction of settlement. Reconcile actual market income, group benchmark, adjustments and penalties against a signed statement. A weak plant can earn less than its benchmark.',
          '算例只展示资金方向。实际收入、组别基准、调整和罚款需与签署的结算单核销。若本站表现落后，实收可能低于组别基准。'),
      ], [SRC.scheme, SRC.regulator, SRC.reference]),
      card(['Three different procurement rounds', '三轮招标条件有何不同？'], [
        table([['Round', '轮次'], 'MW', ['Minimum', '最低时长'], ['Grant €/kW', '补助 欧元/千瓦'], ['Average €/kW-year', '均价 欧元/千瓦年']],
          rounds.map(r => [r.round, r.mw, r.minimumHours + ' h', r.aidPerKW, r.targetPerKWYear]), [1, 2, 3, 4]),
        paragraph('Round II’s €47,680/MW-year converts to €47.68/kW-year, rounded to one decimal here. The round volumes are approximate. Check the actual awarded size and its obligations.',
          '第二轮每兆瓦年47,680欧元折为每千瓦年47.68欧元，表中保留一位小数。各轮规模取约数，需另核项目实际中标容量和义务。'),
      ], [SRC.rounds, SRC.regulator], ['official']),
    ],
    energy: [card(['Value a new merchant application independently', '单独评估新增市场化项目'], [
      paragraph('Replay purchases before deliveries on the same day-ahead and intraday clock. Deduct losses, trading fees, imbalance and the energy needed to restore charge after a reserve activation.',
        '对齐日前与日内交割时钟，按先买电后送电的顺序回放。扣除损耗、交易费、不平衡费用和备用调用后的补电成本。'),
      implication('Compare realised net income per available MW with the supported fleet, stripping out grants and settlements. A connection ranking gives no claim on an earlier auction’s terms.',
        '按每可用兆瓦比较净收入，先从获支持电站中剔除补助和差额结算。接网排序不赋予前几轮中标待遇。'),
    ], [SRC.queue, SRC.activation, SRC.reference])],
    services: [card(['Reserve awards and activated energy', '备用中标与实际调用'], [
      paragraph('Pair each accepted MW of reserve with its duration, available charge and product price. Reconcile activation separately against the revised ADMIE energy file. Retain the publication version used.',
        '把每笔备用中标功率与持续时长、可用电量和对应产品价格配对。调用电量另与ADMIE修订文件核销，记录所用版本。'),
      implication('A supported project needs a second reconciliation to its group revenue statement. The same service can increase trading income and reduce the operating support it receives.',
        '获支持项目还需核对组别收入结算单。同一项服务可能增加交易收入，同时减少运营支持。'),
    ], [SRC.reserve, SRC.activation, SRC.reference])],
    duration: [
      bars(SRC.rounds, ['Capital aid per minimum kWh', '按最低时长折算的单位电量建设补助'],
        rounds.map(r => r.round), rounds.map(r => r.aidPerKW / r.minimumHours), ' €/kWh', manifest.color),
      paragraph('Divide aid per kW by minimum hours. The second and third rounds each provide €50/kWh at minimum size. Annual reference prices rise about 10.3% from II to III while required hours double.',
        '每千瓦建设补助除以最低时长。第二、三轮按最低配置折算均为每千瓦时50欧元。第二至第三轮的年参考价升约10.3%，最低时长翻倍。'),
      implication('The rounds also differ in location and eligibility. At 50 MW, test whether the additional 100 MWh earns enough after degradation under the same site and market conditions.',
        '两轮在区域和资格上也有差别。按50兆瓦，在相同节点和交易条件下检验新增100兆瓦时扣除衰减后能否覆盖成本。'),
    ],
    durationRefs: [SRC.rounds, SRC.regulator],
    pipeline: [card(['A queue with more projects than available offers', '申请规模与可发报价之间的缺口'], [
      table([['Process as of 13 Nov 2026', '截至2026年11月13日的程序'], 'MW'], [
        [['Transmission ranked', '输电网入围'], rankedMW.transmission],
        [['Distribution ranked', '配电网入围'], rankedMW.distribution],
        [['Combined ceiling', '总报价上限'], offerCeilingMW],
        [['Volume above ceiling', '超出上限部分'], excess],
      ], [1]),
      paragraph('ADMIE’s October 2026 storage fleet had 839 MW of injection and 850 MW of absorption power. It delivered 59.6 GWh and absorbed 68.3 GWh. Keep these operational totals separate from new applications and individual technologies.',
        'ADMIE的2026年10月储能统计显示，送电功率839兆瓦、取电功率850兆瓦，当月送电59.6吉瓦时、取电68.3吉瓦时。该在运组合口径应与新申请和纯电池口径分开。'),
      implication('At most ' + (100 * offerCeilingMW / ranked).toFixed(1) + '% of ranked MW fit under the ceiling. Project odds depend on category, network constraints and prior applicants.',
        '按容量计算，上限最多覆盖入围量的' + (100 * offerCeilingMW / ranked).toFixed(1) + '%。单站能否获配还取决于类别、电网约束和前序申请。'),
    ], [SRC.queue, SRC.stock])],
    grid: [card(['Competing flexibility in the same region', '同一区域还有哪些灵活性供给？'], [
      paragraph('The owner reports 50 MW / 200 MWh operating at Amyntaio and a 50 MW / 100 MWh project at Ptolemaida. The JRC also lists pumped storage under construction with 680 MW generation and 730 MW pumping.',
        '业主披露阿明泰奥50兆瓦、200兆瓦时项目和托勒密达50兆瓦、100兆瓦时项目已运行。欧委会联合研究中心另列出在建抽蓄项目，发电680兆瓦、抽水730兆瓦。'),
      implication('Map the relevant electrical boundary before deducting competing MW. Stress the entry year of pumped storage and compare the evening discharge window.',
        '先核清电气边界再扣除竞争容量。测试抽蓄不同投产年份对晚间放电窗口的影响。'),
    ], [SRC.commissioned, SRC.rounds])],
    portfolio: [card(['Buy operating rights or fund a new application?', '收购已投运权益，还是出资新申请？'], [
      table([['Route', '路线'], ['Value to verify', '需核实的价值'], ['Stop condition', '暂停条件']], [
        [['Supported asset', '获支持资产'], ['Remaining contract years, net settlements and grant retention', '剩余合同年限、净结算和补助留存'], ['Unresolved clawback or transfer consent', '追回责任或转让同意未解决']],
        [['New merchant project', '新增市场化项目'], ['Binding grid offer and interval net margin', '有效接网报价及逐时段净毛利'], ['Price requires historic aid or an unconfirmed offer', '报价依赖旧补助或未确认的接网权']],
      ]),
      implication('Separate construction funding from recurring cash. At exit, transfer only the remaining support term and stress an entirely merchant tail.',
        '建设资金和经常性收入分列。退出时只计支持期剩余年限，并压力测试期满后完全依靠市场交易的情景。'),
    ], [SRC.scheme, SRC.regulator, SRC.queue])],
    checks: [
      [['Award, licence and signed agreement', '中标、许可与签署协议'], ['Actual support eligibility, end date and transfer conditions', '实际资格、结束日与转让条件']],
      [['Group and site accounts', '组别与项目结算单'], ['Net cash after two-way settlement and penalties', '双向结算及罚款后的净现金']],
      [['Accepted connection offer', '已接受的接网报价'], ['Deposit, capacity, works and energisation date', '保证金、容量、工程与送电日']],
    ],
  });
}
