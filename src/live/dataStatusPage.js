import { link, resourcePage } from '../experience/chrome.js';
import './dataStatusPage.css';
import './dataNight.css';
/* ---------------------------------------------------------------------------
   /data — the data-status page.

   A public accounting of every feed: what is fetched, from where, under what
   licence, how fresh it is, and — the part that matters most — what automation
   is and is not permitted to do with it.

   This page exists because the platform's credibility rests on a claim that
   cannot be verified by looking at a dashboard: that the numbers driving the
   investment conclusions are analyst-set, and that the machine only observes.
   Stating that in a README is worth something. Publishing a live page where a
   reader can see which feeds are stale, which assumptions have drifted, and that
   no assumption has silently moved, is worth considerably more.

   It also does the unglamorous operational job. When a source breaks — and over
   a year, several will — this is the page that says which one, and since when,
   without anyone reading a CI log.
   --------------------------------------------------------------------------- */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { spacedCard } from '../components/card.js';
import { sectionHead } from '../components/sectionHeader.js';
import { markets } from '../markets/registry.js';
import { DATASETS, summaryPath } from '../governance/datasets.js';
import { AUTHORITY } from '../governance/authority.js';
import { DERIVATION_PARAMETERS } from '../governance/derivation.js';
import { loadSummary } from './client.js';
import { freshnessOf, ageLabel } from './freshness.js';
import { observedNote } from './liveValue.js';

function num(v, dp = 2){
  return (typeof v === 'number' && Number.isFinite(v))
    ? v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
    : '—';
}

/* ---- what automation may do ------------- */

let governancePage=null;
function renderGovernance(main){
  if(governancePage)return void governancePage.renderGovernance(main,AUTHORITY);
  const holder=h('div',{},h('p',{class:'note',role:'status'},L(['Loading','加载中'])));
  main.append(holder);
  import('./dataGovernance.js').then(module=>{
    governancePage=module;
    if(!holder.isConnected)return;
    holder.replaceChildren();module.renderGovernance(holder,AUTHORITY);
  }).catch(error=>{
    console.error('[data-governance] page failed to load:',error);
    if(!holder.isConnected)return;
    holder.replaceChildren(h('button',{onclick:()=>window.location.reload()},L(['Reload','刷新'])));
  });
}

/* ---- the feed table ------------------------------------------------------- */

const states = {
  all: ['All feeds', '全部数据源'],
  fresh: ['On schedule', '按时更新'],
  aging: ['Overdue', '更新延迟'],
  stale: ['Stale', '已过期'],
  absent: ['No summary', '暂无摘要'],
  restricted: ['Withheld', '暂不公开'],
  archive: ['Archive', '历史档案'],
};

// Reader-only cross-checks. These links do not publish prices or replace a missing feed.
const manualChecks = {
  'gb-day-ahead': [
    ['https://data.nordpoolgroup.com/auction/n2ex/prices', ['Day-ahead auction', '日前拍卖结果']],
    ['https://www.ofgem.gov.uk/news-and-insight/data/data-portal/wholesale-market-indicators', ['Monthly trend only', '仅看月度趋势']],
  ],
  'ie-day-ahead': [
    ['https://www.semopx.com/market-data/market-results', ['DAM clearing prices · 30 min', '日前出清价 · 30 分钟']],
  ],
  'ro-day-ahead': [
    ['https://www.opcom.ro/rapoarte-pzu-raportMarketResults/en', ['RO interval prices · EUR/MWh', '罗马尼亚分时价 · EUR/MWh']],
  ],
  'fi-day-ahead': [
    ['https://data.nordpoolgroup.com/auction/day-ahead/prices?aggregation=DeliveryPeriod&currency=EUR&deliveryAreas=FI&deliveryDate=latest', ['FI day-ahead prices', '芬兰日前电价']],
    ['https://data.fingrid.fi/en/faq', ['Access terms', '数据开放范围']],
  ],
  'de-day-ahead': [
    ['https://www.smard.de/en/datennutzung', ['Check price licensing', '核实批发电价授权']],
  ],
};

// Never request a file absent from a static edition. Keep the row and its
// manual checks, and still show a failed load for a file that was expected.
const shipped = import.meta.env?.PROD && typeof __BUNDLED_FEEDS__ !== 'undefined' ? new Set(__BUNDLED_FEEDS__) : null;
const included = d => !shipped || shipped.has(d.id);
const readFeed = d => d.republishable && included(d) ? loadSummary(d.id) : Promise.resolve(null);

