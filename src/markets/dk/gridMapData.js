import { researchGridMap } from '../_shared/researchGridMap.js';
import boundary from './dk-boundary.json' with { type: 'json' };
import grid from './grid.js';

export default researchGridMap('dk', ['Denmark', '丹麦'], boundary, grid);
