import { resourcePage } from '../experience/chrome.js';
/* ---------------------------------------------------------------------------
   /changes — every change to the view, with who made it and on what.

   Historic entries retain their original attribution. Only the analyst can change an investment decision.

   Filterable by market and by author, with the filters in the URL so "every
   change a rule has made in Western Australia" is a link.

   The route downloads a complete filter index and only the full-record pages
   needed for the visible entries. Older records remain reachable by filtering
   and Show more; neither this route nor home initially downloads the archive.
   --------------------------------------------------------------------------- */
import { h } from '../utils/dom.js';
import { nemPricePanel } from '../components/nemPrices.js';
import { L } from '../app/i18n.js';
import { navigate } from '../app/router.js';
import { markets, byId } from '../markets/registry.js';
import { scoutMarket } from '../governance/scout.js';
import { VIEW_CHANGELOG, VIEW_TRIGGER_LABELS, loadChangelogPage } from '../markets/viewChangelog.js';
import {
  AUTHOR_LABEL, filterChanges, filterOptions, describeChange, authorLine, recordLabel, changesHref, pathParts,
} from './changeModel.js';

/** Lines drawn at first, and added by each "show more". */
const PAGE = 40;
let shown = PAGE;
let lastFilter = '';

/* A registered market by its short name, a scout market by its roster name. */
const marketName = (id) => { const m = byId(id); return m ? L(m.manifest.shortName) : scoutMarket(id) ? L(scoutMarket(id).name) : id; };

const loadedPages = new Map();
function pageRecords(page){
  if (!loadedPages.has(page)) loadedPages.set(page, loadChangelogPage(page).catch(error => {
    loadedPages.delete(page); throw error;
  }));
  return loadedPages.get(page);
}

function select(label, value, options, onChange){
  const control = h('select', { class: 'inp cl-select', 'aria-label': label, onchange: (e) => onChange(e.target.value || null) },
    options.map(([id, text]) => h('option', { value: id }, text)));
  control.value = value || '';
  return h('label', { class: 'cl-filter' }, h('span', { class: 'cl-filter-label' }, label), control);
}

function fieldRow(f){
  const value = (v) => v ? L(v) : L(['(text)', '（文字内容）']);
  return h('li', {},
    h('span', { class: 'cl-field' }, L(f.label)), ' ',
    f.from || f.to
      ? h('span', {}, h('span', { class: 'cl-was' }, value(f.from)), ' → ', h('b', {}, value(f.to)))
      : h('span', { class: 'cl-was' }, L(['rewritten', '已改写'])));
}

function evidenceRow(e){
  const reading = e.field
    ? L([`${e.field} read ${e.observed}, against a line of ${e.op || ''} ${e.threshold}`, `${e.field} 读数为 ${e.observed}，阈值为 ${e.op || ''} ${e.threshold}`])
    : null;
  return h('li', {},
    e.url ? h('a', { href: e.url, target: '_blank', rel: 'noopener noreferrer' }, e.publisher || e.url) : (e.publisher || ''),
    reading ? h('span', {}, ' — ', reading) : null,
    e.quote ? h('span', { class: 'cl-quote' }, ' — “', e.quote, '”') : null,
    e.retrievedAt ? h('span', { class: 'cl-was' }, ' · ', L(['retrieved ', '获取于 ']), String(e.retrievedAt).slice(0, 10)) : null);
}

function entryCard(entry, labels){
  const { section, key } = pathParts(entry.path);
  const triggerLabel = section === 'triggers' ? labels.get(`${entry.market}/${key}`) : null;
  const ruleLabel = entry.trigger ? labels.get(`${entry.market}/${entry.trigger}`) : null;
  const change = describeChange(entry);
  const kind = entry.author?.kind;

  const what = change.kind === 'created' ? L(['Added', '新增'])
    : change.kind === 'removed' ? L(['Removed', '移除'])
    : L(['Changed', '修改']);

  return h('li', { class: 'cl-entry' },
    h('div', { class: 'cp-meta' },
      h('span', { class: 'cp-date' }, String(entry.at).slice(0, 16).replace('T', ' '), ' UTC'),
      h('b', {}, marketName(entry.market)),
      h('span', { class: 'cp-author' + (kind && kind !== 'analyst' ? ' cl-machine' : '') }, L(authorLine(entry, ruleLabel)))),
    h('div', { class: 'cp-path' }, h('b', {}, what), ' · ', L(recordLabel(entry.path, triggerLabel))),
    change.headline ? h('div', { class: 'cl-headline' }, L(change.headline)) : null,
    h('div', { class: 'cp-reason' }, L(entry.reason)),
    h('details', {class:'cl-detail'},
      h('summary',{},L(['Record and evidence','查看原记录与依据'])),
      h('code', {}, entry.path),
      change.fields.length > 0 ? h('ul', { class: 'cl-fields' }, change.fields.map(fieldRow)) : null,
    entry.reverts ? h('div', { class: 'cl-note' }, L(['Reverts the change recorded as ', '撤销了以下变更：']), h('code', {}, entry.reverts)) : null,
    entry.gap ? h('div', { class: 'cl-note' }, L([
      `A practitioner view of ${entry.gap.held ?? '—'} sits on this grade; public sources support ${entry.gap.sourced}.`,
      `该评级之上有一项从业者观点（${entry.gap.held ?? '—'}）；公开来源支持的评级为${entry.gap.sourced}。`,
    ])) : null,
    Array.isArray(entry.evidence) && entry.evidence.length > 0 ? h('div', { class: 'cl-evidence' },
      h('div', { class: 'cl-field' }, L(['Evidence', '证据'])),
      h('ul', {}, entry.evidence.map(evidenceRow))) : null));
}

