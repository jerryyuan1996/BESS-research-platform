// Resample NASA Earth Observatory's cloudless topographic composite with
// the antimeridian on the edges. No change of projection or added features.
// Source: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/
// Reto Stöckli, NASA GSFC. Run with world.topo.200408.3x5400x2700.jpg.
import { readFile,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
const data=await readFile(process.argv[2]);
if(createHash('sha256').update(data).digest('hex')!=='3dd0e487d9cc0fe5fd85c3912c3782473bd50efd9ac1b5b7edf74b3733ca18b1')
  throw new Error('Unrecognised topographic raster');
const browser=await chromium.launch({channel:'chromium'});
try {
  const page=await browser.newPage();
  const map=await page.evaluate(async data=>{
    const img=new Image();
    img.src='data:image/jpeg;base64,'+data;
    await img.decode();
    const c=document.createElement('canvas');
    c.width=4096;
    c.height=2048;
    const ctx=c.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/webp',.91).split(',')[1];
  },data.toString('base64'));
  await writeFile(new URL('../public/orbit/terrain.webp',import.meta.url),Buffer.from(map,'base64'));
} finally { await browser.close(); }
