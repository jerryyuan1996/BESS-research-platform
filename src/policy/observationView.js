import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link } from '../experience/chrome.js';
import { safeURL } from '../../policy/schema.mjs';
import { JURISDICTIONS, MARKET_JURISDICTION } from './intelligence.js';
import { NOTE_KINDS, NOTE_STATUS } from './observations.js';

const external = ({url,source}) => safeURL(url)
  ? h('a',{href:url, target:'_blank', rel:'noopener noreferrer'},source + ' ↗') : null;

function noteTags(item, date) {
  return h('div',{class:'policy-tags'},
    h('span',{class:'intelligence-kind ' + item.kind},L(NOTE_KINDS[item.kind])),
    ...item.jurisdictions.map(id => h('span',{},L(JURISDICTIONS[id]))),
    item.stage ? h('span',{},L(item.stage)) : null,
    h('time',{datetime:item.t},L(item.kind === 'signal' ? ['Through ', '截至 '] : ['Published ', '发布 ']) + date(item.t)));
}

export function noteCard(item, date, selected, update) {
  return h('article',{class:'policy-event-card radar-note','data-radar-note':item.id},
    noteTags(item,date),
    h('button',{type:'button','aria-expanded':String(selected === item.id),onclick:()=>update('selected',item.id)},L(item.title)),
    h('p',{},L(item.summary)),
    h('small',{class:'policy-meta'},item.source),
    item.notice ? h('small',{class:'radar-attribution'},item.notice) : null);
}

function priceComparison({previous,current,unit,timezone}) {
  const compare = (label, field, high) => h('div',{},
    h('strong',{},L(label)),
    ...[previous,current].map(week => h('div',{class:'radar-week'},
      h('span',{},week.from + ' – ' + week.to),
      h('meter',{min:0,max:high,value:week[field],'aria-label':L(label)+' '+week.to}),
      h('b',{},String(week[field])))));
  return h('div',{class:'radar-comparison'},
    compare(['Days with negative prices','出现负价的天数'],'negativeDays',7),
    compare(['Median daily range · '+unit,'日内高低差中位数 · '+unit],'medianRange',Math.max(previous.medianRange,current.medianRange,1)),
    h('small',{class:'policy-meta'},timezone));
}

export function notePreview(item, date, markets) {
  const publication = item.kind === 'outlook' ? ['Review by ', '复核期限 '] : ['Checked ', '来源核对 '];
  return h('div',{class:'radar-note-preview'},
    noteTags(item,date),h('h2',{},L(item.title)),h('p',{},L(item.summary)),
    item.metrics ? priceComparison(item.metrics) : null,
    h('div',{class:'radar-next'},h('strong',{},L(['What to check next','下一步核查'])),h('p',{},L(item.watch))),
    h('p',{class:'policy-meta'},[
      item.eventDate && L(['Event ', '事件发生 ']) + date(item.eventDate),
      item.fetchedAt && L(['Fetched ', '数据获取 ']) + date(item.fetchedAt),
      (item.checkedAt || item.reviewBy) && L(publication) + date(item.checkedAt || item.reviewBy),
      item.kind === 'pending' && L(['Local draft · outside the verified snapshot','本地待审，未纳入已核实快照']),
    ].filter(Boolean).join(' · ')),
    h('div',{class:'policy-links'},external(item),...(item.supporting || []).map(external),
      item.licenceUrl ? external({url:item.licenceUrl,source:L(['Terms','使用条款'])}) : null,
      item.datasetId ? h('a',{href:'/data/public/'+item.datasetId+'.summary.json',target:'_blank',rel:'noopener noreferrer'},L(['Daily data ↗','每日数据 ↗'])) : null),
    item.notice ? h('small',{class:'radar-attribution'},item.notice) : null,
    h('div',{class:'policy-links'},...markets.filter(m=>item.markets.includes(m.manifest.id))
      .map(m=>link('/markets/'+m.manifest.slug+'#overview',m.manifest.name))));
}

export function observationTools(research, notes, params, update, markets, scopeId) {
  const region = params.get('jurisdiction');
  const applies = market => (!scopeId || scopeId === market) && (!region || MARKET_JURISDICTION[market] === region);
  const watch = research.watch.filter(row => applies(row.market));
  const prices = research.prices.filter(row => applies(row.market));
  const labels = new Map(markets.map(m=>[m.manifest.id,m.manifest]));
  const topics = h('div',{class:'radar-topics',role:'group','aria-label':L(['Observation topics','观察主题'])});
  for (const kind of ['','change','outlook','signal']) {
    const count = notes.filter(item => !kind || item.kind === kind).length;
    topics.append(h('button',{type:'button','data-observation-topic':kind || 'all',
      'aria-pressed':String((params.get('topic') || '') === kind),onclick:()=>update('topic',kind)},
      L(NOTE_KINDS[kind] || ['All observations','全部观察']),h('b',{},String(count))));
  }
  const details = h('details',{class:'radar-watchlist'},
    h('summary',{},L([`Tracking ${watch.length} markets · indicators and data status`,`跟踪 ${watch.length} 个市场 · 查看观察指标和数据状态`])),
    h('p',{class:'policy-meta'},L([
      'Indicators come from the dated market reviews. Only the listed price series are scanned automatically. Compare the last 7 complete market days with the previous 7. Flag a change of at least 2 negative-price days or 30% in the median daily range. Only positive baselines qualify for percentage changes.',
      '跟踪指标来自各市场的既有研究。仅列出的电价序列自动检测，比较最近两个完整的 7 天窗口。负价天数相差至少 2 天，或每日最高价与最低价之差的中位数变化至少 30% 时提示。仅当前期中位数大于零时计算百分比。'
    ])),
    h('p',{class:'policy-meta'},L([
      'A negative day has a reported daily low below zero, rounded to 0.01 per MWh. This cannot measure duration, establish an all-time first or estimate earnings. Outlook review dates are editorial reminders.',
      '每日最低价按每 MWh 保留两位小数，低于零计一个负价日。日摘要无法确认持续时长、历史首次或储能收益。展望复核期限是平台设置的提醒。'
    ])));
  const rows = h('div',{class:'radar-watch-grid'});
  for (const row of watch) {
    const m = labels.get(row.market);
    if (!m) continue;
    const feeds = prices.filter(p => p.market === row.market);
    rows.append(h('article',{'data-watch-market':row.market},
      link('/markets/'+m.slug+'#overview',m.name),h('small',{},row.asOf),
      h('ul',{},row.indicators.map(pair => h('li',{},L(pair)))),
      h('div',{class:'policy-meta'},feeds.length ? feeds.map(p=>p.zone+' · '+L(NOTE_STATUS[p.status])).join(' / ') :
        L(['No automatic price check','暂未接入自动电价监测']))));
  }
  details.append(rows);
  return h('section',{class:'radar-observation-tools'},topics,details);
}
