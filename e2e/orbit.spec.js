import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
});

test('satellite atlas connects all 18 cases to attributed grids, even after rapid switching', async ({page}) => {
  test.setTimeout(180000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  const map=page.locator('.orbit-map');
  const menu=page.locator('.orbit-browse');
  const listing=page.locator('[data-orbit-market]');
  await expect(map.locator('[data-projection] canvas')).toBeVisible();
  await menu.click();
  await expect(listing).toHaveCount(18);
  const ids=await listing.evaluateAll(buttons=>buttons.map(b=>b.dataset.orbitMarket));
  for (const id of ids) {
    const item=page.locator('[data-orbit-market="'+id+'"]');
    const name=await item.locator('span').textContent();
    await item.click();
    await expect(map).toHaveAttribute('data-orbit',id);
    const links = page.locator('.orbit-grid-key a');
    await expect(links).toHaveCount(2);
    await expect(links.first()).toHaveAttribute('href',/^https:\/\//);
    await expect(links.last()).toHaveAttribute('href',/^https:\/\//);
    await expect(links.last()).toContainText('Grid review');
    await expect(page.locator('.orbit-grid-note p')).not.toBeEmpty();
    await expect(page.locator('main h1')).toHaveText(name);
    await expect(page.locator('#case-check strong')).toHaveText(name);
    await expect(page.locator('.landing-hero .orbit-lab')).toHaveAttribute('href','/storage.html?lang=en&market='+id);
    await expect(page.locator('.orbit-pause')).toBeVisible();
    await expect(page.locator('.orbit-flow')).toBeVisible();
    await expect(page.locator('#case-check')).not.toContainText(/null|NaN|undefined/);
    await expect(page.locator('.fund-key')).toHaveCount(id==='sa'?0:1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
    await menu.click();
  }
  await page.keyboard.press('Escape');
  await menu.click();
  await page.locator('[data-orbit-market=wa]').click();
  await expect(page.locator('.orbit-grid-key')).toContainText('132 kV+');
  await page.locator('.orbit-layer').click();
  await expect(page.locator('.orbit-flow')).toBeHidden();
  await expect(page.locator('.orbit-level')).toBeHidden();
  await page.locator('.orbit-layer').click();
  await expect(page.locator('.orbit-flow')).toBeVisible();
  await page.locator('.orbit-level').click();
  await expect(page.locator('.orbit-grid-key')).toContainText('330 kV+');
  await page.evaluate(()=>['it','wa','fi'].forEach(id=>document.querySelector('[data-orbit-market='+id+']').click()));
  await expect(map).toHaveAttribute('data-orbit','fi');
  await expect(page.locator('.orbit-grid-key')).toContainText('Fingrid');
  await page.locator('.ix-language').click();
  await expect(page.locator('.orbit-grid-key')).toContainText('示意');
  await page.reload();
  await expect(page.locator('.orbit-title h1')).toContainText('芬兰');
  await page.locator('.orbit-global').click();
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','world');
  expect(new URL(page.url()).searchParams.has('orbit')).toBe(false);
  expect(errors).toEqual([]);
});

test('keyboard, canvas fallback and partial line downloads keep the market accessible',async ({page})=>{
  await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args) {
      return type==='webgl2'?null:context.call(this,type,...args);
    };
  });
  await page.route(/it-transmission-380plus\.json/,r=>r.abort());
  await page.goto('/?orbit=it');
  await expect(page.locator('[data-projection=canvas] canvas')).toBeVisible();
  await expect(page.locator('.orbit-grid-key')).toContainText('Schematic');
  await page.locator('.orbit-browse').focus();
  await page.keyboard.press('Enter');
  const search=page.locator('.orbit-directory input');
  await expect(search).toBeFocused();
  await search.fill('Kyushu');
  await expect(page.locator('[data-orbit-market]')).toHaveCount(1);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','jp_kyushu');
  await page.locator('.fund-explain a').click();
  await expect(page).toHaveURL(/\/markets\/japan-kyushu/);
  await page.goBack();
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','jp_kyushu');
});

test('English is the default even after an old visit in Chinese, and language follows the open tab',async ({page,context})=>{
  await context.addInitScript(()=>localStorage.setItem('hub_lang','zh'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.locator('.orbit-title h1')).toHaveText('Global power markets');
  await page.locator('.ix-language').click();
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  await page.reload();
  await expect(page.locator('.orbit-title h1')).toContainText('全球电力市场');
  await page.goto('/?lang=en&orbit=it');
  await expect(page.locator('.orbit-title h1')).toHaveText('Italy');
  await page.locator('.ix-language').click();
  await expect(page.locator('.orbit-title h1')).toHaveText('意大利');
  await page.reload();
  await expect(page.locator('.orbit-lab')).toHaveAttribute('href','/storage.html?lang=zh&market=it');
  const fresh=await context.newPage();
  await fresh.goto('/storage.html?market=wa');
  await expect(fresh.locator('html')).toHaveAttribute('lang','en');
  await fresh.close();
});
