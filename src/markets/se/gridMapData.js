import { researchGridMap } from '../_shared/researchGridMap.js';
import boundary from './se-boundary.json' with { type: 'json' };
import grid from './grid.js';

export default researchGridMap('se', ['Sweden', '瑞典'], boundary, grid);
