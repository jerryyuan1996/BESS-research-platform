import { DATA_MOVE_SHARE } from '../governance/briefing.js';

const reasonText = {
  missing: ['Missing data', '缺少数据'],
  short: ['Insufficient days', '样本天数不足'],
  baseline: ['Non-positive baseline', '前期均值非正'],
  duplicate: ['Duplicate day or settlement interval', '交易日或结算时段重复'],
  incomplete: ['Incomplete intervals', '结算时段不完整'],
  mismatch: ['Source metadata mismatch', '来源口径不符'],
};
const pct = (v, signed = true) => v == null ? '—' : (signed && v > 0 ? '+' : '') + (v * 100).toFixed(2) + '%';
const labels = rows => rows.map(r => r.region).join(', ');

function cells(row, lang){
  const L = (en, zh) => lang ? zh : en;
  const { region, recent, prior, betweenDays, reference, concentration, reason, peak, alternatives } = row;
  const missingDays = n => n + (n === 1 ? ' missing day' : ' missing days');
  const period = p => !p.count ? '—' :
    p.mean.toFixed(2) + ' · ' + p.count + L('d', '日') + ' · ' + p.from + ' – ' + p.to
    + (p.gaps ? L(` · ${missingDays(p.gaps)}`, ` · 缺${p.gaps}日`) : '');
  const boundary = betweenDays ? L(` · ${missingDays(betweenDays)} between periods`, ` · 两期之间缺${betweenDays}日`) : '';
  const tag = reason ? reasonText[reason][lang] : row.alert ? L('Alert', '提醒') : L('Within threshold', '阈值内');
  const conflict = alternatives.length ? L(' · Source conflict, also found ', ' · 来源冲突，另有 ') + alternatives.join(', ') : '';
  const hours = !concentration ? (reason ? '—' : L('No hourly sample', '无可用逐时样本'))
    : concentration.shares.map(v => pct(v, false)).join(' / ') + ' · ' + concentration.days + L('d', '日')
      + (concentration.kind === 'margin' ? L(' · negative margin ', ' · 负毛利合计 ') + concentration.negative.toFixed(2) : '');
  return [
    region + (reference ? L(' · Reference', ' · 参考区') : '') + ' · ' + tag + boundary,
    period(prior), period(recent), pct(row.share),
    peak ? pct(row.withoutPeak) + (row.singleDay ? L(' · Single-day dependent', ' · 依赖单日') : '')
      + ' · ' + peak.date + ' (' + peak.spread.toFixed(2) + ')' : '—',
    hours, row.dataset + conflict,
  ];
}

/** Both languages and all surfaces use the same evidence, including non-alerts. */
export function nemPriceReport(feeds){
  const rows = feeds.filter(r => r.market === 'nem' && r.region);
  if (!rows.length) return null;
  const triggered = rows.filter(r => r.alert);
  const up = labels(triggered.filter(r => r.share > 0)), down = labels(triggered.filter(r => r.share < 0));
  const missing = labels(rows.filter(r => r.reason));
  const threshold = pct(DATA_MOVE_SHARE, false);
  const title = [
    [`NEM price opportunity · ${triggered.length} of ${rows.length} regions reached ±${threshold}`,
      up && 'Up ' + up, down && 'Down ' + down, missing && 'Unavailable ' + missing].filter(Boolean).join(' · '),
    [`NEM 价格机会 · ${rows.length} 区中 ${triggered.length} 区达到 ±${threshold} 阈值`,
      up && '上行 ' + up, down && '下行 ' + down, missing && '缺数或待核 ' + missing].filter(Boolean).join(' · '),
  ];
  const { calendar, durationHours, unit } = rows[0];
  const basis = `AEMO NEMWEB · ${calendar} · ${durationHours}h · ${unit} · `;
  return {
    title, threshold: DATA_MOVE_SHARE,
    method: [
      basis + 'Mean of the highest 48 five-minute prices less the lowest 48 each trading day. This ignores dispatch order, efficiency, charge state and network limits. The top 10 / 50 / 100 hours show shares of the sum of positive hourly mean prices over the recent sample. This measures price concentration only.',
      basis + '每日最高与最低各 48 个五分钟价格的均值之差，未计调度顺序、效率、荷电状态及电网限制。价格集中度为当期最高 10 / 50 / 100 小时的正均价之和占全部正小时均价之和的比例，不代表可兑现收入。',
    ],
    headers: [
      ['Region', 'Prior mean · sample', 'Recent mean · sample', 'Change', 'Excluding peak · date (spread)', 'Price concentration · top 10 / 50 / 100 h', 'Dataset'],
      ['分区', '前期均值 · 样本', '当期均值 · 样本', '变动', '剔除最高日 · 日期（价差）', '价格集中度 · 前 10 / 50 / 100 小时', '数据集'],
    ],
    rows: rows.map(row => ({ ...row, cells: [cells(row, 0), cells(row, 1)] })),
  };
}
