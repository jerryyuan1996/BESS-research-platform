import { localDate } from '../derive/priceMetrics.js';
import { IESO_NOTICE } from '../governance/dataNotices.js';
import { datasetById } from '../governance/datasets.js';

// Only compare the same price product in the same zone. These are the calendars
// used by the ETL rollups, including fixed NEM time and Ontario delivery EST.
function product(id, zone, timezone, minutes, unit, resolution = `PT${minutes}M`) {
  return { id, market: datasetById(id).marketId, zone, timezone, minutes, unit, resolution };
}

export const PRICE_FEEDS = [
  ...['NSW1','QLD1','VIC1','SA1','TAS1'].map(zone =>
    product(`nem-${zone.toLowerCase()}-prices`, zone, 'Australia/Brisbane', 5, 'AUD/MWh')),
  product('wa-wem-prices', 'WEM', 'Australia/Perth', 30, 'AUD/MWh'),
  ...['tokyo','kyushu','hokkaido'].map(area =>
    product(`jp-${area}-jepx`, area, 'Asia/Tokyo', 30, 'JPY/MWh')),
  product('pl-day-ahead', 'PL', 'Europe/Warsaw', 60, 'EUR/MWh'),
  product('ca-on-da-zonal', 'ON', 'Etc/GMT+5', 60, 'CAD/MWh', 'PT1H'),
];

const HOUR = 3_600_000, DAY = 24 * HOUR;
const iso = day => new Date(day).toISOString().slice(0, 10);
const instant = t => typeof t === 'string' && /T.*(?:Z|[+-]\d\d:\d\d)$/.test(t) ? Date.parse(t) : NaN;
const skip = status => ({ status, observation: null });

// These zones have whole-hour offsets from UTC−5 to UTC+10. Warsaw switches
// at 01:00 UTC, after both local and UTC midnight on the transition date.
function dayBoundary(timezone) {
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' });
  return date => {
    const hour = Number(clock.format(date));
    return date - (hour > 12 ? hour - 24 : hour) * HOUR;
  };
}

function week(rows) {
  // ETL daily extrema are rounded to two decimals. Compare in hundredths
  // so a threshold hit does not depend on floating-point cancellation.
  const ranges = rows.map(r => Math.round(r.max * 100) - Math.round(r.min * 100)).sort((a,b) => a-b);
  return {
    from: rows[0].d, to: rows[6].d,
    negativeDays: rows.filter(r => r.min < 0).length,
    medianRange: ranges[3] / 100,
  };
}

function describe(feed, snapshot, previous, current, byDays, rangeChangePct) {
  const { source, title } = datasetById(feed.id);
  const label = feed.market === 'nem' ? title.map(t => `${t} (${feed.zone})`)
    : feed.market === 'ca_on' ? ['Ontario zonal day-ahead prices', '安大略日前区域电价']
    : feed.market === 'pl' ? ['Poland hourly day-ahead averages', '波兰日前小时均价'] : title;
  const counts = `${previous.negativeDays} → ${current.negativeDays}`;
  const ranges = `${previous.medianRange.toFixed(2)} → ${current.medianRange.toFixed(2)} ${feed.unit}`;
  const move = `${rangeChangePct > 0 ? '+' : ''}${rangeChangePct}%`;
  const dates = `${previous.from} – ${previous.to} → ${current.from} – ${current.to}`;
  const watch = feed.market === 'nem' && current.negativeDays
    ? ['Check how long negative prices lasted and whether AEMO revised dispatch prices before settlement.',
       '核对负价持续时长，并追踪 AEMO 调度价在结算前有无修订。']
    : ['Check whether the price extremes persist across consecutive intervals and when they occur.',
       '核对高低价分别出现在哪些时段，是否连续多个时段出现。'];
  return {
    kind: 'signal', id: `price-${feed.id}-${current.to}`, markets: [feed.market], t: current.to,
    title: byDays
      ? [`${label[0]} · days with negative prices ${counts}`, `${label[1]} · 出现负价的天数 ${counts}`]
      : [`${label[0]} · median daily range ${move}`, `${label[1]} · 日内高低差中位数 ${move}`],
    summary: [
      `${dates} · ${feed.minutes}-minute prices. Days with a reported minimum below zero ${counts}. Median daily high–low difference ${ranges}.`,
      `${dates} · 按 ${feed.minutes} 分钟电价的每日摘要，最低价低于零的天数 ${counts}，每日最高价与最低价之差的中位数 ${ranges}。`,
    ],
    watch: [`${watch[0]} The daily range alone cannot establish battery earnings.`, `${watch[1]} 仅凭日内高低差无法确定储能收益。`],
    source: source.name, url: source.url, notice: source.noticeId === 'ieso' ? IESO_NOTICE : source.attribution,
    ...(source.licenceUrl ? { licenceUrl: source.licenceUrl } : {}),
    datasetId: feed.id, fetchedAt: snapshot.fetchedAt, summaryChecksum: snapshot.summaryChecksum,
    metrics: { previous, current, rangeChangePct, unit: feed.unit, timezone: feed.timezone, resolution: feed.resolution },
  };
}

