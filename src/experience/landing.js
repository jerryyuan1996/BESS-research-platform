import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { siteHeader, siteFooter, link, eyebrow } from './chrome.js';
import { INVESTMENT_LOGICS } from '../marketOutlook/framework.js';
import { FUND_SCREEN } from './fundScreen.js';
import './landing.css';

const percent=x=>(100*x).toFixed(2)+'%';
const groups=[
  [['Who pays and for how long?', '谁付钱，能收几年？'], ['L1','L6']],
  [['Can the site still compete when it opens?', '项目建好时，还有多少生意可做？'], ['L2','L3','L5','L7']],
  [['Will cash after costs and tax meet the hurdle?', '扣掉成本和税，回报够吗？'], ['L4']],
];
const labels={'enter-now':['Advance','优先推进'],opportunistic:['Situational','择机投入'],wait:['Watch','保持观察'],avoid:['Pass','暂缓投入'],research:['Research','继续研究'],'build-position':['Build position','提前布局'],'not-accessible':['Not accessible','暂不开放']};
const evidence={thin:['Limited evidence','证据有限'],fair:['Fair evidence','证据尚可'],strong:['Strong evidence','证据充分']};
const path=r=>'/markets/'+r.slug+'?play='+encodeURIComponent(r.play);
function chart(rows) {
  const high=Math.max(...rows.flatMap(r=>[r.hold,r.target]),0.01)*1.1;
  const low=Math.min(...rows.flatMap(r=>[r.hold,r.target]),0);
  const pos=v=>100*(v-low)/(high-low)+'%';
  const box=h('section',{class:'fund-compare'},h('h2',{},L(['Does a higher return mean higher priority?', '回报越高，就越该先投吗？'])),
    h('p',{class:'fund-legend'},L(['Ready to build · ● All-equity hold IRR  │ Fund hurdle','可开工参考项目 · ● 全股权持有回报  │ 基金目标值'])));
  const detail=h('div',{class:'fund-explain','aria-live':'polite'});
  function select(r) {
    for (const b of box.querySelectorAll('[data-fund-row]')) b.setAttribute('aria-pressed',String(b.dataset.fundRow===r.id));
    const b=r.parts;
    detail.replaceChildren(h('strong',{},L(r.name),' · ',L(labels[r.call])),h('p',{},L(r.action)),
      b?h('p',{class:'fund-parts'},r.currency,' · ',L(['Hurdle ','目标 ']),percent(r.target),' = ',L(['base rate ','基准 ']),percent(b.government),' + ',L(['stage ','阶段 ']),percent(b.investorStage),' + ',L(['market risk ','市场风险 ']),percent(b.merchant)):null,
      link(path(r),['Check the project assumptions →','核对项目条件 →'],'ix-text-link'));
  }
  for(const r of rows){
    const gap=(r.hold-r.target)*100;
    box.append(h('button',{type:'button',class:'fund-row','data-fund-row':r.id,onclick:()=>select(r)},
      h('strong',{},L(r.name)),h('span',{class:'fund-rate'},percent(r.hold),' / ',percent(r.target)),
      h('span',{class:'fund-track','aria-hidden':'true',style:'--hold:'+pos(r.hold)+';--target:'+pos(r.target)+';--zero:'+pos(0)},h('i'),h('b')),
      h('span',{class:'fund-delta'},gap>=0?'+':'',gap.toFixed(2),L([' pp',' 个百分点']))));
  }
  if(rows.length){box.append(detail);select(rows[0]);}
  return box;
}
function illustration(logic) {
  const diagram = h('span', { class: 'framework-diagram' });
  logic.steps.forEach((step, index) => {
    if (index) diagram.append(h('span', { class: 'framework-operator' }, logic.signs[index - 1]));
    diagram.append(h('span', { class: 'framework-step' }, L(step)));
  });
  return h('span', { class: 'framework-visual' },
    logic.example ? h('small', { class: 'framework-example' }, L(['Example', '计算示例'])) : null, diagram);
}

