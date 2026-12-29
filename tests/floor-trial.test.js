import { test } from 'node:test';
import assert from 'node:assert/strict';
import { floorTrial } from '../src/acquisition/floorTrial.js';
import { nominalAnnual } from '../src/acquisition/cashflows.js';
import { publicReferenceInputs } from '../src/acquisition/reference.js';
import { byId } from '../src/markets/registry.js';

const input = {
  powerMW:50, durationHours:2, currency:'EUR', fxToUSD:1.08,
  revenueSupport:{type:'floor', floor:42640, assumed:true, years:7},
  cashFlowBasis:'real', inflationRate:.025, securedIndexation:'indexed',
  annual:Array.from({length:9},()=>({secured:42640, renewal:0, merchant:0, opex:100, supportEligibleRevenue:0})),
};
const cod = { operates:true, codYears:0 };
const fx = { asOf:'2026-12-24', rates:{EUR:1.08}, source:'test' };
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);

test('fixed annual cash stays identical and the optional escalator starts at the second anniversary year', () => {
  const original = structuredClone(input);
  const fixed = nominalAnnual(input,cod);
  const flat = floorTrial(input,cod);
  const trial = floorTrial(input,cod,{rate:.025,contractedMW:25,fx});
  assert.equal(trial.rows.length,7);
  assert.equal(trial.rows[0].floorPerMW,42640);
  close(trial.rows[1].trialTopUpPerMW,43706);
  close(trial.rows[1].trialRevenuePerMW,43706);
  close(trial.rows[1].deltaPerMW,1066);
  close(trial.rows[1].projectFloor,43706*50);
  close(trial.rows[1].projectFloorUSD,43706*50*1.08);
  close(trial.rows[1].floorPerContractedMW,43706*2);
  close(trial.rows[1].floorPerInstalledMWh,43706/2);
  assert.equal(flat.rows[0].floorPerContractedMW,null);
  assert.equal(flat.rows[0].projectFloorUSD,null);
  for(const [i,r] of flat.rows.entries()){
    assert.equal(fixed[i].secured,42640);
    assert.equal(r.trialRevenuePerMW,42640);
    assert.equal(r.opexPerMW,trial.rows[i].opexPerMW);
    assert.equal(r.originalRevenuePerMW,trial.rows[i].originalRevenuePerMW);
  }
  assert.deepEqual(input,original);
  assert.deepEqual(nominalAnnual(input,cod),fixed);
});

test('closing offset only changes independently indexed revenues and costs, never the first step', () => {
  const half = {...cod,codYears:.5};
  const current = {...input, annual:input.annual.map(y=>({...y,supportEligibleRevenue:50000}))};
  const trial = floorTrial(current,half,{rate:.025});
  close(trial.rows[0].opexPerMW,100*1.025**1.5);
  close(trial.rows[0].eligiblePerMW,50000*1.025**1.5);
  assert.equal(trial.rows[0].trialTopUpPerMW,0);
  close(trial.rows[1].floorPerMW,43706);
  assert.equal(trial.rows[1].deltaPerMW,0);
  const last = floorTrial({...input,operatingAgeYears:6},cod,{rate:.025});
  assert.equal(last.rows.length,1);
  close(last.rows[0].floorPerMW,42640*1.025**6);
  assert.equal(floorTrial({...input,operatingAgeYears:7},cod),null);
  assert.throws(()=>floorTrial(input,cod,{contractedMW:51}),/inputs/);
  assert.throws(()=>floorTrial(input,cod,{rate:-1}),/inputs/);
});

test('CIS keeps the support share, ceiling and payment cap. Qualification affects cash only',()=>{
  const cis = {...input,revenueQualificationMonths:18,
    revenueSupport:{type:'cis',floor:42640,ceiling:60000,paymentCap:39000,years:7,assumed:true}};
  const trial = floorTrial(cis,cod,{rate:.025});
  assert.equal(trial.rows[0].trialTopUpPerMW,0);
  assert.equal(trial.rows[1].trialTopUpPerMW,19500);
  close(trial.rows[1].trialRevenuePerMW,19500);
  assert.equal(trial.rows[2].trialTopUpPerMW,39000);
  assert.throws(()=>floorTrial(cis,cod,{rate:.1}),/ceiling/);
});

test('support terms reflect the actual nominal settlement for FI and NEM at each stage',()=>{
  for (const [id,strategyId] of [['fi','toll'],['nem','ltda']]){
    for(const stage of ['greenfield','ready-to-build','operating']){
      const ref = publicReferenceInputs(byId(id),stage,{strategyId}).find(c=>c.key==='base');
      assert.equal(ref.assumptions.terms.indexed,false);
      const sc = ref.input.scenarios.find(s=>s.operates);
      const trial = floorTrial(ref.input,sc);
      assert.ok(trial.rows.length);
      assert.ok(trial.rows.every(r=>r.deltaPerMW===0 && r.trialRevenuePerMW===r.originalRevenuePerMW));
    }
  }
});
