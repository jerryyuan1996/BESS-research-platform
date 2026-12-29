/* ---------------------------------------------------------------------------
   BRIEFING PLUGIN — the page gets the briefing, not the engine that made it.

   These stubs are replaced here with the briefing the model builds from the view
   store, the changelog and the published summaries (src/briefing/disk.js),
   written out as literals:

     src/briefing/homeData.js       what the home page carries: the briefing
                                    less the analyst queue's words
     src/briefing/briefingData.js   the whole briefing, for /desk
     src/briefing/designData.js     what to build, for a dashboard's deep tabs
     src/briefing/nemPriceData.js   price observations for the NEM and /changes
     src/briefing/deadlineData.js   shared calendar for /news and /desk

   The same function builds the weekly digest, so the page and the digest are
   one computation. It runs at build time, and a build follows every data
   refresh that changes anything, so the briefing is as current as the data.
   Dates in it are absolute; a page cuts "since your last visit" and "coming"
   on the reader's own clock.

   ON THE DEV SERVER the model's own modules are imported once and kept for the
   life of the server, so an edit to src/briefing/ or the engine needs a
   restart; an edit to the view store or the data does not.

   READ-ONLY. Nothing here writes. NOTHING PRIVATE CAN ARRIVE THIS WAY: the
   model reads view/, public/data/ and src/, and never local-data/.
   --------------------------------------------------------------------------- */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FULL = 'src/briefing/briefingData.js';
const HOME = 'src/briefing/homeData.js';
const DESIGN = 'src/briefing/designData.js';
const OPPORTUNITIES = 'src/opportunities/summaryData.js';
const norm = (p) => p.split(path.sep).join('/');

/* Imported on use, not at the top: the model pulls in the registry and the
   engine, which the config itself has no need to bundle. */
const load = (root, file) => import(pathToFileURL(path.resolve(root, file)).href);

async function readSnapshot(root, now, watch){
  const { readBriefingInputs, briefingFromInputs } = await load(root, 'src/briefing/disk.js');
  const inputs = await readBriefingInputs(root, { watch });
  return { data: briefingFromInputs(inputs, { now }), views: inputs.views };
}

/** The module text a build serves in place of the full stub. */
export async function briefingModule(root, now = new Date(), watch = () => {}, read = readSnapshot){
  const { data } = await read(root, now, watch);
  const { deskProjection } = await load(root, 'src/briefing/model.js');
  return `export const BRIEFING = ${JSON.stringify(data)};\nexport const DESK = ${JSON.stringify(deskProjection(data))};\n`;
}

/** The module text a build serves in place of the home stub. */
export async function homeModule(root, now = new Date(), watch = () => {}, read = readSnapshot){
  const { homeProjection } = await load(root, 'src/briefing/model.js');
  const data = homeProjection((await read(root, now, watch)).data);
  const {policyShiftFor} = await load(root,'src/news/policyShift.js');
  const {currentEvent} = await load(root,'src/experience/fundEvents.js');
  data.lenses = {infraFund:data.lenses.infraFund};
  data.investorPerspectives={infraFund:data.investorPerspectives.infraFund};
  data.triggers=Object.fromEntries(Object.entries(data.triggers).map(([k,t])=>[k,{
    ...currentEvent(t),internal:policyShiftFor(k)?.mode==='internal'
  }]));
  for (const [id,grades] of Object.entries(data.returnGrades)) data.returnGrades[id]={infraFund:grades.infraFund};

  return `export const HOME_BRIEFING = ${JSON.stringify(data)};\n`;
}

/** The module text a build serves in place of the design stub. */
export async function designModule(root, now = new Date(), watch = () => {}, read = readSnapshot){
  const { designProjection } = await load(root, 'src/briefing/model.js');
  const data = designProjection((await read(root, now, watch)).data);
  return `export const DESIGN = ${JSON.stringify(data)};\n`;
}

