import { priceScan, watchList } from './scripts/radar/projection.mjs';

// The existing daily data build is sufficient. Only derived signal cards and
// the market watch indicators travel to the browser, never the raw prices.
export default function radar() {
  const name = 'virtual:bess-radar';
  return {
    name: 'bess-radar',
    resolveId(id) { if (id === name) return '\0' + name; },
    async load(id) {
      if (id !== '\0' + name) return;
      const prices = priceScan(Date.now(), file => this.addWatchFile(file));
      return 'export default ' + JSON.stringify({prices, watch:await watchList()}) + ';';
    },
  };
}
