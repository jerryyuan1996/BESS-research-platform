import { test, expect } from '@playwright/test';

test('market guide keeps the reader’s payment terms, timeline and source list accessible', async ({page}) => {
  await page.route(/^https:\/\//, route => route.abort());
  await page.addInitScript(() => localStorage.setItem('hub_lang', 'en'));
  await page.goto('/markets/nem');
  await page.locator('.public-story-trigger').click();
  const dialog = page.locator('.public-story-dialog');
  const nav = dialog.locator('.public-story-nav');
  const chapter = name => nav.locator(`[data-chapter="${name}"]`).click();

  const chapters = nav.locator('button');
  await expect(chapters).toHaveCount(5);
  expect(await chapters.evaluateAll(items => items.map(item => item.dataset.chapter)))
    .toEqual(['history', 'overview', 'system', 'mechanism', 'research']);
  expect(await nav.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await dialog.getByLabel('Jump to a market event').selectOption('1');
  await expect(dialog.locator('[data-history-node] h4').nth(1)).toBeFocused();
  await expect(dialog.locator('[data-history-node] h4').nth(1)).toBeInViewport();

  await chapter('mechanism');
  await dialog.locator('[data-revenue-route=cis]').click();
  await dialog.locator('[data-logic-step="2"]').click();
  await dialog.locator('.il-condition').click();
  await dialog.getByRole('button',{name:'Switch to Chinese'}).click();
  const diagram = dialog.locator('.market-logic');
  await expect(diagram).toHaveAttribute('data-step','2');
  await expect(diagram).toHaveAttribute('data-route','cis');
  await expect(diagram.locator('.il-condition')).toHaveAttribute('aria-pressed','true');
  await expect(diagram.locator('.il-payment.il-flow')).toHaveCount(0);
  await page.setViewportSize({width:320,height:800});
  await expect(diagram.locator('svg.il-diagram')).toHaveAttribute('viewBox',/^0 0 380 /);
  expect(await nav.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await chapter('research');
  const search = dialog.getByRole('searchbox',{name:'搜索来源'});
  const rows = dialog.locator('[data-source-id]:visible');
  await expect(rows.first()).toBeVisible();
  const count = await rows.count();
  const source = await rows.first().locator('a').textContent();
  await search.fill(source);
  await expect(rows.first()).toContainText(source);
  expect(await rows.count()).toBeLessThan(count);
  await search.fill('no-match-000000');
  await expect(rows).toHaveCount(0);
  await search.clear();
  await expect(rows).toHaveCount(count);
  await chapter('mechanism');
  await expect(diagram).toHaveAttribute('data-route','cis');
  await expect(diagram.locator('.il-condition')).toHaveAttribute('aria-pressed','true');
});

test('closing a guide before the market narrative loads keeps the entrance visible', async ({page}) => {
  await page.route(/^https:\/\//, route => route.abort());
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route(/\/assets\/outlook-nem-[^/]+\.js$/, async route => {
    await ready;
    await route.continue();
  });
  await page.goto('/markets/nem?view=story&chapter=mechanism&shot=public-zh-2026-11-14-1-mechanism');
  // Browsers without native scroll anchoring must return to the same entrance too.
  await page.addStyleTag({content: 'html,body{overflow-anchor:none}'});
  const trigger = page.locator('.public-story-trigger');
  try {
    await expect(page.locator('.public-chapter[data-chapter=mechanism]')).toBeVisible();
    await expect(page.locator('.public-core-storyline')).toHaveAttribute('aria-busy','true');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  } finally {
    release();
  }
  await expect(page.locator('.public-core-storyline')).toHaveAttribute('aria-busy','false');
  await expect(trigger).toBeInViewport();
  await expect(trigger).toBeFocused();
});
