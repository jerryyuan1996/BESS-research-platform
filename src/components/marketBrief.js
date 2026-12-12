/* ---------------------------------------------------------------------------
   THE MARKET BRIEF — each market's landing tab, five minutes long.

   PR 5 of the guided-experience plan. For the investor chosen (the fund unless
   another is), in this order:

     acquisition    the price ceiling by entry stage
     what to build  the build line and the route × hours grid, with the why
     risks          the strongest argument against, any barrier, the grades this
                    investor reads lowest, and catalysts that would close it
     catalysts      what is coming here, and what changed here
     other views    the other three investors, and plays not on this lens

   The call, the thesis, the economics and the next action are not repeated
   here: since 2026-10-29 they lead the market's front page.
     go deeper      the tab that holds the evidence for each section

   and, folded, the four investors' verdict cards, the pillar table and the
   fourteen grades that used to open this tab.

   Every figure is the briefing's (briefing/model.js, built with the page), so
   the brief, the home page and the weekly digest quote the same numbers. The
   words are the view store's: the thesis, the play's line and action, the
   call's reasons.
   --------------------------------------------------------------------------- */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { newsTextPair } from '../news/localization.js';
import { requestRender } from '../app/state.js';
import { navigate } from '../app/router.js';
import { homeState } from '../home/state.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { percent, perMW, dateText } from '../briefing/sentences.js';
import { CHANGE_CLASS } from '../governance/briefing.js';
import { ARCHETYPE_IDS, VERDICT_LABEL, ROUTE_LABEL, dimension } from '../governance/investability.js';
import { ARCHETYPES } from '../governance/archetypes.js';
import { REVENUE_ROUTE_LABEL } from '../governance/plays.js';
import { playTitle } from '../governance/playTitle.js';
import { byExpected, isResolved, TRIGGER_DIRECTION_LABEL } from '../governance/triggers.js';
import { verdictGlyph } from '../home/verdictGlyph.js';
import { acquisitionList } from '../acquisition/view.js';

const DAY = 86_400_000;
const ARROW = { up: '↗', down: '↘', either: '↔' };

const playOf = (marketId, playId) => HOME_BRIEFING.plays[`${marketId}/${playId}`];

function go(href, before = null){
  return (event) => { event.preventDefault(); if (before) before(); navigate(href); window.scrollTo(0, 0); };
}

function card(title, ...kids){
  return h('section', { class: 'card bf-card' }, h('h3', { class: 'bf-h' }, L(title)), ...kids);
}

function when(expected){
  if (!expected) return L(['undated', '未定日期']);
  if (expected.length === 7) return L(dateText(expected));
  const days = Math.round((Date.parse(`${expected}T00:00:00Z`) - Date.parse(new Date().toISOString().slice(0, 10) + 'T00:00:00Z')) / DAY);
  const rel = days === 0 ? ['today', '今天'] : days > 0 ? [`in ${days} days`, `${days}天后`] : [`${-days} days ago`, `${-days}天前`];
  return `${L(dateText(expected))} · ${L(rel)}`;
}

/* ---- what to build --------------------------------------------------------------- */

function routeName(route, plays){
  const p = plays.find(x => x.route === route);
  if (p) return [p.label[0].split(' · ')[0], p.label[1].split(' · ')[0]];
  return REVENUE_ROUTE_LABEL[route] || [route, route];
}

function whatToBuild(marketId, view){
  const line = HOME_BRIEFING.build.find(x => x.market === marketId)?.line;
  const grid = HOME_BRIEFING.grids?.[marketId];
  const plays = Object.values(view.plays || {});
  const kids = [line ? h('p', { class: 'mb-buildline' }, L(line)) : null];
  if (grid){
    const table = h('table', { class: 'bf-table mb-grid' },
      h('thead', {}, h('tr', {}, h('th', {}, L(['Hours', '时长'])),
        grid.routes.map(route => h('th', { class: 'num' }, L(routeName(route, plays)))))));
    const body = h('tbody', {});
    for (const hours of grid.hours){
      body.append(h('tr', { class: hours === grid.archetypeHours ? 'mb-arch' : '' },
        h('th', {}, `${hours}h`),
        grid.routes.map(route => {
          const c = grid.cells.find(x => x.route === route && x.hours === hours);
          if (!c || !c.priced) return h('td', { class: 'num mb-off' }, '—');
          const mark = c.best ? ' mb-best' : c.band ? ' mb-band' : '';
          return h('td', { class: 'num' + mark + (c.eligible ? '' : ' mb-off') },
            c.eligible ? L(perMW(c.value)).replace('/MW', '') : L(['fails floor', '不满足下限']),
            h('div', { class: 'bf-when' }, percent(c.hold)),
            c.archetype ? h('div', { class: 'bf-when' }, L(['modelled', '当前模型'])) : null);
        })));
    }
    table.append(body);
    kids.push(h('div', { class: 'table-wrap' }, table),
      h('div', { class: 'cap' }, L(['Each cell: value per MW at the platform\'s yields, then hold IRR. Bold is the best design; shaded is inside the band.',
        '每格：按平台收益率计算的每MW价值，其下为持有期IRR。粗体为最佳设计，底色为区间内设计。'])));
  }
  return card(['What to build and why', '如何选择项目方案'], ...kids);
}
/* ---- risks ------------------------------------------------------------------------ */

