// Vite replaces this whole file with the small, static projection. Node can
// exercise exactly the same data without a browser or a second set of fixtures.
import { projectOrbit } from './orbitProjection.js';
export const ATLAS = projectOrbit();
