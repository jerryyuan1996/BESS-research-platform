import { baseStrategy, supportedStrategies } from '../comparison/strategies.js';
import { designRunOptions } from '../comparison/designFit.js';
import { DEBT_RANGES, labFieldsFor } from '../comparison/ranges.js';
import { EXIT_YEARS } from '../comparison/assumptions.js';
import { projectEvidenceStatus } from '../comparison/projectEvidence.js';
import { incomeOptions } from '../acquisition/scenarios.js';
import { publicReviewCases } from '../acquisition/reviewCases.js';

// Allowlist economic inputs. A future document, confirmation or offer field
// must never start travelling into a copy simply because someone added it.
const amounts = [
  'contractIncomePerMW','cisFloorPerMW','cisCeilingPerMW','cisPaymentCapPerMW',
  'decommissioningPerMW','siteValuePerMW','fixedFeesPerMW','initialWorksPerMW',
  'inheritedTaxBasisPerMW','remainingBuildPerMW','unfixedConstructionPerMW',
  'saleTaxBasisPerMW','capitalSupportPerMW','eligibleTaxCreditBasisPerMW',
  'developmentPerMW','failureSpendPerMW','failureRefundPerMW',
];
const limits = {
  ...Object.fromEntries(amounts.map(key=>[key,[0,1e12]])),
  existingNetDebtPerMW:[-1e12,1e12], economicLifeYears:[1,35,true], operatingAgeYears:[0,34,true],
  contractTenorYears:[1,35,true], depreciationYears:[1,40,true], inflationPercent:[0,20],
  taxPercent:[0,100], saleTaxPercent:[0,100], targetPercent:[0,100], monthsToOperation:[0,240],
  supportLagMonths:[0,120], onTimePercent:[0,100], delayedPercent:[0,100], delayMonths:[0,240], refundMonths:[0,240],
};
const personalFormat = 'brp-personal-scenario/1';
const check = valid => { if (!valid) throw new Error('Invalid personal scenario'); };
const inRange = (value,[min,max,integer]) =>
  Number.isFinite(value) && value>=min && value<=max && (!integer || Number.isInteger(value));

function readEconomics(market, form, personal) {
  const out = {};
  if(form.floorTrialPercent!=null){
    check(Number.isFinite(form.floorTrialPercent)&&form.floorTrialPercent>-100);
    out.floorTrialPercent=form.floorTrialPercent;
  }
  if(form.floorTrialMW!=null){
    check(Number.isFinite(form.floorTrialMW)&&form.floorTrialMW>0);
    out.floorTrialMW=form.floorTrialMW;
  }
  const numeric = personal ? {...limits,purchasePricePerMW:[0,1e12]} : limits;
  for (const [key,range] of Object.entries(numeric)) {
    if (form[key] == null) continue;
    check(inRange(form[key],range));
    out[key] = form[key];
  }
  const options = {
    stage:['ready-to-build','operating'], returnRoute:['hold','sale','conservative'],
    usSupply:['non-feoc','chinese','as-entered'], transactionType:['asset','share'],
    incomeScenario:incomeOptions(market).map(o=>o.id),
    reviewId:['',...publicReviewCases(market).map(c=>c.id)],
  };
  for (const [key,allowed] of Object.entries(options)) {
    if (form[key] == null) continue;
    check(allowed.includes(form[key]));
    out[key] = form[key];
  }
  if (form.play) {
    const {route,hours,grantPct} = form.play;
    check(supportedStrategies(market).some(s=>s.id===route) && inRange(hours,[0.1,48]));
    check(grantPct==null || inRange(grantPct,[0,100]));
    out.play = {route,hours,...(grantPct==null?{}:{grantPct})};
    out.runOptions = designRunOptions(market,route,hours);
  }
  if (typeof form.useDebt==='boolean') out.useDebt = form.useDebt;
  if (personal) {
    if (typeof form.source==='string') out.source = form.source;
    if (typeof form.contractConfirmed==='boolean') out.contractConfirmed=form.contractConfirmed;
    if (typeof form.conditionsMet==='boolean') out.conditionsMet=form.conditionsMet;
  }
  return out;
}

function readOverrides(source, fields) {
  const valid = new Map(fields.map(f=>[f.key,f.range]));
  const overrides = {};
  for (const [key,value] of Object.entries(source || {})) {
    const range=valid.get(key);
    check(range && inRange(value,[range.min,range.max]));
    overrides[key]=value;
  }
  return overrides;
}

