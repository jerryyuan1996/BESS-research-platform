import { test, expect } from '@playwright/test';

test('local stability and restart terms sit in the market reading and reserve explanation', async ({page}) => {
  await page.addInitScript(() => sessionStorage.setItem('hub_lang','zh'));
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [slug, excerpt, detail] of [
    ['great-britain','Blackhillock','£59.93'],
    ['germany','Momentanreserve','375 MW·s'],
    ['nem','Koorangie','Transgrid'],
    ['caiso','Marsh Landing','三次'],
  ]){
    await page.goto('/markets/' + slug + '#revenue-services');
    const note = page.locator('#overview .network-service-note');
    await expect(note).toContainText(excerpt);
    const body = page.locator('#revenue-services .network-service-note');
    await expect(body).toContainText(detail);
    await body.getByRole('button').click();
    const dialog = page.locator('dialog[open].source-popup');
    await expect(dialog).toContainText('IRR');
    await expect(dialog.locator('a').first()).toHaveAttribute('href', /^https:\/\//);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});
