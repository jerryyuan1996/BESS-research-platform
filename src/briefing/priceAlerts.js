/* Daily price opportunities are an observation only. No dispatch, SOC,
   efficiency, network constraints or investment assumptions enter this screen. */
import { DATA_SHORT_DAYS, DATA_LONG_DAYS, DATA_MOVE_SHARE } from '../governance/briefing.js';

const DAY = 86_400_000;
const invalidSource = reason => ['duplicate', 'incomplete', 'mismatch'].includes(reason);
// Compensated summation keeps a long decimal baseline stable at ±20%.
function mean(rows){
  let total = 0, correction = 0;
  for (const { spread } of rows){
    const next = spread - correction;
    const sum = total + next;
    correction = (sum - total) - next;
    total = sum;
  }
  return rows.length ? total / rows.length : null;
}

function period(rows){
  if (!rows.length) return { count: 0, mean: null, gaps: 0 };
  const from = rows[0].d, to = rows.at(-1).d;
  const gaps = (Date.parse(to) - Date.parse(from)) / DAY + 1 - new Set(rows.map(d => d.d)).size;
  return { from, to, count: rows.length, mean: mean(rows), gaps };
}

function validDays(summary, slots){
  const daily = (summary?.daily || []).filter(d => Number.isFinite(d.spread) && /^\d{4}-\d\d-\d\d$/.test(d.d)
    && Number.isFinite(Date.parse(d.d)) && (!slots || d.n === undefined || d.n === slots));
  return daily.sort((a, b) => a.d.localeCompare(b.d)).slice(-(DATA_SHORT_DAYS + DATA_LONG_DAYS));
}

// An extra interval can disqualify the whole day before validDays sees it.
// Check the source window, including a rejected final day, for overfull days.
function overfull(summary, days, slots){
  return slots && summary?.daily?.some(d => d.n > slots && (!days.length || d.d >= days[0].d));
}

/** Use valid trading days, explicitly retaining the calendar span and holes. */
export function spreadReading(summary, { slots, error = null } = {}){
  const days = validDays(summary, slots);
  const recent = days.slice(-DATA_SHORT_DAYS), prior = days.slice(0, -DATA_SHORT_DAYS);
  const a = period(recent), b = period(prior);
  const betweenDays = a.count && b.count ? Math.max(0, (Date.parse(a.from) - Date.parse(b.to)) / DAY - 1) : 0;
  const reason = error || (!summary ? 'missing'
    : overfull(summary, days, slots) || new Set(days.map(d => d.d)).size !== days.length ? 'duplicate'
    : recent.length < DATA_SHORT_DAYS || prior.length < 30 ? 'short'
    : b.mean <= 0 ? 'baseline' : null);
  // Do not present incompatible prices under the expected region or currency.
  if (invalidSource(reason)) return { prior: period([]), recent: period([]), betweenDays: 0, reason, share: null, alert: false };
  const result = { prior: b, recent: a, betweenDays, reason, share: null, alert: false };
  if (reason) return result;
  const share = (a.mean - b.mean) / b.mean;
  const peak = recent.reduce((best, day) => day.spread > best.spread ? day : best);
  const withoutPeak = (mean(recent.filter(day => day !== peak)) - b.mean) / b.mean;
  return {
    ...result, share, peak: { date: peak.d, spread: peak.spread }, withoutPeak,
    singleDay: share * withoutPeak < 0,
    alert: Math.abs(share) + 8 * Number.EPSILON >= DATA_MOVE_SHARE,
  };
}

/** One value per complete hour, pre-aggregated across the whole project.
 * Price concentrations use hourly mean prices in place of hourly trading P&L. */
export function hourlyConcentration(values, kind = 'margin'){
  if (!values.length || values.length % 24 || !values.every(Number.isFinite)) return null;
  const positive = values.filter(v => v > 0).sort((a, b) => b - a);
  const sum = xs => xs.reduce((s, x) => s + x, 0);
  const total = sum(positive);
  return {
    kind, days: values.length / 24, negative: sum(values.filter(v => v < 0)),
    shares: [10, 50, 100].map(n => total && values.length >= n ? sum(positive.slice(0, n)) / total : null),
  };
}

