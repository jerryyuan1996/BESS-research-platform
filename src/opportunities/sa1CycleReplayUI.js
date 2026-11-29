import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { snapshotPath } from '../governance/datasets.js';
import { BASE_CYCLES_PER_DAY } from '../economics/cycleSensitivity.js';
import { ROUND_TRIP_EFFICIENCY } from '../governance/derivation.js';
import { replaySa1Cycles, sa1ReplayDays, SA1_FORECAST_DAYS, SA1_HIGH_PRICE } from '../derive/nemCycleReplay.js';

const datasetId = 'nem-sa1-prices';
const aemoPrices = 'https://www.nemweb.com.au/Reports/ARCHIVE/DispatchIS_Reports/';
let daysPromise;

function loadDays() {
  daysPromise ??= fetch(snapshotPath(datasetId), { cache: 'no-cache' })
    .then(response => response.ok ? response.json() : null)
    .then(snapshot => snapshot?.schemaVersion === 1 && snapshot.datasetId === datasetId
      ? sa1ReplayDays(snapshot.series) : null)
    .catch(() => null);
  return daysPromise;
}

export function sa1CycleReplay({ energyMWh = 18, importMW = 4.5, exportMW = 4.5 } = {}) {
  const details = h('details', { class: 'ix-details', id: 'sa1-cycle-replay' },
    h('summary', {}, L(['SA1 price replay and cycle sensitivity', '南澳 SA1 电价回放与循环敏感性'])));
  const status = h('p', { class: 'ix-caption', role: 'status' });
  const body = h('div', {});
  const text = pair => h('p', { class: 'ix-caption' }, L(pair));
  const formats = {
    value: new Intl.NumberFormat(L(['en-AU', 'zh-CN']), { maximumFractionDigits: 2 }),
    money: new Intl.NumberFormat(L(['en-AU', 'zh-CN']), { style: 'currency', currency: 'AUD', currencyDisplay: 'code', maximumFractionDigits: 0 }),
    share: new Intl.NumberFormat(L(['en-AU', 'zh-CN']), { style: 'percent', maximumFractionDigits: 2 }),
  };
  details.append(
    text([
      `Illustrative ${energyMWh} MWh usable battery. Replay with these import and export limits. Enter verified limits for a site you are investigating.`,
      `${energyMWh} MWh 可用电量的示例电池。回放使用下方充放电功率上限，可输入待核场址的书面容量。`,
    ]),
    status, body,
    text([
      `The schedule uses the prior ${SA1_FORECAST_DAYS} days’ mean price for each half-hour and scores the chosen dispatch against actual five-minute prices. It opens and closes each AEST day empty, uses ${ROUND_TRIP_EFFICIENCY * 100}% round-trip efficiency and holds power constant within each half-hour block.`,
      `各半小时按此前 ${SA1_FORECAST_DAYS} 日同一时段的平均价排程，再以实测五分钟电价计分。按 AEST 市场时间，每日从空仓开始并回到空仓，往返效率 ${ROUND_TRIP_EFFICIENCY * 100}%，每半小时保持功率不变。`,
    ]),
    text([
      'The replay shows only the reference battery’s wholesale energy margin, before network tariffs, loss factors, upstream constraints, aggregation charges, wear and capital costs. Site dispatch and a long-run return need separate evidence.',
      '回放仅测算参考电池的批发电能交易毛利，尚未计入配网费率、线损因子、上游约束、聚合费用、损耗和资本成本。场址调度和长期回报需另行取证。',
    ]),
    text([
      'The prior research reported about 1.29 EFC/day over 128 scoring days. Reconciliation awaits its exact window and dispatch inputs.',
      '上轮研究报告 128 个计分日约 1.29 个等效满循环／日，待取得具体样本窗口及调度参数后衔接复核。',
    ]),
    h('a', { href: aemoPrices, target: '_blank', rel: 'noopener noreferrer' }, L(['AEMO NEMWEB dispatch prices', 'AEMO NEMWEB 调度价格'])),
  );
  details.addEventListener('toggle', async () => {
    if (!details.open || body.childElementCount) return;
    status.textContent = L(['Loading SA1 dispatch prices…', '正在读取南澳 SA1 调度电价…']);
    const days = await loadDays();
    if (!details.isConnected || !details.open || body.childElementCount) return;
    if (!days) {
      status.textContent = L(['Awaiting a consecutive SA1 price sample.', '待取得连续完整的南澳 SA1 电价样本。']);
      daysPromise = null;
      return;
    }

    const form = h('form', {});
    const makeInput = (label, value, max) => {
      const input = h('input', { type: 'number', class: 'inp', value, min: 0, max, step: 'any', required: '' });
      return [h('label', {}, L(label), ' ', input), input];
    };
    const [chargeLabel, charge] = makeInput(['Import limit (MW)', '充电功率上限（MW）'], importMW, importMW);
    const [dischargeLabel, discharge] = makeInput(['Export limit (MW)', '放电功率上限（MW）'], exportMW, exportMW);
    const [cyclesLabel, cycles] = makeInput(['Test cap (EFC/day)', '测试上限（等效满循环／日）'], 2, 3);
    const submit = h('button', { type: 'submit', class: 'btn' }, L(['Run replay', '运行回放']));
    const rows = h('tbody');
    form.append(h('div', { class: 'frm' }, chargeLabel, dischargeLabel, cyclesLabel), submit);
    const percent = (part, total) => total > 0 ? formats.share.format(part / total) : '—';
    const row = (title, fn, base, test) =>
      h('tr', {}, h('th', { scope: 'row' }, L(title)), h('td', {}, fn(base)), h('td', {}, fn(test)));
    const testHeader = h('th', { scope: 'col' });
    body.append(form, h('div', { class: 'ix-table-scroll', tabindex: 0, role: 'region',
      'aria-label': L(['SA1 replay results', '南澳 SA1 回放结果']) },
      h('table', { class: 'ix-table' },
        h('thead', {}, h('tr', {},
          h('th', { scope: 'col' }, L(['Sample results', '样本结果'])),
          h('th', { scope: 'col' }, L([
            `${BASE_CYCLES_PER_DAY} EFC/day cap`, `日上限 ${BASE_CYCLES_PER_DAY} 个等效满循环`,
          ])), testHeader)),
        rows)));
    const highLabel = `A$${SA1_HIGH_PRICE}/MWh`;

    function display() {
      const limits = { energyMWh, importMW: charge.valueAsNumber, exportMW: discharge.valueAsNumber };
      const base = replaySa1Cycles(days, { ...limits, cyclesPerDay: BASE_CYCLES_PER_DAY });
      const test = replaySa1Cycles(days, { ...limits, cyclesPerDay: cycles.valueAsNumber });
      const value = result => formats.value.format(result.actualCycles);
      const money = result => formats.money.format(result.grossMargin);
      const receiptShare = result => `${percent(result.highReceipts, result.receipts)} (${formats.money.format(result.highReceipts)} / ${formats.money.format(result.receipts)})`;
      const intervals = `${percent(base.highIntervals, base.allIntervals)} (${formats.value.format(base.highIntervals)} / ${formats.value.format(base.allIntervals)})`;
      const capText = formats.value.format(cycles.valueAsNumber);
      status.textContent = L([
        `${base.from}–${base.to} (AEST) · ${base.days} scoring days · ${intervals} of all regional five-minute intervals strictly above ${highLabel}.`,
        `${base.from}–${base.to}（AEST）· ${base.days} 个计分日 · 全部地区五分钟区间中严格高于 ${highLabel} 的占 ${intervals}。`,
      ]);
      testHeader.textContent = L([`${capText} EFC/day cap`, `日上限 ${capText} 个等效满循环`]);
      rows.replaceChildren(
        row(['Realised equivalent full cycles/day', '实际回放等效满循环／日'], value, base, test),
        row(['Realised wholesale gross margin, full sample', '全样本批发电能交易毛利'], money, base, test),
        row([
          `Export receipts at prices strictly above ${highLabel} / all replay export receipts`,
          `价格严格高于 ${highLabel} 的售电收入／全回放售电收入`,
        ], receiptShare, base, test),
      );
      submit.disabled = false;
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      submit.disabled = true;
      status.textContent = L(['Running both dispatch cases…', '正在运行两个调度情景…']);
      window.setTimeout(display, 0);
    });
    display();
  });
  details.open = window.location.hash === '#sa1-cycle-replay';
  return details;
}
