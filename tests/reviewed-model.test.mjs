import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { byId } from '../src/markets/registry.js';
import { referenceInputs } from '../src/acquisition/reference.js';
import { arbitrageRevenuePerMW } from '../src/derive/merchantBridge.js';
import { missingDays } from '../etl/lib/series.mjs';
import { validateMarket } from '../src/utils/validation.js';
import { datasetById, snapshotFile } from '../src/governance/datasets.js';
import { validateSnapshot } from '../etl/lib/validate.mjs';
import { ARCHETYPE_IDS } from '../src/governance/investability.js';
import { referenceInvestment } from '../src/opportunities/investment.js';
import { cardHoldReturn } from '../src/opportunities/returnGrades.js';
import { opportunityById } from '../src/opportunities/catalog.js';
import { compareOpportunity } from '../src/opportunities/model.js';

const json = p => JSON.parse(readFileSync(p, 'utf8'));

test('a default reference respects construction while supplied project timing takes precedence', () => {
  const pl=byId('pl'), c=pl.comparison;
  const m={...pl,comparison:{...c,economics:{...c.economics,constructionMonths:72}}};
  const base=options=>referenceInputs(m,'ready-to-build',options).find(r=>r.key==='base');
  assert.equal(base({}).assumptions.codYears,6);
  assert.equal(base({monthsToOperation:15}).assumptions.codYears,1.25);
  assert.equal(base({monthsToOperation:15}).input.scenarios[0].codYears,1.25);
});

test('arbitrage starts at day 28 and default backfill stops after the newest 45 missing days', () => {
  const bridge=spreadDays=>arbitrageRevenuePerMW({chargeMean:50,dischargeMean:100,durationHours:2,spreadDays});
  assert.equal(bridge(27),null);
  assert.ok(bridge(28));
  const missing=missingDays([],{now:'2026-06-10T00:00:00.000Z'});
  assert.equal(missing.length,45);
  assert.deepEqual([missing[0],missing.at(-1)],['2026-06-09','2026-04-26']);
});

test('withheld capacity prices need a bilingual reason and an unready market', () => {
  const sa=byId('sa'), c=sa.comparison, e=c.economics;
  const check=(engineReady,contracted,unavailable)=>validateMarket({
    ...sa,comparison:{...c,engineReady,economics:{...e,contracted,unavailable}}
  });
  assert.deepEqual(check(false,null,{contracted:['Price withheld','价格未披露']}),[]);
  for(const args of [[true,null,e.unavailable],[false,null,{}],[false,null,{contracted:'missing'}],
    [false,10,e.unavailable],[false,null,{...e.unavailable,typo:['a','字']}]]) {
    assert.ok(check(...args).some(s=>/contracted|unavailable/.test(s)));
  }
});

test('industry news passes the catalogue validator and never bears on an investment assumption', () => {
  const feed=datasetById('industry-news');
  assert.equal(feed.kind,'feed');
  assert.deepEqual(feed.bearsOn,[]);
  const snapshot=json(snapshotFile(feed.id));
  assert.deepEqual(validateSnapshot(snapshot,feed,null).errors,[]);
  assert.ok(validateSnapshot({...snapshot,series:[]},feed,null).errors.length);
});

test('headline grades use zero-price RTB hold returns and scoped decisions keep both languages', () => {
  for (const id of ARCHETYPE_IDS) {
    const pl=byId('pl'), r=referenceInvestment(pl,id,null);
    assert.equal(r.stage,'ready-to-build');
    assert.equal(r.result.price,0);
    assert.equal(r.options.debt,null);
    assert.equal(cardHoldReturn(pl,id),r.result.holdReturn.annualReturn);
    assert.ok(r.result.saleReturn && r.result.levered);
  }
  let scoped=0;
  for(const file of readdirSync('view/markets').filter(p=>p.endsWith('.json'))){
    const v=json('view/markets/'+file);
    for(const [id,r] of Object.entries(v.verdicts||{})){
      assert.equal(r.archetype,id);
      for(const pair of [r.despite,...r.because.map(b=>b.text),...(r.where?[r.where]:[])]) {
        assert.ok(Array.isArray(pair) && pair.length===2 && pair.every(x=>typeof x==='string'&&x.trim()),file);
      }
      if(r.play) {
        assert.ok(Object.hasOwn(v.plays,r.play),file);
        scoped++;
      }
      for(const key of r.changesIf) assert.ok(v.triggers.some(t=>t.id===key),file);
    }
  }
  assert.ok(scoped>0);
});

test('both completion and failure paths discard an abandoned lazy page', () => {
  const app=readFileSync('src/app/app.js','utf8').replace(/\s/g,'');
  assert.ok(app.includes('if(token!==experienceToken||!holder.isConnected)return;app.replaceChildren();draw(module)'));
  assert.ok(app.includes('.catch(error=>pageLoadFailure(holder,error,page))'));
  assert.ok(app.includes('functionpageLoadFailure(holder,error,page){if(!holder.isConnected)return;'));
});

test('reuse has one physical screen for every investor and small projects declare their own duration', () => {
  const cases=opportunityById('de-existing-node').screeningByInvestor;
  for(const id of ARCHETYPE_IDS) {
    assert.deepEqual(cases[id],{baselineMonths:36,specialMonths:18,buildPremiumPct:-30});
  }
  const {hours,...noDuration}=opportunityById('nem-sub5');
  assert.ok(hours>0);
  for(const id of ARCHETYPE_IDS) {
    assert.equal(compareOpportunity(byId('nem'),noDuration,id,null,{}).unavailable,
      'A small route must declare its own duration');
  }
});
