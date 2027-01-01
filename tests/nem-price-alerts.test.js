import test from 'node:test';
import assert from 'node:assert/strict';
import { DATASETS } from '../src/governance/datasets.js';
import { priceFeeds, hourlyConcentration, nemIntervals, spreadReading } from '../src/briefing/priceAlerts.js';
import { nemPriceReport } from '../src/briefing/nemPriceReport.js';
import { collectChanges, spreadMove } from '../src/briefing/changes.js';
import { renderDigest } from '../src/briefing/markdown.js';
import { priceDetails } from '../src/components/nemPrices.js';
import { app } from '../src/app/state.js';

// 53cb87d, published AEMO summary rows, 22 Sep–27 Dec 2026.
// Store the prior sums and the seven daily observations so a refresh does not
// move the regression case. The prior mean is all the rule needs.
const sample = {
  NSW1: [12802.56, [80.18, 61.07, 51.68, 78.65, 66.48, 106.46, 114.64], '-43.85', '-47.92'],
  QLD1: [9909.91, [81.5, 50.44, 51.56, 88.44, 85.57, 99.79, 114.22], '-25.85', '-30.78'],
  VIC1: [12583.83, [294.52, 543.17, 102.14, 73.31, 92.25, 107.58, 115.72], '35.75', '-6.37'],
  SA1: [18917.48, [194.22, 287.72, 98.5, 77.64, 81.19, 109.04, 134.65], '-33.19', '-44.87'],
  TAS1: [12714.05, [255.28, 215.27, 93.91, 86.94, 96.26, 104.85, 106.76], '-2.99', '-16.94'],
};
const catalogue = DATASETS.filter(d => d.marketId === 'nem' && d.priceAlert);
const date = i => new Date(Date.UTC(2026, 8, 22 + i)).toISOString().slice(0, 10);
const series = (base, week) => Array.from({ length: 97 }, (_, i) => ({
  d: date(i), n: 288, spread: i < 90 ? base : week[i - 90],
}));
const summaries = Object.fromEntries(catalogue.map(({ id, priceAlert: { region } }) => {
  const [priorSum, week] = sample[region];
  return [id, { datasetId: id, daily: series(priorSum / 90, week), units: { price: 'AUD/MWh' }, dispatch: { region } }];
}));
function* orders(xs){
  if (!xs.length) yield [];
  for (const item of xs) for (const rest of orders(xs.filter(x => x !== item))) yield [item, ...rest];
}
const changes = feeds => collectChanges({ changelog: [], views: [], feeds, on: '2026-12-29' });

test('all 120 catalogue orders retain five NEM results, four alerts and the NSW reference', () => {
  const baseline = priceFeeds(summaries, catalogue);
  assert.equal(baseline.length, 5);
  assert.deepEqual(baseline.filter(r => r.reference).map(r => r.region), ['NSW1']);
  const alerts = changes(baseline);
  assert.deepEqual(alerts.map(c => c.region), ['NSW1', 'QLD1', 'SA1', 'VIC1']);
  assert.deepEqual(changes({ nem: summaries['nem-nsw1-prices'] }), [alerts[0]]);
  let permutations = 0;
  for (const order of orders(catalogue)){
    const feeds = priceFeeds(summaries, order);
    assert.deepEqual(feeds, baseline);
    assert.deepEqual(changes(feeds), alerts);
    permutations++;
  }
  assert.equal(permutations, 120);
  for (const row of baseline){
    const [, , change, sensitivity] = sample[row.region];
    assert.equal((row.share * 100).toFixed(2), change);
    assert.equal((row.withoutPeak * 100).toFixed(2), sensitivity);
    assert.equal(row.singleDay, row.region === 'VIC1');
    assert.equal(row.recent.count, 7);
    assert.equal(row.prior.count, 90);
    if (row.singleDay) assert.deepEqual(row.peak, { date: '2026-12-22', spread: 543.17 });
  }
});

