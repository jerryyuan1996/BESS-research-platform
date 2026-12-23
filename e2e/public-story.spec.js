import {test,expect} from '@playwright/test';
import {PUBLIC_CATALOG,PUBLIC_MARKET_IDS,PUBLIC_VERSION} from '../src/experience/story/public/catalog.js';
import {SYSTEMS} from '../src/experience/story/public/marketLogicContent.js';
import {loadPublicContent} from '../src/experience/story/public/content.js';
import {expectCompleteHistory,historySlugs} from './helpers/research-history.js';
import {expectInvestorLayout,expectCountryOverview} from './helpers/investor-rollout.js';
import {localAssets,switchMarket,visitMarket} from './helpers/market-reader.js';
const investors=['infraFund'];
test.beforeEach(async({page,baseURL})=>{await localAssets(page,baseURL);});

function coverage(){for(const id of PUBLIC_MARKET_IDS)test(id+' · fund research in both languages',async({page},info)=>{
  const slug=historySlugs[id];
  test.setTimeout(180000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(investor=>localStorage.setItem('hub_lens',investor),investors[0]);
  await visitMarket(page,slug,'en');
  const documentStart=await page.evaluate(()=>performance.timeOrigin);
  for(const locale of ['en','zh']){
    let expectedOverview,expectedMechanism;
    for(const investor of investors){
      if(locale==='zh')await page.locator('.ix-header .ix-language').click();
      await expect(page.locator('html')).toHaveAttribute('lang',locale==='en'?'en':'zh-CN');
      await expectInvestorLayout(page,id,locale);
      const overview=page.locator('#overview[data-public-market]'),trigger=page.locator('.public-story-trigger');
      await expect(trigger).toBeVisible();await expect(overview).toHaveAttribute('data-version',PUBLIC_VERSION);
      {
        await expect(overview.locator('.market-overview-map')).toHaveAttribute('aria-busy','false');
        await expect(overview.locator('.geo-map-pane svg')).toBeVisible();
      }
      const profile=page.getByRole('combobox',{name:locale==='en'?'Investor profile':'投资者类型',exact:true});
  await expect(profile).toHaveCount(0);
  await expect(page.locator('#investment-options[data-investor=infraFund]')).toBeVisible();
      const context=page.locator('.market-overview-context');
      await expect(context).toHaveAttribute('aria-busy','false');
      await expect(context.locator('.market-context-card')).toBeVisible();
      const narrative=overview.locator('.public-core-storyline');
      await expect(narrative).toHaveAttribute('aria-busy','false');
      const [bound,card]=await overview.evaluate(section =>
        ['.public-story-trigger', '.market-overview-context']
          .map(selector => section.querySelector(selector).getBoundingClientRect().toJSON()));
      expect(bound.y).toBeGreaterThanOrEqual(card.y+card.height);
      expect(bound.y-card.y-card.height).toBeLessThanOrEqual(await overview.evaluate(el=>parseFloat(getComputedStyle(el).rowGap)+2));
      expect(Math.abs(card.x-bound.x)).toBeLessThan(2);
      await expect(narrative).toHaveAttribute('data-storyline-market',id);
      await expect(narrative.locator('h3')).not.toBeEmpty();
      await expect(overview.locator('.public-history,.public-logic,.public-condition')).toHaveCount(0);
      await expect(overview.locator('[data-date-kind=g1]')).toHaveCount(0);
      await expect(overview.locator('[data-date-kind=source-check]')).toHaveCount(0);
      const order=await page.locator('#investment-options, #overview, #bankable, #revenue, #downside').evaluateAll(nodes=>nodes.map(el=>el.id));
      expect(order).toEqual(['investment-options','overview','bankable','downside']);
      const summary=await overview.locator('.market-overview-story').innerText();if(expectedOverview)expect(summary).toBe(expectedOverview);else expectedOverview=summary;
      await trigger.click();const dialog=page.locator('.public-story-dialog');await expect(dialog).toBeVisible();await expect(dialog.locator('[data-chapter=history].public-chapter')).toBeVisible();
      await expect(dialog).toHaveAttribute('data-market',id);await expect(dialog).toHaveAttribute('lang',locale);
      await expectCompleteHistory(page,id,locale);
      await expect(dialog.locator('.public-source-check-note')).toHaveCount((await loadPublicContent(id)).latestCheckedOn?1:0);
      if(investor==='infraFund')await expectCountryOverview(page,id,locale);
      await dialog.locator('.public-story-nav button[data-chapter=mechanism]').click();await expect(dialog.locator('.market-logic')).toBeVisible();
      const text=await dialog.locator('.public-chapter').innerText();if(expectedMechanism)expect(text).toBe(expectedMechanism);else expectedMechanism=text;
      await expect(dialog.locator('.market-logic')).toHaveAttribute('data-market',id);
      await dialog.locator('[data-logic-step="2"]').click();await expect(dialog.locator('.il-takeaway')).not.toBeEmpty();
      await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
    }
  }
  expect(await page.evaluate(()=>performance.timeOrigin)).toBe(documentStart);
  expect(errors).toEqual([]);
});}
test.describe('desktop and phone matrix',coverage);
test.describe('iPad touch matrix',()=>{
  test.use({viewport:{width:820,height:1180},hasTouch:true});
  test.beforeEach(({},info)=>{test.skip(info.project.name==='mobile','iPad is exercised once by the desktop project');});
  coverage();
});

test('keyboard, history, language, deep links and repeated opening preserve the reading place',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/markets/nem');
  await expect(page.locator('.market-overview-context')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('.market-overview-map')).toHaveAttribute('aria-busy','false');
  const trigger=page.locator('.public-story-trigger');await trigger.waitFor();await trigger.focus();
  await trigger.evaluate(node=>window.scrollTo({top:window.scrollY+node.getBoundingClientRect().top-120,behavior:'instant'}));
  const scroll=await page.evaluate(()=>scrollY);expect(scroll).toBeGreaterThan(100);await page.keyboard.press('Enter');
  const dialog=page.locator('.public-story-dialog');await expect(dialog.getByRole('button',{name:'Close market background'})).toBeFocused();
  await dialog.locator('.public-story-nav button[data-chapter=system]').click();await expect(dialog.locator('.market-logic')).toBeVisible();
  await dialog.locator('.public-story-nav button[data-chapter=mechanism]').click();await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','mechanism');
  await page.goBack();await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','system');
  await page.goForward();await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','mechanism');
  await dialog.getByRole('button',{name:'Switch to Chinese'}).click();await expect(dialog).toHaveAttribute('lang','zh');await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','mechanism');
  const deep=page.url();expect(deep).toContain('public-zh-'+PUBLIC_VERSION.replace('.','-')+'-mechanism');await page.reload();await expect(page.locator('.public-story-dialog')).toHaveAttribute('lang','zh');await expect(page.locator('.public-chapter')).toHaveAttribute('data-chapter','mechanism');
  await page.keyboard.press('Escape');await expect(page.locator('.public-story-dialog')).toHaveCount(0);
  // Translation changes the narrative height; restore the visible entrance
  // rather than an obsolete pixel offset or the top of the market page.
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(100);
  await expect(page.locator('.public-story-trigger')).toBeInViewport();
  await expect(page.locator('.public-story-trigger')).toBeFocused();
  await page.goBack();await expect(page.locator('.public-story-dialog')).toBeVisible();
  await page.keyboard.press('Escape');await page.locator('.public-story-trigger').click();await expect(page.locator('.public-story-dialog')).toBeVisible();
});