export default function briefing(){
  let root = process.cwd();
  const investors=['infraFund'];
  const prefix='virtual:bess-investor-data/';
  let prepared=null;
  let singleBuild = false;
  let snapshot = null;
  function invalidate(){ prepared = null; snapshot = null; }

  // Only a single production build shares its clock and inputs. Each projection
  // receives its own copy and registers all the files on which it depends.
  async function read(root, now, watch){
    if (!singleBuild) return readSnapshot(root, now, watch);
    if (!snapshot) {
      const files = new Set();
      snapshot = { files, pending: readSnapshot(root, now, file => files.add(file)) };
    }
    const current = snapshot;
    try {
      return structuredClone(await current.pending);
    } catch (error) {
      if (snapshot === current) snapshot = null;
      throw error;
    } finally {
      current.files.forEach(watch);
    }
  }

  function fundData(watch){
    return prepared ??= (async()=>{
      const { homeProjection } = await load(root,'src/briefing/model.js');
      const { opportunitySummary } = await load(root,'src/opportunities/summary.js');
      const { data, views } = await read(root, new Date(), watch);
      const b=homeProjection(data);
      const fund={...b,lenses:{infraFund:b.lenses.infraFund}};
      return {b:fund,summary:opportunitySummary(fund,views).infraFund};
    })().catch(error=>{prepared=null;throw error});
  }
  return {
    name: 'bess-briefing',
    configResolved(config){
      root = config.root || root;
      singleBuild = config.command === 'build' && !config.build?.watch;
      invalidate();
    },
    buildStart: invalidate,
    watchChange: invalidate,

    resolveId(id){ if(id.startsWith(prefix))return '\0'+id; },
    async load(id){
      const file = norm(id.split('?')[0]);
      const watch = (f) => this.addWatchFile(f);
      if (file.endsWith('/src/experience/orbitAtlas.js')) {
        const {projectOrbit}=await load(root,'src/experience/orbitProjection.js');
        return 'export const ATLAS='+JSON.stringify(projectOrbit())+';';
      }
      if (file.endsWith('/src/experience/fundScreen.js') || file.endsWith('/src/experience/orbitRows.js')) {
        const {projectFundScreen}=await load(root,'src/briefing/fundScreen.js');
        const {markets}=await load(root,'src/markets/registry.js');
        const {b,summary}=await fundData(watch);
        const {all,...screen}=projectFundScreen(b,summary,markets);
        if (file.endsWith('/orbitRows.js')) {
          // A separate lightweight projection lets the reader explore every
          // market without downloading the valuation engine or its full cases.
          return 'export const ORBIT_ROWS='+JSON.stringify(all.map(({id,name,slug,play,label,interest,driver,level,call,hold,levered,secured,priced}) =>
            ({id,name,slug,play,label,interest,driver,level,call,hold,levered,secured,priced})))+';';
        }
        return 'export const FUND_SCREEN='+JSON.stringify(screen)+';';
      }
      if (file.endsWith('/' + FULL)) return briefingModule(root, new Date(), watch, read);
      if (file.endsWith('/src/briefing/deadlineData.js')) {
        const { data } = await read(root, new Date(), watch);
        return 'export const CALENDAR=' + JSON.stringify(data.deadlines) + ';';
      }
      if (file.endsWith('/src/briefing/nemPriceData.js')) {
        const { data } = await read(root, new Date(), watch);
        return 'export const NEM_PRICES=' + JSON.stringify(data.nemPrices) + ';';
      }
      if (file.endsWith('/' + HOME)) return homeModule(root, new Date(), watch, read);
      if (file.endsWith('/' + DESIGN)) return designModule(root, new Date(), watch, read);
      if (file.endsWith('/' + OPPORTUNITIES)) {
        const loaders=investors.map(lens=>JSON.stringify(lens)+':()=>import('+JSON.stringify(prefix+lens)+')').join(',');
        return 'export const OPPORTUNITY_SUMMARY={};const loaders={'+loaders+'};const pending={};'+
          'export async function loadInvestmentSummary(lens){if(!loaders[lens])throw new Error("Unknown investor");'+
          'if(!pending[lens])pending[lens]=loaders[lens]().then(m=>OPPORTUNITY_SUMMARY[lens]=m.default).catch(e=>{delete pending[lens];throw e});return pending[lens];}';
      }
      if(id.startsWith('\0'+prefix)){
        const lens=id.slice(('\0'+prefix).length);
        if(!investors.includes(lens))return null;
        const {summary}=await fundData(watch);
        // Annual operating cash flows are calculated on the case page. The
        // overview only uses aggregate metrics and the first-year bridge.
        return 'export default '+JSON.stringify(summary,(key,value)=>key==='operatingUSD'?undefined:value)+';';
      }
      return null;
    },
  };
}