test('missing NSW, mismatched metadata and competing sources do not mix observations', () => {
  const first = catalogue.find(d => d.priceAlert.reference);
  const missing = priceFeeds({ ...summaries, [first.id]: undefined }, catalogue);
  assert.equal(missing.find(r => r.reference).reason, 'missing');
  assert.equal(changes(missing).length, 3);
  const original = summaries[first.id];
  const alternative = { ...first, id: 'alpha', priceAlert: { ...first.priceAlert, priority: 2 } };
  const conflict = priceFeeds({ ...summaries, alpha: { ...original, datasetId: 'alpha' } }, [alternative, first]);
  assert.equal(conflict.length, 1);
  assert.equal(conflict[0].dataset, first.id);
  assert.deepEqual(conflict[0].alternatives, ['alpha']);
  const wrongUnit = priceFeeds({ [first.id]: { ...original, units: { price: 'USD/MWh' } } }, [first]);
  assert.equal(wrongUnit[0].reason, 'mismatch');
  assert.equal(changes(wrongUnit).length, 0);
});

test('inclusive threshold, minimum baseline, missing dates, zeros and duplicates', () => {
  for (const v of [1.2, 0.8, 0.8000000000000002]){
    assert.ok(spreadMove({ daily: series(1, Array(7).fill(v)) }, 'nem'));
  }
  for (const v of [1.199999, 0.8000001]){
    assert.equal(spreadMove({ daily: series(1, Array(7).fill(v)) }, 'nem'), null);
  }
  const daily = series(100, Array(7).fill(200));
  assert.equal(spreadReading({ daily: daily.slice(-36) }).reason, 'short');
  assert.equal(spreadReading({ daily: daily.slice(-37) }).alert, true);
  assert.equal(spreadReading({ daily: series(0, Array(7).fill(200)) }).reason, 'baseline');
  assert.equal(spreadReading({ daily: [...daily, daily.at(-1)] }).reason, 'duplicate');
  const missing = spreadReading({ daily: daily.filter((_, i) => i !== 93).reverse() });
  assert.equal(missing.prior.count, 89);
  assert.deepEqual([missing.recent.from, missing.recent.to, missing.recent.gaps], ['2026-12-20', '2026-12-27', 1]);
  assert.equal(daily[0].d, '2026-09-22');
});

test('fixed AEST intervals reject duplicate slots and distinguish prices from hourly margin', () => {
  const summary = { datasetId: 'sample', daily: series(100, Array(7).fill(200)).slice(-7) };
  const series5 = Array.from({ length: 7 * 288 }, (_, i) => ({
    t: new Date(Date.parse('2026-12-20T14:00Z') + i * 300_000).toISOString(), v: 10,
  }));
  const check = points => nemIntervals(summary, { datasetId: 'sample', series: points });
  assert.equal(check([...series5, series5[0]]).error, 'duplicate');
  assert.equal(check(series5.slice(1)).error, 'incomplete');
  assert.deepEqual(check(series5).concentration, {
    kind: 'price', days: 7, negative: 0, shares: [10 / 168, 50 / 168, 100 / 168],
  });
  assert.deepEqual(hourlyConcentration([-8, ...Array(119).fill(10)]), {
    kind: 'margin', days: 5, negative: -8, shares: [10 / 119, 50 / 119, 100 / 119],
  });
  assert.equal(hourlyConcentration([5, 9]), null);
});

test('a gap between periods is not counted against seven consecutive recent days', () => {
  const first = catalogue[0];
  const summary = { ...summaries[first.id], daily: summaries[first.id].daily.filter((_, i) => i !== 89) };
  const [row] = nemPriceReport(priceFeeds({ [first.id]: summary }, [first])).rows;
  assert.deepEqual([row.prior.gaps, row.recent.gaps, row.betweenDays], [0, 0, 1]);
  assert.deepEqual([row.recent.from, row.recent.to], ['2026-12-21', '2026-12-27']);
  assert.match(row.cells[0][0], /1 missing day between periods/);
  assert.match(row.cells[1][0], /两期之间缺1日/);
  assert.doesNotMatch(row.cells[0][2], /missing/);
});

