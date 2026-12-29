import { eventDue, eventCountdown } from './eventDates.js';
import { deadlinePanel } from '../components/deadlinePanel.js';
import { CALENDAR } from '../briefing/deadlineData.js';
/* ---------------------------------------------------------------------------
   MARKET WATCH — the calendar inside the shared intelligence reader.

   Two existing sources, presented on demand:

     the view store's triggers   every dated or announced event a call names in
                                 `changesIf`: auctions, rule changes, bills, grid
                                 orders. These are the analyst's own records.
     the industry-news feed      public RSS headlines, tagged to a market by
                                 governance/newsTags.js.

   THE BELL. An event that could open a market (direction up) or whose outcome
   decides the call (either) rings once it is dated inside twelve months. How
   loud depends on the time left: within 45 days it is ringing, within 120 the
   reader should prepare, inside a year it is an early warning. Each bell says
   which investors' calls it would move, what it would move, and the play's
   written next step, so the reader knows what to do before it lands.

   An event that would close a market (down) is not a bell; it sits on the risk
   watch, where the advice is to re-test before committing.

   The words are the view store's (event labels, play actions), the
   publishers' (headlines) and, for the policy shift on each bell, the
   reviewed analysis in ./policyShift.js. Nothing here is generated at runtime.
   --------------------------------------------------------------------------- */
import '../styles/news.css';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { newsTextPair } from './localization.js';
import { app } from '../app/state.js';
import { fundAction } from '../experience/fundReading.js';
import { currentEvent } from '../experience/fundEvents.js';
import { byId } from '../markets/registry.js';
import { boardTriggers, boardViewFor } from '../markets/viewBoard.js';
import { dimension } from '../governance/investability.js';
import { isResolved, byExpected } from '../governance/triggers.js';
import { playTitle } from '../governance/playTitle.js';
import { CALLS, LENSES } from '../experience/model.js';
import { link, eyebrow, sectionTitle } from '../experience/chrome.js';
import { policyShiftFor, CHANNEL, SHIFT_TYPE, EVIDENCE_LABEL, WATCH_MODE, WATCH_SOURCES } from './policyShift.js';

const DAY = 86_400_000;
const RING_DAYS = 45, PREPARE_DAYS = 120, WARN_DAYS = 365;

const lens = () => 'infraFund';
const zh = () => app.lang === 'zh';

/* ---- dates ---------------------------------------------------------------- */

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dueOf = eventDue;
const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dateText(expected){
  if (!expected) return L(['Not yet dated', '日期未定']);
  const [y, m, d] = expected.split('-').map(Number);
  if (zh()) return d ? `${y}年${m}月${d}日` : `${y}年${m}月`;
  return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
}
function eventDate(e){
  const period = policyShiftFor(e.id)?.period;
  if (period) { const [year, quarter] = period.split('-Q'); return L([year + ' Q' + quarter, year + ' 年第' + quarter + '季度']); }
  return dateText(e.outcome?.on || e.expected);
}
const countdown = e => {
  const entry = policyShiftFor(e.id);
  if (['indicative', 'proposed'].includes(entry?.mode)) return L(WATCH_MODE[entry.mode]);
  return L(eventCountdown(e));
};
/* ---- events ---------------------------------------------------------------- */

const marketName = id => { const m = byId(id); return m ? L(m.manifest.shortName || m.manifest.name) : id; };
const marketFull = id => { const m = byId(id); return m ? L(m.manifest.name) : id; };
const marketHref = id => { const m = byId(id); return m ? `/markets/${m.manifest.slug}` : '/returns'; };

