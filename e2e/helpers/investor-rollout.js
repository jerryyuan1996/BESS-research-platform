import {expect} from '@playwright/test';
import {countryForMarket} from '../../src/experience/story/public/overviewModel.js';
import {ELECTRICITY_OVERVIEW as DATA} from '../../src/experience/story/public/data/electricity2024.js';
import {SITE_VALUE} from '../../src/acquisition/siteValue.js';
const number=v=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(v);

export async function expectInvestorLayout(page,id,locale){
  const decision=page.locator('#investment-options');await expect(decision).toHaveCount(1);
  await expect(decision.locator('.market-option').first()).toBeVisible();
  await expect(decision).toHaveAttribute('data-market',id);
  await expect(page.locator('#decision,#revenue,.ix-cumulative-equity,.ix-downside-table,[data-risk-chart]')).toHaveCount(0);
  const risks=page.locator('#downside');
  await expect(risks.locator('li').first()).toBeVisible();
  await expect(risks).not.toContainText(/IRR|DSCR|%|\d/);
  const returns=decision.locator('.option-irr');
  expect(await returns.count()).toBe(await decision.locator('.market-option').count());
  await expect(decision.locator('.ix-decision-reasons')).toHaveCount(0);
  await expect(decision).not.toContainText(locale==='en'?'Declared downside':'既定下行');
  await expect(decision).not.toContainText(locale==='en'?'Project-rights price ceiling':'项目权利对价上限');
  await expect(page.locator('#route-options')).toHaveCount(0);
  if(id === 'sa'){
    await expect(returns.first()).toHaveText(locale==='en'?'Unpriced':'暂未测算');
    await expect(page.locator('#bankable .ic-bankable-case')).toHaveCount(0);
  }else{
    const active=decision.locator('.market-option[aria-pressed=true] .option-irr,div.market-option .option-irr');
    await expect(active).toHaveText(/^-?\d+\.\d{2}%$/);
    const bankable=page.locator('#bankable .ic-bankable-case');await expect(bankable).toBeVisible();
    await expect(bankable.locator('details:not(.ix-risk-table)')).toHaveCount(0);
    await expect(bankable.locator('[data-risk-chart],details.ix-risk-table')).toHaveCount(0);
    await expect(bankable.locator('.ic-debt-table')).toBeVisible();
    const labels=locale==='en'
      ? ['All-equity IRR (hold)','Levered equity IRR','Debt ratio','Minimum annual DSCR']
      : ['全股权 IRR（长持）','杠杆后股权 IRR','债务比例','最低年度 DSCR'];
    if(Object.hasOwn(SITE_VALUE,id)){
      const label=locale==='en'?'With end-of-life site value':'计入寿命期末场址价值';
      labels.splice(1,0,label);
      const scenario=bankable.locator('.ic-bankable-kpis .ix-metric').filter({hasText:label});
      await expect(scenario.locator('strong')).toHaveText(/^-?\d+\.\d{2}%$/);
      await expect(scenario.locator('small')).toContainText(locale==='en'?/[+-]?\d+\.\d{2} percentage points/:/[+-]?\d+\.\d{2} 个百分点/);
    }
    await expect(bankable.locator('.ic-bankable-kpis .ix-metric > span')).toHaveText(labels);
    if (id === 'nl') {
      const levered = bankable.locator('.ic-bankable-kpis .ix-metric').filter({ hasText:labels[1] });
      await expect(levered.locator('strong')).toHaveText('N/M');
      await expect(levered.locator('small')).toContainText(locale === 'en' ? 'No valid IRR' : '无有效内部收益率');
    }
    await expect(bankable).not.toContainText(/NaN|undefined|Unknown|未知/);
    const debt=await bankable.locator('.ic-debt-table tbody tr').count();expect(debt).toBeGreaterThanOrEqual(1);
    expect(await bankable.locator('.ic-debt-table th,.ic-debt-table td').evaluateAll(cells=>cells.every(c=>c.scrollWidth<=c.clientWidth+1))).toBe(true);
    await expect(bankable.locator('.ic-debt-table tfoot')).toContainText('%');
    if(id.startsWith('jp_')){
      await expect(decision).not.toContainText('MACSE');
      await expect(bankable).toContainText('2.45% → 2.20% → 2.00%');
    }
    if(id==='nem')await expect(decision).toContainText('NEM');
    if(id==='fi')await expect(decision.locator('[data-play=fi-toll-2h] .option-irr')).toHaveText(/%$/);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)).toBe(false);
}

export async function expectCountryOverview(page,id,locale,{restricted=false}={}){
  const dialog=page.locator('.public-story-dialog'),country=countryForMarket(id);
  expect(await dialog.locator('.public-story-nav button').evaluateAll(nodes=>nodes.map(n=>n.dataset.chapter))).toEqual(
    ['history','overview','system','mechanism','investment','research']);
  await dialog.locator('.public-story-nav [data-chapter=overview]').click();
  const overview=dialog.locator('.power-overview');await expect(overview).toHaveAttribute('data-country',country.id);
  await expect(overview.locator('.po-kpis')).toContainText(number(id==='it'?DATA.italy.demand:country.demand.total));
  await expect(overview.locator('.po-country-row.is-active')).toHaveAttribute('data-country',country.id);
  const source=overview.locator('.po-section-head .source-popup-trigger').first();await source.click();
  const popup=page.locator('.source-popup');await expect(popup).toBeVisible();
  await expect(popup.locator('a').first()).toHaveAttribute('href',/^https:/);
  await page.keyboard.press('Escape');await expect(popup).toHaveCount(0);await expect(dialog).toBeVisible();await expect(source).toBeFocused();
  await overview.locator('[data-metric=battery]').click();
  if(id==='sa')await overview.locator('[data-unit=gwh]').click();
  if(['wa','nem'].includes(id))await expect(overview.locator('.po-battery-row.is-active')).toHaveAttribute('data-battery-country',id==='wa'?'au-wem':'au-nem');
  if(!['fi','pl','gr'].includes(id))expect(await overview.locator('.po-battery-row.is-active').count()).toBeGreaterThan(0);
  const body=dialog.locator('.public-story-body');expect(await body.evaluate(el=>el.scrollWidth>el.clientWidth+1)).toBe(false);
  if(id!=='it')await expect(overview).not.toContainText(/Terna|MACSE/);
  await dialog.locator('.public-story-nav [data-chapter=history]').click();
}
