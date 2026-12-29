import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { debtRiskClass } from '../src/acquisition/valuation.js';
import { sourceDrawer } from '../src/components/sourceDrawer.js';
import { h } from '../src/utils/dom.js';
import { badge } from '../src/components/badge.js';
import { sequencePlayer } from '../src/experience/story/kit/sequence.js';
import { markets } from '../src/markets/registry.js';
import { sweepDesign, floorOf } from '../src/comparison/designFit.js';
import { LIMITS } from '../etl/sources/eia-generator-inventory.mjs';
import { EIA_MAX_PROJECTS, EIA_MAX_REVISIONS } from '../src/projects/eiaInventorySchema.js';
import { MAX_REPORTS_PER_RUN, XML_LIMIT, INDEX_LIMIT, createConnector as ieso } from '../etl/sources/ieso-ontario-zonal.mjs';
import { parseDaily, createConnector as neso } from '../etl/sources/neso-reserve.mjs';
import { fetchMarketGrid } from '../etl/sources/osm-grid.mjs';
import { robotsAllows } from '../agent/scout.mjs';
import { MAX_QUOTE_CHARS } from '../src/governance/automation.js';
import { fingerprintOf } from '../scripts/lib/markers.mjs';
import { FREE_MINUTES, INCIDENT_RESERVE, RECURRING_LIMIT, renderMinutes } from '../scripts/ci/minutes.mjs';

const read = path => readFileSync(path, 'utf8');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 << 20 });
const tracked = git('ls-files', '-z').split('\0').filter(Boolean);
// Lint the working tree, including new modules and excluding unstaged removals.
// The separate repository-boundary test must still check the entire index.
const removed = new Set(git('ls-files', '-z', '--deleted').split('\0'));
const additions = git('ls-files', '-z', '--others', '--exclude-standard', '--', 'agent', 'etl', 'src').split('\0');
const modules = [...tracked, ...additions].filter(p => /\.m?js$/.test(p) && !p.includes('/tests/') && !removed.has(p));
function lintModules(prefix, forbidden) {
  const files = modules.filter(p => p.startsWith(prefix));
  assert.ok(files.length, prefix);
  for (const p of files) {
    const body = read(p).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.ok(!forbidden.test(body), p);
  }
}

test('private project material, working files and local credentials stay outside the index', () => {
  const hidden = ['local-data/a.js', '.env.local', '.vercel/project.json', 'node_modules/a.js',
    'deliverables/deal/report.md', 'deliverables/_comparison_system/.work/a/file.txt', 'case.xlsx'];
  for (const p of hidden) assert.equal(git('check-ignore', '--no-index', p).trim(), p);
  assert.deepEqual(tracked.filter(p => /^(?:local-data|\.vercel|node_modules|deliverables\/(?!_comparison_system\/))|(?:^|\/)(?:\.env[^/]*$|\.work\/)/i.test(p)), []);
});

test('debt classification discounts renewals and tests both share limits and the secured term', () => {
  const year = (secured, merchant, renewal = 0) => ({ secured, merchant, renewal });
  const stream = (s,m,r) => Array.from({length:5}, () => year(s,m,r));
  assert.equal(debtRiskClass(stream(20,30,50), 0), 'merchant');
  assert.equal(debtRiskClass(stream(21,30,49), 0), 'mixed');
  assert.equal(debtRiskClass(stream(80,10,10), 0), 'contracted');
  assert.equal(debtRiskClass(stream(80,10,10).slice(1), 0), 'mixed');
  assert.equal(debtRiskClass(stream(79,10,11), 0), 'mixed');
  assert.equal(debtRiskClass(stream(0,0,0), .1), 'merchant');
  assert.equal(debtRiskClass([year(20,0), year(0,0,80)], .15), 'mixed');
});

