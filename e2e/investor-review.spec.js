import { test,expect } from '@playwright/test';

test('current Italy and Finland narratives reconcile to the main metrics',async({page})=>{
  await page.goto('/markets/italy');
  const irr=await page.locator('#bankable .ix-kpis strong').first().innerText();
  await expect(page.locator('.ix-thesis')).toContainText(irr);
  await expect(page.locator('.ix-thesis')).not.toContainText('14.6%');
  await expect(page.locator('#decision')).toContainText('project-rights price');
  await page.goto('/markets/finland');
  await expect(page.locator('#revenue .ix-assumptions')).toContainText('40%');
  await expect(page.locator('#revenue .ix-assumptions')).not.toContainText('50%');
});
test('Saudi has an evidence gap rather than a negative-return label or a stranded loading message',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/markets/saudi-arabia');
  await expect(page.locator('#decision')).toContainText('payment is unpublished');
  await expect(page.locator('#execution')).toContainText('No priced model');
  await expect(page.getByRole('button',{name:'Model this market ↗',exact:true})).toHaveCount(0);
  await page.screenshot({path:info.outputPath('saudi-withheld.png'),fullPage:true});
  expect(errors).toEqual([]);
});
test('the new Spain case states its execution assumptions and retains a downside',async({page})=>{
  await page.goto('/markets/spain');
  await expect(page.locator('#bankable')).toContainText('perfect-foresight');
  await expect(page.locator('#bankable')).toContainText('capacity and balancing receipts excluded');
  await expect(page.locator('#downside .ix-downside-table')).not.toContainText('N/M');
});
test('the approved calendar distinguishes a month, a quarter and a scheduled date in both languages',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-10T12:00:00Z'));
  await page.route('**/data/public/industry-news.json', route => route.fulfill({json:{series:[
    {id:'calendar-news',source:'Test feed',title:'PJM battery auction',summary:'PJM capacity market news.',url:'https://example.org/pjm',t:'2026-12-09T12:00:00Z',category:'policy'}
  ]}}));
  await page.goto('/news');
  await page.locator('#event-watch>summary').click();
  const calendar = page.locator('#calendar');
  const row = label => calendar.locator('.nw-cal-item').filter({hasText:label}).locator('.nw-cal-date');
  await expect(row('Recheck 2030/31 storage accreditation in January')).toHaveText('Jan 2027');
  await expect(calendar.getByText('2027 Q4',{exact:true})).toBeVisible();
  await expect(row('Tokyo · national LTDA bids close on 26 January')).toHaveText('26 Jan 2027');
  await expect(page.getByText('Due by tomorrow',{exact:true})).toHaveCount(0);
  await expect(page.locator('.nw-bell[data-market="pjm"] .nw-related').first()).toContainText('PJM battery auction');
  await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
  await expect(row('1 月复核 2030/31 交付年储能有效容量认证')).toHaveText('2027年1月');
  await expect(calendar.getByText('2027 年第4季度',{exact:true})).toBeVisible();
});
test('risk analysis keeps baseline debt and exposes the twenty-year contract tail',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/markets/germany');
  await expect(page.locator('.ix-downside-fold')).not.toHaveAttribute('open','');
  await page.locator('.ix-downside-fold>summary').click();
  await expect(page.locator('.ix-risk-analysis-host')).toHaveAttribute('open','');
  await expect(page.locator('.ix-life-year')).toHaveCount(20);
  await expect(page.locator('.ix-risk-analysis')).toContainText('No debt is resized');
  await page.locator('#downside').screenshot({path:info.outputPath('risk-analysis.png')});
  expect(errors).toEqual([]);
});

