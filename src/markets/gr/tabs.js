import { researchTabs } from '../_shared/researchMarket.js';
import { manifest } from './manifest.js';

export const TABS = researchTabs({
  name: manifest.name,
  support: ["Grant and two-way settlement","建设补助与双向结算"],
  energy: ["Market income before support","支持结算前的交易收入"],
  services: ["Reserve capacity and activation","备用容量与调用"],
});
export const DEFAULT_TAB = TABS[0][0];
export { TABS as tabs };
export default TABS;
