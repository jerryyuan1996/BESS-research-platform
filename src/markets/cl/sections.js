import CURRENT_MARKET_OUTLOOK from '../../marketOutlook/data/cl.js';
import {
  evidenceSections, card, table, paragraph, implication, kpi, bars,
} from '../_shared/evidenceSections.js';
import { researchHistory } from './history.js';
import { TABS } from './tabs.js';
import { manifest } from './manifest.js';

export function buildSections(api) {
  const { M, SRC } = api;
  const { initialPowerPct, curtailmentJanNov2026GWh, batteryOutputNovGWh, marginalCostOct2026USDPerMWh } = M.official;
  const curtailed = curtailmentJanNov2026GWh.wind + curtailmentJanNov2026GWh.solar;
  const busGap = marginalCostOct2026USDPerMWh.Crucero - marginalCostOct2026USDPerMWh.Quillota;
  const credited = initialPowerPct.map(pct => 50 * pct / 100);
  const durations = ['1 h', '2 h', '3 h', '4 h', '≥5 h'];
  return evidenceSections(api, TABS, CURRENT_MARKET_OUTLOOK, researchHistory(api), {
    kpis: [
      kpi(['Installed batteries', '电池装机'], '5.1 GW', ['SEN, Sep 2026', '全国系统，2026年9月']),
      kpi(['Curtailed wind and solar', '弃风弃光'], curtailed.toFixed(2) + ' GWh', ['SEN, Jan–Nov 2026', '全国系统，2026年1至11月'], 'calc'),
      kpi(['Battery output', '电池发电量'], batteryOutputNovGWh[2026] + ' GWh', ['Nov 2026, provisional', '2026年11月，初版']),
      kpi(['Initial power at four hours', '四小时初始功率'], initialPowerPct[3] + '%', ['of maximum power during transition', '过渡期内占最大功率比例']),
    ],
    refs: [SRC.stock, SRC.operation, SRC.rule],
    capacity: [card(['From maximum power to cash', '从最大功率到实收现金'], [
      paragraph('The first transitional article of DS 70 applies for ten years from 1 July 2024 to 30 June 2034. It covers standalone storage and the storage component of eligible renewable plants. A later start shortens the remaining window.',
        '第70号法令第一过渡条款自2024年7月1日起统一计算十年，至2034年6月30日。适用于独立储能及符合条件的可再生能源项目中的储能部分。晚投产会缩短剩余适用期。'),
      table([['Step', '步骤'], ['Required document', '所需材料'], ['Check', '核实内容']], [
        [['Initial power', '初始功率'], ['Maximum power and recognised duration', '最大功率和认可时长'], ['Apply the transitional percentage.', '乘以过渡期认可比例。']],
        [['Adequacy capacity', '充裕容量'], ['Preliminary and final operator calculations', '运营方初步及最终核定'], ['Reconcile credited MW and adjustments.', '核销最终认可兆瓦及调整项。']],
        [['Settlement', '结算'], ['Power transfer statements and contract', '容量转移结算单与合同'], ['Match price, payments, obligations and currency.', '核对价格、收付款、义务和币种。']],
      ]),
      implication('Value the remaining transitional years and the period after June 2034 separately. Require the final site calculation before attaching a payment to any MW.',
        '过渡期剩余年限与2034年6月以后的期间分开估值。取得本站最终核定后再赋予每兆瓦收入。'),
    ], [SRC.rule, SRC.accreditation])],
    energy: [card(['Can one battery earn a spread between two buses?', '一座电池能否赚取两条母线间的价差？'], [
      table([['October 2026', '2026年10月'], ['US$/MWh', '美元/兆瓦时'], ['Scope', '口径']], [
        [['Crucero', '克鲁塞罗'], marginalCostOct2026USDPerMWh.Crucero.toFixed(1), ['Monthly marginal cost', '母线月均边际成本']],
        [['Quillota', '基约塔'], marginalCostOct2026USDPerMWh.Quillota.toFixed(1), ['Monthly marginal cost', '母线月均边际成本']],
        [['SEN', '全国系统'], '98.5', ['Average market price', '市场均价']],
      ], [1]),
      paragraph('The US$' + busGap.toFixed(1) + '/MWh difference compares locations. For each candidate bus, sum discharge MWh × the local interval cost and subtract charging MWh × the same bus’s cost when charging. Preserve actual losses in metered volumes.',
        '每兆瓦时' + busGap.toFixed(1) + '美元是两地月均成本之差。对每条候选母线，逐段累加放电量乘当地边际成本，再扣充电量乘同一母线充电时段的成本。计量电量保留实际损耗。'),
      implication('Compare the two independent 15-minute schedules after grid and dispatch restrictions. A remote delivery contract can add basis risk. The SEN average cannot be used as a discharge price.',
        '叠加电网和调度限制，比较两地独立的十五分钟调度结果。异地交割合同可能引入基差风险。全国均价不能充当放电价格。'),
    ], [SRC.monthly, SRC.interval])],
    services: [card(['Which service changes the energy account?', '哪项服务会改变电量结算？'], [
      paragraph('Verify qualification for each ancillary service, then pair the award or instruction with the reserve held, measured response and recharge. The online marginal cost series has applied to valuation of energy and ancillary services since 15 July 2024.',
        '逐项核实辅助服务资格，将授予记录或指令与预留功率、实测响应及补电配对。自2024年7月15日起，电量及辅助服务估值采用在线边际成本序列。'),
      implication('Separate availability compensation, activation energy and any make-whole amounts. Remove energy already included in spot settlement and deduct the margin lost while holding reserve.',
        '可用性付款、调用电量与补偿款分列。剔除已在现货结算的电量，扣除预留备用期间损失的交易毛利。'),
    ], [SRC.service, SRC.interval])],
    duration: [
      bars(SRC.rule, ['Initial power as a share of maximum power', '初始功率占最大功率比例'],
        durations, initialPowerPct, '%', manifest.color),
      table([['Duration', '时长'], ['Initial fraction', '初始认可比例'], ['At 50 MW', '按50兆瓦'], ['Extra MW', '增量兆瓦']],
        durations.map((h, i) => [h, initialPowerPct[i] + '%', credited[i] + ' MW', i ? '+' + (credited[i] - credited[i - 1]) : '—']), [1, 2, 3]),
      implication('A fifth hour adds 50 MWh and only one initial MW. Compare incremental energy margin plus final capacity receipts with the cost of the added cells and their replacement.',
        '第五小时增加50兆瓦时，初始功率只增加1兆瓦。将新增电量毛利与最终容量实收之和，对比增配和更换电芯的成本。'),
    ],
    durationRefs: [SRC.rule, SRC.accreditation],
    pipeline: [card(['Is competition already dispatching?', '竞争电池是否已经参与调度？'], [
      bars(SRC.operation, ['November battery generation', '11月电池发电量'],
        Object.keys(batteryOutputNovGWh), Object.values(batteryOutputNovGWh), ' GWh', manifest.color, 1),
      paragraph('November output rose from 215.91 GWh in 2025 to 616.26 GWh in 2026, about ' + (batteryOutputNovGWh[2026] / batteryOutputNovGWh[2025]).toFixed(2) + ' times as much. The September 2026 figure of 5.1 GW measures installed power.',
        '11月发电量从2025年的215.91吉瓦时升至2026年的616.26吉瓦时，约为原来的' + (batteryOutputNovGWh[2026] / batteryOutputNovGWh[2025]).toFixed(2) + '倍。2026年9月的5.1吉瓦为装机功率。'),
      implication('Identify new batteries using the same cheap charging intervals and evening discharge window. Test fewer profitable cycles even if national curtailment remains high.',
        '找出与本站争用低价充电时段和晚峰放电窗口的投运项目。即使全国弃电仍高，也要测试盈利循环减少的情景。'),
    ], [SRC.operation, SRC.stock])],
    grid: [card(['How much curtailment could this battery reach?', '这座电池能利用多少弃电？'], [
      paragraph('The system operator reports 1,652.53 GWh of wind and 3,630.23 GWh of solar reductions through November 2026. Filter by location, time, charging permission, available headroom and a later discharge opportunity.',
        '截至2026年11月底，系统运营方报告弃风1,652.53吉瓦时、弃光3,630.23吉瓦时。按地点、时段、充电许可、剩余可充电量和后续放电机会逐层筛选。'),
      table([['Transmission case', '输电情景'], ['Stress test', '敏感性检验']], [
        [['3,000 MW line on the 2029 schedule', '3,000兆瓦线路按2029年计划送电'], ['Reprice northern charging and central peak supply together.', '同时重估北部充电成本及中部高峰供给。']],
        [['Delayed or constrained transfer', '延期或输送受限'], ['Test persistent northern curtailment and limited evening exports.', '测试北部弃电持续且晚间送出受限。']],
      ]),
      implication('Equipment progress supports a scenario date. Replace the schedule with actual energisation and transfer capability when available.',
        '设备进展可用于设定情景日期。实际送电及可用输送能力公布后，按实际情况更新。'),
    ], [SRC.operation, SRC.curtailment, SRC.corridor, SRC.schedule])],
    portfolio: [card(['Delivery bus and contract currency', '核对结算母线与合同币种'], [
      paragraph('For a contract delivered away from the battery, pair each delivery obligation with the source and sink prices. Confirm who bears the difference, curtailment, energy replacement and exchange-rate exposure.',
        '若合同在异地交割，将交付义务与电站及交付点的同期价格配对。核实价差、限发、补购电量和汇率敞口分别由谁承担。'),
      implication('Keep published US dollar observations separate from peso cash records. For a sale, test transfer consent, the remaining contract term and post-transition capacity payments without assuming renewal.',
        '公开美元观测值与智利比索现金记录分列。出售时核对转让同意、合同剩余期限和过渡期后的容量付款，不预设续约。'),
    ], [SRC.monthly, SRC.interval, SRC.rule])],
    checks: [
      [['Site dispatch and meter files', '本站调度及计量文件'], ['Actual bus capture after losses and grid limits', '扣除损耗与电网限制后的母线实收']],
      [['Final capacity decision and statement', '最终容量核定及结算单'], ['Eligible MW and payment after adjustments', '调整后的认可功率及付款']],
      [['PPA, financing and exchange convention', '购电协议、融资及汇率约定'], ['Delivery basis, cash currency and debt coverage', '交付基差、现金币种与债务覆盖']],
    ],
  });
}
