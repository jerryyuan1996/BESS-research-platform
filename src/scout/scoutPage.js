import { resourcePage, link } from '../experience/chrome.js';
/* ---------------------------------------------------------------------------
   /scout — the scouting tier: a card for each market with no dashboard.

   Additional markets outside the return model. A card is a first screen: a few sourced
   facts, a grade on each dimension a public page can speak to, a verdict for
   each investor, and nothing about what a battery there earns.

   WHAT THE LAYOUT ARGUES, the same things the home board argues:

     1. THE VERDICT LEADS, by shape and by word. A card has no score to follow
        it: with no Return pillar there is no fit, and the three pillars it
        does have are never blended.
     2. THE BARRIER LEADS THE VERDICT, where a grade shuts an investor out.
     3. NO RETURN IS MODELLED, and the card says so in the place a return
        would be. A third party's index, when a listed page carries one, is
        quoted as a signal in its publisher's words.
     4. WHAT IS NOT KNOWN IS SAID. An ungraded dimension is listed as ungraded;
        a market with no card reads "no card written yet".

   No mark sits on any card or verdict to say who wrote it (plan §7.5). The
   page says once, at the top, what the tier is; the changelog is the record.

   FETCHED ON DEMAND, WITH THE CARDS. The home page carries each card's four
   calls and no more.
   --------------------------------------------------------------------------- */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { navigate } from '../app/router.js';
import { sectionCard } from '../components/card.js';
import {
  PILLAR_LABEL, PILLAR_QUESTION, VERDICT_LABEL, VERDICT_MEANING, ROUTE_LABEL, TREND_LABEL,
} from '../governance/investability.js';
import { ARCHETYPES } from '../governance/archetypes.js';
import { SCOUT_PILLARS, RETURN_SIGNAL_LABEL } from '../governance/scout.js';
import { verdictGlyph } from '../home/verdictGlyph.js';
import { scoutSources } from './sources.js';
import { SCOUT_DATA } from './scoutCards.js';
import { buildScoutPage } from './scoutModel.js';
import { researchMarkets } from '../markets/research.js';

const today = () => new Date().toISOString().slice(0, 10);

const external = (url, label) => (url
  ? h('a', { class: 'vb-link', href: url, target: '_blank', rel: 'noopener noreferrer' }, label)
  : h('span', {}, label));

const internal = (href, label) => h('a', {
  class: 'vb-link', href, onclick: (e) => { e.preventDefault(); navigate(href); window.scrollTo(0, 0); },
}, label);

/* A quotation, with where it was found. */
function quotation(e){
  return h('div', { class: 'sc-quote' }, '“' + e.quote + '” — ', external(e.url, e.publisher));
}

function pillarStrips(cell){
  return h('div', { class: 'sc-pillars' }, SCOUT_PILLARS.map(p => {
    const score = cell.pillars[p];
    return h('div', { class: 'vb-pillar', title: L(PILLAR_QUESTION[p]) },
      h('span', { class: 'vb-pl' }, L(PILLAR_LABEL[p])),
      score === null
        ? h('span', { class: 'vb-withheld' }, L(['not fully graded', '尚未评全']))
        : h('span', { class: 'vb-bar', role: 'img', 'aria-label': L(PILLAR_LABEL[p]) + ' ' + score.toFixed(0) + ' / 100' },
            h('i', { style: `width:${Math.max(2, Math.min(100, score))}%` })),
      score === null ? null : h('span', { class: 'vb-pn' }, score.toFixed(0)));
  }));
}

