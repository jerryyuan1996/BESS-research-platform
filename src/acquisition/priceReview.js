import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

const pct = value => Number.isFinite(value) ? (value*100).toFixed(2)+'%' : '—';
const fmt = (value,currency) => Number.isFinite(value)
  ? new Intl.NumberFormat('en',{style:'currency',currency,maximumFractionDigits:0}).format(value) : '—';

// Keep the editor mounted while only its dependent results are replaced.
// The parent owns this market's in-memory inputs. No URL or shared preferences.
export function returnSettings(state,refresh) {
  const label=L(['Your target annual return (%)','预期年化收益率（%）']);
  const input=h('input',{type:'number',min:0,max:100,step:'any',inputmode:'decimal',
    placeholder:L(['Automatic','自动']),'aria-label':label,'aria-describedby':'acq-target-help acq-target-error'});
  if(state.targetPercent!=null)input.value=state.targetPercent;
  const status=h('span',{class:'acq-hurdle-status'});
  const reset=h('button',{type:'button',class:'ix-button ix-outline',onclick:()=>{
    input.value='';apply();input.focus();
  }},L(['Restore defaults','恢复默认']));
  const error=h('p',{role:'alert',id:'acq-target-error'});
  function sync(){
    const invalid=!input.validity.valid;
    input.setAttribute('aria-invalid',String(invalid));
    error.textContent=invalid?L(['Enter 0 to 100, or clear the field.','请输入 0 至 100 的数值，或清空输入框。']):'';
    status.textContent=invalid?L(['Check input','请检查输入']):input.value===''?
      L(['Automatic','自动']):L(['Custom ','自定 '])+input.value+'%';
    reset.disabled=!invalid && input.value==='';
  }
  function apply(){
    sync();
    if(input.validity.valid)state.targetPercent=input.value===''?undefined:input.valueAsNumber;
    refresh();
  }
  input.addEventListener('input',apply);
  sync();
  const node=h('details',{class:'acq-return-settings'},
    h('summary',{},L(['Valuation settings','估值设置']),status),
    h('div',{class:'acq-target-controls'},h('label',{class:'acq-source'},label,input),reset),
    error,h('p',{id:'acq-target-help'},L(state.stage==='operating'?
      ['Sets the required hold return for this purchase. Clear to restore the model target.',
       '设定本次收购要求的长期持有回报率。清空后恢复模型门槛。']:
      ['An entry sets one hurdle for holding and selling. Clear it to price each route at its own hurdle. The return at the same asking price stays unchanged.',
       '输入后，长持和出售共用这项目标。清空后恢复各自门槛。卖方报价不变时，项目回报不变。'])));
  return {node,valid:()=>input.validity.valid};
}

export function priceBreakdown(base,details,currency,stage) {
  const money=n=>fmt(n,currency);
  const limit=base.status==='priced'?money(base.pricePerMW*details.powerMW):L(['No positive price','无正买价']);
  const title=stage==='operating'?['Whole asset ceiling','整站资产上限']:['Total project rights','整站开发权上限'];
  const rows=details.routes.map(r=>h('div',{class:'acq-route-line','data-route':r.route},
    h('b',{},L(r.route==='hold'?['Hold','长持']:['Year 5 sale','第 5 年退出'])),
    h('span',{},pct(r.target)),h('span',{},pct(r.irr)),
    h('strong',{},r.status==='priced'?money(r.pricePerMW):L(['No bid','无正价'])),
    h('small',{},L(['Net present value / MW','净现值 / MW']),' ',money(r.npv))));
  return h('section',{class:'acq-route-audit','aria-label':L(['Purchase price check','最高买价核算'])},
    h('div',{class:'acq-total'},h('span',{},L(title),' · ',details.powerMW,' MW'),h('strong',{},limit)),
    h('p',{class:'acq-basis'},L(['IRR and net present value at ','回报率及净现值按 ']),money(details.price),L(['/MW paid.','/MW 的买入价计算。']),
      details.price === 0 ? L([' Zero is the starting assumption. The ceiling is the most the model can pay at the target return.',
        '零买价是测算起点。上限表示满足目标回报时模型允许支付的最高价格。']) : null),
    h('div',{class:'acq-route-line acq-route-key'},[L(['Route','路径']),L(['Target','门槛']),'IRR',L(['Limit / MW','上限 / MW'])].map(t=>h('span',{},t))),
    rows,
    details.routes.length>1?h('p',{class:'acq-basis'},L(['Both routes must pass. The lower ceiling applies. Construction is funded separately.',
      '两条路径都需达标，最高买价取较低值。建设成本另付。'])):null);
}

export function evidenceLine(id,base,details,currency,underwrite,market) {
  const {fixed,gross}=details;
  if(!(gross>0))return null;
  const cash=n=>fmt(n,currency);
  const terms=underwrite.contractConfirmed?
    ['Transfer confirmed by user. Check settlement and deductions.','用户确认合同可转让，仍需核实结算与扣款。']:
    ['Model assumption. Check the award, transfer and collection rights.','模型假设，需核验签约、转让和收款权。'];
  const first=L(['Year-one fixed / total per MW','首年每 MW 固定 / 总收入'])+' '+cash(fixed)+' / '+cash(gross)+' ('+pct(fixed/gross)+')';
  const fi=id==='fi' && base.diagnostics;
  const hourly=fi?underwrite.additionalReserveNetPerMW??base.assumptions?.additionalReserveNetPerMW:0;
  const e=market.comparison.economics;
  const denominator=fi?e.merchGross*(1-e.feePct/100)+e.services:null;
  return h('div',{class:'acq-evidence'},
    h('b',{},first),
    fixed>0?h('p',{},L(terms)):null,
    fi?h('p',{},L(['Original floor basis ','原保底分母 ']),cash(denominator),
      L(['/MW. Hourly reserve assumption ','/MW。小时备用假设 ']),cash(hourly),L(['/MW/year.','/MW·年。'])):null);
}
