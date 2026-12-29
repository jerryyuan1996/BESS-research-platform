import { publicReferenceInputs } from '../acquisition/reference.js';
import { valueAcquisition, returnAtAcquisitionPrice, acquisitionCashFlows, acquisitionHeadroom } from '../acquisition/valuation.js';
import { nominalAnnual, taxSchedule } from '../acquisition/cashflows.js';
import { designRunOptions } from '../comparison/designFit.js';
import { leveredReturn, targetTest } from '../acquisition/leverage.js';
import { baseStrategy } from '../comparison/strategies.js';
import { RATE_SNAPSHOT, REFERENCE_PREMIUM } from '../acquisition/parameters.js';

export const INVESTMENT_LIFE = 20;
export const INVESTMENT_STAGE = 'ready-to-build';
export const selectedSupplyOptions = row => row.investment?.usSupply ? {usSupply:row.investment.usSupply} : {};
export const investmentPV = (flows, rate) => flows.reduce((sum,c)=>sum+c.amount/(1+rate)**c.at,0);
export const investmentRoutes = input => input.stage==='operating'?['hold']:['hold','sale'];
export function pricingOptions(market, play){
  const { capacityFloor, capacityFactors, ...rest } = play?.econ?.runOptions || {};
  return designRunOptions(market,play.route,play.hours,rest);
}
export function evaluateInvestment(reference, investor, price, targetReturn){
  // Only an explicit hurdle overrides both routes. The binding hurdle is
  // presentation data and must never feed back into the other route.
  const input=targetReturn==null?reference.input:{...reference.input,targetReturn};
  const ceiling=valueAcquisition(input,investor);
  const target=ceiling.targetReturn??Math.max(...(ceiling.audit||[]).map(a=>a.target));
  if(!Number.isFinite(target))return null;
  const first=input.scenarios.find(s=>s.operates);
  const annual=taxSchedule(input,nominalAnnual(input,first),first,price).annual;
  const operating=annual.map(y=>y.secured+y.renewal+y.merchant-y.opex-y.capex-y.tax);
  // The end-of-life site value is a second hold return beside the headline, never inside it.
  const siteValuePerMW=reference.siteValuePerMW??null;
  return {...reference,input,investor,ceiling,targetReturn:target,
    atPrice:returnAtAcquisitionPrice(input,investor,price),
    holdReturn:returnAtAcquisitionPrice(input,investor,price,{route:'hold'}),
    holdReturnWithSite:siteValuePerMW>0?returnAtAcquisitionPrice({...input,siteValuePerMW},investor,price,{route:'hold'}):null,
    saleReturn:returnAtAcquisitionPrice(input,investor,price,{route:'sale'}),
    npv:acquisitionHeadroom(input,investor,price),
    levered:leveredReturn(input,investor,price,{buildBudget:reference.assumptions.buildBudget,terms:reference.assumptions.terms}),
    annual,operating,price,codMonths:reference.assumptions.codYears*12,
    qualifiedMonths:reference.assumptions.codYears*12+(input.revenueQualificationMonths??0)};
}
export function referenceInvestment(market, investor, play, values={}){
  const chosen=play||{route:baseStrategy(market),hours:market.comparison.archetype.durationHours};
  const stage=values.stage||INVESTMENT_STAGE;
  const options={play:chosen,strategyId:chosen.route,economicLifeYears:values.lifeYears??INVESTMENT_LIFE,
    operatingAgeYears:0,debt:null,runOptions:pricingOptions(market,chosen),
    economicOverrides:values.economicOverrides,
    ...(values.capitalSupportPerMW == null ? {} : {capitalSupportPerMW:values.capitalSupportPerMW}),
    ...(values.additionalReserveNetPerMW == null ? {} : {additionalReserveNetPerMW:values.additionalReserveNetPerMW}),
    ...(values.usSupply==null?{}:{usSupply:values.usSupply}),
    ...(values.baselineMonths==null?{}:{monthsToOperation:values.baselineMonths})};
  const reference=publicReferenceInputs(market,stage,options).find(c=>c.key==='base');
  if(!reference)return null;
  reference.input.revenueQualificationMonths=values.baselineQualificationMonths??0;
  const result=evaluateInvestment(reference,investor,values.purchasePricePerMW??0,
    values.targetPercent==null?undefined:values.targetPercent/100);
  return result?{result,options,target:result.targetReturn,play:chosen,stage}:null;
}
export function fundingMetrics(reference) {
  const { input, price } = reference;
  const cod = reference.codMonths / 12;
  const flows = acquisitionCashFlows(input, reference.investor || 'infraFund', 'hold', price).flows;
  const dated = new Map();
  for (const f of flows.filter(f => f.at <= cod)) dated.set(f.at, (dated.get(f.at) || 0) + f.amount);
  let cumulative = 0, peak = 0;
  for (const [, amount] of [...dated].sort((a,b) => a[0] - b[0])) { cumulative += amount; peak = Math.max(peak, -cumulative); }
  return { peakEquityPerMW:peak, purchasePricePerMW:price,
    maxPricePerMW:reference.ceiling?.status === 'priced' ? reference.ceiling.pricePerMW : null,
    npv:reference.npv, inflationRate:input.inflationRate, securedIndexation:input.securedIndexation };
}
export function investmentMetrics(reference, { debtBreakdown = false } = {}){
  if(!reference)return null;
  const {input,annual,targetReturn}=reference,y=annual[0],gross=y.secured+y.renewal+y.merchant;
  const fx=input.fxToUSD;
  const holdIRR=reference.holdReturn?.annualReturn??null,lev=reference.levered;
  const leveredIRR=lev?.annualReturn??null;
  // The binding purchase ceiling can belong to the exit route. Each IRR
  // must be tested against its own cash-flow horizon, including explicit overrides.
  const audit=reference.ceiling.audit || [];
  const holdTarget=audit.find(r=>r.route==='hold')?.target ?? targetReturn;
  const saleTarget=audit.find(r=>r.route==='sale')?.target ?? null;
  const government=RATE_SNAPSHOT[input.currency]?.rate;
  const investorStage=REFERENCE_PREMIUM[reference.investor]?.[input.stage];
  return {...fundingMetrics(reference),irr:reference.atPrice?.annualReturn??null,holdIRR,
    holdIRRWithSite:reference.holdReturnWithSite?.annualReturn??null,
    siteValuePerMW:reference.siteValuePerMW??null,
    holdTarget,saleTarget,
    targetBuildUp:{government,investorStage,merchant:holdTarget-government-investorStage},
    ...(debtBreakdown ? {strategyId:input.strategyId,contract:reference.assumptions.terms,
      fixedRevenueEvidence:reference.fixedRevenueEvidence,
      contractConfirmed:reference.assumptions.contractConfirmed,
      inflationPath:input.inflationPath,capitalGrantPerMW:reference.assumptions.terms?.grantPerMW,
      revenueSupport:input.revenueSupport,capitalSupportPerMW:reference.assumptions.capitalSupportPerMW} : {}),
    saleIRR:reference.saleReturn?.annualReturn??null,route:reference.atPrice?.route??null,
    leveredIRR,leverage:lev?{gearing:lev.gearing,loanPerMW:lev.loanPerMW,contractedDSCR:lev.contractedDSCR,
      merchantDSCR:lev.merchantDSCR,legalYears:lev.legalYears,notionalYears:lev.notionalYears,rate:lev.rate,
      minCover:lev.minCover,balloonShare:lev.balloonShare,capBinds:lev.capBinds,fee:lev.fee,reserve:lev.reserve,
      ...(debtBreakdown ? { contributions:lev.contributions,capacityPerMW:lev.capacityPerMW,capShare:lev.capShare,coverByYear:lev.coverByYear } : {})}:null,
    test:targetTest(holdIRR,leveredIRR,holdTarget),
    usSupply:reference.assumptions.usSupply??null,
    currency:input.currency,fxToUSD:fx,powerMW:input.powerMW,hours:input.durationHours,
    capexPerMW:reference.assumptions.buildBudget,capexPerMWh:reference.assumptions.buildBudget/input.durationHours,
    capexTotal:reference.assumptions.buildBudget*input.powerMW,
    rtbMonths:reference.codMonths,qualifiedMonths:reference.qualifiedMonths,
    lifeYears:input.annual.length,stage:input.stage,targetReturn,
    secured:gross>0?y.secured/gross:0,securedYears:input.contractYears,
    bridge:{fixed:y.secured*fx,renewal:y.renewal*fx,trading:y.merchant*fx,service:0,
      operating:(y.opex+y.capex)*fx,tax:y.tax*fx,net:reference.operating[0]*fx,gross:gross*fx},
    operatingUSD:reference.operating.map(v=>v*fx)};
}
