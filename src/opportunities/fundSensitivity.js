import { referenceInvestment, investmentMetrics } from './investment.js';
import { SPECIAL_OPPORTUNITIES } from './catalog.js';

// Separate, unconfirmed underwriting tests. Reuse the selected design and timing
// without carrying a binding exit hurdle into another cash-flow horizon.
export function fundSensitivity(row, {includeStress=true}={}) {
  const {id, market, play} = row;
  if (!row.investment || row.referenceOnly || row.investor !== 'infraFund') return [];
  if (!includeStress && !['de','nl','cl','gr'].includes(id)) return [];
  const seed = SPECIAL_OPPORTUNITIES.find(o => o.market === id)?.screeningByInvestor?.infraFund ?? {};
  const cases = [];
  function run(label, overrides = {}, design = play, variant = market) {
    const options = {...seed, ...overrides, ...(row.supplyCase ? {usSupply:row.supplyCase} : {})};
    const r = referenceInvestment(variant, 'infraFund', design, options);
    if (r) cases.push({label, metrics:investmentMetrics(r.result)});
  }
  if (id === 'it' && play?.route === 'cap') {
    run(['Without a capacity award', '不含容量授标'], {}, {route:'mer', hours:play.hours});
  }
  if (id === 'de') {
    run(['18 months to operation, same build cost', '仅将工期缩至 18 个月，造价不变'], {baselineMonths:18});
  }
  if (id === 'fi') {
    run(['No incremental hourly reserve receipts', '不计额外逐时备用收入'], {additionalReserveNetPerMW:0});
    run(['No replacement for either reserve stream', '两项备用均无替代收入'], {additionalReserveNetPerMW:0, economicOverrides:{services:0}});
  }
  if (id === 'nl') {
    const toll = 190000;
    for (const tollYears of [8, 10]) {
      const rent = toll.toLocaleString('en-US');
      run([`Indexed lease · ${tollYears} years · €${rent}/MW-year`, `指数化租金 · ${tollYears} 年 · €${rent}/MW·年`],
        {economicOverrides:{toll, tollYears}});
    }
  }
  if (id === 'cl') {
    // This lease replaces BOTH energy and variable power payments until expiry.
    const c = market.comparison, toll = 130000, tollYears = 15;
    const lease = {...market, comparison:{...c, capabilities:{...c.capabilities,tolling:true},
      economics:{...c.economics,toll,tollYears,tollRevertsToMerchant:true}}};
    const rent = toll.toLocaleString('en-US');
    run([`${tollYears}-year indexed offtake at US$${rent}/MW-year in place of energy and power receipts`,
      `${tollYears} 年指数化承购 · 每 MW 每年 ${rent} 美元，替代电量与功率收入`], {}, {route:'toll',hours:play.hours}, lease);
  }
  if (id === 'gr') {
    const capitalSupportPerMW = 200000, value = capitalSupportPerMW.toLocaleString('en-US');
    run([`One-time grant of €${value}/MW without operating support`,`仅假设一次性建设补助 €${value}/MW`], {capitalSupportPerMW});
  }
  if (id === 'ro' || (id === 'pl' && play?.route === 'mer') || id === 'ca_on') {
    run(id==='ca_on'?['Without the investment tax credit','取消投资抵免']:['Without the construction grant','取消建设补助'],
      {economicOverrides:{grantPct:0}});
  }
  if (id === 'ca_on') {
    const rate = 527.2, days = 251;
    run([`C$${rate.toFixed(2)} per MW for ${days} business days`,`每 MW 每工作日 ${rate.toFixed(2)} 加元，按 ${days} 天计`],
      {economicOverrides:{contracted:Math.round(rate * days)}});
  }
  if (id === 'wa') run(['Only one year at a fixed price','仅一年固定价'], {economicOverrides:{contractYears:1,securedContractYears:1}});
  return cases;
}
