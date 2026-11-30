import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

let server;
let origin;

test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let rel = decodeURIComponent(url.pathname).replace(/^\/UNKNOWN\/?/, '');
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  origin = `http://127.0.0.1:${server.address().port}/UNKNOWN/`;
});

test.afterAll(async () => {
  await new Promise((r) => server.close(r));
});

test('the build installs and runs offline from a subdirectory', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(origin, { waitUntil: 'load' });
  await expect(page.getByRole('button', { name: /^Begin/ })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 });

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope);
  expect(scope.endsWith('/UNKNOWN/')).toBe(true);

  await page.waitForTimeout(1000);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await expect(page.getByRole('button', { name: /^Begin/ })).toBeVisible();
  await page.getByRole('button', { name: /^Begin/ }).click();
  await page.getByRole('button', { name: /1 player/ }).click();
  await page.getByRole('button', { name: /Begin chapter 01/ }).click();
  await page.waitForTimeout(900);
  for (let i = 0; i < 8; i++) {
    const d = page.locator('.dialogue:not(.hidden)');
    if (!(await d.count())) break;
    await d.click({ force: true });
    await page.waitForTimeout(150);
  }
  await page.locator('button[aria-label="Bookshelf"]').first().click();
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: /Examine the books/ }).click();
  await page.waitForTimeout(500);
  const found = await page.evaluate(() => window.__UNKNOWN__.store.state.found.length);
  expect(found).toBeGreaterThan(0);
  expect(errors).toEqual([]);
  await context.setOffline(false);
});
