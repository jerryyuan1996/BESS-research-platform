import { REVENUE_SUMMARIES } from '../src/experience/revenueSummaries.js';
import { test, expect } from '@playwright/test';
import { localAssets, visitMarket } from './helpers/market-reader.js';
import { mkdir } from 'node:fs/promises';
import { markets } from '../src/markets/registry.js';
import { readResearch } from '../scripts/research/coverage.mjs';
import { gridMapForMarket } from '../src/markets/gridMapRegistry.js';
import { loadMarketOutlook } from '../src/marketOutlook/load.js';
import { conciseResearchSpec } from '../src/markets/_shared/conciseResearch.js';
import { SITE_VALUE } from '../src/acquisition/siteValue.js';

const original = { en: await readResearch({lang:'en'}), zh: await readResearch({lang:'zh'}) };
const walk = blocks => (blocks || []).filter(Boolean).flatMap(b=>[b,...walk(b.blocks),...walk(b.cards)]);
const useful = unit => !walk(unit.blocks).some(b=>['scorecard','aug'].includes(b.t));
const labels = [['Support & adequacy','支持机制与充裕度'],['Wholesale & intraday markets','批发与日内市场'],['Balancing & reserves','平衡与备用'],['Storage duration','储能时长']];
const normalize = text => text.replace(/\s+/g,'');
for (const owner of new Set(markets.map(m=>m.manifest.dashboardId||m.manifest.id)))
  await import(`../src/markets/${owner}/gridMapData.js`);
test.beforeEach(async({page,baseURL}) => { await localAssets(page,baseURL,{allowSite:true}); });

