/* ---------------------------------------------------------------------------
   THE BRIEFING MODEL — one object for the page, the desk and the digest.

   PR 3 of the guided-experience plan. The home page, /desk and the weekly
   GitHub digest all read what this returns, so the three can never disagree.
   It is built where the engine runs — at build time by vite-plugin-briefing.js,
   and in Node by the digest and the tests — and a page receives the result as
   data, with no engine in its chunk.

   For each of the four investors: the shortlist of plays in order (call, then
   value), the computed call sentence, the next actions. For everyone: the
   catalysts ahead, a line per market on what to build, the changes of the last
   CHANGE_WINDOW_DAYS, and the analyst's queue.

   Plays travel once, in `plays`, keyed `<market>/<play>`; a row names its play.
   Triggers travel once, in `triggers`. Everything is dated, so a page can cut
   "since your last visit" on the reader's own clock.

   Layering: no DOM. Pure given its inputs; the inputs are read in disk.js.
   --------------------------------------------------------------------------- */

import { ARCHETYPES } from '../governance/archetypes.js';
import { ARCHETYPE_IDS } from '../governance/investability.js';
import { playsOf } from '../governance/plays.js';
import { byExpected, isResolved } from '../governance/triggers.js';
import { TIER, MAX_ACTIONS, CATALYST_WINDOW_DAYS } from '../governance/briefing.js';
import { assessMarket } from '../entry/assessment.js';
import { headlineReturnGrades } from '../opportunities/returnGrades.js';
import { runBaseCase } from '../comparison/engine.js';
import { FX } from '../comparison/assumptions.js';
import { investorOpportunities } from '../acquisition/opportunities.js';
import { compactReferences } from '../acquisition/projection.js';
import {
  marketDesign, designEconomics, designGrid, lensRows, orderRows, returnFieldFor, BRIEFING_EXIT_YEAR,
} from './plays.js';
import { callSentence, buildLine, routeNames, flagText, marketName, inSentence } from './sentences.js';
import { REVENUE_ROUTE_LABEL } from '../governance/plays.js';
import { collectChanges } from './changes.js';
import { priceFeeds } from './priceAlerts.js';
import { nemPriceReport } from './nemPriceReport.js';
import { buildQueue } from './queue.js';
import { deadlineSchedule } from '../governance/deadlines.js';
import { statusForMarket } from '../governance/review.js';

export const BRIEFING_VERSION = 1;
export const DEFAULT_LENS = 'infraFund';

const DAY = 86_400_000;
const playKey = (marketId, playId) => `${marketId}/${playId}`;
const dueOf = (expected) => (expected.length === 7 ? `${expected}-31` : expected);

/**
 * @param input.markets    the registry's markets
 * @param input.views      every market view (view/markets/*.json)
 * @param input.changelog  every changelog line
 * @param input.ledgerFor  marketId → capital-at-risk ledger or null
 * @param input.summaries  datasetId → published summary (prices, news, FX)
 * @param input.catalogue  the dataset catalogue
 * @param input.now        a Date
 */
