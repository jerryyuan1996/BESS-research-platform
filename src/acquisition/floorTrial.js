import { nominalAmount, nominalAnnual } from './cashflows.js';
import { cisRevenue } from '../economics/revenueSupport.js';

export const fixedSupportLabel = [
  'Fixed nominal floor and any caps in the original model. Verify the contract.',
  '原模型的保底及适用上限按名义金额固定，合同待核。',
];

// An isolated annual sensitivity. Operating anniversaries, including those
// before the acquisition, determine index steps. Closing dates do not.
export function floorTrial(input, scenario, { rate = 0, contractedMW = null, fx = null } = {}) {
  const support = input.revenueSupport;
  const { powerMW, durationHours, currency } = input;
  const age = input.operatingAgeYears ?? 0;
  if (!support || !scenario?.operates || age >= support.years) return null;
  if (!Number.isFinite(rate) || rate <= -1 || !(powerMW > 0 && durationHours > 0) ||
      (contractedMW !== null && (!Number.isFinite(contractedMW) || contractedMW <= 0 || contractedMW > powerMW))) {
    throw new RangeError('inputs');
  }
  const usd = fx?.asOf && fx.rates?.[currency] === input.fxToUSD && input.fxToUSD > 0
    ? { asOf:fx.asOf, source:fx.source, usdPerLocal:input.fxToUSD } : null;
  const base = nominalAnnual(input,scenario);
  const rows = [];
  for (let i = 0; i < input.annual.length && i+age < support.years; i++) {
    const raw = input.annual[i].supportEligibleRevenue;
    if (!Number.isFinite(raw)) throw new RangeError('revenue');
    const eligible = nominalAmount(input,raw,scenario.codYears+i+1);
    const fraction = Math.max(0, Math.min(1, i+1-(input.revenueQualificationMonths ?? 0)/12));
    const floor = support.floor * (1+rate)**(i+age);
    if (!Number.isFinite(floor) || floor > (support.ceiling ?? Infinity)) throw new RangeError('ceiling');
    const settle = value => support.type === 'cis' ? cisRevenue(eligible,{...support,floor:value})
      : { total:Math.max(eligible,value), support:Math.max(0,value-eligible), repayment:0 };
    const fixed = settle(support.floor);
    const trial = settle(floor);
    const year = base[i];
    const originalRevenue = year.secured + year.renewal + year.merchant;
    const delta = (trial.total-fixed.total)*fraction;
    const total = floor*powerMW;
    rows.push({
      year:i+age+1, fraction, eligiblePerMW:eligible*fraction, opexPerMW:year.opex,
      fixedFloorPerMW:support.floor, floorPerMW:floor, projectFloor:total,
      floorPerContractedMW:contractedMW == null ? null : total/contractedMW,
      floorPerInstalledMWh:total/(powerMW*durationHours), projectFloorUSD:usd ? total*usd.usdPerLocal : null,
      fixedTopUpPerMW:fixed.support*fraction, trialTopUpPerMW:trial.support*fraction,
      repaymentPerMW:trial.repayment*fraction, originalRevenuePerMW:originalRevenue,
      trialRevenuePerMW:originalRevenue+delta, deltaPerMW:delta,
    });
  }
  return { format:'brp-personal-floor-trial/1', personal:true, currency, period:'operating-year',
    rate, firstAdjustmentYear:2, powerMW, durationHours, contractedMW, usd,
    codYears:scenario.codYears, type:support.type, ceiling:support.ceiling??null,
    paymentCap:support.paymentCap??null, repaymentCap:support.repaymentCap??null, rows };
}
