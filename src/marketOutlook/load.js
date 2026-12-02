// Public editorial research is loaded by allocation market, never as a full
// eighteen-market payload on the homepage. No observation changes a model input.
const loaders = {
  wa: () => import('./data/wa.js'), nem: () => import('./data/nem.js'),
  gb: () => import('./data/gb.js'), de: () => import('./data/de.js'),
  it: () => import('./data/it.js'), ie: () => import('./data/ie.js'),
  ro: () => import('./data/ro.js'), pl: () => import('./data/pl.js'),
  jp_tokyo: () => import('./data/jp_tokyo.js'),
  jp_kyushu: () => import('./data/jp_kyushu.js'),
  jp_hokkaido: () => import('./data/jp_hokkaido.js'),
  pjm: () => import('./data/pjm.js'), ercot: () => import('./data/ercot.js'),
  caiso: () => import('./data/caiso.js'), fi: () => import('./data/fi.js'),
  ca_on: () => import('./data/ca_on.js'), sa: () => import('./data/sa.js'),
  es: () => import('./data/es.js'),
};
const cache = new Map();
export const OUTLOOK_MARKETS = Object.keys(loaders);
export function loadMarketOutlook(id) {
  if (!Object.hasOwn(loaders, id)) return Promise.reject(new Error('Unknown market outlook'));
  if (!cache.has(id)) cache.set(id, loaders[id]().then(module => module.default).catch(error => {
    cache.delete(id);
    throw error;
  }));
  return cache.get(id);
}
