// Configuration validator: proves that every supported player count can reach
// every required fact, and reports how much of each puzzle must be shared.
import { allConfigs, validateConfig } from '../src/game/logic.js';
import { CHARACTERS, PUZZLES, EVIDENCE } from '../src/game/content.js';

const label = (cfg) => (cfg.mode === 'solo' ? 'solo' : cfg.characters.map((c) => CHARACTERS[c].name).join(' + '));
let failures = 0;
let rows = [];

for (const cfg of allConfigs()) {
  const r = validateConfig(cfg);
  if (!r.ok) failures++;
  const puzzleBits = Object.entries(r.perPuzzle).map(([id, p]) => {
    const name = PUZZLES[id].title;
    if (!p.ok) return `${name}: MISSING ${p.missing.join(',')}`;
    const solo = p.soloCapable.length ? `solo-capable: ${p.soloCapable.join('/')}` : 'no single role';
    const excl = p.exclusive.length ? `shared:${p.exclusive.length}` : 'shared:0';
    return `${name}: ok (${solo}, ${excl})`;
  });
  rows.push({ name: label(cfg), ok: r.ok, facts: r.facts.length, puzzleBits });
}

console.log('\nUNKNOWN — configuration validation\n');
for (const row of rows) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.name.padEnd(24)} facts:${String(row.facts).padStart(2)}`);
  for (const bit of row.puzzleBits) console.log('        · ' + bit);
}
console.log('');

// Extra invariants
const evidenceIds = new Set(EVIDENCE.map((e) => e.id));
const dupes = EVIDENCE.length - evidenceIds.size;
if (dupes) { console.log(`FAIL duplicate evidence ids: ${dupes}`); failures++; }

const factIds = new Set(Object.values(PUZZLES).flatMap((p) => p.requires));
const granted = new Set(EVIDENCE.flatMap((e) => e.grants || []));
for (const f of factIds) {
  if (!granted.has(f)) { console.log(`FAIL fact never granted: ${f}`); failures++; }
}
for (const e of EVIDENCE) {
  for (const f of e.grants || []) {
    if (!factIds.has(f)) { console.log(`WARN evidence ${e.id} grants unused fact ${f}`); }
  }
}

// Every evidence node must be reachable in at least one configuration.
const reachable = new Set();
for (const cfg of allConfigs()) {
  const r = validateConfig(cfg);
  for (const n of EVIDENCE) {
    if (r.facts.length && (n.grants || []).every((f) => r.facts.includes(f))) reachable.add(n.id);
  }
}
const orphans = EVIDENCE.filter((n) => !reachable.has(n.id));
if (orphans.length) console.log(`WARN unreachable nodes: ${orphans.map((o) => o.id).join(', ')}`);

console.log(failures ? `\n${failures} configuration failure(s)\n` : '\nAll configurations solvable.\n');
process.exit(failures ? 1 : 0);
