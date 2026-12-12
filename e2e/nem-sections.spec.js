import { test, expect } from '@playwright/test';

const MARKET = '/markets/nem';

test('the two NEM strategies retain their own economics, language and history', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(MARKET);
  const large = page.locator('.ic-play-option[data-play="nem-ltda-4h"]');
  const small = page.locator('.ic-play-option[data-play="nem-sub5"]');
  await expect(large).toHaveAttribute('aria-pressed', 'true');
  await expect(small).toHaveAttribute('aria-pressed', 'false');
  await small.focus();
  await page.keyboard.press('Enter');
  await expect(small).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/\bplay=nem-sub5/);
  const decision = page.locator('#decision');
  await expect(decision).toContainText('4.5 MW / 18 MWh');
  await expect(decision).toContainText(/pending|not yet/i);
  await expect(page.locator('#revenue')).toContainText('SA1');
  const gridLink = page.locator('[data-market-research=grid]').first();
  await expect(gridLink).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

  await page.goBack();
  await expect(large).toHaveAttribute('aria-pressed', 'true');
  await expect(decision).not.toContainText('4.5 MW / 18 MWh');
  await page.goForward();
  await expect(small).toHaveAttribute('aria-pressed', 'true');
  await gridLink.click();
  const grid = page.locator('.market-research-dialog');
  await grid.locator('[role=tab][data-chapter=connection]').click();
  await expect(grid.locator('[data-grid-entry]')).toContainText('SAPN');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Switch to Chinese' }).click();
  await expect(small).toContainText('南澳配网储能');
  await expect(decision).toContainText('4.5 MW / 18 MWh');

  await page.goto(MARKET + '?play=nem-sub5');
  await expect(small).toHaveAttribute('aria-pressed', 'true');
  await expect(decision).toContainText('4.5 MW / 18 MWh');
  expect(errors).toEqual([]);
});

test('the SA1 replay labels its sample and high-price denominators', async ({ page }) => {
  await page.goto(MARKET + '?play=nem-sub5');
  const replay = page.locator('#sa1-cycle-replay');
  await replay.locator('summary').click();
  await expect(replay.getByRole('status')).toContainText('128 scoring days');
  await expect(replay.getByRole('status')).toContainText(/36,864.*strictly above A\$300\/MWh/);
  await expect(replay.getByRole('row', { name: /all replay export receipts/ })).toBeVisible();
  await replay.getByLabel('Import limit (MW)').fill('0');
  await replay.getByRole('button', { name: 'Run replay' }).click();
  await expect(replay.getByRole('row', { name: /Realised equivalent full cycles/ }).getByRole('cell').first()).toHaveText('0');
});
