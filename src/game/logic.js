// Rules engine: who can perceive what, which facts a table can reach,
// puzzle answers, hints, and the configuration validator used by tests.
import { CHARACTERS, PUZZLES, EVIDENCE, FACT_LABELS } from './content.js';

export function activeSkills(config) {
  if (config.mode === 'solo') return new Set(['SOLO']);
  return new Set((config.characters || []).map((id) => CHARACTERS[id] && CHARACTERS[id].skill).filter(Boolean));
}

export function nodeAvailable(node, config) {
  if (node.mode !== config.mode) return false;
  const skills = activeSkills(config);
  if (node.fallbackFor) {
    return !(node.hiddenWhen || []).some((s) => skills.has(s));
  }
  if (node.skill === 'ANY') return true;
  return skills.has(node.skill);
}

export function factsFor(config) {
  const facts = new Set();
  for (const node of EVIDENCE) {
    if (nodeAvailable(node, config)) (node.grants || []).forEach((f) => facts.add(f));
  }
  return facts;
}

export function validateConfig(config) {
  const facts = factsFor(config);
  const perPuzzle = {};
  let ok = true;
  for (const p of Object.values(PUZZLES)) {
    const missing = p.requires.filter((f) => !facts.has(f));
    const reachableNodes = EVIDENCE.filter((n) => nodeAvailable(n, config));
    // which characters could solve this puzzle entirely alone?
    const soloCapable = [];
    if (config.mode === 'coop') {
      for (const id of config.characters) {
        const skill = CHARACTERS[id].skill;
        const canAll = p.requires.every((f) => {
          const src = reachableNodes.filter((n) => (n.grants || []).includes(f));
          return src.length > 0 && src.every((n) => n.skill === skill || n.skill === 'ANY');
        });
        if (canAll) soloCapable.push(id);
      }
    }
    // facts that only one character at this table can supply
    const exclusive = [];
    if (config.mode === 'coop') {
      for (const f of p.requires) {
        const src = reachableNodes.filter((n) => (n.grants || []).includes(f));
        const holders = new Set(src.filter((n) => n.skill !== 'ANY').map((n) => n.skill));
        if (holders.size === 1) exclusive.push(f);
      }
    }
    if (missing.length) ok = false;
    perPuzzle[p.id] = { missing, soloCapable, exclusive, ok: missing.length === 0 };
  }
  return { config, ok, facts: [...facts].sort(), perPuzzle };
}

export function allConfigs() {
  const ids = ['adam', 'mira', 'nico', 'sam'];
  const combos = [];
  combos.push({ mode: 'solo', characters: ['solo'], playerCount: 1 });
  for (let n = 2; n <= 4; n++) {
    const pick = (arr, k, start = 0, cur = []) => {
      if (cur.length === k) { combos.push({ mode: 'coop', characters: [...cur], playerCount: n }); return; }
      for (let i = start; i < arr.length; i++) { cur.push(arr[i]); pick(arr, k, i + 1, cur); cur.pop(); }
    };
    pick(ids, n);
  }
  return combos;
}

/* ---------------- runtime helpers ---------------- */

export const stateConfig = (state) => ({ mode: state.mode, characters: state.characters });

export function availableEvidence(state) {
  const cfg = stateConfig(state);
  return EVIDENCE.filter((n) => nodeAvailable(n, cfg));
}

export function evidenceForAction(state, prop, action) {
  return availableEvidence(state).filter((n) => n.prop === prop && n.action === action);
}

export function hasFact(state, fact) {
  return (state.facts || []).includes(fact);
}

export function hasFacts(state, list) {
  return list.every((f) => hasFact(state, f));
}

export function missingFacts(state, puzzleId) {
  const p = PUZZLES[puzzleId];
  if (!p) return [];
  return p.requires.filter((f) => !hasFact(state, f));
}

export function factLabel(f) { return FACT_LABELS[f] || f; }

export function puzzleAnswer(puzzleId, mode) {
  const p = PUZZLES[puzzleId];
  return p ? p.answer[mode] : null;
}

export function normalizeAnswer(puzzleId, value) {
  if (puzzleId === 'clock') return String(value).replace(/[^0-9]/g, '').padStart(4, '0');
  if (puzzleId === 'phone') return String(value).replace(/[^0-9]/g, '');
  if (puzzleId === 'door' || puzzleId === 'photo') return String(value).toUpperCase().replace(/[^A-Z]/g, '');
  return String(value).replace(/[^0-9]/g, '');
}

export function checkAnswer(puzzleId, value, mode) {
  const expected = puzzleAnswer(puzzleId, mode);
  if (expected === null || expected === undefined) return false;
  const a = normalizeAnswer(puzzleId, value);
  const b = normalizeAnswer(puzzleId, expected);
  return a === b;
}

export function hintsFor(puzzleId, mode) {
  const p = PUZZLES[puzzleId];
  if (!p) return [];
  return p.hints[mode] || p.hints.coop;
}

export function puzzleState(state, id) {
  if (!state.puzzles[id]) state.puzzles[id] = { solved: false, hintLevel: 0, attempts: 0, data: {} };
  return state.puzzles[id];
}

export function isSolved(state, id) {
  return !!(state.puzzles[id] && state.puzzles[id].solved);
}

export function allPuzzlesSolved(state) {
  return Object.keys(PUZZLES).filter((k) => k !== 'door').every((k) => isSolved(state, k));
}

/* ---------------- journal ---------------- */

export function addJournal(state, entry) {
  const e = Object.assign({ at: Date.now(), kind: 'evidence' }, entry);
  if (state.journal.some((j) => j.id === e.id)) return false;
  state.journal.unshift(e);
  return true;
}

export function grantEvidence(state, node) {
  if (state.found.includes(node.id)) return { isNew: false, facts: [] };
  state.found.push(node.id);
  const facts = [];
  for (const f of node.grants || []) {
    if (!state.facts.includes(f)) {
      state.facts.push(f);
      facts.push(f);
    }
  }
  addJournal(state, {
    id: node.id,
    title: node.title,
    body: node.text,
    skill: node.skill,
    kind: 'evidence',
    prop: node.prop,
  });
  return { isNew: true, facts };
}

export function addGhost(state, key, title, text) {
  const id = 'ghost-' + key;
  if (state.journal.some((j) => j.id === id)) return false;
  state.journal.unshift({ id, title, body: text, kind: 'ghost', at: Date.now(), skill: 'ANY' });
  state.fourthWall.ghost = (state.fourthWall.ghost || 0) + 1;
  return true;
}

/* ---------------- rewards ---------------- */

export const ITEMS = {
  invitation: { id: 'invitation', name: 'The invitation', desc: '“You left something here. Come and collect it.” No name. No stamp.' },
  letter: { id: 'letter', name: 'The letter', desc: '“I kept the seats warm. You never asked for whom.” The last line is in a different hand.' },
  key: { id: 'key', name: 'Brass winding key', desc: 'Too small for a door. Exactly right for a clock. Stamped with a single letter: E.' },
  card: { id: 'card', name: 'Call card', desc: 'For the residents of 4B: 553 —. The last four digits were scratched away.' },
  photograph: { id: 'photograph', name: 'The photograph', desc: 'Five people at a table. One face scratched out. On the back, in mirror-writing: 7140.' },
  tape: { id: 'tape', name: 'The recording', desc: 'A voice that knows your name before you give it. “You chose them. We didn’t.”' },
};

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    return true;
  }
  return false;
}
