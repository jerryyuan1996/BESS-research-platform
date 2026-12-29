// Run with a local copy of BlackMarble_2016_3km.jpg as the argument.
// Source: https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
// NASA Earth Observatory image by Joshua Stevens with Suomi NPP VIIRS data
// from Miguel Román, NASA GSFC. Only pixel-aligned geospatial tiling here.
// Uses the same Chromium codec as browser checks, no online requests.
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {windows} from '../src/experience/orbitRegions.js';

const raster=await readFile(process.argv[2]);
const sha=createHash('sha256').update(raster).digest('hex');
if(sha!=='230aac448ae68c358be433dd518888cccb3a85ccf66f7b44326441c324ad6725') throw new Error('Unrecognised Black Marble source raster');
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'chromium'});
try {
  const page=await browser.newPage();
  await page.evaluate(async data=>{
    const image=new Image();
    image.src='data:image/jpeg;base64,'+data;
    await image.decode();
    if(image.width!==13500||image.height!==6750)throw new Error('Invalid geographic resolution');
    window.source=image;
  },raster.toString('base64'));
  for(const [region,bounds] of Object.entries(windows)){
    if(process.argv[3] && region!==process.argv[3]) continue;
    const encoded=await page.evaluate(([west,north,east,south])=>{
      const c=document.createElement('canvas');
      const scale=window.source.width/360;
      c.width=(east-west)*scale;
      c.height=(north-south)*scale;
      c.getContext('2d').drawImage(window.source,(west+180)*scale,(90-north)*scale,c.width,c.height,0,0,c.width,c.height);
      return c.toDataURL('image/webp',.94).split(',')[1];
    },bounds);
    const bytes=Buffer.from(encoded,'base64');
    await writeFile(new URL('../public/orbit/'+region+'.webp',import.meta.url),bytes);
    console.log(region,bytes.length);
  }
} finally { await browser.close(); }
