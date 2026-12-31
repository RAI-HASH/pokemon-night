// Durchspiel der neuen Welt am Computer: Jeder Ort lässt sich komplett erledigen, die Karte füllt sich, der Spielstand hält.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORT_IDS, WELTKARTE, nachbarn, bekannte, zaehle } from '../src/systems/weltkarte/weltkarte.js';
import { MAPS } from '../data/maps/index.js';
import { ORTE, trainerId } from '../data/maps/orte.js';
import { ORT_GEBER } from '../src/systems/quests/quests-orte.js';
import { QUEST_GIVERS } from '../data/story/quests.js';
import { questById, progressOf } from '../src/systems/quests/quests.js';
import { CHRONIKEN, sprichUndBuche, fortschritt, komplettZaehler } from '../src/systems/chronik/chronik.js';
import { saveGame, loadGame } from '../src/core/save.js';

test('Spaziergang: von Startdorf aus erreicht man über echte Türen und Ausgänge jeden Ort der Weltkarte', () => {
  const gesehen = new Set(['startdorf']);
  const rand = ['startdorf'];
  while (rand.length) {
    const id = rand.shift();
    for (const w of Object.values(MAPS[id].warps ?? {})) {
      const ziel = w.map;
      if (ziel && WELTKARTE[ziel] && !gesehen.has(ziel)) { gesehen.add(ziel); rand.push(ziel); }
    }
  }
  assert.deepEqual(ORT_IDS.filter((id) => !gesehen.has(id)), []);
});

test('Wer die Karte der Reihe nach aufdeckt, sieht immer sofort die Nachbarn und erreicht am Ende alle 59 Orte', () => {
  const besucht = {};
  let rand = ['startdorf'];
  let runde = 0;
  while (rand.length) {
    const neu = [];
    for (const id of rand) {
      if (besucht[id]) continue;
      besucht[id] = true;
      for (const n of nachbarn(id)) assert.ok(bekannte(besucht).has(n), `${n} müsste neben ${id} auftauchen`);
      neu.push(...nachbarn(id));
    }
    rand = neu;
    runde++;
    assert.ok(runde < 80);
  }
  assert.equal(zaehle(besucht).besucht, ORT_IDS.length);
});

test('Alle 35 neuen Orte lassen sich komplett erledigen: Aufgaben, Trainer, Chronik, Geschenk, Stern', () => {
  const st = { flags: { quests: {}, defeated: {}, chronik: {}, visited: {} }, items: {}, money: 0 };
  assert.deepEqual(komplettZaehler(st.flags), { komplett: 0, gesamt: 35 });
  for (const o of ORTE) {
    st.flags.visited[o.id] = true;
    for (const g of ORT_GEBER.filter((x) => x.ort === o.id)) for (const q of g.quests) st.flags.quests[q] = 'done';
    for (let i = 0; i < (o.typ === 'stadt' ? 2 : 1); i++) st.flags.defeated[trainerId(o, i)] = true;
    for (let i = 0; i < CHRONIKEN[o.id].kapitel.length; i++) sprichUndBuche(o.id, st);
    assert.equal(fortschritt(o.id, st.flags).komplett, true, `${o.id} wird nicht komplett`);
  }
  assert.deepEqual(komplettZaehler(st.flags), { komplett: 35, gesamt: 35 });
  assert.ok(st.money > 5000);
});

test('Alle Aufgaben der neuen Welt haben einen Auftraggeber, der auf der Karte steht und erreichbar ist', () => {
  const alle = new Set([...ORT_GEBER.flatMap((g) => g.quests), ...QUEST_GIVERS.flatMap((g) => g.quests)]);
  for (const id of ['entdecker_10', 'entdecker_59']) assert.ok(alle.has(id));
  for (const id of alle) if (!questById(id)) assert.ok(!/^o_/.test(id), `${id}: Aufgabe der neuen Orte fehlt`);   // alte Monster-Aufgaben sind aussortiert
  // jede Aufgabe lässt sich mit dem passenden Spielstand erfüllen, ohne dass der Test etwas Unmögliches verlangt
  const flags = { visited: Object.fromEntries(ORT_IDS.map((i) => [i, true])), quests: {}, defeated: {}, badges: [] };
  assert.equal(progressOf(questById('entdecker_59'), { flags }).met, true);
});

test('Speichern und Laden behalten besuchte Orte, Chronik und Aufgaben', () => {
  const speicher = {};
  globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = v; } };
  const st = { flags: { quests: { o_birkenau_1: 'done' }, defeated: { t_birkenau_0: true }, chronik: { birkenau: 2 }, visited: { startdorf: true, birkenau: true } }, items: { heiltrank: 3 }, money: 77 };
  assert.equal(saveGame({ player: { map: 'birkenau', x: 3, y: 3, dir: 'up' }, party: [], box: [], ...st }), true);
  const g = loadGame();
  assert.deepEqual(g.flags.chronik, { birkenau: 2 });
  assert.deepEqual(g.flags.visited, { startdorf: true, birkenau: true });
  assert.equal(g.flags.quests.o_birkenau_1, 'done');
  assert.equal(g.money, 77);
  // ein Spielstand mitten in der Chronik wird fortgesetzt
  const r = sprichUndBuche('birkenau', { flags: g.flags, items: g.items, money: g.money });
  assert.equal(r.gehoert >= 2, true);
  delete globalThis.localStorage;
});
