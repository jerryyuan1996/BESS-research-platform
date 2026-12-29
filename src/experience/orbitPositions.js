import { researchMarkets } from '../markets/research.js';

// Camera frames in geographic degrees. Centers describe the featured grid,
// not a political boundary, an individual substation or a connection right.
// The latitude span includes room for the map legend on near-square screens.
export const positions = {
  ...Object.fromEntries(researchMarkets.map(({id, coordinates:[lon,lat], span}) => [id,{lon,lat,span}])),
  wa:          { lon: 116.6, lat: -31.6, span:  7.5 },
  nem:         { lon: 145.4, lat: -30.4, span: 34.0 },
  gb:          { lon:  -2.7, lat:  54.8, span: 13.0 },
  de:          { lon:  10.4, lat:  51.3, span: 10.5 },
  it:          { lon:  12.5, lat:  42.0, span: 14.5 },
  ie:          { lon:  -7.7, lat:  53.4, span:  5.8 },
  ro:          { lon:  24.9, lat:  45.9, span:  8.5 },
  pl:          { lon:  19.3, lat:  52.0, span:  9.0 },
  jp_tokyo:    { lon: 139.7, lat:  36.3, span:  4.0 },
  jp_kyushu:   { lon: 130.7, lat:  32.8, span:  4.5 },
  jp_hokkaido: { lon: 142.1, lat:  43.1, span:  6.4 },
  pjm:         { lon: -80.8, lat:  39.9, span: 13.5 },
  ercot:       { lon: -99.2, lat:  31.0, span: 11.5 },
  caiso:       { lon:-119.6, lat:  36.8, span: 11.5 },
  fi:          { lon:  25.4, lat:  63.5, span: 10.0 },
  ca_on:       { lon: -79.0, lat:  44.6, span: 10.0 },
  sa:          { lon:  44.8, lat:  24.5, span: 16.0 },
  es:          { lon:  -3.4, lat:  40.1, span: 13.5 },
  nl:          { lon:   5.6, lat:  52.2, span:  3.8 },
  gr:          { lon:  23.6, lat:  38.4, span:  8.5 },
  pt:          { lon:  -8.1, lat:  39.7, span:  6.5 },
  cl:          { lon: -71.2, lat: -30.3, span: 28.0 },
};
