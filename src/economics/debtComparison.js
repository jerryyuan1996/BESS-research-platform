import { DEBT_CONVENTIONS, debtCashFlows, sizeProjectDebt } from './projectDebt.js';

// Keep the original debt schedule fixed even when checking a different cash path.
export function debtLedgerRows(debt, cash) {
  return debt.debtLedger.map((row, i) => {
    const service = debt.service[i];
    return {
      ...row,
      dscr: service > 0 ? cash[i] / service : null,
      fundingGap: Math.max(0, service + row.maturityRepayment - cash[i]),
    };
  });
}

function describe(debt, result, securedCfads) {
  const { trancheA, trancheB, totalDebt, ceilingBinds, securedYears } = debt;
  const zeroYears = [], tailYears = [];
  for (let year = 1; year <= trancheA.tenor; year++) {
    if (year > securedYears) tailYears.push(year);
    else if (securedCfads[year - 1] === 0) zeroYears.push(year);
  }
  const zeroReasons = [];
  if (trancheA.amount === 0) {
    if (!securedYears) zeroReasons.push('no-contract');
    else if (!trancheA.tenor) zeroReasons.push('no-tenor');
    else {
      if (zeroYears.length) zeroReasons.push('in-contract-zero');
      if (tailYears.length) zeroReasons.push('unsecured-tail');
      if (ceilingBinds && totalDebt === 0) zeroReasons.push('zero-ceiling');
    }
  }
  return {
    trancheA, trancheB, totalDebt, ceilingBinds, zeroYears, tailYears, zeroReasons,
    rows: debtLedgerRows(debt, result.eb),
  };
}

/** Read-only Lab comparison. Only the extra sizing years change. The existing
 * engine still applies both coverage tests, the warranty, legal and life caps,
 * and the combined gearing ceiling. No comparison return enters a saved case. */
export function compareProjectDebt(result, original, conventions) {
  if (!original || !result || result.na) return null;
  const { securedYears, riskClass } = original;
  const c = { ...DEBT_CONVENTIONS, ...conventions };
  const { securedCfads, marketCfads } = debtCashFlows(result, securedYears);
  const current = describe(original, result, securedCfads);
  const contractOnly = original.trancheA.tenor > securedYears
    ? describe(sizeProjectDebt(result, {
        riskClass, securedYears,
        conventions: { ...c, rolloverAllowance: { ...c.rolloverAllowance, [riskClass]: 0 } },
      }), result, securedCfads)
    : current;
  return {
    current, contractOnly, securedCfads, marketCfads, securedYears, rate: original.rate,
    warrantyYears: c.warrantyTenor, legalYears: c.legalTenorCap, life: result.eb.length,
  };
}