test('market modules use the shared language and theme APIs', () => {
  lintModules('src/markets/', /\b(?:function|const|let|var|class)\s+(?:L|applyTheme|cycleTheme|themeButton|THEMES|THEME_LABELS)\b|document\.documentElement\.dataset\.theme\s*=[^=]/);
});

function fakeDOM(t) {
  const nodes = [], handlers = new Map();
  const doc = {
    hidden: false,
    addEventListener(k,f) { handlers.set(k,f); },
    removeEventListener(k,f) { if (handlers.get(k) === f) handlers.delete(k); },
    createTextNode(value) { return {nodeType: 3, textContent: String(value)}; },
    createElement(tag) {
      const el = { tag, nodeType:1, isConnected:true, attrs:{}, events:{}, dataset:{}, kids:[],
        append(child){ this.kids.push(child); }, replaceChildren(...kids){ this.kids = kids; },
        classList:{toggle(){}}, addEventListener(k,f){ this.events[k]=f; },
        setAttribute(k,v){this.attrs[k]=v;}, removeAttribute(k){delete this.attrs[k];},
        querySelectorAll(k){return this.kids.filter(c=>c.tag===k);},
        set innerHTML(_v){throw new Error('unexpected HTML');}
      };
      nodes.push(el);
      return el;
    }
  };
  globalThis.document=doc;
  t.after(() => { delete globalThis.document; });
  return {doc,nodes,handlers};
}

test('source drawer uses supplied metadata and renders unavailable links as plain text', t => {
  const {nodes} = fakeDOM(t);
  const src = {file:'file-817',status:['status-21','status-21'],date:'period-A',cy:'year-B'};
  assert.equal(sourceDrawer(null),null);
  sourceDrawer(src, ['X','X']);
  assert.ok(!nodes.some(n => n.tag==='a'));
  const text = nodes.flatMap(n => n.kids.map(k => k.textContent));
  for (const s of [src.file,src.date,src.cy,src.status[0]]) assert.ok(text.includes(s));
  const url = 'https://example.invalid/citation';
  sourceDrawer({...src,url},['Y','Y']);
  assert.deepEqual(nodes.filter(n=>n.tag==='a').map(n=>n.attrs),[{href:url,target:'_blank',rel:'noopener'}]);
  assert.doesNotMatch(read('src/components/sourceDrawer.js'), /https?:\/\/|20\d{2}-\d\d-\d\d/);
});

