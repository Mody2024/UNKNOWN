import test from 'node:test';
import assert from 'node:assert/strict';
import {
  allConfigs, validateConfig, checkAnswer, hintsFor, puzzleAnswer,
  factsFor, missingFacts, normalizeAnswer, nodeAvailable, activeSkills,
} from '../../src/game/logic.js';
import { CHARACTERS, PUZZLES, EVIDENCE } from '../../src/game/content.js';
import { defaultState } from '../../src/core/store.js';

const PUZZLE_IDS = Object.keys(PUZZLES);

test('every supported player count is solvable', () => {
  for (const cfg of allConfigs()) {
    const r = validateConfig(cfg);
    const name = cfg.mode === 'solo' ? 'solo' : cfg.characters.join('+');
    assert.ok(r.ok, `${name} is missing facts: ${JSON.stringify(r.perPuzzle)}`);
    for (const id of PUZZLE_IDS) assert.ok(r.perPuzzle[id].ok, `${name} cannot finish ${id}`);
  }
});

test('four players: no single role can finish a puzzle alone', () => {
  const cfg = { mode: 'coop', characters: ['adam', 'mira', 'nico', 'sam'] };
  const r = validateConfig(cfg);
  for (const id of PUZZLE_IDS) {
    assert.deepEqual(r.perPuzzle[id].soloCapable, [], `${id} is trivial for one role`);
  }
});

test('solo route uses its own answers, different from the shared route', () => {
  // The name behind the door is the story's fixed point; every other stage
  // gets its own numbers, order and code in the solo route.
  for (const id of PUZZLE_IDS) {
    const coop = puzzleAnswer(id, 'coop');
    const solo = puzzleAnswer(id, 'solo');
    assert.ok(coop && solo, `${id} has no answer`);
    if (id === 'door') {
      assert.equal(String(solo).toUpperCase(), 'ELIAS');
      continue;
    }
    assert.notEqual(coop, solo, `${id} reuses the shared answer in solo`);
  }
});

test('answers accept case, spaces and separators', () => {
  assert.equal(checkAnswer('door', ' elias ', 'solo'), true);
  assert.equal(checkAnswer('door', 'Elias', 'solo'), true);
  assert.equal(checkAnswer('door', 'ELIA', 'solo'), false);
  assert.equal(checkAnswer('clock', '09:10', 'solo'), true);
  assert.equal(checkAnswer('clock', '0910', 'solo'), true);
  assert.equal(checkAnswer('clock', '09:12', 'solo'), false);
  assert.equal(checkAnswer('photo', 'A C B', 'solo'), true);
  assert.equal(checkAnswer('photo', 'ACB', 'solo'), true);
  assert.equal(checkAnswer('phone', '553-8462', 'solo'), true);
  assert.equal(checkAnswer('drawer', '8462', 'solo'), true);
  assert.equal(normalizeAnswer('door', ' e.l.i.a.s '), 'ELIAS');
});

test('every puzzle needs facts before it can be answered', () => {
  for (const cfg of allConfigs()) {
    const state = defaultState(cfg);
    for (const id of PUZZLE_IDS) {
      assert.deepEqual(missingFacts(state, id), PUZZLES[id].requires, `${id} requires nothing`);
      for (const f of PUZZLES[id].requires) state.facts.push(f);
      assert.deepEqual(missingFacts(state, id), [], `${id} still missing facts after granting them`);
    }
  }
});

test('hints are graduated: the first two never state the answer', () => {
  for (const mode of ['solo', 'coop']) {
    for (const id of PUZZLE_IDS) {
      const h = hintsFor(id, mode);
      assert.equal(h.length, 3, `${id}/${mode} needs three hints`);
      const answer = String(puzzleAnswer(id, mode)).replace(/[^A-Z0-9]/gi, '').toLowerCase();
      for (const line of h.slice(0, 2)) {
        const flat = line.replace(/[^A-Z0-9]/gi, '').toLowerCase();
        if (answer.length >= 4) assert.ok(!flat.includes(answer), `${id}/${mode} hint leaks the answer: ${line}`);
      }
      assert.ok(h[2].length > 12, `${id}/${mode} final hint is too thin`);
    }
  }
});

test('evidence nodes are well formed', () => {
  const ids = new Set();
  for (const node of EVIDENCE) {
    assert.ok(node.id && !ids.has(node.id), `duplicate or missing id: ${node.id}`);
    ids.add(node.id);
    assert.ok(Array.isArray(node.grants), `${node.id} grants nothing`);
    for (const f of node.grants) assert.ok(f && typeof f === 'string', `${node.id} grants a bad fact`);
    assert.ok(['VIS', 'DOC', 'MEC', 'AUD', 'ANY', 'SOLO'].includes(node.skill), `${node.id} has unknown skill ${node.skill}`);
    assert.ok(node.prop && node.action, `${node.id} is not attached to a prop action`);
  }
});

test('each character contributes a distinct sense', () => {
  const skills = new Set(Object.values(CHARACTERS).map((c) => c.skill));
  assert.deepEqual([...skills].sort(), ['AUD', 'DOC', 'MEC', 'VIS']);
  for (const cfg of allConfigs()) {
    const skills = activeSkills(cfg);
    assert.ok(skills.size >= 1);
  }
});

test('solo can reach every fact on its own', () => {
  const cfg = { mode: 'solo', characters: ['you'] };
  const facts = new Set(factsFor(cfg));
  for (const id of PUZZLE_IDS) {
    for (const f of PUZZLES[id].requires) assert.ok(facts.has(f), `solo cannot learn ${f}`);
  }
  const nodes = EVIDENCE.filter((n) => nodeAvailable(n, cfg));
  assert.ok(nodes.length >= 10, 'solo has too few evidence nodes');
});

test('a fresh save round-trips through JSON', () => {
  const state = defaultState({ mode: 'coop', characters: ['adam', 'nico'] });
  state.facts.push('cup_guest', 'dial');
  state.flags.drawerOpen = true;
  state.found.push('cup-rim');
  const clone = JSON.parse(JSON.stringify(state));
  assert.deepEqual(clone, state);
  assert.equal(clone.mode, 'coop');
  assert.deepEqual(clone.characters, ['adam', 'nico']);
});
