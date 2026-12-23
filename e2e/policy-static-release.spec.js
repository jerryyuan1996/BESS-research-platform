import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {digest} from '../policy/integrity.mjs';
import {RADAR_POLICY_ADMISSION as radar} from '../policy/static-release.mjs';
const admission=JSON.parse(fs.readFileSync(new URL('../policy/static-release-admission.json',import.meta.url),'utf8'));
const snapshot=JSON.parse(fs.readFileSync(new URL('../public/data/public/policy/snapshots/'+admission.releaseSnapshotHash+'.json',import.meta.url),'utf8'));
test.beforeEach(async({page})=>page.addInitScript(()=>localStorage.setItem('hub_lang','en')));

test('live combined radar includes news geography and preserves original publication dates',async({page},info)=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/policy');
  await expect(page.locator('.policy-map svg')).toHaveCount(1);
  await expect(page.locator('[data-news-item]').first()).toBeAttached();
  await expect(page.locator('.intelligence-summary')).toContainText('Historical snapshot');
  await expect(page.locator('.intelligence-map-news').first()).toBeAttached();
  await page.getByRole('button',{name:'Switch to Chinese'}).click();
  if(info.project.name==='mobile')await page.getByRole('button',{name:'覆盖地图',exact:true}).click();
  await expect(page.locator('.policy-map svg')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:`.tmp/intelligence-demo-${info.project.name}.png`,fullPage:true});
  expect(errors).toEqual([]);
});

test('real historical Radar serves the exact admitted source snapshot without original excerpts',async({page})=>{
  const response=await page.request.get('/data/public/policy/index.json');expect(response.ok()).toBe(true);expect(response.headers()['content-type']).toContain('application/json');
  const index=await response.json();expect(index.head).toBe(radar.releaseSnapshotHash);expect(index.versions).toEqual([admission.releaseSnapshotHash,radar.releaseSnapshotHash]);
  const latest=await (await page.request.get('/data/public/policy/snapshots/'+index.head+'.json')).json();
  expect(digest(latest)).toBe(index.head);expect(latest.events).toHaveLength(29);
  const source=await page.request.get('/data/public/policy/snapshots/'+admission.releaseSnapshotHash+'.json');const actual=await source.json();expect(digest(actual)).toBe(admission.releaseSnapshotHash);
  expect(actual.sources).toHaveLength(47);expect(actual.claims).toHaveLength(90);expect(actual.stories).toHaveLength(4);expect(actual.reviews).toHaveLength(27);
  expect(actual.claims.every(c=>c.evidence.every(e=>e.reproduction==='withheld'&&!Object.hasOwn(e,'quote')))).toBe(true);
  await page.goto('/policy?type=policy&version='+admission.releaseSnapshotHash);await expect(page.getByRole('heading',{name:'Global intelligence radar'})).toBeVisible();await expect(page.locator('.policy-event')).toHaveCount(20);
  await expect(page.locator('[data-policy-historical-scope]')).toContainText('does not reverify historical policy');
  await page.locator('.intelligence-advanced>summary').click();
  await expect(page.getByLabel('Author source check',{exact:true})).toBeVisible();await expect(page.getByText('Historical snapshot',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Switch to Chinese'}).click();await expect(page.locator('[data-policy-historical-scope]')).toContainText('不会重新核实历史政策');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('all four real historical stories and dossiers retain both languages and pending investment review',async({page})=>{
  for(const story of snapshot.stories){
    await page.goto('/policy/stories/'+story.id);await expect(page.getByRole('heading',{name:story.title[0],exact:true})).toBeVisible();
    await expect(page.locator('[data-policy-section]')).toHaveCount(story.chapters.length);
    await expect(page.getByText('Policy interpretation is separate from the approved investment thesis.',{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Switch to Chinese'}).click();await expect(page.getByRole('heading',{name:story.title[1],exact:true})).toBeVisible();
    await page.getByRole('button',{name:'切换到英文'}).click();
    await page.goto('/policy/stories/'+story.id+'?depth=explorer');await expect(page.locator('.policy-evidence')).toHaveCount(story.claimIds.length);await expect(page.locator('blockquote')).toHaveCount(0);
    const instrument=snapshot.instruments.find(i=>i.id===story.instrumentIds[0]);
    await page.goto('/policy/dossiers/'+instrument.id+'?version='+admission.releaseSnapshotHash);await expect(page.getByRole('heading',{name:instrument.title[0],exact:true})).toBeVisible();
    await expect(page.locator('[data-policy-currentness]')).toContainText('Current law: not established.');
    await expect(page.locator('.policy-dates dt').filter({hasText:'Author source check'})).toHaveCount(1);
    await expect(page.locator('blockquote')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
});
