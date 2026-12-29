import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app/state.js';
import { debtComparisonPanel } from '../src/components/debtComparisonPanel.js';
import { compareProjectDebt, debtLedgerRows } from '../src/economics/debtComparison.js';
import { sizeProjectDebt } from '../src/economics/projectDebt.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
function sample(years, market = 0) {
  const secY = Array.from({ length: 15 }, (_, i) => i < years ? 100_000 : 0);
  return { net: 1_000_000, securedYears: years, secY,
    mchY: secY.map(() => market), eb: secY.map(cash => cash + market) };
}
function comparison(result, conventions, riskClass = 'contracted') {
  const original = sizeProjectDebt(result, { riskClass, conventions });
  const before = structuredClone({ result, original, conventions });
  const report = compareProjectDebt(result, original, conventions);
  assert.deepEqual({ result, original, conventions }, before);
  return report;
}

test('the original 7/9/10-year cases retain their result alongside an independent term comparison', () => {
  for (const [years, window, old, expected] of [
    [7, 9, '0.00', '466856.47'], [9, 10, '0.00', '569282.76'], [10, 10, '616256.94', '616256.94'],
  ]) {
    const { current, contractOnly } = comparison(sample(years));
    assert.equal(current.trancheA.tenor, window);
    assert.equal(current.trancheA.amount.toFixed(2), old);
    assert.deepEqual(current.zeroReasons, years < 10 ? ['unsecured-tail'] : []);
    assert.deepEqual(current.tailYears, Array.from({ length: window - years }, (_, i) => years + i + 1));
    assert.equal(contractOnly.trancheA.tenor, years);
    assert.equal(contractOnly.trancheA.amount.toFixed(2), expected);
    assert.deepEqual(contractOnly.zeroReasons, []);
    near(contractOnly.rows[0].dscr, 1.20);
    near(contractOnly.rows[0].interest, contractOnly.trancheA.amount * 0.059);
    near(contractOnly.rows[years - 1].closing, 0);
    for (const row of contractOnly.rows) {
      near(row.opening - row.scheduledPrincipal - row.maturityRepayment, row.closing);
    }
  }
});

test('zero cash inside the contract cannot disappear when the tail is removed', () => {
  const r = sample(7);
  r.eb[3] = 0;
  const { current, contractOnly } = comparison(r);
  assert.deepEqual(current.zeroReasons, ['in-contract-zero', 'unsecured-tail']);
  assert.deepEqual(contractOnly.zeroReasons, ['in-contract-zero']);
  assert.deepEqual(contractOnly.zeroYears, [4]);
  assert.equal(contractOnly.totalDebt, 0);
  assert.ok(contractOnly.rows.every(row => row.dscr === null && row.opening === 0));
});

test('both methods retain the warranty, remaining life, coverage tiers and combined gearing limit', () => {
  const warranty = comparison(sample(9), { warrantyTenor: 6 });
  assert.equal(warranty.current.trancheA.tenor, 6);
  assert.equal(warranty.contractOnly.trancheA.tenor, 6);
  const life = comparison({ ...sample(7), eb: Array(5).fill(100_000) });
  assert.equal(life.contractOnly.trancheA.tenor, 5);
  assert.equal(life.contractOnly.trancheA.dscr, 1.40);
  const floor = comparison(sample(7), {}, 'floor');
  assert.equal(floor.current.trancheA.dscr, 1.40);
  assert.deepEqual(floor.current, floor.contractOnly);
  const capped = comparison(sample(7, 60_000), { maxGearingSecured: 0.20 });
  assert.ok(capped.contractOnly.ceilingBinds);
  near(capped.contractOnly.trancheA.amount + capped.contractOnly.trancheB.amount, 200_000);
  const zero = comparison(sample(10), { maxGearingSecured: 0 });
  assert.deepEqual(zero.current.zeroReasons, ['zero-ceiling']);
  assert.deepEqual(comparison(sample(0), {}, 'merchant').current.zeroReasons, ['no-contract']);
});

test('cash is split once, B is paid at maturity and a cash shock leaves the original debt fixed', () => {
  const r = sample(7, 100_000);
  r.eb = r.eb.map(cash => cash * 0.8);
  const debt = sizeProjectDebt(r, { riskClass: 'contracted' });
  const { current, contractOnly, securedCfads, marketCfads } = compareProjectDebt(r, debt);
  for (const [i, cash] of r.eb.entries()) near(securedCfads[i] + marketCfads[i], cash);
  near(securedCfads[0], 80_000);
  near(marketCfads[0], 80_000);
  assert.equal(securedCfads[7], 0);
  assert.ok(contractOnly.trancheA.amount > 0 && contractOnly.trancheB.amount > 0);
  assert.ok(current.rows[6].maturityRepayment > 0);
  near(current.rows[6].fundingGap, debt.maturityFundingGap[6]);
  near(current.rows[6].closing, 0);
  const stressed = debtLedgerRows(debt, r.eb.map(() => 0));
  near(stressed[6].opening, current.rows[6].opening);
  near(stressed[6].fundingGap, debt.service[6] + debt.trancheB.balloon);
  assert.equal(stressed[6].dscr, 0);
  near(stressed[7].opening, 0);
});

test('the Lab labels the illustration and the zero reason in both languages', t => {
  const doc = globalThis.document, lang = app.lang;
  t.after(() => { globalThis.document = doc; app.lang = lang; });
  globalThis.document = {
    createElement: () => ({ nodeType: 1, textContent: '', setAttribute(){},
      append(...children) { this.textContent += children.map(c => c.textContent ?? c).join(' '); } }),
    createTextNode: text => ({ nodeType: 3, textContent: String(text) }),
  };
  const r = sample(7), original = sizeProjectDebt(r);
  for (const [language, reason, label] of [
    ['en', /after expiry/, /Contract term comparison schedule/],
    ['zh', /合同到期后/, /合同期对照逐年明细/],
  ]) {
    app.lang = language;
    const content = debtComparisonPanel(r, original).textContent;
    assert.match(content, reason);
    assert.match(content, label);
    assert.match(content, /466,856.47/);
    assert.doesNotMatch(content, /NaN|undefined/);
  }
});
