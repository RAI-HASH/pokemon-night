// Weltkarte (Pausemenü → Karte): Orte, Wege, Nebel, Cursor-Sprünge, Hinfliegen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WELTKARTE, ORT_IDS, KANTEN, istKartenOrt, nachbarn, ortVon, bekannte, naechster, zaehle } from '../src/systems/weltkarte/weltkarte.js';
import { MAPS } from '../data/maps/index.js';
import { ORTE } from '../data/maps/orte.js';
import { PauseMenu } from '../src/ui/pause.js';

const abstand = (a, b) => Math.hypot(WELTKARTE[a].x - WELTKARTE[b].x, WELTKARTE[a].y - WELTKARTE[b].y);

test('Jeder Punkt der Weltkarte ist eine echte Karte und kein Punkt liegt auf einem anderen', () => {
  for (const id of ORT_IDS) {
    assert.ok(MAPS[id], `Karte ${id} gibt es nicht`);
    assert.ok(['stadt', 'dorf', 'route', 'ort'].includes(WELTKARTE[id].typ), `${id}: unbekannter Typ`);
  }
  for (let i = 0; i < ORT_IDS.length; i++) {
    for (let j = i + 1; j < ORT_IDS.length; j++) {
      assert.ok(abstand(ORT_IDS[i], ORT_IDS[j]) >= 1.3, `${ORT_IDS[i]} und ${ORT_IDS[j]} stehen zu eng`);
    }
  }
});

test('Alle Städte und Dörfer (auch die neuen 35 Orte) und alle Routen stehen auf der Karte', () => {
  for (const o of ORTE) assert.ok(WELTKARTE[o.id], `${o.id} fehlt auf der Weltkarte`);
  for (const m of Object.values(MAPS)) if (m.fly) assert.ok(WELTKARTE[m.id], `${m.id} (Schnellreise-Stadt) fehlt auf der Weltkarte`);
  for (const id of ['fluesterwald', 'route2', 'floszroute', 'route3', 'route4', 'route5', 'route6', 'frostpfad', 'nachtgipfel', 'kristallhoehle', 'bergwerk', 'geisterturm', 'windkamm_ruine']) {
    assert.ok(WELTKARTE[id], `${id} fehlt auf der Weltkarte`);
  }
  assert.equal(ORT_IDS.filter((id) => WELTKARTE[id].typ === 'stadt').length >= 15, true, 'mindestens 15 Städte');
  assert.equal(ORT_IDS.filter((id) => WELTKARTE[id].typ === 'dorf').length >= 30, true, 'mindestens 30 Dörfer');
});

test('Die Wege hängen zusammen, sind kurz und Rückwege passen', () => {
  const gesehen = new Set(['startdorf']);
  const rand = ['startdorf'];
  while (rand.length) for (const n of nachbarn(rand.shift())) if (!gesehen.has(n)) { gesehen.add(n); rand.push(n); }
  assert.deepEqual(ORT_IDS.filter((id) => !gesehen.has(id)), [], 'diese Orte hängen nicht an der Karte');
  for (const [a, b] of KANTEN) assert.ok(abstand(a, b) <= 5, `Weg ${a} – ${b} ist auf der Karte zu lang (${abstand(a, b).toFixed(1)})`);
});

test('Jede Karte, auch jeder Innenraum, gehört zu einem Ort ("Du bist hier")', () => {
  for (const id of Object.keys(MAPS)) assert.ok(ortVon(id), `${id} führt zu keinem Ort der Weltkarte`);
  assert.equal(ortVon('pflegehaus_ks'), 'kristallstadt');
  assert.equal(ortVon('birkenau_haus0'), 'birkenau');
  assert.equal(ortVon('arena_wasser'), 'salzbucht');
  assert.equal(ortVon('safari'), 'perlinsel');
  assert.equal(ortVon('geisterturm_2'), 'geisterturm');
  assert.equal(ortVon('startdorf'), 'startdorf');
});