function verdictCell(cell){
  const closed = cell.barriers.length > 0;
  return h('div', { class: 'vb-four-cell sc-cell' + (closed ? ' vb-closed' : ''),
    title: cell.call ? L(VERDICT_MEANING[cell.call]) : '' },
    h('div', { class: 'vb-sub' }, L(ARCHETYPES[cell.archetype].label)),
    closed ? h('div', { class: 'vb-line vb-barrier' },
      h('b', {}, L(['Shut out by: ', '被挡在门外的原因：'])),
      cell.barriers.map(b => L([`${b.label[0]} is graded ${b.grade} of 5`, `“${b.label[1]}”评级为${b.grade}（满分5）`])).join(L(['; ', '；']))) : null,
    h('div', { class: 'vb-call' }, verdictGlyph(cell.call),
      h('b', {}, cell.call ? L(VERDICT_LABEL[cell.call]) : L(['No verdict yet', '尚无结论']))),
    cell.call ? h('div', { class: 'vb-sub' }, L(ROUTE_LABEL[cell.route])) : null,
    cell.call ? pillarStrips(cell) : null,
    cell.because.length ? h('ul', { class: 'sc-list' }, cell.because.map(b => h('li', {}, L(b.text)))) : null,
    cell.despite ? h('div', { class: 'vb-line' }, h('b', {}, L(['Against: ', '反方理由：'])), L(cell.despite)) : null,
    cell.waitsFor.length ? h('div', { class: 'vb-line' }, h('b', {}, L(['Waiting for: ', '等待：'])),
      cell.waitsFor.map(t => L(t.label) + (t.expected ? L([' (', '（']) + t.expected + L([')', '）']) : '')).join(L(['; ', '；'])),
      cell.reviewBy ? L([`. Review by ${cell.reviewBy}`, `。复核日期 ${cell.reviewBy}`]) : '') : null);
}

function gradeRow(g){
  return h('tr', {},
    h('th', { scope: 'row' }, L(g.label), h('div', { class: 'vb-sub' }, L(PILLAR_LABEL[g.pillar]))),
    h('td', { class: 'sc-grade' }, h('b', {}, String(g.grade)), h('span', { class: 'vb-sub' }, ' / 5'),
      g.trend !== 'stable' ? h('div', { class: 'vb-sub' }, L(TREND_LABEL[g.trend])) : null),
    h('td', {},
      g.anchor ? h('div', { class: 'vb-sub' }, L(['Anchor: ', '锚定标准：']), L(g.anchor)) : null,
      g.reason ? h('div', {}, L(g.reason)) : null,
      g.trendCause ? h('div', { class: 'vb-sub' }, L(g.trendCause)) : null,
      h('div', { class: 'vb-sub' }, g.sources.flatMap((s, i) => [i ? ' · ' : null, external(s.url, s.publisher)]))));
}

