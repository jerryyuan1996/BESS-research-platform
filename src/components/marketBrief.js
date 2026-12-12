/* Read only the infrastructure fund's investment risks. The analyst's signed
   calls and scoring inputs remain in the view store. */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { dateText } from '../briefing/sentences.js';
import { dimension } from '../governance/investability.js';
import { ARCHETYPES } from '../governance/archetypes.js';
import { byExpected, isResolved } from '../governance/triggers.js';

function card(title, ...kids){
  return h('section', { class: 'card bf-card' }, h('h3', { class: 'bf-h' }, L(title)), ...kids);
}

function risks(view, lens, rows, assessment){
  const r = rows.find(x => !x.own) || rows[0];
  const call = r?.own ? view.plays?.[r.play]?.calls?.[lens] : view.verdicts?.[lens];
  const items = [];
  const a = assessment?.byArchetype?.[lens];
  for (const k of a?.knockOuts || []){
    const d = dimension(k.dimension || k);
    items.push([['Barrier', '门槛'], d ? [`${d.label[0]} is graded ${k.grade ?? ''}. The fund cannot proceed.`, `${d.label[1]}评级为${k.grade ?? ''}：基金目前无法投资。`] : [String(k), String(k)]]);
  }
  if (call?.despite) items.push([['Main downside', '主要风险'], call.despite]);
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
  for (const t of down.slice(0, 2)) items.push([['What could make entry harder', '可能增加投资难度的因素'], [`${t.label[0]} (${dateText(t.expected)[0]})`, `${t.label[1]}（${dateText(t.expected)[1]}）`]]);
  return card(['Risks', '风险'],
    h('ul', { class: 'bf-list' }, items.slice(0, 5).map(([title, text]) => h('li', { class: 'bf-li' }, h('b', {}, L(title)), h('div', { class: 'bf-why' }, L(text))))));
}

export function marketBrief(marketId, view, assessment) {
  const rows = HOME_BRIEFING.lenses.infraFund?.rows.filter(r => r.market === marketId) || [];
  return rows.length ? [risks(view, 'infraFund', rows, assessment)] : [];
}
