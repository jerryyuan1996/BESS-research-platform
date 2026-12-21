import { researchTabs } from '../_shared/researchMarket.js';
import { manifest } from './manifest.js';

export const TABS = researchTabs({
  name: manifest.name,
  support: ["Fixed hire and grid costs","租赁与网费"],
  energy: ["Trading inside access windows","可用时段内的交易"],
  services: ["Reserves and congestion relief","备用与拥堵管理"],
});
export const DEFAULT_TAB = TABS[0][0];
export { TABS as tabs };
export default TABS;
