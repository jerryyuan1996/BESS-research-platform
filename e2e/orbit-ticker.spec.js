import { test, expect } from '@playwright/test';
import { orbitalFrame } from '../src/experience/planet.js';
import { positions } from '../src/experience/orbitPositions.js';

function observeSwitches(page) {
  return page.locator('.orbit-rail').evaluate(rail => {
    window.animatedPreviews = [];
    rail.addEventListener('animationstart', event => {
      if (event.animationName === 'orbit-focus-in') {
        window.animatedPreviews.push(rail.querySelector('#case-check').dataset.preview);
      }
    });
  });
}

// A centrally visible pin is a stable reference even while edge pins enter
// and leave the hemisphere. Measure the dot, never its repositioned caption.
function anchor(page) {
  return page.locator('[data-orbit-pin=sa]').evaluate(pin => {
    const area = document.querySelector('.orbit-window');
    return { x: new DOMMatrix(pin.style.transform).e, t: performance.now(), width: area.clientWidth, height: area.clientHeight };
  });
}

test.describe('touch atlas', () => {
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  test.beforeEach(async ({ viewport }) => {
    test.skip(viewport.width > 600, 'Only run the phone cases in the mobile project');
  });

  test('a slow photo shows a turning globe before play and gives way to software rendering', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : getContext.call(this, type, ...args);
      };
    });
    let release;
    const delayed = new Promise(resolve => { release = resolve; });
    await page.route('**/orbit/night.jpg', async route => {
      await delayed;
      await route.continue();
    });
    await page.goto('/?lang=zh', { waitUntil: 'domcontentloaded' });
    const outline = page.locator('[data-projection=outline] canvas');
    try {
      await expect(outline).toBeInViewport();
      await expect(page.locator('.orbit-map')).toHaveCSS('opacity', '1');
      await expect(page.locator('#play-silent')).toBeVisible();
      // A drawn canvas matters more than CSS visibility on a blank screen.
      await expect.poll(() => outline.evaluate(c =>
        c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data[3])).toBe(255);
      const before = await anchor(page);
      await expect.poll(async () => (await anchor(page)).x).toBeLessThan(before.x - 1);
    } finally {
      release();
    }
    await expect(page.locator('[data-projection=canvas] canvas')).toBeInViewport();
    await expect(outline).toHaveCount(0);
    await page.locator('#skip-opening').tap();
    await expect(page.locator('[data-orbit-pin=sa]')).toBeInViewport();
    const start = await anchor(page);
    await expect.poll(async () => (await anchor(page)).x).toBeLessThan(start.x - 1);
    await page.locator('.orbit-pause').tap();
    await expect(page.locator('.orbit-pause')).toHaveAttribute('data-paused', 'true');
  });

  test('failed imagery keeps a usable globe and respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/orbit/night.jpg', route => route.abort());
    await page.goto('/');
    await expect(page.locator('[data-projection=outline] canvas')).toBeInViewport();
    await expect(page.locator('[data-orbit-pin=sa]')).toBeInViewport();
    await expect(page.locator('.orbit-intro')).toBeHidden();
    await expect(page.locator('.orbit-pause')).toHaveAttribute('data-paused', 'true');
    await page.locator('.orbit-pause').tap();
    const start = await anchor(page);
    await expect.poll(async () => (await anchor(page)).x).toBeLessThan(start.x - 1);
  });
});

