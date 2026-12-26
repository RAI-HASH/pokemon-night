// Nebenquests: Daten stimmen, Ablauf (annehmen, prüfen, abgeben, Kette), Auftragsbuch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUEST_GIVERS } from '../data/story/quests.js';
import { ORT_GEBER } from '../src/systems/quests/quests-orte.js';
import { MAPS } from '../data/maps/index.js';
import { ITEMS } from '../data/items/items.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { createMonster } from '../src/monsters/monster.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { MOVES } from '../data/moves/moves.js';
import { TRAINERS, BADGE_TOTAL } from '../data/trainers/trainers.js';
import { QUESTS, progressOf, talkToGiver, currentQuest, questLog, questById } from '../src/systems/quests/quests.js';

const KINDS = ['item', 'catch', 'dexcount', 'level', 'fusion', 'tower', 'have', 'party', 'power', 'badges', 'defeat', 'typecaught', 'evolved', 'visited'];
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
    if (q.kind === 'catch' || q.kind === 'have') for (const s of q.species) assert.ok(MONSTERS[s], `${q.id}: Art ${s}`);
    if (q.kind === 'party') assert.ok(q.n >= 1 && q.n <= 6, q.id);
    if (q.kind === 'power') assert.ok(q.power <= Math.max(...Object.values(MOVES).map((m) => m.power ?? 0)), `${q.id}: zu stark`);
    if (q.kind === 'badges') assert.ok(q.n <= BADGE_TOTAL, q.id);
    if (q.kind === 'defeat') for (const t of q.trainers) assert.ok(TRAINERS[t], `${q.id}: Trainer ${t}`);
    if (q.kind === 'typecaught') assert.ok(Object.values(MONSTERS).filter((m) => m.type === q.type).length >= q.n, `${q.id}: zu wenige Arten`);
    if (q.kind === 'evolved') {
      const arten = Object.values(MONSTERS).filter((m) => m.evolvesFrom && (q.how === 'stone' ? m.evolvesFrom.stone : !m.evolvesFrom.stone));
      assert.ok(arten.length >= q.n, `${q.id}: nur ${arten.length} Entwicklungen`);
    }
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

test('Neue Arten: Stein-Entwicklung, Team-Level, Attacken-Stärke, Orden, Besiegte, Typ-Arten', () => {
  const g = neu({ flags: { badges: ['a', 'b', 'c'], defeated: { zk_brann: true, zk_ilka: true }, dex: { seen: {}, caught: { nachtfang: true, finsterhirsch: true } } } });
  assert.equal(progressOf(questById('orden_3'), g).met, true);
  assert.equal(progressOf(questById('orden_6'), g).met, false);
  assert.equal(progressOf(questById('jagd_zirkler'), g).have, 2);
  assert.equal(progressOf(questById('typ_nacht'), g).have, 2);
  g.flags.dex.caught.schattenfalke = true;
  assert.equal(progressOf(questById('typ_nacht'), g).met, true);

  assert.equal(progressOf(questById('team_3'), g).met, false);
  g.party.push(createMonster('fluffo', 20), createMonster('glimmo', 25), createMonster('tropfi', 19));
  assert.equal(progressOf(questById('team_3'), g).have, 2);
  g.party[2].level = 20;
  assert.equal(progressOf(questById('team_3'), g).met, true);
  g.box.push(createMonster('laubi', 50));                      // die Box zählt beim Team-Auftrag nicht
  assert.equal(progressOf(questById('team_6_30'), g).have, 0);

  const kraft = progressOf(questById('kraft_60'), g);
  assert.ok(kraft.have > 0 && kraft.text);

  const e = neu({ party: [createMonster('zunderfux', 30), createMonster('brandjaeger', 30), createMonster('zapparo', 30)] });
  assert.equal(progressOf(questById('reif_3'), e).have >= 0, true);
  assert.equal(progressOf(questById('stein_1'), e).have, 1);
  assert.equal(progressOf(questById('stein_1'), e).met, true);
});

test('Jede Auftrags-Kette der neuen Orte lässt sich von vorn bis hinten erledigen', () => {
  for (const g of ORT_GEBER) {
    const game = neu();
    const giver = { quests: g.quests };
    talkToGiver(giver, game);                                          // erste Aufgabe annehmen
    for (const id of g.quests) {
      const q = questById(id);
      assert.equal(game.flags.quests[id], 'open', `${id} wurde nicht angenommen`);
      if (q.kind === 'catch') for (const s of q.species) game.flags.dex.caught[s] = true;
      if (q.kind === 'item') game.items[q.item] = (game.items[q.item] ?? 0) + q.n;
      if (q.kind === 'defeat') for (const t of q.trainers) (game.flags.defeated ??= {})[t] = true;
      if (q.kind === 'party') game.party = Array.from({ length: q.n }, () => createMonster('fluffo', q.level));
      if (q.kind === 'level') game.party = [createMonster('fluffo', q.level)];
      const r = talkToGiver(giver, game);
      assert.equal(r.finished, true, `${id}: nicht abgeschlossen`);
      assert.equal(game.flags.quests[id], 'done');
    }
    assert.equal(currentQuest(game.flags, giver), null);
    assert.ok(game.money > 0);
  }
});
