import { viewFor } from '../src/markets/viewRegistry.js';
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
  test(`${code} publishes the approved bounded Watch in both languages`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // The published Watch has an internal November checkpoint and a later
    // stop review. Exercise both sides of the checkpoint on every run.
    await page.clock.setFixedTime(new Date('2026-11-15T12:00:00Z'));
    await page.addInitScript(lens => {
      localStorage.setItem('hub_lang', 'en');
      localStorage.setItem('hub_lens', lens);
    }, investor);
    await page.goto('/markets/' + slug);
    const trace = page.locator(`#decision .ix-decision-strip[data-market="${id}"][data-investor="${investor}"]`);
    for (const lang of ['en', 'zh']) {
      await expect(trace.locator('[data-strip-element="call"] [data-call="wait"]'))
        .toHaveText(lang === 'en' ? 'Watch' : '保持观察');
      await expect(trace.locator('.ix-call-qualifier')).toHaveCount(0);
      await expect(trace.locator('[data-strip-element="target"] strong')).toContainText('%');
      const action = page.locator('.ix-next-action');
      await expect(action).toContainText(lang === 'en'
        ? (id === 'pjm' ? '31 March' : '31 January')
        : (id === 'pjm' ? '3月31日' : '1月31日'));
      await expect(action).toContainText(lang === 'en' ? 'scoped Pass' : '放弃建议');
      const triggerLabel = key => viewFor(id).triggers.find(t => t.id === key).label[lang === 'en' ? 0 : 1];
      if (id === 'pjm') {
        await expect(trace).toContainText(triggerLabel('pjm-rbp-participation-review'));
        await expect(trace).toContainText(triggerLabel('pjm-rbp-proposed-results'));
      } else {
        await expect(trace.locator('time')).toHaveAttribute('datetime', '2026-11-30');
        await expect(trace).toContainText(triggerLabel(id === 'pl' ? 'pl-grant-project-terms-review' : 'ro-grant-status-review'));
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false);
      await page.locator('#decision').screenshot({ path: info.outputPath(`${code}-${lang}.png`) });
      if (lang === 'en') await page.getByRole('button', { name: 'Switch to Chinese', exact: true }).click();
    }
    if (id !== 'pjm') {
      await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.reload();
      await expect(trace.locator('time')).toHaveAttribute('datetime', '2027-01-31');
      await expect(trace.locator('[data-call="wait"]')).toHaveText('Watch');
    }
    expect(errors).toEqual([]);
  });
}
