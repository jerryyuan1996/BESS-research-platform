import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ARCHETYPES} from '../src/governance/archetypes.js';
import {HOME_BRIEFING} from '../src/briefing/homeData.js';
import {opportunities,featuredOpportunity,LENSES} from '../src/experience/model.js';
import {PUBLIC_READING_CATALOG} from '../src/experience/story/public/historyCatalog.js';
const source=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('the public mandate and the fund screen use approved infrastructure inputs',async()=>{
 assert.deepEqual(Object.keys(LENSES),['infraFund']);
 const a=ARCHETYPES.infraFund;
 assert.deepEqual(HOME_BRIEFING.investorPerspectives.infraFund,{who:a.who,entersAt:a.entersAt,chequeUSD:a.chequeUSD,returnReads:a.returnReads,limits:a.limits.map(({metric,max,routes})=>({metric,max,routes}))});
 const {projectFundScreen}=await import('../src/briefing/fundScreen.js');
 const {markets}=await import('../src/markets/registry.js');
 const {OPPORTUNITY_SUMMARY}=await import('../src/opportunities/summaryData.js');
 const screen=projectFundScreen(HOME_BRIEFING,OPPORTUNITY_SUMMARY.infraFund,markets);
 const rows=opportunities();
 assert.equal(screen.total,22);
 assert.equal(screen.priced,21);
 assert.deepEqual(screen.all.filter(r=>!r.priced).map(r=>r.id),['sa']);
 assert.equal(screen.rows.length,3);
 assert.equal(screen.rows[0].id,featuredOpportunity(rows,'infraFund').id);
 assert.equal(Object.values(screen.counts).reduce((a,b)=>a+b,0),screen.total);
 for(const r of screen.rows){
  const row=rows.find(a=>a.id===r.id);
  assert.equal(row.investment.test.target,r.target);
  assert.equal(row.econ.hold,r.hold);
  assert.equal(row.call,r.call);
  assert.ok(r.action.every(Boolean));
 }
});
test('no picker can restore a retired mandate',async()=>{
 for(const file of ['src/experience/landing.js','src/experience/pages.js','src/app/state.js','src/acquisition/lab.js']){
  assert.doesNotMatch(await source(file),/setLens\(|data-investor-choice|Investor profile|Buyer type/);
 }
});
test('each market keeps its public reading entrance and history-only boundary',async()=>{
 assert.equal(Object.keys(PUBLIC_READING_CATALOG).length,22);
 const overview=await source('src/experience/story/public/overview.js');
 assert.match(overview,/open\(trigger\)/);assert.match(overview,/historyOnly/);
 assert.doesNotMatch(overview,/G-1|G-2|review pending|待确认|read at your pace/);
 const css=await source('src/experience/story/public/overview.css');assert.match(css,/prefers-reduced-motion/);
});
