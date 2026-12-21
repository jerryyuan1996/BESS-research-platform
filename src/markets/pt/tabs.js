import { researchTabs } from '../_shared/researchMarket.js';
import { manifest } from './manifest.js';

export const TABS = researchTabs({
  name: manifest.name,
  support: ["Access rights and adequacy","并网权与容量保障"],
  energy: ["Portuguese day-ahead prices","葡萄牙日前价格"],
  services: ["Balancing commitments","平衡服务承诺"],
});
export const DEFAULT_TAB = TABS[0][0];
export { TABS as tabs };
export default TABS;
