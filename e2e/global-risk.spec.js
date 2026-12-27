import { test, expect } from '@playwright/test';
import { researchMarkets } from '../src/markets/research.js';

test('risk heatmap supports sorting, evidence, keyboard dismissal and filtered deep links', async ({ page }, info) => {
	const errors = [];
	page.on('pageerror', error => errors.push(error.message));
	await page.goto('/returns?lang=zh');
	await expect(page.locator('[data-research-market]')).toHaveCount(4);
	await page.locator('[data-matrix-view=risk]').click();
	const rows = page.locator('[data-risk-market]');
	await expect(rows).toHaveCount(26);
	await expect(page.locator('[data-risk-market=nl]')).toHaveCount(1);
	await expect(rows.first().locator('td button')).toHaveCount(14);
	await expect(page.locator('[data-risk-market=se] [data-risk=na]')).toHaveCount(14);
	await page.screenshot({ path: info.outputPath('risks.png') });
	const column = page.locator('th[data-sort=gridScarcity] button');
	const order = () => rows.evaluateAll(trs => trs.map(tr => tr.dataset.riskMarket));
	const original = await order();
	await column.click();
	const values = await page.locator('td [data-dimension=gridScarcity]').evaluateAll(els => els.map(el => Number(el.dataset.risk) || 0));
	expect(values).toEqual([...values].sort((a,b) => b-a));
	await expect(page).toHaveURL(/riskSort=gridScarcity/);
	await column.click();
	expect(await order()).toEqual(original);
	await page.locator('.risk-expand').click();
	await expect(page.locator('.risk-full')).toBeVisible();
	await page.locator('[data-risk-market=nl] [data-dimension=gridScarcity]').click();
	await expect(page.locator('.risk-detail')).toContainText('荷兰');
	await expect(page.locator('.risk-detail')).toContainText('4/5');
	await page.keyboard.press('Escape');
	await expect(page.locator('.risk-detail')).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(page.locator('.risk-expand')).toBeFocused();
	await page.locator('[data-region=apac]').click();
	await page.getByRole('searchbox').fill('新西兰');
	await expect(rows).toHaveCount(1);
	await page.reload();
	await page.locator('[data-risk-market=nz] [data-dimension=gridScarcity]').click();
	await expect(page.locator('.risk-detail')).toContainText('未评级');
	await expect(page.locator('.risk-evidence a')).toHaveAttribute('href', /^https:\/\//);
	await page.locator('.risk-detail .ix-text-link').click();
	await expect(page.locator('[data-profile=nz] h1')).toHaveText('新西兰');
	await page.locator('.ix-language').click();
	await expect(page.locator('[data-profile=nz] h1')).toHaveText('New Zealand');
	await page.getByRole('combobox', {name:'Switch market'}).selectOption('netherlands');
	await expect(page.locator('.ix-market-intro h1')).toContainText('Netherlands');
	expect(errors).toEqual([]);
});

test('unpriced research is discoverable from global search and the market switcher', async ({ page }, info) => {
	if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:800});
	await page.goto('/returns?lang=en&q=Sweden');
	await page.locator('[data-research-market=se]').click();
	for (const { id, name, slug } of researchMarkets) {
		if (id !== 'se') await page.getByRole('combobox', {name:'Switch market'}).selectOption(slug);
		await expect(page.locator('[data-profile=' + id + '] h1')).toHaveText(name[0]);
		await expect(page.locator('.profile-metrics strong')).toHaveCount(3);
		await expect(page.locator('.profile-section')).toHaveCount(4);
		await expect(page.locator('.profile-sources a').first()).toHaveAttribute('href', /^https:\/\//);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
		if (id === 'se') await page.screenshot({path: info.outputPath('profile.png')});
	}
	await page.locator('.ix-actions a[href*="matrix=risk"]').click();
	await expect(page.locator('.risk-matrix .is-current')).toHaveAttribute('data-risk-market', 'nz');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
