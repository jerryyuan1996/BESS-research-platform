import { test, expect } from '@playwright/test';

test('the brief keeps one retry action through repeated load failures', async ({ page }) => {
  let requests = 0;
  await page.route(/\/assets\/infraFund-[^/]+\.js(?:\?.*)?$/, route => {
    requests++;
    return requests <= 3 ? route.abort('failed') : route.continue();
  });
  await page.goto('/briefing');
  const retry = page.getByRole('button', { name: 'Retry', exact: true });
  for (let attempt = 1; attempt <= 3; attempt++) {
    await expect.poll(() => requests).toBe(attempt);
    await expect(retry).toHaveCount(1);
    await retry.click();
  }
  await expect(page.locator('.ix-featured [data-investor="infraFund"]')).toBeVisible();
  await expect(retry).toHaveCount(0);
  expect(requests).toBe(4);
});
