// The baseline and paired runs use the same public routes and readiness checks.
const slugs = { nem:'nem', gb:'great-britain', ie:'ireland', pl:'poland', ro:'romania' };
const mapReady = '#grid-map .market-overview-map .geo-map-pane svg';

export function marketRoutes(id){
  if (!Object.hasOwn(slugs, id)) throw new Error('Unknown performance market: ' + id);
  const base = '/markets/' + slugs[id];
  return [
    { id:id + '-brief', path:base + '#investment-options', ready:'#investment-options .market-options-list > :first-child' },
    { id:id + '-story', path:base + '#overview', ready:'#overview .market-overview-context[aria-busy="false"]' },
    { id:id + '-entry', path:base + '#grid-map', ready:mapReady },
    { id:id + '-data', path:base + '#sources', ready:'#sources h2' },
  ];
}

export const routes = [
  { id:'home', path:'/', ready:'.orbit-browse:enabled' },
  { id:'briefing', path:'/briefing', ready:'.ix-featured [data-investor="infraFund"]' },
  { id:'gb', path:'/markets/great-britain', ready:'#bankable' },
  { id:'wa', path:'/markets/western-australia', ready:'#bankable' },
  { id:'gb-grid', path:'/markets/great-britain#grid-map', ready:mapReady },
  { id:'returns', path:'/returns', ready:'.ix-results tbody tr' },
  { id:'nem', path:'/markets/nem', ready:'#bankable' },
  ...marketRoutes('nem'),
];

export function selectRoutes(all, only){
  if (!only) return all;
  if (!only.length || only.some(id => !all.some(r => r.id === id))) throw new Error('Unknown or empty route selection');
  return all.filter(r => only.includes(r.id));
}