/**
 * @param app     the mount point
 * @param filter  { market, author } from the route
 */
export function renderChangesPage(app, filter = {}){
  const options = filterOptions(VIEW_CHANGELOG);
  const market = options.markets.some(m => m.id === filter.market) ? filter.market : null;
  const author = AUTHOR_LABEL[filter.author] ? filter.author : null;
  const key = `${market}|${author}`;
  if (key !== lastFilter){ shown = PAGE; lastFilter = key; }

  const entries = filterChanges(VIEW_CHANGELOG, { market, author });
  const labels = new Map(Object.entries(VIEW_TRIGGER_LABELS));
  const go = (next) => navigate(changesHref({ market, author, ...next }));

  const main = resourcePage(app, {
    page: 'changes', className: 'verdict-home',
    kicker: [`${entries.length} of ${VIEW_CHANGELOG.length} records`, `筛选结果 ${entries.length} / ${VIEW_CHANGELOG.length} 条`],
    sub: ['These records document changes to research judgments. No realised fund performance is shown. Open a record for previous values and evidence. Only the analyst can change an investment decision.',
      '按时间倒序查看研究判断及变更原因。记录不代表基金实际业绩。展开可核对原值和证据，只有分析师可以更改投资判断。'],
  });

  if ((!market || market === 'nem') && !author) main.append(nemPricePanel());
  const card = h('div', { class: 'card' });
  main.append(card);
  card.append(h('div', { class: 'cl-filters' },
    select(L(['Market', '市场']), market,
      [['', L(['All markets', '全部市场'])], ...options.markets.map(m => [m.id, `${marketName(m.id)} (${m.count})`])],
      (value) => go({ market: value })),
    select(L(['Author', '作者']), author,
      [['', L(['Anyone', '不限'])], ...options.authors.map(a => [a.id, `${L(AUTHOR_LABEL[a.id])} (${a.count})`])],
      (value) => go({ author: value })),
    (market || author) ? h('a', { class: 'cl-clear', href: '/changes', onclick: (e) => { e.preventDefault(); navigate('/changes'); } },
      L(['Clear filters', '清除筛选'])) : null));

  if (!entries.length){
    card.append(h('div', { class: 'note' }, L(['No change matches these filters.', '没有符合筛选条件的变更。'])));
  } else {
    const visible = entries.slice(0, shown);
    const list = h('ol', { class: 'cp-list cl-list', 'aria-busy': 'true' });
    card.append(list);
    const status = h('div', { class: 'note', role: 'status' }, L(['Loading history…', '正在载入历史…']));
    card.append(status);
    const load = () => {
      status.textContent = L(['Loading history…', '正在载入历史…']);
      list.setAttribute('aria-busy', 'true');
      Promise.all([...new Set(visible.map(e=>e.page))].map(pageRecords)).then(pages => {
        if (!list.isConnected) return;
        const records = new Map(pages.flat().map(e=>[e.id,e]));
        list.replaceChildren(...visible.map(e=>entryCard(records.get(e.id),labels)));
        list.setAttribute('aria-busy', 'false');
        status.remove();
      }).catch(() => {
        if (!list.isConnected) return;
        list.setAttribute('aria-busy', 'false');
        status.replaceChildren(h('button', {class:'btn',type:'button',onclick:()=>window.location.reload()}, L(['Could not load history. Reload', '历史暂未载入，重新载入'])));
      });
    };
    load();
    card.append(h('div', { class: 'cap' }, L([
      `Showing ${Math.min(shown, entries.length)} of ${entries.length}.`,
      `共${entries.length}项，当前显示${Math.min(shown, entries.length)}项。`,
    ])));
    if (entries.length > shown){
      card.append(h('button', { class: 'btn', type: 'button', onclick: () => { shown += PAGE; app.innerHTML = ''; renderChangesPage(app, filter); } },
        L(['Show more', '显示更多'])));
    }
  }

  main.append(h('p', { class: 'cap ix-resource-note' }, L([
    'Corrections and reversals appear as new entries. The original decision remains visible.',
    '后续更正或撤销会另记一条，原始判断仍可查阅。',
  ])));
}
