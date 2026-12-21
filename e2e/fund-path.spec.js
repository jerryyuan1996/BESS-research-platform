import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('hub_lang', 'en'));
});

test('the opening plays on demand, mutes and skips without trapping the user',async({page})=>{
  await page.goto('/');
  const music=page.waitForResponse(r=>/orbit-score-.*\.mp3/.test(r.url()));
  await page.locator('#play-score').click();
  expect((await music).ok()).toBe(true);
  const mute=page.locator('#playing-sound');
  await expect(page.locator('[data-sound]')).toHaveCount(1);
  await expect(mute).toBeVisible();
  const control=await mute.elementHandle();
  await mute.click();
  await expect(mute).toHaveAttribute('data-muted','true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.orbit-intro')).toBeHidden();
  await expect(mute).toBeVisible();
  expect(await control.evaluate(el=>el===document.querySelector('#playing-sound'))).toBe(true);
  await expect(mute).toHaveAccessibleName('Enable music');
  await page.locator('.orbit-replay').click();
  await expect(mute).toBeVisible();
  await expect(mute).toHaveAttribute('data-muted','true');
  await page.keyboard.press('Escape');
  await mute.click();
  await expect(mute).toHaveAccessibleName('Mute music');
  await expect(page.locator('.orbit-browse')).toBeEnabled();
});

test('the fund comparison follows the selected project and language', async ({ page }) => {
  await page.goto('/?orbit=it');
  for (const market of ['it', 'wa', 'fi']) {
    await page.locator('.orbit-browse').click();
    await page.locator('[data-orbit-market="' + market + '"]').click();
    await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit',market);
    await expect(page.locator('.fund-key b')).toHaveText([/%$/,/[%—]$/,/[%—]$/]);
    await expect(page.locator('#case-check .ix-text-link')).toHaveAttribute('href', /\?play=/);
  }
  await page.locator('.ix-language').click();
  await expect(page.locator('#case-check')).toContainText('芬兰');
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','fi');
  const irr=await page.locator('.fund-key b').first().innerText();
  await page.locator('#case-check .ix-text-link').click();
  await expect(page).toHaveURL(/\/markets\/finland\?play=fi-toll-2h/);
  await expect(page.locator('[data-play=fi-toll-2h] .option-irr')).toHaveText(irr);
});

test('the header keeps pricing reachable and the mobile menu can be dismissed', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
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
  await expect(empty).toHaveCount(4);
  await expect(empty.locator('a[href^="https://"]')).toHaveCount(4);
  await expect(empty.locator('.sc-grades')).toHaveCount(0);
  await page.locator('.ix-language').click();
  await expect(page.locator('.sc-method summary')).toContainText('初筛卡');
});
