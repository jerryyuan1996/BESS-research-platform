import { test, expect } from '@playwright/test';

test('contract simulations isolate index basis, partial coverage and floor payments', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/storage.html?market=gb&lang=zh');
	await expect(page.locator('[data-action="mode"], #chart, .flatlab')).toHaveCount(0);
	await page.locator('#contract-link').click();
	await expect(page.locator('main > section')).toHaveCount(2);
	await expect(page.locator('#nav button')).toHaveCount(2);
	await expect(page.locator('#trading')).toBeHidden();
	await expect(page.locator('[data-contract]')).toHaveCount(3);
	await expect(page.locator('#payoff svg')).toBeVisible();
	await expect(page.locator('#comparison tbody tr')).toHaveCount(3);
	await expect(page.locator('[data-preset="1"], [data-preset="2"], [data-preset="4"]')).toHaveCount(0);
	await expect(page.locator('.deal-source a')).toHaveAttribute('href', /^https:\/\/www.edfenergy.com\//);
	await expect(page.locator('[data-contract="floor"]')).toHaveAttribute('aria-pressed', 'true');
	await page.locator('[data-preset="0"]').click();
	await expect(page.locator('#owner-receipt')).toHaveText('54');
	await page.locator('[data-contract="index"]').click();
	await page.locator('[data-preset="3"]').click();
	await expect(page.locator('#owner-receipt')).toHaveText('75');
	await expect(page.locator('#partner-result')).toHaveText('+20');
	await expect(page.locator('#contract-info')).toContainText('基差');
	await page.locator('#lang').click();
	await expect(page.locator('#owner-receipt')).toHaveText('75');
	await expect(page.locator('#contract-info')).toContainText('Bankability');
	await page.locator('[data-field="coverage"]').press('Home');
	await expect(page.locator('#owner-receipt')).toHaveText('95');
	await page.locator('#contract-market').selectOption('nem');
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
	await expect(page.locator('.outcome strong')).toContainText('成本未覆盖');
	await product(9).click();
	await expect(page.locator('.outcome strong')).toContainText('4,000');
	await expect(page.locator('.sumline strong')).toContainText('1,500');
	await page.locator('#quote').evaluate((e) => {
		e.value = '4500';
		e.dispatchEvent(new Event('input', { bubbles: true }));
	});
	await expect(page.locator('.sumline strong')).toHaveText('买方成本增加');
	await page.locator('#lang').click();
	await expect(page.locator('#title')).toContainText('factory');
	await expect(page).toHaveURL(/product=us-demand&lang=en/);
	await page.reload();
	await expect(page.locator('#title')).toContainText('factory');
	await page.locator('#ideas').click();
	await expect(page.locator('dialog .matrix button')).toHaveCount(10);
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
	await expect(picker.locator('option')).toHaveCount(23);
	const keys = await picker.locator('option:not([value=""])').evaluateAll((options) => options.map((e) => e.value));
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

test('local disclosures gate direct links, the index and all 22 financial market screens', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto('/storage.html?tab=contracts&market=wa&contract=index&lang=zh');
	await expect(page.locator('.case-gap')).toContainText('暂无已核实');
	await expect(page.locator('[data-contract], #payoff, [data-field]')).toHaveCount(0);
	await page.locator('.case-gap button').click();
	await page.locator('dialog [data-disclosure]').filter({ hasText: 'SSE × Statkraft' }).click();
	await expect(page.locator('#contract-market')).toHaveValue('gb');
	await expect(page.locator('[data-contract="index"]')).toHaveAttribute('aria-pressed', 'true');
	await page.locator('[data-preset="3"]').click();
	await page.locator('[data-field="coverage"]').press('ArrowLeft');
	await page.reload();
	await expect(page.locator('#owner-receipt')).toHaveText('76');
	await expect(page.locator('#payoff svg')).toHaveAccessibleName(/95%.*76/);
	await page.locator('#payoff').click({ position: { x: 38, y: 50 } });
	await expect(page.locator('[data-field="coverage"]')).toHaveValue('0');
	await expect(page.locator('#owner-receipt')).toHaveText('95');
	const markets = page.locator('#contract-market');
	const options = await markets
		.locator('option')
		.evaluateAll((opts) => opts.map((o) => ({ id: o.value, count: Number(o.textContent.split(' · ').at(-1)) || 0 })));
	expect(options).toHaveLength(22);
	for (const { id, count } of options) {
		await markets.selectOption(id);
		await expect(page.locator('[data-contract]')).toHaveCount(count);
		await expect(page.locator('#payoff svg')).toHaveCount(count ? 1 : 0);
		for (const button of await page.locator('[data-contract]').all()) {
			await button.click();
			await expect(page.locator('.deal-source a')).toHaveAttribute('href', /^https:\/\//);
			await expect(page.locator('#payoff svg')).not.toHaveAccessibleName(/NaN|undefined/);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
	}
	await markets.selectOption('jp_kyushu');
	await expect(page.locator('.deal-source')).toContainText('Ashiya');
	await page.locator('#trading-link').click();
	await expect(page.locator('#desk')).toHaveValue('jp_kyushu');
	await expect(page.locator('#contracts')).toBeHidden();
	expect(errors).toEqual([]);
});

test('legacy tolling links open the German financial lesson without rendering a trading case', async ({ page }) => {
	await page.goto('/storage.html?product=de-tolling&lang=en');
	await expect(page.locator('[data-contract="toll"]')).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('#contract-market')).toHaveValue('de');
	await expect(page.locator('#trading')).toBeHidden();
	await page.locator('[data-preset="5"]').click();
	await expect(page.locator('#owner-receipt')).toHaveText('50');
	await expect(page.locator('#partner-result')).toHaveText('+60');
	await page.locator('#trading-link').click();
	await expect(page.locator('#desk')).toHaveValue('de');
	await expect(page.locator('#labmenu [data-action="product"]')).toHaveCount(1);
});

test('Jodłowa switches separate capacity from the floor and persist in a shared link',async({page})=>{
	await page.goto('/storage.html?tab=contracts&market=pl&contract=guarantee&lang=en');
	const result=page.locator('#hedge-result');
	await expect(page.locator('#guarantee-case')).toContainText('Jodłowa');
	await expect(result).toContainText('count towards the floor');
	await page.locator('[data-choice=additive]').click();
	await expect(result).toContainText('paid separately');
	await page.locator('[data-choice=indexed]').click();
	await expect(result).toContainText('With an index');
	await page.reload();
	await expect(result).toContainText('With an index');
	await page.locator('[data-choice=inside]').click();
	await expect(result).toContainText('count towards the floor');
	await expect(page.locator('#hedge-example option[value="36"]')).toHaveCount(0);
	await expect(result).not.toHaveText(/\d/);
	await page.locator('[data-choice=actual]').click();
	await page.locator('#hedge-example').selectOption('before');
	await expect(result).toContainText('yet to start');
	await page.locator('#hedge-example').selectOption('after');
	await expect(result).toContainText('floor has expired');
	await page.locator('#lang').click();
	await expect(result).toContainText('已到期');
	expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
	await page.locator('#contract-market').selectOption('gb');
	await expect(page.locator('[data-contract=guarantee]')).toHaveCount(0);
	await expect(page.locator('#guarantee-case')).toBeHidden();
});

test('legacy adverse settlements cannot repopulate public fees or chart inputs', async ({page}) => {
	await page.goto('/storage.html?market=gb&tab=contracts&lang=en&contract=index&inputs=100,-20,-10,-5,5');
	await expect(page.locator('#owner-receipt')).toHaveText('50');
	await expect(page.locator('#statement')).not.toContainText(/-20|−20/);
	await expect(page.locator('[data-preset]')).toHaveCount(3);
	await page.goto('/storage.html?tab=contracts&market=pl&contract=guarantee&lang=en&example=36');
	await expect(page.locator('#hedge-example')).toHaveValue('25');
	await expect(page.locator('#hedge-result')).not.toHaveText(/\d/);
});
