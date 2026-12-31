// Nebenquests: Daten stimmen, Ablauf (annehmen, prüfen, abgeben, Kette), Auftragsbuch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUEST_GIVERS } from '../data/story/quests.js';
import { ORT_GEBER } from '../src/systems/quests/quests-orte.js';
import { MAPS } from '../data/maps/index.js';
import { ITEMS } from '../data/items/items.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { QUESTS, progressOf, talkToGiver, currentQuest, questLog, questById } from '../src/systems/quests/quests.js';

const KINDS = ['item', 'visited'];                                     // nur noch Abenteuer-Aufgaben (keine Monster)
const neu = (extra = {}) => ({
  flags: { quests: {}, visited: {}, ...extra.flags },
  items: extra.items ?? {}, money: 0, itemName: (id) => ITEMS[id].name,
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
  }
});

test('Figuren: Aufgaben existieren, letzte jeder Kette hat "after", Platz ist frei und begehbar', () => {
  const benutzt = new Set();
  for (const g0 of QUEST_GIVERS) {
    const g = { ...g0, quests: g0.quests.filter((id) => questById(id)) };   // Aufgaben aus der Monster-Zeit sind aussortiert
    if (!g.quests.length) { assert.ok(!MAPS[g.map]?.npcs.some((n) => n.x === g.x && n.y === g.y && n.questIds), `${g.map}: leere Figur`); continue; }
    for (const id of g.quests) { assert.ok(!benutzt.has(id), `${id} doppelt vergeben`); benutzt.add(id); }
    assert.ok(questById(g.quests.at(-1)).after?.length, `${g.quests.at(-1)}: after fehlt`);
    const m = MAPS[g.map];
    assert.ok(m, g.map);
    assert.equal(TILE_INFO[m.rows[g.y][g.x]].solid, false, `${g.map} ${g.x},${g.y} ist fest`);
    assert.ok(!m.warps?.[`${g.x},${g.y}`] && !m.interact?.[`${g.x},${g.y}`], `${g.map} ${g.x},${g.y}: Tür oder Schild`);
    const gleich = m.npcs.filter((n) => n.x === g.x && n.y === g.y);
    assert.equal(gleich.length, 1, `${g.map} ${g.x},${g.y}: mehrere Figuren`);
    assert.ok(gleich[0].questIds, 'Figur hängt an der Karte');
  }
  for (const g of ORT_GEBER) {                                         // Auftraggeber der neuen Orte: Platz wird beim Bau gesucht
    const m = MAPS[g.ort];
    const fig = m.npcs.find((n) => n.questIds === g.quests);
    assert.ok(fig, `${g.ort}: Auftraggeber ${g.name} hat keinen Platz`);
    assert.equal(TILE_INFO[m.rows[fig.y][fig.x]].solid, false);
    assert.equal(m.npcs.filter((n) => n.x === fig.x && n.y === fig.y).length, 1, `${g.ort}: zwei Figuren auf einem Feld`);
    assert.ok(questById(g.quests.at(-1)).after?.length, `${g.quests.at(-1)}: after fehlt`);
    for (const id of g.quests) { assert.ok(!benutzt.has(id), `${id} doppelt`); benutzt.add(id); }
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
  g.items.heiltrank = 4;
  r = talkToGiver(giver, g);
  assert.equal(r.finished, true);
  assert.equal(g.items.heiltrank, 1);                                  // 3 abgegeben
  assert.equal(g.money, 400);
  assert.equal(g.items.kraftelixier, 2);
  assert.equal(g.flags.quests.beeren_1, 'done');
  assert.equal(g.flags.quests.beeren_2, 'open');                       // nächste Aufgabe angenommen
  assert.equal(currentQuest(g.flags, giver).id, 'beeren_2');
});

test('Alle Aufgaben erledigt: die Figur sagt nur noch den Schlusstext', () => {
  const q = QUESTS.find((x) => x.after);
  const g = neu({ flags: { quests: { [q.id]: 'done' } } });
  const r = talkToGiver({ quests: [q.id] }, g);
  assert.equal(r.finished, false);
  assert.deepEqual(r.lines, q.after);
});

test('Ist die Aufgabe schon erfüllt, wird sie beim ersten Gespräch sofort abgeschlossen', () => {
  const q = QUESTS.find((x) => x.kind === 'visited');
  const g = neu({ flags: { visited: Object.fromEntries(Array.from({ length: q.n }, (_, i) => [`ort${i}`, true])) } });
  const r = talkToGiver({ quests: [q.id] }, g);
  assert.equal(r.finished, true);
  assert.equal(g.flags.quests[q.id], 'done');
  assert.ok(g.money > 0);
});

test('Auftragsbuch: offene zuerst, dann erledigte; nur angenommene Aufgaben', () => {
  const [a, b] = QUESTS.filter((x) => x.kind === 'item');
  const g = neu({ flags: { quests: { [a.id]: 'done', [b.id]: 'open' } } });
  const log = questLog(g);
  assert.deepEqual(log.map((r) => r.quest.id), [b.id, a.id]);
  assert.equal(log[0].done, false);
  assert.equal(log[1].done, true);
  assert.ok(log[0].progress.text);
});

test('Keine Aufgabe will mehr Monster: nur Material, Gegenstände oder Orte', () => {
  for (const q of QUESTS) {
    assert.ok(KINDS.includes(q.kind), q.id);
    assert.ok(!/Monsterdex|fangen|gefangen|Trainer|\bOrden|Pokémon|\bTeam\b|Level/i.test([...q.ask, ...q.again, q.hint].join(' ')), `${q.id}: Text aus der Monster-Zeit`);
  }
});

test('Jede Auftrags-Kette der neuen Orte lässt sich von vorn bis hinten erledigen', () => {
  for (const g of ORT_GEBER) {
    const game = neu();
    const giver = { quests: g.quests };
    talkToGiver(giver, game);                                          // erste Aufgabe annehmen
    for (const id of g.quests) {
      const q = questById(id);
      assert.equal(game.flags.quests[id], 'open', `${id} wurde nicht angenommen`);
      if (q.kind === 'item') game.items[q.item] = (game.items[q.item] ?? 0) + q.n;
      if (q.kind === 'visited') for (let i = 0; i < q.n; i++) game.flags.visited[`ort${i}`] = true;
      const r = talkToGiver(giver, game);
      assert.equal(r.finished, true, `${id}: nicht abgeschlossen`);
      assert.equal(game.flags.quests[id], 'done');
    }
    assert.equal(currentQuest(game.flags, giver), null);
    assert.ok(game.money > 0);
  }
});
