import { test, expect } from '@playwright/test';

test('market appeal leads the reference call, with deal terms and sensitivities kept separate', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?lang=en&orbit=de');
  const focus = page.locator('#case-check');
  await expect(focus).toHaveAttribute('data-preview','de');
  await expect(focus.locator('.focus-interest')).toHaveText('Priority research');
  await expect(focus.locator('.focus-call')).toHaveText('Project · Watch');
  await expect(focus.locator('.focus-driver')).toHaveText('Early grid access with fee protection gains value');
  const top = selector => focus.locator(selector).evaluate(el => el.getBoundingClientRect().top);
  expect(await top('.focus-interest')).toBeLessThan(await top('.focus-call'));
  await page.goto('/?lang=zh&orbit=nl');
  await expect(focus).toHaveAttribute('data-preview','nl');
  await expect(focus.locator('.focus-interest')).toHaveText('有条件跟踪');
  await expect(focus.locator('.focus-call')).toHaveText('基准 · 保持观察');
  await expect(focus.locator('.fund-key b').nth(1)).toHaveText('无有效 IRR');
  await focus.locator('.ix-text-link').click();
  const panel = page.locator('.fund-judgement');
  await expect(panel.locator('[data-layer] h3')).toHaveText(['市场吸引力','基准新建项目','特殊交易机会']);
  await expect(panel.locator('[data-layer=deal]')).toContainText('网费');
  await panel.locator('.judgement-evidence summary').click();
  const sources = panel.locator('.judgement-sources a');
  await expect(sources).toHaveCount(4);
  await expect(sources).toContainText(['2027 年网费', '已安装电池', '四小时长租公告', '限时输电权']);
  await expect(panel.locator('.judgement-scenario')).toHaveCount(2);
  await expect(panel.locator('.judgement-scenario').last()).toContainText('9.34%');
  await expect(panel.locator('.judgement-returns').first()).toContainText('0.83%');
  await expect(panel.locator('[data-layer=project]')).toContainText('保持观察');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width + 1);
});

test('fund target is visible and unsupported capacity or reserve receipts stay qualitative', async ({page}) => {
  await page.goto('/briefing?lang=en');
  const chart=page.locator('.brief-hurdle').first();
  await expect(chart).toBeVisible();
  await expect(chart.locator('.brief-hurdle-row')).toHaveCount(1);
  await expect(chart).toContainText('Fund target');
  await expect(chart).not.toContainText(/Downside|Bear case|Stress case/);
  await expect(page.locator('.brief-stress, [data-risk-chart]')).toHaveCount(0);
  await page.goto('/markets/finland?lang=zh');
  const evidence=page.locator('.fund-judgement .judgement-evidence');
  await evidence.locator('summary').click();
  await expect(evidence).toContainText('逐项核实年度授标与小时出清');
  await expect(evidence.locator('.judgement-scenario')).toHaveCount(0);
});
