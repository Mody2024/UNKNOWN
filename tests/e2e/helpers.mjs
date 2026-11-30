export const SOLO = {
  mode: 'solo', players: '1 player', drawer: '8462', photo: ['A', 'C', 'B'],
  clock: { h: 9, m: 10 }, phone: '5538462',
};
export const COOP = {
  mode: 'coop', drawer: '7395', photo: ['B', 'C', 'A'],
  clock: { h: 4, m: 15 }, phone: '5537395',
};

export function answersFor(mode) {
  return mode === 'solo' ? SOLO : COOP;
}

export async function advance(page, max = 14) {
  for (let i = 0; i < max; i++) {
    const d = page.locator('.dialogue:not(.hidden)');
    if (!(await d.count())) return;
    await d.click({ force: true });
    await page.waitForTimeout(170);
  }
}

export async function startGame(page, { mode = 'solo', players = 2 } = {}) {
  await page.goto('/');
  await page.getByRole('button', { name: /^Begin/ }).click();
  await page.waitForTimeout(300);
  if (mode === 'solo') await page.getByRole('button', { name: /1 player/ }).click();
  else await page.getByRole('button', { name: new RegExp(players + ' players') }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Begin chapter 01/ }).click();
  await page.waitForTimeout(900);
  await advance(page, 10);
  await page.waitForTimeout(400);
}

export async function openProp(page, label) {
  await page.locator(`button[aria-label="${label}"]`).first().click();
  await page.waitForTimeout(500);
}

export async function stepBack(page) {
  await page.locator('.closeup-bar button[aria-label="Step back"]').click();
  await page.waitForTimeout(300);
}

export async function act(page, label) {
  await page.getByRole('button', { name: new RegExp(label, 'i') }).first().click();
  await page.waitForTimeout(420);
  await advance(page);
}

export async function typeDigits(page, str) {
  for (const ch of str) {
    await page.locator('.keypad button', { hasText: new RegExp('^' + ch + '$') }).first().click();
    await page.waitForTimeout(80);
  }
}

export async function solveDrawer(page, code) {
  await openProp(page, 'Writing desk');
  await act(page, 'Turn a cup over');
  await act(page, 'Check the bases');
  await page.getByRole('button', { name: /The drawer/ }).click();
  await page.waitForTimeout(350);
  await typeDigits(page, code);
  await page.getByRole('button', { name: /Turn the dials/ }).click();
  await page.waitForTimeout(800);
  await advance(page);
  await stepBack(page);
}

export async function solvePhoto(page, order) {
  await openProp(page, 'Bookshelf');
  await act(page, 'Examine the books');
  await act(page, 'Look for papers');
  await act(page, 'Pull the loose book');
  await page.waitForTimeout(400);
  for (const letter of order) {
    await page.locator(`.strip[aria-label="Piece ${letter}"]`).click();
    await page.waitForTimeout(110);
    await page.getByRole('button', { name: /Place selected/ }).click();
    await page.waitForTimeout(110);
  }
  await page.getByRole('button', { name: /^Assemble$/ }).click();
  await page.waitForTimeout(800);
  await advance(page);
  await stepBack(page);
}

export async function readPainting(page) {
  await openProp(page, 'Painting');
  await act(page, 'Study the painting');
  await act(page, 'Turn the photograph over');
  await stepBack(page);
}

export async function solveClock(page, target) {
  await openProp(page, 'Grandfather clock');
  await page.getByRole('button', { name: /Set the hands/ }).click();
  await page.waitForTimeout(300);
  for (let i = 0; i < 12; i++) {
    const cur = Number(await page.locator('.cn-val').nth(0).textContent());
    if (cur === target.h) break;
    await page.locator('button[aria-label="Hour forward"]').click();
    await page.waitForTimeout(60);
  }
  for (let i = 0; i < 12; i++) {
    const cur = Number((await page.locator('.cn-val').nth(1).textContent()).replace(':', ''));
    if (cur === target.m) break;
    await page.locator('button[aria-label="Minute forward"]').click();
    await page.waitForTimeout(60);
  }
  await page.getByRole('button', { name: /Wind the clock/ }).click();
  await page.waitForTimeout(1100);
  await advance(page);
  await page.getByRole('button', { name: /Open the case/ }).click();
  await page.waitForTimeout(500);
  await advance(page);
  await stepBack(page);
}

export async function solvePhone(page, number) {
  await openProp(page, 'Telephone');
  await page.getByRole('button', { name: /Answer it/ }).click();
  await page.waitForTimeout(350);
  await advance(page);
  await page.getByRole('button', { name: /Dial a number/ }).click();
  await page.waitForTimeout(350);
  await typeDigits(page, number);
  await page.getByRole('button', { name: /^Dial$/ }).click();
  await page.waitForTimeout(1400);
  await advance(page);
  await page.waitForTimeout(500);
  const tuner = page.locator('input[aria-label="Tape tuner"]');
  if (await tuner.count()) {
    await tuner.evaluate((el) => { el.value = '62'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.waitForTimeout(800);
    await advance(page);
  }
  await stepBack(page);
}

export async function openDoor(page, name = 'ELIAS') {
  await openProp(page, 'Locked door');
  await page.getByRole('button', { name: /Speak a name/ }).click();
  await page.waitForTimeout(350);
  await page.locator('input[aria-label="Speak the name"]').fill(name);
  await page.getByRole('button', { name: /Speak the name/ }).click();
  await page.waitForTimeout(1100);
  await advance(page, 10);
  await page.waitForTimeout(4000);
}

export async function chapterState(page) {
  return page.evaluate(() => {
    const s = window.__UNKNOWN__.store.state;
    return {
      screen: window.__UNKNOWN__.screen,
      facts: s.facts.slice().sort(),
      solved: Object.entries(s.puzzles || {}).filter(([, v]) => v && v.solved).map(([k]) => k).sort(),
      endings: window.__UNKNOWN__.store.meta.endings.slice(),
      journal: s.journal.length,
      found: s.found.length,
    };
  });
}