test('market previews scroll independently until a market is selected by hand', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('#skip-opening').click();
  await page.mouse.move(2, 2);
  const track = page.locator('.orbit-track');
  const globe = page.locator('.orbit-map');
  const card = page.locator('#case-check');
  const state = () => track.evaluate(t => t.getAnimations()[0]?.playState);
  const cities = () => page.locator('.orbit-city').evaluateAll(pins => pins.map(p => p.style.transform));
  await expect(globe).toHaveAttribute('data-orbit', 'world');
  await expect(page.locator('.orbit-pin span:visible').first()).toBeVisible();
  await expect.poll(state).toBe('running');
  await expect(page.locator('.orbit-pin > :not(span)')).toHaveCount(0);
  await expect(page.locator('[data-orbit-pin=sa]')).toBeVisible();
  await observeSwitches(page);
  const before = await anchor(page);
  const start = await card.getAttribute('data-preview');
  await expect(card).not.toHaveAttribute('data-preview', start, { timeout: 20000 });
  await expect.poll(() => page.evaluate(() => window.animatedPreviews.length)).toBeGreaterThan(0);
  await expect.poll(async () => (await anchor(page)).x).toBeLessThan(before.x - 2);
  const after = await anchor(page);
  const delta = ((after.t - before.t) / 1000) * 1.6;
  const pin = positions.sa;
  const projected = lon => orbitalFrame({ lon, lat: 31, zoom: 1 }, before.width, before.height).project(pin.lon,pin.lat)[0];
  // Allow for frame throttling on software renderers. A jump to a market
  // would move the reference much farther or remove it from the hemisphere.
  const expected = projected(30) - projected(30 + delta);
  expect(before.x - after.x).toBeLessThan(expected * 1.35 + 2);
  await expect(page.locator('[data-orbit-pin=sa]')).toBeVisible();
  await expect(globe).toHaveAttribute('data-orbit', 'world');
  expect(new URL(page.url()).searchParams.has('orbit')).toBe(false);
  await expect(page.locator('.orbit-cities')).toBeHidden();

  await page.locator('.orbit-ticker').hover();
  await expect.poll(state).toBe('paused');
  const item = page.locator('[data-preview-market]').nth(1);
  const id = await item.getAttribute('data-preview-market');
  await item.click();
  await page.mouse.move(2, 2);
  await expect(globe).toHaveAttribute('data-orbit', id);
  await expect(card).toHaveAttribute('data-preview', id);
  await expect(page.locator('.orbit-city span:visible').first()).toBeVisible();
  await expect(page.locator('.orbit-city > i').first()).toBeAttached();
  await expect.poll(() => page.evaluate(() => window.animatedPreviews)).toContain(id);
  const selected = await cities();
  expect(new URL(page.url()).searchParams.get('orbit')).toBe(id);
  await expect.poll(state).toBe('running');
  const nextId = await track.evaluate(t => {
    const next = t.children[1].dataset.previewMarket;
    t.getAnimations()[0].finish();
    return next;
  });
  await expect(page.locator('[data-preview-market]').first()).toHaveAttribute('data-preview-market', nextId);
  await expect(card).toHaveAttribute('data-preview', id);
  await expect(globe).toHaveAttribute('data-orbit', id);
  expect(await cities()).toEqual(selected);
  await page.locator('.orbit-pause').click();
  await expect.poll(state).toBe('paused');
});

test('reduced motion keeps the globe and rail still and the preview card opens via keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const state = () => page.locator('.orbit-track').evaluate(t => t.getAnimations()[0]?.playState);
  await expect.poll(state).toBe('paused');
  await expect(page.locator('[data-orbit-pin=sa]')).toBeVisible();
  await observeSwitches(page);
  const before = await anchor(page);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect((await anchor(page)).x).toBe(before.x);
  const crowd = page.locator('.orbit-pin.is-crowded:visible').first();
  if (await crowd.count()) {
    await crowd.focus();
    await expect(crowd.locator('span')).toBeVisible();
  }
  await page.locator('.orbit-pause').click();
  await expect.poll(state).toBe('running');
  const picker = page.locator('.fund-name');
  await page.keyboard.press('Tab');
  await picker.focus();
  await expect.poll(state).toBe('paused');
  const id = await page.locator('#case-check').getAttribute('data-preview');
  await picker.press('Enter');
  await expect(page.locator('.orbit-map')).toHaveAttribute('data-orbit', id);
  await expect(page.locator('.orbit-city span:visible').first()).toBeVisible();
  expect(await page.evaluate(() => window.animatedPreviews)).toEqual([]);
});
