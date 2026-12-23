import { test, expect } from '@playwright/test';

test('contract simulations isolate index basis, partial coverage and floor payments', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/storage.html?market=gb&lang=zh');
	await expect(page.locator('[data-action="mode"], #chart, .flatlab')).toHaveCount(0);
	await page.locator('#contract-link').click();
	await expect(page.locator('[data-contract]')).toHaveCount(6);
	await expect(page.locator('[data-contract="floor"]')).toHaveAttribute('aria-pressed', 'true');
	await page.locator('[data-preset="1"]').click();
	await expect(page.locator('#owner-receipt')).toHaveText('40');
	await page.locator('[data-contract="index"]').click();
	await page.locator('[data-preset="2"]').click();
	await expect(page.locator('#owner-receipt')).toHaveText('−10');
	await expect(page.locator('#partner-result')).toHaveText('+40');
	await expect(page.locator('#contract-info')).toContainText('基差');
	await page.locator('#lang').click();
	await expect(page.locator('#owner-receipt')).toHaveText('−10');
	await expect(page.locator('#contract-info')).toContainText('Bankability');
	await page.locator('[data-field="coverage"]').press('Home');
	await expect(page.locator('#owner-receipt')).toHaveText('30');
	await page.locator('#desk').selectOption('nem');
	await expect(page.locator('[data-contract="virtual"]')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('.contract-local')).toContainText('Western Downs');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test('study a payment from home without fetching 3D on the investment page', async ({ page }) => {
	const loads = [];
	page.on('request', (r) => loads.push(r.url()));
	await page.addInitScript(() => sessionStorage.setItem('hub_lang', 'zh'));
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const entrance = page.locator('.landing-hero a[href^="/storage.html"]');
	await expect(entrance).toBeVisible();
	const homeRequests = new Set(loads);
	await entrance.click();
	await expect(page.locator('#title')).toContainText('电价为负');
	const reader = await page
		.locator('script[type=module]')
		.first()
		.evaluate((e) => e.src);
	expect(homeRequests.has(reader)).toBe(false);
	const option = (k) => page.locator('.opgroup button').nth(k);
	const product = (k) => page.locator('#labmenu button').nth(k);
	await expect(page.locator('.outcome strong')).toContainText('130.97');
	await option(3).click();
	await expect(page.locator('.outcome strong')).toContainText('168.88');
	await product(9).click();
	await expect(page.locator('.outcome strong')).toContainText('4,000');
	await expect(page.locator('.sumline strong')).toContainText('1,500');
	await page.locator('#quote').evaluate((e) => {
		e.value = '4500';
		e.dispatchEvent(new Event('input', { bubbles: true }));
	});
	await expect(page.locator('.sumline strong')).toContainText('多付 $500');
	await page.locator('#lang').click();
	await expect(page.locator('#title')).toContainText('factory');
	await expect(page).toHaveURL(/product=us-demand&lang=en/);
	await page.reload();
	await expect(page.locator('#title')).toContainText('factory');
	await page.locator('#ideas').click();
	await expect(page.locator('dialog .matrix button')).toHaveCount(11);
	await page.keyboard.press('Escape');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
	await page.locator('#home').click();
	await expect(page.locator('.landing-hero')).toBeVisible();
});

test('the market opens its own lesson, preserves the investment page and works without WebGL', async ({ page }) => {
	await page.addInitScript(() => {
		sessionStorage.setItem('hub_lang', 'zh');
		const read = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...args) {
			return type === 'webgl2' ? null : read.call(this, type, ...args);
		};
	});
	await page.goto('/markets/finland');
	const entry = page.locator('a.storage-open');
	await expect(entry).toHaveAttribute('href', '/storage.html?lang=zh&market=fi');
	await entry.click();
	const lesson = page.frameLocator('.storage-dialog iframe');
	await expect(lesson.locator('#flat')).toBeVisible();
	await lesson.locator('.opgroup button').nth(1).click();
	await expect(lesson.locator('.outcome strong')).toContainText('261.00');
	await expect(lesson.locator('#point')).toContainText('0 MW');
	await lesson.locator('#method').click();
	await expect(lesson.locator('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(lesson.locator('dialog')).not.toBeVisible();
	await expect(page.locator('.storage-dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('.storage-dialog')).toHaveCount(0);
	await expect(entry).toBeFocused();
	await expect(page).toHaveURL(/\/markets\/finland/);
});

test('each market opens a local dispatch case with a working return path and explicit language', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('hub_lang', 'zh');
		const read = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...args) {
			return type === 'webgl2' ? null : read.call(this, type, ...args);
		};
	});
	await page.goto('/storage.html?market=wa');
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	const picker = page.locator('#desk');
	await expect(picker.locator('option')).toHaveCount(22);
	const keys = await picker.locator('option').evaluateAll((options) => options.map((e) => e.value));
	for (const id of keys) {
		await picker.selectOption(id);
		await expect(picker).toHaveValue(id);
		expect(new URL(page.url()).searchParams.get('market')).toBe(id);
		await expect(page.locator('#labmenu .case-link')).toHaveAttribute('href', /\/markets\//);
		await expect(page.locator('.lesson a.src')).toHaveAttribute('href', /^https:\/\//);
		await page.locator('.opgroup button').last().click();
		await expect(page.locator('.opgroup button').last()).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('#point')).not.toBeEmpty();
		await expect(page.locator('#flat')).toBeVisible();
	}
	await picker.selectOption('jp_kyushu');
	await page.locator('#history button').click();
	await expect(page.locator('#history output')).toContainText('JPY');
	await page.locator('#lang').click();
	await expect(page.locator('#crumb')).toContainText('九州');
	await expect(page.locator('#home')).toHaveAttribute('href', /\/markets\/japan-kyushu/);
	await page.reload();
	await expect(picker).toHaveValue('jp_kyushu');
	await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
	await page.goto('/storage.html?product=fi-fcr&lang=en');
	await expect(page.locator('#title')).not.toBeEmpty();
	await expect(page.locator('#crumb')).toContainText('Finland');
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
