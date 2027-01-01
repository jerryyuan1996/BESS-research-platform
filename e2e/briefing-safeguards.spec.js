import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({page})=>{
  await page.route(/^https:\/\//,route=>route.abort());
});
const fits = async page => expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);

test('desk and calendar group deadlines and show their local checks',async({page})=>{
  for(const path of ['/desk','/news']){
    await page.goto(path);
    if(path==='/news') await page.locator('#event-watch>summary').click();
    const panel=page.locator('#external-deadlines');
    await expect(panel).toBeVisible();
    const pt=panel.locator('[data-deadline="pt-resp-ata-4"]');
    await expect(pt).toContainText('2027-01-05 23:59 Europe/Lisbon');
    await expect(pt).toContainText('2027-01-04');
    await expect(pt).toContainText('2027-01-22');
    const jp=panel.locator('[data-deadline="jp-ltda-round-4"]');
    await expect(jp).toHaveCount(1);
    await jp.locator('details>summary').first().click();
    await expect(jp.locator('a[href^="/markets/"]')).toHaveCount(3);
    await fits(page);
  }
});

test('regional price details and exports agree on the market and changes pages',async({page})=>{
  let previous;
  for(const path of ['/markets/nem?lang=en','/changes?market=nem&lang=zh']){
    await page.goto(path);
    const report=page.locator('details.nem-prices');
    await report.locator('summary').click();
    await expect(report.locator('tr[data-region]')).toHaveCount(5);
    const pending=page.waitForEvent('download');
    await report.locator('button').click();
    const data=JSON.parse(await readFile(await (await pending).path(),'utf8'));
    if(previous) expect(data).toEqual(previous);
    previous=data;
    for (const row of data.rows) {
      const cells=await report.locator('tr[data-region="'+row.region+'"] > *').allTextContents();
      expect(row.cells).toContainEqual(cells);
    }
    await fits(page);
  }
});

test('floor trial reconciles to its personal file without repricing, and debt schedules expand',async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto('/investment-lab?market=fi');
  await page.getByRole('combobox',{name:'Income arrangement'}).selectOption('toll');
  const price=page.locator('.acq-lab .acq-price').first();
  const before=await price.textContent();
  const panel=page.locator('[data-floor-trial]');
  await panel.locator('summary').click();
  await panel.getByRole('spinbutton',{name:'Annual floor increase (%)'}).fill('2.5');
  await panel.getByRole('spinbutton',{name:'Contracted MW (optional)'}).fill('25');
  const pending=page.waitForEvent('download');
  await panel.getByRole('button',{name:/Save personal trial/}).click();
  const trial=JSON.parse(await readFile(await (await pending).path(),'utf8'));
  expect(trial.personal).toBe(true);
  expect(trial.rows[1].floorPerMW).toBeCloseTo(trial.rows[0].fixedFloorPerMW*1.025);
  const displayed=await panel.locator('[data-field=floorPerMW]').nth(1).textContent();
  expect(Number(displayed.replaceAll(',',''))).toBeCloseTo(trial.rows[1].floorPerMW,2);
  await expect(price).toHaveText(before);
  await fits(page);
  await page.locator('.lab-legacy>summary').first().click();
  await page.getByRole('button',{name:'Project debt',exact:true}).click();
  const debt=page.locator('[data-debt-comparison]');
  await debt.locator('summary').first().click();
  await debt.locator('details').first().locator('summary').click();
  await expect(debt.locator('table').nth(1)).toBeVisible();
  await fits(page);
  await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
  await expect(panel.locator('summary')).toHaveText('保底指数化试算');
  await expect(debt.locator('summary').first()).toContainText('A 档贷款');
  expect(errors).toEqual([]);
});