test('content and scene failures expose readable fallback and working retry',async({page})=>{
  let failContent=true;await page.route(/\/assets\/public-content-nem-.*\.js/,r=>failContent?r.abort():r.continue());
  await page.goto('/markets/nem');await page.locator('.public-story-trigger').click();
  const dialog=page.locator('.public-story-dialog');await expect(dialog.getByRole('button',{name:'Retry chapter'})).toBeVisible();await expect(dialog).toContainText(PUBLIC_CATALOG.nem.history[0]);
  failContent=false;await dialog.getByRole('button',{name:'Retry chapter'}).click();await expect(page.locator('.public-chapter')).toHaveAttribute('data-chapter','history');
  let failScene=true;await page.route(/\/assets\/public-marketLogic-.*\.js/,r=>failScene?r.abort():r.continue());
  await page.locator('.public-story-nav button[data-chapter=system]').click();await expect(page.getByRole('button',{name:'Retry chapter'})).toBeVisible();
  failScene=false;await page.getByRole('button',{name:'Retry chapter'}).click();await expect(page.locator('.market-logic')).toBeVisible();
});

test('a failed modal module retries from the intact public summary',async({page})=>{
  const pack=/\/assets\/public-pack-.*\.js/;
  await page.goto('/markets/nem');
  const narrative=page.locator('.public-core-storyline');await expect(narrative).toHaveAttribute('aria-busy','false');
  await page.route(pack,r=>r.abort());
  const summary=await narrative.textContent();await page.locator('.public-story-trigger').click();
  await expect(page.locator('.public-story-trigger')).toHaveAttribute('data-load-failed','true');await expect(narrative).toHaveText(summary);
  await page.unroute(pack);
  // Recovery changes history and then reloads the document.
  await Promise.all([
    page.waitForEvent('load',{timeout:15000}),
    page.locator('.public-story-trigger').click(),
  ]);
  expect(await page.evaluate(()=>performance.getEntriesByType('navigation')[0].type)).toBe('reload');
  await expect(page).toHaveURL(url=>url.pathname==='/markets/nem' && url.searchParams.get('chapter')==='history');
  await expect(page.locator('.public-chapter')).toHaveAttribute('data-chapter','history');
});

