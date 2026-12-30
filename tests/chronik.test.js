// Chroniken der neuen Dörfer und Städte: Texte, Figuren, Freischaltung, Geschenk, Fortschritt.
import { WELT } from '../data/world/weltbuch.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHRONIKEN, CHRONIK_IDS, CHRONISTEN, freigeschaltet, gehoert, sprich, sprichUndBuche, fortschritt } from '../src/systems/chronik/chronik.js';
import { DORF_CHRONIK, STADT_CHRONIK } from '../data/story/chroniken.js';
import { ORTE, trainerId } from '../data/maps/orte.js';
import { ORT_GEBER } from '../src/systems/quests/quests-orte.js';
import { MAPS } from '../data/maps/index.js';
import { ITEMS } from '../data/items/items.js';

const neu = () => ({ flags: { quests: {}, defeated: {}, chronik: {} }, items: {}, money: 0 });

test('Jedes neue Dorf und jede neue Stadt hat eine Chronik mit allen Kapiteln', () => {
  assert.equal(DORF_CHRONIK.length, ORTE.filter((o) => o.typ === 'dorf').length);
  assert.equal(STADT_CHRONIK.length, ORTE.filter((o) => o.typ === 'stadt').length);
  for (const o of ORTE) {
    const c = CHRONIKEN[o.id];
    assert.ok(c, `${o.id}: keine Chronik`);
    assert.equal(c.kapitel.length, o.typ === 'dorf' ? 3 : 4, `${o.id}: falsche Zahl Kapitel`);
    assert.equal(c.cond.length, c.kapitel.length);
    assert.ok(c.danach.length >= 1);
    if (o.typ === 'stadt') assert.ok(c.wahrzeichen?.length >= 3, `${o.id}: Wahrzeichen fehlt`);
  }
});

test('Texte: keine leeren Zeilen, keine zu langen Zeilen, jeder Chronist hat einen eigenen Namen', () => {
  const namen = new Set();
  for (const id of CHRONIK_IDS) {
    const c = CHRONIKEN[id];
    assert.ok(!namen.has(c.name), `Name doppelt: ${c.name}`);
    namen.add(c.name);
    const alle = [...c.kapitel.flat(), ...c.danach, ...(c.wahrzeichen?.slice(1) ?? [])];
    for (const z of alle) {
      assert.ok(typeof z === 'string' && z.trim() === z && z.length > 8, `${id}: leere oder unsaubere Zeile "${z}"`);
      assert.ok(z.length <= 90, `${id}: Zeile zu lang (${z.length}): ${z}`);
      assert.ok(!/undefined|null|\s\s/.test(z), `${id}: kaputter Text: ${z}`);
    }
    for (const k of c.kapitel) assert.ok(k.length >= 2, `${id}: Kapitel mit weniger als zwei Zeilen`);
  }
});

test('In jedem Ort steht ein Chronist, auf einem anderen Feld als die Auftraggeber', () => {
  assert.equal(CHRONISTEN.length, ORTE.length);
  for (const o of ORTE) {
    const npcs = MAPS[o.id].npcs;
    const ch = npcs.filter((n) => n.chronik === o.id);
    assert.equal(ch.length, 1, `${o.id}: Chronist fehlt`);
    const geber = npcs.filter((n) => n.questIds);
    assert.equal(geber.length, ORT_GEBER.filter((g) => g.ort === o.id).length, `${o.id}: ein Auftraggeber wurde verdrängt`);
    const felder = new Set();
    for (const n of npcs) { const k = `${n.x},${n.y}`; assert.ok(!felder.has(k), `${o.id}: zwei Figuren auf ${k}`); felder.add(k); }
  }
});