// Track receipt separately from cadence. A missing summary can reflect a
// transport error, while a withheld series should never be promoted as live.
function feedStatus(d, summary) {
  if (!d.republishable) return 'restricted';
  if (!summary) return 'absent';
  if (d.id === 'gb-dynamic-response') return 'archive';
  return freshnessOf(summary).state;
}

function renderFeeds(main){
  const c = spacedCard(['Feed coverage', '数据覆盖情况'], []);
  const rows = [];
  const scopeLink = h('span', { class:'ds-grid-link' });
  let active = 'all';
  const tally = h('span', { class: 'ds-tally', role: 'status' });
  const marketFilter = h('select', {
    'aria-label': L(['Filter feeds by market', '按市场筛选数据源']),
    onchange: () => setScope(marketFilter.value),
  }, h('option', { value: '' }, L(['All markets', '全部市场'])),
    h('option', { value: 'global' }, L(['Global feeds', '全局数据'])),
    markets.map(({ manifest: m }) => h('option', { value: m.id }, L(m.name))));
  const switches = Object.entries(states).map(([id, label]) => h('button', {
    'data-feed-state': id, type: 'button',
    onclick: () => { active = id; refresh(); scroll.scrollTop = 0; },
  }, h('strong', {}), h('span', {}, L(label))));
  const group = h('div', {
    class: 'ds-switches', role: 'group', 'aria-label': L(['Filter by update status', '按更新状态筛选']),
  }, switches);
  const empty = h('p', { class:'ds-empty' });
  // Multi-region feeds count once per relevant market. The main table remains deduplicated.
  const scopes = markets.map(({manifest:m}) => {
    const total = h('span');
    const chart = h('span', {class:'ds-meter','aria-hidden':'true'});
    const button = h('button', { type:'button', 'data-feed-market':m.id,
      onclick:()=>setScope(marketFilter.value===m.id?'':m.id) },
      h('span',{},L(m.shortName || m.name)), total, chart);
    return {m,button,chart,total};
  });
  const inventory = h('details',{class:'ds-inventory'},
    h('summary',{},L(['Coverage by market','按市场查看数据覆盖'])),
    h('p',{},L(['On schedule / registered feeds. Shared sources count in each market they cover. Select a market to filter the table.',
      '按时更新数 / 登记数据源数。跨市场的数据源分别计入所覆盖的市场。选择市场可筛选下表。'])),
    h('div',{},scopes.map(scope=>scope.button)));
  function setScope(id){
    marketFilter.value=id;
    active='all';
    const market = scopes.find(({m})=>m.id===id);
    scopeLink.replaceChildren();
    if (market) scopeLink.append(link('/?orbit='+id, ['View the grid ↗', '查看电网 ↗']));
    scroll.scrollTop=0;
    refresh();
  }
  c.append(h('div', {class:'ds-monitor'},
    h('div', {class:'ds-tools'}, marketFilter, scopeLink, tally), group, inventory));
  function refresh() {
    const id = marketFilter.value;
    const scoped = rows.filter(r => !id || r.markets.includes(id));
    const pending = scoped.filter(r => !r.state).length;
    group.setAttribute('aria-busy', String(pending > 0));
    for (const button of switches) {
      const key = button.dataset.feedState;
      const count = key === 'all' ? scoped.length : scoped.filter(r => key === r.state).length;
      button.firstChild.textContent = String(count);
      button.setAttribute('aria-pressed', String(active === key));
      button.disabled = !count && key !== 'all';
      button.style.setProperty('--share', (scoped.length ? 100 * count / scoped.length : 0) + '%');
    }
    for (const {m,button,chart,total} of scopes) {
      button.setAttribute('aria-pressed',String(m.id===id));
      if (button.dataset.ready) continue;
      const owned=rows.filter(row=>row.markets.includes(m.id));
      const fresh=owned.filter(row=>row.state==='fresh').length;
      const loading=owned.some(row=>!row.state);
      total.textContent=loading ? '…' : owned.length ? fresh+' / '+owned.length : '—';
      if (loading) continue;
      button.dataset.ready='true';
      chart.style.setProperty('--ready',owned.length?100*fresh/owned.length+'%':'0%');
      const counts=owned.length
        ? L([fresh+' of '+owned.length+' on schedule',owned.length+' 个数据源，'+fresh+' 个按时更新'])
        : L(['No registered feed','暂无登记数据源']);
      button.setAttribute('aria-label',L(m.name)+' · '+counts);
      button.title=button.getAttribute('aria-label');
    }
    let visible = 0;
    for (const row of rows) {
      row.tr.hidden = !scoped.includes(row) || (active !== 'all' && active !== row.state);
      if (!row.tr.hidden) visible++;
    }
    tally.textContent = pending
      ? L([`Checking ${pending} feeds…`, `正在核对 ${pending} 个数据源…`])
      : L([`Showing ${visible} of ${scoped.length}`, `显示 ${visible} 项，共 ${scoped.length} 项`]);
    scroll.hidden = !visible;
    empty.hidden = visible > 0;
    if (!visible) empty.replaceChildren(L(['No automated feed in this selection. ', '所选范围暂无自动更新的数据源。']),
      link('#market-conclusions', ['Read the market research and sources ↓', '查看市场研究与引用来源 ↓']));
  }
  const body = h('tbody', {});
  const table = h('table', { class: 'ds-table' },
    h('thead', {}, h('tr', {},
      h('th', {}, L(['Dataset', '数据集'])),
      h('th', {}, L(['Market', '市场'])),
      h('th', {}, L(['Source', '来源'])),
      h('th', {}, L(['Coverage', '覆盖期'])),
      h('th', { class: 'num' }, L(['Points', '数据点'])),
      h('th', {}, L(['Freshness', '时效'])))),
    body);

  for (const d of DATASETS){
    const market = d.marketId ? markets.find(m => m.manifest.id === d.marketId) : null;
    const tr = h('tr', { 'data-dataset': d.id });
    const row = { tr, markets: d.marketIds || [d.marketId || 'global'] };
    rows.push(row);

    tr.append(
      h('td', {}, h('b', {}, L(d.title)), h('br'),
        h('span', { class: 'obs-tag' }, d.id)),
      h('td', {}, market ? link('/markets/' + market.manifest.slug, market.manifest.shortName)
        : d.marketIds ? d.marketIds.map(id=>L(markets.find(m=>m.manifest.id===id)?.manifest.shortName || id)).join(' / ') : L(['Global', '全局'])),
      h('td', {}, h('a', { href: d.source.url, target: '_blank', rel: 'noopener noreferrer' }, d.source.name),
        h('br'), h('span', { class: 'ds-licence' }, d.republishable ? d.source.licence :
          L(['Redistribution rights unresolved', '转载权限待确认']))),
      h('td', {}, '—'),
      h('td', { class: 'num' }, '—'),
      h('td', {}, L(['Checking…', '核对中…'])));

    // Reuse the translated column names when the phone layout stacks each feed.
    Array.from(tr.cells).forEach((cell, index) => {
      cell.dataset.label = table.tHead.rows[0].cells[index].textContent;
    });
    const reproductionNotice = d.source.notice;
    if (reproductionNotice){
      tr.children[2].append(h('div', { class: 'obs-hint', style: 'max-width:28rem;white-space:normal' }, reproductionNotice));
    }
    body.append(tr);

    /* Each row fills itself in when its summary arrives. Rendering the whole
       table up front means a reader immediately sees which feeds are configured,
       even the ones that have never published — which is exactly the case an
       operator most needs to notice. */
    readFeed(d).then(summary => {
      if (!tr.isConnected) return;
      row.state = feedStatus(d, summary);
      tr.dataset.state = row.state;
      const status = tr.children[5];
      status.replaceChildren(h('strong', {}, L(states[row.state])));
      refresh();
      if (!summary) {
        status.append(h('small', {}, L(d.republishable
          ? included(d) ? ['No public summary loaded', '未能读取公开摘要']
            : ['No summary in this edition. Check the source directly.', '本版未收录摘要，请直接核对原始来源。']
          : ['Check source terms', '请查阅原始授权条款'])));
        for (const [href, label] of manualChecks[d.id] || []) {
          status.append(h('a', { class:'ds-check', href, target:'_blank', rel:'noopener noreferrer' }, L(label), ' ↗'));
        }
        return;
      }
      tr.children[0].append(h('br'), h('a', { href: summaryPath(d.id), target: '_blank', rel: 'noopener noreferrer' },
        L(['Summary ↗', '查看摘要 ↗'])));
      if (row.state !== 'archive') {
        const { ageHours } = freshnessOf(summary);
        status.append(h('small', { title: summary.freshnessAt || summary.fetchedAt },
          L(summary.freshnessAt ? ['Published ', '发布于 '] : ['Fetched ', '获取于 ']), L(ageLabel(ageHours))));
      }
      const cov = summary.coverage;
      if (summary.source?.notice && !reproductionNotice){
        tr.children[2].append(h('div', { class: 'obs-hint', style: 'max-width:28rem;white-space:normal' }, summary.source.notice));
      }
      tr.children[3].textContent = cov?.from
        ? `${cov.from.slice(0, 10)} → ${cov.to.slice(0, 10)}`
        : '—';
      const zonalCoverage = summary.zonal?.coverageAudit;
      if (summary.dispatch) {
        const { completeDays, underReviewAtIssue } = summary.dispatch;
        tr.children[3].append(h('br'), h('span', { class:'obs-hint' }, L([
          completeDays + ' complete NEM days · ' + underReviewAtIssue + ' regional prices flagged for review at dispatch',
          completeDays + ' 个完整 NEM 日 · ' + underReviewAtIssue + ' 条地区电价在调度发布时列为待复核',
        ])));
      }
      if(summary.inventory){
        const input=summary.inventory.sources;
        tr.children[3].append(h('br'),h('span',{class:'obs-hint'},L([
          `Inventory ${input.monthly.period}; published ${input.monthly.publishedAt}; annual supplement ${input.annual.reportingYear}`,
          `清单 ${input.monthly.period}；发布 ${input.monthly.publishedAt}；年度补充 ${input.annual.reportingYear}`,
        ])));
      }
      if (zonalCoverage){
        tr.children[3].append(h('br'), h('span', { class: 'obs-hint' }, L([
          zonalCoverage.completeRollingDays + ' complete days; ' + zonalCoverage.pendingReportFiles.length + ' reports pending',
          zonalCoverage.completeRollingDays + ' 个完整日；' + zonalCoverage.pendingReportFiles.length + ' 份报表待归档',
        ])));
      }
      tr.children[4].textContent = (cov?.points ?? 0).toLocaleString('en-US');
    });
  }

  const scroll = h('div', { class: 'ix-table-scroll ds-scroll', tabindex: 0, role: 'region',
    'aria-label': L(['Feed table', '数据源表格']) }, table);
  c.append(scroll, empty, h('p', { class: 'cap' }, L([
    'Each feed has its own update schedule. The coverage column shows when the observations were made. Open a summary for the original timestamps and checksums.',
    '各数据源按各自的周期更新。“覆盖期”是数据的观测时段。点击摘要可核对时间戳和校验值。',
  ])));
  main.append(c);
  refresh();
}