for (const market of markets) test(`${market.manifest.id}: own narrative, decision-first chapters and concise readers`, async({page}, info) => {
  test.setTimeout(180000);
  const {id, slug, dashboardId, region} = market.manifest, owner = dashboardId || id;
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  for (const lang of ['en','zh']) {
    await visitMarket(page, slug, lang);
    const simulator = page.locator('.ix-market-controls .storage-open');
    const simulatorUrl = '/storage.html?lang=' + lang + '&market=' + id;
    await expect(simulator).toBeInViewport();
    await expect(simulator).toHaveAttribute('href', simulatorUrl);
    await expect(simulator).toHaveText(lang === 'en' ? 'Trading simulator' : '储能交易模拟');
    const exercise = page.locator('#revenue-drivers .storage-inline');
    await expect(exercise).toHaveAttribute('href', simulatorUrl);
    await expect(exercise.locator('small')).toHaveText(market.manifest.name[lang === 'en' ? 0 : 1]);
    const overview = page.locator('.market-overview');
    await expect(overview.locator('.market-overview-map')).toHaveAttribute('aria-busy','false');
    const svg = overview.locator('.geo-map-pane svg');
    await expect(svg).toBeVisible();
    const mapId=`${owner==='jp'?'jp-'+region:owner}-grid-map-overview`;
    await expect(svg).toHaveAttribute('aria-labelledby',`${mapId}-title ${mapId}-description`);
    await expect(overview.locator('.public-overview-art')).toHaveCount(0);
    const context = overview.locator('.market-overview-context');
    await expect(context).toHaveAttribute('aria-busy','false');
    await expect(context.locator('.market-context-card')).toBeVisible();
    await expect(overview.locator('.public-chapter-steps,.public-source-date')).toHaveCount(0);
    const text = pair => Array.isArray(pair) ? pair[lang==='zh'?1:0] : pair;
    const narrative = overview.locator('.public-core-storyline');
    await expect(narrative).toHaveAttribute('aria-busy','false');
    await expect(narrative).toHaveAttribute('data-storyline-market',id);
    const record = await loadMarketOutlook(id);
    await expect(narrative.locator('.outlook-headline')).toHaveText(text(record.headline));
    await expect(narrative.locator('.outlook-summary')).toHaveText(text(record.summary));
    const conclusions = overview.locator('[data-conclusions-market="' + id + '"]');
    await expect(conclusions.locator('.outlook-finding strong')).toHaveText(record.logics.map(logic => text(logic.takeaway)));
    await expect(narrative.locator('.outlook-owner')).toHaveText(text(record.ownerCase));
    await conclusions.locator('[data-outlook-logic=L6]').click();
    await expect(conclusions.locator('.finding-evidence > p')).toHaveText(text(record.logics[5].reading));
    await expect(conclusions.locator('.finding-sources a').first()).toHaveAttribute('href',/^https?:/);
    await expect(overview.locator('.public-history,.public-logic,.public-condition')).toHaveCount(0);
    const nav = page.locator('.market-reading-nav');
    await expect(nav).toBeVisible();
    await expect(nav.locator('[aria-current="location"]')).toHaveCount(1);
    if (id==='it') {
      const spec=original[lang].find(r=>r.market==='it'&&r.section==='story').units.find(u=>u.key.startsWith('Six bidding zones'));
      const rows=spec.blocks[0].blocks[0].rows;
      await expect(context.locator('tbody tr')).toHaveCount(rows.length);
      for (const [i,row] of rows.entries()) {
        await expect(context.locator('tbody tr').nth(i)).toContainText(text(row[0].b));
        await expect(context.locator('tbody tr').nth(i)).toContainText(text(row[1]));
      }
    } else {
      const map=gridMapForMarket(owner,region), current=map.periods.current;
      await expect(context).toHaveAttribute('data-context-map',map.id);
      for (const field of ['kicker','thesis','implication']) await expect(context).toContainText(text(current[field]));
    }
    const [findingBox,copyBox,mapBox]=await overview.evaluate(section =>
      ['[data-conclusions-market]', '.public-core-storyline', '.market-overview-geography']
        .map(selector => section.querySelector(selector).getBoundingClientRect().toJSON()));
    expect(Math.abs(findingBox.x-copyBox.x)).toBeLessThan(2);
    expect(Math.abs(findingBox.x+findingBox.width-mapBox.x-mapBox.width)).toBeLessThan(2);
    if (info.project.name==='desktop') expect(Math.abs(copyBox.y-mapBox.y)).toBeLessThan(2);
    else expect(mapBox.y).toBeGreaterThanOrEqual(findingBox.y+findingBox.height);
    await expect(page.locator('#revenue-drivers .ix-research-context')).toHaveCount(0);
    {
      await expect(overview.locator('.public-history,.public-logic,.public-condition')).toHaveCount(0);
      await expect(page.locator('[data-market-research="revenue"]')).toHaveCount(0);
      const chapters = page.locator('#revenue-drivers > details');
      const sections = ['capacity','energy','services','duration'].map(key=>market.tabs.find(([id])=>
        id===key || (key==='capacity'&&id==='rcm') || (key==='services'&&id==='fcess'))).filter(Boolean);
      await expect(chapters).toHaveCount(4);
      for (const [i, [section]] of sections.entries()) {
        const chapter = chapters.nth(i);
        await expect(chapter.locator('.revenue-number')).toHaveText(String(i + 1).padStart(2, '0'));
        await expect(chapter.locator(':scope > summary > strong')).toHaveText(text(labels[i]));
        await expect(chapter.locator('.revenue-takeaway')).toHaveText(text(REVENUE_SUMMARIES[id][['capacity','energy','services','duration'][i]]));
        await chapter.locator(':scope > summary').click();
        const body = chapter.locator('.market-revenue-body');
        await expect(body).toHaveAttribute('aria-busy','false');
        const decision = body.locator('.market-revenue-decision');
        await expect(decision.locator('.why')).toBeVisible();
        await expect(decision.locator('.ix-eyebrow')).toHaveText(lang === 'en' ? 'INVESTMENT DECISION' : '投资决策');
        const units = original[lang].find(r => r.market === owner && r.lens === (region||null) && r.section === section).units.filter(useful);
        const key = await decision.getAttribute('data-decision-card');
        const own = units.find(u => u.key === key);
        expect(own).toBeTruthy();
        const expected = walk(conciseResearchSpec({blocks:own.blocks}).blocks).filter(b=>b.t==='why');
        const actual = normalize(await decision.innerText());
        if (expected.length) {
          // The source can already include the percent sign before the template adds its own.
          // Require a single sign on screen and still compare every digit of the original explanation.
          expect(actual).not.toMatch(/\d%%/);
          const explanations = expected.map(why => normalize(text(why.text).replace(/(\d)%%/g, '$1%')));
          expect(explanations.some(explanation => actual.includes(explanation))).toBeTruthy();
        }
        else if (owner !== 'wa') expect(walk(own.blocks).filter(b=>b.t==='p').some(p=>actual.includes(normalize(text(p.text))))).toBeTruthy();
        expect(await body.locator('[data-research-card]').evaluateAll(nodes => nodes.map(n => n.dataset.researchCard))).toEqual(units.map(u => u.key));
        expect(await body.evaluate(el => el.querySelector(':scope > :not(.revenue-return)').classList.contains('market-revenue-decision'))).toBe(true);
        for (const card of await body.locator('[data-research-card]').all()) await expect(card.locator('.card').first()).not.toBeEmpty();
        await expect(body.locator('.meta-illus,.badge.verify,.badge.etl')).toHaveCount(0);
        if (section === 'duration') await expect(body.locator('select.inp')).toHaveCount(0);
        await expect(body).not.toContainText(lang === 'zh' ? '评分卡' : 'Scorecard');
        await expect(body).not.toContainText(lang === 'zh' ? '增容准备度' : 'Augmentation readiness');
        await body.evaluate(el=>el.scrollIntoView({block:'start'}));
        await expect(nav.locator('[aria-current="location"]')).toHaveAttribute('href','#revenue-'+section);
        if (lang === 'zh' && id === 'ro') {
          await mkdir('.tmp/ro-narrative-demo', {recursive:true});
          await decision.screenshot({path:`.tmp/ro-narrative-demo/${section}-${info.project.name}.png`});
          if (section === 'services') await body.locator('[data-research-card]').first().screenshot({path:`.tmp/ro-narrative-demo/services-card-${info.project.name}.png`});
          if (section === 'duration') await body.screenshot({path:`.tmp/ro-narrative-demo/duration-chapter-${info.project.name}.png`});
          if (section === 'capacity') {
            await mkdir('.tmp/market-rollout',{recursive:true});
            await page.screenshot({path:`.tmp/market-rollout/navigation-${info.project.name}.png`});
          }
        }
        await chapter.locator(':scope > summary').click();
      }
      if (lang === 'zh' && id === 'ro') {
        await overview.screenshot({path:`.tmp/ro-narrative-demo/overview-${info.project.name}.png`});
        await page.locator('#revenue-drivers').screenshot({path:`.tmp/ro-narrative-demo/revenue-${info.project.name}.png`});
      }
    }
    if (info.project.name === 'mobile') await nav.locator('.market-reading-toggle').click();
    await nav.locator('a[href="#sources"]').click();
    await expect(nav.locator('[aria-current="location"]')).toHaveAttribute('href','#sources');
    const top = page.getByRole('button',{name:lang==='en'?'Back to top':'回到顶部',exact:true});
    await expect(top).toBeVisible();
    await top.click();
    await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeLessThan(10);
    const trigger = page.locator('[data-market-research="grid"]');
    await expect(trigger).toHaveCount(1);
    await expect(page.locator('[data-market-research="connection"]')).toHaveCount(0);
    await trigger.click();
    const dialog = page.locator('.market-research-dialog');
    await expect(dialog).toHaveAttribute('data-market', id);
    await expect(dialog).toHaveAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
    const panel = dialog.getByRole('tabpanel');
    await expect(panel).toHaveAttribute('aria-busy', 'false');
    await expect(dialog.getByRole('tab', { name: /Entry & Delivery|进入与交付/ })).toHaveCount(0);
    await expect(panel.locator('a[href^="https://"]').first()).toBeVisible();

    await dialog.locator('[role="tab"][data-chapter="grid"]').click();
    await expect(panel).toHaveAttribute('aria-busy', 'false');
    const wanted = original[lang]
      .filter(r => r.market === owner && r.lens === (region || null) && r.section === 'grid')
      .flatMap(r => r.units.map(u => u.key));
    const found = [];
    for (const card of await panel.locator('.ix-research-card').all()) {
      found.push(await card.getAttribute('data-research-card'));
      if (!(await card.evaluate(el => el.open))) await card.locator(':scope > summary').click();
      await expect(card.locator('.ix-research-card-body')).not.toBeEmpty();
      await expect(card.locator('.meta-illus,.badge.verify,.badge.etl')).toHaveCount(0);
    }
    expect(found.sort()).toEqual(wanted.sort());
    await expect(dialog.locator('.geo-grid-map')).toHaveCount(0);

    await dialog.locator('[role="tab"][data-chapter="outlook"]').click();
    await expect(panel.locator('.co-credit')).toHaveAttribute('data-site-value', SITE_VALUE[id]?.currency ?? 'none');
    await expect(panel.locator('.co-call-text')).not.toBeEmpty();
    await expect(panel.locator('.co-sources a').first()).toHaveAttribute('href', /^https:\/\//);
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    if (id === 'gb' && lang === 'en') {
      await dialog.locator('.market-reader-language').click();
      await expect(dialog).toHaveAttribute('lang', 'zh-CN');
      await expect(dialog.locator('[aria-selected="true"]')).toHaveAttribute('data-chapter', 'outlook');
      await dialog.locator('.market-reader-language').click();
      await expect(dialog).toHaveAttribute('lang', 'en');
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if (lang==='zh' && ['gb','nem','jp_kyushu','wa'].includes(id)) {
      await mkdir('.tmp/market-demo',{recursive:true});
      await overview.screenshot({path:`.tmp/market-demo/${id}-${info.project.name}.png`});
    }
    const links=await page.locator('a[href^="/markets/"]').evaluateAll(a=>a.map(x=>x.pathname));
    expect(links.filter(p=>/^\/markets\/[^/]+\/(?!policy$)/.test(p))).toEqual([]);
    const fees=page.locator('#capital-at-risk');
    if(['ca_on','wa','pt'].includes(id)){
      await expect(fees.locator('[aria-busy=false]')).toBeVisible();
      await expect(fees.locator('button')).toHaveCount(0);
      await fees.locator('summary').first().click();
      await expect(fees.locator('details[open] dd').first()).toBeVisible();
      if (id === 'pt') {
        // The tender fixes a releasable guarantee. The trading reference assumes no award.
        const { ENTRY_LEDGER } = await import('../src/markets/pt/entryLedger.js');
        const item = ENTRY_LEDGER.items.find(item => item.id === 'application-security');
        const security = fees.locator('[data-fee="application-security"]');
        await expect(security.locator('summary')).toContainText(text(item.label));
        await expect(security.locator('summary')).toContainText('EUR 500,000');
        await expect(security.locator('dl')).toContainText(text(['Releasable','可退还或解除']));
        await expect(security.locator('dl')).toContainText(text(item.lostIf));
        await expect(security.locator('a')).toHaveAttribute('href',item.evidence[0].url);
        await expect(page.locator('#investment-options .option-irr').first()).toHaveText('1.75%');
      }
    }else{
      await expect(fees).toHaveCount(0);
      await expect(page.locator('a[href="#capital-at-risk"]')).toHaveCount(0);
    }
  }
  expect(errors).toEqual([]);
});

test('retired grid bookmarks do not open a hidden dashboard or reader',async({page})=>{
  await page.goto('/returns');
  await page.goto('/markets/great-britain/entry/grid');
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expect(page.locator('.market-research-dialog,.ix-research-inner')).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/returns$/);
  await expect(page.locator('.market-research-dialog')).toHaveCount(0);
  expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
});