/** Every unresolved trigger, with the calls that name it, the plays behind them and the time left. */
export function upcomingEvents(today = todayISO()){
  return byExpected(boardTriggers().map(currentEvent).filter(t => !isResolved(t))).map(t => {
    const view = boardViewFor(t.market);
    const calls = [];
    for (const [id, v] of Object.entries(view?.verdicts || {})){
      if (id === 'infraFund' && (v.changesIf || []).includes(t.id)) calls.push({ lens: id, call: v.call, play: v.play || null, own: false });
    }
    for (const p of Object.values(view?.plays || {})){
      for (const [id, c] of Object.entries(p.calls || {})){
        if (id === 'infraFund' && (c.changesIf || []).includes(t.id)) calls.push({ lens: id, call: c.call, play: p.id, own: true });
      }
    }
    const due = dueOf(t.expected);
    const days = due ? daysBetween(today, due) : null;
    /* A play's next step belongs with the event when its own call names the
       event, or when it is due on or before the event lands. */
    const actions = [];
    const seen = new Set();
    for (const c of [...calls.filter(x => x.own), ...calls.filter(x => !x.own)]){
      const p = c.play && view?.plays?.[c.play];
      if (!p?.action || seen.has(p.id)) continue;
      seen.add(p.id);
      actions.push({ play: p, text: fundAction({id:t.market,play:p}), due: p.action.due >= today ? p.action.due : null });
    }
    const opens = t.direction === 'up' || t.direction === 'either';
    const mode = policyShiftFor(t.id)?.mode;
    const inWindow = days !== null && days >= 0 && days <= WARN_DAYS;
    const datedOpportunity = opens && inWindow && mode !== 'internal';
    const fixedDay = t.expected?.length === 10 && (!mode || mode === 'scheduled');
    const bell = !datedOpportunity ? null : fixedDay && days <= RING_DAYS ? 'ring' : days <= PREPARE_DAYS ? 'prepare' : 'warn';
    return { ...t, calls, actions, due, days, bell };
  });
}

const BELL_LABEL = {
  ring: ['Ringing', '紧急提示'],
  prepare: ['Prepare now', '提前准备'],
  warn: ['Early warning', '早期预警'],
};
const DIRECTION_TEXT = {
  up: ['Could open the market', '可能打开市场'],
  either: ['Review after the result', '结果公布后复核'], 
  down: ['Could close the market', '可能收紧市场'],
};
const HOW_TO_POSITION = {
  up: ['Check site eligibility, connection rights and the contract before pricing.', '先查站点资格、接入权和合同，再决定是否报价。'],
  either: ['Review both outcomes and reassess the investment case once the result is known.', '分别评估两种结果，公布后复核投资判断。'],
};

const watchText = e => (e.watches || []).map(id => L(dimension(id)?.label || [id, id])).join(L([', ', '、']));

function callChips(e){
  if (!e.calls.length) return h('p', { class: 'nw-quiet' }, L(['The fund tracks this market event without changing its call.', '基金跟踪此项市场事件，投资判断暂时不变。']));
  const mine = lens();
  const byLens = new Map();
  for (const c of e.calls) if (!byLens.has(c.lens) || c.own) byLens.set(c.lens, c);
  const ordered = [...byLens.values()].sort((a, b) => (b.lens === mine) - (a.lens === mine));
  return h('ul', { class: 'nw-calls', 'aria-label': L(['Investor calls this event would move', '此事件将影响的投资结论']) },
    ordered.map(c => h('li', { class: c.lens === mine ? 'is-mine' : '' },
      h('span', {}, L(LENSES[c.lens] || [c.lens, c.lens])),
      h('span', { class: `ix-tag ${c.call}` }, L(CALLS[c.call] || [c.call, c.call])))));
}

/* What is shifting, how it reaches the case, both outcomes, and how well it
   is evidenced. A bell with no written entry still says how its watched
   dimensions reach the case. */
function shiftBlock(e, compact = false){
  const a = policyShiftFor(e.id);
  const channel = (e.watches || []).map(id => CHANNEL[id]).filter(Boolean);
  const title = eyebrow(['MARKET IMPACT', '市场影响']);
  if (!a) return channel.length ? h('section', { class: 'nw-shift is-derived', 'aria-label': L(['The policy shift', '政策变化']) }, title,
    h('p', { class: 'nw-shift-what' }, h('b', {}, L(['How it reaches the case: ', '如何影响方案：'])), channel.map(c => L(c)).join(L(['; ', '；'])), L(['.', '。']))) : null;
  const detail = h('div', { class: 'nw-impact' },
    h('dl', { class: 'nw-shift-grid' },
      h('div', { class: 'is-channel' }, h('dt', {}, L(['How it reaches the case', '如何影响方案'])), h('dd', {}, L(a.channel))),
      h('div', { class: 'is-for' }, h('dt', {}, L(['Potential benefit', '有利条件'])), h('dd', {}, L(a.forStorage))),
      h('div', { class: 'is-against' }, h('dt', {}, L(['Downside or limit', '下行风险或适用限制'])), h('dd', {}, L(a.against)))),
    h('p', { class: 'nw-shift-change' }, h('b', {}, L(['What would change it: ', '什么会改变判断：'])), L(a.changeIt)),
    h('p', { class: 'nw-reviewed-sources' }, h('b', {}, L(['Sources', '来源'])), ' · ',
      a.refs.flatMap((key, i) => { const source = WATCH_SOURCES[key]; return [i ? ' · ' : '', h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, L(source.label))]; })));
  return h('section', { class: 'nw-shift', 'data-shift-type': a.type, 'aria-label': L(['The policy shift', '政策变化']) },
    h('div', { class: 'nw-shift-head' }, title, h('span', { class: 'nw-evidence' }, L(WATCH_MODE[a.mode])),
      h('span', { class: `nw-evidence ${a.evidence}`, 'data-evidence': a.evidence }, L(['Evidence · ', '证据 · ']), L(EVIDENCE_LABEL[a.evidence]))),
    h('p', { class: 'nw-shift-what' }, L(a.shift)),
    compact ? h('details', {class:'nw-review-detail'},
      h('summary',{},L(['Upside, risks and what would change the call','有利条件、风险与改判依据'])),detail) : detail);
}

