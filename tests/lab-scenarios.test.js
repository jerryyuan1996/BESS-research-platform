import test from 'node:test';
import assert from 'node:assert/strict';
import { byId } from '../src/markets/registry.js';
import { createCaseRecord, replayCaseRecord } from '../src/comparison/caseRecord.js';
import { openProjectGates } from '../src/comparison/projectEvidence.js';
import { DEBT_CONVENTIONS } from '../src/economics/projectDebt.js';
import { publicReferenceInputs, publicAcquisitionReference } from '../src/acquisition/reference.js';
import { scenarioSession, personalRecord, acquisitionOutcome, acquisitionExportResult } from '../src/home/labScenarios.js';

const fi=byId('fi'), stage='ready-to-build', buyer='infraFund';
const roundTrip=object=>JSON.parse(JSON.stringify(object));

test('three cases in one market isolate assumptions, confirmations, sources, financing and evidence',()=>{
  const before=JSON.stringify(fi.comparison);
  const session=scenarioSession(fi,5);
  const a=session.current;
  Object.assign(a,{levered:true,hurdle:12,exitYear:7});
  a.overrides.merchGross=75000;
  a.evidence.connection={status:'provided',sourceRef:'synthetic-A'};
  a.evidence.land={status:'not-applicable',sourceRef:'synthetic reason'};
  Object.assign(a.acquisition,{contractIncomePerMW:50000,purchasePricePerMW:18000,
    contractConfirmed:true,conditionsMet:true,source:'A',sources:['synthetic'],futureAttachment:'never copy'});
  const saved=personalRecord('fi',a,{status:'incomplete',pricePerMW:null});
  const b=session.copy();
  assert.equal(b.levered,true);
  assert.equal(b.hurdle,12);
  assert.equal(b.acquisition.contractIncomePerMW,50000);
  for(const field of ['purchasePricePerMW','contractConfirmed','conditionsMet','source','sources','futureAttachment'])
    assert.equal(b.acquisition[field],undefined);
  b.overrides.merchGross=78000;
  b.acquisition.contractIncomePerMW=10000;
  const c=session.add();
  assert.equal(new Set([a,b,c].map(s=>s.scenarioId)).size,3);
  assert.equal(c.hurdle,null);
  assert.equal(c.exitYear,5);
  assert.equal(c.levered,false);
  assert.deepEqual(c.overrides,{});
  assert.equal(c.acquisition.contractIncomePerMW,undefined);
  for(const s of [b,c])assert.equal(openProjectGates(s.evidence).length,10);
  session.select(a.scenarioId);
  assert.equal(session.current,a);
  assert.equal(openProjectGates(a.evidence).length,8);
  assert.deepEqual(a,saved.inputs);
  session.clear();
  assert.equal(openProjectGates(session.current.evidence).length,10);
  assert.equal(session.current.acquisition.purchasePricePerMW,undefined);
  session.restore(roundTrip(saved));
  assert.notEqual(session.current.scenarioId,a.scenarioId);
  assert.equal(session.current.acquisition.purchasePricePerMW,18000);
  assert.equal(openProjectGates(session.current.evidence).length,8);
  assert.equal(session.current.acquisition.futureAttachment,undefined);
  assert.equal(JSON.stringify(fi.comparison),before);
});

test('unknown prices stay null and the saved outcome identifies a gap or required inputs',()=>{
  const reference=opts=>publicAcquisitionReference(fi,stage,buyer,opts);
  const positive=acquisitionOutcome(reference({}));
  assert.equal(positive.status,'priced');
  assert.ok(positive.pricePerMW>0);
  const failed=reference({targetReturn:.60});
  const unpriced=acquisitionOutcome(failed);
  assert.equal(unpriced.status,'no-positive-price');
  assert.equal(unpriced.pricePerMW,null);
  assert.ok(unpriced.costGapPVPerMW>0);
  assert.equal(failed.referenceCases.find(c=>c.key==='base').pricePerMW,0);
  const conflict=acquisitionOutcome(reference({economicLifeYears:3}));
  assert.equal(conflict.status,'constraint-conflict');
  assert.equal(conflict.pricePerMW,null);
  assert.ok(conflict.missing.includes('remaining life beyond planned sale'));
  const incomplete=acquisitionOutcome({status:'incomplete',missing:['cash-flow currency']});
  assert.equal(incomplete.status,'incomplete');
  assert.equal(incomplete.pricePerMW,null);
  assert.deepEqual(incomplete.missing,['cash-flow currency']);
  const cis=acquisitionOutcome({status:'incomplete',missing:['reference model']},'CIS floor must not exceed ceiling; caps must be nonnegative');
  assert.equal(cis.status,'constraint-conflict');
  assert.match(cis.missing[0],/CIS/);
  const session=scenarioSession(fi,5);
  session.current.acquisition.economicLifeYears=3;
  const saved=roundTrip(personalRecord('fi',session.current,conflict));
  session.add();
  session.restore(saved);
  assert.deepEqual(acquisitionOutcome(reference(session.current.acquisition)),conflict);
});

