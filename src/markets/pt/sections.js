import CURRENT_MARKET_OUTLOOK from '../../marketOutlook/data/pt.js';
import {
  evidenceSections, card, table, paragraph, implication, kpi, bars,
} from '../_shared/evidenceSections.js';
import { researchHistory } from './history.js';
import { TABS } from './tabs.js';
import { manifest } from './manifest.js';

export function buildSections(api) {
  const { M, SRC } = api;
  const { lotCapsMVA, nationalCapMVA, convergencePct, equivalentHours } = M.official;
  const lotSum = lotCapsMVA.reduce((sum, cap) => sum + cap, 0);
  return evidenceSections(api, TABS, CURRENT_MARKET_OUTLOOK, researchHistory(api), {
    kpis: [
      kpi(['National limit', '全国上限'], nationalCapMVA + ' MVA', ['mainland standalone procedure', '大陆独立储能程序']),
      kpi(['Nine lot limits', '九标段上限之和'], lotSum + ' MVA', ['before the national limit', '未考虑全国上限'], 'calc'),
      kpi(['Restricted access', '接网限制'], equivalentHours + ' h', ['equivalent hours in both directions per full year', '完整年度双向合计等效时数']),
      kpi(['Minimum discharge', '最低放电时长'], '4 h', ['at maximum active injection', '按最大有功注入功率']),
    ],
    refs: [SRC.auction, SRC.procedure, SRC.correction],
    capacity: [card(['Who pays for an award?', '中标后谁向谁付钱？'], [
      table([['Event', '事件'], ['Cash direction', '资金方向'], ['How to treat it', '如何处理']], [
        [['Application', '申请'], ['Applicant posts €500,000 of security.', '申请人提供50万欧元担保。'], ['Record the credit line, cost and release date.', '核对应占授信、担保成本和释放日。']],
        [['Winning access', '接网中标'], ['Winner pays its €/MVA bid × awarded MVA.', '中标者支付每兆伏安报价乘获配兆伏安。'], ['Include the payment in project cost.', '计入项目成本。']],
        [['Future capacity mechanism', '未来容量机制'], ['No project payment secured by this procedure.', '本次程序未锁定容量付款。'], ['Require final rules, eligibility and a separate award.', '等待最终规则、资格和单独中标。']],
      ]),
      paragraph('The 2 December 2026 pre-notification targets a first capacity auction by end-2027. Use a case with no such cash flow to set today’s maximum access bid.',
        '2026年12月2日预通知提出争取在2027年底前首次容量招标。当前接网报价上限应按没有该项现金流测算。'),
      implication('Divide remaining project value after construction, delay and contingency costs by awarded MVA. If the result is negative, adding a paid access right makes the project worse.',
        '将扣除建设、延期和预备费后的剩余项目价值除以获配兆伏安。若结果为负，再付费购买接入权将进一步降低价值。'),
    ], [SRC.procedure, SRC.capacity, SRC.auction])],
    energy: [card(['When does the Spanish proxy fail?', '西班牙价格何时会误导？'], [
      paragraph('OMIE’s day-ahead file lists Portugal in field 5 and Spain in field 6. The annual share with a difference below €1/MWh fell from ' + convergencePct[2024] + '% to ' + convergencePct[2025] + '% in 2025.',
        'OMIE日前文件第5列为葡萄牙、第6列为西班牙。2025年价差小于每兆瓦时1欧元的时间占比由' + convergencePct[2024] + '%降至' + convergencePct[2025] + '%。'),
      table([['Replay', '回放'], ['Keep fixed', '保持不变'], ['What changes?', '识别什么？']], [
        [['Portuguese dispatch', '葡萄牙最优调度'], ['State of charge, losses and cycle limits', '初始电量、损耗与循环约束'], ['Local gross spread', '当地可得毛价差']],
        [['Spanish schedule at Portuguese prices', '西班牙调度按葡萄牙价格结算'], ['Same physical limits', '同样物理约束'], ['Cost of selecting the wrong intervals', '选错交易时段的损失']],
        [['Actual connection at Portuguese prices', '葡萄牙价格叠加真实接网约束'], ['Same battery', '同一电站'], ['Margin lost to restricted access', '接入限制损失的毛利']],
      ]),
      implication('Isolate the remaining 6.7% of intervals. A handful of dislocated evening prices can account for much more than 6.7% of the margin.',
        '单列其余6.7%的时段。少数晚高峰分价时段对毛利的贡献可能远高于其时间占比。'),
    ], [SRC.market, SRC.schema, SRC.procedure])],
    services: [card(['How much reserve survives a grid limit?', '电网受限后还有多少备用容量？'], [
      paragraph('At each dispatch interval, calculate spare injection and charging power after the accepted energy schedule and network instructions. Test the required response duration against stored energy and the time needed to recharge.',
        '每个调度时段按已成交电量和电网指令核算剩余送电、取电功率。按库存电量和补电时间检验响应持续能力。'),
      implication('Request REN qualification, accepted reserve bids and activation statements. Separate availability payments from activated energy and any settlement for congestion restrictions.',
        '索取REN准入文件、备用成交记录及调用结算单。可用性付款、调用电量和拥堵限制结算分别核对。'),
    ], [SRC.procedure, SRC.hydro])],
    duration: [
      paragraph('The November correction ties four hours to the maximum active injection power. Require a connection study converting the allocated MVA into deliverable MW, including reactive obligations.',
        '11月更正将四小时要求与最大有功注入功率挂钩。需由接入研究结合无功义务，将获配兆伏安换算为可送出的兆瓦。'),
      table([['Example at 50 MW', '按50兆瓦演示'], ['Energy', '电量'], ['Eligibility', '资格']], [
        ['2 h', '100 MWh', ['Below the minimum', '低于最低要求']],
        ['4 h', '200 MWh', ['Meets the energy minimum if deliverable', '若可实际送出，则达到最低电量要求']],
        ['5 h', '250 MWh', ['Check added value and end-of-life compliance', '检验增量收益及寿命末期合规性']],
      ]),
      implication('Compare usable discharge at the metering point. A 50 MVA allocation alone does not establish a 200 MWh obligation.',
        '按计量点的可用放电量比较。仅凭获配50兆伏安无法认定必须配置200兆瓦时。'),
    ],
    durationRefs: [SRC.correction, SRC.procedure],
    pipeline: [card(['How much can actually be awarded?', '实际最多可分配多少容量？'], [
      bars(SRC.procedure, ['Individual lot ceilings in MVA', '各标段上限，兆伏安'],
        lotCapsMVA.map((_, i) => String(i + 1)), lotCapsMVA, ' MVA', manifest.color),
      paragraph('The national limit covers ' + (100 * nationalCapMVA / lotSum).toFixed(1) + '% of the sum of lot limits. Track applications, allocation, signed connection agreements and operating MW separately.',
        '全国上限只相当于各标段之和的' + (100 * nationalCapMVA / lotSum).toFixed(1) + '%。申请量、获配量、已签接网合同和在运功率分别跟踪。'),
      paragraph('REN reports 109 MW of batteries and 3,585 MW of pumping capacity in November 2026. Compare installed MW and auction MVA only after checking each project’s permitted active power.',
        'REN报告2026年11月电池装机109兆瓦，抽水功率3,585兆瓦。竞标兆伏安需按各项目获准有功功率换算，才能与装机兆瓦比较。'),
      implication('In 2025, pumped storage consumed 5,117 GWh for pumping and generated 4,081 GWh. Compare competing dispatch by hour and reservoir conditions before assuming a battery captures the evening spread.',
        '2025年抽蓄用电5,117吉瓦时、发电4,081吉瓦时。需按时段及水库条件评估竞争调度，再判断电池能拿到多少晚峰价差。'),
    ], [SRC.procedure, SRC.stock, SRC.hydro])],
    grid: [
      card(['Count the restrictions in both directions', '双向限制怎样合并计算？'], [
        paragraph('Count eligible congestion orders issued the previous day after day-ahead closure. Add curtailed charging and injection energy, then divide by maximum assigned power. Prorate the allowance in the connection year.',
          '只计前一日市场关门后下达且符合条件的拥堵限制指令。将受限充电量和送电量相加，再除以最大获配功率。接网首年按比例折算。'),
        implication('For example, (600 + 400) MWh ÷ 50 MW uses 20 equivalent hours. After the limit, the firm-access regime applies. Check each subsequent instruction and payment separately.',
          '例如（600 + 400）兆瓦时 ÷ 50兆瓦，使用20等效小时。达到上限后按固定接网制度处理，后续指令和补偿仍需逐笔核实。'),
      ], [SRC.procedure]),
      card(['The latest dependency sets the date', '最晚完成的条件决定接网时间'], [
        table([['Site', '场址'], ['What must happen first?', '前置条件']], [
          [['Rio Maior · 1', '里奥马约尔 · 1'], ['Use the indicative 30 months from the grid contract for network readiness.', '从签署接网合同起，按约30个月估计电网就绪时间。']],
          [['Abrantes · 2', '阿布兰特什 · 2'], ['Test the later of the general schedule and the separate 24-month licensing sequence, plus any suspensions.', '比较一般工期与特定许可后24个月的节点，取较晚者并计入暂停影响。']],
          [['Tavira · 9', '塔维拉 · 9'], ['Confirm cost sharing, common works and recourse for late delivery.', '核实共用工程、费用分摊与延期追偿。']],
        ]),
      ], [SRC.procedure], ['official']),
    ],
    portfolio: [card(['Capital committed before the auction', '竞价前已占用多少资金？'], [
      paragraph('Article 14 sets provisional security at €10,000/MVA × the minimum 50 MVA per application. The instrument runs at least 18 months and must be renewed until release. Failure to post replacement security can trigger forfeiture after a hearing.',
        '第14条按每兆伏安1万欧元乘最低50兆伏安确定每份申请的临时担保。有效期至少18个月，须续期至退还。未提交替代担保可经听证后没收。'),
      implication('Check the FAQ timetable before posting. Before selling a project company, test direct and indirect control changes against licence milestones and any increased security requirement.',
        '提交担保前核对答疑时间表。出售项目公司前，按许可节点核验直接或间接控制权变更及可能追加的担保。'),
    ], [SRC.procedure, SRC.faq, SRC.terms])],
    checks: [
      [['Amendments and award notice', '修订及中标通知'], ['Actual payment and security replacement date', '实际付款和担保置换日']],
      [['Site connection agreement', '单站接网协议'], ['Active power, access conditions, shared costs and delay', '有功功率、接入限制、共用成本与延期']],
      [['Portuguese dispatch and REN accounts', '葡萄牙调度与REN结算单'], ['Revenue remaining after losses and conflicts', '扣除损耗及重复承诺后的收入']],
    ],
  });
}
