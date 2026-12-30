// Nachspiel (Kapitel 2): Rhea-Rückkampf, Tür am Nachtgipfel, Schlafkammer mit dem Schlafenden, Stimmen nach der Liga.
import { MIT_MONSTERN } from '../data/spielmodus.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { ITEMS } from '../data/items/items.js';
import { meets } from '../src/world/gates.js';

const vorLiga = { defeated: {}, abilities: {}, badges: [], set: {}, starter: 'glimmo' };
const nachLiga = { ...vorLiga, defeated: { aeon: true, vael: true } };

test('Die Tür am Nachtgipfel führt in die Schlafkammer, aber erst nach dem Sieg über Aeon', () => {
  const w = MAPS.nachtgipfel.warps['4,6'];
  assert.equal(w.map, 'schlafkammer');
  assert.equal(meets(vorLiga, w.requires), false);
  assert.equal(meets(nachLiga, w.requires), true);
  assert.ok(w.lockedText.length > 0);
  assert.equal(MAPS.nachtgipfel.rows[6][4], 'A');
  assert.equal(MAPS.schlafkammer.warps['6,9'].map, 'nachtgipfel');
});

test('Rhea (Rückkampf) und der Schlafende haben Teams aus echten Arten, Geschenke aus echten Gegenständen', () => {
  for (const id of ['rhea_6', 'schlafender']) {
    const t = TRAINERS[id];
    assert.ok(t.reward > 0);
    const teams = t.teamBy ? Object.values(t.teamBy) : [t.team];
    for (const team of teams) for (const m of team) assert.ok(MONSTERS[m.species], `${id}: ${m.species}`);
    for (const item of Object.keys(t.gift ?? {})) assert.ok(ITEMS[item], `${id}: ${item}`);
  }
  assert.equal(TRAINERS.schlafender.team.length, 6);
  assert.ok(Math.max(...TRAINERS.schlafender.team.map((m) => m.level)) > Math.max(...TRAINERS.aeon.team.map((m) => m.level)), 'stärker als der Champion');
});

test('Rhea wartet in Startdorf erst nach der Liga, Oda hat dann neue Texte', { skip: !MIT_MONSTERN && 'Monster-Geschichte ist im Abenteuer aus (data/spielmodus.js)' }, () => {
  const npcs = MAPS.startdorf.npcs;
  const rhea = npcs.find((n) => n.trainer === 'rhea_6');
  assert.ok(rhea);
  assert.equal(meets(vorLiga, rhea.from), false);
  assert.equal(meets(nachLiga, rhea.from), true);
  const oda = npcs.filter((n) => n.look === 'granny' && n.x === 13 && n.y === 6);
  assert.equal(oda.length, 2);
  const sichtbar = (flags) => oda.filter((n) => (!n.until || !meets(flags, n.until)) && (!n.from || meets(flags, n.from)));
  assert.equal(sichtbar(vorLiga).length, 1);
  assert.equal(sichtbar(nachLiga).length, 1);
  assert.notEqual(sichtbar(vorLiga)[0], sichtbar(nachLiga)[0]);
  assert.ok(MAPS.startdorf.events.some((e) => e.battle === 'rhea_6' && e.requires.defeated === 'aeon'));
});

test('Schlafkammer: Szene löst den Kampf aus, Figur steht begehbar', { skip: !MIT_MONSTERN && 'Monster-Geschichte ist im Abenteuer aus (data/spielmodus.js)' }, () => {
  const m = MAPS.schlafkammer;
  assert.ok(m.events.some((e) => e.battle === 'schlafender'));
  const n = m.npcs.find((x) => x.trainer === 'schlafender');
  assert.ok(n);
  assert.notEqual(m.rows[n.y][n.x], '^');
});

test('Nach der Liga: Vael in der Kristallhöhle wechselt den Text, Städte haben neue Stimmen', { skip: !MIT_MONSTERN && 'Monster-Geschichte ist im Abenteuer aus (data/spielmodus.js)' }, () => {
  const vael = MAPS.kristallhoehle.npcs.filter((n) => n.look === 'magister');
  assert.equal(vael.length, 2);
  const sichtbar = (flags) => vael.filter((n) => (!n.until || !meets(flags, n.until)) && (!n.from || meets(flags, n.from)));
  assert.equal(sichtbar(vorLiga).length, 0);
  assert.equal(sichtbar({ ...vorLiga, defeated: { vael: true } }).length, 1);
  assert.equal(sichtbar(nachLiga).length, 1);
  for (const id of ['kristallstadt', 'salzbucht', 'voltburg', 'aschendorf', 'perlinsel']) {
    const stimmen = MAPS[id].npcs.filter((n) => n.from?.defeated === 'aeon');
    assert.ok(stimmen.length >= 1, id);
    assert.ok(stimmen.every((n) => n.text.length >= 2));
  }
});