test('v3 distinguishes a zero-price sensitivity from a seller explicitly asking zero',()=>{
  for(const purchasePricePerMW of [undefined,0,20000]){
    const result=publicAcquisitionReference(fi,stage,buyer,{purchasePricePerMW,targetReturn:.60,includeRouteAudit:true});
    const before=structuredClone(result);
    const saved=roundTrip(acquisitionExportResult(result,acquisitionOutcome(result)));
    assert.deepEqual(result,before);
    assert.equal(saved.pricePerMW,null);
    assert.equal(saved.quotedPricePerMW,purchasePricePerMW??null);
    const basis=purchasePricePerMW==null?'zero-price-sensitivity':'seller-asking-price';
    const base=saved.referenceCases.find(c=>c.key==='base');
    assert.equal(base.pricePerMW,null);
    assert.equal(base.atPrice.priceBasis,basis);
    assert.equal(base.atPrice.pricePerMW,purchasePricePerMW??0);
    assert.equal(base.diagnostics.priceBasis,basis);
    assert.equal(base.diagnostics.price,purchasePricePerMW??0);
    assert.ok(base.costGapPVPerMW>0);
  }
});

test('an exhausted operating life can be saved and reopened even when one operand was a default',()=>{
  for(const fields of [{economicLifeYears:8,operatingAgeYears:10},{economicLifeYears:1},{operatingAgeYears:33}]) {
    const session=scenarioSession(fi,5);
    const form=Object.assign(session.current.acquisition,{stage:'operating'},fields);
    const result=publicAcquisitionReference(fi,form.stage,buyer,form);
    const outcome=acquisitionOutcome(result,null,form);
    assert.equal(outcome.status,'constraint-conflict');
    assert.deepEqual(outcome.missing,['operating age must be below economic life']);
    assert.equal(acquisitionExportResult(result,outcome).pricePerMW,null);
    session.restore(roundTrip(personalRecord('fi',session.current,outcome)));
    const reopened=session.current.acquisition;
    assert.deepEqual(acquisitionOutcome(publicAcquisitionReference(fi,reopened.stage,buyer,reopened),null,reopened),outcome);
  }
});

test('a fresh design opens separately and survives copy or restore without borrowing project-specific inputs',()=>{
  const session=scenarioSession(fi,5);
  const prior=session.current;
  prior.acquisition.purchasePricePerMW=30000;
  session.openPlay({stage,play:{route:'toll',hours:2},runOptions:{}});
  const form=session.current.acquisition;
  assert.equal(form.purchasePricePerMW,undefined);
  Object.assign(form,{floorTrialPercent:2.5,floorTrialMW:16,conditionsMet:true});
  const record=personalRecord('fi',session.current,{});
  const copy=session.copy();
  assert.equal(copy.acquisition.conditionsMet,undefined);
  assert.equal(copy.acquisition.floorTrialPercent,2.5);
  assert.equal(copy.acquisition.floorTrialMW,16);
  assert.notEqual(copy.acquisition.play,form.play);
  session.restore(roundTrip(record));
  assert.deepEqual(session.current.acquisition,form);
  session.select(prior.scenarioId);
  assert.equal(session.current.acquisition.purchasePricePerMW,30000);
});

test('investment v1 and acquisition v3 files remain readable without mutating their historical results',()=>{
  const session=scenarioSession(fi,5);
  const investment=roundTrip(createCaseRecord({market:fi,strategyId:'toll',exitYear:10,conventions:DEBT_CONVENTIONS,
    projectEvidence:{connection:{status:'provided',sourceRef:'synthetic'}}}));
  const acquisition=roundTrip({kind:'acquisition-case',version:3,market:'fi',investor:buyer,
    input:publicReferenceInputs(fi,stage,{}).find(c=>c.key==='base').input,
    result:publicAcquisitionReference(fi,stage,buyer,{purchasePricePerMW:20000})});
  const before=JSON.stringify([investment,acquisition]);
  session.restore(investment);
  assert.equal(session.current.legacy,true);
  assert.equal(session.current.exitYear,10);
  assert.equal(session.current.levered,true);
  assert.equal(openProjectGates(session.current.evidence).length,9);
  assert.deepEqual(roundTrip(replayCaseRecord(investment)).result,investment.result);
  session.restore(acquisition);
  assert.equal(session.current.legacy,true);
  assert.equal(session.current.acquisition.purchasePricePerMW,20000);
  assert.equal(openProjectGates(session.current.evidence).length,10);
  assert.equal(JSON.stringify([investment,acquisition]),before);
});

test('invalid, mismatched and out-of-band imports leave the selected case untouched',()=>{
  const session=scenarioSession(fi,5);
  const original=session.current;
  const saved=personalRecord('fi',original,{});
  for(const bad of [{},{...saved,marketId:'wa'},{...saved,format:'unsupported'},
    {...saved,inputs:{...saved.inputs,overrides:{merchGross:1e15}}},
    {...saved,inputs:{...saved.inputs,debt:{dscr:1}}},
    {...saved,inputs:{...saved.inputs,acquisition:{economicLifeYears:5000}}}])
    assert.throws(()=>session.restore(bad));
  assert.equal(session.current,original);
  assert.equal(session.list.length,1);
});
