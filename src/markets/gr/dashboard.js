import { createMarketEngine } from '../_shared/engine.js';
import { drawOverviewGrid } from '../_shared/overviewGrid.js';
import { markets } from '../registry.js';
import { MKT } from './mkt.js';
import { M } from './data.js';
import { TABS } from './tabs.js';
import { SRC } from './sources.js';
import { buildSections } from './sections.js';
import './gridMapData.js';
import VIEW from '../../../view/markets/gr.json' with { type: 'json' };
import { ENTRY_LEDGER } from './entryLedger.js';
import { registerCase } from '../caseRegistry.js';

registerCase('gr', { view: VIEW, ledger: ENTRY_LEDGER });

const engine = createMarketEngine({ MKT, TABS, SRC, M, buildSections });
export const state = engine.state;
export const researchSummary = (container, route) => engine.researchSummary(container, route, markets);
export const researchExcerpt = (route, picks) => engine.researchExcerpt(route, markets, picks);
export const dashboard = (container, route) => engine.dashboard(container, route, markets);
export const renderOverviewGrid = (container, route = {}) => drawOverviewGrid(container, MKT.id, route.region);
export default dashboard;
