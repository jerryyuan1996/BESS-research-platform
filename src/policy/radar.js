import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { navigate } from '../app/router.js';
import { link } from '../experience/chrome.js';
import { eventVerification } from '../../policy/dates.mjs';
import { JURISDICTIONS, MARKET_JURISDICTION, NEWS_CATEGORIES, filterNews, coverageRows } from './intelligence.js';
import { newsTextPair,hasNewsTranslation } from '../news/localization.js';
import { SOURCE_CHECKS,SOURCE_CHECK_DATE } from './source-checks.js';
import { policySourceTitle } from './source-titles.zh.js';
import { filterNotes, NOTE_KINDS } from './observations.js';
import { noteCard, notePreview, observationTools } from './observationView.js';

const POLICY_FILTERS = ['lifecycle','mechanism','deadline','freshness','strength','review'];
const NEWS_FILTERS = ['category','period'];
let returnToItem = null;

// The calendar is an independent research view. It follows the investment
// market but never inherits the event feed's title or news filters.
function marketWatch(headlines, marketId) {
  const anchors = ['#event-watch','#bell','#calendar','#risk-watch','#outcomes','#internal-review','#unconfirmed'];
  const watch = h('details', {class:'intelligence-watch', id:'event-watch'},
    h('summary', {}, L(['Opportunities, risks & market calendar','机会提示、风险与市场日历'])));
  let loaded = false;
  const setHash = hash => history.replaceState(history.state,'',location.pathname+location.search+hash);
  const position = () => {
    if (!watch.isConnected || !watch.open || !anchors.includes(location.hash)) return;
    const target = watch.querySelector(location.hash) || watch;
    target.scrollIntoView({block:'start',behavior:'instant'});
  };
  watch.addEventListener('toggle', async () => {
    if (!watch.isConnected) return;
    if (!watch.open) { if (anchors.includes(location.hash)) setHash(''); return; }
    if (!anchors.includes(location.hash)) setHash('#event-watch');
    if (loaded) return;
    loaded = true;
    const status = h('p', {class:'policy-meta',role:'status'}, L(['Loading calendar…','正在加载日历…']));
    watch.append(status);
    try {
      const {renderEventWatch} = await import('../news/newsPage.js');
      if (!watch.isConnected) return;
      renderEventWatch(watch, {headlines,marketId});
      status.remove();
      requestAnimationFrame(position);
    } catch {
      loaded = false;
      status.textContent = L(['Calendar unavailable. Close and reopen to retry.','日历暂不可用，收起再展开可重试。']);
      watch.addEventListener('toggle', () => status.remove(), {once:true});
    }
  });
  if (anchors.includes(location.hash)) watch.open = true;
  return watch;
}

function researchLinks(snapshot, market, markets, resourceURL, version) {
  const available = new Set(snapshot.claims.flatMap(claim => claim.markets));
  const links = h('nav', {class:'policy-guides','aria-label':L(['Policy research','政策研究'])});
  if (market && !available.has(market.manifest.id)) {
    links.append(h('span',{},L(['This market has no policy dossier in this edition.','本期政策档案尚未覆盖该市场。'])),
      link('/markets/'+market.manifest.slug+'#overview', ['Review market evidence →','查看市场研究依据 →']));
    return links;
  }
  links.append(h('span',{},market ? L(['Market guide','市场解读']) :
    L([`Policy guides · ${available.size} of ${markets.length} markets`,`政策档案覆盖 ${available.size} / ${markets.length} 个市场`])));
  const guided = new Set();
  for (const story of snapshot.stories) {
    const ids = new Set(snapshot.claims.filter(c => story.claimIds.includes(c.id)).flatMap(c => c.markets));
    if (market && !ids.has(market.manifest.id)) continue;
    for (const id of ids) guided.add(id);
    const names = markets.filter(m => ids.has(m.manifest.id)).map(m => L(m.manifest.shortName || m.manifest.name));
    links.append(link(resourceURL('stories',story.id,version), market || !names.length ? story.title : names.join(' / '),
      'policy-guide', {title:L(story.title)}));
  }
  for (const {manifest:m} of markets) {
    if (!available.has(m.id) || guided.has(m.id) || (market && market.manifest.id!==m.id)) continue;
    const filter=new URLSearchParams({type:'policy',market:m.id,...(version?{version}:{})});
    links.append(link('/policy?'+filter+'#radar',market ? ['Market policy events','本市场政策事件'] : m.shortName||m.name,'policy-guide'));
  }
  links.append(link(resourceURL('compare',null,version),['Compare policy mechanisms','比较政策机制']));
  return links;
}