/** The shape of what is coming: kinds of shift, how soon, how well evidenced. */
function shiftOverview(bells){
  const types = bells.map(e => policyShiftFor(e.id)?.type || 'other');
  const counts = [...Object.keys(SHIFT_TYPE), 'other'].map(k => [k, types.filter(t => t === k).length]).filter(([, n]) => n);
  const markets = new Set(bells.map(e => e.market)).size;
  const soon = bells.filter(e => e.days !== null && e.days >= 0 && e.days <= 90).length;
  const evidence = ['strong', 'fair', 'thin'].map(k => [k, bells.filter(e => policyShiftFor(e.id)?.evidence === k).length]).filter(([, n]) => n);
  const typeLabel = k => L(SHIFT_TYPE[k] || ['Other events', '其他事件']);
  return h('div', { class: 'nw-shift-overview' },
    h('p', { class: 'nw-shift-lead' },
      h('strong', {}, L([`${soon} of ${bells.length} opportunities fall within the next 90 days. `,
        `${bells.length} 项机会中，${soon} 项预计在未来 90 天内发生。`])),
      L([`The full list covers ${markets} markets.`, `全部机会涉及 ${markets} 个市场。`])),
    h('div', { class: 'nw-shift-bar', role: 'img', 'aria-label': counts.map(([k, n]) => typeLabel(k) + ' ' + n).join(', ') },
      counts.map(([k, n]) => h('span', { class: 'nw-shift-seg', 'data-shift-type': k, style: `flex-grow:${n}` }, h('b', {}, String(n)), ' ', typeLabel(k)))),
    evidence.length ? h('p', { class: 'nw-shift-evidence' }, L(['How well each shift is evidenced: ', '各项变化的证据充分程度：']),
      evidence.flatMap(([k, n], i) => [i ? ' · ' : '', h('span', { class: `nw-evidence ${k}` }, L(EVIDENCE_LABEL[k])), ' ' + n])) : null);
}

function bellCard(e, headlines){
  const related = headlines.filter(n => n.markets.includes(e.market)).slice(0, 2);
  return h('article', { class: `nw-bell nw-${e.bell}`, 'data-market': e.market },
    h('div', { class: 'nw-bell-top' },
      h('span', { class: 'nw-bell-badge' }, h('span', { class: 'nw-bell-icon', 'aria-hidden': 'true' }), L(BELL_LABEL[e.bell])),
      h('span', { class: 'nw-when' }, h('strong', {}, eventDate(e)), h('span', {}, countdown(e)))),
    h('div', { class: 'nw-bell-market' }, link(marketHref(e.market), marketFull(e.market), 'nw-market-link'),
      h('span', { class: `nw-direction nw-${e.direction}` }, L(DIRECTION_TEXT[e.direction]))),
    h('h3', {}, L(e.label)),
    e.watches?.length ? h('p', { class: 'nw-moves' }, h('b', {}, L(['Would move: ', '将影响：'])), watchText(e)) : null,
    shiftBlock(e, true),
    callChips(e),
    !policyShiftFor(e.id) ? h('div', { class: 'nw-position' }, eyebrow(['POSITION BEFORE IT LANDS', '落地前的布局']),
      e.actions.length
        ? h('ul', {}, e.actions.map(a => h('li', {},
          h('b', {}, L(playTitle(a.play))), a.due ? h('span', { class: 'nw-due' }, L(['Action target ', '行动目标 ']), dateText(a.due)) : null,
          h('p', {}, L(a.text)))))
        : h('p', {}, L(HOW_TO_POSITION[e.direction]))) : null,
    related.length ? h('div', { class: 'nw-related' }, h('span', { class: 'ix-mono' }, L(['OTHER NEWS FROM THIS MARKET', '该市场其他动态'])),
      related.map(n => h('a', { href: n.url, target: '_blank', rel: 'noopener noreferrer' }, L(newsTextPair(n)), ' ↗'))) : null,
    h('div', { class: 'nw-bell-foot' }, link(marketHref(e.market)+(e.actions[0]?.play?.id?'?play='+encodeURIComponent(e.actions[0].play.id)+'#route-options':''), ['Open the affected investment route ↗', '查看受影响的投资路线 ↗'], 'ix-text-link')));
}

