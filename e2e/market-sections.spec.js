import {test,expect} from '@playwright/test';
import {markets} from '../src/markets/registry.js';

test('every market retires its former dashboard, including nested section links',async({page})=>{
 test.setTimeout(150000);
 const stale=[],errors=[];
 page.on('request',r=>{if(/\/assets\/(market-|section-)/.test(r.url()))stale.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 for(const [i,m] of markets.entries()){
   const suffix=['home','story','case','entry/grid','portfolio','revenue/energy','data','evidence','grid'][i%9];
   await page.goto('/markets/'+m.manifest.slug+'/'+suffix);
   await expect(page.locator('h1')).toHaveText('Page not found');
   await expect(page.locator('.ix-research-inner,.tab-section,.market-research-dialog')).toHaveCount(0);
 }
 expect(errors).toEqual([]);
 expect(stale).toEqual([]);
});

for(const [id,slug] of [['gb','great-britain'],['ie','ireland'],['pl','poland'],['ro','romania'],['nem','nem']]){
 test(id+' loads inline evidence once per language without a dashboard',async({page})=>{
   const requests=[];
   page.on('request',r=>{if(r.url().includes('/assets/section-'+id+'-duration-'))requests.push(r.url())});
   await page.goto('/markets/'+slug);
   const chapter=page.locator('#revenue-duration');
   const summary=chapter.locator(':scope > summary');
   await expect(summary).toBeVisible();
   expect(requests).toHaveLength(0);
   await summary.click();
   const body=chapter.locator('.market-revenue-body');
   await expect(body).toHaveAttribute('aria-busy','false');
   await expect(body.locator('.market-revenue-decision')).toBeVisible();
   await summary.click();await summary.click();
   expect(requests).toHaveLength(1);
   await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
   if(!await chapter.evaluate(n=>n.open))await summary.click();
   await expect(body).toHaveAttribute('aria-busy','false');
   await expect(body).toContainText('投资决策');
   await expect(body.locator('a[href="#sources"]').last()).toBeVisible();
   await expect(page.locator('.ix-research-inner,.tab-btn')).toHaveCount(0);
   expect(requests).toHaveLength(1);
 });
}
