// Read only existing public summaries. No network, ETL, model or publication.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sha256 } from '../../etl/lib/envelope.mjs';
import { PRICE_FEEDS, assessPriceFeed } from '../../src/policy/priceSignals.js';
import { OUTLOOK_MARKETS, loadMarketOutlook } from '../../src/marketOutlook/load.js';

export function checkSummary(feed, summary, now) {
  const { summaryChecksum, ...data } = summary;
  if (summaryChecksum !== sha256(data)) return {status:'invalid', observation:null};
  return assessPriceFeed(feed, summary, now);
}

export function priceScan(now = Date.now(), watch = () => {}) {
  return PRICE_FEEDS.map(feed => {
    const {id, market, zone} = feed;
    const file = fileURLToPath(new URL('../../public/data/public/' + id + '.summary.json', import.meta.url));
    watch(file);
    try {
      const summary = JSON.parse(readFileSync(file, 'utf8'));
      return {id, market, zone, ...checkSummary(feed, summary, now)};
    } catch (error) {
      return {id, market, zone, status: error.code === 'ENOENT' ? 'missing' : 'invalid', observation:null};
    }
  });
}

// Keep full research, judgements and raw time series out of the radar chunk.
export async function watchList() {
  const list = [];
  for (const market of OUTLOOK_MARKETS) {
    const data = await loadMarketOutlook(market);
    list.push({market, asOf:data.asOf, indicators:data.watch.map(row => row.indicator)});
  }
  return list;
}
