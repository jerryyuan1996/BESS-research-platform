import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test.beforeEach(async({page})=>{
  await page.route(/^https:\/\//,route=>new URL(route.request().url()).origin===process.env.PLATFORM_TEST_BASE_URL?route.continue():route.abort());
});

async function openLab(page,market) {
  await page.goto('/markets/'+market);
  await expect(page.locator('.acq-return-settings')).toHaveCount(0);
  await page.getByRole('button',{name:'Model this market ↗',exact:true}).click();
  const lab=page.locator('.acq-lab');
  await expect(lab.locator('.acq-price')).toBeVisible();
  return lab;
}
test('the private rate editor stays folded, responds before blur and resets the base price',async({page},info)=>{
  const lab=await openLab(page,'finland');
  const menu=lab.getByRole('combobox',{name:'Project scenario'}),price=lab.locator('.acq-price');
  await menu.selectOption('floor');
  await expect(price).toContainText('116,324');
  const editor=lab.locator('.acq-return-settings'),rate=editor.getByRole('spinbutton');
  await expect(rate).toBeHidden();
  await editor.locator('summary').click();
  await rate.fill('7.25');
  await expect(rate).toBeFocused();
  await expect(lab.locator('.acq-route-audit')).toContainText('7.25%');
  const low=await price.innerText();
  await rate.fill('10.25');
  await expect(rate).toBeFocused();
  await expect(price).not.toHaveText(low);
  const num=s=>Number(s.replace(/[^0-9]/g,''));
  expect(num(await price.innerText())).toBeLessThan(num(low));
  const event=page.waitForEvent('download');
  await lab.getByRole('button',{name:'Save this calculation'}).click();
  const saved=JSON.parse(await readFile(await (await event).path(),'utf8'));
  expect(saved.input.targetReturn).toBe(.1025);
  expect(saved.reviewId).toBe('floor');
  for (const cases of [saved.referenceInputs, saved.result.referenceCases]) {
    expect(cases.map(c=>c.key)).toEqual(['base','favourable']);
  }
  expect(JSON.stringify(saved)).not.toMatch(/cautious|bearHoldIRR|hourly-stress/);
  await rate.fill('101');
  await expect(lab.getByRole('alert')).toBeVisible();
  await expect(price).toHaveCount(0);
  await rate.fill('60');
  await expect(price).toContainText('No positive price');
  await rate.clear();
  await expect(price).toContainText('116,324');
  await rate.fill('8');
  await expect(price).toContainText('152,868');
  await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
  await expect(editor.locator('summary')).toContainText('8%');
  await editor.locator('summary').click();
  await expect(rate).toHaveValue('8');
  await editor.getByRole('button',{name:'恢复默认'}).click();
  await expect(price).toContainText('116,324');
  await expect(lab.locator('.acq-lab-output .acq-evidence')).toContainText('39.98%');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
  await lab.locator('.acq-lab-output').screenshot({path:info.outputPath('price-review-zh.png')});
  await menuFor(lab).selectOption('hourly');
  await expect(price).toContainText('24,129');
  await expect(menuFor(lab).locator('option[value*="stress"], option[value="no-reserves"], option[value="merchant-only"]')).toHaveCount(0);
  await expect(lab.locator('[data-price-case="cautious"]')).toHaveCount(0);
  await expect(lab.locator('[data-price-case="base"]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.acq-return-settings input')).toHaveValue('');
});
const menuFor=lab=>lab.locator('.acq-review-select select');

for(const [market,key,price,held] of [
  ['italy','south','No positive price','9.42%'],
  ['western-australia','fixed','343,318','13.32%'],
  ['germany','toll-160000-5','7,849','9.53%']
])test('switching an RTB case preserves the asking price in '+market,async({page})=>{
  const lab=await openLab(page,market);
  const original=await lab.locator('.acq-price').innerText();
  await menuFor(lab).selectOption(key);
  await expect(lab.locator('.acq-price')).toContainText(price);
  await expect(lab.locator('.acq-route-audit')).toContainText(held);
  const ask=lab.getByRole('spinbutton',{name:'Seller asking price / MW (optional)'});
  await ask.fill('50000');await ask.blur();
  const irr=await lab.locator('.acq-at-price>p').innerText();
  await lab.locator('.acq-return-settings summary').click();
  await lab.locator('.acq-return-settings input').fill('6');
  await expect(lab.locator('.acq-at-price>p')).toHaveText(irr);
  await expect(lab.locator('.acq-price')).not.toContainText(price);
  await lab.locator('.acq-return-settings input').clear();
  await menuFor(lab).selectOption('');
  await expect(lab.locator('.acq-price')).toHaveText(original);
  await expect(ask).toHaveValue('50000');
  await lab.getByRole('combobox',{name:'Acquisition stage',exact:true}).selectOption('operating');
  await expect(menuFor(lab)).toHaveCount(0);
  await expect(lab.locator('.acq-route-line[data-route]')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
});
