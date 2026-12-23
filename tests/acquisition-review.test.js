import test from 'node:test';
import assert from 'node:assert/strict';
import { byId } from '../src/markets/registry.js';
import { referenceInputs, marketAcquisitionReference } from '../src/acquisition/reference.js';
import { acquisitionHeadroom, valueAcquisition } from '../src/acquisition/valuation.js';
import { workableTerms } from '../src/acquisition/workableTerms.js';
import { reviewCases } from '../src/acquisition/reviewCases.js';
import { referenceInvestment, investmentMetrics } from '../src/opportunities/investment.js';
import { newStorageFactor } from '../src/markets/it/data/capacityFactors.js';
import { capacityJump } from '../src/markets/fi/story/data.js';

const stage='ready-to-build', fund='infraFund';
const close=(actual,expected,eps=1e-6)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<eps,actual+' vs '+expected);
const scenario=(id,key)=>reviewCases(byId(id)).find(c=>c.id===key).inputs;
function price(id,key,overrides={}){
  const inputs={...scenario(id,key),...overrides,includeRouteAudit:true};
  const r=marketAcquisitionReference(byId(id),stage,fund,inputs);
  return r.referenceCases.find(c=>c.key==='base');
}
const profile=(id,key)=>referenceInputs(byId(id),stage,scenario(id,key)).find(c=>c.key==='base').input;

test('the independent ceiling survives a switch from sale to hold in Germany',()=>{
  const m=byId('de');
  const run=(toll,extra={})=>referenceInvestment(m,fund,{route:'toll',hours:4},
    // At 36 months hold now binds for every positive price. At 30 months
    // both routes can still bind without assuming any inertia contract.
    {baselineMonths:30,economicOverrides:{toll},...extra}).result;
  assert.equal(run(152099).ceiling.status,'no-positive-price');
  assert.ok(run(152100).ceiling.pricePerMW>0);
  const low=run(156000), high=run(160000);
  assert.equal(low.ceiling.route,'sale');
  assert.equal(high.ceiling.route,'hold');
  close(high.ceiling.pricePerMW,23853.435,.01);
  assert.ok(high.ceiling.pricePerMW>low.ceiling.pricePerMW);
  assert.notEqual(high.ceiling.audit[0].target,high.ceiling.audit[1].target);
  assert.ok(high.input.targetReturn==null);
  const paid=run(160000,{purchasePricePerMW:high.ceiling.pricePerMW});
  close(paid.npv,0,.001);
  close(paid.holdReturn.annualReturn,high.ceiling.targetReturn);
  const override=run(160000,{targetPercent:9});
  assert.equal(override.ceiling.status,'no-positive-price');
  for(const a of override.ceiling.audit)close(a.target,.09);
  close(override.holdReturn.annualReturn,high.holdReturn.annualReturn);
  close(investmentMetrics(high).targetReturn,high.ceiling.targetReturn);
});

test('review scenarios reconcile to the same model, keep assumptions separate and never mutate the market',()=>{
  for (const id of ['it','fi','wa','de']){
    const orig=JSON.stringify(byId(id).comparison),cases=reviewCases(byId(id));
    assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
    for (const c of cases){
      assert.ok(c.label.every(Boolean)&&c.note.every(Boolean));
      const r=price(id,c.id),diag=r.diagnostics;
      assert.equal(diag.routes.length,2);
      assert.ok(diag.routes.every(q=>Number.isFinite(q.irr)&&Number.isFinite(q.npv)));
      if(r.status==='priced'){
        assert.equal(r.pricePerMW,Math.min(...diag.routes.map(q=>q.pricePerMW)));
        close(acquisitionHeadroom(profile(id,c.id),fund,r.pricePerMW),0,.001);
      }else assert.ok(diag.routes.some(q=>q.pricePerMW===null&&q.npv<=0));
    }
    assert.equal(JSON.stringify(byId(id).comparison),orig);
  }
  assert.deepEqual(reviewCases(byId('gb')),[]);
  close(price('de','toll-160000-5').pricePerMW,7849.108,.01);
  assert.equal(price('de','toll-140000-5').status,'no-positive-price');
});

