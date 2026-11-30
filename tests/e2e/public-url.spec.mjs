import { test, expect } from '@playwright/test';
import { advance } from './helpers.mjs';

const URL = process.env.PUBLIC_URL;

test.describe('public HTTPS deployment', () => {
  test.skip(!URL, 'set PUBLIC_URL to test a deployed build');

  test('installs, caches and plays offline from the public link', async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(URL, { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: /^Begin/ })).toBeVisible();
    expect(page.url().startsWith('https://')).toBe(true);

    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 });
    await page.waitForTimeout(800);
    const entries = await page.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open(keys[0]);
      return (await c.keys()).length;
    });
    expect(entries).toBeGreaterThanOrEqual(8);

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: /^Begin/ }).click();
    await page.getByRole('button', { name: /1 player/ }).click();
    await page.getByRole('button', { name: /Begin chapter 01/ }).click();
    await page.waitForTimeout(900);
    await advance(page, 8);
    await page.locator('button[aria-label="Bookshelf"]').first().click();
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: /Examine the books/ }).click();
    await page.waitForTimeout(500);
    const found = await page.evaluate(() => window.__UNKNOWN__.store.state.found.length);
    expect(found).toBeGreaterThan(0);
    expect(errors).toEqual([]);
    await context.setOffline(false);
  });
});
