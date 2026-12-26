// Prüft den Monster-Generator: gleiche Beschreibung = gleiches Monster, alles einzigartig, gültige Daten.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { makeLook, signature, rng, PLANS, EARS, TAILS, CRESTS, TEMPERAMENTS } from '../src/monsters/generator/looks.js';
import { buildLines, statsFor, learnsetFor } from '../src/monsters/generator/species.js';
import { MONSTERS, LOOKS, SPECS } from '../src/monsters/registry.js';
import { LINES } from '../data/monsters/lines.js';
import { MOVES } from '../data/moves/moves.js';
import { TYPES } from '../data/types/types.js';

test('Gleiche Beschreibung ergibt immer dasselbe Aussehen', () => {
  const spec = { plan: 'quad', temperament: 'B', type: 'elektro', stage: 3, ears: 'point', tail: 'zig', crest: 'spikes', seed: 5 };
  assert.deepEqual(makeLook(spec), makeLook(spec));
  assert.notDeepEqual(makeLook(spec), makeLook({ ...spec, seed: 6 }));
});

test('Zufallszahlen sind wiederholbar', () => {
  const a = rng(42);
  const b = rng(42);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});

test('Jede Kombination aus Bauplan, Wesensart und Merkmalen ergibt ein gültiges Aussehen', () => {
  let n = 0;
  for (const plan of PLANS) for (const t of TEMPERAMENTS) for (const ears of EARS) for (const tail of TAILS) for (const crest of CRESTS) {
    const look = makeLook({ plan, temperament: t, type: 'normal', stage: 2, ears, tail, crest, seed: n });
    const roles = new Set(look.parts.map((p) => p.r));
    for (const r of ['head', 'body', 'legs']) assert.ok(roles.has(r), `${plan}/${t}: Rolle ${r}`);
    for (const p of look.parts) {
      if (p.t === 'e') assert.ok(p.c.every(Number.isFinite) && p.c[2] > 0 && p.c[3] > 0);
      if (p.t === 'p') assert.ok(p.pts.length >= 3 && p.pts.flat().every(Number.isFinite));
    }
    n++;
  }
  assert.equal(n, PLANS.length * TEMPERAMENTS.length * EARS.length * TAILS.length * CRESTS.length);   // 3240 Varianten
});

test('Erzeugte Arten haben gültige Werte, Typen und Attacken', () => {
  for (const line of LINES) {
    for (const form of line.forms) {
      const sp = MONSTERS[form.id];
      assert.ok(sp, form.id);
      assert.ok(TYPES[sp.type], `${form.id}: Typ`);
      assert.ok(LOOKS[form.id], `${form.id}: Look`);
      for (const [, mv] of sp.learnset) assert.ok(MOVES[mv], `${form.id}: ${mv}`);
      for (const k of ['hp', 'atk', 'def', 'spd']) assert.ok(sp.base[k] > 0);
    }
  }
});

test('Entwicklungen verweisen auf echte Arten, nie im Kreis', () => {
  for (const [id, sp] of Object.entries(MONSTERS)) {
    if (!sp.evolvesFrom) continue;
    const parent = MONSTERS[sp.evolvesFrom.id];
    assert.ok(parent, `${id}: Vorstufe fehlt`);
    if (sp.evolvesFrom.stone) continue;                          // Stein-Entwicklung: kein Level
    assert.ok(parent.evolvesTo.includes(id));
    assert.ok(sp.evolvesFrom.level >= 16 && sp.evolvesFrom.level <= 100);
    const seen = new Set([id]);                                  // Kette nach oben darf nie im Kreis laufen
    for (let cur = parent, from = sp.evolvesFrom.id; ; cur = MONSTERS[cur.evolvesFrom.id]) {
      assert.ok(!seen.has(from), `${id}: Entwicklungs-Kreis`);
      seen.add(from);
      if (!cur.evolvesFrom) break;
      from = cur.evolvesFrom.id;
    }
    assert.ok(parent.evolvesFrom ? parent.evolvesFrom.level < sp.evolvesFrom.level : true, `${id}: Level-Reihenfolge`);
  }
});

test('Keine zwei Arten sehen gleich aus, keine Namen oder IDs doppelt', () => {
  const looks = Object.values(LOOKS).map((l) => JSON.stringify(l));
  assert.equal(new Set(looks).size, looks.length);
  const names = Object.values(MONSTERS).map((m) => m.name.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  assert.equal(new Set(Object.keys(MONSTERS)).size, Object.keys(MONSTERS).length);
});

test('Keine zwei erzeugten Arten haben dieselbe Merkmals-Kombination', () => {
  const sigs = Object.values(SPECS).map(signature);
  assert.equal(new Set(sigs).size, sigs.length, 'zwei Monster würden sich zu ähnlich sehen');
});

test('Namen beginnen verschieden (sonst heißen Fusionen gleich)', () => {
  const starts = Object.values(MONSTERS).map((m) => m.name.toLowerCase().slice(0, 5));
  assert.equal(new Set(starts).size, starts.length);
});

test('Wesensarten verteilen die Werte unterschiedlich, Entwicklungen sind stärker', () => {
  const a = statsFor('A', 2);
  const b = statsFor('B', 2);
  assert.ok(a.def > b.def && b.spd > a.spd);
  const sum = (s) => s.hp + s.atk + s.def + s.spd;
  assert.ok(sum(statsFor('A', 3)) > sum(a) * 1.4);
  assert.equal(learnsetFor('geist').length, 8);
});

test('buildLines baut aus einer Linie alle Formen und Rückverweise', () => {
  const r = buildLines([{ id: 't', temperament: 'A', type: 'gestein', plan: 'blob', seed: 1, forms: [
    { id: 'x1', name: 'Xeins', stage: 2 }, { id: 'x2', name: 'Xzwei', stage: 3, from: 'x1', level: 30 },
  ] }]);
  assert.deepEqual(Object.keys(r.monsters), ['x1', 'x2']);
  assert.deepEqual(r.monsters.x1.evolvesTo, ['x2']);
  assert.equal(r.monsters.x2.evolvesFrom.level, 30);
});