test('capacity contracts require the delivery cohort and the exact Italian zone',()=>{
  assert.equal(newStorageFactor('unknown',4),null);
  assert.equal(newStorageFactor('south',3.5),null);
  close(price('it','legacy').pricePerMW,45438.31,.01);
  close(profile('it','south').annual[0].secured,7938);
  close(profile('it','north').annual[0].secured,23560);
  close(profile('it','unawarded').annual[0].secured,0);
  const d=price('it','north-fee').diagnostics.routes;
  assert.ok(d[0].pricePerMW>0 && d[1].pricePerMW===null);
  assert.equal(price('it','north').status,'no-positive-price');
});

test('Finland separates annual and hourly revenue, including the floor settlement',()=>{
  const baseline=price('fi','floor'),hourly=price('fi','hourly'),none=price('fi','no-reserves');
  close(baseline.pricePerMW,116323.56,.01);
  close(baseline.diagnostics.fixed/baseline.diagnostics.gross,.399754,.00001);
  close(hourly.pricePerMW,24128.52,.01);
  assert.equal(none.status,'no-positive-price');
  close(none.diagnostics.routes[0].irr,.07811724);
  close(none.diagnostics.routes[1].irr,.05538597);
  close(none.diagnostics.fixed,baseline.diagnostics.fixed);
  assert.equal(none.assumptions.additionalReserveNetPerMW,0);
  const list=[{v:2100},{v:34000},{v:2300}];
  assert.equal(capacityJump(list),list[1]);assert.equal(list.length,3);
  assert.equal(capacityJump([{v:2200},{v:2299}]),null);
});

test('10-year commitment replaces the annual quantity factor once and leaves the tail intact',()=>{
  const base=profile('wa','term-10'), fixed=profile('wa','fixed'),annual=profile('wa','annual');
  const unit=base.annual[0].secured;
  for(let i=0;i<10;i++){
    close(fixed.annual[i].secured,unit*8*.98**9/7.5);
    close(annual.annual[i].secured,unit*Math.min(1,8*.98**i/7.5));
    close(fixed.annual[i].merchant,base.annual[i].merchant);
    close(fixed.annual[i].opex,base.annual[i].opex);
  }
  assert.deepEqual(fixed.annual.slice(10),base.annual.slice(10));
  close(price('wa','fixed').pricePerMW,343317.99,.01);
  assert.equal(price('wa','term-1').status,'no-positive-price');
});

test('manual rates reprice each route without changing seller-price IRRs or the project baseline',()=>{
  for(const [id,key] of [['de','toll-140000-5'],['it','legacy'],['fi','floor'],['wa','fixed']]){
    const input=profile(id,key), original=JSON.stringify(input);
    const results=[.05,.06,.1025,1].map(targetReturn=>price(id,key,{targetReturn,purchasePricePerMW:50000}));
    assert.ok(results[0].pricePerMW>results[1].pricePerMW);
    assert.ok(results[1].pricePerMW>=results[2].pricePerMW);
    assert.equal(results.at(-1).status,'no-positive-price');
    for(const [j,v] of results.entries())for(const [i,path] of v.diagnostics.routes.entries()){
      close(path.irr,results[0].diagnostics.routes[i].irr);
      close(path.target,[.05,.06,.1025,1][j]);
    }
    assert.equal(JSON.stringify(input),original);
    assert.equal(valueAcquisition({...input,targetReturn:-.01},fund).status,'incomplete');
  }
});

test('the delay and construction checks respect automatic and manual hurdle choices',()=>{
  const market=byId('de');
  for (const targetReturn of [undefined,.0725]){
    const opts={...scenario('de','toll-160000-5'),targetReturn};
    const terms=workableTerms(market,stage,fund,opts);
    for(const delay of terms.delays){
      const delayed=price('de','toll-160000-5',{targetReturn,monthsToOperation:opts.monthsToOperation+delay.months});
      close(delay.pricePerMW,delayed.pricePerMW,.01);
    }
    const atBudget=referenceInputs(market,stage,{...opts,remainingBuildPerMW:terms.maxBuild,unfixedConstructionPerMW:0}).find(c=>c.key==='base');
    close(acquisitionHeadroom(atBudget.input,fund,0),0,.02);
  }
});