// Per-tab memory only. Neither URLs nor shared preferences are a persistence layer.
export function scenarioSession(market, defaultExitYear, selection) {
  const list = [];
  let current;
  function blank() {
    return {scenarioId:crypto.randomUUID(), strategyId:baseStrategy(market), exitYear:defaultExitYear,
      overrides:{}, debt:{}, levered:false, hurdle:null, evidence:{},
      acquisition:{stage:'ready-to-build',useDebt:true,...structuredClone(market.comparison.acquisition || {})}};
  }
  function add(initial = {}) {
    current = Object.assign(blank(),initial);
    list.push(current);
    return current;
  }
  function select(id) {
    const item=list.find(s=>s.scenarioId===id);
    check(item);
    current=item;
  }
  function clear() {
    const i=list.indexOf(current);
    current=blank();
    list[i]=current;
  }
  function copy() {
    const {strategyId,exitYear,overrides,debt,levered,hurdle,acquisition} = current;
    return add({strategyId,exitYear,overrides:{...overrides},debt:{...debt},levered,hurdle,
      acquisition:readEconomics(market,acquisition,false)});
  }
  function openPlay(row) {
    const {play,stage,runOptions}=row;
    add();
    current.strategyId=play.route;
    Object.assign(current.acquisition,{play,stage,runOptions,incomeScenario:play.route});
  }
  function restore(record) {
    const {inputs,legacy} = readPersonalScenario(market,record);
    const {strategyId,exitYear,levered,hurdle} = inputs;
    check(strategyId==null || supportedStrategies(market).some(s=>s.id===strategyId));
    check(exitYear==null || EXIT_YEARS.includes(exitYear));
    check(hurdle==null || inRange(hurdle,[0,100]));
    const form = readEconomics(market,inputs.acquisition||{},true);
    const overrides = readOverrides(inputs.overrides,labFieldsFor(market));
    const debt = readOverrides(inputs.debt,Object.entries(DEBT_RANGES).map(([key,range])=>({key,range})));
    const evidence = Object.fromEntries(projectEvidenceStatus(inputs.evidence)
      .map(({id,status,sourceRef})=>[id,{status,sourceRef}]));
    // Always restore into a fresh ID, even when opening one's own case twice.
    const restored=add({overrides,debt,evidence,levered:levered===true,hurdle:hurdle??null,legacy});
    if (strategyId) restored.strategyId=strategyId;
    if (exitYear) restored.exitYear=exitYear;
    Object.assign(restored.acquisition,form);
  }
  if (selection) openPlay(selection);
  else add();
  return {list, get current(){return current;}, select, clear, copy, add:()=>add(), openPlay, restore};
}

// The public reference engine uses a zero floor to draw ranges. In personal
// files an unsuccessful solve has no ceiling. Preserve actual floor-test NPVs.
export function acquisitionOutcome(result, reason, form = {}) {
  const base=result.referenceCases?.find(c=>c.key==='base') || result;
  const missing=result.missing || [];
  if(result.status!=='incomplete') reason=null;
  else if(!reason && form.stage==='operating' && (form.operatingAgeYears!=null || form.economicLifeYears!=null)
    && missing.includes('remaining operating cash flows')) reason='operating age must be below economic life';
  const conflict = typeof reason==='string' || missing.some(k=>['scenario probabilities','remaining life beyond planned sale',
    'operating acquisition starts at closing','debt-free pre-operation closing'].includes(k));
  const status=conflict?'constraint-conflict':base.status==='priced'?'priced':
    base.status==='no-positive-price'?'no-positive-price':'incomplete';
  const gaps=(base.audit||[]).filter(a=>Number.isFinite(a.npvAtFloor)).map(a=>Math.max(0,-a.npvAtFloor));
  return {status,pricePerMW:status==='priced'?base.pricePerMW:null,
    missing:reason?[Array.isArray(reason)?reason[0]:reason]:missing,
    costGapPVPerMW:base.costGapPVPerMW??(gaps.length?Math.max(...gaps):null)};
}

// Keep the v3 analysis fields, including real zero-price stress tests. The
// seller's asking price (which may itself be zero) and failed ceilings are separate.
export function acquisitionExportResult(result, outcome) {
  const saved=structuredClone(result);
  const priceBasis=saved.quotedPricePerMW==null?'zero-price-sensitivity':'seller-asking-price';
  for(const c of saved.referenceCases || []) {
    if(c.status!=='priced')c.pricePerMW=null;
    if(c.atPrice)c.atPrice.priceBasis=priceBasis;
    if(c.diagnostics)c.diagnostics.priceBasis=priceBasis;
  }
  if(saved.referenceCases?.some(c=>c.status!=='priced')){
    saved.priceRangePerMW=[null,saved.priceRangePerMW[1]||null];
    saved.pricePerMW=null;
  }
  if(outcome.status!=='priced')saved.pricePerMW=null;
  return saved;
}

export function personalRecord(marketId, scenario, outcome) {
  return structuredClone({format:personalFormat,personal:true,marketId,savedAt:new Date().toISOString(),
    scenarioId:scenario.scenarioId,inputs:scenario,outcome});
}

export function downloadJson(data,name) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

// Earlier exports store resolved results rather than complete form state.
// Recover known user fields only. Never accept a file's model or executable options.
export function readPersonalScenario(market, record) {
  const id=market.manifest.id;
  if (record.format!=null) {
    check(record.format===personalFormat && record.marketId===id && record.personal===true &&
      record.inputs?.acquisition && record.inputs.strategyId && record.inputs.exitYear);
    return {inputs:record.inputs,legacy:false};
  }
  if (record.schemaVersion===1 && record.marketId===id && record.snapshot && record.result) {
    const {strategyId,exitYear,overrides,conventions,projectEvidence=[],entryPrice} = record;
    const debt=Object.fromEntries(Object.keys(DEBT_RANGES).filter(k=>conventions?.[k]!=null).map(k=>[k,conventions[k]]));
    return {legacy:true,inputs:{strategyId,exitYear,overrides,debt,levered:!!conventions,
      hurdle:entryPrice?.hurdle==null?null:entryPrice.hurdle*100,
      evidence:Object.fromEntries(projectEvidence.map(e=>[e.id,e]))}};
  }
  check(record.version===3 && record.kind==='acquisition-case' && record.market===id && record.input && record.result);
  if (record.personalScenario) {
    check(record.personalScenario.format===personalFormat);
    return readPersonalScenario(market,record.personalScenario);
  }
  const {input,result,reviewId}=record;
  return {legacy:true,inputs:{acquisition:{stage:input.stage,reviewId,incomeScenario:input.commercialScenario,
    economicLifeYears:input.economicLifeYears,operatingAgeYears:input.operatingAgeYears,
    purchasePricePerMW:result.quotedPricePerMW,targetPercent:input.targetReturn==null?null:input.targetReturn*100,
    useDebt:input.stage==='operating'?!!input.debt:true}}};
}
