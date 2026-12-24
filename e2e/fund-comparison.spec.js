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

test('one all-equity chart sizes circles by peak capital and keeps unavailable cases off-axis', async ({page}) => {
	await page.goto('/returns?basis=levered&axis=hours&gap=1&stake=20&market=wa');
	const matrix=page.locator('.ix-matrix-svg');
	await expect(matrix).toHaveAttribute('data-axis','fixed');
	await expect(matrix).toHaveAttribute('data-y-axis','irr');
	await expect(matrix).toContainText('Fixed share of first-year revenue');
	await expect(matrix).toContainText('All-equity IRR (%)');
	await expect(page.locator('.entry-axes, .entry-range, .entry-presets, .ix-basis-switch')).toHaveCount(0);
	await expect(matrix.locator('.ix-point')).toHaveCount(21);
	await expect(matrix.locator('[data-market=sa]')).toHaveCount(0);
	await expect(page.locator('.bubble-readout')).toContainText('$428.96m');
	const dots=await matrix.locator('.ix-point').evaluateAll(nodes=>nodes.map(n=>{
		const circle=n.querySelector('.ix-point-dot');
		return {x:circle.cx.baseVal.value,area:circle.r.baseVal.value**2,peak:Number(n.dataset.peakUsdM),id:n.dataset.market};
	}));
	for(const dot of dots)expect(dot.area/dots[0].area).toBeCloseTo(dot.peak/dots[0].peak,4);
	const at=id=>dots.find(d=>d.id===id).x;
	expect((at('wa')-at('pl'))/(at('gb')-at('pl'))).toBeCloseTo(.7932,3);
	await page.locator('[data-unpriced-market=sa]').click();
	await expect(page.locator('.bubble-readout h3')).toContainText('Saudi Arabia');
	await expect(page.locator('[data-market-row=sa] .ix-revenue-bar')).toHaveCount(0);
	await expect(page.locator('[data-market-row=sa]')).toHaveClass(/is-selected/);
	await expect(matrix.locator('[aria-pressed=true]')).toHaveCount(0);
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
				labels.length === 21 && [...labels].every(label => {
					const box = label.getBoundingClientRect();
					return box.left >= plot.left - 1 && box.right <= plot.right + 1;
				});
		})).toBe(true);
		await expect(point).toHaveAttribute('aria-pressed', 'true');
		await expect(point).toBeFocused();
	}
});

test('each selected market, market row, duration and country opens a local trading scenario', async ({page}) => {
	await page.goto('/returns');
	const all = page.locator('[data-market-row]');
	await expect(all).toHaveCount(22);
	expect(await all.evaluateAll(rows => rows.every(el =>
		el.querySelector('a[href^="/storage.html"]')?.getAttribute('href') === '/storage.html?lang=en&market=' + el.dataset.marketRow
	))).toBe(true);
	const tokyo=page.locator('.ix-point[data-market=jp_tokyo]');
	await tokyo.press('Enter');
	const trade=page.locator('.bubble-readout a[href^="/storage.html"]');
	await expect(trade).toHaveAttribute('href','/storage.html?lang=en&market=jp_tokyo');
	await page.locator('.ix-language').click();
	await expect(trade).toHaveAttribute('href','/storage.html?lang=zh&market=jp_tokyo');
	await page.locator('[data-matrix-view=duration]').click();
	await expect(page.locator('.duration-detail a[href^="/storage.html"]')).toHaveAttribute('href','/storage.html?lang=zh&market=jp_tokyo');
	await page.locator('[data-matrix-view=overview]').click();
	await expect(page.locator('.atlas-case-links a[href^="/storage.html"]')).toHaveCount(3);
});
