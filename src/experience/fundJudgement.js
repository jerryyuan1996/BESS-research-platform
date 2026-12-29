import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { interestLevels, marketFocus } from '../briefing/marketFocus.js';
import { projectChecks, evidenceDate } from './projectChecks.js';
import { CALLS } from './model.js';
import { fundAction } from './fundReading.js';
import './fundJudgement.css';

const pair = (en, zh) => L([en, zh]);
const rate = v => Number.isFinite(v) ? (v * 100).toFixed(2) + '%' : '—';
const amount = (v, currency) => Number.isFinite(v) ? currency + ' ' + Math.round(v).toLocaleString('en-US') : '—';
const metric = (label, value, target) => h('div', {},
  h('dt', {}, L(label)), h('dd', {}, value, target ? h('small', {}, ' / ', target) : null));

function returns(i) {
  return h('dl', {class:'judgement-returns'},
    metric(['All-equity hold','全股权长持'], rate(i.holdIRR), rate(i.holdTarget)),
    metric(['Levered hold','杠杆后长持'], Number.isFinite(i.leveredIRR) ? rate(i.leveredIRR) :
      (i.leverage ? pair('No valid IRR', '无有效 IRR') : '—'), rate(i.test.leveredTarget)),
    metric(['Sale after year five','第五年出售'], rate(i.saleIRR), rate(i.saleTarget)));
}

function evidence(row, check, primary) {
  const i = row.investment;
  const checkedOn = check.checkedOn ?? evidenceDate;
  const details = h('details', {class:'judgement-evidence'},
    h('summary', {}, pair('Project evidence, assumptions and sensitivities', '项目证据、参数与敏感性'), h('time',{datetime:checkedOn},checkedOn)),
    h('p',{}, L(check.evidence)),
    h('div',{class:'judgement-sources'}, check.links.map(([text,url])=>
      h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},L(text),' ↗'))));
  if (!i) return details;
  const cash = v => Number.isFinite(v) ? amount(v, i.currency) + '/MW' : '—';
  const years = i.secured > 0 ? i.securedYears : 0;
  details.append(
    h('p', {class:'judgement-note'},pair('Reference assumptions · nominal cash flows after project tax. Each return is paired with its own hurdle.',
      '基准假设 · 项目税后名义现金流。每项回报右侧为该路径的目标。')),
    returns(i),
    h('dl', {class:'judgement-inputs'},
      metric(['Build and grid cost','建设及接网成本'],cash(i.capexPerMW)),
      metric(['Time to operation','投运前工期'],i.rtbMonths+pair(' months',' 个月')),
      metric(['Capital support','资本补助或抵免'],cash(i.capitalSupportPerMW)),
      metric(['First-year receipts','首年总收入'],cash(i.bridge.gross / i.fxToUSD)),
      metric(['Modelled fixed share · Y1','首年固定占比假设'],rate(i.secured)),
      metric(['Assumed fixed term','固定收入假设期限'],years ? years+pair(' years',' 年'):pair('None','无')),
      metric(['Gearing at operation','投运时负债比例'],rate(i.leverage?.gearing)),
      metric(['First-year borrowing rate','首年融资利率'],rate(i.leverage?.rate)),
      metric(['Lower project NPV','两条路径较低净现值'],cash(i.npv))));
  if (i.secured > 0 && !i.contractConfirmed)
    details.append(h('p', {class:'judgement-note'},pair('The protected share is modelled. Confirm the signed schedule, deductions and transfer rights for the site.',
      '固定或受保护部分为测算假设。须核实单站签约金额表、扣款与转让权。')));
  if (primary && row.id === 'nl')
    details.append(h('p', {class:'judgement-note'},pair('After lease expiry, network charges can turn cash flow negative again. The unlevered cash flows have multiple IRR roots. Check NPV and the later losses before using this return.',
      '租约到期后，网费可能使经营现金流再次转负。全股权现金流有多个内部收益率解，需结合净现值与后期亏损判断。')));
  if (i.operatingPurchase) {
    const op=i.operatingPurchase;
    details.append(h('p',{},pair('Operating acquisition · ceiling ','在运收购 · 价格上限 '),cash(op.maxPricePerMW),
      pair(' at a hold target of ','，长持目标 '),rate(op.targetReturn),
      pair('. Assumes a newly commissioned debt-free asset. Reprice for age, remaining rights, augmentation and the seller’s quote.',
        '。按刚投运且无存量债务计算。须按实际站龄、剩余合同、补容与卖价重算。')));
  }
  if (!primary) return details;
  const verify = {
    it: ['Check the award, transfer rights and qualified MW before relying on capacity fees.', '核实授标、转让权和获认可的容量后，再判断容量费能否用于偿债。'],
    ca_on: ['Check payment days and tax credit eligibility separately. Tax relief is not recurring income.', '分别核对计费日和税收抵免资格。一次性抵免不能当作持续收入。'],
    fi: ['Verify annual awards separately from hourly bids. Do not sell the same MW twice.', '逐项核实年度授标与小时出清。同一时段的同一份容量只能出售一次。'],
    ro: ['Confirm the grant award, payment conditions and clawback rights before relying on it.', '核实补助批文、到账条件和追索条款，避免把附条件补助视作确定的资金来源。'],
    pl: ['Check grant conditions and the capacity contract for overlap and delivery obligations.', '核对补助与容量合同能否兼容，明确交付责任。'],
    wa: ['Verify credited capacity, the price election and its expiry against the loan schedule.', '对照还款表核实获认可的容量、固定价选择回执和到期日。'],
  }[row.id];
  if (verify) {
    details.append(h('p',{class:'judgement-note'}, L(verify)));
    return details;
  }
  if (!['de','nl','cl','gr'].includes(row.id)) return details;
  let loaded=false;
  details.addEventListener('toggle',async()=>{
    if (!details.open || loaded) return;
    loaded=true;
    const box=h('div',{class:'judgement-tests','aria-live':'polite'},pair('Recalculating…','正在复算…'));
    details.append(box);
    try {
      const {fundSensitivity}=await import('../opportunities/fundSensitivity.js');
      const variants=fundSensitivity(row, {includeStress:false});
      if (!variants.length) {box.remove(); return;}
      box.replaceChildren(h('h4',{},pair('What would change the return?','哪些条件会改变回报？')),
        h('p',{class:'judgement-note'},pair('Illustrative tests only. No change to the reference rating or its inputs.',
          '以下条件用于独立试算，不代表已获报价。基准参数与评级保持不变。')),
        ...variants.map(({label,metrics})=>h('div',{class:'judgement-scenario'},
          h('strong',{},L(label)),returns(metrics),
          h('small',{},pair('Lower NPV · ','较低净现值 · '),cash(metrics.npv)))));
    } catch {
      loaded=false;
      box.textContent=pair('Recalculation unavailable. Reopen to retry.','暂时无法复算，请重新展开。');
      details.addEventListener('toggle',()=>box.remove(),{once:true});
    }
  });
  return details;
}