function watchDetails(e){
  const review = policyShiftFor(e.id);
  return h('details', { class: 'nw-review-detail' },
    h('summary', {}, L(review ? ['Market impact and evidence', '市场影响与依据'] : ['Event details', '事件详情'])),
    review ? shiftBlock(e) : e.outcome ? h('p', {}, L(e.outcome.text)) : shiftBlock(e));
}

function riskRow(e){
  return h('li', { class: 'nw-risk', 'data-market': e.market },
    h('span', { class: 'nw-when' }, h('strong', {}, eventDate(e))),
    h('div', {}, h('div', { class: 'nw-risk-head' }, link(marketHref(e.market), marketName(e.market), 'nw-market-link'), ' · ', L(e.label)), watchDetails(e)));
}

function calendar(events, today){
  const start = today.slice(0, 7);
  const [y0, m0] = start.split('-').map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(y0, m0 - 1 + i, 1));
    return d.toISOString().slice(0, 7);
  });
  const future = events.filter(e => e.expected && e.days !== null && e.days >= 0);
  const quarters = future.filter(e => policyShiftFor(e.id)?.period);
  const dated = future.filter(e => !policyShiftFor(e.id)?.period);
  const cols = months.map(month => ({ month, items: dated.filter(e => e.expected.slice(0, 7) === month) })).filter(c => c.items.length);
  const later = dated.filter(e => e.expected.slice(0, 7) > months[months.length - 1]);
  const undated = events.filter(e => !e.expected && e.direction !== 'down');
  const item = e => h('li', { class: `nw-cal-item nw-${e.direction}` + (e.bell ? ' has-bell' : '') },
    h('span', { class: 'nw-cal-date' }, eventDate(e)),
    h('span', {}, link(marketHref(e.market), marketName(e.market), 'nw-market-link'), ' — ', L(e.label)),
    e.bell ? h('span', { class: 'nw-cal-bell', title: L(BELL_LABEL[e.bell]) }, L(BELL_LABEL[e.bell])) : null,
    !e.bell ? watchDetails(e) : null);
  const monthName = key => { const [y, m] = key.split('-').map(Number); return zh() ? `${y}年${m}月` : `${MONTHS[m - 1]} ${y}`; };
  return h('div', { class: 'nw-calendar' },
    cols.map(c => h('div', { class: 'nw-cal-month' }, h('h4', {}, monthName(c.month)), h('ul', {}, c.items.map(item)))),
    quarters.length ? h('div', { class: 'nw-cal-month' }, h('h4', {}, L(['Quarterly targets', '按季度预计'])), h('ul', {}, quarters.map(item))) : null,
    later.length ? h('div', { class: 'nw-cal-month' }, h('h4', {}, L(['Beyond twelve months', '十二个月之后'])), h('ul', {}, later.map(item))) : null,
    undated.length ? h('div', { class: 'nw-cal-month nw-cal-undated' }, h('h4', {}, L(['Announced, not yet dated', '已宣布、日期未定'])), h('ul', {}, undated.map(item))) : null,
    h('p', { class: 'nw-legend' },
      h('span', { class: 'nw-up' }, L(['could open', '可能打开'])),
      h('span', { class: 'nw-either' }, L(['review after results', '结果公布后复核'])), 
      h('span', { class: 'nw-down' }, L(['could close', '可能收紧']))));
}