for(const [slug,currency] of [['italy','EUR'],['finland','EUR'],['romania','RON'],['great-britain','GBP']]) {
  test(slug+' readable risk reconciles charts, keyboard values and bilingual mobile layout',async({page},info)=>{
    test.setTimeout(180000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    if(info.project.name==='mobile')await page.setViewportSize({width:375,height:844});
    await page.addInitScript(()=>{localStorage.setItem('hub_lang','en');localStorage.setItem('hub_lens','infraFund');});
    await page.goto('/markets/'+slug);
    await expect(page.locator('[data-risk-chart=dscr],[data-risk-chart=income-evidence],.ix-income-evidence')).toHaveCount(0);
    await expect(page.locator('.ix-downside-fold')).not.toHaveAttribute('open','');
    for(const lang of ['en','zh']) {
      const fold=page.locator('.ix-downside-fold');
      if(await fold.getAttribute('open')===null)await fold.locator(':scope>summary').click();
      await expect(page.locator('[data-risk-chart]')).toHaveCount(2,{timeout:45000});
      await expect(page.locator('.ix-risk-analysis-host')).toHaveAttribute('open','');
      await expect(page.locator('.ix-tornado-factor').first()).toBeVisible();
      const factors=await page.locator('.ix-tornado-factor').evaluateAll(rows=>rows.map(r=>({effect:Number(r.dataset.effect),evidence:r.dataset.evidence})));
      expect(factors.length).toBeGreaterThan(0);
      expect(factors.every((f,i)=>i===0||factors[i-1].effect>=f.effect)).toBe(true);
      expect(factors.every(f=>['sourced','assumed'].includes(f.evidence))).toBe(true);
      const order=await page.locator('#downside').evaluate(el=>!!(el.querySelector('.ix-tornado').compareDocumentPosition(el.querySelector('.ix-downside-table'))&Node.DOCUMENT_POSITION_FOLLOWING));
      expect(order).toBe(true);
      await expect(page.locator('#downside')).not.toContainText(/probab|概率/i);
      for(const chart of await page.locator('[data-risk-chart]').all()) {
        await expect(chart).not.toContainText(/\bnull\b|undefined|NaN/);
        for(const svg of await chart.locator('svg').all()) {
          await expect(svg).toHaveAttribute('role','img');
          expect(await svg.evaluate(el=>['aria-labelledby','aria-describedby'].every(a=>{
            const node=document.getElementById(el.getAttribute(a));return !!node?.textContent.trim()&&el.contains(node);
          }))).toBe(true);
        }
        const summary=chart.locator('.ix-risk-table summary').first();
        await summary.focus();await page.keyboard.press('Enter');
        await expect(chart.locator('details table').first()).toBeVisible();
        await summary.press('Enter');
      }
      for(const kind of ['cumulative-equity']) {
        const chart=page.locator('[data-risk-chart='+kind+']'),slider=chart.locator('input[type=range]');
        await slider.focus();await slider.press('End');await expect(slider).toBeFocused();
        await expect(chart.locator('.ix-risk-readout').last()).not.toContainText(/undefined|NaN/);
        expect(await slider.getAttribute('aria-valuetext')).toBeTruthy();
      }
      await expect(page.locator('.ix-cumulative-equity')).toContainText(currency);
      await expect(page.locator('.ix-construction-cash')).not.toHaveAttribute('open','');
      const sequence=await page.locator('#execution').evaluate(el=>{const [roadmap,steps,life]=['.ix-roadmap','.ix-execution-layout','.ix-cumulative-equity'].map(s=>el.querySelector(s));
        return !!(roadmap.compareDocumentPosition(steps)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(steps.compareDocumentPosition(life)&Node.DOCUMENT_POSITION_FOLLOWING);});
      expect(sequence).toBe(true);
      await expect(page.locator('#execution .ix-steps>li')).toHaveCount(6);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
      for(const kind of ['cumulative-equity','tornado'])await page.locator('[data-risk-chart='+kind+']').screenshot({path:info.outputPath(slug+'-'+lang+'-'+kind+'.png')});
      await page.locator('.ix-roadmap').screenshot({path:info.outputPath(slug+'-'+lang+'-roadmap.png')});
      if(lang==='en')await page.locator('.ix-language').click();
    }
    expect(errors).toEqual([]);
  });
}
test('route links select the corresponding investment and financing case',async({page})=>{
  await page.goto('/markets/italy?play=it-ltda-6h#route-options');
  await expect(page.locator('#route-options')).toHaveCount(0);
  await expect(page.locator('.ic-play-option[aria-pressed=true]')).toContainText('MACSE');
  await expect(page.locator('#bankable')).toContainText('4.8%');
  await expect(page.locator('#bankable [data-debt-stream=ltda]')).toBeVisible();
});
test('responsive decision cards, shared navigation and comparison margins remain usable',async({page},info)=>{
  await page.goto('/returns');
  await expect(page.locator('.ix-opportunity-set tbody tr')).toHaveCount(18);
  await expect(page.locator('.ix-matrix-svg')).toContainText('All-equity IRR (%)');
  await expect(page.locator('.ix-matrix-svg')).not.toContainText('minus target');
  await expect(page.locator('[data-market-row=sa]')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)).toBe(false);
  await page.screenshot({path:info.outputPath('comparison-margin.png'),fullPage:true});
  await page.goto('/data');
  await expect(page.locator('.ix-header')).toHaveCount(1);
  await expect(page.getByText('Investment conventions',{exact:true})).toBeVisible();
  await page.goto('/briefing');
  await page.locator('.ix-home-hero').screenshot({path:info.outputPath('home-investor-review.png')});
});


test('special value separates design, timing, costs and price and only the active investor data loads',async({page})=>{
  const loaded=[];page.on('request',r=>{if(/\/(infraFund|strategic|foreignFirstTimer|developer)-[^/]+\.js/.test(r.url()))loaded.push(r.url());});
  await page.goto('/briefing');
  await expect(page.locator('.ix-featured')).toBeVisible();
  expect(new Set(loaded).size).toBe(1);
  await page.goto('/markets/germany');
  await page.getByText('What creates the extra value?',{exact:true}).click();
  await expect(page.locator('.ix-opportunity-output')).toContainText('Sequential NPV bridge');
  await expect(page.locator('.ix-opportunity-output')).toContainText('Extra acquisition price');
});

test('traceable calls cover every comparison case and matrix targets follow the toggle',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/returns');
  const strips=page.locator('.ix-opportunity-set .ix-decision-strip');
 await expect(page.locator('.ix-opportunity-set .ix-decision-strip[data-investor=infraFund]')).toHaveCount(18);
    const complete=await strips.evaluateAll(nodes=>nodes.every(n=>['call','target','debt','gate','evidence'].every(k=>n.querySelector(`[data-strip-element=${k}]`))&&!/NaN|undefined/.test(n.textContent)));
    expect(complete).toBe(true);
 await expect(strips).toHaveCount(18);
  for(const strip of await strips.all()){
    const keys=await strip.locator('[data-strip-element]').evaluateAll(nodes=>nodes.map(n=>n.dataset.stripElement));
  expect(keys.filter(k=>!['event','review'].includes(k))).toEqual(['call','target','debt','gate','evidence']);
  expect(new Set(keys).size).toBe(keys.length);
  if(await strip.getAttribute('data-market')==='sa'){
    await expect(strip.locator('.ix-unpriced')).toContainText('Awaiting payment terms');
    await expect(strip.locator('[data-strip-element=debt]')).not.toContainText('N/M');
  } else {
    await expect(strip.locator('.ix-target-build-up').last()).toContainText('Base rate');
    await expect(strip.locator('.fund-rtb')).toContainText('all-equity hold IRR');
  }
  await expect(strip.locator('[data-strip-element=evidence]')).toContainText('Reassess when');
  }
  await expect(page.locator('[data-market-row=de] .ix-call-qualifier')).toHaveText(' · below target');
  await expect(page.locator('[data-market-row=ro] .ix-call-qualifier')).toHaveText(' · subject to price');
  await expect(page.locator('[data-market-row=fi] .ix-call-qualifier')).toHaveText(' · clears target');
  await expect(page.locator('.ix-legend')).not.toContainText('capex');
  await expect(page.locator('.ix-point[data-market=ca_on] .ix-point-label')).not.toHaveText('CA_ON');
  for(const basis of ['All-equity','Levered']){
    await page.getByRole('button',{name:basis,exact:true}).click();
    const dots=await page.locator('.ix-point').evaluateAll(nodes=>nodes.map(n=>({met:n.dataset.meetsTarget,fill:getComputedStyle(n.querySelector('circle')).fill,r:n.querySelector('circle').getAttribute('r')})));
    expect(new Set(dots.map(d=>d.r)).size).toBe(1);
    expect(dots.filter(d=>d.met==='false').every(d=>d.fill==='rgb(255, 254, 250)')).toBe(true);
    const point=page.locator('.ix-point[data-market=jp_tokyo]');
    await point.focus();await page.keyboard.press('Enter');
    await expect(point).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.ix-matrix-detail h3')).toContainText('Tokyo');
    const overlap=await page.locator('.ix-point-label').evaluateAll(nodes=>{
      const boxes=nodes.map(n=>n.getBoundingClientRect());
      return boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
    });
    expect(overlap).toBe(false);
  }
  await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
  const chineseOverlap=await page.locator('.ix-point-label').evaluateAll(nodes=>{
    const boxes=nodes.map(n=>n.getBoundingClientRect());
    return boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
  });
  expect(chineseOverlap).toBe(false);
});

