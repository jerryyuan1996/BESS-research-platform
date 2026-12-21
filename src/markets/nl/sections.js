import CURRENT_MARKET_OUTLOOK from '../../marketOutlook/data/nl.js';
import {
  evidenceSections, card, table, paragraph, implication, kpi, bars,
} from '../_shared/evidenceSections.js';
import { researchHistory } from './history.js';
import { TABS } from './tabs.js';
import { manifest } from './manifest.js';

export function buildSections(api) {
  const { M, SRC } = api;
  const { largeBatteries, tdtrMinimumFraction, ehs2027ChangePct } = M.official;
  const restricted = Math.round(8760 * (1 - tdtrMinimumFraction));
  const threshold = (ehs2027ChangePct.contracted / Math.abs(ehs2027ChangePct.weightedPeak)).toFixed(3);
  return evidenceSections(api, TABS, CURRENT_MARKET_OUTLOOK, researchHistory(api), {
    kpis: [
      kpi(['Full access under TDTR', 'TDTR 全额输电时间'], '≥85%', ['of annual hours', '占全年时数']),
      kpi(['Hours at risk', '可能受限时数'], '≤' + restricted + ' h', ['365 days, partial limits possible', '按365天，可能仅部分受限'], 'calc'),
      kpi(['Leased power and energy', '租赁功率及电量'], '200 MW / 800 MWh', ['Meeden connection, Aug 2026', '梅登接入，2026年8月'], 'public'),
      kpi(['Installed power', '已安装功率'], '753 MW', ['2025 provisional, systems above 1 MWh', '2025年初值，单套超过1兆瓦时']),
    ],
    refs: [SRC.right, SRC.lease, SRC.fleet],
    capacity: [
      card(['Who bears a grid restriction?', '电网限制造成的损失由谁承担？'], [
        paragraph('The Winschoten project reached financial close with a fixed payment for dispatch access. The public announcement gives neither the rent nor its exact term. The lease makes the counterparty’s credit and payment exceptions central to value.',
          '温斯霍滕项目通过固定付费换取调度权的安排完成融资。公告未给出租金和确切期限。承租方信用和免付条件直接影响租赁价值。'),
        table([['Contract event', '合同事件'], ['Owner exposure', '业主风险'], ['Evidence to request', '所需证据']], [
          [['Grid limits dispatch', '电网限制调度'], ['Rent falls if the hour counts as unavailability.', '若按不可用计时，租金会减少。'], ['Excused hours and annual caps', '免责时段与年度上限']],
          [['Battery fails an energy test', '电量测试未通过'], ['Extra cells or deductions can fall to the owner.', '业主可能承担增容或扣款。'], ['Test point, degradation schedule and remedy period', '测试点、衰减曲线及补救期']],
          [['Counterparty defaults', '承租方违约'], ['Replacement trading may earn less.', '替代交易收入可能较低。'], ['Collateral, termination amount and access to dispatch systems', '担保、终止赔偿与调度系统接管权']],
        ]),
        implication('Reconcile net rent after deductions and retained costs with a standalone trader’s net income over the same term. Assign each MW to one party in each interval.',
          '按同一期限，把扣款和业主留存成本后的净租金与自主交易净收入比较。每一时段的每兆瓦只能分给一方。'),
      ], [SRC.lease, SRC.right], ['public']),
      card(['When do the 2027 network charges fall?', '2027年网费何时会下降？'], [
        paragraph('For the 220/380 kV EHS tariff, let C and P be the previous annual bills for contracted kW and weighted peak kW. With the same billing quantities, the change in these two lines is 0.16 × C − 0.28 × P.',
          '对220/380千伏超高压用户，C和P分别代表原合同功率和加权峰值的年账单。在计费数量不变时，两项费用合计变动为0.16 × C − 0.28 × P。'),
        implication('These two charges fall together when P ÷ C exceeds ' + threshold + '. Rebuild the actual bill for the voltage class and access agreement, including other charges.',
          '当P ÷ C大于' + threshold + '时，两项费用合计下降。完整网费需按本站电压等级、接网协议和其他费项重算。'),
      ], [SRC.tariff]),
    ],
    energy: [card(['The value of a restricted hour', '一个受限小时值多少钱？'], [
      paragraph('Build the unconstrained Dutch schedule first. Replay the same prices and state of charge with separate limits for imports and exports. The difference in net trading margin measures what the restricted connection costs.',
        '先计算荷兰市场无约束调度，再按相同价格和初始电量，分别叠加取电、送电限制重算。两次净交易毛利之差就是受限接入的代价。'),
      table([['Illustrative lost discharge', '放电受阻算例'], ['Net margin per MWh', '每兆瓦时净毛利'], ['Loss before rescheduling', '重新调度前损失']], [
        ['50 MW × 1 h', '€10', '€500'], ['50 MW × 1 h', '€100', '€5,000'],
      ], [1, 2]),
      implication('The 15% allowance caps time. Value each affected interval and its replacement dispatch before trading firm access for a lower tariff.',
        '15%约束的是时数。先评估具体受限时段及替代调度价值，再决定是否为省网费放弃固定输电权。'),
    ], [SRC.right, SRC.notice, SRC.reserve])],
    services: [card(['Reserve and redispatch compete for headroom', '备用与再调度争用同一容量'], [
      paragraph('For each accepted reserve award, reserve both power and sufficient stored energy. Reconcile activated energy against metered delivery and the imbalance statement. Match local congestion orders by area, direction and delivery time.',
        '每笔备用中标都要预留功率和所需电量。调用电量与计量、不平衡结算单逐笔核销。地方拥堵指令需匹配区域、方向和交割时间。'),
      implication('Credit only incremental payments retained by the owner. A fixed-fee lease can transfer all trading upside while leaving the owner exposed to equipment wear.',
        '只计业主留存的增量付款。固定租赁可能把全部交易上行交给承租方，同时由业主承担设备磨损。'),
    ], [SRC.reserve, SRC.dispatch, SRC.lease])],
    duration: [
      table([['Design at 50 MW', '50兆瓦设计'], ['Usable energy', '可用电量'], ['What earns the extra hours?', '额外时长靠什么获得回报？']], [
        ['2 h', '100 MWh', ['Repeated short windows with enough charging time', '反复出现短窗口，且能及时补电']],
        ['4 h', '200 MWh', ['A lease premium or longer profitable discharge after restrictions', '增量租金，或受限后仍有更长的盈利放电时段']],
      ]),
      implication('Ask for binding two- and four-hour offers on the same connection. The discounted net premium must cover 100 extra MWh, replacement cells and any higher network costs.',
        '在相同接网条件下索取两小时和四小时约束性报价。净增收折现后须覆盖额外100兆瓦时、电芯更换及新增网费。'),
    ],
    durationRefs: [SRC.lease, SRC.right],
    pipeline: [card(['How fast is installed supply growing?', '已装机供给增长有多快？'], [
      bars(SRC.fleet, ['Installed battery power above 1 MWh', '单套超过1兆瓦时的已装机功率'],
        largeBatteries.map(r => String(r.year)), largeBatteries.map(r => r.mw), ' MW', manifest.color),
      table([['Year', '年份'], ['Units', '套数'], 'MW', 'MWh', ['MWh ÷ MW', '电量 ÷ 功率']],
        largeBatteries.map(r => [String(r.year) + (r.provisional ? '*' : ''), r.units, r.mw, r.mwh, (r.mwh / r.mw).toFixed(2) + ' h']), [1, 2, 3, 4]),
      paragraph('* The 2025 estimate is provisional. The ratio describes the aggregate fleet. Use operating units at the same node to test local competition.',
        '* 2025年为初值。比值反映全样本结构。判断当地竞争还要看同一节点的在运设备。'),
    ], [SRC.fleet], ['official'])],
    grid: [card(['Audit the access agreement', '核对输电协议'], [
      paragraph('The minimum implies 7,446 full-access hours in a 365-day year. A restriction can leave part of the capacity usable. Match the operator’s notice to both directions and to the trader’s bid deadline.',
        '按365天计算，全额输电时数至少7,446小时。即使受限也可能有部分容量可用。将电网通知与充放电两个方向及交易申报截止时间逐一比对。'),
      implication('Check whether the site actually holds TDTR on the transmission grid before applying the national rule to a distribution connection.',
        '先确认项目是否持有输电网TDTR。配电网接入需另核权利。'),
    ], [SRC.right, SRC.notice, SRC.lease])],
    portfolio: [card(['Lease valuation and exit', '租赁估值与退出'], [
      paragraph('The issuer’s approximate €180 million total investment divided by 800 MWh gives about €225/kWh. Obtain the works and contingency split before using it as a cost reference. The portfolio financing commitment covers multiple assets.',
        '业主披露的约1.8亿欧元总投资除以800兆瓦时，约合每千瓦时225欧元。用作造价参照前先拆工程范围和预备费。组合融资承诺涵盖多个资产。'),
      implication('Underwrite assignment of the lease and network rights together. If either requires consent, test a sale after the lease expires with no renewal premium.',
        '核实租约和输电权能否一并转让。若任一项需同意，测试租约到期后出售且不含续租溢价的情景。'),
    ], [SRC.lease])],
    checks: [
      [['Signed lease and credit support', '签署租约及信用支持'], ['Rent, tenor, deductions, termination and recovery', '租金、年限、扣减、解约及追偿']],
      [['Metered peaks and restriction log', '实测峰值与限制记录'], ['Net savings relative to firm access', '相对固定输电权的净节省']],
      [['Warranty and connection quote', '质保与接网报价'], ['Incremental cost of the second two hours', '后两小时的增量成本']],
    ],
  });
}
