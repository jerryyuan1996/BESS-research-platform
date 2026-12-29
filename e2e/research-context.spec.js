/* Research in context, as a reader meets it: one closed "research behind this
   section" under each chapter of a placed market's page and under two chapters
   of its market-background reading. Nothing is fetched until one is opened;
   then the cards are the research's own, drawn by the market's own engine.
   Which card sits under which chapter is held by tests/research-map.test.js. */
import {test,expect} from '@playwright/test';
import {picksFor} from '../src/experience/researchMap.js';

test.beforeEach(async({page})=>{await page.route(/^https:\/\//,r=>r.abort());});

const PAGE_CHAPTERS=['bankable','execution','sources'];
async function visit(page,slug,locale='en'){
  await page.goto('/');await page.evaluate(locale=>sessionStorage.setItem('hub_lang',locale),locale);
  await page.goto('/markets/'+slug);await expect(page.locator('#sources')).toBeVisible();
  await expect(page.locator('#revenue-drivers')).toBeVisible();
  await expect(page.locator('.market-overview-map')).toHaveAttribute('aria-busy','false');
}
const disclosure=(scope,chapter,slot)=>scope.locator(`.ix-research-context[data-research-chapter="${chapter}"]`+(slot?`[data-research-slot=${slot}]`:':not([data-research-slot])'));
/* A reader reaches research the way the page offers it: by first opening
   whatever closed section holds it, outermost first. The downside chapter is
   one such fold, closed until the reader asks for it, and its research sits at
   the end of it; a mechanism explainer works the same way. */
async function reveal(panel){
  const closed=panel.locator('xpath=ancestor::details[not(@open)]');
  for(let depth=await closed.count();depth>0;depth--)await closed.first().locator(':scope > summary').click();
  await expect(closed).toHaveCount(0);
}

test('every chapter of the NEM page carries its research, closed, and opening one fetches only what it shows',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const fetched=[];page.on('request',r=>fetched.push(r.url()));
  await visit(page,'nem');
  const all=page.locator('main .ix-research-context');
  expect(await all.evaluateAll(nodes=>nodes.map(n=>n.dataset.researchChapter))).toEqual(PAGE_CHAPTERS);
  expect(await all.evaluateAll(nodes=>nodes.some(n=>n.open))).toBe(false);
  expect(fetched.filter(url=>/\/assets\/research-context-/.test(url))).toEqual([]);

  const before=fetched.length;
  const bankable=disclosure(page,'bankable');
  await bankable.locator('summary').first().click();
  const body=bankable.locator('.ix-research-context-body');
  await expect(body).toHaveAttribute('aria-busy','false');
  await expect(body.locator('.ix-research-kind')).toContainText('Research excerpt');
  /* The sections asked for, and no others. */
  const picks=picksFor('nem','bankable');
  expect(await body.locator('.ix-research-group').evaluateAll(nodes=>nodes.map(n=>n.dataset.researchSection))).toEqual(picks.map(pick=>pick.section));
  const sections=fetched.slice(before).map(url=>/section-nem-([a-z]+)-/.exec(url)?.[1]).filter(Boolean);
  expect(sections.filter(name=>['capacity','energy','services','grid','story','pipeline','duration'].includes(name))).toEqual([]);
  /* One card opens with the disclosure; the rest wait, and draw when opened. */
  const cards=body.locator('.ix-research-card');
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
  expect(await cards.evaluateAll(nodes=>nodes.filter(n=>n.open).length)).toBe(1);
  const closed=cards.nth(await cards.evaluateAll(nodes=>nodes.findIndex(n=>!n.open)));
  await expect(closed.locator('.ix-research-card-body')).toBeEmpty();
  await closed.locator('summary').click();
  await expect(closed.locator('.ix-research-card-body')).not.toBeEmpty();
  /* The heading is the line the reader pressed, not repeated inside the card. */
  await expect(closed.locator('.ix-research-card-body > .card > h3')).toHaveCount(0);
  await expect(body.locator('.ix-research-tab-link')).toHaveCount(0);
  const count=fetched.length;
  await bankable.locator('summary').first().click();await bankable.locator('summary').first().click();
  await expect(body.locator('.ix-research-kind')).toBeVisible();
  expect(fetched.length,'reopening fetches nothing').toBe(count);
  await expect(page).toHaveURL(/\/markets\/nem$/);
  expect(errors).toEqual([]);
});

test('revenue research has one shared reader instead of repeated mechanism disclosures',async({page})=>{
  await visit(page,'nem');
  await expect(page.locator('#revenue-drivers .ix-research-context')).toHaveCount(0);
  const chapters=page.locator('#revenue-drivers > details');
  await expect(chapters).toHaveCount(4);
  await chapters.first().locator(':scope > summary').click();
  await expect(chapters.first().locator('.market-revenue-body')).toHaveAttribute('aria-busy','false');
  await expect(chapters.first().locator('.market-revenue-decision .why')).toBeVisible();
  /* Nothing in an opened panel reaches past the page. */
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
});

test('Japan shows each area its own research, in Chinese as in English',async({page})=>{
  await visit(page,'japan-kyushu','zh');
  /* Revenue chapters and contextual readers keep this allocation market. */
  await expect(disclosure(page,'revenue-drivers')).toHaveCount(0);
  await expect(page.locator('#revenue-drivers > details')).toHaveCount(4);
  await expect(page.locator('.public-core-storyline')).toHaveAttribute('data-storyline-market','jp_kyushu');
  await expect(page.locator('#downside li').first()).toBeVisible();
  const panel=disclosure(page,'bankable');
  await expect(panel.locator('summary').first()).toHaveText('本节背后的研究');
  await panel.locator('summary').first().click();
  const body=panel.locator('.ix-research-context-body');
  await expect(body).toHaveAttribute('aria-busy','false');
  await expect(body.locator('.ix-research-kind')).toContainText('研究摘录');
  expect(await body.locator('.ix-research-card').count()).toBeGreaterThan(0);
  await expect(body.locator('.ix-research-tab-link')).toHaveCount(0);
  expect(await body.innerText()).toMatch(/[一-鿿]/);
});

test('the unified reading places sources beside explanations without repeating research excerpts',async({page})=>{
 await visit(page,'nem');await page.locator('.public-story-trigger').click();const dialog=page.locator('.public-story-dialog');
 for(const chapter of ['system','mechanism']){
  await dialog.locator(`.public-story-nav button[data-chapter=${chapter}]`).click();
  await expect(dialog.locator('.market-logic')).toBeVisible();
  await expect(dialog.locator('.ix-research-context')).toHaveCount(0);
  await dialog.locator('.il-next-read .source-popup-trigger').click();await expect(page.locator('.source-popup a').first()).toBeVisible();await page.keyboard.press('Escape');
 }
 await dialog.locator('.public-research-button').click();await expect(dialog.locator('.ix-research-summary')).toHaveAttribute('aria-busy','false');
});

test('a failed research load offers a retry without replacing the chapter',async({page})=>{
  let fail=true;await page.route(/\/assets\/research-context-.*\.js/,r=>fail?r.abort():r.continue());
  await visit(page,'nem');
  const node=disclosure(page,'execution');
  await node.locator('summary').first().click();
  await expect(node.getByRole('button',{name:'Retry'})).toBeVisible();
  /* The chapter above the failed panel is untouched. */
  await expect(page.locator('#execution h2').first()).toBeVisible();
  fail=false;await node.getByRole('button',{name:'Retry'}).click();
  await expect(node.locator('.ix-research-card').first()).toBeVisible();
});


/* The full rollout is exercised through the built site in both languages and
   both configured viewports. Open every available chapter, not just the first
   dashboard, so an empty mapping or a missing adapter cannot hide behind a
   working market. */
const RESEARCH_MARKETS = [
  ['nl','netherlands'], ['gr','greece'], ['pt','portugal'], ['cl','chile'],
];
const ROLLOUT = [
  ['nem','nem'], ['jp','japan-tokyo'], ['jp','japan-kyushu'], ['jp','japan-hokkaido'],
  ['wa','western-australia'], ['gb','great-britain'], ['de','germany'],
  ['it','italy'], ['ie','ireland'], ['ro','romania'], ['pl','poland'],
  ['pjm','pjm'], ['ercot','ercot'], ['caiso','caiso'], ['fi','finland'],
  ['ca_on','ontario'], ['sa','saudi-arabia'], ['es','spain'],
  ...RESEARCH_MARKETS,
];
for (const [owner, slug] of ROLLOUT) for (const locale of ['en','zh']){
  test(`${slug} research chapters reuse public research (${locale})`, async ({page}) => {
    test.setTimeout(120000);
    const errors=[]; page.on('pageerror', error => errors.push(error.message));
    const fetched=[]; page.on('request', request => fetched.push(request.url()));
    await visit(page,slug,locale);
    expect(fetched.some(url => /\/assets\/research-context-/.test(url))).toBe(false);
    await expect(page.locator('[data-market-research="grid"]')).toHaveCount(1);
    const fourHour = RESEARCH_MARKETS.some(([id]) => id === owner);
    if (fourHour) {
      await expect(page.locator('#grid-map .geo-grid-map svg').first()).toBeVisible();
      await expect(page.locator('#bankable .ic-bankable-case')).toBeVisible();
      await expect(page.locator('#revenue-drivers .market-revenue-chapter')).toHaveCount(4);
      for (const section of ['capacity', 'energy', 'services', 'duration']) {
        const chapter = page.locator('#revenue-' + section);
        await chapter.locator(':scope > summary').click();
        const body = chapter.locator('.market-revenue-body');
        await expect(body).toHaveAttribute('aria-busy', 'false');
        await expect(body.locator('.market-revenue-decision .why')).toBeVisible();
        await expect(body.locator('[data-research-card]').first()).toBeVisible();
        await expect(body).not.toContainText(/\d%%/);
        await chapter.locator(':scope > summary').click();
      }
    }
    const panels=page.locator('main .ix-research-context');
    const expectedTargets=[...PAGE_CHAPTERS];
    expect(await panels.evaluateAll(nodes=>nodes.map(node=>node.dataset.researchChapter+
      (node.dataset.researchSlot?':'+node.dataset.researchSlot:'')).sort())).toEqual(expectedTargets.sort());
    if(owner==='sa'){
      /* Research may explain an unpriced market; it must not invent a return. */
      await expect(page.locator('#revenue')).toHaveCount(0);
      await expect(page.locator('#bankable > .ix-kpis')).toHaveCount(0);
      await expect(page.locator('#bankable > p')).toContainText(locale==='zh'?'尚无完整回报模型':'does not yet have a complete return model');
    }
    const surfaced=new Set();
    expect(await panels.evaluateAll(nodes => nodes.some(node => node.open))).toBe(false);
    await expect(page.locator('#downside details,.ix-downside-fold,#revenue')).toHaveCount(0);
    await expect(page.locator('#downside li').first()).toBeVisible();
    for (const panel of await panels.all()){
      await reveal(panel);
      await panel.locator(':scope > summary').click();
      const body=panel.locator('.ix-research-context-body');
      await expect(body).toHaveAttribute('aria-busy','false');
      await expect(body.locator('.ix-research-kind')).toContainText(locale==='zh'?'研究摘录':'Research excerpt');
      const target=await panel.evaluate(node=>({chapter:node.dataset.researchChapter,slot:node.dataset.researchSlot||null}));
      // The grid reader owns grid and connection research across both languages.
      const expectedSections=picksFor(owner,target.chapter,target.slot)
        .map(pick=>pick.section).filter(section=>section!=='entry' && section!=='grid');
      expect(await body.locator('.ix-research-group').evaluateAll(nodes=>nodes.map(node=>node.dataset.researchSection)))
        .toEqual(expectedSections);
      const cards=body.locator('.ix-research-card');
      expect(await cards.count()).toBeGreaterThan(0);
      expect(await cards.evaluateAll(nodes => nodes.filter(node => node.open).length)).toBe(1);
      await expect(body.locator('.ix-research-card[open] .ix-research-card-body').first()).not.toBeEmpty();
      if(owner==='sa' || fourHour) for(const card of await cards.all()){
        /* Check every remaining card for the new markets and the unpriced case. */
        surfaced.add(await card.evaluate(node=>node.closest('[data-research-section]').dataset.researchSection+'/'+node.dataset.researchCard));
        await card.evaluate(node=>{node.open=true;});
        await expect(card.locator('.ix-research-card-body')).not.toBeEmpty();
      }
      await expect(body.locator('.ix-research-tab-link')).toHaveCount(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
      await panel.locator(':scope > summary').click();
    }
    // Complete migrated-section coverage is asserted against original units in market-explorer.spec.js.
    /* Reuse this page and its already fetched research for the two public
       reading chapters. The separate NEM test above holds cold-load laziness;
       this matrix checks all routes without another navigation per chapter. */
    await page.locator('.public-story-trigger').click();
    const dialog=page.locator('.public-story-dialog');
    await expect(dialog).toBeVisible();
    for(const chapter of ['system','mechanism']){
      await dialog.locator(`.public-story-nav button[data-chapter=${chapter}]`).click();
      await expect(dialog.locator('.market-logic')).toBeVisible();
      await expect(dialog.locator('.ix-research-context')).toHaveCount(0);
      await expect(dialog.locator('.il-next-read .source-popup-trigger')).toBeVisible();
      expect(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1)).toBe(true);
    }
    if (owner==='wa'){
      /* Neither page nor reading may reach the confidential portfolio adapter. */
      expect(fetched.some(url => /portfolioSection|wa-portfolio/.test(url))).toBe(false);
    }
    expect(errors).toEqual([]);
  });
}


for (const locale of ['en','zh']) test(`Japan fetches only the requested sections and keeps the regional lens (${locale})`, async ({page}) => {
  for (const region of ['tokyo','kyushu','hokkaido']){
    const fetched=[]; const record=request=>fetched.push(request.url()); page.on('request',record);
    await visit(page,'japan-'+region,locale);
    await expect(page.locator('.public-core-storyline')).toHaveAttribute('aria-busy','false');
    expect(fetched.map(url=>/section-jp-([a-z]+)-/.exec(url)?.[1]).filter(Boolean).every(id=>['home','shared'].includes(id))).toBe(true);
    const panel=disclosure(page,'bankable');
    await panel.locator(':scope > summary').click();
    await expect(panel.locator('.ix-research-context-body')).toHaveAttribute('aria-busy','false');
    const sections=fetched.map(url=>/section-jp-([a-z]+)-/.exec(url)?.[1]).filter(Boolean);
    const expected=picksFor('jp','bankable').map(pick=>pick.section);
    expect([...new Set(sections)].filter(id=>id!=='shared').sort()).toEqual([...expected].sort());
    // Capacity disclosures are shared. Verify the owning regional engine
    // used to draw them as well as the visible name of the current area.
    const dashboard=fetched.find(url=>/\/assets\/market-jp-[^/]+\.js$/.test(url));
    expect(dashboard).toBeTruthy();
    expect(await page.evaluate(async url=>(await import(url)).state.region,dashboard)).toBe(region);
    await expect(page.locator('h1')).toHaveText(locale==='zh'?{tokyo:'东京',kyushu:'九州',hokkaido:'北海道'}[region]:{tokyo:'Tokyo',kyushu:'Kyushu',hokkaido:'Hokkaido'}[region]);
    page.off('request',record);
  }
});
