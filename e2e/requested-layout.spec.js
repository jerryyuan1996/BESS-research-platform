import { test,expect } from '@playwright/test';
test('the matrix fills its panel above the compact market card and uses raw IRR',async({page},info)=>{
  await page.goto('/returns');
  const chart=page.locator('.ix-matrix-svg'),card=page.locator('.ix-matrix-detail');
  await expect(chart).toContainText('All-equity IRR (%)');
  await expect(chart).not.toContainText('TARGET MARGIN');
  const a=await chart.boundingBox(),b=await card.boundingBox();
  expect(b.y).toBeGreaterThan(a.y+a.height-2);
  if(info.project.name==='desktop')expect(a.width/b.width).toBeGreaterThan(.95);
  await expect(chart).toHaveAttribute('data-axis','fixed');
  await expect(page.locator('.entry-range, .entry-axes, .entry-presets, .ix-basis-switch')).toHaveCount(0);
  await page.locator('.ix-matrix-panel').screenshot({path:info.outputPath('matrix-irr.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)).toBe(false);
});
test('downside shows local commercial risks without forecasts just before sources',async({page})=>{
  await page.goto('/markets/western-australia');
  await expect(page.locator('#downside li')).toHaveCount(3);
  await expect(page.locator('#downside')).toContainText('capacity credits');
  await expect(page.locator('#downside')).not.toContainText(/\d|%|DSCR|IRR/);
  await expect(page.locator('#downside')).not.toContainText(/probab|概率/i);
  expect(await page.locator('#downside').evaluate(e=>e.nextElementSibling.id)).toBe('sources');
});
test('execution starts with six compact stages and keeps the selected plan across languages',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/markets/germany');
  const layout=page.locator('.ix-execution-layout'),stages=page.locator('#execution .ix-steps details');
  await expect(layout).toHaveAttribute('data-plan','standard');
  const conventional=await page.locator('.ix-plan-heading').innerText();
  await expect(stages).toHaveCount(6);
  await expect(page.locator('#execution .ix-steps details[open], .ix-later-cash, .ix-construction-cash, #execution .ix-monthly-cash')).toHaveCount(0);
  await stages.first().locator('summary').click();
  await expect(stages.first().locator('.ix-step-owner')).toBeVisible();
  await page.locator('.ix-timetable-plan[data-plan="alternative"]').click();
  await expect(layout).toHaveAttribute('data-plan','alternative');
  await expect(stages).toHaveCount(6);
  expect(await page.locator('.ix-plan-heading').innerText()).not.toBe(conventional);
  await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
  await expect(page.locator('.ix-timetable-plan[data-plan="alternative"]')).toHaveAttribute('aria-pressed','true');
  await expect(layout).toHaveAttribute('data-plan','alternative');
  await page.locator('.ix-execution-layout').screenshot({path:info.outputPath('execution-compact-zh.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)).toBe(false);
  expect(errors).toEqual([]);
});
test('research opens in a closeable modal and returns focus and scroll to the judgment',async({page},info)=>{
  await page.addInitScript(()=>localStorage.setItem('hub_lens','developer'));
  await page.goto('/markets/italy');
  await expect(page.locator('.market-overview-context')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('.market-overview-map')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('.public-core-storyline')).toHaveAttribute('aria-busy','false');
  const trigger=page.locator('.public-story-trigger');await trigger.scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);
  await trigger.click();
  const dialog=page.locator('.public-story-dialog');
  await expect(dialog).toBeVisible();
  await dialog.locator('.public-research-button').click();
  await expect(dialog.locator('.ix-research-summary')).toHaveAttribute('aria-busy','false');
  await dialog.screenshot({path:info.outputPath('research-dialog.png')});
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await trigger.click();await page.getByRole('button',{name:'Close market background',exact:true}).click();
  await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
});

test('a retired public Decision link returns to the main case and revenue previews remain exclusive',async({page})=>{
  await page.goto('/markets/poland?view=story&chapter=investment&shot=public-en-2026-11-14-1-investment');
  await expect(page).toHaveURL(/\/markets\/poland#investment-options$/);
  await expect(page.locator('.public-story-dialog')).toHaveCount(0);
  await expect(page.locator('#investment-options')).toBeVisible();
  await expect(page.locator('#overview [href*="contract=guarantee"]').first()).toBeVisible();
  const cards=page.locator('#revenue-drivers > details > summary');
  await expect(cards).toHaveCount(4);
  if(page.viewportSize().width>800){
    const [a,b,c,d]=await cards.evaluateAll(items=>items.map(n=>[n.offsetLeft,n.offsetTop]));
    expect(a[1]).toBe(b[1]);expect(c[1]).toBe(d[1]);expect(a[0]).toBe(c[0]);expect(b[0]).toBe(d[0]);
    expect(b[0]).toBeGreaterThan(a[0]);expect(c[1]).toBeGreaterThan(a[1]);
  }
  await cards.first().click();
  await expect(page.locator('#revenue-capacity .market-revenue-body')).toHaveAttribute('aria-busy','false');
  await cards.nth(1).click();
  const current=page.locator('#revenue-drivers > details[open]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('id','revenue-energy');
  await page.goBack();
  await expect(current).toHaveAttribute('id','revenue-capacity');
  await current.locator('.revenue-return').click();
  await expect(current).toHaveCount(0);
  await expect(cards.first()).toBeFocused();
});
