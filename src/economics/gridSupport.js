import { evaluateRevenueStackFeasibility } from './revenueStackFeasibility.js';

const cost = n => Number.isFinite(n) && n >= 0;

// Optional project evidence, never a market-wide price or an editable Lab input.
// Amounts are in local currency per installed MW. Yearly receipts come from
// the settlement replay, including any stub years. Keep ongoing costs after
// expiry and require an explicit zero in years without a payment.
export function gridSupportSchedule(market, route, life){
  const { economics, archetype } = market.comparison;
  const award = economics.gridSupport;
  if (!award || award.marketId !== market.manifest.id || award.route !== route ||
      award.currency !== market.manifest.currency || !archetype ||
      !cost(award.powerMW) || !award.powerMW || !cost(award.durationHours) || !award.durationHours ||
      award.powerMW !== archetype.powerMW || award.durationHours !== archetype.durationHours ||
      award.executed !== true || award.incremental !== true || award.dispatchVerified !== true ||
      typeof award.source !== 'string' || !award.source.trim() || !cost(award.capexPerMW) ||
      !Number.isInteger(award.firstYear) || award.firstYear < 1 ||
      !Number.isInteger(award.lastYear) || award.lastYear < award.firstYear ||
      !Array.isArray(award.years) || award.years.length !== life) return null;

  const limits = economics.revenueStackConstraints;
  if (!Array.isArray(limits?.commitments) ||
      limits.commitments.filter(item => item?.id === 'gridSupport').length !== 1 ||
      !limits.commitments.some(item => item?.id && item.id !== 'gridSupport')) return null;
  const stack = evaluateRevenueStackFeasibility(limits);
  if (!stack.allocationReady || stack.simultaneousMW > award.powerMW ||
      stack.reservedMWh > award.powerMW * award.durationHours) return null;

  const income = [], expense = [];
  for (const [index, row] of award.years.entries()){
    if (!row || ![row.gross, row.ownerShare, row.deductions, row.lostMargin, row.opex].every(cost) ||
        row.ownerShare > 1 || (row.gross > 0 && (index + 1 < award.firstYear || index + 1 > award.lastYear))) return null;
    // The owner share is after any toll, floor or other contractual sharing.
    // Owner-borne penalties can exceed receipts. Never floor the net at zero.
    income.push(row.gross * row.ownerShare);
    expense.push(row.deductions + row.lostMargin + row.opex);
  }
  return { capexPerMW: award.capexPerMW, income, expense };
}
