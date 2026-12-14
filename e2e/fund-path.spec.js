import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hub_lang', 'en'));
});

test('the fund comparison follows the selected project and language', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('[data-fund-row]');
  await expect(rows).toHaveCount(3);
  const links = page.locator('#case-check a[target="_blank"]');
  for (const [market, count] of [['it', 3], ['wa', 3], ['fi', 3]]) {
    const row = page.locator('[data-fund-row="' + market + '"]');
    await row.click();
    await expect(row).toHaveAttribute('aria-pressed', 'true');
    await expect(links).toHaveCount(count);
    await expect(links.first()).toHaveAttribute('href', /^https:\/\//);
    await expect(page.locator('#case-check .ix-text-link')).toHaveAttribute('href', /\?play=/);
  }
  const question = page.locator('#framework-L4');
  await question.locator('summary').click();
  await expect(question).toHaveJSProperty('open', true);
  await page.locator('.ix-language').click();
  await expect(page.locator('#case-check')).toContainText('芬兰');
  await expect(question).toHaveJSProperty('open', true);
  await expect(page.locator('.fund-reading summary')).toContainText('怎么看');
  await page.locator('#case-check .ix-text-link').click();
  await expect(page).toHaveURL(/\/markets\/finland\?play=fi-toll-2h/);
  const originals = page.locator('#decision .ic-primary-checks');
  await originals.locator('summary').click();
  await expect(originals.locator('a')).toHaveCount(3);
  await expect(originals.locator('a').last()).toHaveAttribute('href', /datasets\/316$/);
});

test('the header keeps pricing reachable and the mobile menu can be dismissed', async ({ page }) => {
  await page.goto('/');
  const menu = page.locator('.ix-menu-toggle');
  const nav = page.locator('#ix-primary-nav');
  await expect(page.locator('.landing-hero')).toBeVisible();
  if (await menu.isVisible()) {
    await menu.click();
    await expect(nav.locator('a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await nav.locator('a[href="/investment-lab"]').click();
  const price = page.locator('#price-result');
  await expect(price.locator('.acq-range [data-price-case="base"]')).toBeVisible();
  const inputs = page.locator('#price-assumptions input[type=number]');
  await inputs.first().fill('100000');
  await inputs.first().press('Tab');
  await expect(inputs.nth(1)).toBeFocused();
  await expect(price.locator('.acq-at-price')).toBeVisible();
  const edit = price.locator('.acq-jump');
  if (page.viewportSize().width < 700) {
    await edit.click();
    await expect(page.locator('#price-assumptions h2')).toBeInViewport();
    await page.locator('#price-assumptions .acq-jump').click();
    await expect(price.locator('.acq-price').first()).toBeInViewport();
  } else {
    await expect(edit).toBeHidden();
  }
});

test('unassessed markets provide source links without fabricated grades', async ({ page }) => {
  await page.goto('/scout');
  await expect(page.locator('.sc-method summary')).toBeVisible();
  const empty = page.locator('.sc-empty');
  await expect(empty).toHaveCount(6);
  await expect(empty.locator('a[href^="https://"]')).toHaveCount(6);
  await expect(empty.locator('.sc-grades')).toHaveCount(0);
  await page.locator('.ix-language').click();
  await expect(page.locator('.sc-method summary')).toContainText('初筛卡');
});
