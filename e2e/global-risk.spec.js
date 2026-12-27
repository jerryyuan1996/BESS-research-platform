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
	const palette = () => page.locator('.risk-scroll tbody').evaluate(table => {
		function luminance(rgb) {
			const [r,g,b] = rgb.match(/\d+/g).slice(0,3).map(Number).map(n => {
				const v = n / 255;
				return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
			});
			return .2126*r + .7152*g + .0722*b;
		}
		return [1,2,3,4,5,'na'].map(value => {
			const styles = getComputedStyle(table.querySelector('[data-risk="' + value + '"]'));
			const bg = luminance(styles.backgroundColor), ink = luminance(styles.color);
			return {bg, contrast: (Math.max(bg, ink) + .05) / (Math.min(bg, ink) + .05)};
		});
	});
	expect((await palette()).every(s => s.bg < .1 && s.contrast >= 4.5)).toBe(true);
	await page.screenshot({ path: info.outputPath('risks.png') });
	await page.locator('.appearance-switch').click();
	expect((await palette()).every(s => s.bg > .5 && s.contrast >= 4.5)).toBe(true);
	await page.locator('.appearance-switch').click();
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
	expect(await page.locator('.risk-scroll th button, .risk-scroll tbody th a').evaluateAll(labels =>
		labels.every(label => label.scrollWidth <= label.clientWidth + 1))).toBe(true);
	await page.screenshot({ path: info.outputPath('expanded.png') });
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
