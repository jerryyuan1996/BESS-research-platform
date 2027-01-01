import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const button=(page,name)=>page.getByRole('button',{name,exact:true});
async function save(page,name) {
  const download=page.waitForEvent('download');
  await button(page,name).click();
  return JSON.parse(await readFile(await (await download).path(),'utf8'));
}

test('personal scenarios isolate both panels across language, market, copy and reset',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/investment-lab?market=fi');
  const scenario=page.getByRole('combobox',{name:'Personal scenario'});
  const price=page.getByRole('spinbutton',{name:'Seller asking price / MW (optional)'});
  const income=page.getByRole('spinbutton',{name:'Fixed annual contract income / MW'});
  const source=page.getByRole('textbox',{name:'Source document / assumption reference'});
  const a=await scenario.inputValue();
  await price.fill('45000');await price.blur();
  await source.fill('synthetic-input-A');await source.blur();
  await income.fill('50000');await income.blur();
  await page.getByText('Reference construction-cost comparison',{exact:true}).click();
  await page.getByText('Project evidence · 10 unresolved',{exact:true}).click();
  await page.getByRole('combobox',{name:'Connection rights, capacity and timing',exact:true}).selectOption('provided');
  const ref=page.getByRole('textbox',{name:'Connection rights, capacity and timing reference or reason'});
  await ref.fill('synthetic-evidence-A');await ref.blur();
  const savedA=await save(page,'Save personal scenario');
  expect(savedA.inputs.evidence.connection.status).toBe('provided');
  await button(page,'Copy economic assumptions only').click();
  expect(await scenario.inputValue()).not.toBe(a);
  await expect(price).toHaveValue('');
  await expect(source).toHaveValue('');
  await expect(income).toHaveValue('50000');
  await expect(page.getByText('Project evidence · 10 unresolved',{exact:true})).toBeVisible();
  await income.fill('40000');await income.blur();
  await button(page,'New blank scenario').click();
  await expect(income).toHaveValue('');
  await expect(page.getByText('Project evidence · 10 unresolved',{exact:true})).toBeVisible();
  await scenario.selectOption(a);
  await button(page,'Switch to Chinese').click();
  await expect(page.getByRole('spinbutton',{name:'卖方报价／MW（选填）'})).toHaveValue('45000');
  await button(page,'切换到英文').click();
  await page.locator('.lab-card').getByRole('button',{name:/ DE$/}).click();
  await expect(price).toHaveValue('');
  await page.locator('.lab-card').getByRole('button',{name:/ FI$/}).click();
  await expect(scenario).toHaveValue(a);
  await expect(income).toHaveValue('50000');
  await expect(source).toHaveValue('synthetic-input-A');
  await expect(page.getByText('Project evidence · 9 unresolved',{exact:true})).toBeVisible();
  expect((await save(page,'Save personal scenario')).inputs).toEqual(savedA.inputs);
  page.once('dialog',dialog=>dialog.accept());
  await button(page,'Clear current scenario').click();
  await expect(price).toHaveValue('');
  await expect(page.getByText('Project evidence · 10 unresolved',{exact:true})).toBeVisible();
  expect(page.url()).not.toMatch(/45000|synthetic/);
  expect(errors).toEqual([]);
});

test('a failed acquisition can be saved and reopened locally with its unresolved inputs',async({page})=>{
  await page.goto('/investment-lab?market=fi');
  const life=page.getByRole('spinbutton',{name:'Total operating life from commissioning (years)'});
  await life.fill('3');await life.blur();
  const saved=await save(page,'Save this calculation');
  expect(saved.result.pricePerMW).toBeNull();
  expect(saved.personalScenario.outcome.status).toBe('constraint-conflict');
  expect(saved.personalScenario.outcome.missing).toContain('remaining life beyond planned sale');
  await button(page,'New blank scenario').click();
  await expect(life).toHaveValue('');
  await page.locator('.lab-card input[type=file]').setInputFiles({
    name:'anonymous.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved)),
  });
  await expect(life).toHaveValue('3');
  await expect(page.getByText('Check conflicting assumptions before pricing.')).toBeVisible();
  await life.clear();await life.blur();
  await page.locator('.acq-return-settings > summary').click();
  await page.getByRole('spinbutton',{name:'Your target annual return (%)'}).fill('60');
  const unpriced=await save(page,'Save this calculation');
  expect(unpriced.result.pricePerMW).toBeNull();
  expect(unpriced.personalScenario.outcome.status).toBe('no-positive-price');
  expect(unpriced.personalScenario.outcome.costGapPVPerMW).toBeGreaterThan(0);
});
