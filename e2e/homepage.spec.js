import { test, expect } from '@playwright/test';
import { loadMarketOutlook } from '../src/marketOutlook/load.js';

for (const lang of ['en', 'zh']) {
  test(`framework explains seven logics and carries all four perspectives into the brief (${lang})`, async ({ page }) => {
    test.setTimeout(150000);
    await page.addInitScript(language => localStorage.setItem('hub_lang', language), lang);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await expect(page.locator('main h1')).toContainText(lang === 'en' ? 'Which storage markets' : '哪些储能市场');
    await expect(page.locator('[data-logic]')).toHaveCount(7);
    await expect(page.locator('[data-investor-choice]')).toHaveCount(4);
    for (const detail of await page.locator('[data-logic]').all()) {
      if (!await detail.evaluate(node => node.open)) await detail.locator('summary').click();
      await expect(detail.locator('dl')).toBeVisible();
      expect(await detail.locator('dd').count()).toBe(2);
    }
    for (const id of ['infraFund', 'strategic', 'foreignFirstTimer', 'developer']) {
      const radio = page.locator(`[data-investor-choice="${id}"]`);
      await radio.check();
      await expect(radio).toBeChecked();
      await page.locator('.landing-enter').click();
      await expect(page).toHaveURL(/\/briefing$/);
      await expect(page.locator('.ix-featured')).toBeVisible();
      await expect(page.locator('select').filter({ has: page.locator(`option[value="${id}"]`) }).first()).toHaveValue(id);
      expect(await page.evaluate(() => localStorage.getItem('hub_lens'))).toBe(id);
      await page.goBack();
      await expect(page.locator(`[data-investor-choice="${id}"]`)).toBeChecked();
    }
    await page.reload();
    await expect(page.locator('[data-investor-choice="developer"]')).toBeChecked();
    await page.locator('.landing-enter').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/briefing$/);
    await expect(page.locator('.ix-featured')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('landing stays light and the seven questions link to conclusions across 18 markets', async ({ page }) => {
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
  await page.getByRole('link', { name: 'Read the framework on the homepage', exact: true }).click();
  await expect(page).toHaveURL(/\/#investment-logics$/);
  await expect(page.locator('#investment-logics')).toBeInViewport();
  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole('link', { name: 'Investment framework', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page.getByRole('link', { name: 'Investment framework', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('main h1')).toBeInViewport();
});

test('a saved obsolete perspective defaults correctly and a diagram opens the corresponding market comparison', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hub_lens', 'constructor'));
  await page.goto('/');
  await expect(page.locator('[data-investor-choice="infraFund"]')).toBeChecked();
  const question = page.locator('[data-logic="L4"]');
  await question.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(question.locator('summary')).toBeFocused();
  await expect(question.locator('dl')).toBeVisible();
  await expect(page.locator('.framework-diagram')).toHaveCount(7);
  await question.locator('a').click();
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
