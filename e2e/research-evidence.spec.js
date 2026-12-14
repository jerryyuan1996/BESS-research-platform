import { test, expect } from '@playwright/test';
import { DATASETS } from '../src/governance/datasets.js';
import { OUTLOOK_MARKETS, loadMarketOutlook } from '../src/marketOutlook/load.js';
import { servePolicy } from '../tests/helpers/policy-ui-fixture.mjs';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hub_lang', 'en'));
});

test('feed coverage separates missing summaries, restricted publication and fixed history', async ({ page }) => {
  await page.route('**/data/public/gb-imbalance-buy.summary.json', route => route.fulfill({ status:503, body:'' }));
  await page.route('**/data/public/gb-day-ahead.summary.json', route => route.fulfill({ status:503, body:'' }));
  await page.goto('/data');
  const feeds = page.locator('#feeds');
  await expect(feeds.locator('.ds-switches')).toHaveAttribute('aria-busy','false');
  await expect(feeds.locator('[data-dataset]')).toHaveCount(DATASETS.length);
  await expect(feeds.locator('[data-dataset=gb-imbalance-buy]')).toHaveAttribute('data-state','absent');
  await expect(feeds.locator('[data-dataset=gb-dynamic-response]')).toHaveAttribute('data-state','archive');
  const manual = feeds.locator('[data-dataset=gb-day-ahead]');
  await expect(manual).toHaveAttribute('data-state','absent');
  await expect(manual.locator('.ds-check')).toHaveCount(2);
  await feeds.locator('[data-feed-state=restricted]').click();
  await expect(feeds.locator('[data-dataset=de-day-ahead] .ds-check')).toHaveAttribute('href', /datennutzung$/);
  await expect(feeds.locator('[data-dataset]:visible')).toHaveCount(DATASETS.filter(d=>!d.republishable).length);
  await feeds.getByRole('combobox').selectOption('gb');
  await expect(feeds.locator('[data-dataset]:visible')).toHaveCount(DATASETS.filter(d=>d.marketId==='gb').length);
  await feeds.locator('.ds-inventory summary').click();
  const gb=feeds.locator('[data-feed-market=gb]');
  await expect(feeds.locator('[data-feed-market]')).toHaveCount(OUTLOOK_MARKETS.length);
  await expect(gb).toHaveAttribute('aria-pressed','true');
  const current=await feeds.locator('[data-dataset][data-state=fresh]:visible').count();
  await expect(gb).toContainText(current+' / '+DATASETS.filter(d=>d.marketId==='gb').length);
  await expect(feeds.locator('.ds-grid-link a')).toHaveAttribute('href','/?orbit=gb');
  await feeds.locator('[data-feed-market=caiso]').click();
  const shared=DATASETS.filter(d=>d.marketId==='caiso'||d.marketIds?.includes('caiso'));
  await expect(feeds.locator('[data-dataset]:visible')).toHaveCount(shared.length);
  await expect(feeds.locator('.ds-grid-link a')).toHaveAttribute('href','/?orbit=caiso');
  await expect(page.locator('.ds-page')).toContainText('Only the analyst can change an investment call.');
  await expect(page.locator('[data-derived^=nem-] td:first-child a').first()).toContainText('South Wales');
});

test('each investment question shows the source coverage of its own readings in both languages', async ({page}) => {
  const records = await Promise.all(OUTLOOK_MARKETS.map(loadMarketOutlook));
  await page.goto('/data?logic=L4#market-conclusions');
  for (const id of ['L4','L2']) {
    await page.locator('#market-question').selectOption(id);
    for (const key of ['observed','proxy','gap']) {
      const expected=records.filter(r=>r.logics.find(item=>item.id===id).status===key).length;
      await expect(page.locator(`.ds-key [data-proof="${key}"] b`)).toHaveText(String(expected));
    }
  }
  await page.locator('.ix-language').click();
  await expect(page.locator('.ds-key')).toContainText('直接证据');
  const overlap=await page.locator('[data-conclusion-market] th a').evaluateAll(nodes =>
    nodes.some(a=>a.getBoundingClientRect().right>a.parentElement.getBoundingClientRect().right+1));
  expect(overlap).toBe(false);
});

test('policy comparison and calendar preserve the selected market, topic and deep link', async ({ page }) => {
  await servePolicy(page);
  await page.goto('/markets/great-britain/policy');
  await expect(page.locator('.policy-map image')).toHaveAttribute('href','/orbit/night.jpg');
  await expect(page.locator('.policy-grid-links a')).toHaveAttribute('href','/?orbit=gb');
  await page.locator('.policy-guides a[href^="/policy/compare"]').click();
  await page.locator('#policy-topic').selectOption('grid_access');
  await page.reload();
  await expect(page.locator('.policy-matrix tbody tr:visible')).toHaveCount(1);
  const link=page.locator('.policy-matrix tr:visible td a').first();
  const claim=new URL(await link.getAttribute('href'), page.url()).hash;
  await link.click();
  const evidence=page.locator('.policy-evidence'+claim);
  await expect(evidence).toBeInViewport();
  await expect(evidence).toBeFocused();
  await page.goto('/policy#calendar');
  await expect(page.locator('#calendar')).toBeInViewport();
  await expect(page).toHaveURL(/#calendar$/);
  await expect(page.locator('.intelligence-head').locator('..')).not.toContainText('null');
  await page.goto('/markets/italy/policy');
  await expect(page.locator('.policy-guides')).toContainText('no policy dossier');
  await expect(page.locator('.policy-guides a')).toHaveAttribute('href','/markets/italy#overview');
});