test('Nebel: am Anfang sieht man Startdorf und seine Nachbarn, besuchte Orte decken weitere auf', () => {
  const am = bekannte({ startdorf: true });
  assert.deepEqual([...am].sort(), ['birkenau', 'fluesterwald', 'kristallstadt', 'startdorf', 'wiesenrain']);
  assert.deepEqual(zaehle({ startdorf: true }), { besucht: 1, gesamt: ORT_IDS.length });
  const spaeter = bekannte({ startdorf: true, kristallstadt: true });
  assert.ok(spaeter.has('route2') && spaeter.has('quarzdorf') && spaeter.has('glimmerrast'));
  assert.ok(!spaeter.has('salzbucht'), 'Salzbucht ist noch weit weg');
  assert.equal(bekannte({}).size, 0);
});

test('Cursor-Sprünge: von Startdorf aus erreicht man mit dem Steuerkreuz jeden Ort', () => {
  const gesehen = new Set(['startdorf']);
  const rand = ['startdorf'];
  while (rand.length) {
    const c = rand.shift();
    for (const d of ['up', 'down', 'left', 'right']) {
      const n = naechster(c, d, ORT_IDS);
      if (n && !gesehen.has(n)) { gesehen.add(n); rand.push(n); }
    }
  }
  assert.deepEqual(ORT_IDS.filter((id) => !gesehen.has(id)), []);
  assert.equal(naechster('startdorf', 'up', ['startdorf']), null);
  assert.equal(naechster('startdorf', 'up', ORT_IDS), 'birkenau');
  assert.equal(naechster('startdorf', 'down', ORT_IDS), 'kristallstadt');
  assert.equal(naechster('startdorf', 'left', ORT_IDS), 'wiesenrain');
  assert.equal(naechster('startdorf', 'right', ORT_IDS), 'fluesterwald');
});

test('istKartenOrt: Orte ja, Innenräume nein', () => {
  assert.equal(istKartenOrt('voltburg'), true);
  assert.equal(istKartenOrt('laden_vb'), false);
  assert.equal(istKartenOrt(undefined), false);
  assert.equal(istKartenOrt('toString'), false);
});

// ---- Pausemenü ----
function menu({ visited, here = 'startdorf', fly = [], onFly = () => {} }) {
  const flags = { visited };
  const m = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getParty: () => [], getItems: () => ({}), getMoney: () => 0, getFlags: () => flags, getHere: () => here, getFlyTargets: () => fly, onFly });
  let pressed = null;
  let dir = null;
  const input = { consume: (n) => (pressed === n ? ((pressed = null), true) : false), consumeDirPress: () => { const d = dir; dir = null; return d; }, isDown: () => false };
  const tap = (n) => { pressed = n; m.update(input); pressed = null; };
  const go = (d) => { dir = d; m.update(input); dir = null; };
  return { m, tap, go };
}

/** Ein Zeichenbrett, das alles mitmacht (nur um zu sehen, dass das Zeichnen nicht abstürzt). */
function fakeCtx() {
  const calls = [];
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get: (t, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 8 }) : (k === 'createLinearGradient' ? () => grad : (k in t ? t[k] : (...a) => { calls.push(k); }))),
    set: (t, k, v) => { t[k] = v; return true; },
  });
}

test('Pausemenü: Karte öffnen, Cursor bewegen, Zeichnen läuft, B geht zurück', () => {
  const { m, tap, go } = menu({ visited: { startdorf: true, kristallstadt: true } });
  m.open();
  assert.ok(m.labels().includes('Karte'));
  m.index = m.labels().indexOf('Karte');
  tap('a');
  assert.equal(m.view, 'map');
  assert.equal(m.worldMap.sel, 'startdorf', 'der Cursor startet auf dem eigenen Ort');
  go('down');
  assert.equal(m.worldMap.sel, 'kristallstadt');
  go('left');
  assert.equal(m.worldMap.sel, 'route2');
  for (const [W, H, T] of [[390, 760, 35], [800, 360, 40]]) m.render(fakeCtx(), W, H, T);
  tap('b');
  assert.equal(m.view, 'menu');
});