function frameworkQuestion(logic, index) {
  const detail = h('details', { class: 'landing-logic', 'data-logic': logic.id, id: 'framework-' + logic.id },
    h('summary', {},
      h('span', { class: 'framework-question' }, h('span', { class: 'framework-id' }, logic.id), h('strong', {}, L(logic.title))),
      illustration(logic), h('span', { class: 'framework-toggle', 'aria-hidden': 'true' }, '+')),
    h('div', { class: 'framework-body' }, h('p', {}, L(logic.explanation)),
      h('dl', {}, h('dt', {}, L(['What to compare', '看哪些数'])), h('dd', {}, L(logic.indicators)),
        h('dt', {}, L(['How to use it', '怎么判断'])), h('dd', {}, L(logic.decision))),
      link('/data?logic=' + logic.id + '#market-conclusions',
        ['See how the markets compare', '查看各市场对这个问题的结论'], 'ix-text-link')));
  detail.open = index === 0;
  return detail;
}
export function renderLanding(container) {
  container.classList.add('ix-app');
  const {rows,counts,priced,above,total,on}=FUND_SCREEN;
  const lead=rows.find(r=>r.call==='enter-now');
  const intro=h('div',{class:'landing-hero-copy'},
    eyebrow(['INFRASTRUCTURE FUND · '+on,'基础设施基金 · '+on]),
    h('h1',{},lead?L(lead.name):L(['No market is ready to advance','暂无优先推进项目'])),
    lead?h('p',{class:'fund-focus'},L(labels[lead.call]),' · ',L(lead.label)):null,
    lead?h('p',{class:'landing-lead'},L(lead.play==='it-cap-4h' ?
    ['An existing capacity contract could pay the project for being available. That makes the cash flow easier to assess, even when other markets show higher returns.',
     '有早期容量合同的电站，只要按约保持可用，就能收取容量费。其他市场的测算回报虽高，基金更愿意先核实这笔能写进合同的收入。'] : lead.action)):null,
    lead?h('p',{class:'fund-evidence'},L(evidence[lead.evidence]||evidence.thin),' · ',L(['Verify the contract before committing capital.','出资前核实合同。'])):null,
    h('div',{class:'ix-actions'},link('/briefing',['Open fund brief →','查看基金简报 →'],'ix-button landing-enter'),
    link('/returns',['Compare markets','比较所有市场'],'ix-text-link'),link('/policy#event-watch',['Calendar','政策日历'],'ix-text-link')));
  const main=h('main',{id:'ix-main',class:'ix-container landing',tabindex:-1},
    h('section',{class:'landing-hero'},intro,chart(rows)),
    h('section',{class:'fund-overview'},h('h2',{},L(['How we set priorities','基金为什么这样排'])),
      h('p',{},L([`Of ${total} markets, ${priced} have estimates. ${above} reference projects meet their hurdle. The fund would advance ${counts['enter-now']||0}. It also checks contract rights, grid access and how much it can invest.`,
        `共 ${total} 个市场，${priced} 个可以测算回报，${above} 个参考项目达到目标。基金优先推进 ${counts['enter-now']||0} 个，还要看合同能否转让、并网能否落实，以及基金能投多少。`])),
      h('div',{class:'fund-counts'},Object.entries(labels).filter(([k])=>counts[k]).map(([key,title])=>link('/returns?call='+key,[title[0]+' · '+counts[key],title[1]+' · '+counts[key]],'fund-count')))),
    h('section',{id:'investment-logics',class:'landing-framework'},h('h2',{},L(['How a battery earns its return','一座储能电站如何赚钱'])),
      h('p',{class:'framework-intro'},L(['Start with these three questions. Expand any step to compare the evidence across markets.','从三个问题开始。展开每一步，可以比较各市场的证据。'])),
      groups.map(([q,ids],n)=>h('section',{class:'fund-question'},h('h3',{},'0'+(n+1)+'  ',L(q)),ids.map(id=>frameworkQuestion(INVESTMENT_LOGICS.find(x=>x.id===id),id==='L1'?0:1))))));
  container.replaceChildren(siteHeader('home'),main,siteFooter());
  const hash=window.location.hash;
  if(hash==='#investor-perspectives') window.history.replaceState({},'',location.pathname+location.search);
  if(hash==='#investment-logics') requestAnimationFrame(()=>main.querySelector(hash)?.scrollIntoView());
}
