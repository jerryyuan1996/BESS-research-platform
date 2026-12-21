import { manifest } from './manifest.js';
import { comparison } from './comparison.js';
import { sources } from './sources.js';
import { tabs } from './tabs.js';

export const loadDashboard = () => import('./dashboard.js').then(m => m.dashboard);
export default { manifest, comparison, sources, tabs, loadDashboard };
