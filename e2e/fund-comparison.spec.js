import { test, expect } from '@playwright/test';

test('duration distinguishes the selected design from the dated delivery rule', async ({page}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/returns?matrix=duration&market=wa');
	const detail = page.locator('.duration-detail');
	await expect(page.locator('[data-duration-market]')).toHaveCount(22);
	await expect(page.locator('[data-duration-market=wa]')).toHaveAttribute('aria-pressed', 'true');
	await expect(detail.locator('h3')).toContainText('8 h');
	await expect(detail.locator('.duration-evidence')).toContainText('seven hours');
	await expect(detail.locator('.duration-evidence a').first()).toHaveAttribute('href', /^https:/);
	expect(await page.locator('.duration-track i').first().evaluate(el => getComputedStyle(el).animationName)).toBe('none');
	await page.locator('[data-duration-market=ca_on]').click();
	await expect(detail.locator('.duration-evidence')).toContainText('eight consecutive hours');
	await page.locator('.ix-language').click();
	await expect(detail.locator('.duration-evidence')).toContainText(/连续[^，。]*八小时/);
	await expect(page.locator('[data-duration-market=ca_on]')).toHaveAttribute('aria-pressed', 'true');
	await page.locator('[data-matrix-view=irr]').click();
	await expect(page.locator('.ix-point[data-market=ca_on]')).toHaveAttribute('aria-pressed', 'true');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('target and gap follow the active financing basis, including return to the shortlist', async ({page}) => {
	await page.goto('/returns');
	const detail = page.locator('.ix-matrix-detail');
	const spread = detail.locator('.screen-spread');
	const hold = await spread.innerText();
	const first = page.locator('[data-market-row=wa]');
	await expect(first).toHaveClass(/is-selected/);
	const funded = first.locator('.screen-gap').nth(1);
	await page.getByRole('button', { name: 'Levered', exact: true }).click();
	await expect(spread).not.toHaveText(hold);
	await expect(spread).toContainText(await funded.innerText());
	await expect(first.locator('.fund-action')).toBeHidden();
	await first.locator('.screen-row-toggle').press('Enter');
	await expect(first.locator('.fund-action')).toBeVisible();
	await page.getByRole('combobox', { name: 'Sort markets' }).selectOption('gap');
	await expect(first.locator('.fund-action')).toBeVisible();
	await first.locator('.screen-row-toggle').click();
	await expect(first.locator('.fund-action')).toBeHidden();
	const lease = page.locator('[data-unpriced-market=nl]');
	await expect(lease).toContainText('No valid levered equity IRR');
	await lease.click();
	await expect(page.locator('[data-market-row=nl]')).toHaveClass(/is-selected/);
	await expect(spread).toHaveText('Not assessed');
	await page.locator('[data-unpriced-market=sa]').click();
	await expect(spread).toHaveText('Not assessed');
	await expect(page.locator('[data-market-row=sa] .ix-revenue-bar')).toHaveCount(0);
	await expect(page.locator('[data-market-row=sa]')).toHaveClass(/is-selected/);
});

test('the full fixed revenue axis and the selected case survive a narrow screen', async ({page}) => {
	await page.goto('/returns');
	const matrix = page.locator('.ix-matrix-svg');
	const point = matrix.locator('[data-market="fi"]');
	await point.focus();
	await point.press('Enter');
	for (const width of [320, 390, 1051, 1440]) {
		await page.setViewportSize({width, height: 900});
		// ResizeObserver replaces the SVG. Resolve and measure it in the same browser task.
		await expect.poll(() => page.evaluate(() => {
			const charts = document.querySelectorAll('.ix-matrix-svg');
			if (charts.length !== 1) return false;
			const [svg] = charts;
			const frame = svg.parentElement.getBoundingClientRect();
			const plot = svg.getBoundingClientRect();
			const labels = svg.querySelectorAll('.ix-point-label');
			return plot.width > 0 && plot.left >= frame.left - 1 && plot.right <= frame.right + 1 &&
				labels.length > 0 && [...labels].every(label => {
					const box = label.getBoundingClientRect();
					return box.left >= plot.left - 1 && box.right <= plot.right + 1;
				});
		})).toBe(true);
		await expect(point).toHaveAttribute('aria-pressed', 'true');
		await expect(point).toBeFocused();
	}
});

test('fund stake moves the cheque, keeps IRR and shows capital per MW alongside project size', async ({page}) => {
	await page.goto('/returns?market=wa');
	const selected = page.locator('.entry-ledger');
	await expect(selected).toHaveAttribute('data-inspect','wa');
	const exposure = async () => Number((await selected.locator('.entry-bill strong').innerText()).replace(/[^\d.]/g, ''));
	const whole = await exposure();
	const irr = page.locator('.ix-selected-metrics .ix-metric strong').first();
	const baseline = await irr.innerText();
	const point = page.locator('.ix-point[data-market=wa]');
	await expect(point).toHaveAttribute('data-fit','false');
	const x = () => point.locator('.ix-point-dot').getAttribute('cx').then(Number);
	const start = await x();
	await page.locator('.entry-presets [data-share="50"]').click();
	await expect(point).toHaveAttribute('data-fit','true');
	expect(Math.abs(await exposure() * 2 - whole)).toBeLessThan(.02);
	await expect(irr).toHaveText(baseline);
	expect(await x()).toBeLessThan(start);
	await page.locator('.entry-only').click();
	expect(await page.locator('[data-market-row]').count()).toBe(await page.locator('.ix-point[data-fit=true]').count());
	await expect(page.locator('[data-market-row=wa]')).toBeVisible();
	await page.locator('.entry-gap').click();
	await expect(page.locator('.ix-matrix-svg')).toHaveAttribute('data-y-axis','gap');
	const gapText = await page.locator('.screen-spread').innerText();
	await expect(page.locator('.ix-matrix-guide')).toContainText(gapText.split(' vs ')[0]);
	await page.locator('.entry-axes [data-axis=hours]').click();
	await expect(page.locator('.ix-matrix-svg')).toHaveAttribute('data-axis','hours');
	await page.getByRole('button',{name:'Per MW',exact:true}).click();
	await expect(page.locator('.entry-drivers')).toContainText('USD m/MW');
	await page.reload();
	await expect(page.locator('#entry-stake')).toHaveValue('50');
	await expect(page.locator('.entry-gap')).toHaveAttribute('aria-pressed', 'true');
	await expect(selected).toHaveAttribute('data-inspect','wa');
	await expect(page.locator('.entry-only')).toHaveAttribute('aria-pressed','true');
	await expect(page.locator('.entry-drivers')).toContainText('USD m/MW');
	await page.locator('.entry-actions button').click();
	await expect(page.locator('.duration-evidence')).toContainText('seven hours');
});

test('each chart filter, market row, duration and country opens a local trading scenario', async ({page}) => {
	await page.goto('/returns');
	const all = page.locator('[data-market-row]');
	await expect(all).toHaveCount(22);
	expect(await all.evaluateAll(rows => rows.every(el =>
		el.querySelector('a[href^="/storage.html"]')?.getAttribute('href') === '/storage.html?lang=en&market=' + el.dataset.marketRow
	))).toBe(true);
	await page.locator('.entry-ledger select').selectOption('jp_tokyo');
	await expect(page.locator('.entry-actions a')).toHaveAttribute('href','/storage.html?lang=en&market=jp_tokyo');
	await page.locator('.entry-axes [data-axis=fixed]').click();
	await expect(page.locator('.ix-matrix-svg')).toHaveAttribute('data-axis','fixed');
	await page.locator('.entry-range input').first().fill('400');
	await page.locator('.entry-range button[type=submit]').click();
	expect(await page.locator('.entry-range input').last().evaluate(el => el.validity.valid)).toBe(false);
	await page.locator('.entry-range button[type=button]').click();
	await page.locator('.ix-language').click();
	await expect(page.locator('.entry-actions a')).toHaveAttribute('href','/storage.html?lang=zh&market=jp_tokyo');
	await page.locator('[data-matrix-view=duration]').click();
	await expect(page.locator('.duration-detail a[href^="/storage.html"]')).toHaveAttribute('href','/storage.html?lang=zh&market=jp_tokyo');
	await page.locator('[data-matrix-view=overview]').click();
	await expect(page.locator('.atlas-case-links a[href^="/storage.html"]')).toHaveCount(3);
});