export function fundJudgement(row) {
  const focus=marketFocus[row.id],check=projectChecks[row.id];
  if (!focus || !check || row.investor!=='infraFund' || row.referenceOnly) return null;
  const primary = (row.play?.id ?? null) === check.play && row.supplyCase!=='chinese';
  const isResearch=row.call==='research';
  const segment=(key,label,heading,text)=>h('div',{'data-layer':key},
    h('h3',{},L(label)),h('strong',{},L(heading)),h('p',{},L(text)));
  return h('section',{class:'fund-judgement',id:'fund-judgement','aria-label':pair('Investment assessment','投资判断')},
    h('div',{class:'judgement-grid'},
      segment('market',['Market appeal','市场吸引力'],interestLevels[focus.level],focus.driver),
      segment('project',isResearch?['Research case','研究参照']:['Reference build','基准新建项目'],
        CALLS[row.call] || CALLS.research,primary ? focus.design : row.play?.label || focus.design),
      segment('deal',['Special opportunity','特殊交易机会'],
        row.stage==='operating'?['Operating acquisition','在运收购']:row.stage==='co-invest'?['Co-investment','联合投资']:
          ['Terms to verify','需核实条款'],primary ? check.condition : fundAction(row))),
    primary ? h('p',{class:'judgement-conclusion'}, L(check.basis)) : null,
    evidence(row,check,primary));
}