test('Japan region switching keeps the edition and chapter while changing local evidence',async({page})=>{
  await page.goto('/markets/japan-tokyo');await page.locator('.public-story-trigger').click();
  await page.locator('.public-story-nav button[data-chapter=system]').click();
  for(const id of ['jp_kyushu','jp_hokkaido','jp_tokyo']){
    await page.locator('.public-story-tools select').selectOption(id);
    const dialog=page.locator('.public-story-dialog');await expect(dialog).toHaveAttribute('data-market',id);await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','system');await expect(dialog.locator('.market-logic')).toHaveAttribute('data-market',id);
    await expect(dialog).toContainText(SYSTEMS[id].steps[0].body[0]);
    await dialog.locator('.public-story-nav button[data-chapter=research]').click();
    const data=await loadPublicContent(id);
    for(const group of data.sourceGroups){
      const rendered=dialog.locator(`.public-source-group[data-source-scope=${group.id}]`);
      await expect(rendered.locator('h4')).toHaveText(group.title[0]);
      expect((await rendered.locator('[data-source-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.sourceId))).sort()).toEqual([...group.ids].sort());
    }
    expect((await dialog.locator('.public-chapter-sources [data-source-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.sourceId))).sort()).toEqual(Object.keys(data.sources).sort());
    await dialog.locator('.public-story-nav button[data-chapter=system]').click();
  }
});

test('the first screen fetches no complete narrative or SVG; subsequent chapters reuse the successful modules',async({page})=>{
  const fetched=[];page.on('request',r=>fetched.push(r.url()));
  await page.goto('/markets/nem');await page.locator('.public-story-trigger').waitFor();expect(fetched.some(s=>/public-(?:content-|scene-|sequence-|chapter-|pack-)|story-geometry-/.test(s))).toBe(false);
  await page.locator('.public-story-trigger').click();await page.locator('.public-chapter').waitFor();expect(fetched.some(s=>/public-content-nem-/.test(s))).toBe(true);expect(fetched.some(s=>/public-scene-|public-sequence-|story-geometry-/.test(s))).toBe(false);
  await page.locator('.public-story-nav button[data-chapter=mechanism]').click();await page.locator('.market-logic').waitFor();
  await page.waitForLoadState('networkidle');const count=fetched.length;await page.locator('.public-story-nav button[data-chapter=system]').click();await page.locator('.market-logic').waitFor();await page.waitForLoadState('networkidle');expect(fetched.length).toBe(count);
});

test('source dates remain visible while internal approval events stay out of reader-facing content',async({page})=>{
  await page.goto('/markets/ercot?view=story&chapter=history&shot=public-en-2026-11-06-1-history');
  let dialog=page.locator('.public-story-dialog');await expect(dialog).toHaveAttribute('data-version',PUBLIC_VERSION);
  await expect(dialog.locator('.public-source-check-note')).toContainText('2026-11-02');
  await expect(dialog.locator('.public-source-check-note')).toContainText('Sources last checked');
  await expect(dialog).toContainText('Showing the current edition');
  await dialog.locator('.public-story-nav button[data-chapter=research]').click();
  await expect(dialog.locator('[data-date-kind=g1]')).toHaveCount(0);
  await expect(dialog.locator('[data-date-kind=source-check]')).toContainText('2026-11-02');
  await expect(dialog.locator('[data-date-kind=g2]')).toHaveCount(0);
  await page.goto('/markets/finland');await page.locator('.public-story-trigger').click();dialog=page.locator('.public-story-dialog');
  await dialog.locator('.public-story-nav button[data-chapter=research]').click();
  await expect(dialog.locator('[data-date-kind=g1]')).toHaveCount(0);
  await expect(dialog.locator('[data-date-kind=supplement]')).toHaveCount(0);
});

test.describe('touch panning',()=>{
  test.use({hasTouch:true});
  test('the phone and iPad scene fits its column and leaves annotations reachable by touch',async({page},info)=>{
    await page.setViewportSize(info.project.name==='mobile'?{width:390,height:844}:{width:820,height:1180});
    await page.goto('/markets/nem');await page.locator('.public-story-trigger').tap();
    await page.locator('.public-story-nav button[data-chapter=mechanism]').tap();
    const view=page.locator('.il-illustration');await view.waitFor();await view.scrollIntoViewIfNeeded();
    expect(await view.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await page.locator('[data-logic-step="2"]').tap();await page.locator('.il-condition').tap();
    await expect(page.locator('.il-condition')).toHaveAttribute('aria-pressed','true');
    await page.screenshot({path:info.outputPath('touch-annotation.png')});
  });
});

// Keep one continuous visit to all markets per language. Each locale gets its
// own browser context instead of keeping both sets of maps and dialogs alive.
for (const locale of ['en','zh']) test(`all registered markets expose clean reader copy and same-market research links (${locale})`,async({page})=>{
  test.setTimeout(240000);
  const [firstSlug]=Object.values(historySlugs);
  const internal=/G-[12]|sign.off|签核|公共(?:逻辑|解读|迁移|重组)待确认|(?:public|relocation|interpretation) review pending|current review draft|no new Jerry/i;
  await visitMarket(page,firstSlug,locale);
  const documentStart=await page.evaluate(()=>performance.timeOrigin);
  for(const [id,slug] of Object.entries(historySlugs)){
    if(slug!==firstSlug)await switchMarket(page,slug);
    const overview=page.locator('#overview');
    await expect(overview).toHaveAttribute('data-public-market',id);
    await expect(overview.locator('.public-core-storyline')).toHaveAttribute('aria-busy','false');
    await expect(page.locator('.public-story-trigger')).toBeVisible();
    expect(await overview.innerText(),id+'/'+locale+' overview').not.toMatch(internal);
    await page.locator('.public-story-trigger').click();
    const dialog=page.locator('.public-story-dialog');
    await expect(dialog).toHaveAttribute('data-market',id);
    await expect(dialog).toHaveAttribute('lang',locale);
    await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter','history');
    for(const chapter of ['research','history']){
      await dialog.locator('.public-story-nav button[data-chapter='+chapter+']').click();
      await expect(dialog.locator('.public-chapter')).toHaveAttribute('data-chapter',chapter);
      expect(await dialog.innerText(),id+'/'+locale+'/'+chapter).not.toMatch(internal);
      await expect(dialog.locator('a[href*="github.com/jerryyuan1996/BESS-research-platform"]')).toHaveCount(0);
      await expect(dialog.locator('a[href="/markets/'+slug+'#sources"]').first()).toBeAttached();
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.public-story-trigger')).toBeFocused();
  }
  expect(await page.evaluate(()=>performance.timeOrigin)).toBe(documentStart);
});
