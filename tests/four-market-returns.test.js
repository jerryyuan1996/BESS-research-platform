import test from 'node:test';
import assert from 'node:assert/strict';
import { byId } from '../src/markets/registry.js';
import { viewFor } from '../src/markets/viewRegistry.js';
import { referenceInvestment, investmentMetrics } from '../src/opportunities/investment.js';

const fund = id => referenceInvestment(byId(id), 'infraFund').result;

// Approval values are percentages rounded to two decimals. The screen has
// no project-rights premium, grant or assumed support transfer.
const approved = {
  nl: [0.83, null, 0.73, 8.47, 'opportunistic', 'EUR'],
  pt: [1.75, 1.14, -4.54, 10.50, 'wait', 'EUR'],
  gr: [5.60, 5.45, 2.11, 10.50, 'opportunistic', 'EUR'],
  cl: [5.87, 5.58, 1.90, 12.25, 'wait', 'USD'],
};
for (const [id, [hold, debt, exit, hurdle, call, currency]] of Object.entries(approved)) {
  test(id + ' reproduces the approved fund reference and call', () => {
    const r = fund(id), m = investmentMetrics(r), view = viewFor(id);
    assert.equal(r.input.currency, currency);
    assert.equal(r.input.durationHours, 4);
    assert.equal(r.codMonths, 18);
    assert.equal(r.input.annual.length, 20);
    assert.equal(r.price, 0);
    assert.equal(view.verdicts.infraFund.call, call);
    assert.equal(Object.keys(view.grades).length, 14);
    for (const [key, value] of Object.entries({holdIRR: hold, leveredIRR: debt, saleIRR: exit, targetReturn: hurdle})) {
      if (value === null) assert.equal(m[key], null, 'no valid equity return must remain unavailable');
      else assert.equal(+(100 * m[key]).toFixed(2), value, key);
    }
  });
}

test('a Dutch lease switches both owner dispatch and network charges at expiry', () => {
  const y = fund('nl').input.annual;
  assert.ok(y.slice(0, 7).every(a => a.secured > 0 && a.merchant === 0));
  assert.ok(y.slice(7).every(a => a.secured === 0 && a.merchant > 0));
  assert.ok(y[7].opex - y[6].opex > 35000);
  assert.ok(y[15].opex > 48000);
});

test('Chilean power is exposed to re-accreditation and survives into the merchant tail', () => {
  const y = fund('cl').input.annual;
  assert.ok(y.every(a => a.secured === 0 && a.renewal > 0 && a.merchant > 0));
  assert.ok(y[6].renewal < .90 * y[5].renewal);
  assert.ok(Math.abs(y[15].renewal / y[14].renewal - .98) < 1e-8);
  for (const id of ['pt', 'gr']) assert.ok(fund(id).input.annual.every(a => a.secured === 0 && a.renewal === 0));
});

test('Spain and Ontario retain their existing references without new verdicts', () => {
  for (const [id, irr] of [['es', .0406314211589337], ['ca_on', .04718707076947626]]) {
    assert.ok(Math.abs(investmentMetrics(fund(id)).holdIRR - irr) < 1e-10, id);
    assert.equal(viewFor(id)?.verdicts?.infraFund, undefined);
  }
});
