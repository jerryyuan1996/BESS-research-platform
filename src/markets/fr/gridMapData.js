import { researchGridMap } from '../_shared/researchGridMap.js';
import boundary from './fr-boundary.json' with { type: 'json' };
import grid from './grid.js';

export default researchGridMap('fr', ['France', '法国'], boundary, grid);
