import { test, expect } from '@playwright/test';
import { loadMarketOutlook } from '../src/marketOutlook/load.js';

for (const lang of ['en', 'zh']) {
  test(`the full-screen atlas opens the brief without changing the saved reading theme (${lang})`, async ({ page }) => {
    test.setTimeout(150000);
    await page.addInitScript(language => sessionStorage.setItem('hub_lang', language), lang);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('hub_theme','light'));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await expect(page.locator('main h1')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(page.locator('[data-logic], [data-investor-choice], .landing-framework')).toHaveCount(0);
    const atlas = page.locator('.orbit-map');
    await expect(atlas.locator('[data-projection] canvas')).toBeVisible();
    const {width,height}=page.viewportSize();
    expect(await atlas.boundingBox()).toEqual({x:0,y:0,width,height});
    expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(height);
    for(const selector of ['.ix-header','.ix-nav','.orbit-rail']) {
      const bg=await page.locator(selector).evaluate(node=>getComputedStyle(node).backgroundColor);
      expect(bg.match(/[\d.]+/g).slice(0,3).map(Number).every(v=>v<80)).toBe(true);
    }
    const fold = page.locator('.orbit-fold');
    await fold.click();
    await expect(page.locator('.orbit-panel')).toBeHidden();
    await expect(fold).toHaveAttribute('aria-expanded','false');
    await fold.click();
    await expect(page.locator('.orbit-panel')).toBeVisible();
    const rows=page.locator('[data-fund-row]');
    await expect(rows).toHaveCount(3);
    for (const row of await rows.all()) {
      await row.focus();
      await page.keyboard.press('Enter');
      await expect(row).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('.fund-explain strong')).toContainText(await row.locator('strong').innerText());
      await expect(page.locator('.fund-parts')).toContainText('=');
      await expect(page.locator('.fund-explain a')).toHaveAttribute('href',/\/markets\/.+\?play=.+/);
    }
    await expect(page.locator('.orbit-lab')).toHaveAttribute('href', /market=fi/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await page.locator('.landing-enter').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/briefing$/);
    await expect(page.locator('.ix-featured')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('the atlas loads on demand and the seven questions remain available in market research', async ({ page }) => {
  const requested = [];
  page.on('request', request => requested.push(request.url()));
  await page.goto('/');
  await expect(page.locator('.landing-enter')).toBeVisible();
  expect(requested.filter(url => /\/(infraFund|strategic|foreignFirstTimer|developer)-[^/]+\.js/.test(url))).toEqual([]);
  await page.goto('/markets/japan-kyushu#overview');
  await expect(page.locator('[data-storyline-market="jp_kyushu"]')).toBeVisible();
  const kyushu = await loadMarketOutlook('jp_kyushu');
  await expect(page.locator('.outlook-meta time')).toHaveAttribute('datetime', kyushu.asOf);
  await expect(page.locator('.outlook-summary')).toHaveText(kyushu.summary[0]);
  await expect(page.locator('.outlook-demand p')).toHaveText(kyushu.demandOutlook[0]);
  await expect(page.locator('#overview .outlook-finding dd')).toHaveText(kyushu.logics.map(logic=>logic.reading[0]));
  await page.getByRole('link', { name: 'Jump to the seven conclusions ↓' }).click();
  const findingsTitle = page.locator('#investment-conclusions > h3');
  await expect(findingsTitle).toBeInViewport();
  await page.reload();
  await expect(findingsTitle).toBeInViewport();
  await page.goto('/data?logic=L2#market-conclusions');
  const table = page.locator('[data-market-conclusions] table');
  await expect(table.locator('tbody tr')).toHaveCount(18);
  await expect(table.locator('[data-conclusion-logic="L2"]')).toHaveCount(18);
  const finland = await loadMarketOutlook('fi');
  const cell = table.locator('[data-conclusion-market="fi"]');
  await expect(cell.locator('.compare-conclusion')).toHaveText(finland.logics[1].reading[0]);
  await cell.locator('summary').click();
  await expect(cell.locator('.outlook-refs a').first()).toHaveAttribute('href', /^https:\/\//);
  await page.getByLabel('Investment question', {exact:true}).selectOption('L4');
  await expect(cell.locator('.compare-conclusion')).toHaveText(finland.logics[3].reading[0]);
  await page.reload();
  await expect(page.locator('#market-question')).toHaveValue('L4');
  await page.getByRole('link', {name:'Explore the market atlas',exact:true}).click();
  await expect(page.locator('.orbit-title h1')).toBeInViewport();
  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole('link', { name: 'Market atlas', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page.getByRole('link', { name: 'Market atlas', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('main h1')).toBeInViewport();
});

test('old settings and bookmarks open the atlas and its research menu links to all markets', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hub_lens', 'constructor'));
  await page.goto('/');
  await expect(page.locator('.fund-row').first()).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('hub_lens'))).toBe('infraFund');
  await page.goto('/#investment-logics');
  await expect(page).toHaveURL(/\/$/);
  const resources=page.locator('.atlas-open');
  await resources.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.atlas-resources')).toBeVisible();
  await expect(page.locator('.atlas-resources .fund-overview li')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(resources).toBeFocused();
  await resources.click();
  await page.locator('.atlas-resources a[href="/data#market-conclusions"]').click();
  await expect(page.locator('#market-question option')).toHaveCount(7);
  await page.locator('#market-question').selectOption('L4');
  await expect(page.locator('#market-question')).toHaveValue('L4');
  await expect(page.locator('[data-conclusion-logic="L4"]')).toHaveCount(18);
});

test('a missing market download leaves the other conclusions readable', async ({ page }) => {
  await page.route(/\/assets\/outlook-jp_hokkaido-[^/]+\.js(?:\?.*)?$/, route => route.abort());
  await page.goto('/data#market-conclusions');
  const rows = page.locator('[data-conclusion-market]');
  await expect(rows).toHaveCount(18);
  const missing = page.locator('[data-conclusion-market="jp_hokkaido"]');
  await expect(missing.getByRole('button', { name: 'Retry this market' })).toBeVisible();
  await expect(page.locator('[data-conclusion-market="fi"] .compare-conclusion')).not.toBeEmpty();
  await page.unrouteAll({ behavior: 'wait' });
  await missing.getByRole('button').click();
  const reload = missing.getByRole('button', { name: 'Reload page' });
  await expect(reload.or(missing.locator('[data-conclusion-logic="L1"]'))).toBeVisible();
  if (await reload.isVisible()) await reload.click();
  await expect(missing.locator('.compare-conclusion')).not.toBeEmpty();
});