/* ---- derived metrics, per market ------------------------------------------ */

function renderDerived(main){
  const c = spacedCard(
    ['Energy trading benchmarks', '电能交易基准'],
    []);

  c.append(h('p', { class: 'cap' }, L([
    'Compare local prices at the stated battery duration. The model uses the analyst’s approved assumptions.',
    '对照下表所列的储能时长和当地电价。投资模型仍采用分析师批准的假设。',
  ])));

  const body = h('tbody', {});
  const table = h('table', { class: 'ds-table' },
    h('thead', {}, h('tr', {},
      h('th', {}, L(['Market and series', '市场与数据序列'])),
      h('th', { class: 'num' }, L(['Mean price', '均价'])),
      h('th', { class: 'num' }, L(['Mean daily spread', '日均价差'])),
      h('th', { class: 'num' }, L(['Negative hours', '负电价占比'])),
      h('th', { class: 'num' }, L(['Trading days', '交易日'])),
      h('th', { class: 'num' }, L(['Arbitrage index /MW/yr', '套利指数 /MW/年'])))),
    body);
  c.append(h('div', { class: 'ix-table-scroll', tabindex: 0, role: 'region', 'aria-label': L(['Derived data table', '衍生数据表格']) }, table));

  const sourceRows = DATASETS.filter(d => d.marketId && d.republishable);
  const loading = h('p', { class: 'cap', role: 'status' }, L(['Checking price data…', '正在核对价格数据…']));
  c.append(loading);
  // Fill in catalogue order so a slow request cannot reorder comparable zones.
  const ready = Promise.all(sourceRows.map(readFeed)).then(summaries => {
    if (!body.isConnected) return;
    summaries.forEach((summary, i) => {
      const d = sourceRows[i];
      const market = markets.find(m => m.manifest.id === d.marketId);
      const dv = summary?.derived;
      if (!market || !Number.isFinite(dv?.mean) || !Number.isFinite(dv?.durationHours)) return;
      const unit = summary.units?.price || '';
      const state = feedStatus(d, summary);
      body.append(h('tr', { 'data-derived': d.id },
        h('td', {}, link('/markets/' + market.manifest.slug, d.title),
          h('small', {}, `${dv.durationHours}h · ${unit} · ${L(states[state])}`)),
        h('td', { class: 'num' }, num(dv.mean)),
        h('td', { class: 'num' }, num(dv.spreadMean)),
        h('td', { class: 'num' }, dv.negativeHoursPct == null ? '—'
          : (dv.negativeHoursPct * 100).toFixed(1) + '%'),
        h('td', { class: 'num' }, String(dv.spreadDays ?? '—')),
        h('td', { class: 'num' }, summary.arbitrage
          ? Math.round(summary.arbitrage.revenuePerMW).toLocaleString('en-US')
          : '—')));
    });
    if (body.rows.length) loading.remove();
    else loading.textContent = L(['No derived price metrics loaded.', '暂无可读取的电价衍生指标。']);
  });

  c.append(h('p', { class: 'cap' }, L([
    'The spread compares charging and discharging windows within each local trading day. The annual index covers wholesale arbitrage alone. Capacity, ancillary services and balancing income are excluded.',
    '日价差按当地交易日内的充放电时段计算。年度套利指数只计批发电力套利，未计入容量、辅助服务或平衡市场收入。',
  ])));

  const params = DERIVATION_PARAMETERS.map(p => `${L(p.label)} ${p.value}`).join(' · ');
  c.append(h('div', { class: 'cap' }, L(['Bridge parameters: ', '换算参数：']) + params));

  main.append(c);
  return ready;
}

