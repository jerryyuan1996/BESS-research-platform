/* Some source research still references the case and entry blocks. Keep one
   fund brief and point to the fee schedule on the current market page. */
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { privateMetrics } from '../local/notes.js';
import { assessMarket } from '../entry/assessment.js';
import { HOME_BRIEFING } from '../briefing/homeData.js';
import { caseViewFor, caseLedgerFor } from '../markets/caseRegistry.js';
import { marketBrief } from './marketBrief.js';
import { byId } from '../markets/registry.js';
import { FX } from '../comparison/assumptions.js';

export function briefPanel(marketId) {
  const market = byId(marketId);
  const view = caseViewFor(marketId);
  if (!market || !view) return [];
  const result = assessMarket(view, market, caseLedgerFor(marketId), FX, {
    on: new Date().toISOString().slice(0, 10),
    privateMetrics: privateMetrics(marketId),
    returnGrades: HOME_BRIEFING.returnGrades || {},
  });
  return [
    ...marketBrief(marketId, view, result),
    h('a', { href: `/changes?market=${marketId}` }, L(['Market changes', '市场变化记录'])),
  ];
}

export function entryPanel(marketId) {
  const market = byId(marketId);
  if (!market) return [];
  return [h('a', { href: `/markets/${market.manifest.slug}#capital-at-risk` },
    L(['See the fee schedule and release conditions', '查看收费明细及担保解除条件']))];
}
