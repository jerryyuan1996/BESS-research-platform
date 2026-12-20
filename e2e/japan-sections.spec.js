import { test, expect } from '@playwright/test';

const REGIONS = [['tokyo','Tokyo','东京'],['kyushu','Kyushu','九州'],['hokkaido','Hokkaido','北海道']];
test.beforeEach(async ({page})=>{
  await page.route(/^https:\/\//,route=>route.abort());
});

for(const [region,en,zh] of REGIONS){
  const base='/markets/japan-'+region;
 test(`${region} retains regional context in the fund page and in both languages`,async({page})=>{
    await page.goto(base);
    for(const title of [en,zh]){
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('#investment-options[data-investor=infraFund]')).toBeVisible();
      const fees=page.locator('#capital-at-risk');
      await expect(fees).toHaveCount(0);
      await expect(page.locator('a[href="#capital-at-risk"]')).toHaveCount(0);
      await expect(page.locator('.ix-research-inner,.tab-btn')).toHaveCount(0);
      if(title===en)await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
    }
    await page.goto(base+'/case');
    await expect(page.locator('h1')).toHaveText('页面不存在');
 });
}

test('a late Kyushu excerpt cannot rebind the newer Tokyo page',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  let dashboardUrl,release,arrived;
  page.on('request',request=>{
    if(/\/assets\/market-jp-[^/]+\.js$/.test(request.url()))dashboardUrl=request.url();
  });
  const held=new Promise(resolve=>{release=resolve;});
  const blocked=new Promise(resolve=>{arrived=resolve;});
  await page.route(/\/assets\/section-jp-pipeline-/,async route=>{
    arrived();await held;await route.continue();
  });
  const research=chapter=>page.locator(`main .ix-research-context[data-research-chapter="${chapter}"]`);
  await page.goto('/markets/japan-kyushu');
  const old=research('execution');
  await old.locator(':scope > summary').click();
  await blocked;
  const oldBody=await old.locator('.ix-research-context-body').elementHandle();
  try {
    /* Use the actual SPA control: a full navigation would discard the stale
       module and conceal this shared-engine race. */
    await page.getByRole('combobox',{name:'Switch market',exact:true}).selectOption('japan-tokyo');
    await expect(page).toHaveURL(/\/markets\/japan-tokyo$/);
    const current=research('bankable');
    await current.locator(':scope > summary').click();
    const body=current.locator('.ix-research-context-body');
    await expect(body).toHaveAttribute('aria-busy','false');
    await expect(body.locator('.ix-research-card[open] .ix-research-card-body')).not.toBeEmpty();
    const text=await body.innerText();
    expect(dashboardUrl).toBeTruthy();
    const currentRegion=()=>page.evaluate(async url=>(await import(url)).state.region,dashboardUrl);
    expect(await currentRegion()).toBe('tokyo');

    const response=page.waitForResponse(/\/assets\/section-jp-pipeline-/);
    release();await (await response).finished();
    /* Wait for the removed body's actual continuation, not an arbitrary delay. */
    await expect.poll(()=>oldBody.evaluate(node=>node.getAttribute('aria-busy'))).toBe('false');
    expect(await oldBody.evaluate(node=>node.isConnected)).toBe(false);
    expect(await currentRegion()).toBe('tokyo');
    expect(await body.innerText()).toBe(text);
    await expect(page.getByRole('combobox',{name:'Switch market',exact:true})).toHaveValue('japan-tokyo');
    expect(errors).toEqual([]);
  } finally { release();await oldBody.dispose(); }
});
