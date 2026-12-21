import { manifest as m } from './manifest.js';

export const MKT = {
  id: m.id, ns: m.id, locale: m.locale, cur: m.currencySymbol, curCode: m.currency,
  tz: m.timezone, tzShort: 'EET / EEST',
  tzNote: ['Local delivery time, accounting for daylight saving', '按当地交割时间处理夏令时切换'],
  seedTag: 'GR_RESEARCH_V1', codYears: ['2027', '2028', '2029'], codDefault: '2028',
  pageTitle: 'Greece battery investment research | 希腊储能投资研究',
};
