import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { navigate } from '../app/router.js';
import { siteHeader,siteFooter,link } from '../experience/chrome.js';
import { loadPolicyIndex,loadPolicySnapshot,policyDiff } from './client.js';
import { renderPolicyScene } from './scenes.js';
import {eventDates,eventVerification,compareEventVerification,matchesVerificationFreshness} from '../../policy/dates.mjs';
import { safeURL,MECHANISMS } from '../../policy/schema.mjs';
import { impactCompatibility } from '../../policy/compare.mjs';
import './policy.css';
import './policyNight.css';
import { loadNews } from './intelligence.js';
import { loadResearch } from './observations.js';
import { renderIntelligenceRadar } from './radar.js';
import { policySourceTitle } from './source-titles.zh.js';

const STATE={draft:['Draft','草案'],consultation:['Consultation','征询意见'],amended:['Amended proposal','修订提案'],adopted:['Adopted','已通过'],effective:['Effective','已生效'],published:['Notice published','公告已发布'],suspended:['Suspended','已暂停'],withdrawn:['Withdrawn','已撤回'],repealed:['Repealed','已废止'],superseded:['Superseded','已取代']};
const MECHANISM={eligibility:['Eligibility','资格'],grid_access:['Grid access','并网准入'],grid_cost:['Grid cost','并网成本'],revenue_right:['Revenue entitlement','收入权利'],deadline:['Deadline','期限'],investment_call:['Investment interpretation','投资解读'],context:['Context','背景']};
const LANE={official_observed:['Official observed','官方观测'],attributed_forecast:['Attributed forecast','具名预测'],scenario:['Transparent scenario','透明情景'],not_quantifiable:['Not yet quantifiable','尚无法量化']};
const TOPICS=MECHANISMS.map(id=>[id,MECHANISM[id]]);
const unknown=()=>L(['Not established','尚未确认']);
const date=value=>value?new Date(value).toLocaleDateString(L(['en-GB','zh-CN']),{year:'numeric',month:'short',day:'numeric',...(/^\d{4}-\d{2}-\d{2}$/.test(value)?{timeZone:'UTC'}:{})}):unknown();
const eventDateSummary=event=>eventDates(event).map(row=>L(row.label)+' '+date(row.value)).join(' · ')||L(['Legal dates not established','法律日期未确定']);
const verificationText=event=>{const verification=eventVerification(event);return L(verification.label)+(verification.at?' '+date(verification.at):'');};
const labelState=value=>L(STATE[value]||[String(value),String(value)]);
const sourceLink=source=>{
  if(!source||!safeURL(source.url))return h('span',{},L(['Original source unavailable','原始来源不可用']));
  return h('span',{},h('a',{href:source.url,target:'_blank',rel:'noopener noreferrer',title:source.title},`${source.publisher} · ${L(policySourceTitle(source))} · ${source.locator}`),
    source.rights?.termsURL&&safeURL(source.rights.termsURL)?h('span',{},' · ',h('a',{href:source.rights.termsURL,target:'_blank',rel:'noopener noreferrer'},L(['Use terms','使用条款']))):null);
};
const heading=(kicker,title,sub=null)=>h('div',{class:'policy-heading'},h('div',{},h('div',{class:'policy-kicker'},L(kicker)),h('h1',{},L(title)),sub?h('p',{class:'policy-meta'},L(sub)):null));
const empty=text=>h('div',{class:'policy-empty',role:'status'},L(text));
const getParams=()=>new URLSearchParams(window.location.search);
const cleanBack=value=>/^\/(?:policy|markets\/[a-z0-9-]+\/policy)(?:[/?]|$)/.test(value||'')?value:'/policy';
const resourceURL=(type,id,version=null)=>'/policy/'+type+(id?'/'+encodeURIComponent(id):'')+'?'+new URLSearchParams({
  from:window.location.pathname+window.location.search,...(version?{version}:{})
});
const evidenceFor=(snapshot,claim)=>claim.evidence.filter((item,index,all)=>item.reproduction!=='withheld'||all.findIndex(e=>e.source===item.source&&e.locator===item.locator)===index).map(item=>({item,source:snapshot.sources.find(s=>s.id===item.source)}));
function evidenceCard(snapshot,claim){
  return h('article',{class:'policy-evidence',id:`claim-${claim.id}`},h('span',{class:'policy-badge'},claim.kind==='inference'||claim.kind==='scenario'?L(['Policy interpretation / scenario','政策解读／情景']):L(['Verified policy fact','已核实政策事实'])),h('p',{},L(claim.text)),...evidenceFor(snapshot,claim).map(({item,source})=>h('div',{},sourceLink(source),item.reproduction==='withheld'?h('small',{'data-policy-reproduction':'withheld'},L(['Original excerpt omitted; the factual summary links to the cited source.','原文引文已省略；事实摘要链接至所引来源。'])):h('blockquote',{},item.quote),source?.rights?.attribution?h('p',{class:'policy-meta','data-policy-attribution':source.id},L(source.rights.attribution)):null,source?.rights?.license?h('p',{class:'policy-meta'},L(source.rights.license)):null,source?.rights?.changes?h('p',{class:'policy-meta'},L(source.rights.changes)):null,h('small',{class:'policy-meta'},`${source?.language||''} · ${source?.contentHash||''} · ${L(['Retrieved / availability checked','获取／可访问性检查'])} ${date(source?.checkedAt)}`))));
}
function impactExhibits(snapshot,claimIds){
  const impacts=snapshot.impacts.filter(i=>claimIds.includes(i.claim));
  if(!impacts.length)return empty(['Impact is not yet quantifiable from the verified evidence.','已核实证据尚不足以量化影响。']);
  return h('div',{class:'policy-table-scroll'},h('table',{},h('thead',{},h('tr',{},...[[ 'Evidence lane','证据类别'],['Value and basis','数值与口径'],['Scope and formula','适用范围与公式']].map(label=>h('th',{scope:'col'},L(label))))),h('tbody',{},impacts.map(i=>h('tr',{},h('td',{},L(LANE[i.lane])),h('td',{},i.lane==='not_quantifiable'?L(LANE.not_quantifiable):`${i.value} ${i.currency}/${i.denominator} · ${i.period}`),h('td',{},`${i.location||''} · ${i.technology||''}`,i.formula?h('p',{},`${i.formula}(${(i.inputs||[]).join(', ')})`):null,link(`#claim-${i.claim}`,['Evidence','证据'])))))));
}
function reviewNotice(snapshot,claimIds,markets){
  const reviews=snapshot.reviews.filter(r=>r.status==='pending_reassessment'&&claimIds.includes(r.claim));
  if(!reviews.length)return '';
  const ids=new Set(reviews.flatMap(r=>r.linkIds));
  const affected=new Set(snapshot.links.filter(l=>ids.has(l.id)).map(l=>l.market));
  return h('aside',{class:'policy-notice','aria-label':L(['Pending investment reassessment','投资结论待复核'])},
    h('strong',{},L(['Pending investment reassessment','投资结论待复核'])),
    h('p',{},L(['The approved call stands. Check how the cited rule applies to the project before changing an assumption.',
      '沿用已批准的投资判断。调整假设前，请核实相关条款是否适用于该项目。'])),
    h('details',{},h('summary',{},L(['What to verify','待核事项'])),
      ...[...new Set(reviews.map(r=>L(r.action)))].map(action=>h('p',{},action))),
    h('div',{class:'policy-links'},markets.filter(m=>affected.has(m.manifest.id)).map(m=>link('/markets/'+m.manifest.slug,m.manifest.name))));
}
function shell(app,market){const main=h('main',{id:'ix-main',class:'policy-page',tabindex:'-1'});app.replaceChildren(siteHeader(market?'market':'policy'),main,siteFooter());return main;}
function eventClaims(snapshot,event){return event.claimIds.map(id=>snapshot.claims.find(c=>c.id===id)).filter(Boolean);}
function recordJurisdiction(snapshot,event){return snapshot.instruments.find(i=>i.id===event.instrument)?.jurisdiction||'';}
function filterEvents(snapshot,params,market){
  const cutoff=Date.now();
  if((params.get('type') && params.get('type')!=='policy')||params.get('category')||params.get('period')||params.get('topic'))return [];
  return snapshot.events.filter(event=>{
    const query=params.get('q')?.trim().toLowerCase();
    if(query&&!JSON.stringify([snapshot.instruments.find(i=>i.id===event.instrument)?.title,event.summary]).toLowerCase().includes(query))return false;
    const claims=eventClaims(snapshot,event);const markets=new Set(claims.flatMap(c=>c.markets));
    if((market||params.get('market'))&&!markets.has(market||params.get('market')))return false;
    if(params.get('jurisdiction')&&recordJurisdiction(snapshot,event)!==params.get('jurisdiction'))return false;
    if(params.get('lifecycle')&&event.to!==params.get('lifecycle'))return false;
    if(params.get('mechanism')&&!claims.some(c=>c.mechanism===params.get('mechanism')))return false;
    const dates=[event.effectiveAt,event.consultationClosesAt,...claims.filter(c=>c.kind==='date' && c.predicate==='deadline_at').map(c=>c.value)].filter(Boolean).map(value=>Date.parse(value)+(/^\d{4}-\d{2}-\d{2}$/.test(value)?86400000-1:0));
    if(params.get('deadline')==='upcoming'&&!dates.some(t=>t>=cutoff&&t<=cutoff+90*86400000))return false;
    if(!matchesVerificationFreshness(event,params.get('freshness'),cutoff))return false;
    if(params.get('review')==='pending'&&!snapshot.reviews.some(r=>r.status==='pending_reassessment'&&event.claimIds.includes(r.claim)))return false;
    if(params.get('strength')==='official'&&!claims.some(c=>c.evidence.some(e=>snapshot.sources.find(s=>s.id===e.source)?.authority==='official')))return false;
    return true;
  }).sort(compareEventVerification);
}
function renderRadar(main,context){
  return renderIntelligenceRadar(main,context,{filterEvents,recordJurisdiction,eventClaims,labelState,eventDateSummary,verificationText,evidenceCard,reviewNotice,resourceURL,date,STATE,TOPICS});
}
function renderHistory(main,{index,snapshot,route,marketIds}){
  const params=getParams();const version=params.get('version')||index.head;const ordinal=index.versions.indexOf(version);const previous=ordinal>0?index.versions[ordinal-1]:null;
  const section=h('section',{class:'policy-history'},h('h2',{},L(['Immutable history and corrections','不可变历史与更正'])),h('p',{class:'policy-meta'},`${L(['Version','版本'])}: ${version}`));
  const historyPage=Math.max(0,Number(params.get('history_page'))||0);const versions=[...index.versions].reverse();
  section.append(h('div',{class:'policy-links'},...versions.slice(historyPage*20,historyPage*20+20).map(hash=>{const p=getParams();p.set('version',hash);return link(`${location.pathname}?${p}`,[hash.slice(0,12),hash.slice(0,12)]);})),versions.length>(historyPage+1)*20?link(`${location.pathname}?${new URLSearchParams({...Object.fromEntries(params),history_page:String(historyPage+1)})}`,['Older versions','更早版本']):'');
  if(previous){
    const differences=h('div',{'aria-busy':'true'},h('p',{},L(['Loading exact before/after changes…','正在读取精确的前后变更…'])));section.append(differences);
    loadPolicySnapshot(index,{version:previous,marketIds}).then(before=>{
      if(!differences.isConnected)return;const changes=policyDiff(before,snapshot);const page=Math.max(0,Number(params.get('diff_page'))||0);differences.replaceChildren(h('h3',{},L(['What changed / why it matters','变更内容／影响机制'])),h('p',{},`${changes.length} ${L(['changed records; prior versions remain available.','条变更记录；旧版本仍可访问。'])}`),...changes.slice(page*20,page*20+20).map(change=>h('details',{},h('summary',{},`${change.kind} · ${change.id}`),h('h4',{},L(['Before','变更前'])),h('pre',{class:'policy-code'},JSON.stringify(change.before,null,2)),h('h4',{},L(['After','变更后'])),h('pre',{class:'policy-code'},JSON.stringify(change.after,null,2)))),changes.length>(page+1)*20?link(`${location.pathname}?${new URLSearchParams({...Object.fromEntries(params),diff_page:String(page+1)})}`,['More changes','更多变更']):'');differences.removeAttribute('aria-busy');
    }).catch(()=>{if(differences.isConnected)differences.replaceChildren(empty(['The prior verified version could not be loaded.','无法读取先前已核实版本。']));});
  }else section.append(h('p',{},L(['First published version. Corrections append history rather than rewriting it.','首个发布版本。更正会追加历史，而非覆盖历史。'])));
  main.append(section);
}
function renderDossier(main,{snapshot,index,route,markets}){
  const instrument=snapshot.instruments.find(i=>i.id===route.id);if(!instrument){main.append(heading(['POLICY DOSSIER','政策档案'],['No verified dossier at this address','此地址暂无已核实档案']),empty(['This instrument is unavailable in the selected published version.','所选发布版本不包含此政策文件。']));return;}
  const events=snapshot.events.filter(e=>e.instrument===instrument.id);const claims=snapshot.claims.filter(c=>c.instrument===instrument.id);const latest=events.at(-1);
  main.append(link(cleanBack(getParams().get('from')),['← Back to research','← 返回研究']),
    heading(['POLICY DOSSIER','政策档案'],instrument.title),
    h('p',{class:'policy-meta'},`${instrument.jurisdiction} · ${instrument.officialId} · ${labelState(instrument.state)}`));
  if(instrument.currentness)main.append(h('p',{class:'policy-meta','data-policy-currentness':instrument.currentness.status},L(['Current law: not established.','现行法律状态：尚未确立。'])+' '+L(instrument.currentness.scope)));
  if(instrument.provision){const parent=snapshot.instruments.find(i=>i.id===instrument.provision.parent);main.append(h('p',{class:'policy-meta'},L(['Provision-specific status','条款层级状态']),` · ${instrument.provision.locator} · `,link(resourceURL('dossiers',parent.id,getParams().get('version')),parent.title)));}
  const provisions=snapshot.instruments.filter(i=>i.provision?.parent===instrument.id);
  if(provisions.length)main.append(h('section',{class:'policy-provisions'},h('h2',{},L(['Separate provision commencement','条款分别生效'])),h('p',{},L(['The instrument status does not mean every provision has commenced. Open each cited schedule or clause for its own dates.','文件状态不代表所有条款均已生效。请逐项查看所引用附表或条款的日期。'])),h('ul',{},...provisions.map(i=>h('li',{},link(resourceURL('dossiers',i.id,getParams().get('version')),i.title),` · ${i.provision.locator} · ${labelState(i.state)}`)))));
  const dates=[['Announcement','公告',latest?.announcedAt],['Published document','文件公布',latest?.publishedAt],['Document dated','文件落款',latest?.recordDatedAt],['Consultation closes','征询截止',latest?.consultationClosesAt],['Adopted','通过决定',latest?.adoptedAt],['Commencement / effective date','施行／生效日期',latest?.effectiveAt],['Author source check','作者来源检查',eventVerification(latest).at,eventVerification(latest).label]];
  main.append(h('dl',{class:'policy-dates'},...dates.map(([en,zh,value,fallback])=>h('div',{},h('dt',{},L([en,zh])),h('dd',{},value?date(value):fallback?L(fallback):unknown())))),reviewNotice(snapshot,claims.map(c=>c.id),markets),h('h2',{},L(['Instrument lifecycle','文件生命周期'])),h('ol',{class:'policy-timeline'},...events.map(e=>h('li',{},h('span',{class:'policy-meta'},eventDateSummary(e)+' · '+verificationText(e)),h('strong',{},` · ${labelState(e.to)}`),h('p',{},L(e.summary)),e.corrects?h('p',{},`${L(['Correction to','更正对象'])}: ${e.corrects}`):null))),h('h2',{},L(['Policy-only impact','政策层面影响'])),impactExhibits(snapshot,claims.map(c=>c.id)),h('h2',{},L(['Original evidence and interpretation','原始证据与解读'])),...claims.map(c=>evidenceCard(snapshot,c)));
  const stories=snapshot.stories.filter(s=>s.instrumentIds.includes(instrument.id));main.append(h('div',{class:'policy-links'},...stories.map(s=>link(resourceURL('stories',s.id,getParams().get('version')),s.title))));renderHistory(main,{index,snapshot,route,marketIds:markets.map(m=>m.manifest.id)});
}
function renderStory(main,{snapshot,index,route,markets}){
  const story=snapshot.stories.find(s=>s.id===route.id);if(!story){main.append(heading(['POLICY STORY','政策叙事'],['No verified story at this address','此地址暂无已核实叙事']),empty(['Unreviewed policy drafts are not published here.','此处不发布未经复核的政策草稿。']));return;}
  const params=getParams();const depth=['brief','guided','explorer'].includes(params.get('depth'))?params.get('depth'):'guided';main.classList.add('policy-story');
  main.append(link(cleanBack(params.get('from')),['← Back to research','← 返回研究']),heading(['POLICY GUIDE','政策解读'],story.title));
  // Keep prior narratives intact, including on historical routes. Surface
  // subsequent transitions outside the guide's original evidence graph.
  for (const id of story.instrumentIds) {
    const history=snapshot.events.filter(e=>e.instrument===id);
    const lastCited=history.findLastIndex(e=>e.claimIds.some(c=>story.claimIds.includes(c)));
    if(lastCited<0 || !history.slice(lastCited+1).some(e=>e.kind==='transition')) continue;
    const latest=history.at(-1);
    main.append(h('aside',{class:'policy-notice','data-newer-policy':id},
      h('strong',{},L(['This guide covers an earlier stage.','本解读基于较早阶段的文件。'])),
      h('p',{},L(latest.summary)),
      link(resourceURL('dossiers',id,params.get('version')),['Read the subsequent decision','查看后续决定'])));
  }
  main.append(h('p',{},L(story.answer)),h('p',{class:'policy-meta'},L(['Policy interpretation is separate from the approved investment thesis.','政策解读独立于已批准投资论点。'])),reviewNotice(snapshot,story.claimIds,markets),h('nav',{class:'policy-links','aria-label':L(['Reading depth','阅读深度'])},...[[ 'brief',['Summary','结论']],['guided',['Full analysis','完整解读']],['explorer',['Evidence explorer','证据探索']]].map(([id,label])=>{const next=getParams();next.set('depth',id);return link(`${location.pathname}?${next}`,label,depth===id?'is-active':'',depth===id?{'aria-current':'page'}:{});})),h('h2',{},L(['What could change this policy interpretation','什么会改变本项政策解读'])),h('p',{},L(story.changesIf)));
  if(depth==='guided'){
    main.append(h('nav',{class:'policy-links','aria-label':L(['Story chapters','叙事章节'])},...story.chapters.map(c=>link(`#policy-section-${c.id}`,c.title))),...story.chapters.map(c=>h('article',{id:`policy-section-${c.id}`,'data-policy-section':c.id},h('h2',{},L(c.title)),h('p',{},L(c.text)),c.scene?renderPolicyScene(c.scene,snapshot):null,h('div',{class:'policy-links'},
          c.claimIds.map((id,i)=>link(`${location.pathname}?${new URLSearchParams({...Object.fromEntries(params),depth:'explorer'})}#claim-${id}`,
            [`Evidence ${i+1}`,`依据 ${i+1}`],'',{title:L(snapshot.claims.find(claim=>claim.id===id)?.text)}))))));
    const section=params.get('section');if(section)main.querySelector(`[data-policy-section="${CSS.escape(section)}"]`)?.scrollIntoView({block:'start'});
    const observer=new IntersectionObserver(entries=>{if(!main.isConnected){observer.disconnect();return;}const visible=entries.find(e=>e.isIntersecting);if(visible){const p=getParams();p.set('section',visible.target.dataset.policySection);history.replaceState(history.state,'',`${location.pathname}?${p}`);}},{rootMargin:'-10% 0px -65% 0px'});main.querySelectorAll('[data-policy-section]').forEach(n=>observer.observe(n));
  }
  if(depth==='explorer')main.append(h('h2',{},L(['One canonical evidence graph','同一份规范证据图谱'])),impactExhibits(snapshot,story.claimIds),...story.claimIds.map(id=>evidenceCard(snapshot,snapshot.claims.find(c=>c.id===id))));
  main.append(h('div',{class:'policy-links'},...story.instrumentIds.map(id=>link(resourceURL('dossiers',id,params.get('version')),
    snapshot.instruments.find(instrument=>instrument.id===id).title))));renderHistory(main,{index,snapshot,route,marketIds:markets.map(m=>m.manifest.id)});
}
function renderComparison(main,{snapshot,markets,current}){
  const pilots=['de','gb','nem','wa'];
  const names=pilots.map(id=>markets.find(m=>m.manifest.id===id)?.manifest.name||[id,id]);
  const params=getParams();
  main.append(link(cleanBack(params.get('from')),['← Back to research','← 返回研究']),
    heading(['POLICY COMPARISON','政策比较'],['Compare mechanisms, keep the basis visible','比较机制，保留口径'],
      ['Four pilot markets. A decision can precede its effective date. Open the evidence to check project eligibility. An empty cell indicates a gap in coverage.',
       '本表仅比较四个试点市场。决定通过后可能尚未生效，须逐项核对适用条件。空缺代表证据不足。']));
  // Keep the underlying ledger and archived reading order intact.
  const transitions=new Map(snapshot.events.filter(e=>e.kind==='transition').map(e=>[e.instrument,e]));
  const stage=c=>{
    const event=transitions.get(c.instrument);
    return event ? (event.claimIds.includes(c.id) ? 1 : -1) : 0;
  };
  const topic = h('select', {id:'policy-topic'},
    h('option',{value:''},L(['All topics','全部主题'])),
    TOPICS.map(([id,label])=>h('option',{value:id},L(label))));
  const rows=TOPICS.map(([mechanism,label])=>h('tr',{'data-topic':mechanism},
    h('th',{scope:'row'},L(label)),pilots.map(market=>{
      const claims=snapshot.claims.filter(c=>c.markets.includes(market)&&c.mechanism===mechanism);
      if(!claims.length)return h('td',{class:'policy-meta'},L(['No verified policy evidence','暂无已核实政策证据']));
      if(current)claims.sort((a,b)=>stage(b)-stage(a));
      const evidence = c=>h('div',{},
        stage(c) ? h('small',{class:'policy-meta'},stage(c)>0
          ? L(['Latest status change on file','档案内最近一次状态变化'])+' · '+labelState(transitions.get(c.instrument).to)
          : L(['Background · check subsequent status changes','背景依据 · 须核对后续状态变化'])) : null,
        h('p',{},L(c.text)),
        link(resourceURL('dossiers',c.instrument,params.get('version'))+'#claim-'+c.id,['Source and legal scope','来源与法律范围']));
      return h('td',{},evidence(claims[0]),claims.length>1?h('details',{},
        h('summary',{},L([`Show ${claims.length-1} more`,`另有 ${claims.length-1} 条依据`])),claims.slice(1).map(evidence)):null);
    })));
  const filter=()=>rows.forEach(row=>{row.hidden=!!topic.value&&row.dataset.topic!==topic.value;});
  topic.value=params.get('topic')||'';
  topic.addEventListener('change',()=>{
    const url=new URL(location.href);
    if(topic.value)url.searchParams.set('topic',topic.value);
    else url.searchParams.delete('topic');
    history.replaceState(history.state,'',url);
    filter();
  });
  filter();
  main.append(h('label',{class:'policy-topic',for:'policy-topic'},L(['Compare by topic','按主题比较']),topic),
    h('div',{class:'policy-table-scroll policy-matrix',tabindex:'0',role:'region','aria-label':L(['Policy comparison table','政策比较表'])},
      h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'},L(['Mechanism','机制'])),
        names.map(name=>h('th',{scope:'col'},L(name))))),h('tbody',{},rows))),
    h('h2',{},L(['Quantitative compatibility','量化口径兼容性'])),
    h('p',{class:'policy-meta'},L(['Check currency, units, dates, technology, contract terms, tax and market definitions before comparing amounts.',
      '比较金额前，先核对币种、单位、日期、技术、合同、税务及市场定义。'])));
  const impacts=pilots.map(id=>snapshot.impacts.find(i=>snapshot.claims.find(c=>c.id===i.claim)?.markets.includes(id)));
  const checks=[];
  for(let a=0;a<pilots.length;a++)for(let b=a+1;b<pilots.length;b++){
    const result=impactCompatibility(impacts[a],impacts[b]);
    checks.push(h('li',{},L(names[a]),' / ',L(names[b]),h('strong',{},L(result.state==='comparable'?
      ['Same declared basis. Check sources.','口径相同，请核查来源。']:result.state==='not_available'?
      ['Not available','暂无数据']:['Not comparable','不可比较']))));
  }
  main.append(h('ul',{class:'policy-checks'},checks));
}
export async function renderPolicyPage(app,{route,market=null,markets=[]}){
  document.title=market?L(market.manifest.name)+' | '+L(['Intelligence','情报']):L(['Global BESS | Policy & industry intelligence','全球储能 | 政策与行业情报']);
  const main=shell(app,market);main.append(empty(['Loading verified policy evidence…','正在读取已核实政策证据…']));main.setAttribute('aria-busy','true');
  try{
    const isRadar=!['dossier','story','compare'].includes(route.kind);
    const blank={instruments:[],events:[],claims:[],sources:[],stories:[],impacts:[],links:[],reviews:[]};
    const [policyResult,newsResult,researchResult]=await Promise.allSettled([
      (async()=>{const index=await loadPolicyIndex();return {index,snapshot:index?await loadPolicySnapshot(index,{version:route.version||index.head,marketIds:markets.map(m=>m.manifest.id)}):blank};})(),
      isRadar?loadNews():Promise.resolve(null),
      isRadar && !getParams().has('version') ? loadResearch() : null,
    ]);
    if(!isRadar&&policyResult.status==='rejected')throw policyResult.reason;
    const {index,snapshot}=policyResult.status==='fulfilled'?policyResult.value:{index:null,snapshot:blank};
    if(!main.isConnected)return;main.replaceChildren();main.removeAttribute('aria-busy');
    const current=!route.version || route.version===index?.head;
    if(!isRadar && snapshot.createdAt)main.append(h('p',{class:'policy-meta','data-policy-edition':''},
      L(current?['Evidence snapshot','政策证据快照']:['Archived evidence','历史证据版本']),
      ' · ',snapshot.createdAt.slice(0,10),' · ',L(['Snapshot date and legal effective date may differ.','快照日期与法规生效日可能不同。'])));
    if(route.kind==='dossier'||route.kind==='story'){
      const draw=route.kind==='dossier' ? renderDossier : renderStory;
      draw(main,{snapshot,index,route,markets});
      const target=location.hash;
      // SPA navigation uses pushState. Let the shared navigation handler move
      // keyboard focus to the cited claim instead of the dossier heading.
      const evidence=/^#claim-[a-z0-9_-]+$/.test(target) && main.querySelector(target);
      if (evidence) {
        evidence.setAttribute('data-route-focus','');
        requestAnimationFrame(()=>{
          if(main.isConnected && location.hash===target) evidence.scrollIntoView({block:'start',behavior:'instant'});
        });
      }
      return;
    }
    if(route.kind==='compare')return renderComparison(main,{snapshot,current,markets});
    renderRadar(main,{snapshot,index,route,market,markets,news:newsResult.status==='fulfilled'?newsResult.value:null,
      research:researchResult.value,researchError:researchResult.status==='rejected',
      policyError:policyResult.status==='rejected',newsError:newsResult.status==='rejected'});
  }catch{if(!main.isConnected)return;main.replaceChildren(heading(['POLICY INTELLIGENCE','政策情报'],['Verified policy evidence is unavailable','已核实政策证据暂不可用']),empty(['The published snapshot failed to load or validate. It has not been replaced with drafts or guessed facts.','发布快照未能读取或通过校验。系统不会以草稿或推测事实替代。']),link('/policy',['Return to the Radar','返回雷达']));main.removeAttribute('aria-busy');}
}
