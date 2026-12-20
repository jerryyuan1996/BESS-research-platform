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
 test(`${code} uses the fund investment case even after a previous profile was saved`,async({page},info)=>{
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
   const row=opportunities().find(r=>r.id===id);
    await page.clock.setFixedTime(new Date('2026-11-15T12:00:00Z'));
    await page.addInitScript(lens => {
      localStorage.setItem('hub_lang', 'en');
      localStorage.setItem('hub_lens', lens);
    }, investor);
    await page.goto('/markets/' + slug);
   const trace=page.locator(`#investment-options[data-market="${id}"][data-investor="infraFund"]`);
    const selected=trace.locator('.market-option[aria-pressed=true], div.market-option');
    for (const lang of ['en', 'zh']) {
      await expect(selected).toHaveAttribute('data-play',row.play.id);
      await expect(selected.locator('.option-irr')).toHaveText(/^-?\d+\.\d{2}%$/);
      await expect(page.locator('#decision,.ix-next-action')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false);
      await trace.screenshot({ path: info.outputPath(`${code}-${lang}.png`) });
      if (lang === 'en') await page.getByRole('button', { name: 'Switch to Chinese', exact: true }).click();
    }
    if (id !== 'pjm') {
      await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.reload();
     await expect(selected).toHaveAttribute('data-play',row.play.id);
     await expect(selected.locator('.option-irr')).toHaveText(/%$/);
    }
    expect(errors).toEqual([]);
  });
}