test('Dorf-Chronik: Kapitel schalten nacheinander frei, das Geschenk gibt es genau einmal', () => {
  const id = 'birkenau';
  const st = neu();
  const geber = ORT_GEBER.find((g) => g.ort === id);
  assert.equal(freigeschaltet(id, st.flags), 1);
  let r = sprichUndBuche(id, st);
  assert.equal(r.gehoert, 1);
  assert.ok(r.lines[0].includes('Teil 1 von 3'));
  assert.equal(r.geschenk, null);
  r = sprichUndBuche(id, st);                                           // nichts Neues: nur ein Hinweis
  assert.equal(gehoert(id, st.flags), 1);
  assert.ok(r.lines.join(' ').includes('Hilf erst'));
  for (const q of geber.quests) st.flags.quests[q] = 'done';
  assert.equal(freigeschaltet(id, st.flags), 2);
  sprichUndBuche(id, st);
  assert.equal(gehoert(id, st.flags), 2);
  sprichUndBuche(id, st);                                               // Dorf-Trainer fehlt noch
  assert.equal(gehoert(id, st.flags), 2);
  assert.ok(sprich(id, st.flags).lines.join(' ').includes('Trainer'));
  st.flags.defeated[trainerId(CHRONIKEN[id].ort, 0)] = true;
  r = sprichUndBuche(id, st);
  assert.equal(r.gehoert, 3);
  assert.ok(r.geschenk && st.money > 0 && Object.keys(st.items).length > 0, 'Geschenk fehlt');
  const geld = st.money;
  const items = JSON.stringify(st.items);
  r = sprichUndBuche(id, st);
  assert.equal(r.geschenk, null);
  assert.equal(st.money, geld);
  assert.equal(JSON.stringify(st.items), items, 'Geschenk darf nicht doppelt kommen');
});

test('Nach dem Sieg über Aeon erzählt der Chronist den Nachspiel-Satz', () => {
  const st = neu();
  st.flags.chronik.birkenau = 3;
  assert.ok(!sprich('birkenau', st.flags).lines.join(' ').includes(CHRONIKEN.birkenau.danach[0]));
  st.flags.defeated.aeon = true;
  assert.ok(sprich('birkenau', st.flags).lines.join(' ').includes(CHRONIKEN.birkenau.danach[0]));
});

test('Alle Geschenke bestehen aus echten Gegenständen, alle Chroniken lassen sich komplett durchspielen', () => {
  for (const o of ORTE) {
    const c = CHRONIKEN[o.id];
    for (const item of Object.keys(c.geschenk.items)) assert.ok(ITEMS[item], `${o.id}: Gegenstand ${item} gibt es nicht`);
    const st = neu();
    const total = c.kapitel.length;
    for (let i = 0; i < total; i++) {
      for (let n = 0; n < 3; n++) sprichUndBuche(o.id, st);              // bei Bedarf mehrfach sprechen
      assert.equal(gehoert(o.id, st.flags), i + 1, `${o.id}: Kapitel ${i + 1} wurde nicht erzählt`);
      // nächste Bedingung erfüllen
      const next = c.cond[i + 1];
      if (next?.quests) for (const q of next.quests) st.flags.quests[q] = 'done';
      if (next?.trainer) for (const t of next.trainer) st.flags.defeated[t] = true;
    }
    assert.equal(gehoert(o.id, st.flags), total);
    assert.ok(st.money > 0, `${o.id}: kein Geschenk`);
    const f = fortschritt(o.id, st.flags);
    assert.equal(f.chronik[0], total);
  }
});

test('Stadt-Chroniken: vier Kapitel, größere Geschenke, Wahrzeichen steht auf dem Ortsschild', () => {
  for (const o of ORTE.filter((x) => x.typ === 'stadt')) {
    const c = CHRONIKEN[o.id];
    assert.ok(c.geschenk.items.goldstein >= 1 && c.geschenk.money >= 80 * o.lv);
    const name = WELT[o.id]?.name ?? o.schild[0];                              // im Abenteuer heißen die Orte wie im Weltbuch
    const schild = Object.values(MAPS[o.id].interact).find((e) => Array.isArray(e) && e[0] === name);
    assert.ok(schild.some((z) => z.startsWith('Sehenswert: ')), `${o.id}: Wahrzeichen nicht am Schild`);
    assert.ok(schild.includes(c.wahrzeichen[1]));
  }
  const dorfschild = Object.values(MAPS.birkenau.interact).find((e) => Array.isArray(e) && e[0] === 'Wolfsbirken');
  assert.ok(!dorfschild.some((z) => z.startsWith('Sehenswert')));
});

test('Fortschritt für die Weltkarte: Aufgaben, Trainer, Chronik und "komplett"', () => {
  const st = neu();
  const o = CHRONIKEN.birkenau.ort;
  let f = fortschritt('birkenau', st.flags);
  assert.deepEqual([f.quests[0], f.trainer[0], f.chronik[0], f.komplett], [0, 0, 0, false]);
  assert.ok(f.quests[1] >= 2);
  for (const g of ORT_GEBER.filter((x) => x.ort === 'birkenau')) for (const q of g.quests) st.flags.quests[q] = 'done';
  st.flags.defeated[trainerId(o, 0)] = true;
  st.flags.chronik.birkenau = 3;
  f = fortschritt('birkenau', st.flags);
  assert.equal(f.komplett, true);
  assert.equal(fortschritt('startdorf', st.flags), null);
});
