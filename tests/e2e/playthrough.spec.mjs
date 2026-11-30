import { test, expect } from '@playwright/test';
import {
  SOLO, COOP, startGame, solveDrawer, solvePhoto, readPainting,
  solveClock, solvePhone, openDoor, chapterState,
} from './helpers.mjs';

for (const config of [
  { name: 'solo', mode: 'solo', answers: SOLO, ending: 'chair', label: /Sit in the fifth chair/ },
  { name: '2 players', mode: 'coop', players: 2, answers: COOP, ending: 'guest', label: /Pick up the photograph and leave/ },
  { name: '3 players', mode: 'coop', players: 3, answers: COOP, ending: 'number', label: /Dial the number one last time/ },
  { name: '4 players', mode: 'coop', players: 4, answers: COOP, ending: 'chair', label: /Sit in the fifth chair/ },
]) {
  test(`chapter 01 can be completed with ${config.name}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await startGame(page, { mode: config.mode, players: config.players });
    const a = config.answers;

    await solveDrawer(page, a.drawer);
    await solvePhoto(page, a.photo);
    await readPainting(page);
    await solveClock(page, a.clock);
    await solvePhone(page, a.phone);
    await openDoor(page);

    const s = await chapterState(page);
    expect(s.solved).toEqual(['clock', 'door', 'drawer', 'phone', 'photo']);
    expect(s.facts.length).toBeGreaterThanOrEqual(8);
    const choice = page.getByRole('button', { name: config.label });
    expect(await choice.count()).toBe(1);

    await choice.click();
    await page.waitForTimeout(1800);
    const end = await chapterState(page);
    expect(end.screen).toBe('ending');
    expect(end.endings).toContain(config.ending);
    expect(errors).toEqual([]);
  });
}

test('the wrong answers are rejected and the game recovers', async ({ page }) => {
  await startGame(page, { mode: 'solo' });
  await page.locator('button[aria-label="Writing desk"]').first().click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /The drawer/ }).click();
  await page.waitForTimeout(300);
  for (const ch of '1111') {
    await page.locator('.keypad button', { hasText: new RegExp('^' + ch + '$') }).first().click();
    await page.waitForTimeout(70);
  }
  await page.getByRole('button', { name: /Turn the dials/ }).click();
  await page.waitForTimeout(700);
  const s = await chapterState(page);
  expect(s.solved).not.toContain('drawer');
  // the panel is still usable, so the player can try again
  await expect(page.getByRole('button', { name: /Turn the dials/ })).toBeVisible();
});

test('the door rejects a wrong name', async ({ page }) => {
  await startGame(page, { mode: 'solo' });
  await page.locator('button[aria-label="Locked door"]').first().click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Speak a name/ }).click();
  await page.waitForTimeout(300);
  await page.locator('input[aria-label="Speak the name"]').fill('MARTIN');
  await page.getByRole('button', { name: /Speak the name/ }).click();
  await page.waitForTimeout(900);
  const s = await chapterState(page);
  expect(s.screen).toBe('game');
  expect(s.solved).not.toContain('door');
});