test('built decision strip and local-currency bridge work bilingually at 375px',async({page},info)=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:375,height:844});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const lang of ['en','zh']){
    for(const route of ['/briefing','/returns','/markets/italy','/markets/finland']){
      await page.goto(route);
      if(lang==='zh'&&await page.getByRole('button',{name:'Switch to Chinese',exact:true}).count())await page.getByRole('button',{name:'Switch to Chinese',exact:true}).click();
      const strips=page.locator('.ix-decision-strip');await expect(strips.first()).toBeVisible();
      if(route.startsWith('/markets/')){
        const strip=page.locator('#decision .ix-decision-strip');await expect(strip).toHaveCount(1);
    await expect(strip.locator('[data-strip-element=target]')).toHaveCount(1);
    await expect(strip).toContainText(lang==='en'?'Reassess when':'复核条件');
        await expect(page.locator('#revenue')).toContainText('EUR');
        await expect(page.locator('#revenue')).not.toContainText('USD');
        await expect(page.locator('#downside .ix-downside-table')).not.toContainText('USD');
        await expect(page.locator('.public-overview')).toBeVisible();
        const order=await page.locator('#decision').evaluate(n=>Boolean(n.compareDocumentPosition(document.querySelector('.public-overview'))&Node.DOCUMENT_POSITION_FOLLOWING));
        expect(order).toBe(true);
        await strip.scrollIntoViewIfNeeded();
        await page.locator('#decision').screenshot({path:info.outputPath(`${route.split('/').pop()}-${lang}-decision-375.png`)});
      }else{
        await page.locator(route==='/briefing'?'.ix-featured':'.ix-opportunity-set').screenshot({path:info.outputPath(`${route==='/briefing'?'brief':'comparison'}-${lang}-375.png`)});
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)).toBe(false);
    }
  }
  expect(errors).toEqual([]);
});