test('EIA constrains both archive levels, selected workbooks and normalized history', () => {
  const MiB = 1024**2;
  assert.deepEqual([LIMITS.monthlyBytes,LIMITS.annualBytes,LIMITS.snapshotBytes,EIA_MAX_PROJECTS,EIA_MAX_REVISIONS],
    [24*MiB,40*MiB,12*MiB,5000,240]);
  const source = read('etl/sources/eia-generator-inventory.mjs').replace(/\s/g,'');
  assert.match(source,/inspectZip\(annualBytes,\{maxBytes:LIMITS\.annualBytes,maxEntries:100,maxExpandedBytes:64\*1024\*1024,maxMemberBytes:12\*1024\*1024/);
  assert.match(source,/inspectZip\(bytes,\{maxBytes:LIMITS\.monthlyBytes,maxEntries:500,maxExpandedBytes,/);
  assert.equal(source.match(/extractZipMember\(annualBytes,outer,[^;]*?,8\*1024\*1024\)/g)?.length,2);
  for (const [name,limit] of [['monthlyBytes',192],['plant.bytes',64],['storage.bytes',16]]) {
    assert.ok(source.includes('verifyWorkbook('+name+','+limit+'*1024*1024)'));
  }
});

test('release jobs run ordered gates with required inputs and timing cannot change exit status', () => {
  const ci=read('.github/workflows/ci.yml').replace(/^\s*#.*$/gm,'');
  let pos=-1;
  for(const step of ['npm ci','-- npm test','-- npm run policy:verify','-- npm run build','-- npm run test:bundle',
    '-- npm run test:budget','-- npm run test:e2e','-- npm run etl:verify','vercel pull','-- vercel build','SCAN_DIR: .vercel/output','-- node scripts/publish-production.mjs']) {
    const next=ci.indexOf(step,pos+1);
    assert.ok(next>pos,step);
    pos=next;
  }
  for (const name of ['VERCEL_TOKEN','VERCEL_ORG_ID','VERCEL_PROJECT_ID']) {
    assert.ok(ci.includes('[ -z "$'+name+'" ]'));
  }
  assert.match(ci,/VERCEL_CLI_VERSION:\s+\d+\.\d+\.\d+/);
  assert.match(ci,/npm install --prefix "\$HOME\/\.vercel-cli".*"vercel@\$VERCEL_CLI_VERSION"/);
  for (const block of ci.split(/^\s*-\s+name:/m).filter(s=>s.includes('-- npm run test:bundle'))) {
    for (const k of ['GUARD_MARKER_SET','GUARD_FINGERPRINT_KEY']) assert.ok(block.includes('secrets.'+k));
    assert.match(block,/REQUIRE_MARKERS:\s*'1'/);
    assert.match(block,/REQUIRE_OUTPUT:\s*'1'/);
  }
  for(const status of [0,17]) {
    const run=spawnSync(process.execPath,['scripts/ci/timed.mjs','check','--',process.execPath,'-e','process.exit('+status+')'],
      {env:{...process.env,CI_TIMINGS_FILE:join(process.cwd(),'package.json','invalid')},encoding:'utf8'});
    assert.match(run.stderr,/could not record/);
    assert.equal(run.status,status);
  }
});

test('all three Japanese awards retain six deliverable hours at year twenty', () => {
  const japan=markets.filter(m=>m.manifest.id.startsWith('jp_'));
  assert.equal(japan.length,3);
  for (const m of japan) {
    const f=floorOf(m,'ltda');
    assert.deepEqual([f.hours,f.termYears,f.holdForTerm],[6,20,true]);
    const byHours=n=>sweepDesign(m).points.find(p=>p.route==='ltda'&&p.hours===n);
    const short=byHours(8), long=byHours(9);
    assert.equal(short.eligible,false);
    assert.equal(long.eligible,true);
    assert.ok(short.term.usableAtTermEnd<6 && long.term.usableAtTermEnd>=6);
    assert.ok(Math.abs(long.term.requiredHours-6/.98**19)<1e-9);
  }
});

test('private overlays and feed credentials stay outside automatic readers and browser code', () => {
  for (const dir of ['agent/','etl/']) lintModules(dir,/['"`](?:[^'"`\n]*\/)?(?:local-data|src\/local)\//);
  lintModules('src/',/\b(?:FINGRID_API_KEY|GUARD_FINGERPRINT_KEY|GUARD_MARKER_SET)\b/);
  assert.match(read('etl/sources/fingrid.mjs'),/headers:\s*\{\s*'x-api-key':\s*key/);
  assert.doesNotMatch(read('etl/sources/fingrid.mjs'),/\burl\s*=.*\$\{key\}/);
  assert.match(read('playwright.config.js'),/--host 127\.0\.0\.1/);
  assert.doesNotMatch(read('.github/workflows/ci.yml'),/FINGRID_API_KEY/);
});

test('Ontario and GB keep daily refresh and per-source transport bounds', () => {
  assert.deepEqual([MAX_REPORTS_PER_RUN,XML_LIMIT,INDEX_LIMIT],[12,65536,1024**2]);
  assert.match(ieso.toString(),/spacingMs\s*=\s*1000\b/);
  assert.match(neso.toString(),/requestTimeoutMs\s*=\s*20000\b/);
  assert.throws(()=>neso({requestTimeoutMs:20001}), /timeout/);
  assert.throws(()=>parseDaily('x'.repeat(1024**2+1)),/oversized/);
  const cron=[...read('.github/workflows/etl.yml').matchAll(/^\s*-\s*cron:\s*'([^']+)'/gm)].map(m=>m[1]);
  assert.deepEqual(cron.sort(),['17 6 * * *','7 23 * * 0','7 6 3 * *'].sort());
});

test('Overpass backs off on 429 and refuses HTTP 200 with a partial-result notice', async t => {
  const calls=[], logs=[];
  t.mock.method(globalThis,'fetch',async (_url,init)=>{
    calls.push(init);
    if(calls.length===1) return new Response('',{status:429});
    return Response.json({elements:[{type:'way',id:1}],remark:'runtime error: Query timed out'});
  });
  await assert.rejects(fetchMarketGrid('gb',{log:s=>logs.push(s)}),/Refusing to publish a partial grid/);
  assert.equal(calls.length,2);
  assert.ok(logs.some(s=>/retry .*1000ms/.test(s)));
  assert.match(calls[0].headers['user-agent'],/bess-research-platform/i);
});

test('sequence waits for Play, steps once and releases timers on exit or hide', t => {
  const {nodes,doc,handlers}=fakeDOM(t);
  let observe, disconnects=0;
  globalThis.IntersectionObserver=class {
    constructor(fn){observe=fn;} observe(){} disconnect(){disconnects++;}
  };
  t.after(()=>{delete globalThis.IntersectionObserver;});
  t.mock.timers.enable({apis:['setTimeout']});
  const shown=[];
  const steps=['a','b','c'].map(id=>({id,asks:'value',title:[id,id],text:[id,id]}));
  const p=sequencePlayer({steps,stage:h('div'),onStep:s=>shown.push(s.id),dwell:20});
  const play=nodes.find(n=>n.attrs['data-seq']==='play').events.click;
  t.mock.timers.tick(100);
  assert.deepEqual(shown,['a']);
  play(); t.mock.timers.tick(20);
  assert.deepEqual(shown,['a','b']);
  observe([{isIntersecting:false}]);
  assert.equal(p.playing(),false);
  play(); doc.hidden=true; handlers.get('visibilitychange')();
  assert.equal(p.playing(),false);
  doc.hidden=false; play(); p.stop(); p.stop(); t.mock.timers.tick(200);
  assert.equal(disconnects,1);
  assert.equal(handlers.size,0);
  assert.deepEqual(shown,['a','b']);
});

test('scout enforces agent-specific robots exclusions and a short quotation limit', () => {
  assert.equal(MAX_QUOTE_CHARS,300);
  const robots='User-agent: *\nAllow: /\n\nUser-agent: bess-research-platform\nDisallow: /private\nAllow: /private/news';
  assert.equal(robotsAllows(robots,'/private/x'),false);
  assert.equal(robotsAllows(robots,'/private/news/1'),true);
  assert.equal(robotsAllows(robots,'/public'),true);
});

test('retired and unknown badge types cannot silently acquire an illustrative label', t => {
  fakeDOM(t);
  assert.throws(()=>badge('unknown-source'));
  assert.equal(badge('peer').className,'meta-note meta-peer');
});

test('staged guard reads index bytes and rejects absent or inconsistent credentials', t => {
  const cwd=mkdtempSync(join(tmpdir(),'index-guard-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  mkdirSync(join(cwd,'scripts/lib'),{recursive:true});
  const script='scripts/scan-staged.mjs', lib='scripts/lib/markers.mjs';
  copyFileSync(script,join(cwd,script));
  const key='65'.repeat(32), sample=['synthetic-private-identifier'];
  const fixture=read(lib).replace(/export const MARKER_FINGERPRINT = \{[^}]+\}/,
    'export const MARKER_FINGERPRINT = '+JSON.stringify(fingerprintOf(sample,key)));
  writeFileSync(join(cwd,lib),fixture);
  const env={...process.env,GUARD_MARKER_SET:JSON.stringify(sample),GUARD_FINGERPRINT_KEY:key};
  for (const k of Object.keys(env)) if (/^GIT_/i.test(k)) delete env[k];
  const run=overrides=>spawnSync(process.execPath,[script],{cwd,env:{...env,...overrides},encoding:'utf8'}).status;
  const file=join(cwd,'example.txt');
  const local=(...args)=>execFileSync('git',args,{cwd,env,stdio:'pipe'});
  local('init','-q');
  writeFileSync(file,sample[0]); local('add','example.txt'); writeFileSync(file,'public');
  assert.equal(run({}),1);
  local('add','example.txt'); writeFileSync(file,sample[0]);
  assert.equal(run({}),0);
  assert.equal(run({GUARD_MARKER_SET:''}),2);
  assert.equal(run({GUARD_FINGERPRINT_KEY:''}),2);
  assert.equal(run({GUARD_MARKER_SET:'["substituted"]'}),2);
});

test('weekly budget warns above the recurring limit and preserves incident headroom', () => {
  assert.deepEqual([FREE_MINUTES,INCIDENT_RESERVE,RECURRING_LIMIT],[2000,400,1600]);
  const report=d30=>renderMinutes({d7:0,d30,byWorkflow:{}});
  assert.doesNotMatch(report(1600),/Pause optional/);
  assert.match(report(1601),/Pause optional.*400 minute.*Keep all release checks/);
});

test('project display code cannot send project text into HTML sinks', t => {
  lintModules('src/projects/',/\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b|\bhtml\s*:/);
  fakeDOM(t);
  const title='<img src=x onerror="unexpected()">';
  const tag=h('span',{},title);
  assert.deepEqual(tag.kids,[{nodeType:3,textContent:title}]);
});

test('100 mixed player transitions retain no timer, observer or visibility listener', t => {
  const {nodes,doc,handlers}=fakeDOM(t);
  const active=new Set();
  globalThis.IntersectionObserver=class {
    constructor(fn){ this.signal=fn; }
    observe(){active.add(this);}
    disconnect(){active.delete(this);}
  };
  t.after(()=>{delete globalThis.IntersectionObserver;});
  t.mock.timers.enable({apis:['setTimeout']});
  const steps=['a','b','c'].map(id=>({id,asks:'response',title:[id,id],text:[id,id]}));
  let draws=0;
  for(let i=0;i<100;i++){
    nodes.length=0;
    const p=sequencePlayer({steps,stage:h('div'),onStep:()=>draws++,dwell:50});
    nodes.find(n=>n.attrs['data-seq']==='play').events.click();
    assert.equal(active.size,1);
    assert.equal(handlers.size,1);
    if (i%4===0) p.show(2);
    if (i%4===1) {
      doc.hidden=true; handlers.get('visibilitychange')(); doc.hidden=false;
    }
    if (i%4===2) [...active][0].signal([{isIntersecting:false}]);
    if (i%4===3) { p.node.isConnected=false; handlers.get('visibilitychange')(); }
    assert.equal(p.playing(),false);
    p.stop();
    assert.equal(active.size,0);
    assert.equal(handlers.size,0);
    const frozen=draws;
    t.mock.timers.tick(200);
    assert.equal(draws,frozen);
  }
});

test('story layout declares readable headings, numeric alignment, keyboard focus and target height', () => {
  const css=read('src/styles/story.css').replace(/\s+/g,' ');
  assert.match(css,/\.ix-shot h4\s*\{[^}]*font-family:\s*var\(--ix-serif\)/);
  assert.match(css,/\.ix-story-no\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
  assert.match(css,/\.ix-story-dialog :focus-visible\s*\{[^}]*outline:\s*[2-9]\d*px solid/);
  assert.match(css,/\.ix-story-dialog \.ix-button,\s*\.ix-story-dialog \.ix-language\s*\{[^}]*min-height:\s*(?:4[4-9]|[5-9]\d|\d{3,})px/);
});
