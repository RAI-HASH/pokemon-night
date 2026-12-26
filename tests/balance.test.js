// Balance der neuen Orte: Trainerstufen passen zur Umgebung, Belohnungen sprengen die Wirtschaft nicht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { ORTE, trainerId } from '../data/maps/orte.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { ORT_QUESTS, ORT_GEBER } from '../src/systems/quests/quests-orte.js';
import { CHRONIKEN } from '../src/systems/chronik/chronik.js';
import { ITEMS } from '../data/items/items.js';

const wildMax = (id) => Math.max(-Infinity, ...(MAPS[id].encounters ?? []).map((e) => e.max ?? e.min ?? 0));
const wildMin = (id) => Math.min(Infinity, ...(MAPS[id].encounters ?? []).map((e) => e.min ?? e.max ?? 99));

test('Trainerstufe jedes neuen Ortes passt zu den wilden Monstern der Eltern-Karte', () => {
  for (const o of ORTE) {
    const hi = wildMax(o.eltern);
    if (!Number.isFinite(hi)) continue;                                  // Eltern ohne wilde Monster (Ruinenstadt)
    const lo = wildMin(o.eltern);
    assert.ok(o.lv >= lo - 2, `${o.id}: Trainer Lv ${o.lv} zu schwach für ${o.eltern} (wild ab ${lo})`);
    assert.ok(o.lv <= hi + 4, `${o.id}: Trainer Lv ${o.lv} zu stark für ${o.eltern} (wild bis ${hi})`);
  }
});

test('Trainerteams: Stufen steigen innerhalb eines Ortes leicht an und weichen nicht weit von der Orts-Stufe ab', () => {
  for (const o of ORTE) {
    const n = o.typ === 'stadt' ? 2 : 1;
    let letzte = 0;
    for (let i = 0; i < n; i++) {
      const t = TRAINERS[trainerId(o, i)];
      assert.ok(t, `${o.id}: Trainer ${i} fehlt`);
      const stufen = t.team.map((m) => m.level);
      assert.ok(Math.max(...stufen) <= o.lv + 5, `${o.id}: Trainer ${i} zu stark`);
      assert.ok(Math.min(...stufen) >= o.lv - 1, `${o.id}: Trainer ${i} zu schwach`);
      assert.ok(Math.max(...stufen) >= letzte, `${o.id}: Trainer ${i} schwächer als der vorige`);
      letzte = Math.max(...stufen);
    }
  }
});

test('Belohnungen: Geld je Ort bleibt in Verhältnis zur Stufe, spätere Aufgaben zahlen mehr', () => {
  for (const o of ORTE) {
    const qs = ORT_QUESTS.filter((q) => ORT_GEBER.some((g) => g.ort === o.id && g.quests.includes(q.id)));
    const geldQuests = qs.reduce((a, q) => a + q.reward.money, 0);
    const geldChronik = CHRONIKEN[o.id].geschenk.money;
    assert.ok(geldQuests + geldChronik <= 450 * o.lv, `${o.id}: zu viel Geld (${geldQuests + geldChronik} bei Lv ${o.lv})`);
    assert.ok(geldQuests >= 60 * o.lv, `${o.id}: Aufgaben zahlen zu wenig`);
    for (const g of ORT_GEBER.filter((x) => x.ort === o.id)) {
      const gelds = g.quests.map((id) => qs.find((q) => q.id === id).reward.money);
      assert.deepEqual([...gelds].sort((a, b) => a - b), gelds, `${o.id}: spätere Aufgaben müssen mehr zahlen`);
    }
  }
});

test('Geschenke und Belohnungen enthalten nur echte Gegenstände, teure Steine bleiben selten', () => {
  let steine = 0;
  const TEUER = new Set(['blitzstein', 'flutstein', 'blattstein', 'erdstein', 'mondstein', 'windstein', 'goldstein']);
  for (const o of ORTE) {
    const items = [CHRONIKEN[o.id].geschenk.items, ...ORT_QUESTS.filter((q) => ORT_GEBER.some((g) => g.ort === o.id && g.quests.includes(q.id))).map((q) => q.reward.items)];
    for (const it of items) for (const [id, n] of Object.entries(it)) {
      assert.ok(ITEMS[id], `${o.id}: ${id} gibt es nicht`);
      assert.ok(n >= 1 && n <= 10, `${o.id}: ${id} ×${n} ist unplausibel`);
      if (TEUER.has(id)) steine += n;
    }
  }
  assert.ok(steine <= 20, `zu viele teure Steine aus den neuen Orten: ${steine}`);
});
