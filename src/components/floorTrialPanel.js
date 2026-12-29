import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { activeFxState } from '../comparison/fx.js';
import { floorTrial, fixedSupportLabel } from '../acquisition/floorTrial.js';

const fmt = number => number == null ? '—' : number.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const label = ['Floor indexation trial','保底指数化试算'];
const messages = {
  inputs: ['Enter a rate above −100% and a contracted capacity no larger than installed MW.', '递增率须高于 −100%，签约容量应大于零且不超过装机容量。'],
  ceiling: ['The trial floor exceeds the fixed ceiling or the calculation range. Check the rate.', '试算保底已超出固定上限或计算范围，请核对递增率。'],
  revenue: ['Eligible income is incomplete.', '缺少合格收入。'],
};

function results(trial, download) {
  const { rows, currency, usd, rate, powerMW, durationHours } = trial;
  const columns = [
    ['year','Year','运营年'],['fixedFloorPerMW','Fixed / MW','固定保底／MW'],['floorPerMW','Trial / MW','试算保底／MW'],
    ['eligiblePerMW','Eligible / MW','合格收入／MW'],['fixedTopUpPerMW','Fixed top-up / MW','原补差／MW'],
    ['trialTopUpPerMW','Trial top-up / MW','试算补差／MW'],['repaymentPerMW','Repayment / MW','返还／MW'],
    ['deltaPerMW','Revenue change / MW','收入变化／MW'],['projectFloor','Project floor','项目保底'],
    ['floorPerContractedMW','Floor / contracted MW','保底／签约 MW'],['floorPerInstalledMWh','Floor / installed MWh','保底／装机 MWh'],
    ...(usd ? [['projectFloorUSD','Project floor (USD)','项目保底（美元）']] : []),
  ];
  const peak = Math.max(1,...rows.map(r => r.floorPerMW));
  return [
    h('p',{class:'cap'},L([
      `${currency} per operating year · ${powerMW} MW / ${powerMW*durationHours} MWh. The floor changes by ${rate*100}% at each anniversary from year 2. Market revenue, costs, caps and the acquisition price calculation stay unchanged.`,
      `每运营年按 ${currency} 列示 · 装机 ${powerMW} MW / ${powerMW*durationHours} MWh。自第 2 年初起，每个投运周年调整保底 ${rate*100}%。市场收入、成本、各项上限和收购价计算均沿用原口径。`,
    ])),
    h('figure',{class:'acq-range'},h('figcaption',{},L(['Annual trial floor per installed MW','试算年保底／装机 MW']),' · ',currency),
      rows.map(r=>h('div',{'data-price-case':'floor'}, h('span',{},'Y'+r.year),
        h('span',{class:'acq-range-track','aria-hidden':'true'},h('i',{style:'width:'+100*r.floorPerMW/peak+'%'})),
        h('b',{},fmt(r.floorPerMW))))),
    h('div',{class:'ix-table-scroll',tabindex:0,role:'region','aria-label':L(label)},
      h('table',{class:'ds-table'},
        h('thead',{},h('tr',{},columns.map(([,en,zh])=>h('th',{scope:'col'},L([en,zh]))))),
        h('tbody',{},rows.map(r=>h('tr',{},columns.map(([key])=>h('td',{'data-field':key},key==='year'?r.year:fmt(r[key])))))))),
    h('p',{class:'cap'},L(['MW columns use installed capacity unless marked contracted. MWh refers to installed energy. The contracted amount only changes the denominator. A dash means unknown.',
      '未注明签约的 MW 列均按装机功率计算。MWh 为装机电量。签约容量仅用于换算分母，横线表示未知。'])),
    usd ? h('p',{class:'cap'},'1 ',currency,' = ',usd.usdPerLocal,' USD · ',usd.asOf,' · ',usd.source) : null,
    h('button',{type:'button',class:'btn',onclick:()=>download(trial,'personal-floor-trial.json')},
      L(['Save personal trial (JSON)','保存个人试算（JSON）'])),
  ];
}

export function floorTrialPanel(state, download) {
  const body = h('div',{'aria-live':'polite'});
  let getInput, input;
  const field = (key, name) => {
    const el = h('input',{type:'number',step:'any','aria-label':L(name),oninput:render});
    el.value = state[key] ?? '';
    return el;
  };
  const pct = ['Annual floor increase (%)','保底年递增率（%）'];
  const mw = ['Contracted MW (optional)','签约 MW（可选）'];
  const rate = field('floorTrialPercent',pct), capacity = field('floorTrialMW',mw);
  rate.placeholder = '0';
  const panel = h('details',{class:'ix-details','data-floor-trial':'',hidden:'',ontoggle:render},
    h('summary',{},L(label)), h('p',{class:'cap'},L(fixedSupportLabel)),
    h('div',{class:'acq-form'},h('label',{},L(pct),rate),h('label',{},L(mw),capacity)),body);
  function render(){
    if(!panel.open || panel.hidden)return;
    input ??= getInput();
    const scenario = input?.scenarios?.find(s=>s.operates);
    if(!scenario || !input.revenueSupport || (input.operatingAgeYears??0)>=input.revenueSupport.years){
      body.replaceChildren(L(['No remaining floor term in the selected case.','当前方案无剩余保底期。']));
      return;
    }
    try {
      if (!rate.validity.valid || !capacity.validity.valid) throw new RangeError('inputs');
      const trial = floorTrial(input,scenario,{rate:Number(rate.value)/100,
        contractedMW:capacity.value===''?null:Number(capacity.value),fx:activeFxState()});
      state.floorTrialPercent = rate.value==='' ? undefined : Number(rate.value);
      state.floorTrialMW = trial.contractedMW ?? undefined;
      body.replaceChildren(...results(trial,download).filter(Boolean));
    } catch(error){
      if (!Object.hasOwn(messages,error.message)) throw error;
      body.replaceChildren(L(messages[error.message]));
    }
  }
  return { panel, update(load) {
    getInput=load;
    input=null;
    panel.hidden=!load;
    render();
  } };
}