export function buildBriefing({ markets, views, changelog, ledgerFor, summaries, intervals, news = null, reviews = [], catalogue, now, deadlineRecords = [] }){
  const on = now.toISOString().slice(0, 10);
  const viewById = new Map(views.map(v => [v.marketId, v]));
  // Historical review packets supply their own tracked inputs only. Never
  // inject today's calendar into their replay.
  const deadlines = deadlineSchedule(deadlineRecords, now, viewById);
  // A deadline has its own uncapped list. Do not also schedule the old
  // action as a separate task or count a national auction once per region.
  const scheduled = new Map(), coveredTriggers = new Set();
  for (const event of [...deadlines.history, ...deadlines.active]){
    for (const link of event.links){
      scheduled.set(playKey(link.market, link.play), deadlines.active.includes(event) ? event.actionDue : null);
      if (link.trigger) coveredTriggers.add(link.trigger);
    }
  }

  /* ---- each graded market, priced once ---- */
  const entries = [];
  const plays = {};
  const engine = {};
  for (const market of markets){
    const id = market.manifest.id;
    const view = viewById.get(id);
    const base = runBaseCase(market, BRIEFING_EXIT_YEAR);
    engine[id] = { hold: Number.isFinite(base?.irrHold) ? base.irrHold : null, secured: Number.isFinite(base?.securedShare) ? base.securedShare : null };
    if (!view || !Object.keys(view.grades || {}).length) continue;
    const design = marketDesign(market);
    const cache = new Map();
    const playEcon = (play) => {
      if (!cache.has(play.id)) cache.set(play.id, designEconomics(market, design, play.route, play.hours, { grantPct: play.grantPct }));
      return cache.get(play.id);
    };
    entries.push({ market, view, design, assessment: null, playEcon });
    for (const play of playsOf(view)){
      plays[playKey(id, play.id)] = {
        market: id, id: play.id, label: play.label, route: play.route, hours: play.hours, stage: play.stage,
        why: play.why, action: scheduled.has(playKey(id,play.id))
          ? { ...play.action, due:scheduled.get(playKey(id,play.id)) } : play.action, econ: playEcon(play),
        ...(Number.isFinite(play.grantPct)?{grantPct:play.grantPct}:{}),
      };
    }
  }

  /* ---- the asset-return grade, then each market's scores ----
     The grade ranks the return on each investor's card, so it needs to know
     which play that card shows before any score exists. That is safe: a
     score only breaks ties between rows of different markets, never between
     two plays of one market, so the play on a card is fixed without it. */
  const cardPlay = cardPlays(entries, plays, on);
  const returnGrades = headlineReturnGrades(markets, cardPlay);
  for (const entry of entries){
    entry.assessment = assessMarket(entry.view, entry.market, ledgerFor(entry.market.manifest.id), FX, { on, returnGrades });
  }

  /* ---- the shortlist, per investor ---- */
  const lenses = {};
  const lensRowsFull = {};
  for (const archetype of ARCHETYPE_IDS){
    const raw = lensRows(entries, archetype, on);
    const econOf = (row) => entries.find(e => e.market.manifest.id === row.market).playEcon(playRecordOf(row));
    const playRecordOf = (row) => {
      const stored = plays[playKey(row.market, row.play)];
      if (stored) return stored;
      /* A market with no plays written yet stands on its base route and archetype. */
      const entry = entries.find(e => e.market.manifest.id === row.market);
      const p = row.implicitPlay;
      plays[playKey(row.market, row.play)] = { market: row.market, id: p.id, label: p.label, route: p.route, hours: p.hours,
        stage: row.stage, implicit: true, why: null, action: null, econ: entry.playEcon(p) };
      return plays[playKey(row.market, row.play)];
    };
    const ordered = orderRows(raw, econOf);
    lensRowsFull[archetype] = ordered.map(r => ({ ...r, econ: econOf(r), playRecord: playRecordOf(r) }));
    for (const r of ordered) delete r.implicitPlay;

    const returnField = returnFieldFor(archetype);
    const nextDecisive = nextDecisiveTrigger(lensRowsFull[archetype], viewById, on);
    lenses[archetype] = {
      returnField,
      rows: ordered.map(r => ({ ...r, flagText: r.flag ? flagText[r.flag](econOf(r)) : null })),
      call: callSentence(lensRowsFull[archetype].map(r => ({ ...r, play: r.playRecord })), archetype, nextDecisive,
        (r) => (returnGrades[r.market]?.[archetype]?.play?.id === r.play?.id ? returnGrades[r.market][archetype].value : null)),
      next: nextDecisive?.id ?? null,
      actions: actionsFor(lensRowsFull[archetype].filter(r => !scheduled.has(playKey(r.market, r.play)))),
    };
  }

  /* ---- catalysts, what to build, changes, the queue ---- */
  const triggers = {};
  for (const view of views){
    for (const t of view.triggers || []){
      triggers[t.id] = { id: t.id, market: view.marketId, label: t.label, expected: t.expected ?? null, direction: t.direction, watches: t.watches,
        ...(t.outcome ? { outcome: t.outcome } : {}) };
    }
  }
  const horizon = new Date(now.getTime() + (CATALYST_WINDOW_DAYS + 31) * DAY).toISOString().slice(0, 10);
  const catalysts = byExpected(Object.values(triggers).filter(t => !coveredTriggers.has(t.id) && t.expected !== null && !t.outcome && dueOf(t.expected) >= on && dueOf(t.expected) <= horizon)).map(t => t.id);

  const grids = Object.fromEntries(entries.map(({ market, design }) => [market.manifest.id, designGrid(design)]));

  const build = entries.map(({ market, view, design }) => {
    const id = market.manifest.id;
    const names = routeNames(playsOf(view));
    const fit = design.fit && !design.fit.na ? design.fit : null;
    return {
      market: id,
      line: buildLine(id, fit, design.withheld, names, design.sweep?.baseRoute ?? null),
      best: fit?.best ? { route: fit.best.route, hours: fit.best.hours, value: Math.round(fit.best.value) } : null,
    };
  });

  const feeds = priceFeeds(summaries, catalogue, intervals);
  const changes = collectChanges({ changelog, views, feeds, news, on, coveredTriggers })
    .map(({ id, ...item }) => item);

  const queue = buildQueue({ views, lenses: lensRowsFull, engine, returnGrades, summaries, catalogue, on, nowMs: now.getTime(), scheduled, coveredTriggers });

  return {
    version: BRIEFING_VERSION,
    builtAt: now.toISOString(),
    on,
    defaultLens: DEFAULT_LENS,
    acquisitions: investorOpportunities(markets,lenses,plays),
    exitYear: BRIEFING_EXIT_YEAR,
    /* marketId → investor → the asset-return grade computed on the investment
       model, as a page needs it: the grade, its rank and the return ranked. */
    returnGrades: Object.fromEntries(Object.entries(returnGrades).map(([id, by]) => [id, Object.fromEntries(
      Object.entries(by).map(([investor, g]) => [investor, { grade: g.grade, rank: g.rank, count: g.count, value: Number(g.value.toFixed(4)) }]))])),
    markets: Object.fromEntries(markets.map(m => [m.manifest.id, { name: marketName(m.manifest.id, m.manifest.name), slug: m.manifest.slug }])),
    plays,
    triggers,
    lenses,
    catalysts,
    deadlines,
    build,
    grids,
    changes,
    nemPrices: nemPriceReport(feeds),
    queue,
    reviewStatus: views.map(v => statusForMarket({ market: v.marketId, summaries, changelog, reviews })),
  };
}

