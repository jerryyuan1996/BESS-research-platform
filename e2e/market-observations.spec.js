import { test, expect } from '@playwright/test';
import { OUTLOOK_MARKETS } from '../src/marketOutlook/load.js';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('hub_lang','zh'));
});

test('the radar separates observations, preserves filters and exposes official sources', async ({page}, info)=>{
  await page.goto('/policy');
  await page.locator('[data-intelligence-type=observation]').click();
  await expect(page.locator('[data-news-item], [data-policy-event]')).toHaveCount(0);
  await expect(page.locator('[data-watch-market]')).toHaveCount(OUTLOOK_MARKETS.length);
  await page.locator('[data-observation-topic=change]').click();
  await expect(page.locator('[data-radar-note=it-mgp-south-20261014]')).toContainText('日前');
  await page.getByLabel('投资市场',{exact:true}).selectOption('it');
  await expect(page.locator('[data-radar-note=nem-solar-hybrids-2026q3]')).toHaveCount(0);
  await expect(page.locator('[data-watch-market]')).toHaveCount(1);
  await page.locator('[data-radar-note=it-mgp-south-20261014] button').click();
  const preview = page.getByRole('region',{name:'市场观察预览'});
  await expect(preview).toContainText('15 分钟');
  await expect(preview.locator('a').first()).toHaveAttribute('href',/mercatoelettrico.org/);
  await page.keyboard.press('Escape');
  await expect(preview).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-observation-topic=change]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-jurisdiction=IT]')).toContainText('观察');
  await page.goto('/policy?type=observation');
  await expect(page.locator('[data-radar-note]').first()).toBeVisible();
  await expect(page.locator('[data-map-jurisdiction=IT] .intelligence-map-note')).toBeAttached();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.screenshot({path:'.tmp/radar-observations-'+info.project.name+'.png'});
  await page.locator('.radar-watchlist summary').click();
  await expect(page.locator('[data-watch-market=it]')).toContainText('暂未接入');
  await page.locator('[data-intelligence-type=policy]').click();
  await expect(page.locator('[data-radar-note]')).toHaveCount(0);
});

test('the local draft queue stays outside the verified history and release build',async({page})=>{
  await page.goto('/policy?type=policy');
  await expect(page.locator('[data-policy-event]').first()).toBeAttached();
  const review = page.locator('[data-intelligence-type=pending]');
  await expect(review).toHaveCount(0);
  await page.locator('[data-policy-event=evt-de-agnes-20261223] button').click();
  await expect(page.locator('.policy-preview')).toContainText('17.6');
  await expect(page.locator('.policy-preview')).toContainText('投资结论待复核');
  await page.goto('/policy?type=pending');
  await expect(page.locator('#radar')).toBeAttached();
  await expect(page.locator('[data-radar-note], [data-policy-event], [data-news-item]')).toHaveCount(0);
  const {head}=await (await page.request.get('/data/public/policy/index.json')).json();
  await page.goto('/policy?version='+head+'&type=policy');
  await expect(page.locator('[data-policy-event]').first()).toBeAttached();
  await expect(page.locator('[data-intelligence-type=pending], [data-radar-note]')).toHaveCount(0);
});
test('an earlier German guide links the latest determination only in the new edition',async({page})=>{
  const {versions}=await (await page.request.get('/data/public/policy/index.json')).json();
  const url='/policy/stories/story-de-grid-access-policy?version=';
  await page.goto(url+versions[0]);
  await expect(page.locator('[data-policy-section]').first()).toBeAttached();
  await expect(page.locator('[data-newer-policy]')).toHaveCount(0);
  await page.goto(url+versions[1]);
  await page.locator('[data-newer-policy] a').click();
  await expect(page).toHaveURL(new RegExp('version='+versions[1]));
  await expect(page.locator('.policy-timeline')).toContainText('2026-12-31');
});