/** NEM interval starts are in UTC and the market runs on fixed UTC+10.
 * Only retain aggregate diagnostics. Raw audit files never travel to the page. */
export function nemIntervals(summary, snapshot){
  if (!snapshot) return { unavailable: true };
  if (snapshot.datasetId !== summary.datasetId ||
    snapshot.contentChecksum !== summary.sourceSnapshot?.contentChecksum) return { error: 'mismatch' };
  if (!Array.isArray(snapshot.series)) return { error: 'incomplete' };
  const days = validDays(summary, 288);
  if (overfull(summary, days, 288)) return { error: 'duplicate' };
  if (days.length < DATA_SHORT_DAYS) return { unavailable: true };
  const starts = new Set(days.map(day => Date.parse(day.d) - 10 * 3_600_000));
  const step = 300_000, slots = new Map();
  const first = Math.min(...starts);
  let completeSlots = 0;
  for (const { t, v } of snapshot.series){
    const ms = Date.parse(t);
    if (!Number.isFinite(ms) || ms < first || ms % step || !Number.isFinite(v)) continue;
    // Audit even dates omitted for a partial day. Count only complete days
    // towards the expected sample and the hourly concentration denominator.
    if (slots.has(ms)) return { error: 'duplicate' };
    slots.set(ms, v);
    const day = Math.floor((ms + 10 * 3_600_000) / DAY) * DAY - 10 * 3_600_000;
    if (starts.has(day)) completeSlots++;
  }
  if (completeSlots !== starts.size * 288) return { error: 'incomplete' };
  const hourly = [];
  for (const start of [...starts].slice(-DATA_SHORT_DAYS)){
    for (let i = 0; i < 288; i += 12){
      let total = 0;
      for (let j = 0; j < 12; ++j) total += slots.get(start + (i + j) * step);
      hourly.push(total / 12);
    }
  }
  return { concentration: hourlyConcentration(hourly, 'price') };
}

/** Choose one source per like-for-like observation. Catalogue priority wins,
 * then dataset ID. A missing reference never promotes another region. */
export function priceFeeds(summaries, catalogue, intervals = {}){
  const groups = new Map();
  for (const { id, marketId: market, priceAlert: config } of catalogue){
    const s = summaries[id];
    if (!market || (!config && (!Array.isArray(s?.daily) || s.derived?.spreadMean === undefined))) continue;
    const spec = config || { product: 'price', durationHours: s.derived.durationHours,
      resolution: s.coverage?.resolution, unit: s.units?.price || '' };
    const { region, product, durationHours, resolution, unit } = spec;
    const key = JSON.stringify([market, region, product, durationHours, resolution, unit]);
    if (!groups.has(key)) groups.set(key, []);
    const mismatch = s && ((s.datasetId && s.datasetId !== id) || (s.marketId && s.marketId !== market)
      || (s.dispatch?.region && s.dispatch.region !== region)
      || (s.dispatch?.calendar && s.dispatch.calendar !== spec.calendar)
      || (s.derived?.durationHours && s.derived.durationHours !== durationHours)
      || (s.coverage?.resolution && s.coverage.resolution !== resolution)
      || (s.units?.price && s.units.price !== unit));
    const audit = intervals[id];
    const reading = spreadReading(s, { slots: region && resolution === 'PT5M' ? 288 : null,
      error: mismatch ? 'mismatch' : audit?.error });
    const concentration = invalidSource(reading.reason) ? null : audit?.concentration ?? null;
    groups.get(key).push({ market, dataset: id, ...spec, ...reading, concentration });
  }
  return [...groups.keys()].sort().map(key => {
    const candidates = groups.get(key).sort((a, b) => Number(!!a.reason) - Number(!!b.reason)
      || (a.priority ?? Infinity) - (b.priority ?? Infinity) || a.dataset.localeCompare(b.dataset));
    const selected = candidates[0];
    return { ...selected, reference: candidates.some(c => c.reference), alternatives: candidates.slice(1).map(c => c.dataset) };
  });
}
