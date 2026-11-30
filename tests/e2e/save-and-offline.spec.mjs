import { test, expect } from '@playwright/test';
import { startGame, solveDrawer, chapterState, advance } from './helpers.mjs';

test('progress survives a reload and can be continued', async ({ page }) => {
  await startGame(page, { mode: 'solo' });
  await solveDrawer(page, '8462');
  const before = await chapterState(page);
  expect(before.solved).toContain('drawer');
  await page.waitForTimeout(1000);

  await page.reload();
  await page.waitForTimeout(1200);
  await expect(page.getByRole('button', { name: /Continue/ })).toBeVisible();
  await page.getByRole('button', { name: /Continue/ }).click();
  await page.waitForTimeout(1500);
  await advance(page, 10);
  const after = await chapterState(page);
  expect(after.solved).toEqual(before.solved);
  expect(after.facts).toEqual(before.facts);
  expect(after.journal).toBe(before.journal);

  // the journal still has the evidence
  await page.locator('.dock-btn[aria-label="Journal"]').click();
  await page.waitForTimeout(400);
  expect(await page.locator('.entry').count()).toBeGreaterThan(0);
});

test('the installed app runs fully offline', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  const sw = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return { active: !!reg.active, controller: !!navigator.serviceWorker.controller };
  });
  expect(sw.active).toBe(true);

  const readCaches = () => page.evaluate(async () => {
    const keys = await caches.keys();
    const out = [];
    for (const k of keys) {
      const c = await caches.open(k);
      out.push(...(await c.keys()).map((r) => new URL(r.url).pathname));
    }
    return out;
  });
  let cached = [];
  for (let i = 0; i < 5; i++) {
    try { cached = await readCaches(); if (cached.length) break; } catch (e) { await page.waitForTimeout(600); }
  }
  expect(cached).toContain('/index.html');
  expect(cached.some((p) => /\/assets\/app-.*\.js$/.test(p))).toBe(true);
  expect(cached.some((p) => /\/assets\/style-.*\.css$/.test(p))).toBe(true);
  expect(cached.some((p) => p.endsWith('.png'))).toBe(true);

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await expect(page.getByRole('button', { name: /^Begin/ })).toBeVisible();

  await page.getByRole('button', { name: /^Begin/ }).click();
  await page.getByRole('button', { name: /1 player/ }).click();
  await page.getByRole('button', { name: /Begin chapter 01/ }).click();
  await page.waitForTimeout(900);
  await advance(page, 8);
  await page.locator('button[aria-label="Bookshelf"]').first().click();
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: /Examine the books/ }).click();
  await page.waitForTimeout(600);
  const s = await chapterState(page);
  expect(s.found).toBeGreaterThan(0);
  expect(await page.evaluate(() => navigator.onLine)).toBe(false);
  await context.setOffline(false);
});

test('mobile portrait layout works with touch', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 412, height: 839 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForTimeout(800);
  await expect(page.getByRole('button', { name: /^Begin/ })).toBeVisible();
  await page.getByRole('button', { name: /^Begin/ }).tap();
  await page.getByRole('button', { name: /2 players/ }).tap();
  await page.getByRole('button', { name: /Begin chapter 01/ }).tap();
  await page.waitForTimeout(900);
  await advance(page, 8);
  await page.locator('button[aria-label="Telephone"]').first().tap();
  await page.waitForTimeout(700);
  await expect(page.locator('.closeup-bar')).toBeVisible();
  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  expect(overflow.scrollW).toBeLessThanOrEqual(overflow.innerW + 1);
  expect(errors).toEqual([]);
  await context.close();
});
