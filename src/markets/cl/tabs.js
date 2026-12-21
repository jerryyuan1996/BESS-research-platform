import { researchTabs } from '../_shared/researchMarket.js';
import { manifest } from './manifest.js';

export const TABS = researchTabs({
  name: manifest.name,
  support: ["Credited capacity","容量认定"],
  energy: ["Bus-level marginal costs","母线边际成本"],
  services: ["Ancillary service settlement","辅助服务结算"],
});
export const DEFAULT_TAB = TABS[0][0];
export { TABS as tabs };
export default TABS;