function risks(view, lens, rows, assessment){
  const r = rows.find(x => !x.own) || rows[0];
  const call = r?.own ? view.plays?.[r.play]?.calls?.[lens] : view.verdicts?.[lens];
  const items = [];
  const a = assessment?.byArchetype?.[lens];
  for (const k of a?.knockOuts || []){
    const d = dimension(k.dimension || k);
    items.push([['Barrier', '门槛'], d ? [`${d.label[0]} is graded ${k.grade ?? ''}: the investor is shut out.`, `${d.label[1]}评级为${k.grade ?? ''}：该投资者被挡在门外。`] : [String(k), String(k)]]);
  }
  if (call?.despite) items.push([['The strongest argument against', '最有力的反方理由'], call.despite]);
  /* The grades this investor reads lowest: where the market is weakest for them. */
  const reads = ARCHETYPES[lens]?.reads || {};
  const graded = Object.entries(view.grades || {}).map(([id, g]) => ({ id, grade: g.grade, read: reads[id]?.[g.grade] ?? reads[id]?.[String(g.grade)] }))
    .filter(x => Number.isFinite(x.read)).sort((x, y) => x.read - y.read).slice(0, 2);
  for (const x of graded){
    const d = dimension(x.id);
    const anchor = d?.anchors?.[x.grade] || d?.anchors?.[x.grade - 1];
    items.push([[`${d?.label?.[0] || x.id}: ${x.grade} of 5`, `${d?.label?.[1] || x.id}：5分中的${x.grade}分`], anchor || ['', '']]);
  }
  const down = byExpected((view.triggers || []).filter(t => t.direction === 'down' && !isResolved(t)));
  for (const t of down.slice(0, 2)) items.push([['Would close it further', '将进一步收紧'], [`${t.label[0]} (${dateText(t.expected)[0]})`, `${t.label[1]}（${dateText(t.expected)[1]}）`]]);
  return card(['Risks', '风险'],
    h('ul', { class: 'bf-list' }, items.slice(0, 5).map(([title, text]) => h('li', { class: 'bf-li' }, h('b', {}, L(title)), h('div', { class: 'bf-why' }, L(text))))));
}

/* ---- catalysts and changes --------------------------------------------------------- */

function catalysts(marketId, view){
  const today = new Date().toISOString().slice(0, 10);
  const open = byExpected((view.triggers || []).filter(t => !isResolved(t)));
  const ahead = open.filter(t => t.expected && (t.expected.length === 7 ? `${t.expected}-31` : t.expected) >= today);
  const undated = open.filter(t => !t.expected);
  const since = new Date(Date.now() - 45 * DAY).toISOString();
  const changes = HOME_BRIEFING.changes.filter(c => c.at >= since && (c.market === marketId || (c.markets || []).includes(marketId))).slice(0, 5);
  return card(['Catalysts and what changed', '触发事件与近期变化'],
    h('ul', { class: 'bf-list' },
      ahead.map(t => h('li', { class: 'bf-li' }, h('span', { class: 'bf-date bf-when' }, when(t.expected)), L(t.label), ' ',
        h('span', { class: `bf-dir bf-dir-${t.direction}`, title: L(TRIGGER_DIRECTION_LABEL[t.direction] || ['', '']) }, ARROW[t.direction] || ''))),
      undated.map(t => h('li', { class: 'bf-li' }, h('span', { class: 'bf-date bf-when' }, L(['undated', '未定日期'])), L(t.label), ' ',
        h('span', { class: `bf-dir bf-dir-${t.direction}` }, ARROW[t.direction] || '')))),
    changes.length ? h('div', { class: 'mb-sub' }, L(['Changed in the last 45 days', '最近45天的变化'])) : null,
    changes.length ? h('ul', { class: 'bf-list' }, changes.map(c => h('li', { class: 'bf-li' },
      h('span', { class: 'bf-date' }, L(dateText(c.at.slice(0, 10)))),
      c.cls === CHANGE_CLASS.NEWS ? h('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, L(newsTextPair(c))) : L(c.text)))) : null,
    h('div', { class: 'bf-more-links' }, h('a', { href: `/changes?market=${marketId}`, onclick: go(`/changes?market=${marketId}`) }, L(['Every change to this market ▸', '本市场的全部变更 ▸']))));
}

/* ---- the other investors, the other plays ---------------------- */

export function marketBrief(marketId, view, assessment) {
  const rows = HOME_BRIEFING.lenses.infraFund?.rows.filter(r => r.market === marketId) || [];
  return rows.length ? [risks(view, 'infraFund', rows, assessment)] : [];
}
