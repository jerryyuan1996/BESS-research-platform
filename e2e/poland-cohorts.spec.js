import { test, expect } from '@playwright/test';

test('Poland keeps the grant and ordinary capacity returns separate in both languages', async ({ page }) => {
  await page.goto('/markets/poland');
  const choices = page.locator('#investment-options');
  await expect(choices.locator('[data-play]')).toHaveCount(2);
  await expect(choices.locator('[data-play="pl-grant-4h"]')).toContainText('%');
  await expect(choices.locator('[data-play="pl-cap-4h"]')).toContainText('%');
  await expect(choices).toContainText('All-equity hold IRR');
  await expect(choices.locator('[data-play="pl-grant-4h"]')).toHaveAttribute('aria-pressed', 'true');
  const grantReturn = await page.locator('#investment-options [aria-pressed=true] .option-irr').first().innerText();
  await choices.locator('[data-play="pl-cap-4h"]').click();
  await expect(choices.locator('[data-play="pl-cap-4h"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#investment-options [aria-pressed=true] .option-irr').first()).not.toHaveText(grantReturn);
  await expect(page.locator('#decision')).toHaveCount(0);
  await page.getByRole('button', { name: 'Switch to Chinese', exact: true }).click();
  await expect(choices).toContainText('投资方案');
  await expect(choices.locator('[data-play="pl-grant-4h"]')).toContainText('%');
  await expect(choices.locator('[data-play="pl-cap-4h"]')).toContainText('%');
  await expect(choices.locator('[data-play="pl-cap-4h"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false);
});
