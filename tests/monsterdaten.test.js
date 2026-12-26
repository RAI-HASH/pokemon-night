// Prüft die Monster-Daten: Looks, Typen, Attacken, Einzigartigkeit.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MONSTERS } from '../src/monsters/registry.js';
import { LOOKS } from '../src/monsters/registry.js';
import { TYPES, EFFECT } from '../data/types/types.js';
import { MOVES } from '../data/moves/moves.js';
import startdorf from '../data/maps/startdorf.js';
import fluesterwald from '../data/maps/fluesterwald.js';
import kristallhoehle from '../data/maps/kristallhoehle.js';
import kristallstadt from '../data/maps/kristallstadt.js';

test('Jedes Monster hat ein Aussehen und gültige Werte', () => {
  for (const [id, sp] of Object.entries(MONSTERS)) {
    assert.ok(LOOKS[id], `${id}: Look fehlt`);
    assert.ok(TYPES[sp.type], `${id}: Typ ${sp.type} unbekannt`);
    for (const k of ['hp', 'atk', 'def', 'spd']) assert.ok(sp.base[k] > 0, `${id}: ${k}`);
    assert.ok(sp.catchRate > 0 && sp.catchRate <= 255);
    assert.ok(sp.learnset.some(([lv]) => lv === 1), `${id}: braucht eine Start-Attacke`);
    for (const [, mv] of sp.learnset) assert.ok(MOVES[mv], `${id}: ${mv}`);
  }
});

test('Alle Looks haben die wichtigen Rollen (für die Fusion)', () => {
  for (const [id, look] of Object.entries(LOOKS)) {
    const roles = new Set(look.parts.map((p) => p.r));
    for (const r of ['head', 'body', 'legs']) assert.ok(roles.has(r), `${id}: Rolle ${r} fehlt`);
  }
});

test('Keine zwei Monster sehen gleich aus und keine Namen doppelt', () => {
  const looks = Object.values(LOOKS).map((l) => JSON.stringify(l));
  assert.equal(new Set(looks).size, looks.length);
  const names = Object.values(MONSTERS).map((m) => m.name);
  assert.equal(new Set(names).size, names.length);
});

test('Typ-Tabelle und Attacken benutzen nur bekannte Typen', () => {
  for (const [a, row] of Object.entries(EFFECT)) {
    assert.ok(TYPES[a], a);
    for (const [d, f] of Object.entries(row)) {
      assert.ok(TYPES[d], d);
      assert.ok(f > 0, 'Faktor 0 gibt es nicht: Schaden wäre sonst trotzdem 1');
    }
  }
  for (const [id, mv] of Object.entries(MOVES)) assert.ok(TYPES[mv.type], `${id}: Typ`);
});

test('Alle Begegnungs-Tabellen verweisen auf echte Monster', () => {
  for (const m of [startdorf, fluesterwald, kristallhoehle, kristallstadt]) {
    for (const e of m.encounters ?? []) {
      assert.ok(MONSTERS[e.species], `${m.id}: ${e.species}`);
      assert.ok(e.min <= e.max && e.weight > 0);
    }
  }
});

test('Jede platzierte Art taucht irgendwo in freier Wildbahn auf', () => {
  const found = new Set();
  for (const m of [startdorf, fluesterwald, kristallhoehle, kristallstadt]) {
    for (const e of m.encounters ?? []) found.add(e.species);
  }
  for (const [id, sp] of Object.entries(MONSTERS)) {
    if (sp.unplaced) continue;                     // erzeugte Arten, die noch keine Karte haben
    assert.ok(found.has(id), `${id} ist nirgends zu finden`);
  }
});
