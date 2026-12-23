import test from 'node:test';
import assert from 'node:assert/strict';
import { opportunities } from '../src/experience/model.js';
import { projectChecks } from '../src/experience/projectChecks.js';
import { marketFocus, interestLevels } from '../src/briefing/marketFocus.js';
import { projectFundScreen } from '../src/briefing/fundScreen.js';
import { HOME_BRIEFING } from '../src/briefing/homeData.js';
import { OPPORTUNITY_SUMMARY } from '../src/opportunities/summaryData.js';
import { markets } from '../src/markets/registry.js';
import { fundSensitivity } from '../src/opportunities/fundSensitivity.js';

const rows = opportunities();
const byId = id => rows.find(r => r.id === id);
const pct = value => (value * 100).toFixed(2);
const bilingual = pair => assert.ok(pair.length === 2 && pair[0] && /[\u4e00-\u9fff]/.test(pair[1]));

test('research priority leads the home screen independently of the reference decision', () => {
  const screen = projectFundScreen(HOME_BRIEFING, OPPORTUNITY_SUMMARY.infraFund, markets);
  assert.equal(screen.all.length, 22);
  assert.equal(screen.priced, 21);
  assert.deepEqual(screen.counts, {opportunistic:3,wait:15,research:3,avoid:1});
  assert.deepEqual(screen.all.slice(0,4).map(r => r.id).sort(), ['de','fi','it','wa']);
  assert.deepEqual(Object.keys(interestLevels).map(l => screen.all.filter(r => r.level === l).length), [4,13,5]);
  assert.deepEqual(rows.filter(r => r.call === 'opportunistic').map(r => r.id).sort(), ['fi','it','wa']);
  assert.equal(byId('de').call, 'wait');
  assert.equal(byId('nl').call, 'wait');
  assert.equal(byId('cl').call, 'wait');
  assert.equal(byId('ercot').call, 'avoid');
  assert.deepEqual(rows.filter(r => r.call === 'research').map(r => r.id).sort(), ['ca_on','es','sa']);
  const second = HOME_BRIEFING.lenses.infraFund.rows.filter(r => r.market === 'it' && r.play !== 'it-cap-4h');
  assert.ok(second.some(r => r.call === 'wait'));
});

test('revising the call preserves the source quality of the underlying evidence', () => {
  const evidence = {
    strong: ['caiso', 'ercot'],
    fair: ['de', 'fi', 'gb', 'jp_hokkaido', 'jp_kyushu', 'jp_tokyo', 'nem', 'pjm', 'pl', 'ro', 'wa'],
    thin: ['cl', 'gr', 'ie', 'it', 'nl', 'pt'],
    ungraded: ['ca_on', 'es', 'sa'],
  };
  for (const [level,ids] of Object.entries(evidence)) {
    assert.deepEqual(rows.filter(r => (r.evidence ?? 'ungraded') === level).map(r => r.id).sort(), ids, level);
  }
});

test('the evidence and deal condition follow the correct reference play in both languages', () => {
  for (const {id,play} of rows) {
    const {basis,condition,evidence,links,play:reference} = projectChecks[id];
    const {level,driver,design} = marketFocus[id];
    assert.equal(reference, play?.id ?? null, id);
    [interestLevels[level], driver, design, basis, condition, evidence].forEach(bilingual);
    assert.ok(links.length >= 2);
    for (const [label,url] of links) {
      bilingual(label);
      assert.equal(new URL(url).protocol, 'https:');
    }
  }
});

test('each hold return uses the hold hurdle even if exit binds the purchase ceiling', () => {
  for (const {id,investment:i} of rows) {
    if (!i) { assert.equal(id, 'sa'); continue; }
    assert.ok(Number.isFinite(i.holdTarget) && Number.isFinite(i.saleTarget), id);
    assert.equal(i.test.target, i.holdTarget, id);
    assert.ok(Math.abs(i.test.leveredTarget - i.holdTarget - 0.02) < 1e-9, id);
    const {government,investorStage,merchant} = i.targetBuildUp;
    assert.ok(Math.abs(government + investorStage + merchant - i.holdTarget) < 1e-9, id);
  }
  assert.equal(pct(byId('wa').investment.holdTarget), '10.82');
  assert.equal(pct(byId('wa').investment.saleTarget), '10.10');
  assert.equal(pct(byId('nl').investment.holdIRR), '0.83');
  assert.equal(byId('nl').investment.leveredIRR, null);
});

test('isolated terms are rerun against the full model without changing approved cases or ratings', () => {
  const before = JSON.stringify(rows.map(r => [r.id, r.call, r.investment]));
  const results = Object.fromEntries(rows.map(r => [r.id, fundSensitivity(r)]).filter(([,v]) => v.length));
  assert.deepEqual(Object.keys(results).sort(), ['ca_on','cl','de','fi','gr','it','nl','pl','ro','wa']);
  const holds = id => results[id].map(r => pct(r.metrics.holdIRR));
  assert.deepEqual(holds('nl'), ['6.00','9.34']);
  assert.deepEqual(holds('fi'), ['10.78','7.81']);
  assert.deepEqual(holds('gr'), ['7.77']);
  assert.equal(pct(results.gr[0].metrics.saleIRR), '5.54');
  assert.equal(pct(byId('gr').investment.holdIRR), '5.60');
  assert.deepEqual(holds('it'), ['8.64']);
  assert.deepEqual(holds('ca_on'), ['2.22','4.20']);
  assert.deepEqual(holds('cl'), ['10.68']);
  assert.deepEqual(holds('de'), ['9.52']);
  assert.equal(pct(byId('cl').investment.holdIRR), '5.87');
  assert.equal(JSON.stringify(rows.map(r => [r.id, r.call, r.investment])), before);
  assert.deepEqual(fundSensitivity({...byId('nl'),investor:'developer'}), []);
});
