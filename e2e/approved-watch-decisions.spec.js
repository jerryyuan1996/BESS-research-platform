import {fundAction} from '../src/experience/fundReading.js';
import {opportunities} from '../src/experience/model.js';
import { test, expect } from '@playwright/test';

const cases = [
  ['F1', 'poland', 'pl', 'infraFund'],
  ['S1', 'poland', 'pl', 'strategic'],
  ['S2', 'romania', 'ro', 'strategic'],
  ['F6', 'pjm', 'pjm', 'infraFund'],
  ['S5', 'pjm', 'pjm', 'strategic'],
  ['N6', 'pjm', 'pjm', 'foreignFirstTimer'],
];

for (const [code, slug, id, investor] of cases) {
 test(`${code} uses the approved fund call even after a previous profile was saved`,async({page},info)=>{
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
   const row=opportunities().find(r=>r.id===id);
    await page.clock.setFixedTime(new Date('2026-11-15T12:00:00Z'));
    await page.addInitScript(lens => {
      localStorage.setItem('hub_lang', 'en');
      localStorage.setItem('hub_lens', lens);
    }, investor);
    await page.goto('/markets/' + slug);
   const trace=page.locator(`#decision .ix-decision-strip[data-market="${id}"][data-investor="infraFund"]`);
    for (const lang of ['en', 'zh']) {
     await expect(trace.locator('[data-strip-element=call] [data-call]')).toHaveAttribute('data-call',row.call);
     await expect(trace.locator('[data-strip-element=target] strong')).toContainText('%');
     await expect(page.locator('.ix-next-action')).toContainText(fundAction(row)[lang==='en'?0:1]);
     await expect(trace.locator('[data-strip-element=evidence]')).not.toBeEmpty();
     if(row.reviewBy) await expect(trace.locator('[data-strip-element=review] time')).toHaveAttribute('datetime',row.reviewBy);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false);
      await page.locator('#decision').screenshot({ path: info.outputPath(`${code}-${lang}.png`) });
      if (lang === 'en') await page.getByRole('button', { name: 'Switch to Chinese', exact: true }).click();
    }
    if (id !== 'pjm') {
      await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.reload();
     await expect(trace.locator('[data-strip-element=call] [data-call]')).toHaveAttribute('data-call',row.call);
     await expect(trace.locator('[data-strip-element=event] time[datetime="2026-11-30"]')).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });
}