function card(row){
  const m = row.market;
  const head = h('div', { class: 'sc-head' },
    h('span', { class: `flag fi fi-${m.flag}`, 'aria-hidden': 'true' }),
    h('h3', { class: 'sc-name' }, L(m.name)));

  if (!row.written){
    const profile = researchMarkets.find(market => market.id === m.id);
    const first = {
      se:['svk-ancillary',['Check reserve market access','核对辅助服务准入条件']],
      ee:['elering-connecting',['Check the grid application process','核对并网申请流程']],
      lt:['litgrid-connection-codes',['Review grid requirements','查阅接网技术要求']],
      bg:['investbg-fdi',['Check foreign investment screening','核对外资审查要求']],
    }[m.id];
    const source = first && scoutSources(m.id)[first[0]];
    const ready = source?.authority === 'official' && source.opened;
    return h('section', { class:'sc-card sc-empty',id:m.id,'data-scout':m.id },head,
      profile ? internal('/markets/' + profile.slug, L(['Open the draft market study →','已有独立研究草案，进入专题 →']))
        : h('div',{class:'vb-sub'},L(['Awaiting review','待复核'])),
      ready ? external(source.url,L(first[1])+' ↗') : h('span',{},L(['Source needed','待补来源'])));
  }

  return h('section', { class: 'sc-card', id: m.id, 'data-scout': m.id },
    head,
    row.lastPass ? h('div', { class: 'vb-sub' }, L(['Last reviewed ', '最近复核 ']) + row.lastPass.slice(0, 10)) : null,

    h('div', { class: 'sc-fund' }, verdictCell(row.cells.infraFund)),

    h('div', { class: 'sc-return' },
      h('b', {}, L(PILLAR_LABEL.return) + L([': ', '：'])),
      row.returnSignal ? h('span', {}, L(RETURN_SIGNAL_LABEL[row.returnSignal.kind]) + L([' — ', ' — '])) : null,
      L(row.returnLine),
      row.returnSignal ? row.returnSignal.evidence.map(quotation) : null,
      row.returnSignal ? h('div', { class: 'vb-sub' }, L([
        'A signal quoted from its publisher. It is not an underwriting number and nothing on this platform is computed from it.',
        '这项数据来自发布方，仅供跟踪市场变化。平台未将它计入回报测算。',
      ])) : null),

    row.facts.length ? h('div', { class: 'sc-block' },
      h('h4', {}, L(['Facts', '事实'])),
      h('ol', { class: 'sc-facts' }, row.facts.map(f => h('li', {}, L(f.text), f.evidence.map(quotation))))) : null,

    row.grades.length ? h('details', { class: 'sc-block sc-grades' },
      h('summary', {}, L([`Grades — ${row.grades.length} of ${row.grades.length + row.ungraded.length} dimensions`,
        `评级 — ${row.grades.length + row.ungraded.length}个维度中已评${row.grades.length}个`])),
      h('div', { class: 'sc-scroll' }, h('table', { class: 'sc-table' }, h('tbody', {}, row.grades.map(gradeRow))))) : null,

    row.ungraded.length ? h('div', { class: 'vb-line' },
      h('b', {}, L(['Not graded — no listed page could be quoted: ', '尚未评级（所列页面无可引用内容）：'])),
      row.ungraded.map(l => L(l)).join(' · ')) : null,

    h('div', { class: 'vb-line' }, internal('/changes?market=' + m.id, L(['Every change to this card →', '该卡片的全部变更 →']))));
}

export function renderScoutPage(app){
  const page = buildScoutPage(SCOUT_DATA, { on: today() });

  const main = resourcePage(app, {
    page:'scout',
    kicker:[`${page.writtenCount} of ${page.total} scouting cards completed`,`已完成 ${page.writtenCount} / ${page.total} 张初筛卡`],
    sub:['Check market access before modelling returns. Each link points to a source for the first check. An investment call requires analyst review.',
      '先核对准入条件，再测算回报。下方链接列出每个市场的首项核查资料。投资判断须经分析师复核。'],
  });
  main.append(h('details', {class:'sc-method'},
    h('summary', {}, L(['What a scouting card is','如何阅读市场初筛卡'])),
    h('p', {}, L([
      'Each card uses public sources to check access, revenue durability and capital requirements. A project return also needs contract terms, connection rights and a cost estimate.',
      '初筛卡依据公开资料核对市场准入、收入持续性和资金需求。测算项目回报还需要合同条款、并网权和成本预算。',
    ]))));
  main.append(link('/returns',['Compare markets with investment research →','查看已覆盖市场的投资比较 →'],'ix-text-link'));
  for (const { region, rows } of page.regions){
    const block = sectionCard(region.label, []);
    block.append(h('div', { class: 'sc-region' }, rows.map(card)));
    main.append(block);
  }
  selectCard(main);
}

// Home links can arrive before this lazy page mounts. Changing only the
// fragment later keeps the page in place, so update the selection as well.
function selectCard(main, focus = false){
  main.querySelector('[data-scout][data-route-focus]')?.removeAttribute('data-route-focus');
  const hash = window.location.hash;
  if (!hash) return;
  const target = Array.from(main.querySelectorAll('[data-scout]')).find(el => '#' + el.id === hash);
  if (!target) return;
  target.setAttribute('data-route-focus', '');
  requestAnimationFrame(() => {
    if (!target.isConnected || window.location.hash !== hash) return;
    if (focus) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
}
globalThis.addEventListener?.('hashchange', () => {
  const main = document.querySelector('main[data-resource="scout"]');
  if (main) selectCard(main, true);
});
