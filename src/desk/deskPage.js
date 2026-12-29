import { resourcePage, link } from '../experience/chrome.js';
/* ---------------------------------------------------------------------------
   /desk — the analyst's queue.

   The briefing tells an investor what to do; this page tells the analyst which
   calls reality has moved past (guided-experience plan, decision 8: two lists,
   kept apart). Each item names the record to change. The fix is a change file
   through the analyst's own command line, which this page never touches.

   Read from BRIEFING, the whole briefing, which the build writes from the same
   model as the home page and the weekly digest. Fetched on demand.
   --------------------------------------------------------------------------- */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { DESK } from '../briefing/briefingData.js';
import { QUEUE_ORDER } from '../briefing/queue.js';
import { byId } from '../markets/registry.js';
import { marketName } from '../briefing/sentences.js';

const KIND = {
  overdue: ['Missing outcomes', '补录逾期事件结果'],
  disagreement: ['Reconcile decisions with returns', '核实判断与回报的差异'],
  'stale-reason': ['Update figures in the rationale', '更新投资理由中的旧数字'],
  grade: ['Recheck return grades', '复核回报评级'],
  rule: ['Check threshold alerts', '核对阈值提醒'],
  review: ['Reviews due in 30 days', '未来 30 天内复核'],
  action: ['Overdue actions', '处理逾期行动'],
  soon: ['Events in the next 14 days', '跟进未来 14 天的事件'],
  feed: ['Investigate stale data', '检查未更新的数据源'],
};

const REVIEW_LABELS = {
  'observations available': ['Observations available', '已有观察数据'],
  'analysis not started': ['Analysis not started', '尚未分析'],
  'analysis complete': ['Analysis complete', '分析完成'],
  'awaiting decision': ['Awaiting decision', '等待决定'],
  approved: ['Approved', '已批准'], rejected: ['Rejected', '已拒绝'],
  deferred: ['Deferred', '已暂缓'], applied: ['Applied', '已应用'], released: ['Released', '已发布'],
};
const reviewStateLabel = status => REVIEW_LABELS[status] || [status, status];

function reviewTable(rows) {
  const date = value => value ? h('time', { datetime:value, title:value }, value.slice(0,10)) : '—';
  const columns = [['Market','市场'],['Latest observation','最近观察'],['Last analysed snapshot','最近分析快照'],
    ['Last approved change','最近批准变更'],['Review state','复核状态']];
  return h('details', {class:'card desk-history','data-review-status':''},
    h('summary', {}, L(['Observation and strategy review','数据观察与策略复核']), ' · ', rows.length),
    h('div',{class:'ix-table-scroll',tabindex:0,role:'region','aria-label':L(['Review dates in UTC','复核日期（UTC）'])},
      h('table',{class:'ds-table'},
        h('thead',{},h('tr',{},columns.map(label=>h('th',{scope:'col'},L(label))))),
        h('tbody',{},rows.map(r=>h('tr',{},
          h('th',{scope:'row'},link('/changes?market='+r.market,marketName(r.market,byId(r.market)?.manifest.name))),
          h('td',{},date(r.latestObservation)),h('td',{},date(r.lastAnalysedSnapshot)),
          h('td',{},r.approvedStrategyVersion?h('details',{},h('summary',{},date(r.lastApprovedChange)),
            h('code',{},r.approvedStrategyVersion)):date(r.lastApprovedChange)),
          h('td',{},L(reviewStateLabel(r.status)))))))));
}

export function renderDeskPage(app){
  const b = { ...DESK, queue: DESK.queue.filter(q => !q.archetype || q.archetype === 'infraFund') };
  const main = resourcePage(app, {
    page: 'desk', className: 'desk',
    kicker: ['Investment review · '+b.builtAt.slice(0,10),'投资复核 · '+b.builtAt.slice(0,10)],
    sub: [`${b.queue.length} checks, including deadlines across investor types. One market may appear more than once. Only the analyst can change the fund’s decision.`,
      `共 ${b.queue.length} 项待核对，含不同投资者的复核期限。同一市场可能有多项提醒，基金判断由分析师确认。`],
  });
  const groups = QUEUE_ORDER.map(kind=>[kind,b.queue.filter(q=>q.kind===kind)]).filter(([,items])=>items.length);
  if(groups.length) main.append(h('nav',{class:'desk-index','aria-label':L(['Review tasks','复核任务'])},
    groups.map(([kind,items])=>link('#check-'+kind,L(KIND[kind]||kind)+' · '+items.length))));
  for (const [kind,items] of groups){
    const list=h('ul',{class:'bf-list desk-list'});
    for (const q of items){
      const slug=byId(q.market)?.manifest.slug;
      list.append(h('li',{class:'bf-li desk-item'},
        h('div',{},L(q.text)),
        h('div',{class:'desk-path'},
          slug?link('/markets/'+slug,['Open market →','查看市场 →']):null,
          q.path?h('details',{},h('summary',{},L(['Record','原记录'])),h('code',{},q.path)):null)));
    }
    main.append(h('section',{class:'card bf-card',id:'check-'+kind},
      h('h2',{class:'bf-h'},L(KIND[kind]||kind),h('span',{class:'desk-count'},String(items.length))),list));
  }
  if(b.reviewStatus?.length)main.append(reviewTable(b.reviewStatus));
  main.append(link('/changes',['Review the decision history →','查看投资判断变更记录 →'],'ix-text-link'));
}