test('a duplicate survives neither daily-count filtering nor raw interval auditing', () => {
  const first = catalogue[0], id = first.id;
  const summary = { ...summaries[id], daily: summaries[id].daily.slice(-38) };
  const points = Array.from({ length: 38 * 288 }, (_, i) => ({
    t: new Date(Date.parse(summary.daily[0].d) - 10 * 3600000 + i * 300000).toISOString(), v: 10,
  }));
  const extra = points.at(-4 * 288);
  const raw = { datasetId: id, series: [...points, extra] };
  for (const n of [289, 287]) {
    const edited = { ...summary, daily: summary.daily.map((day, i) => i === 34 ? { ...day, n } : day) };
    const audit = nemIntervals(edited, raw);
    assert.equal(audit.error, 'duplicate');
    const rows = priceFeeds({ [id]: edited }, [first], { [id]: audit });
    assert.equal(rows[0].reason, 'duplicate');
    assert.equal(rows[0].recent.mean, null);
    assert.equal(changes(rows).length, 0);
    if (n === 289) assert.equal(priceFeeds({ [id]: edited }, [first])[0].reason, 'duplicate');
  }
});

test('inconsistent audit sources and invalid currency never publish measures under the catalogue unit', () => {
  const first = catalogue[0], id = first.id;
  const summary = { ...summaries[id], sourceSnapshot: { contentChecksum: 'new' } };
  const mismatched = nemIntervals(summary, { datasetId: id, series: [], contentChecksum: 'old' });
  assert.equal(mismatched.error, 'mismatch');
  assert.equal(nemIntervals(summary, { datasetId: 'other', series: [], contentChecksum: 'new' }).error, 'mismatch');
  assert.equal(priceFeeds({ [id]: summary }, [first])[0].alert, true);
  for (const [data, audit] of [
    [summary, mismatched],
    [{ ...summary, units: { price: 'USD/MWh' } }, { concentration: hourlyConcentration(Array(168).fill(5), 'price') }],
  ]) {
    const [row] = nemPriceReport(priceFeeds({ [id]: data }, [first], { [id]: audit })).rows;
    assert.equal(row.reason, 'mismatch');
    assert.equal(row.alert, false);
    assert.deepEqual([row.prior.mean, row.recent.mean, row.share, row.concentration], [null, null, null, null]);
    for (const cells of row.cells) assert.deepEqual(cells.slice(1, 6), Array(5).fill('—'));
  }
});

test('regional panel, weekly Markdown and JSON carry identical bilingual cells', t => {
  const feeds = priceFeeds(summaries, catalogue), nemPrices = nemPriceReport(feeds);
  const exported = JSON.parse(JSON.stringify(nemPrices));
  const b = { nemPrices, changes: changes(feeds), defaultLens: 'infraFund', builtAt: '2026-12-29T00:00:00Z',
    lenses: { infraFund: { actions: [] } }, plays: {}, build: [], catalysts: [], queue: [] };
  const md = renderDigest(b);
  const lang = app.lang, doc = globalThis.document;
  t.after(() => { app.lang = lang; globalThis.document = doc; });
  globalThis.document = {
    createElement: () => ({ nodeType: 1, textContent: '', setAttribute(){}, addEventListener(){}, append(child){ this.textContent += child.textContent; } }),
    createTextNode: text => ({ nodeType: 3, textContent: text }),
  };
  for (const [index, code] of ['en', 'zh'].entries()){
    app.lang = code;
    const panel = priceDetails(nemPrices);
    for (const row of exported.rows){
      for (const cell of row.cells[index]){
        assert.ok(panel.textContent.includes(cell), cell);
        assert.ok(md.includes(cell), cell);
      }
    }
  }
  assert.match(md, /依赖单日/);
  assert.match(md, /AEST UTC\+10/);
  assert.match(md, /4 of 5 regions/);
});
