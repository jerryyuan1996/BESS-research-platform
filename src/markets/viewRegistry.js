/* ---------------------------------------------------------------------------
   Market views, joined to markets.

   The view store lives outside src/, in view/, because judgement and the
   methodology it is measured against are kept behind different walls (see
   view/schema/view.mjs). It is imported HERE, at build time, so the bytes a
   reader receives are the bytes the confidentiality scan saw and there is no
   fetch, no flash and no second copy.

   A market can have triggers before it is graded. Only records with all
   fourteen dimensions and investor calls join the graded list.

   NOT FOR A PAGE. This module holds every graded market whole, so a page that
   imported it would carry all of them. The home page reads the projection in
   viewBoard.js; a market's own tabs read caseRegistry.js, which that market's
   dashboard fills. What imports this file is the test suite, the scripts, and
   viewBoardData.js, which the build replaces.
   --------------------------------------------------------------------------- */
import wa from '../../view/markets/wa.json' with { type: 'json' };
import fi from '../../view/markets/fi.json' with { type: 'json' };
import gb from '../../view/markets/gb.json' with { type: 'json' };
import ro from '../../view/markets/ro.json' with { type: 'json' };
import de from '../../view/markets/de.json' with { type: 'json' };

import caiso from '../../view/markets/caiso.json' with { type: 'json' };
import ercot from '../../view/markets/ercot.json' with { type: 'json' };
import ie from '../../view/markets/ie.json' with { type: 'json' };
import it from '../../view/markets/it.json' with { type: 'json' };
import jpHokkaido from '../../view/markets/jp_hokkaido.json' with { type: 'json' };
import jpKyushu from '../../view/markets/jp_kyushu.json' with { type: 'json' };
import jpTokyo from '../../view/markets/jp_tokyo.json' with { type: 'json' };
import nem from '../../view/markets/nem.json' with { type: 'json' };
import pjm from '../../view/markets/pjm.json' with { type: 'json' };
import pl from '../../view/markets/pl.json' with { type: 'json' };

import nl from '../../view/markets/nl.json' with { type: 'json' };
import pt from '../../view/markets/pt.json' with { type: 'json' };
import gr from '../../view/markets/gr.json' with { type: 'json' };
import cl from '../../view/markets/cl.json' with { type: 'json' };
import caOn from '../../view/markets/ca_on.json' with { type: 'json' };
import es from '../../view/markets/es.json' with { type: 'json' };
import sa from '../../view/markets/sa.json' with { type: 'json' };

const VIEWS = [wa, fi, gb, ro, de, it, pl, ie, nem, pjm, ercot, caiso, jpTokyo, jpKyushu, jpHokkaido, nl, gr, pt, cl];

/* Every market file in view/markets, graded or not. tests/view.test.js checks
   this list against the directory, so a new file cannot be left out of the
   calendar by forgetting to import it. */
const FILES = [...VIEWS, caOn, es, sa];

const byMarket = new Map(VIEWS.map(v => [v.marketId, v]));

export const allViews = () => [...VIEWS];

export function viewFor(marketId){
  return byMarket.get(marketId) || null;
}

export const hasView = (marketId) => byMarket.has(marketId);

export const viewMarketIds = () => VIEWS.map(v => v.marketId);

/** Every market file in the view store, graded or not. For the board projection. */
export const viewFiles = () => [...FILES];

/** Market ids with a file in the view store, graded or not. */
export const viewFileMarketIds = () => FILES.map(v => v.marketId);

/** Every trigger in the view store, from every market file. */
export const allTriggers = () => FILES.flatMap(v => v.triggers || []);
