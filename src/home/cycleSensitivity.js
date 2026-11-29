import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { BASE_CYCLES_PER_DAY, cycleSensitivity } from '../economics/cycleSensitivity.js';
import { ROUND_TRIP_EFFICIENCY, AVAILABILITY } from '../governance/derivation.js';
import { homeState } from './state.js';

export function renderCycleSensitivity(markets) {
  const section = h('details', { class: 'lab-legacy', id: 'cycle-sensitivity' },
    h('summary', {}, L(['Cycling and operating limits', '循环与运行限制'])));
  section.open = homeState.cycleSensitivityOpen || window.location.hash === '#cycle-sensitivity';
  section.addEventListener('toggle', () => { homeState.cycleSensitivityOpen = section.open; });
  const market = h('select', { 'aria-label': L(['Market for cycling sensitivity', '循环敏感性测算市场']) },
    markets.map(({ manifest }) => h('option', { value: manifest.id }, L(manifest.name))));
  const selected = markets.find(({ manifest }) => manifest.id === (homeState.cycleMarket || homeState.labMarket));
  if (selected) market.value = selected.manifest.id;

  const target = h('input', {
    class: 'inp', type: 'number', min: 0, step: 'any',
    value: homeState.targetCycles ?? BASE_CYCLES_PER_DAY,
  });
  const fields = h('div', { class: 'frm' });
  const output = h('div', { 'aria-live': 'polite' });
  const label = (title, control) => h('label', {}, h('span', {}, L(title)), ' ', control);
  section.append(
    h('p', { class: 'cap' }, L([
      `Start at ${BASE_CYCLES_PER_DAY} equivalent full cycles (EFC) per available day. One cycle exports the usable energy capacity once. Apply site limits and an achievable spread to test annual throughput and the energy margin.`,
      `以每个可用日 ${BASE_CYCLES_PER_DAY} 个等效满循环（EFC）为基准。每个循环放出一次可用储能容量。按场址限制和可执行价差测算年吞吐量与电能交易毛利。`,
    ])),
    h('div', { class: 'frm' },
      label(['Market', '市场'], market),
      label(['Target EFC/day', '目标等效满循环／日'], target)),
    fields, output,
    h('p', { class: 'cap' }, L([
      'Use the actual import and export limits, local dispatch windows, and any tighter toll, availability or warranty limits. A fully tolled asset may retain no energy margin. Express warranty limits per available day. More permitted throughput can shift trading into lower-margin intervals.',
      '按实际限充限放功率、当地调度时段以及更严格的租赁、可用性或质保要求测算。全量租赁资产的业主可能不保留电能交易毛利。请将质保限制换算到每个可用日。放宽吞吐量可能使部分交易进入较低毛利时段。',
    ])),
    h('p', { class: 'cap' }, L([
      'Fixed connection, availability and operating payments have no cycle multiplier. Apply any performance deductions under the contract. Model metered energy charges and throughput-based wear with scheduled MWh. Peak-demand charges follow the metered peak and tariff. Use a site replay for state of charge, overlapping windows, reserve commitments and curtailment.',
      '固定接入、可用性与运营收支不乘循环次数。履约扣款按合同计算。按调度电量计算分时电费与吞吐量损耗。需量费取决于计量峰值及适用费率。荷电状态、时段重叠、备用义务与限发应通过场址回放核验。',
    ])),
    h('p', { class: 'cap' }, L([
      'This sensitivity uses reference equipment and explicit scenario inputs. A project return requires its own dispatch evidence, contract terms and costs.',
      '此处使用参考设备和情景输入做敏感性测算。项目回报须以该项目的调度证据、合同及成本为依据。',
    ])),
  );

  function renderMarket() {
    const entry = markets.find(({ manifest }) => manifest.id === market.value);
    const { powerMW, durationHours } = entry.comparison.archetype;
    const referenceMWh = powerMW * durationHours;
    const stored = homeState.cycleInputs[market.value] ??= {};
    const input = (key, title, value, attrs = {}) => {
      const control = h('input', { class: 'inp', type: 'number', min: 0, step: 'any', value: stored[key] ?? value, ...attrs });
      control.addEventListener('input', () => {
        stored[key] = control.value;
        display();
      });
      fields.append(label(title, control));
      return control;
    };
    fields.replaceChildren();
    const capacity = input('usableMWh', ['Usable energy (MWh)', '可用电量（MWh）'], referenceMWh, { min: 0.001 });
    const importMW = input('importMW', ['Import limit (MW)', '充电功率上限（MW）'], powerMW);
    const exportMW = input('exportMW', ['Export limit (MW)', '放电功率上限（MW）'], powerMW);
    const chargeHours = input('chargeHours', ['Charge window (hours/day)', '充电时段（小时／日）'], 12, { max: 24 });
    const dischargeHours = input('dischargeHours', ['Discharge window (hours/day)', '放电时段（小时／日）'], 12, { max: 24 });
    const contract = input('contract', ['Contract limit (EFC/day)', '合同上限（等效满循环／日）'], '');
    const warranty = input('warranty', ['Warranty limit (EFC/day)', '质保上限（等效满循环／日）'], '');
    const currency = entry.manifest.currency;
    const margin = input('margin', [`Executable energy margin (${currency}/MWh)`, `可执行电能交易毛利（${currency}/MWh）`], '', { min: '' });
    const number = value => new Intl.NumberFormat(L(['en', 'zh-CN']), { maximumFractionDigits: 2 }).format(value);

    function display() {
      const required = [target, capacity, importMW, exportMW, chargeHours, dischargeHours];
      if (required.some(control => !control.validity.valid || !Number.isFinite(control.valueAsNumber)) ||
          [contract, warranty, margin].some(control => !control.validity.valid)) {
        output.textContent = L(['Enter valid scenario inputs.', '请输入有效的情景参数。']);
        return;
      }
      const result = cycleSensitivity({
        targetCycles: target.valueAsNumber, usableMWh: capacity.valueAsNumber,
        importMW: importMW.valueAsNumber, exportMW: exportMW.valueAsNumber,
        chargeHours: chargeHours.valueAsNumber, dischargeHours: dischargeHours.valueAsNumber,
        roundTripEfficiency: ROUND_TRIP_EFFICIENCY, availability: AVAILABILITY,
        contractLimit: contract.value === '' ? null : contract.valueAsNumber,
        warrantyLimit: warranty.value === '' ? null : warranty.valueAsNumber,
        marginPerMWh: margin.valueAsNumber,
      });
      const lines = [
        [['Daily throughput limit', '每日吞吐量上限'], number(result.cyclesPerDay) + L([' EFC', ' 个等效满循环'])],
        [['Annual discharge at this limit', '按该上限计算的年放电量'], number(result.annualDischargeMWh) + ' MWh'],
        [['Annual variable energy margin', '年变动电能交易毛利'], result.annualVariableMargin === null
          ? L(['Enter an executable margin per MWh', '请输入每 MWh 可执行毛利'])
          : currency + ' ' + number(result.annualVariableMargin)],
      ];
      output.replaceChildren(h('dl', {}, lines.map(([title, value]) =>
        h('div', {}, h('dt', {}, L(title)), h('dd', {}, h('strong', {}, value))))));
    }
    target.oninput = () => {
      homeState.targetCycles = target.value;
      display();
    };
    display();
  }
  market.addEventListener('change', () => {
    homeState.cycleMarket = market.value;
    renderMarket();
  });
  renderMarket();
  section.append(h('p', { class: 'cap' }, L([
    `Illustrative inputs use rated MW × hours until usable MWh is entered, with ${AVAILABILITY * 100}% availability and ${ROUND_TRIP_EFFICIENCY * 100}% round-trip efficiency. Leave contract or warranty blank until verified. Enter the per-MWh margin after energy purchases, settlement losses and variable fees.`,
    `示例在输入可用电量前暂用额定功率乘时长，按 ${AVAILABILITY * 100}% 可用率及 ${ROUND_TRIP_EFFICIENCY * 100}% 往返效率计算。合同或质保上限可暂留空，待核实后填入。每 MWh 毛利应扣除购电、结算线损及变动费用。`,
  ])));
  return section;
}
