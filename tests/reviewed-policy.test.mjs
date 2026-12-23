import test from 'node:test';
import assert from 'node:assert/strict';
import { documentLinkObservations, mergeDiscoveryJournal } from '../policy/discovery-journal.mjs';
import { evaluateHistoricalCases, approvedEvaluationProblems } from '../policy/evaluation.mjs';
import { scanManualEvidence } from '../scripts/policy/manual-evaluation-guards.mjs';

test('journal caps pages at 100 links, retains 250 and expires strictly after day 90', () => {
  const now='2026-10-01T00:00:00.000Z';
  const url='https://official.example/register';
  const source={id:'test',officialId:'TEST',jurisdiction:'TEST',markets:[],host:'official.example',url,
    metadataScope:{reviewed:true,pageURLs:[url],paths:['/register'],pdfDirectories:['/documents/']}};
  const document={url,contentHash:'sha256:'+'a'.repeat(64),observedAt:now};
  const observations=[];
  for (const prefix of ['x','y','z']) {
    const body=Array.from({length:101},(_,i)=>'<a href="/documents/'+prefix+i+'.pdf">Original</a>').join('');
    const {records,overflow}=documentLinkObservations({body,document,source});
    assert.deepEqual([records.length,overflow],[100,1]);
    observations.push(...records);
  }
  const previous=mergeDiscoveryJournal({sources:[source],observations,now});
  assert.deepEqual([previous.records.length,previous.overflow],[250,50]);
  const after=days=>mergeDiscoveryJournal({sources:[source],previous,now:new Date(Date.parse(now)+days*86400000)});
  assert.equal(after(90).records.length,250);
  assert.equal(after(91).records.length,0);
});

test('manual policy evidence cannot rely on a substituted marker set or mismatched key', async t => {
  const sample={body:'Sample document',source:{id:'test'}};
  const old={GUARD_MARKER_SET:process.env.GUARD_MARKER_SET,GUARD_FINGERPRINT_KEY:process.env.GUARD_FINGERPRINT_KEY};
  t.after(()=>{for(const [k,v] of Object.entries(old)) if(v===undefined)delete process.env[k];else process.env[k]=v;});
  process.env.GUARD_MARKER_SET='["synthetic-policy-marker"]';
  process.env.GUARD_FINGERPRINT_KEY='22'.repeat(32);
  assert.equal(await scanManualEvidence(sample),false);
  process.env.GUARD_MARKER_SET='[]';
  await assert.rejects(scanManualEvidence(sample),/empty/);
});

test('evaluation gate requires 12 identified cases across four markets, measured support and independent approval', () => {
  // Shape fixtures exercise the decision function only. No evidence is written.
  const rows=Array.from({length:12},(_,i)=>({
    id:'case-'+i,market:['de','gb','nem','wa'][i%4],synthetic:false,originalSourceVerified:true,
    sourceLocator:'p.'+i,sourceURL:'https://example.invalid/'+i,sourceHash:'sha256:'+'b'.repeat(64),
    reviewedBy:'fixture',expectedReview:true,actualReview:true,criticalAssertions:1,unsupportedAssertions:0
  }));
  const evaluate=cases=>evaluateHistoricalCases(cases);
  assert.equal(evaluate(rows).eligible,true);
  const variants=[rows.slice(1),rows.map(r=>({...r,market:r.market==='gb'?'de':r.market})),
    rows.map(r=>({...r,criticalAssertions:0}))];
  for (const change of [{id:'case-1'},{unsupportedAssertions:1},{criticalAssertions:undefined},
    {reviewedBy:null},{synthetic:true},{originalSourceVerified:false},{sourceLocator:''}]) {
    variants.push([{...rows[0],...change},...rows.slice(1)]);
  }
  for (const cases of variants) assert.equal(evaluate(cases).eligible,false);
  const result={...evaluate(rows),method:'deterministic_source_regression'};
  assert.ok(approvedEvaluationProblems(result).length);
  assert.deepEqual(approvedEvaluationProblems({...result,approved:true}),[]);
  assert.ok(approvedEvaluationProblems({...result,approved:true},{requireModel:true,model:'example'}).length);
});