/**
 * The play on each investor's card: the first row of its shortlist for a
 * market, exactly as opportunities/summary.js picks it. Returns
 * (investor, marketId) → play, or null where the market has no row and the
 * card shows its standard design.
 */
function cardPlays(entries, plays, on){
  const byInvestor = {};
  for (const archetype of ARCHETYPE_IDS){
    const econOf = (row) => entries.find(e => e.market.manifest.id === row.market)
      .playEcon(plays[playKey(row.market, row.play)] || row.implicitPlay);
    const first = new Map();
    for (const row of orderRows(lensRows(entries, archetype, on), econOf)){
      if (first.has(row.market)) continue;
      const stored = plays[playKey(row.market, row.play)];
      const p = row.implicitPlay;
      first.set(row.market, stored || { id: p.id, route: p.route, hours: p.hours, econ: econOf(row) });
    }
    byInvestor[archetype] = first;
  }
  return (investor, marketId) => byInvestor[investor]?.get(marketId) || null;
}

/** The soonest dated, unresolved trigger an acting call names next: what the briefing calls the next decisive date. */
function nextDecisiveTrigger(rows, viewById, on){
  const acting = rows.filter(r => r.tier === TIER.PURSUE || r.tier === TIER.PREPARE || r.tier === TIER.SITUATIONAL);
  const named = [];
  for (const r of acting){
    const t = (viewById.get(r.market).triggers || []).find(x => x.id === r.next);
    if (t && t.expected !== null && !isResolved(t) && dueOf(t.expected) >= on) named.push(t);
  }
  return byExpected(named)[0] || null;
}