/** Read an existing ETL summary. A quiet feed is different from missing evidence. */
export function assessPriceFeed(request, snapshot, now = Date.now()) {
  if (!snapshot) return skip('missing');
  const feed = PRICE_FEEDS.find(f => f.id === request?.id);
  if (!feed) return skip('invalid');
  const dataset = datasetById(feed.id);
  const ontario = feed.market === 'ca_on';
  const fetched = instant(snapshot.fetchedAt);
  const from = instant(snapshot.coverage?.from), to = instant(snapshot.coverage?.to);
  if (!dataset?.official || !dataset.republishable || snapshot.schemaVersion !== 1 ||
      snapshot.authority !== 'observed' || snapshot.datasetId !== dataset.id ||
      snapshot.marketId !== dataset.marketId || feed.market !== dataset.marketId ||
      snapshot.source?.url !== dataset.source.url || snapshot.source.licence !== dataset.source.licence ||
      snapshot.units?.price !== feed.unit || snapshot.coverage?.resolution !== feed.resolution ||
      ![now, fetched, from, to].every(Number.isFinite) || fetched > now || from >= to ||
      (['nem', 'wa'].includes(feed.market) && to > fetched) ||
      (feed.market === 'nem' && (snapshot.dispatch?.region !== feed.zone || snapshot.dispatch.calendar !== 'AEST UTC+10')) ||
      (ontario && snapshot.zonal?.deliveryTimezone !== 'EST (UTC-05:00)')) return skip('invalid');

  const maxAge = dataset.staleAfterHours * HOUR;
  if (now - fetched > maxAge) return skip('stale');
  const step = feed.minutes * 60_000;
  // IESO gives the exclusive end. Other snapshots give the final interval start.
  // Day-ahead schedules may extend into tomorrow. Never use a day still in progress.
  const cutoff = Math.min(now, to + (ontario ? 0 : step));
  const endDate = localDate(cutoff, feed.timezone);
  const midnight = dayBoundary(feed.timezone);
  const end = Date.parse(endDate), start = end - 14 * DAY;
  const expiresAt = Math.min(fetched, midnight(end)) + maxAge;
  if (now > expiresAt) return skip('stale');
  const daily = ontario ? snapshot.zonal.daily : snapshot.daily;
  if (!Array.isArray(daily) || from > midnight(start)) return skip('incomplete');
  const startDate = iso(start);
  const rows = (ontario ? daily.map(r => ({ d:r?.date, n:r?.hours, min:r?.min, max:r?.max })) : daily)
    .filter(r => r?.d >= startDate && r.d < endDate);
  if (rows.length !== 14) return skip('incomplete');
  for (const [i, r] of rows.entries()) {
    const date = start + i * DAY;
    if (r.d !== iso(date) || r.n !== (midnight(date + DAY) - midnight(date)) / step ||
        !Number.isFinite(r.min) || !Number.isFinite(r.max) || r.max < r.min) return skip('incomplete');
  }

  const previous = week(rows.slice(0, 7)), current = week(rows.slice(7));
  const byDays = Math.abs(current.negativeDays - previous.negativeDays) >= 2;
  const base = Math.round(previous.medianRange * 100), change = Math.round(current.medianRange * 100) - base;
  if (!byDays && (!base || Math.abs(change) * 100 < 30 * base)) return { ...skip('quiet'), expiresAt };
  const pct = base ? Math.round(change * 1000 / base) / 10 : null;
  return { status: 'signal', observation: describe(feed, snapshot, previous, current, byDays, pct), expiresAt };
}

export function priceObservation(feed, snapshot, now = Date.now()) {
  return assessPriceFeed(feed, snapshot, now).observation;
}