export function renderIntelligenceRadar(main, {snapshot,index,market,markets,news,research,policyError,newsError,researchError}, helpers) {
  const {filterEvents,recordJurisdiction,eventClaims,labelState,eventDateSummary,verificationText,evidenceCard,reviewNotice,resourceURL,date,STATE,TOPICS} = helpers;
  const params = new URLSearchParams(location.search), marketId = market?.manifest.id;
  let feed;
  function update(key,value) {
    if(key==='selected'&&!value)returnToItem=params.get('selected');
    const next = new URLSearchParams(location.search);
    value ? next.set(key,value) : next.delete(key);
    if (key === 'type') for (const field of [...POLICY_FILTERS,...NEWS_FILTERS,'topic']) next.delete(field);
    if (POLICY_FILTERS.includes(key) || NEWS_FILTERS.includes(key)) next.delete('topic');
    if (POLICY_FILTERS.includes(key) && value) { next.set('type','policy'); for (const field of NEWS_FILTERS) next.delete(field); }
    if (NEWS_FILTERS.includes(key) && value) { next.set('type','news'); for (const field of POLICY_FILTERS) next.delete(field); }
    if (!['selected','panel','page'].includes(key)) { next.delete('selected'); next.delete('page'); next.delete('list_y'); }
    if (key === 'page') next.delete('selected');
    if (key === 'selected' && feed) next.set('list_y',String(Math.round(feed.scrollTop)));
    navigate(`${location.pathname}${next.size?'?'+next:''}`);
  }
  const countryOf = event => recordJurisdiction(snapshot,event);
  const scope = new URLSearchParams(params); scope.delete('jurisdiction');
  const coverage = coverageRows(filterEvents(snapshot,scope,marketId),filterNews(news?.items || [],scope,marketId),countryOf,filterNotes(research,scope,marketId));
  const events = filterEvents(snapshot,params,marketId), items = filterNews(news?.items || [],params,marketId);
  const notes = filterNotes(research,params,marketId);
  const scopedMarket=market || markets.find(m => m.manifest.id===params.get('market'));
  const scopeId=scopedMarket?.manifest.id;
  const totalEvents=filterEvents(snapshot,new URLSearchParams(),scopeId);
  const totalNews=filterNews(news?.items||[],new URLSearchParams(),scopeId);
  const totalNotes = filterNotes(research,new URLSearchParams(),scopeId);
  const pendingCount = filterNotes(research,new URLSearchParams('type=pending'),scopeId).length;
  const mode = params.get('type') || '';
  const types = [['',['All intelligence','全部情报']],['policy',['Policy','政策']]];
  if (research?.pending.length) types.push(['pending',[`Policy review · ${pendingCount}`,`政策待审 · ${pendingCount}`]]);
  if (research) types.push(['observation',['Market observations','市场观察']]);
  types.push(['news',['Industry news','行业新闻']]);
  const entries = [...events.map(event=>({kind:'policy',id:event.id,event,t:eventVerification(event).at || ''})),
    ...items.map(item=>({kind:'news',id:item.id,item,t:item.t})),
    ...notes.map(note=>({kind:'note',id:note.id,note,t:note.t}))
  ].sort((a,b)=>b.t.localeCompare(a.t)||(b.event?.publishedAt||'').localeCompare(a.event?.publishedAt||'')||a.id.localeCompare(b.id));
  const pageSize = mode ? 20 : 32;
  const page = Math.max(0,Math.min(Math.floor(Number(params.get('page')))||0,Math.max(0,Math.ceil(entries.length/pageSize)-1)));
  const counts = (number,label,caption) => h('div',{},h('strong',{},String(number)),h('span',{},L(label)),h('small',{},caption));
  main.append(h('header',{class:'intelligence-head'},
    h('div',{class:'policy-heading'},h('div',{},
      h('div',{class:'policy-kicker'},L(['POLICY & INDUSTRY INTELLIGENCE','政策与行业情报'])),
      h('h1',{},market?`${L(market.manifest.name)} · ${L(['Intelligence radar','情报雷达'])}`:L(['Global intelligence radar','全球情报雷达'])),
      h('p',{class:'policy-meta'},L(['Policy, news and observations update separately. Zero events means no matching records here. Verify effective dates and eligibility before revising assumptions.',
        '政策、新闻与市场观察各有更新日期。零条仅代表这里没有匹配记录。调整项目假设前，先核对生效日和适用条件。'])))),
    h('div',{class:'intelligence-summary'+(research?' has-observations':'')},
      counts(index?totalEvents.length:'—',['Policy events','政策事件'],index?
        `${L(params.has('version') && params.get('version')!==index.head ? ['Historical snapshot · archive','历史快照 · 旧版'] : ['Historical snapshot · on file','本版政策快照'])} · ${date(snapshot.createdAt || index.publishedAt)}` : L(['No verified snapshot available','暂无已核实快照'])),
      counts(news?totalNews.length:'—',['Industry headlines','行业新闻'],news?
        `${L(['Feed checked','新闻源检查'])} · ${date(news.snapshot.fetchedAt)}` : L(['Feed unavailable','新闻源暂不可用'])),
      research ? counts(totalNotes.length,['Market observations','市场观察'],
        L(['Changes, outlooks & signals','市场变化、展望与异动'])) : null)));
  if (index) main.append(researchLinks(snapshot,scopedMarket,markets,resourceURL,params.get('version')));
  if (market) main.append(link('/markets/'+market.manifest.slug,['← Back to market','← 返回市场'],'ix-text-link'));
  main.append(marketWatch(news?.items || [],scopeId));
  const typeBar = h('div',{class:'policy-switch intelligence-types',role:'group','aria-label':L(['Information type','情报类型'])},...types.map(([id,label])=>h('button',{type:'button','data-intelligence-type':id||'all','aria-pressed':String(mode===id),onclick:()=>update('type',id)},L(label))));
  const filters=h('form',{class:'policy-filters','aria-label':L(['Intelligence filters','情报筛选']),onsubmit:e=>{e.preventDefault();update('q',search.value.trim());}});
  function select(host,key,label,options) {
    const control=h('select',{id:`policy-${key}`,'aria-label':L(label),onchange:e=>update(key,e.target.value)},h('option',{value:''},L(['All','全部'])),...options.map(([value,text])=>h('option',{value},L(text))));
    control.value=params.get(key)||'';host.append(h('label',{for:`policy-${key}`},L(label),control));
  }
  if(!market)select(filters,'market',['Investment market','投资市场'],markets.map(m=>[m.manifest.id,m.manifest.name]));
  select(filters,'jurisdiction',['Jurisdiction','司法辖区'],[...coverage.map(row=>[row.id,row.label]),['unmapped',['Global / location unspecified','全球／地区未明确']]]);
  const search=h('input',{type:'search',name:'q',value:params.get('q')||'',placeholder:L(['Title or summary','标题或摘要']),'aria-label':L(['Search intelligence','搜索情报'])});
  filters.append(h('label',{class:'intelligence-search'},L(['Search','搜索']),h('div',{},search,h('button',{type:'submit'},L(['Search','搜索'])))));
  if([...params.keys()].some(key=>!['panel','selected','list_y','page'].includes(key)))filters.append(h('button',{type:'button',class:'intelligence-reset',onclick:()=>navigate(location.pathname)},L(['Reset filters','重置筛选'])));
  const advanced=h('details',{class:'intelligence-advanced',...([...POLICY_FILTERS,...NEWS_FILTERS].some(key=>params.get(key))?{open:''}:{})},h('summary',{},L(['More filters','更多筛选'])));
  const policyFields=h('div',{class:'policy-filters'}),newsFields=h('div',{class:'policy-filters'});
  select(policyFields,'lifecycle',['Legal lifecycle','法律阶段'],Object.entries(STATE));select(policyFields,'mechanism',['Mechanism / topic','机制／主题'],TOPICS);
  select(policyFields,'deadline',['Deadline','期限'],[['upcoming',['Within 90 days','未来90天']]]);select(policyFields,'freshness',['Author source check','作者来源检查'],[['recent',['Within 7 days','最近7天']],['stale',['More than 7 days','超过7天']]]);
  select(policyFields,'strength',['Evidence strength','证据强度'],[['official',['Official source','官方来源']]]);select(policyFields,'review',['Investment review','投资复核'],[['pending',['Pending reassessment','待复核']]]);
  select(newsFields,'category',['News topic','新闻主题'],Object.entries(NEWS_CATEGORIES));select(newsFields,'period',['News published','新闻发布日期'],[['7',['Last 7 days','最近7天']],['30',['Last 30 days','最近30天']],['90',['Last 90 days','最近90天']]]);
  advanced.append(h('h3',{},L(['Policy filters','政策筛选'])),policyFields,h('h3',{},L(['News filters','新闻筛选'])),newsFields);
  main.append(h('div',{class:'policy-tools'},typeBar,filters));
  if (mode === 'observation' && research) {
    const topics = new URLSearchParams(params); topics.delete('topic');
    main.append(observationTools(research,filterNotes(research,topics,marketId),params,update,markets,scopeId));
  } else if (mode === 'pending') {
    main.append(h('p',{class:'policy-meta',role:'status'},L(research?.pending.length
      ? ['Local review queue · These notices are outside the verified policy snapshot. Check applicability and effective dates in each source.',
         '本地政策待审清单 · 以下公告尚未纳入已核实的政策快照。适用范围和生效日期需逐项核对原文。']
      : ['Local review queue unavailable in this view.','当前视图无法查看本地待审清单。'])));
  } else main.append(advanced);
  if (researchError) main.append(h('p',{class:'intelligence-load-status',role:'status'},L(['Market observations unavailable.','市场观察暂不可用。'])));
  if(policyError)main.append(h('div',{class:'intelligence-load-status',role:'status'},h('h2',{},L(['Verified policy evidence is unavailable','已核实政策证据暂不可用'])),h('p',{},L(['The policy snapshot could not be validated. Available news remains readable.','政策快照未能通过读取或校验，仍可阅读已获取的新闻。']))));
  else if(!index)main.append(h('p',{class:'policy-meta'},L(['No verified policy snapshot has been published.','尚未发布已核实政策快照。'])));
  if(newsError)main.append(h('p',{class:'intelligence-load-status',role:'status'},L(['News could not be loaded. Policy evidence remains available.','新闻暂时无法加载，政策证据仍可使用。'])));
  const panel=params.get('panel')==='map'?'map':'feed';
  main.append(h('div',{class:'policy-switch policy-mobile-switch','aria-label':L(['Mobile radar view','移动端雷达视图'])},...['feed','map'].map(id=>h('button',{type:'button','aria-pressed':String(panel===id),onclick:()=>update('panel',id)},L(id==='feed'?['Event feed','事件列表']:['Coverage map','覆盖地图'])))));
  const map=h('div',{class:'policy-map','aria-busy':'true'});
  const countLabel=row=>mode==='pending' ? L(['Awaiting review','待审'])+' '+row.pendingCount :
    `${L(['Policy','政策'])} ${row.policyCount} · ${L(['News','新闻'])} ${row.newsCount}` +
    (row.observationCount ? ' · '+L(['Observations','观察'])+' '+row.observationCount : '');
  const mapPane=h('section',{class:'policy-map-pane'},h('div',{class:'intelligence-pane-heading'},h('h2',{},L(['Coverage by region','各地区覆盖情况'])),h('span',{class:'policy-meta'},L(['Night lights · 2016','夜光底图 · 2016']))),map,
    h('div',{class:'intelligence-legend'},
      mode==='pending' ? h('span',{class:'intelligence-note-key'},L(NOTE_KINDS.pending)) : [
        h('span',{class:'intelligence-policy-key'},L(['Policy evidence','政策证据'])),
        h('span',{class:'intelligence-news-key'},L(['Industry news','行业新闻'])),
        research ? h('span',{class:'intelligence-note-key'},L(['Market observations','市场观察'])) : null]),
    h('p',{class:'policy-meta'},L(['Items can cover multiple regions. Those without a location stay in the list.','同一条情报可涉及多个地区。未标明地区的条目仍显示在列表中。'])),
    h('div',{class:'policy-jurisdictions'},...coverage.filter(row=>row.count||params.get('jurisdiction')===row.id).map(row=>h('button',{type:'button','data-jurisdiction':row.id,'aria-label':`${L(row.label)} · ${countLabel(row)}`,'aria-pressed':String(params.get('jurisdiction')===row.id),onclick:()=>update('jurisdiction',params.get('jurisdiction')===row.id?'':row.id)},h('span',{},L(row.label)),h('small',{},countLabel(row))))));
  const jurisdiction = params.get('jurisdiction');
  // Regional news can span markets. Never infer one investable market from a country.
  const related = markets.filter(({manifest:m}) => jurisdiction
    ? MARKET_JURISDICTION[m.id] === jurisdiction && (!scopeId || m.id === scopeId)
    : m.id === scopeId);
  if (related.length) {
    const label = related.some(m=>m.loadProfile) ? ['View on globe', '在地球仪上查看'] : ['View the grid', '查看电网'];
    map.after(h('nav', {class:'policy-grid-links', 'aria-label':L(label)}, h('span',{},L(label)),
      ...related.map(({manifest:m})=>link('/?orbit='+m.id,L(m.shortName||m.name)+' ↗'))));
  }
  feed=h('div',{class:'policy-feed',tabindex:'0','aria-label':L(['Intelligence event feed','情报事件列表'])});
  const newsTitle=item=>h('button',{type:'button','aria-expanded':String(params.get('selected')===item.id),onclick:()=>update('selected',item.id)},L(newsTextPair(item)));
  for(const entry of entries.slice(page*pageSize,(page+1)*pageSize)) {
    if(entry.kind==='note') { feed.append(noteCard(entry.note,date,params.get('selected'),update)); continue; }
    if(entry.kind==='news') { const item=entry.item;feed.append(h('article',{class:'intelligence-news policy-event-card','data-news-item':item.id},h('div',{class:'policy-tags'},h('span',{class:'intelligence-kind news'},L(['Industry news','行业新闻'])),h('span',{},item.source),h('time',{datetime:item.t},`${L(['Published','发布'])} ${date(item.t)}`)),newsTitle(item),item.summary?h('p',{},L(newsTextPair(item,'summary')).replace(/\s*The post[\s\S]*$/,'')):null,h('div',{class:'policy-tags'},h('span',{},L(NEWS_CATEGORIES[item.category]||['Industry','行业'])),...item.jurisdictions.map(id=>h('span',{},L(JURISDICTIONS[id]||[id,id]))))));continue; }
    const event=entry.event,instrument=snapshot.instruments.find(i=>i.id===event.instrument);
    feed.append(h('article',{class:'policy-event policy-event-card','data-policy-event':event.id},h('div',{class:'policy-tags'},h('span',{class:'intelligence-kind policy'},L(['Policy evidence','政策证据'])),h('span',{},L(JURISDICTIONS[countryOf(event)] || countryOf(event))),h('span',{},labelState(event.to)),event.publishedAt?h('time',{datetime:event.publishedAt},L(['Published','发布'])+' '+date(event.publishedAt)):null,h('time',{'data-policy-verification':'recorded',datetime:eventVerification(event).at},verificationText(event))),h('button',{type:'button',onclick:()=>update('selected',event.id),'aria-expanded':String(params.get('selected')===event.id)},L(instrument.title)),h('p',{},L(event.summary))));
  }
  if(!entries.length)feed.append(h('div',{class:'policy-empty',role:'status'},L(['No intelligence matches these filters.','没有符合筛选条件的情报。'])));
  const breakdown = mode==='pending' ? L(NOTE_KINDS.pending) :
    `${events.length} ${L(['policy','政策'])} / ${items.length} ${L(['news','新闻'])}` + (notes.length ? ` / ${notes.length} ${L(['observations','观察'])}` : '');
  const layout=h('div',{class:'policy-radar','data-panel':panel,id:'radar'},mapPane,h('section',{class:'policy-feed-pane'},h('div',{class:'intelligence-pane-heading'},h('h2',{},`${L(['Matching items','匹配结果'])} · ${entries.length}`),h('span',{class:'policy-meta'},breakdown)),feed,
    h('div',{class:'policy-switch'},page>0?h('button',{type:'button',onclick:()=>update('page',String(page-1))},L(['Previous events','上一页事件'])):null,(page+1)*pageSize<entries.length?h('button',{type:'button',onclick:()=>update('page',String(page+1))},L(['Next events','下一页事件'])):null)));
  const selected=entries.find(e=>e.id===params.get('selected'));
  let preview;
  if(selected) {
    const previewTitle = selected.kind==='note' ? (mode==='pending'?['Policy review preview','待审政策预览']:['Observation preview','市场观察预览']) :
      selected.kind==='policy'?['Policy preview','政策预览']:['News preview','新闻预览'];
    preview=h('aside',{class:'policy-preview',role:'region',tabindex:'-1','aria-label':L(previewTitle)},h('button',{type:'button',class:'btn',onclick:()=>update('selected','')},L(['Close preview','关闭预览'])));
    if(selected.kind==='note') preview.append(notePreview(selected.note,date,markets));
    else if(selected.kind==='policy') { const event=selected.event,instrument=snapshot.instruments.find(i=>i.id===event.instrument),stories=snapshot.stories.filter(s=>s.instrumentIds.includes(instrument.id));
      preview.append(h('h2',{},L(instrument.title)),h('p',{},L(event.summary)),h('p',{class:'policy-meta'},`${labelState(event.to)} · ${eventDateSummary(event)} · ${verificationText(event)}`),...eventClaims(snapshot,event).map(c=>evidenceCard(snapshot,c)),reviewNotice(snapshot,event.claimIds,markets)||'',h('div',{class:'policy-links'},link(resourceURL('dossiers',instrument.id,params.get('version')),['Open policy dossier','打开政策档案']),...stories.map(story=>link(resourceURL('stories',story.id,params.get('version')),story.title))));
    } else { const item=selected.item;preview.append(h('h2',{},L(newsTextPair(item))),h('p',{class:'policy-meta'},`${item.source} · ${L(['Published','发布'])} ${date(item.t)}`),h('p',{},L(newsTextPair(item,'summary')).replace(/\s*The post[\s\S]*$/,'')),h('a',{href:item.url,target:'_blank',rel:'noopener noreferrer'},L(['Read the original article ↗','阅读原始报道 ↗'])),h('div',{class:'policy-links'},...item.markets.map(id=>{const m=markets.find(m=>m.manifest.id===id);return m?link(`/markets/${m.manifest.slug}`,m.manifest.name):null;}))); }
    layout.append(preview);
  }
  main.append(layout);feed.scrollTop=Number(params.get('list_y'))||0;
  if (location.hash === '#radar' && !preview && !returnToItem) requestAnimationFrame(() => {
    if (layout.isConnected && location.hash === '#radar') layout.scrollIntoView({block:'start',behavior:'instant'});
  });
  if(preview){preview.focus({preventScroll:true});preview.scrollIntoView({block:'nearest',behavior:'instant'});}
  else if(returnToItem){main.querySelector(`[data-news-item="${CSS.escape(returnToItem)}"] button, [data-policy-event="${CSS.escape(returnToItem)}"] button, [data-radar-note="${CSS.escape(returnToItem)}"] button`)?.focus({preventScroll:true});returnToItem=null;}
  main.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)update('selected','');});
  import('./map.js').then(({renderPolicyMap})=>{if(!map.isConnected)return;renderPolicyMap(map,{jurisdictions:coverage,selected:jurisdiction,scope:MARKET_JURISDICTION[scopeId],onSelect:id=>update('jurisdiction',jurisdiction===id?'':id)});map.removeAttribute('aria-busy');}).catch(()=>{if(map.isConnected){map.removeAttribute('aria-busy');map.textContent=L(['Map unavailable; use the region buttons below.','地图暂不可用，可使用下方区域按钮。']);}});
  const sources=h('details',{class:'intelligence-sources'},h('summary',{},L(['Sources & update status','来源与更新状态'])));
  const cited = new Set(snapshot.claims.filter(c=>!scopeId || c.markets.includes(scopeId))
    .flatMap(c=>c.evidence.map(e=>e.source)));
  const editionDate = snapshot.createdAt?.slice(0,10);
  const reviewed = snapshot.sources.filter(s=>cited.has(s.id) && s.checkedAt.slice(0,10)===editionDate);
  if (reviewed.length) sources.append(
    h('h3',{},L(['Official documents checked for this edition','本版核对的官方文件'])+' · '+editionDate),
    h('ul',{class:'intelligence-source-checks'},...reviewed.map(s=>h('li',{'data-reviewed-source':s.id},
      h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.publisher+' · '+L(policySourceTitle(s)))))));
  const checkedSources=SOURCE_CHECKS.filter(s=>!(marketId||params.get('market'))||s.market===(marketId||params.get('market')));
  if(checkedSources.length)sources.append(h('h3',{},`${L(['Prior source access checks','历次来源访问核对'])} · ${SOURCE_CHECK_DATE}`),h('ul',{class:'intelligence-source-checks'},...checkedSources.map(s=>h('li',{'data-policy-source-check':s.market},h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},L(s.title)),h('small',{},L(s.mode==='collector'?['Direct collection succeeded','直接采集成功']:['Web reading checked; direct collection restricted','已通过网页阅读核对；直接采集受限']))))));
  sources.append(h('p',{class:'policy-meta','data-policy-historical-scope':'true'},L(['Policy events retain their recorded author source-check dates. A news-feed refresh does not reverify historical policy or establish current law.','政策事件保留原有作者来源检查日期。新闻更新不会重新核实历史政策，也不代表现行法律状态已确认。'])));
  for(const source of news?.snapshot.derived?.sourceStatus||[]) sources.append(h('p',{class:'policy-meta'},h('strong',{},source.source),' · ',L(source.status==='ok'?['Feed checked','新闻源检查成功']:source.status==='retained-previous'?['Previous items retained; latest fetch failed','本次获取失败，保留上次条目']:['Unavailable','暂不可用'])));
  sources.append(h('p',{class:'policy-meta'},L(['New and revised headlines and summaries are translated during the daily news refresh. Read the original in English mode or at the source.','每日抓取新闻时，系统会自动翻译新增或改写的标题和摘要。切换到英文模式或打开来源链接可查看原文。'])));
  const untranslated=(news?.items||[]).filter(item=>!hasNewsTranslation(item)||(item.summary&&!hasNewsTranslation(item,'summary'))).length;
  if(untranslated)sources.append(h('p',{class:'policy-meta'},L([`${untranslated} new or revised articles await Chinese translation and display their original text.`,`${untranslated} 条新增或修订报道的中文译文待补，暂显示来源原文。`])));
  sources.append(link('/data#feeds',['Check public data feeds →','核对公开数据源 →'],'ix-text-link'));
  main.append(sources);
}
