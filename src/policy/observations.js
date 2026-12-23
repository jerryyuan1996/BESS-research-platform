import { MARKET_JURISDICTION, JURISDICTIONS } from './intelligence.js';

export const NOTE_KINDS = {
  change: ['Market shifts', '市场变化'],
  outlook: ['Official outlooks', '机构展望'],
  signal: ['Price signals', '电价异动'],
  pending: ['Policy awaiting review', '政策待审'],
};

export const NOTE_STATUS = {
  quiet:['Below threshold','未触发'], signal:['Signal','已触发'], stale:['Stale','已过期'],
  incomplete:['Incomplete','时段不全'], missing:['Missing','缺数据'], invalid:['Validation failed','未通过校验'],
};

export function currentResearch(projection, notes, pending, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0,10);
  // An old build must not keep a signal alive after the source has gone stale.
  const prices = projection.prices.map(row => row.expiresAt < now
    ? {...row, status:'stale', observation:null} : row);
  const observations = [
    ...notes.filter(item => item.t <= today && (!item.reviewBy || item.reviewBy > today)),
    ...prices.filter(row => row.status === 'signal').map(row => row.observation),
  ].map(item => ({...item, jurisdictions:[...new Set(item.markets.map(id => MARKET_JURISDICTION[id]))]}));
  return {
    observations, prices, watch:projection.watch,
    pending:pending.filter(item => item.status === 'pending_review' && item.t <= today && item.checkedAt <= today)
      .map(item => ({...item, kind:'pending'})),
  };
}

export async function loadResearch() {
  const [{default:projection},{MARKET_NOTES},drafts] = await Promise.all([
    import('virtual:bess-radar'), import('./marketNotes.js'),
    import.meta.env.DEV ? import('../../policy/pending-events.mjs') : null,
  ]);
  return currentResearch(projection, MARKET_NOTES, drafts?.PENDING_POLICY_EVENTS || []);
}

export function filterNotes(research, params, market) {
  if (!research || params.has('version') ||
      ['category','period','review','lifecycle','mechanism','deadline','freshness','strength'].some(key => params.get(key))) return [];
  const type = params.get('type');
  if (type && !['observation','pending'].includes(type)) return [];
  // Drafts are opt-in and never mixed with verified policy, even in All.
  const pool = type === 'pending' ? research.pending : research.observations;
  const marketId = market || params.get('market'), region = params.get('jurisdiction');
  const query = params.get('q')?.trim().toLowerCase();
  return pool.filter(item => {
    if (marketId && !item.markets.includes(marketId)) return false;
    if (region && !item.jurisdictions.includes(region)) return false;
    if (params.get('topic') && params.get('topic') !== item.kind) return false;
    const terms = [item.title, item.summary, item.watch, item.stage, item.source, item.t, item.eventDate,
      ...item.jurisdictions.map(id => JURISDICTIONS[id])];
    return !query || terms.flat().join(' ').toLowerCase().includes(query);
  });
}