test('Karte: nicht entdeckte Orte lassen sich nicht anspringen, im Haus steht man auf dem Ort davor', () => {
  const { m, tap, go } = menu({ visited: { startdorf: true }, here: 'wiesenrain_haus0' });
  m.open();
  m.index = m.labels().indexOf('Karte');
  tap('a');
  assert.equal(m.worldMap.here, 'wiesenrain');
  assert.equal(m.worldMap.sel, 'wiesenrain', 'der Standort ist immer sichtbar');
  go('down');                                  // darunter ist nur Nebel
  assert.ok(m.worldMap.sichtbar().has(m.worldMap.sel));
  assert.ok(!m.worldMap.sichtbar().has('salzbucht'));
});

test('Karte mit Flügelpass: A auf einer besuchten Stadt fliegt hin und schließt das Menü', () => {
  const geflogen = [];
  const fly = [{ id: 'kristallstadt', name: 'Kristallstadt' }];
  const { m, tap, go } = menu({ visited: { startdorf: true, kristallstadt: true }, fly, onFly: (t) => geflogen.push(t.id) });
  m.open();
  m.index = m.labels().indexOf('Karte');
  tap('a');
  tap('a');                                    // auf Startdorf: kein Flugziel, nichts passiert
  assert.deepEqual(geflogen, []);
  assert.equal(m.view, 'map');
  go('down');
  tap('a');
  assert.deepEqual(geflogen, ['kristallstadt']);
  assert.equal(m.active, false);
});

// ---- Fortschritt auf der Karte und Entdecker-Aufgaben ----
import { QUESTS, progressOf, questById } from '../src/systems/quests/quests.js';
import { QUEST_GIVERS } from '../data/story/quests.js';
import { komplettZaehler, fortschritt } from '../src/systems/chronik/chronik.js';

test('Entdecker-Aufgaben: fünf Stufen, die letzte verlangt wirklich alle Orte', () => {
  const ids = ['entdecker_10', 'entdecker_20', 'entdecker_35', 'entdecker_50', 'entdecker_59'];
  const geber = QUEST_GIVERS.find((g) => g.quests[0] === 'entdecker_10');
  assert.deepEqual(geber.quests, ids);
  assert.equal(geber.map, 'startdorf');
  assert.equal(questById('entdecker_59').n, ORT_IDS.length, 'Orte hinzugefügt? Dann die letzte Entdecker-Aufgabe anpassen');
  const flags = { visited: {} };
  const p = (id) => progressOf(questById(id), { flags });
  assert.equal(p('entdecker_10').met, false);
  for (const id of ORT_IDS.slice(0, 10)) flags.visited[id] = true;
  assert.equal(p('entdecker_10').met, true);
  assert.equal(p('entdecker_20').met, false);
  assert.equal(p('entdecker_20').text, '10/20');
  for (const id of ORT_IDS) flags.visited[id] = true;
  assert.ok(ids.every((id) => p(id).met), 'mit allen Orten sind alle Stufen erfüllt');
  for (const q of ids) assert.ok(QUESTS.some((x) => x.id === q));
});

test('Karte: Orte-komplett-Zähler und Stern', () => {
  const flags = { quests: {}, defeated: {}, chronik: {}, visited: {} };
  assert.deepEqual(komplettZaehler(flags), { komplett: 0, gesamt: 35 });
  const f = fortschritt('birkenau', flags);
  assert.equal(f.komplett, false);
  const { m, tap } = (() => { const x = menu({ visited: { startdorf: true } }); return { m: x.m, tap: x.tap }; })();
  m.open();
  m.index = m.labels().indexOf('Karte');
  tap('a');
  m.render(fakeCtx(), 390, 760, 35);                 // Zeichnen mit Fortschrittszeile und Sternzähler
  assert.equal(m.view, 'map');
});
