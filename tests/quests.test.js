// Nebenquests: Daten stimmen, Ablauf (annehmen, prüfen, abgeben, Kette), Auftragsbuch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTS, QUEST_GIVERS } from '../data/story/quests.js';
import { MAPS } from '../data/maps/index.js';
import { ITEMS } from '../data/items/items.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { createMonster } from '../src/monsters/monster.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { progressOf, talkToGiver, currentQuest, questLog, questById } from '../src/systems/quests/quests.js';

const KINDS = ['item', 'catch', 'dexcount', 'level', 'fusion', 'tower'];
const neu = (extra = {}) => ({
  flags: { quests: {}, dex: { seen: {}, caught: {} }, ...extra.flags },
  party: extra.party ?? [], box: extra.box ?? [], items: extra.items ?? {}, money: 0, itemName: (id) => ITEMS[id].name,
});

test('Aufgaben: eindeutige IDs, gültige Arten, Texte und Belohnungen', () => {
  const ids = new Set();
  for (const q of QUESTS) {
    assert.ok(!ids.has(q.id), `doppelte ID ${q.id}`);
    ids.add(q.id);
    assert.ok(KINDS.includes(q.kind), `${q.id}: Art ${q.kind}`);
    for (const f of ['ask', 'again', 'done']) assert.ok(Array.isArray(q[f]) && q[f].length > 0, `${q.id}: ${f}`);
    assert.ok(q.title);
    assert.ok(q.hint && q.hint.length <= 40, `${q.id}: Hinweis fehlt oder ist zu lang`);
    assert.ok(q.reward.money > 0, `${q.id}: Geld`);
    for (const item of Object.keys(q.reward.items ?? {})) assert.ok(ITEMS[item], `${q.id}: Gegenstand ${item}`);
    if (q.kind === 'item') assert.ok(ITEMS[q.item] && q.n > 0, q.id);
    if (q.kind === 'catch') for (const s of q.species) assert.ok(MONSTERS[s], `${q.id}: Art ${s}`);
  }
});

test('Figuren: Aufgaben existieren, letzte jeder Kette hat "after", Platz ist frei und begehbar', () => {
  const benutzt = new Set();
  for (const g of QUEST_GIVERS) {
    for (const id of g.quests) { assert.ok(questById(id), id); assert.ok(!benutzt.has(id), `${id} doppelt vergeben`); benutzt.add(id); }
    assert.ok(questById(g.quests.at(-1)).after?.length, `${g.quests.at(-1)}: after fehlt`);
    const m = MAPS[g.map];
    assert.ok(m, g.map);
    assert.equal(TILE_INFO[m.rows[g.y][g.x]].solid, false, `${g.map} ${g.x},${g.y} ist fest`);
    assert.ok(!m.warps?.[`${g.x},${g.y}`] && !m.interact?.[`${g.x},${g.y}`], `${g.map} ${g.x},${g.y}: Tür oder Schild`);
    const gleich = m.npcs.filter((n) => n.x === g.x && n.y === g.y);
    assert.equal(gleich.length, 1, `${g.map} ${g.x},${g.y}: mehrere Figuren`);
    assert.ok(gleich[0].questIds, 'Figur hängt an der Karte');
  }
  for (const q of QUESTS) assert.ok(benutzt.has(q.id), `${q.id} hat keine Figur`);
});

test('Gegenstands-Aufgabe: annehmen, noch nicht fertig, abgeben mit Belohnung, Kette geht weiter', () => {
  const g = neu();
  const giver = { quests: ['beeren_1', 'beeren_2', 'beeren_3'] };
  let r = talkToGiver(giver, g);
  assert.equal(r.finished, false);
  assert.equal(g.flags.quests.beeren_1, 'open');
  r = talkToGiver(giver, g);
  assert.ok(r.lines.some((l) => l.includes('0/3')));
  g.items.heilbeere = 4;
  r = talkToGiver(giver, g);
  assert.equal(r.finished, true);
  assert.equal(g.items.heilbeere, 1);                                  // 3 abgegeben
  assert.equal(g.money, 400);
  assert.equal(g.items.kraftelixier, 2);
  assert.equal(g.flags.quests.beeren_1, 'done');
  assert.equal(g.flags.quests.beeren_2, 'open');                       // nächste Aufgabe angenommen
  assert.equal(currentQuest(g.flags, giver).id, 'beeren_2');
});

test('Alle Aufgaben erledigt: die Figur sagt nur noch den Schlusstext', () => {
  const g = neu({ flags: { quests: { fusion_1: 'done' } } });
  const r = talkToGiver({ quests: ['fusion_1'] }, g);
  assert.equal(r.finished, false);
  assert.deepEqual(r.lines, questById('fusion_1').after);
});

test('Fortschritt: Fangen, Level, Dex-Zahl, Fusion, Turm', () => {
  const g = neu();
  assert.equal(progressOf(questById('fang_saegehai'), g).met, false);
  g.flags.dex.caught.saegehai = true;
  assert.equal(progressOf(questById('fang_saegehai'), g).met, true);

  assert.equal(progressOf(questById('level_30'), g).met, false);
  g.box.push(createMonster('fluffo', 31));                              // auch die Box zählt
  assert.equal(progressOf(questById('level_30'), g).met, true);

  assert.equal(progressOf(questById('dex_10'), g).met, false);
  for (const id of Object.keys(MONSTERS).slice(0, 10)) g.flags.dex.caught[id] = true;
  assert.equal(progressOf(questById('dex_10'), g).met, true);

  assert.equal(progressOf(questById('fusion_1'), g).met, false);
  g.party.push({ ...createMonster('fluffo', 5), custom: { name: 'X' } });
  assert.equal(progressOf(questById('fusion_1'), g).met, true);

  assert.equal(progressOf(questById('turm_1'), g).met, false);
  g.flags.tower = { best: 5, wins: 1 };
  assert.equal(progressOf(questById('turm_1'), g).met, true);
  assert.equal(progressOf(questById('turm_3'), g).met, false);
});

test('Ist die Aufgabe schon erfüllt, wird sie beim ersten Gespräch sofort abgeschlossen', () => {
  const g = neu({ party: [createMonster('fluffo', 35)] });
  const r = talkToGiver({ quests: ['level_30', 'level_50'] }, g);
  assert.equal(r.finished, true);
  assert.equal(g.flags.quests.level_30, 'done');
  assert.equal(g.money, 2000);
});

test('Auftragsbuch: offene zuerst, dann erledigte; nur angenommene Aufgaben', () => {
  const g = neu({ flags: { quests: { beeren_1: 'done', fusion_1: 'open' } } });
  const log = questLog(g);
  assert.deepEqual(log.map((r) => r.quest.id), ['fusion_1', 'beeren_1']);
  assert.equal(log[0].done, false);
  assert.equal(log[1].done, true);
  assert.ok(log[0].progress.text);
});

test('Wer nur eine Dex-Aufgabe "alle" hat, braucht die Gesamtzahl der Dex-Einträge', () => {
  const g = neu();
  const p = progressOf(questById('dex_alle'), g);
  assert.ok(p.need > 0);
  assert.equal(p.met, false);
});