/* ---- entry ---------------------------------------------------------------- */

export function renderDataStatus(app, investmentConventions){
  const main = resourcePage(app, {
    page: 'data',
    className: 'ds-page',
    sub: ['Public observations update automatically after validation. The analyst approves changes to investment assumptions and market calls.',
      '公开观测数据通过校验后自动更新。投资假设与市场判断的调整须由分析师批准。'],
  });
  const nav = h('nav', { class: 'ds-nav', 'aria-label': L(['Data sections', '数据导航']) },
    link('#feeds', ['Sources', '数据源']),
    link('#derived', ['Trading benchmarks', '交易基准']),
    link('#market-conclusions', ['Research by market', '各市场研究']),
    link('#conventions', ['Return assumptions', '回报口径']),
    link('#governance', ['Approval rights', '审批权限']),
    link('/policy', ['Policy evidence ↗', '政策证据 ↗']));
  main.append(nav);
  const feeds = h('section', { id: 'feeds' });
  const derived = h('section', { id: 'derived' });
  main.append(feeds, derived);
  sectionHead(feeds, ['Sources', '数据源'], ['Select a status to see its sources', '选择下方状态，查看对应的数据源']);
  renderFeeds(feeds);
  sectionHead(derived, ['Derived metrics', '衍生指标']);
  const derivedReady = renderDerived(derived);

  const research = h('div', { id: 'market-conclusions', 'aria-busy': 'true' });
  main.append(research);
  const loadResearch = async () => {
    research.setAttribute('aria-busy', 'true');
    try {
      const { renderOutlookMethodology } = await import('../marketOutlook/methodology.js');
      await renderOutlookMethodology(research);
    } catch {
      if (research.isConnected) research.replaceChildren(h('button', { type: 'button', onclick: loadResearch }, L(['Reload market conclusions', '重新载入市场结论'])));
    } finally { research.setAttribute('aria-busy', 'false'); }
  };
  const researchReady = loadResearch();

  sectionHead(main, ['Investment conventions', '投资比较口径']).id = 'conventions';
  main.append(h('div', { class:'card ds-conventions' }, investmentConventions.map(copy => h('p', {}, L(copy)))));
  sectionHead(main, ['Governance', '治理']).id = 'governance';
  renderGovernance(main);

  const hash = window.location.hash;
  if (['#feeds','#derived','#conventions','#governance'].includes(hash)) {
    const above = ['#governance','#conventions'].includes(hash) ? [derivedReady, researchReady] : [];
    Promise.all(above).then(() => requestAnimationFrame(() => {
      if (main.isConnected && window.location.hash === hash) main.querySelector(hash)?.scrollIntoView({behavior:'instant'});
    }));
  }
  main.append(observedNote());
}
