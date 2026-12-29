import { test, expect } from '@playwright/test';
import { publicMarkets } from '../src/markets/registry.js';
import { OFFTAKES } from '../src/experience/offtake/evidence.js';
import { settlementChoices } from '../src/experience/offtake/example.js';
import { localAssets } from './helpers/market-reader.js';

const markets = publicMarkets.map(({ manifest }) => [manifest.id, manifest.slug]);
markets.push(['nem-sub5', 'nem?play=nem-sub5']);
const unpriced = new Set(['se', 'dk', 'fr', 'nz', 'sa', 'nem-sub5']);
const marketUrl = (slug, lang) => '/markets/' + slug + (slug.includes('?') ? '&' : '?') + 'lang=' + lang + '#revenue-offtake';

test.beforeEach(async ({ page, baseURL }) => {
	await localAssets(page, baseURL, { allowSite: true });
	await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const [id, slug] of markets) {
	test(id + ' links local payment evidence to the selected financing case', async ({ page }, info) => {
		const zh = info.project.name === 'mobile';
		const language = zh ? 'zh' : 'en';
		const entry = OFFTAKES[id];
		await page.goto(marketUrl(slug, language));
		const panel = page.locator('#revenue-offtake');
		await expect(panel).toHaveAttribute('data-offtake', id);
		await expect(panel).toContainText(entry.deal);
		await expect(panel.locator('h3')).toHaveText(entry.title[Number(zh)]);
		await expect(panel.locator('.ot-allocation')).toContainText(entry.owner[Number(zh)]);
		await expect(panel.locator('.ot-allocation')).toContainText(entry.risk[Number(zh)]);
		await expect(panel.locator('.ot-proof')).toContainText(entry.proof[Number(zh)]);
		if (entry.policy) await expect(panel.locator('.ot-policy')).toHaveAttribute('href', '/policy/dossiers/' + entry.policy[0]);
		await expect(panel.locator('a[href^="https:"]')).toHaveCount(entry.sources.length);
		expect(await panel.locator('a[href^="https:"]').evaluateAll((a) => a.map((e) => e.getAttribute('href')))).toEqual(
			entry.sources.map((s) => s.url),
		);
		await expect(page.locator('[data-case-selector], .public-core-storyline[aria-busy="true"], .market-overview-map[aria-busy="true"]')).toHaveCount(0);
		await expect(panel.locator('h3')).toBeInViewport();
		await expect(page.locator('.market-reading-links a[href="#revenue-offtake"]')).toHaveCount(1);
		const bank = page.locator('#bankable');
		const original = await bank.innerText();
		const exercise = panel.locator('.ot-example');
		await exercise.locator('summary').press('Enter');
		await expect(exercise.locator('.ot-lesson')).toContainText(settlementChoices[2].risk[Number(zh)]);
		for (const [i, choice] of settlementChoices.entries()) {
			const button = exercise.locator('button').nth(i);
			await button.click();
			await expect(button).toHaveAttribute('aria-pressed', 'true');
			await expect(exercise.locator('.ot-lesson p')).toHaveText([choice.income, choice.risk, choice.proof].map(pair => pair[Number(zh)]));
		}
		await expect(exercise).not.toContainText(/[0-9%]/);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
		await exercise.locator('summary').press('Enter');
		expect(await bank.innerText()).toEqual(original);
		if (entry.contrast) {
			const more = panel.locator('details:not(.ot-example)');
			await more.locator('summary').click();
			await expect(more).toContainText(entry.contrast[Number(zh)]);
			await more.locator('summary').click();
		}
		await panel.locator('a[href="#bankable"]').click();
		await expect(page).toHaveURL(/#bankable$/);
		await expect(bank).toBeFocused();
		await expect(bank.locator('h2').first()).toBeInViewport();
		await expect(bank.locator('.ic-terms')).toHaveCount(unpriced.has(id) ? 0 : 1);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
		if (entry.lesson) {
			const href = await panel.locator('a[href^="/storage.html"]').getAttribute('href');
			await page.goto(href);
			await expect(page.locator('#contract-market')).toHaveValue(id);
			await expect(page.locator('[data-contract][aria-pressed="true"]')).toHaveAttribute('data-contract', entry.lesson);
			await expect(page.locator('.contract-head a')).toHaveAttribute('href', marketUrl(slug, language));
		}
	});
}

test('The hurdle comparison follows filters and preserves the reader’s independent shortlist', async ({ page }) => {
	await page.goto('/returns?compare=wa,de&lang=zh');
	const link = page.locator('.fund-hurdle-link');
	await expect(link).toContainText('对照达标方案');
	await link.click();
	const modal = page.locator('.fund-side-by-side');
	await expect(modal.locator('h2')).toHaveText('回报达标后，还要核实什么？');
	await expect(modal.locator('.ix-comparison-card h3')).toHaveText(['西澳', '意大利', '芬兰']);
	await expect(modal.locator('.screen-action')).toHaveCount(3);
	await expect(modal.locator('.ix-comparison-card').last()).toContainText('分母含逐时备用收入');
	if (page.viewportSize().width > 720) {
		const y = await modal.locator('.ix-comparison-card').evaluateAll(cards =>
			cards.map(card => [...card.querySelectorAll(':scope > .ix-metric')].map(node => node.getBoundingClientRect().top)));
		expect(y[0]).toHaveLength(6);
		for (const coords of y.slice(1)) expect(coords).toEqual(y[0]);
	}
	await page.keyboard.press('Escape');
	await expect(link).toBeFocused();
	expect(new URL(page.url()).searchParams.get('compare')).toBe('wa,de');
	await page.locator('.ix-search input').fill('芬兰');
	await expect(link).toHaveAttribute('href', '/markets/finland');
	await page.locator('.ix-search input').fill('德国');
	await expect(link).toHaveCount(0);
	await expect(page.locator('.ix-compare-tray')).toContainText('已选2/3个市场');
});

test('Delivery timing separates a construction reference from an operating acquisition or co-investment', async ({ page }, info) => {
	const zh = info.project.name === 'mobile';
	const stage = page.locator('#execution .ix-time-origin');
	for (const slug of ['nem', 'romania', 'great-britain', 'caiso', 'japan-tokyo', 'japan-kyushu', 'japan-hokkaido', 'western-australia', 'finland']) {
		await page.goto('/markets/' + slug + '?lang=' + (zh ? 'zh' : 'en') + '#execution');
		await expect(stage).toContainText('RTB');
		await expect(page.locator('#execution')).toContainText(zh ? '实际首笔回款' : 'Actual receipt dates');
		if (slug === 'finland') await expect(stage.locator('.ix-entry-note')).toHaveCount(0);
		else if (slug === 'western-australia') await expect(stage).toContainText(zh ? '分期出资' : 'capital calls');
		else await expect(stage).toContainText(zh ? '在运收购' : 'targets an operating asset');
	}
});

test('German case switches independently of the seven-year example and exposes the equity balloon', async ({ page }) => {
	await page.goto(marketUrl('germany', 'en'));
	const terms = page.locator('.ic-terms');
	const example = page.locator('.ot-case');
	await expect(example).toContainText('seven years');
	await expect(page.locator('.ot-next')).toContainText('5 years');
	await expect(terms.locator('dd')).toHaveText(['5 years', '7 years', '11 years']);
	await expect(terms).toHaveAttribute('data-term-gap', '2');
	await expect(terms).toContainText('36.4%');
	await page.locator('.ic-play-option[aria-pressed="false"]').click();
	await expect(terms).toHaveAttribute('data-term-gap', 'merchant');
	await expect(terms.locator('dd').first()).toHaveText('None assumed');
	await expect(page.locator('.ot-next')).toContainText('Merchant');
	await expect(example).toContainText('seven years');
});

test('Public service and guarantee periods never replace the selected underwriting assumptions', async ({ page }) => {
	for (const [slug, duration, gap, years, tail] of [
		['western-australia', '两年期', '0', ['10 年', '10 年', '15 年'], '26.2%'],
		['poland', '七年', 'merchant', ['未假设保底', '7 年', '10 年'], '39.5%'],
		['pjm', '十五年', '6', ['1 年', '7 年', '12 年'], '38.6%'],
	]) {
		await page.goto(marketUrl(slug, 'zh'));
		await expect(page.locator('.ot-case')).toContainText(duration);
		const model = page.locator('#bankable .ic-terms');
		await expect(model).toHaveAttribute('data-term-gap', gap);
		await expect(model.locator('dd')).toHaveText(years);
		await expect(model).toContainText('年度 DSCR 未计入到期尾款');
		await expect(model).toContainText(tail);
	}
});

test('The Italian balancing split has a denominator and a bilingual explanation', async ({ page }) => {
	for (const lang of ['en', 'zh']) {
		await page.goto('/markets/italy?lang=' + lang + '#revenue-services');
		const body = page.locator('#revenue-services .market-revenue-body');
		await expect(body).toHaveAttribute('aria-busy', 'false');
		await expect(body).toContainText('10 ÷ 90');
		await expect(body).not.toContainText(/undefined|\[object Object\]/);
	}
});

test('Finnish floor separates the original denominator and current revenue', async ({ page }) => {
	await page.goto('/markets/finland?lang=zh#bankable');
	const caseText = page.locator('#bankable');
	await expect(page.locator('[data-revenue-host]')).toHaveAttribute('aria-busy', 'false');
	await expect(caseText.locator('h2').first()).toBeInViewport();
	await expect(page.locator('.market-reading-links a[href="#bankable"]')).toHaveAttribute('aria-current', 'location');
	await expect(caseText).toContainText('原保底金额占原分母比例');
	await expect(caseText).toContainText('50.0%');
	await expect(caseText).toContainText('当前首年总收入／MW');
	await expect(caseText).toContainText('39.98%');
	await expect(caseText).toContainText('原保底金额没有同步上调');
});

test('A late delivery timeline does not displace a special opportunity link', async ({ page }, info) => {
	const slug = info.project.name === 'mobile' ? 'germany?opportunity=de-existing-node' : 'poland?opportunity=pl-awarded';
	let release;
	const gate = new Promise(resolve => { release = resolve; });
	await page.route(/\/deliveryUI(?:-[\w-]+)?\.js(?:\?|$)/, async route => {
		await gate;
		await route.continue();
	});
	try {
		await page.goto('/markets/' + slug + '&lang=zh#opportunity-comparison', { waitUntil: 'domcontentloaded' });
		await expect(page.locator('.ix-execution-timeline-host')).toHaveAttribute('aria-busy', 'true');
		await expect(page.locator('#overview [aria-busy=true], [data-case-selector]')).toHaveCount(0);
	} finally {
		release();
	}
	const section = page.locator('#opportunity-comparison');
	await expect(page.locator('.ix-execution-timeline-host')).toHaveAttribute('aria-busy', 'false');
	await expect(section).toBeFocused();
	await expect(section.locator('h2').first()).toBeInViewport();
	await expect(section).not.toContainText('常规play');
});

test('Filtered intelligence and research links land on the evidence after loading', async ({ page }) => {
	for (const [path, id] of [['/data', 'market-conclusions'], ['/policy?type=policy&market=it', 'radar']]) {
		await page.goto(path + '#' + id);
		const section = page.locator('#' + id);
		await expect(section.locator(id === 'radar' ? '.policy-feed-pane h2' : 'h2').first()).toBeInViewport();
		await expect.poll(() => section.evaluate(node => Math.abs(node.getBoundingClientRect().top))).toBeLessThan(150);
	}
	await expect(page.locator('#radar [data-policy-event]').first()).toBeVisible();
});

test('Market research links land on the selected scout card and keep it distinct from a priced case', async ({ page }) => {
	await page.goto('/briefing');
	const direct = page.locator('a[href="/scout#bg"]').first();
	await expect(direct).toBeAttached();
	await page.locator('.ix-opportunity-directory > summary').click();
	await direct.click();
	await expect(page.locator('[data-scout="bg"]')).toBeFocused();
	for (const id of ['bg', 'lt', 'ee', 'se']) {
		if (id !== 'bg') await page.goto('/scout?lang=zh#' + id);
		const target = page.locator('[data-scout="' + id + '"]');
		await expect(page.locator('[data-scout][data-route-focus]')).toHaveCount(1);
		await expect(target).toHaveAttribute('data-route-focus', '');
		await expect(target).toBeInViewport({ ratio: .95 });
		expect(await target.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
	}
	await expect(page.locator('[data-scout="se"] a[href="/markets/sweden"]')).toHaveCount(1);
	await page.goto('/scout');
	await expect(page.locator('[data-scout]')).toHaveCount(4);
	await expect(page.locator('[data-scout][data-route-focus]')).toHaveCount(0);
});

test('Policy comparisons distinguish the most recent transition from older background and keep archive labels', async ({ page }) => {
	await page.goto('/policy/compare?topic=grid_cost&lang=zh');
	const edition = page.locator('[data-policy-edition]');
	const cell = page.locator('.policy-matrix [data-topic="grid_cost"] td').first();
	await expect(edition).toContainText('政策证据快照');
	await expect(cell.locator(':scope > div > p')).toContainText('已通过 AgNes');
	await cell.locator('summary').click();
	await expect(cell.locator('details')).toContainText('背景依据');
	const index = await page.evaluate(async () => (await fetch('/data/public/policy/index.json')).json());
	const old = index.versions.find((version) => version !== index.head);
	if (old) {
		await page.goto('/policy/compare?topic=grid_cost&version=' + old + '&lang=zh');
		await expect(edition).toContainText('历史证据版本');
	}
});
