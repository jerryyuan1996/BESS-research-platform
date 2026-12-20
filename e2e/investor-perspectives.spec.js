import {test,expect} from '@playwright/test';
for(const old of ['developer','foreignFirstTimer','strategic','constructor']){
 test(`old preference ${old} resolves to the fund across pages`,async({page})=>{
  await page.addInitScript(lens=>localStorage.setItem('hub_lens',lens),old);
  await page.goto('/briefing');
  await expect(page.locator('.ix-featured [data-investor=infraFund]')).toBeVisible();
  await expect(page.locator('.ix-perspectives,[data-perspective],select[aria-label="Investor profile"]')).toHaveCount(0);
  await page.locator('.ix-feature-foot a').first().click();
  await expect(page.locator('#investment-options[data-investor=infraFund]')).toBeVisible();
  await page.reload();
  await expect(page.locator('#investment-options .option-irr').first()).toHaveText(/%$/);
  await expect(page.locator('#decision,#revenue')).toHaveCount(0);
  expect(await page.evaluate(()=>localStorage.getItem('hub_lens'))).toBe('infraFund');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 });
}
