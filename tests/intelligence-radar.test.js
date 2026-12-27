import test from 'node:test';
import assert from 'node:assert/strict';
import { newsItems, newsJurisdictions, filterNews, coverageRows, MARKET_JURISDICTION, JURISDICTIONS } from '../src/policy/intelligence.js';
import { researchMarkets } from '../src/markets/research.js';
const item = (title, url='https://example.org/article') => ({title,url,source:'Synthetic feed',summary:'',t:'2026-11-12T01:00:00Z',category:'grid'});

test('news geography preserves regional ownership and counts a country-wide item once',()=>{
  assert.deepEqual(newsJurisdictions(item('Western Australia battery storage')),['AU-WA']);
  assert.deepEqual(newsJurisdictions(item('Australia NEM electricity market')),['AU-NEM']);
  assert.deepEqual(newsJurisdictions(item('Australia battery auction US$500 million')),['AU-NEM']);
  const news=newsItems({series:[item('Japan battery storage')]});
  assert.equal(news[0].markets.length,3);
  assert.deepEqual(news[0].jurisdictions,['JP']);
  assert.equal(coverageRows([],news,e=>e.jurisdiction).find(r=>r.id==='JP').newsCount,1);
});
test('generic national news has geography without an invented allocation market',()=>{
  const news=newsItems({series:[item('United States electricity policy')]});
  assert.deepEqual(news[0].markets,[]);
  assert.deepEqual(news[0].jurisdictions,['US']);
  assert.equal(filterNews(news,new URLSearchParams('market=ercot')).length,0);
  assert.equal(filterNews(news,new URLSearchParams('jurisdiction=US')).length,1);
  const extra=newsItems({series:[item('Swedish battery storage')]});
  assert.deepEqual(extra[0].markets,[]);assert.deepEqual(extra[0].jurisdictions,['SE']);
});
test('a newly covered market retains its country in both news filters, once per item',()=>{
  for(const [term,market,geo] of [['Dutch','nl','NL'],['Greek','gr','GR'],['Portuguese','pt','PT'],['Chilean','cl','CL']]){
    const news=newsItems({series:[item(term+' battery storage')]});
    assert.deepEqual(news[0].markets,[market]);
    assert.deepEqual(news[0].jurisdictions,[geo]);
    assert.equal(filterNews(news,new URLSearchParams({market,jurisdiction:geo})).length,1);
    assert.equal(coverageRows([],news,e=>e.jurisdiction).find(r=>r.id===geo).newsCount,1);
  }
});
test('research markets show national headlines in both the policy route and the global filters without changing investment tags',()=>{
  const terms={se:'Swedish',dk:'Danish',fr:'French',nz:'New Zealand'};
  for(const {id,name} of researchMarkets){
    const region=MARKET_JURISDICTION[id];
    assert.deepEqual(JURISDICTIONS[region],name);
    const story={...item(terms[id]+' battery storage'),summary:name.join(' / ')};
    const news=newsItems({series:[story,item('Dutch market update','https://example.org/other')]});
    assert.deepEqual(newsJurisdictions(item(story.title)),[region]);
    assert.deepEqual(newsJurisdictions({...item('Storage'),summary:name[1]}),[region]);
    const scoped=filterNews(news,new URLSearchParams(),id);
    assert.equal(scoped.length,1);
    assert.deepEqual(scoped[0].markets,[]);
    assert.deepEqual(scoped[0].jurisdictions,[region]);
    assert.deepEqual(filterNews(news,new URLSearchParams({market:id,jurisdiction:region,type:'news'})),scoped);
    assert.equal(filterNews(news,new URLSearchParams('type=policy'),id).length,0);
    assert.equal(filterNews(news,new URLSearchParams('jurisdiction=NL'),id).length,0);
    assert.equal(coverageRows([],news,()=>null).find(row=>row.id===region).newsCount,1);
  }
});
test('a cross-border story keeps its original tags and can also appear in research markets',()=>{
  const news=newsItems({series:[item('Batteries in Germany, Poland and France')]});
  assert.deepEqual(news[0].markets,['de','pl']);
  assert.deepEqual(news[0].jurisdictions,['DE','PL','FR']);
  for(const id of ['fr','de','pl']) assert.deepEqual(filterNews(news,new URLSearchParams(),id),news);
  assert.equal(filterNews(news,new URLSearchParams(), 'dk').length,0);
  assert.deepEqual(newsJurisdictions(item('Deal worth NZ$200m or DKK 800m')),[]);
});
test('unsafe and malformed feed records are dropped; duplicate items do not inflate map counts',()=>{
  const news=newsItems({series:[item('Italy battery storage'),item('Italy battery storage'),item('X','javascript:alert(1)'),{...item('Undated'),t:'bad'},item('Y','https://user:password@example.org')]});
  assert.equal(news.length,1);
  const rows=coverageRows([{jurisdiction:'IT'}],news,e=>e.jurisdiction);
  assert.deepEqual([rows.find(r=>r.id==='IT').policyCount,rows.find(r=>r.id==='IT').newsCount],[1,1]);
});
test('news filtering does not silently present headlines as verified policy',()=>{
  const news=newsItems({series:[item('Italy battery storage'),item('Global technology','https://example.org/other')]});
  for(const query of ['type=policy','lifecycle=effective','mechanism=grid_access','review=pending']) assert.equal(filterNews(news,new URLSearchParams(query)).length,0);
  assert.equal(filterNews(news,new URLSearchParams('jurisdiction=unmapped')).length,1);
  assert.equal(filterNews(news,new URLSearchParams('q=ITALY')).length,1);
  assert.equal(filterNews(news,new URLSearchParams('period=7'),null,Date.parse('2026-12-01')).length,0);
});
