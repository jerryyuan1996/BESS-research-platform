import { researchGridMap } from '../_shared/researchGridMap.js';
import boundary from './nz-boundary.json' with { type: 'json' };
import grid from './grid.js';

export default researchGridMap('nz', ['New Zealand', '新西兰'], boundary, grid);
