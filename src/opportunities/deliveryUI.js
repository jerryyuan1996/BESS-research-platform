import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { deliveryTimeline, T_ZERO } from './delivery.js';
import { deliveryRoadmap, deliverySteps, timetableComparison } from './deliveryRoadmap.js';
import { strategyById } from '../comparison/strategies.js';
const time=months=>'T+'+Number(months.toFixed(1))+L(['m','月']);
const selectedPlans=new Map();
const design=r=>r.input.powerMW+' MW · '+r.input.durationHours+'h · '+L(strategyById(r.input.strategyId)?.n||[r.input.strategyId,r.input.strategyId]);
/** The plans the guidance can show, conventional first. `small` is the
 * market's small-connection comparison; the base comparison's alternative is
 * a valid special opportunity, unless it is that same small route. */
export function executionPlans(comparison,small=null){
  const smallId=small?.opportunity?.id;
  const special=Boolean(comparison.alternative)&&!(smallId&&comparison.opportunity?.id===smallId);
  return [
    {id:'standard',reference:comparison.standard,label:['Conventional play','常规方案']},
    ...(small?.alternative?[{id:'small',reference:small.alternative,label:small.opportunity?.label||['Small-connection route','小规模接入路径']}]:[]),
    ...(special?[{id:'alternative',reference:comparison.alternative,label:comparison.opportunity?.label||['Special opportunity','特殊机会']}]:[]),
  ].filter(p=>p.reference);
}
/* Step-by-step guidance reads top to bottom: where T+0 is, then either the
   key dates of the one plan or every plan's timetable on one axis, then the
   selected plan's roadmap of workstreams and cash, a card per step, the
   monthly detail for whoever wants exact dates. */
export function executionTimelines(comparison,row,investor,{small=null}={}){
  const key=row.id+':'+investor,paths=executionPlans(comparison,small);
  let selected=paths.some(p=>p.id===selectedPlans.get(key))?selectedPlans.get(key):'standard';
  const wrapper=h('div',{class:'ix-delivery-timelines'});
  function draw(focus=false){
    const path=paths.find(p=>p.id===selected)||paths[0];
    if(!path)return;
    const timelines=new Map(paths.map(p=>[p.id,deliveryTimeline(p.reference,investor,row.id,{route:'hold'})]));
    const t=timelines.get(path.id);
    const select=id=>{selected=id;selectedPlans.set(key,selected);draw(true);};
    const firstCash=Math.max(t.codMonths+12,t.qualifiedMonths);
    const basis=L([path.reference.input.annual.length+'-year all-equity hold',path.reference.input.annual.length+'年全股权长持']);
    /* One plan: its key dates. Several: one timetable whose lanes choose the plan. */
    const overview=paths.length>1
      ?[timetableComparison(paths.map(p=>({id:p.id,label:p.label,design:design(p.reference),t:timelines.get(p.id)})),path.id,select),
        h('div',{class:'ix-plan-heading'},h('h3',{},L(path.label)),h('p',{class:'ix-caption'},design(path.reference)+' · '+basis))]
      :[h('div',{class:'ix-plan-heading'},h('h3',{},L(path.label)),
        h('dl',{class:'ix-key-dates'},
          h('div',{},h('dt',{},L(['Commercial operation','商业投运'])),h('dd',{},time(t.codMonths))),
          h('div',{},h('dt',{},L(['Revenue eligibility','取得收入资格'])),h('dd',{},time(t.qualifiedMonths))),
          h('div',{},h('dt',{},L(['First operating-year cash','首个运营年度现金'])),h('dd',{},time(firstCash))),
          h('div',{},h('dt',{},L(['Return basis','回报口径'])),h('dd',{},basis))))];
    // A fund may prefer an operating acquisition even though the common
    // delivery model starts before construction. Never rebase its cash flows.
    const entry = comparison.stage === 'greenfield'
      ? ['. This custom case enters before RTB.', '。本自定义方案从绿地阶段起算。']
      : ['. The common reference case enters at RTB.', '。参考项目从具备开工条件（RTB）时起算。'];
    const note = row.stage === 'operating'
      ? ['The fund targets an operating asset. This construction period precedes that purchase. Check the actual closing date, remaining contract and first settlement due to the buyer.',
        '基金关注在运收购。图中建设期发生在这类收购之前。买方应另核实际交割日、合同剩余期限和首笔归属买方的结算款。']
      : row.stage === 'co-invest'
        ? ['For a co-investment, check the stake, capital calls and distribution rights against the shareholder agreement.',
          '跟投时另按股东协议核对持股比例、分期出资和分红权。']
        : null;
    wrapper.replaceChildren(h('p',{class:'ix-time-origin'},h('strong',{},'T+0 · '),L(T_ZERO),L(entry),
      note ? h('span',{class:'ix-entry-note'},L(note)) : null),
      h('p',{class:'ix-caption'},L([
        'The first operating-year cash figure is a year-end model entry. Actual receipt dates depend on metering, acceptance and the payment cycle.',
        '首个运营年度现金按年末入账。实际首笔回款要看计量、验收和付款周期。'])),
      ...overview,
      deliveryRoadmap(t,path.id),
      h('div',{class:'ix-execution-layout','data-plan':path.id},
        deliverySteps(t)),
      h('p',{class:'ix-caption'},L(t.targetBasis)));
    if(focus)wrapper.querySelector('.ix-timetable-plan[data-plan="'+selected+'"]')?.focus({preventScroll:true});
  }
  draw();return wrapper;
}
