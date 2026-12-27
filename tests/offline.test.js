// Offline-Modus und alte Spielstände: Alles, was das Spiel lädt, steht im Service Worker; frühere Spielstände laufen weiter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SW = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');

const filesInSw = () => {
  const start = SW.indexOf('const FILES = [');
  const block = SW.slice(start, SW.indexOf('];', start));
  return [...block.matchAll(/^\s+'([^']+)',/gm)].map((m) => path.resolve(ROOT, 'public', m[1])).filter((p) => !p.endsWith(`${path.sep}public`));
};

/** Folgt allen import-Zeilen ab dem Einstieg und gibt alle JS-Dateien zurück, die der Browser lädt. */
function ladeKette(start) {
  const gesehen = new Set();
  const rest = [start];
  while (rest.length) {
    const f = rest.pop();
    if (gesehen.has(f)) continue;
    gesehen.add(f);
    const code = fs.readFileSync(f, 'utf8');
    for (const m of code.matchAll(/(?:import|export)\s[^'"`;]*?from\s+['"](\.[^'"]+)['"]|import\s+['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)/g)) {
      const rel = m[1] ?? m[2] ?? m[3];
      rest.push(path.resolve(path.dirname(f), rel));
    }
  }
  return [...gesehen];
}

test('Jede JS-Datei, die das Spiel lädt, steht im Service Worker (public/sw.js → FILES)', () => {
  const imWorker = new Set(filesInSw());
  const geladen = ladeKette(path.join(ROOT, 'src/main.js'));
  assert.ok(geladen.length > 100, 'Import-Kette zu kurz, Test kaputt?');
  const fehlt = geladen.filter((f) => !imWorker.has(f)).map((f) => path.relative(ROOT, f));
  assert.deepEqual(fehlt, [], 'Diese Dateien fehlen in public/sw.js bei FILES');
});

test('Service Worker: jede Datei in FILES gibt es wirklich', () => {
  const fehlt = filesInSw().filter((f) => !fs.existsSync(f)).map((f) => path.relative(ROOT, f));
  assert.deepEqual(fehlt, []);
});

test('Service Worker: CACHE_VERSION ist eine ganze Zahl und mindestens 69 (letzte Runde: 68)', () => {
  const v = Number(/const CACHE_VERSION = (\d+);/.exec(SW)?.[1]);
  assert.ok(Number.isInteger(v) && v >= 69, `CACHE_VERSION ist ${v}`);
});

test('Ein Spielstand aus früherer Zeit (ohne neue Merker) lässt sich auswerten und wird ergänzt', async () => {
  const { progressOf } = await import('../src/systems/quests/quests.js');
  const { sprichUndBuche, fortschritt, komplettZaehler } = await import('../src/systems/chronik/chronik.js');
  const { bekannte, zaehle } = await import('../src/systems/weltkarte/weltkarte.js');
  const alt = { flags: { defeated: {}, badges: [], abilities: {}, taken: {} }, items: {}, money: 0 };    // ohne visited, quests, chronik
  assert.deepEqual([...bekannte(alt.flags.visited ?? {})], []);
  assert.deepEqual(zaehle(alt.flags.visited ?? {}).besucht, 0);
  assert.equal(komplettZaehler(alt.flags).komplett, 0);
  assert.equal(fortschritt('birkenau', alt.flags).chronik[0], 0);
  const r = sprichUndBuche('birkenau', alt);                          // legt flags.chronik selbst an
  assert.equal(alt.flags.chronik.birkenau, 1);
  assert.ok(r.lines.length > 2);
  assert.equal(progressOf({ id: 'x', kind: 'visited', n: 3 }, { flags: alt.flags }).have, 0);
});
