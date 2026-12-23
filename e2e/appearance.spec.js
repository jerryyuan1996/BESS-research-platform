import {test, expect} from '@playwright/test';

test('one appearance follows a reader through comparison, a market and its simulator', async ({page}) => {
  test.setTimeout(150000);
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  const root = page.locator('html');
  const button = page.locator('.appearance-switch');
  const surface = (selector, dark) => expect.poll(() => page.locator(selector).first().evaluate(element => {
    const [r,g,b] = getComputedStyle(element).backgroundColor.match(/[\d.]+/g).map(Number);
    return r+g+b < 384;
  })).toBe(dark);
  await page.goto('/returns');
  await expect(button).toHaveAccessibleName('Switch to light mode');
  await expect(root).toHaveAttribute('data-theme','dark');
  await surface('.ix-header', true);
  await surface('body', true);
  await button.click();
  await surface('.ix-footer', false);
  await surface('body', false);
  await page.goto('/markets/italy');
  await expect(button).toHaveAccessibleName('Switch to dark mode');
  await surface('body', false);
  const option=page.locator('#investment-options [aria-pressed=true] .option-irr');
  await expect(option).toBeVisible();
  const ink=await option.evaluate(n=>getComputedStyle(n).color.match(/[\d.]+/g).slice(0,3).map(Number));
  expect(ink.reduce((sum,c)=>sum+c,0)).toBeLessThan(384);
  await surface('.public-overview',false);
  const evidence = page.locator('.geo-review a');
  await expect(evidence).toHaveCount(3);
  for (const link of await evidence.all()) await expect(link).toHaveAttribute('href',/terna\.it/);
  const href = await page.locator('a.storage-open').getAttribute('href');
  expect(href).toContain('market=it');
  await page.goto(href);
  await expect(root).toHaveAttribute('data-theme','light');
  await surface('html', false);
  await page.locator('#lang').click();
  await expect(button).toHaveAccessibleName('切换到深色模式');
  const address = page.url();
  await button.click();
  await expect(root).toHaveAttribute('data-theme','dark');
  await surface('html', true);
  expect(page.url()).toBe(address);
  await page.reload();
  await expect(button).toHaveAccessibleName('切换到浅色模式');
  await expect(root).toHaveAttribute('data-theme','dark');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test('the embedded simulator and its close button follow the chosen theme', async ({page}) => {
  test.setTimeout(120000);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/markets/western-australia');
  await page.locator('a.storage-open').first().click();
  const close=page.locator('.storage-back button');
  const sim=page.frameLocator('.storage-dialog iframe');
  await sim.locator('#contract-link').click();
  const panel=sim.locator('#contracts');
  await expect(panel).toBeVisible();
  for(const mode of ['dark','light']){
    if(mode==='light') await sim.locator('.appearance-switch').click();
    await expect(sim.locator('html')).toHaveAttribute('data-theme',mode);
    await expect(page.locator('html')).toHaveAttribute('data-theme',mode);
    await expect(close).toHaveCSS('color',await page.locator('.storage-back').evaluate(h=>getComputedStyle(h).color));
    await expect.poll(()=>panel.evaluate(e=>{
      const light=value=>value.match(/[\d.]+/g).slice(0,3).map(Number).reduce((sum,c)=>sum+c,0)>384;
      return [light(getComputedStyle(e).backgroundColor),light(getComputedStyle(e.querySelector('h2')).color)];
    })).toEqual([mode==='light',mode==='dark']);
  }
  await close.click();
  await expect(page.locator('.storage-dialog')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
