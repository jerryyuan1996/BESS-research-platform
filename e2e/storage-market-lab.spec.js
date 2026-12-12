import { test, expect } from '@playwright/test';

test('study a payment from home without fetching 3D on the investment page', async ({ page }) => {
	const loads = [];
	page.on('request', (r) => loads.push(r.url()));
	await page.addInitScript(() => localStorage.setItem('hub_lang', 'zh'));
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
		localStorage.setItem('hub_lang', 'zh');
		const read = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...args) {
			return type === 'webgl2' ? null : read.call(this, type, ...args);
		};
	});
	await page.goto('/markets/finland');
	const entry = page.locator('a.storage-open');
	await expect(entry).toHaveAttribute('href', /product=fi-fcr/);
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
