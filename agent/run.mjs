#!/usr/bin/env node
/** Explicit CI checklists. Read repository records only and write reports to etl/out/. */
import { pathToFileURL } from 'node:url';
import { createReadOnlyViewStore, writeRunReport } from '../etl/lib/viewWriter.mjs';
import { ADMITTED_TERMS, SCOUT_REGION_IDS, scoutIdsIn } from '../src/governance/scout.js';
import { scoutSources } from '../src/scout/sources.js';
import { cardIsEmpty } from '../view/schema/scout.mjs';
import { dueTriggers } from './core.mjs';

export async function buildChecklist({ store, scout = false, region, now = new Date() }){
  const runAt = now.toISOString();
  const base = { runAt, mode: 'checklist', model: null, providerRequests: 0, written: 0 };
  if (!scout){
    const markets = [];
    for (const view of await store.readAll()){
      const due = dueTriggers(view, runAt.slice(0, 10)).map(t => t.id);
      if (due.length) markets.push({ market: view.marketId, due });
    }
    return { ...base, markets };
  }

  if (region && !SCOUT_REGION_IDS.includes(region)) throw new Error('Unknown scout region');
  const passes = [];
  for (const id of region ? [region] : SCOUT_REGION_IDS){
    const cards = [];
    for (const card of scoutIdsIn(id)){
      const sources = Object.values(scoutSources(card));
      const admitted = sources.filter(s => ADMITTED_TERMS.includes(s.terms?.status)).length;
      cards.push({ card, empty: cardIsEmpty(await store.readCard(card)), admitted, sources: sources.length });
    }
    passes.push({ region: id, cards, pass: { written: 0 } });
  }
  return { ...base, region: passes.map(p => p.region).join(', '), pass: { written: 0 }, passes };
}

export function renderChecklist(report){
  const lines = [
    report.passes ? '## Regional source checklist' : '## Due trigger checklist',
    '', report.runAt, '',
    'Repository records only. No pages fetched, model calls, proposals or view changes.', '',
  ];
  if (report.passes){
    lines.push('Counts show registered terms eligibility only. Availability and freshness are unchecked.');
    for (const { region, cards } of report.passes){
      lines.push('', '### ' + region, '');
      if (!cards.length) lines.push('No cards currently assigned to this region.');
      for (const { card, empty, admitted, sources } of cards){
        lines.push(`- [ ] ${card} — ${empty ? 'empty card' : 'existing card'}, ${admitted}/${sources} sources eligible by terms`);
      }
    }
  } else {
    if (!report.markets.length) lines.push('No triggers due within the review horizon.');
    for (const { market, due } of report.markets) lines.push(`- [ ] ${market} — ${due.join(', ')}`);
  }
  return lines.join('\n') + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  if (process.env.GITHUB_ACTIONS !== 'true'){
    console.error('Review checklists run in CI only.');
    process.exitCode = 2;
  } else {
    const scout = process.argv[2] === '--scout';
    const region = process.argv[3] || process.env.SCOUT_REGION;
    const result = await buildChecklist({ store: createReadOnlyViewStore(), scout, region });
    const name = scout ? 'scout-report' : 'agent-report';
    await writeRunReport(name + '.md', renderChecklist(result));
    await writeRunReport(name + '.json', JSON.stringify(result, null, 2) + '\n');
  }
}
