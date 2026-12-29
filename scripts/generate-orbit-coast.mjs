// Rebuild manually with node scripts/generate-orbit-coast.mjs [ne_50m_lakes.geojson].
// Public-domain Natural Earth physical vectors, no national or market borders.
// https://www.naturalearthdata.com/about/terms-of-use/
// https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/
// Land is the repository's pinned world-atlas redistribution. The inland
// shoreline reference for Ontario and PJM comes from a second official layer.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { mesh } from 'topojson-client';
import { frame } from '../src/experience/planet.js';
import { positions } from '../src/experience/orbitPositions.js';
import { researchMarkets } from '../src/markets/research.js';

const lakesUrl = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_lakes.geojson';
const digest = 'f888123f7733449734b06132f57d2cec47de0d555332316a114c424d24c985bb';
async function greatLakes(file) {
  let data;
  if (file) data = JSON.parse(await readFile(file, 'utf8'));
  else {
    const response = await fetch(lakesUrl, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error('Lake download failed, HTTP ' + response.status);
    data = await response.json();
  }
  const rings = data.features
    .filter(f => /^Lake (Erie|Ontario|Michigan|Superior|Huron|Saint Clair)$/.test(f.properties.name))
    .map(f => f.geometry.coordinates[0]);
  if (createHash('sha256').update(JSON.stringify(rings)).digest('hex') !== digest) {
    throw Error('Unexpected Great Lakes shoreline data');
  }
  return rings;
}

// Douglas–Peucker in projected screen space. Keep the original geographic
// vertices, not projected points, so resizing and latitude changes stay aligned.
// Allow about three pixels of simplification per 1,000 px of camera span.
// Apply the same limit to every region within the shared shoreline budget.
const tolerance = 0.00315;
function simplify(points,precision) {
  const keep = [points[0].geo];
  function visit(i,j) {
    const a=points[i], b=points[j], u=b.x-a.x, v=b.y-a.y, len=u*u+v*v;
    let far=tolerance*tolerance, split;
    for (let k=i+1; k<j; ++k) {
      const dx=points[k].x-a.x, dy=points[k].y-a.y;
      const t=len ? Math.max(0, Math.min(1, (dx*u+dy*v)/len)) : 0;
      const d=(dx-t*u)**2+(dy-t*v)**2;
      if (d>far) { far=d; split=k; }
    }
    if (split) {
      visit(i,split);
      keep.push(points[split].geo);
      visit(split,j);
    }
  }
  visit(0,points.length-1);
  keep.push(points.at(-1).geo);
  return keep.map(p => p.map(n => Math.round(n*precision)/precision));
}

function crop(lines, view) {
  const cam=frame({...view,zoom:1},1000,1000);
  const unit=cam.radius * view.span * Math.PI / 180;
  const paths=[];
  for (const line of lines) {
    let run=[];
    function flush() {
      if (run.length>1 && run.some(p => Math.max(Math.abs(p.x-run[0].x),Math.abs(p.y-run[0].y)) > .011)) {
        const path=simplify(run,view.span<6?1000:100);
        if (path.length>3 || path[0].some((v,i)=>v!==path.at(-1)[i])) paths.push(path);
      }
      run=[];
    }
    for (const geo of line) {
      const [px,py,z]=cam.project(...geo);
      const x=(px-cam.x)/unit, y=(py-cam.y)/unit;
      // Overscan beyond the visible map. Never join separate runs across
      // the edge of the frame, even when both belong to the same island.
      if (z>0 && Math.abs(x)<1.07 && Math.abs(y)<.79) run.push({x,y,geo});
      else if (run.length) flush();
    }
    flush();
  }
  return paths;
}

const land=createRequire(import.meta.url)('world-atlas/land-10m.json');
const sea=mesh(land,land.objects.land).coordinates;
// A separate lazy file keeps each selection within the original transfer budget.
const research=process.argv[2]==='--research';
const ids=new Set(researchMarkets.map(m=>m.id));
const lakes=research ? [] : await greatLakes(process.argv[2]);
const coast={};
for (const [id,view] of Object.entries(positions)) {
  if (ids.has(id)!==research) continue;
  coast[id]=crop(sea,view);
  if (id==='ca_on' || id==='pjm') coast[id].push(...crop(lakes,view));
  if (!coast[id].length) throw Error('No coastline for '+id);
}
const json=JSON.stringify(coast)+'\n';
console.log(Object.keys(coast).length+' regional shorelines, '+gzipSync(json).length+' bytes gzip');
await writeFile(new URL('../public/orbit/'+(research?'research-':'')+'coast.json',import.meta.url),json);
