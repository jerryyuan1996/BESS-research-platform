import { test, expect } from '@playwright/test';
import { researchMarkets } from '../src/markets/research.js';

for (const { id, slug, name } of researchMarkets) {
	test('regional grid, evidence and guided reading · ' + id, async ({page}, info) => {
		const errors = [];
		page.on('pageerror', error => errors.push(error.message));
		const zh = info.project.name === 'mobile';
		await page.goto('/markets/' + slug + '?lang=' + (zh ? 'zh' : 'en') + '#grid-map');
		const map = page.locator('[data-grid-market=' + id + ']');
		await expect(map.locator('.geo-review a').first()).toHaveAttribute('href', /^https:\/\//);
		await expect(page.locator('.market-map-heading h3')).toContainText(name[+zh]);
		await expect(map.locator('.geo-map-pane')).toBeInViewport();
		await expect(map.locator('.geo-marker').first()).toBeVisible();
		await expect(map.locator('.geo-route').first()).toBeVisible();
		await expect(map.locator('.geo-route.plan')).toHaveCount(0);
		await map.locator('.geo-zoom-btn').nth(1).click();
		await expect(map.locator('.geo-map-pane svg').first()).toHaveAttribute('data-zoom', /^1\.4/);
		await map.locator('.geo-zoom-btn').last().click();
		await map.locator('[data-period=past]').click();
		await expect(map.locator('.geo-review')).toBeHidden();
		await map.locator('[data-period=future]').click();
		await expect(map.locator('.geo-route.plan').first()).toBeVisible();
		await map.locator('.geo-location-select').selectOption({index: 1});
		await expect(map.locator('.geo-map-detail .investor')).toBeVisible();
		await expect(map.locator('.geo-map-detail a').first()).toHaveAttribute('href', /^https:\/\//);
		await map.locator('[data-period=current]').click();
		await expect(map.locator('.geo-route.plan')).toHaveCount(0);
		await map.locator('.market-map-options summary').click();
		await map.locator('.geo-layer-toggle.route').click();
		await expect(map.locator('.geo-route')).toHaveCount(0);
		await map.locator('.geo-layer-toggle.route').click();
		await expect(map.locator('.geo-route').first()).toBeVisible();
		await page.locator('[data-market-research=grid]').click();
		await expect(page.locator('.research-guide [data-chapter=system]')).toHaveAttribute('aria-pressed', 'true');
		await page.keyboard.press('Escape');
		await page.locator('.public-story-trigger').click();
		const dialog = page.getByRole('dialog');
		await expect(dialog.locator('[data-chapter]')).toHaveCount(5);
		for (const button of await dialog.locator('[data-chapter]').all()) {
			await button.click();
			await expect(dialog.locator('article a').first()).toHaveAttribute('href', /^https:\/\//);
		}
		await page.keyboard.press('Escape');
		await expect(dialog).toHaveCount(0);
		await expect(page.locator('.outlook-finding')).toHaveCount(7);
		await page.locator('[data-outlook-logic=L7]').click();
		await expect(page.locator('.finding-evidence h4')).toContainText('L7');
		await expect(page.locator('.finding-sources a').first()).toHaveAttribute('href', /^https:\/\//);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
		expect(errors).toEqual([]);
	});
}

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
	await expect(page.locator('.risk-evidence')).toContainText('待审评级 2/5');
	await expect(page.locator('.risk-evidence a')).toHaveAttribute('href', /^https:\/\//);
	await page.locator('.risk-detail .ix-text-link').click();
	await expect(page.locator('[data-profile=nz] h1')).toHaveText('新西兰');
	await page.locator('.ix-language').click();
	await expect(page.locator('[data-profile=nz] h1')).toHaveText('New Zealand');
	await page.getByRole('combobox', {name:'Switch market'}).selectOption('netherlands');
	await expect(page.locator('.ix-market-intro h1')).toContainText('Netherlands');
	expect(errors).toEqual([]);
});

test('the draft summary and editable local screens do not change published grades', async ({ page }, info) => {
	const errors = [];
	page.on('pageerror', error => errors.push(error.message));
	await page.goto('/returns?lang=zh&matrix=risk');
	await page.locator('.research-drafts summary').click();
	await expect(page.locator('[data-draft-market]')).toHaveCount(4);
	await expect(page.locator('[data-draft-market=fr]')).toContainText('25.89');
	await expect(page.locator('[data-risk-market=fr] [data-risk=na]')).toHaveCount(14);
	await page.locator('[data-draft-market=fr] a[href$="#model"]').click();
	await expect(page.locator('#model')).toBeVisible();
	const output = page.locator('.review-results');
	await expect(output).toContainText('109 MW');
	await expect(output).toContainText('25.89');
	await expect(page.locator('.review-tests button')).toHaveCount(0);
	const sensitivity = page.locator('#model table').filter({hasText: /Up 25%|上调 25%/});
	await expect(sensitivity.locator('tbody tr')).toHaveCount(2);
	await expect(page.locator('#model')).not.toContainText(/Down 25%|下调 25%/);
	await page.locator('[data-screen=price]').fill('12');
	await expect(page.locator('[data-screen=price]')).toHaveValue('12');
	await page.locator('.review-tools button').click();
	await expect(page.locator('[data-screen=price]')).toHaveValue('10.5');
	await expect(page.locator('[data-draft-grade]')).toHaveCount(4);
	await page.locator('[data-screen=power]').fill('110');
	await expect(output).toContainText('99 MW');
	await page.locator('[data-screen=power]').fill('0');
	await expect(output).toContainText('—');
	await page.locator('[data-screen=power]').fill('121');
	await expect(page.locator('.review-output')).toContainText('0–120');
	await expect(output).toHaveCount(0);
	await page.locator('.review-tools button').click();
	await expect(output).toContainText('109 MW');
	await page.locator('#model details').first().locator('summary').click();
	await expect(page.locator('#model details tbody tr')).toHaveCount(15);
	await page.locator('#model').scrollIntoViewIfNeeded();
	await page.screenshot({path:info.outputPath('draft.png')});
	await page.locator('.ix-language').click();
	await expect(page.locator('#decision')).toContainText('Opportunistic');
	await expect(page.locator('#model')).toContainText('Required EUR/MW/h');
	await page.getByRole('combobox', {name:'Switch market'}).selectOption('new-zealand');
	await expect(output).toContainText('379.31');
	await expect(page.locator('#decision')).toContainText('Wait');
	await page.locator('[data-screen=volume]').fill('150');
	await expect(output).toContainText('60,000 MWh');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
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
