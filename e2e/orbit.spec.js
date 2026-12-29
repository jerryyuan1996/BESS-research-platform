import { test, expect } from '@playwright/test';
import { researchMarkets } from '../src/markets/research.js';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
});

test('satellite atlas connects all 22 cases to attributed grids, even after rapid switching', async ({page}) => {
  test.setTimeout(180000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  const map=page.locator('.orbit-map');
  const menu=page.locator('.orbit-browse');
  const listing=page.locator('[data-orbit-market]');
  await expect(map.locator('[data-projection] canvas')).toBeVisible();
  await expect(page.locator('.orbit-deck')).toHaveText('Explore 26 markets. 21 have comparable return models, 1 awaits pricing and 4 have draft screens.');
  await menu.click();
  await expect(listing).toHaveCount(26);
  const listed=await listing.evaluateAll(buttons=>buttons.map(b=>b.dataset.orbitMarket));
  const ids=listed.filter(id=>!researchMarkets.some(r=>r.id===id));
  expect(new Set(ids).size).toBe(22);
  expect(ids).toEqual(expect.arrayContaining(['nl', 'gr', 'pt', 'cl']));
  for (const id of ids) {
    const item=page.locator('[data-orbit-market="'+id+'"]');
    const name=await item.locator('span').textContent();
    await item.click();
    await expect(map).toHaveAttribute('data-orbit',id);
    const cities = map.locator('.orbit-city span:visible');
    await expect(cities.nth(2)).toBeVisible();
    // A mask on the whole map also fades cities on the left of a phone.
    await expect(map).toHaveCSS('mask-image', 'none');
    const anchor = {nl:'Amsterdam',gr:'Athens',pt:'Lisbon',cl:'Santiago'}[id];
    if (anchor) await expect(cities.first()).toHaveText(anchor);
    const bounds = await cities.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
    for (let i=0; i<bounds.length; i++) {
      const a = bounds[i];
      expect(a.left, id).toBeGreaterThanOrEqual(0);
      expect(a.right, id).toBeLessThanOrEqual(page.viewportSize().width);
      for (const b of bounds.slice(i+1)) {
        expect(a.right<=b.left || b.right<=a.left || a.top>=b.bottom || b.top>=a.bottom, id).toBe(true);
      }
    }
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
    const unpriced = id === 'sa';
    await expect(page.locator('.fund-key')).toHaveCount(unpriced?0:1);
    await expect(page.locator('.orbit-unpriced')).toHaveCount(unpriced?1:0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
    await menu.click();
  }
  await page.keyboard.press('Escape');
  await menu.click();
  await page.locator('[data-orbit-market=wa]').click();
  await expect(page.locator('[data-orbit-city="Perth"] span')).toBeVisible();
  // The longest toolbar (mapped grid + voltage switch) must leave music reachable.
  await expect(page.locator('.orbit-level')).toBeVisible();
  await page.locator('[data-sound]').click({ trial: true });
  await page.locator('.orbit-mark').click();
  await expect(page.locator('.orbit-cities')).toBeHidden();
  await page.locator('.orbit-mark').click();
  await expect(page.locator('.orbit-cities')).toBeVisible();
  await expect(page.locator('.orbit-grid-key')).toContainText('132 kV+');
  await page.locator('.orbit-layer').click();
  await expect(page.locator('.orbit-flow')).toBeHidden();
  await expect(page.locator('[data-orbit-city="Perth"] span')).toBeVisible();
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
  await expect(page.locator('[data-orbit-city="Helsinki"] span')).toHaveText('赫尔辛基');
  await page.locator('.orbit-global').click();
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','world');
  await expect(page.locator('.orbit-cities')).toBeHidden();
  expect(new URL(page.url()).searchParams.has('orbit')).toBe(false);
  expect(errors).toEqual([]);
});

test('research markets are searchable in both languages with grid evidence and no project valuation', async ({page}) => {
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  const cities={se:'Stockholm',dk:'Copenhagen',fr:'Paris',nz:'Wellington'};
  await page.goto('/?lang=en&orbit=nl');
  await expect(page.locator('.orbit-grid-key')).toBeVisible();
  for (const {id,name,slug,currency} of researchMarkets) {
    await page.locator('.orbit-browse').click();
    const search=page.locator('.orbit-directory input');
    await search.fill(name[1]);
    await expect(page.locator('[data-orbit-market]')).toHaveCount(1);
    await search.fill(name[0]);
    await page.locator('[data-orbit-market="'+id+'"]').click();
    await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit',id);
    await expect(page.locator('.orbit-title h1')).toHaveText(name[0]);
    await expect(page.locator('.orbit-city span:visible').first()).toHaveText(cities[id]);
    await expect(page.locator('.orbit-city span:visible').nth(2)).toBeVisible();
    await expect(page.locator('.fund-key, .orbit-lab[href]')).toHaveCount(0);
    await expect(page.locator('.orbit-grid-key .schematic')).toBeVisible();
    await expect(page.locator('.orbit-grid-key a').first()).toHaveAttribute('href', /^https:\/\//);
    await expect(page.locator('.orbit-flow')).toBeVisible();
    await page.locator('.orbit-layer').click();
    await expect(page.locator('.orbit-flow')).toBeHidden();
    await page.locator('.orbit-layer').click();
    await expect(page.locator('.orbit-flow')).toBeVisible();
    await expect(page.locator('.orbit-unpriced')).toContainText('No project valuation');
    await expect(page.locator('.fund-design')).toHaveText(currency);
    await expect(page.locator('.fund-explain a')).toHaveAttribute('href','/markets/'+slug);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
  }
  await page.goto('/?lang=zh&orbit=nz');
  await expect(page.locator('.orbit-title h1')).toHaveText('新西兰');
  await expect(page.locator('[data-orbit-city="Wellington"] span')).toHaveText('惠灵顿');
  await page.locator('.fund-explain a').click();
  await expect(page).toHaveURL(/\/markets\/new-zealand/);
  await page.goBack();
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit','nz');
  await page.locator('.orbit-browse').click();
  await page.locator('[data-orbit-market=nl]').click();
  await expect(page.locator('.orbit-grid-key')).toBeVisible();
  await expect(page.locator('.orbit-lab')).toHaveAttribute('href','/storage.html?lang=zh&market=nl');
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
  await expect(page.locator('[data-orbit-city="Rome"] span')).toBeVisible();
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
