// Textpflege: Kein kaputter, leerer oder zu langer Text in Karten, Figuren, Aufgaben und Dorfleben. Nachttexte der Einwohner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { QUESTS } from '../src/systems/quests/quests.js';
import { THEMEN } from '../data/story/dorfleben.js';
import { World } from '../src/world/world.js';

const MAX = 96;      // so viel passt sicher in drei Zeilen des Textfelds (ca. 33 Zeichen pro Zeile)

/** Alle Textstücke eines Eintrags (String, Liste oder Objekt mit text/lines) einsammeln. */
function zeilen(e, out = []) {
  if (typeof e === 'string') out.push(e);
  else if (Array.isArray(e)) e.forEach((x) => zeilen(x, out));
  return out;
}

function pruefe(quelle, z, fehler) {
  const text = z.includes('|') ? z.slice(z.indexOf('|') + 1) : z;
  if (z.includes('|') && !/^[^|]{1,34}\|/.test(z)) fehler.push(`${quelle}: Sprecher unsauber: ${z}`);
  if (!text.trim()) fehler.push(`${quelle}: leere Zeile`);
  if (text !== text.trim()) fehler.push(`${quelle}: Leerzeichen am Rand: "${z}"`);
  if (/undefined|null|\[object|NaN|\{[a-zA-Z]+\}/.test(z)) fehler.push(`${quelle}: kaputter Platzhalter: ${z}`);
  if (/ {2}/.test(text)) fehler.push(`${quelle}: doppeltes Leerzeichen: ${z}`);
  if (text.length > MAX) fehler.push(`${quelle}: zu lang (${text.length}): ${z}`);
}

test('Karten: Figuren und Schilder haben saubere, nicht zu lange Texte', () => {
  const fehler = [];
  for (const m of Object.values(MAPS)) {
    for (const [i, n] of (m.npcs ?? []).entries()) {
      for (const z of zeilen([n.text, n.textNacht, n.after])) pruefe(`${m.id} Figur ${i}`, z, fehler);
    }
    for (const [k, e] of Object.entries(m.interact ?? {})) {
      for (const z of zeilen([typeof e === 'object' && !Array.isArray(e) ? [e.text, e.lockedText] : e])) pruefe(`${m.id} ${k}`, z, fehler);
    }
  }
  assert.deepEqual(fehler.slice(0, 15), []);
});

test('Aufgaben: alle Texte sind sauber', () => {
  const fehler = [];
  for (const q of QUESTS) {
    for (const z of zeilen([q.ask, q.again, q.done, q.after])) pruefe(q.id, z, fehler);
    assert.ok(q.hint.length <= 42, `${q.id}: Hinweis zu lang (${q.hint.length})`);
    assert.ok(q.title.length <= 30, `${q.id}: Titel zu lang`);
  }
  assert.deepEqual(fehler.slice(0, 15), []);
});

test('Dorfleben: jedes Thema hat Tag- und Nachttexte, Nachttexte unterscheiden sich von den Tagtexten', () => {
  const fehler = [];
  for (const [id, t] of Object.entries(THEMEN)) {
    assert.ok(t.nacht?.length >= 4, `${id}: zu wenige Nachttexte`);
    assert.ok(t.texte.length >= 4, `${id}: zu wenige Tagtexte`);
    for (const z of zeilen([t.texte, t.nacht])) pruefe(`Thema ${id}`, z, fehler);
    const tag = new Set(zeilen(t.texte));
    for (const z of zeilen(t.nacht)) assert.ok(!tag.has(z), `${id}: Nachttext gleich Tagtext: ${z}`);
  }
  assert.deepEqual(fehler, []);
});

test('Einwohner sagen nachts andere Sätze als tagsüber', () => {
  const m = MAPS.birkenau;
  assert.ok(m.npcs.filter((n) => n.wander).length > 0);
  for (const n of m.npcs.filter((x) => x.wander)) assert.ok(n.textNacht && n.textNacht !== n.text, 'Nachttext fehlt');
  const w = new World(m, { x: 12, y: 8, dir: 'up' });
  const n = w.npcs.find((x) => x.wander);
  const gefragt = [];
  w.onInteract = (e) => gefragt.push(e);
  const frage = (phase) => {
    w.env = { phase, weather: 'klar' };
    n.cool = 99; n.moving = false;                      // bleibt stehen
    Object.assign(w.p, { x: n.x, y: n.y + 1, dir: 'up', moving: false });
    gefragt.length = 0;
    w.update(0.01, { consume: (k) => k === 'a', consumeDirPress: () => null, isDown: () => false });
    return gefragt[0];
  };
  assert.deepEqual(frage('tag'), n.text);
  assert.deepEqual(frage('nacht'), n.textNacht);
  assert.deepEqual(frage('abend'), n.text);
});
