import { expect } from '@playwright/test';

// Playwright routing disables the HTTP cache, even for unrelated local assets.
// Block external HTTPS in Chromium itself on the HTTP preview.
export async function localAssets(page, baseURL, { allowSite = false } = {}) {
  const base = new URL(baseURL);
  if (base.protocol === 'http:' && base.hostname === '127.0.0.1') {
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.setBlockedURLs', { urls: ['https://*'] });
    return;
  }
  await page.route(/^https:\/\//, r =>
    allowSite && new URL(r.request().url()).origin === base.origin ? r.continue() : r.abort());
}

export async function visitMarket(page, slug, locale) {
  await page.goto(`/markets/${slug}?lang=${locale}`);
  await expect(page.locator('html')).toHaveAttribute('lang', locale === 'zh' ? 'zh-CN' : 'en');
}

export async function switchMarket(page, slug) {
  await page.locator('.ix-market-controls > select').selectOption(slug);
  await expect(page).toHaveURL(url => url.pathname === '/markets/' + slug);
}

export async function waitForOverview(page) {
  // Each of these panels loads above the button and changes its tap target.
  const overview = page.locator('#overview');
  await expect(overview.locator('.public-story-trigger')).toBeVisible();
  for (const panel of ['.market-overview-map', '.market-overview-context', '.public-core-storyline']) {
    await expect(overview.locator(panel)).toHaveAttribute('aria-busy', 'false');
  }
}
