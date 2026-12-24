import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link } from '../experience/chrome.js';
import { INVESTMENT_LOGICS } from './framework.js';
import './outlook.css';

// These schematics describe relationships, never measured magnitudes.
const groups = [
  { title: ['Where is demand?', '需求在哪里？'], start: 0, end: 2 },
  { title: ['What can the site earn?', '电站能赚多少？'], start: 2, end: 4 },
  { title: ['How long can it last?', '优势能维持多久？'], start: 4, end: 7 },
];
const evidence = { observed: ['Observed','已有实据'], proxy: ['Proxy','间接指标'], gap: ['Data gap','待补证据'] };
const diagrams = [
  [['Surplus','富余'], '→', ['Grid','电网'], '→', ['Shortfall','缺口']],
  [['Eligible offers','合格报价'], '→', ['Awards','中标']],
  [['Power','功率'], '×', ['Hours','时长'], '=', ['Energy','电量']],
  [['Receipts','收入'], '−', ['Costs','成本'], '=', ['Net','净额']],
  [['Grid access','接网'], '→', ['First cash','首笔收入']],
  [['Signed terms','已签条款'], '→', ['Debt cover','偿债保障']],
  [['Battery','电池'], '⇄', ['Alternatives','替代方案']],
];

function finding(data, index, select) {
  const logic = data.logics[index];
  return h('button', { type:'button', class:'outlook-finding', 'data-outlook-logic':logic.id,
      'data-evidence':logic.status, 'aria-pressed':String(index===0), onclick:()=>select(index) },
    h('span', {class:'finding-meta'}, h('span',{}, logic.id+' · '+L(INVESTMENT_LOGICS[index].short)), h('span',{}, L(evidence[logic.status]))),
    h('strong', {}, L(logic.takeaway)),
    h('span', {class:'finding-path', 'aria-hidden':'true'}, diagrams[index].map(item=>
      typeof item==='string' ? h('i',{}, item) : h('span',{}, L(item)))));
}

export function renderMarketConclusions(data) {
  const detail = h('div',{class:'finding-evidence','aria-live':'polite'});
  const board = h('div',{class:'outlook-findings'},groups.map(({title,start,end})=>
    h('div',{class:'finding-group'},h('h4',{},L(title)),
      data.logics.slice(start,end).map((_,offset)=>finding(data,start+offset,select)))));
  function select(index, scroll = true) {
    const logic = data.logics[index];
    board.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    detail.replaceChildren(h('h4',{},logic.id+' · '+L(INVESTMENT_LOGICS[index].short)),
      h('p',{},L(logic.reading)),
      h('div',{class:'finding-metric'}, h('strong',{},L(logic.status==='gap' ? ['Evidence needed','需补证据'] : ['Measure','核对指标'])),
        h('span',{},L(logic.metric))),
      h('div',{class:'finding-sources'},h('time',{datetime:data.asOf},data.asOf),
        ...logic.sourceIds.map(id=>{
          const s=data.sources[id];
          return h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer',title:s.locator},s.publisher+' ↗');
        }),
        data.marketId==='pl' && index===5 ? guaranteeLink() : null));
    if (scroll) {
      if (board.clientWidth<760) board.querySelector('[aria-pressed="true"]').after(detail);
      else board.after(detail);
      detail.scrollIntoView({block:'nearest'});
    }
  }
  select(0,false);
  return h('section', { class: 'outlook-conclusions', 'data-conclusions-market': data.marketId },
    h('h3', {}, L(['Seven investment conclusions', '七个投资结论'])),board,detail,
    h('div', { class: 'outlook-implications' },
      h('div', {}, h('h4', {}, L(['Before setting a price', '给项目出价前'])), h('p', {}, L(data.investmentMeaning))),
      h('div', {}, h('h4', {}, L(['What would change the outlook', '什么变化会影响判断'])), h('p', {}, L(data.whatWouldChange)))));
}

function guaranteeLink(){
  return h('a',{class:'ix-text-link',href:'/storage.html?tab=contracts&market=pl&contract=guarantee&lang='+L(['en','zh'])},
    L(['Test Jodłowa’s three-party structure →','测算 Jodłowa 三方保底方案 →']));
}

export function renderMarketOutlook(data, { compact = false, includeConclusions = true } = {}) {
  const section = h('section', {
    class: 'market-outlook' + (compact ? ' is-compact' : ''),
    'data-outlook-market': data.marketId, 'data-outlook-asof': data.asOf,
  },
    h('div', { class: 'outlook-meta' }, h('span', {}, L(['Market snapshot', '当前市场'])),
      h('time', { datetime: data.asOf }, L(['As of ', '截至 ']) + data.asOf)),
    h('h3', { class: 'outlook-headline' }, L(data.headline)),
    h('p', { class: 'outlook-stage' }, L(data.stage)),
    h('p', { class: 'outlook-summary' }, L(data.summary)),
    h('div', { class: 'outlook-demand' }, h('h4', {}, L(data.horizon) + ' · ' + L(['Demand outlook', '需求展望'])), h('p', {}, L(data.demandOutlook)),
      h('p',{class:'outlook-owner'}, L(data.ownerCase)),
      data.marketId==='pl' ? guaranteeLink() : null),
    h('div',{class:'outlook-watch'}, h('h4',{},L(['Signals to watch','跟踪指标'])),
      data.watch.map(w=>h('details',{},h('summary',{},L(w.indicator)),h('p',{},L(w.why))))));
  if (includeConclusions) section.append(renderMarketConclusions(data));
  return section;
}

export function renderBriefingOutlook(data, href) {
  return h('aside', { class: 'briefing-outlook', 'data-briefing-outlook': data.marketId },
    h('p', { class: 'ix-eyebrow' }, L(['Market background', '市场背景'])),
    h('h3', {}, L(data.headline)), h('p', {}, L(data.demandOutlook)),
    h('div', {}, h('time', { datetime: data.asOf }, data.asOf), link(href + '#investment-conclusions', ['Read the seven conclusions', '查看七个投资结论'], 'ix-text-link')));
}
