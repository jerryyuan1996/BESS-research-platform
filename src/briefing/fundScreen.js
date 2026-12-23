import { interestLevels, marketFocus } from './marketFocus.js';
import { fundAction } from '../experience/fundReading.js';

export function projectFundScreen(briefing, summary, markets) {
  const picks = new Map();
  const counts = {};
  for (const r of briefing.lenses.infraFund.rows) if (!picks.has(r.market)) picks.set(r.market,r);
  const all = [...picks.keys(), ...markets.map(m=>m.manifest.id).filter(id=>!picks.has(id))].map(id=>{
    const r=picks.get(id), market=markets.find(m=>m.manifest.id===id), m=market.manifest;
    const play=briefing.plays[id+'/'+r?.play], i=summary.markets[id];
    const call=r?.call||'research';
    counts[call]=(counts[call]||0)+1;
    const hold=i?.holdIRR, target=i?.test?.target;
    const focus=marketFocus[id];
    return {id, name:m.name, slug:m.slug, play:play?.id, label:focus.design, call, stage:r?.stage,
      interest:interestLevels[focus.level],driver:focus.driver,level:focus.level,
      hold,levered:i?.leveredIRR,secured:i?.secured,target,parts:i?.targetBuildUp,currency:i?.currency,evidence:r?.evidence,op:i?.operatingPurchase,
      action:fundAction({id,play,call}),priced:Number.isFinite(hold)&&Number.isFinite(target)};
  });
  const order=Object.keys(interestLevels);
  all.sort((a,b)=>order.indexOf(a.level)-order.indexOf(b.level));
  const priced=all.filter(r=>r.priced), above=priced.filter(r=>r.hold>=r.target);
  const eligible=all.filter(r=>r.play&&r.priced&&!['avoid','not-accessible','research'].includes(r.call));
  const lead=eligible.find(r=>r.call==='enter-now');
  const rows=[...new Set([lead,...eligible.filter(r=>above.includes(r)),...eligible].filter(Boolean))].slice(0,3);
  return {rows,all,counts,priced:priced.length,above:above.length,total:all.length,on:briefing.on};
}