/** The investor's next steps: acting tiers first, dated ones by date. */
function actionsFor(rows){
  const acting = rows.filter(r => [TIER.PURSUE, TIER.PREPARE, TIER.SITUATIONAL, TIER.WATCH].includes(r.tier) && r.playRecord?.action);
  const seen = new Set();
  return acting
    .filter(r => { const k = `${r.market}/${r.play}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .map(r => ({ market: r.market, play: r.play, tier: r.tier, text: r.playRecord.action.text, due: r.playRecord.action.due }))
    .sort((a, b) => (a.due === null) - (b.due === null) || String(a.due).localeCompare(String(b.due)))
    .slice(0, MAX_ACTIONS);
}

/**
 * What the home page carries: everything but the queue's own words, which only
 * /desk prints. The home page says how long the queue is and links there.
 */
/**
 * What a deep tab needs to name a duration the way the Brief does: each
 * market's build line and best design, and each route's best duration and
 * band. A few hundred bytes a market, so a dashboard carries it without the
 * rest of the briefing (guided-experience plan, PR 7).
 */
export function designProjection(briefing){
  const nameOf = (route) => {
    const label = REVENUE_ROUTE_LABEL[route] || [route, route];
    return [inSentence(label[0]), label[1]];
  };
  return {
    build: briefing.build.map(b => ({
      market: b.market, line: b.line,
      best: b.best ? { route: b.best.route, hours: b.best.hours, name: nameOf(b.best.route) } : null,
    })),
    byRoute: Object.fromEntries(Object.entries(briefing.grids || {}).map(([id, grid]) => [id, grid ? grid.byRoute : null])),
  };
}

export function deskProjection({ builtAt, queue, reviewStatus = [] }){
  return {
    builtAt,
    queue: queue.map(({ kind, market, text, path, archetype }) => ({
      kind, market, text, path, ...(kind === 'disagreement' ? { archetype } : {}),
    })),
    reviewStatus: reviewStatus.map(({ market, observations, coverageTo, fetchedAt, checkedAt,
      lastAnalysedSnapshot, approvedStrategyVersion, lastApprovedChange, status }) => ({
      market, observations, coverageTo, fetchedAt, checkedAt,
      lastAnalysedSnapshot, approvedStrategyVersion, lastApprovedChange, status,
    })),
  };
}

export function homeProjection(briefing){
  // The regional report travels only to the NEM and changes pages.
  const { queue, deadlines, nemPrices, reviewStatus = [], returnGrades = {}, ...rest } = briefing;
  // Market briefs display the five newest changes for each market. Keep their
  // shared news items once. The full chronology stays in the analyst briefing.
  const displayedChanges = new Set(Object.keys(briefing.markets).flatMap(marketId =>
    briefing.changes.filter(c => c.market === marketId || c.markets?.includes(marketId)).slice(0, 5)));
  rest.changes = briefing.changes.filter(c => displayedChanges.has(c));
  /* A page prints the grade and its rank; the return ranked is already on the card. */
  rest.returnGrades = Object.fromEntries(Object.entries(returnGrades).map(([id, by]) => [id, Object.fromEntries(
    Object.entries(by).map(([investor, g]) => [investor, { grade: g.grade, rank: g.rank, count: g.count }]))]));
  const byKind = {};
  for (const item of queue) byKind[item.kind] = (byKind[item.kind] || 0) + 1;
  const disagreements = {};
  for (const item of queue.filter(q => q.kind === 'disagreement')) disagreements[item.archetype] = (disagreements[item.archetype] || 0) + 1;
  return { ...rest, lastApproved: Object.fromEntries(reviewStatus.map(r => [r.market, r.lastApprovedChange])), investorPerspectives: Object.fromEntries(Object.entries(ARCHETYPES).map(([id,a]) => [id,{
    who:a.who, entersAt:a.entersAt, chequeUSD:a.chequeUSD, returnReads:a.returnReads,
    limits:a.limits.map(({metric,max,routes})=>({metric,max,routes})),
  }])), ...compactReferences(rest.acquisitions), queueSummary: { total: queue.length, byKind, disagreements } };
}