function watchNav(bells, risks, overdue, resolved, internal, marketId) {
  const jump = (id,label,n) => h('a', {href:'#'+id}, L(label), n == null ? null : h('b',{},n));
  return h('nav', {class:'nw-jumps','aria-label':L(['Market watch sections','市场日历导航'])},
    h('strong',{},marketId ? marketName(marketId) : L(['All markets','全部市场'])),
    jump('bell',['Opportunities','机会'],bells.length),
    jump('risk-watch',['Risks','风险'],risks.length),
    jump('calendar',['Calendar','日历']),
    overdue.length ? jump('unconfirmed',['Results pending','待核实结果'],overdue.length) : null,
    resolved.length ? jump('outcomes',['Verified results','已核实结果'],resolved.length) : null,
    internal.length ? jump('internal-review',['Review dates','复核节点'],internal.length) : null,
    jump('radar',['Back to news and policies ↓','查看新闻与政策 ↓']));
}

export function renderEventWatch(container,{headlines=[],marketId=null}={}){
  const today=todayISO();
  const covered = new Set([...CALENDAR.active, ...CALENDAR.history].flatMap(d => d.links.map(l => l.trigger)));
  const scoped=upcomingEvents(today).filter(e=>!covered.has(e.id) && (!marketId||e.market===marketId));
  const events=scoped.filter(e=>policyShiftFor(e.id)?.mode!=='internal');
  const internal=scoped.filter(e=>policyShiftFor(e.id)?.mode==='internal');
  const resolved=boardTriggers().map(currentEvent).filter(e=>isResolved(e)&&(!marketId||e.market===marketId)).sort((a,b)=>b.outcome.on.localeCompare(a.outcome.on));
  const bells=events.filter(e=>e.bell);
  const risks=events.filter(e=>e.direction==='down'&&(e.days===null||(e.days>=0&&e.days<=WARN_DAYS)));
  const overdue=events.filter(e=>e.days!==null&&e.days<0);
  const content=h('div',{class:'nw-page'});
  content.append(watchNav(bells, risks, overdue, resolved, internal, marketId));
  const dates = deadlinePanel(CALENDAR, marketId, id => shiftBlock({ id }, true));
  if (dates) content.append(dates);
  const bellHost = h('div', { class: 'nw-bells' });
  content.append(h('section', { class: 'ix-section', id: 'bell' },
    h('div', { class: 'ix-heading-row' }, sectionTitle(['MARKET ACCESS', '市场准入'], ['Which opportunities need attention?', '哪些机会值得跟进？'],
      ['Events due within a year that could affect eligibility, revenue or timing. The closest dates are highlighted.', '关注未来一年内可能影响项目资格、收入或投运时间的事件。临近日期会特别标出。'])),
    bellHost));
  content.append(h('section', { class: 'ix-section nw-two-col' },
    h('div', { id: 'risk-watch' }, sectionTitle(['RISK WATCH', '风险观察'], ['What could restrict access?', '哪些变化会限制准入？']),
      risks.length ? h('ul', { class: 'nw-risks' }, risks.map(riskRow)) : h('p', { class: 'nw-quiet' }, L(['No closing event is on the record.', '暂无记录在案的收紧事件。'])),
      overdue.length ? h('div', { class: 'nw-overdue', id:'unconfirmed' }, eyebrow(['DATE PASSED — OUTCOME TO CONFIRM', '日期已过 — 结果待确认']),
        h('ul', { class: 'nw-risks' }, overdue.map(riskRow))) : null),
    h('div', { id: 'calendar' }, sectionTitle(['POLICY & MARKET CALENDAR', '政策与市场日历'], ['Upcoming milestones', '接下来的关键节点']), calendar(events, today))));

  for (const [id, title, subtitle, rows] of [
    ['outcomes', ['VERIFIED OUTCOMES', '已核实结果'], ['What changed for storage investors', '已发生事项对储能投资的影响'], resolved],
    ['internal-review', ['INTERNAL REVIEW', '内部复核'], ['Items awaiting project or procurement evidence', '仍待核实项目或采购文件的事项'], internal],
  ]) {
    if (rows.length) content.append(h('section', { id, class: 'ix-section' }, sectionTitle(title, subtitle), h('ul', { class: 'nw-risks' }, rows.map(riskRow))));
  }

  if(bells.length>1)bellHost.before(shiftOverview(bells));
  bellHost.replaceChildren(...(bells.length?bells.map(e=>bellCard(e,headlines)):[h('p',{class:'nw-quiet'},L(['No opportunity event is dated inside twelve months.','十二个月内暂无已定日期的机会事件。']))]));
  container.append(content);
}
