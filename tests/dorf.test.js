// Heimatdorf: Karte, Bauen, Felder, Ställe, Steinbruch, Arbeiter und Portale.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TILE_INFO } from '../data/maps/tiles.js';
import { MAPS } from '../data/maps/index.js';
import { ITEMS } from '../data/items/items.js';
import { BAUPLAENE, SAATEN, DORF_ITEMS } from '../data/dorf/bauplaene.js';
import {
  neuesDorf, dorfKarte, bauFehler, baue, reisseAb, bauOrt, stufe, pflanze, ernte, stallBereit, stallAbholen,
  bauErzAb, erzDa, arbeiterTick, stelleHer, schwertBonus, DORF_GRUND, DORF_PORTAL, DORF_ANKUNFT,
} from '../src/dorf/dorf.js';

const MIN = 60000;
const profil = { name: 'Tester', dorfname: 'Testdorf', dach: 'Red', figur: 'maedchen' };

test('Dorfkarte: gleich lange Zeilen, nur bekannte Felder, Portal und Ankunft stimmen', () => {
  const d = neuesDorf(0);
  for (const art of Object.keys(BAUPLAENE)) {                 // alles einmal hinstellen, was passt
    for (let y = 1; y < 22; y++) for (let x = 1; x < 28; x++) if (!bauFehler(d, art, x, y)) { baue(d, art, x, y, 0); y = 99; break; }
  }
  const m = dorfKarte(d, profil, { now: 0 });
  assert.equal(m.name, 'Testdorf');
  const w = m.rows[0].length;
  m.rows.forEach((r, y) => { assert.equal(r.length, w, `Zeile ${y}`); for (const c of r) assert.ok(TILE_INFO[c], `unbekanntes Feld ${c}`); });
  assert.equal(m.rows[DORF_PORTAL.y][DORF_PORTAL.x], 'Ω');
  assert.ok(m.interact[`${DORF_PORTAL.x},${DORF_PORTAL.y}`].portal);
  assert.equal(TILE_INFO[m.rows[DORF_ANKUNFT.y][DORF_ANKUNFT.x]].solid, false);
  for (const n of m.npcs) assert.equal(TILE_INFO[m.rows[n.y][n.x]].solid, false, `Figur ${n.x},${n.y}`);
  for (const [art, b] of Object.entries(BAUPLAENE)) assert.ok(d.objekte.some((o) => o.art === art), `${art} hatte keinen Platz`);
  assert.ok(Object.keys(BAUPLAENE).every((a) => BAUPLAENE[a].haus || TILE_INFO[BAUPLAENE[a].feld]), 'jedes Feld ist bekannt');
});

test('Grundkarte: jedes freie Feld ist vom Portal aus erreichbar', () => {
  const m = dorfKarte(neuesDorf(0), profil, { now: 0 });
  const frei = (x, y) => TILE_INFO[m.rows[y]?.[x]] && !TILE_INFO[m.rows[y][x]].solid;
  const seen = new Set([`${DORF_ANKUNFT.x},${DORF_ANKUNFT.y}`]);
  const q = [[DORF_ANKUNFT.x, DORF_ANKUNFT.y]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && frei(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); }
    }
  }
  for (let y = 0; y < m.rows.length; y++) for (let x = 0; x < m.rows[0].length; x++) if (frei(x, y)) assert.ok(seen.has(`${x},${y}`), `${x},${y} nicht erreichbar`);
  for (const k of Object.keys(m.interact)) {                       // vor jedem Ding, das man mit A benutzt, kann man stehen
    const [x, y] = k.split(',').map(Number);
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${k} nicht erreichbar`);
  }
});

test('Bauen: nicht auf Wege, nicht doppelt, Gebäude brauchen Platz vor der Tür, Abreißen gibt die Hälfte zurück', () => {
  const d = neuesDorf(0);
  assert.match(bauFehler(d, 'feld', 5, 5), /Bauplatz/);            // Weg vor dem Haus
  assert.match(bauFehler(d, 'feld', 7, 7), /schon etwas/);         // Start-Acker
  assert.equal(bauFehler(d, 'feld', 12, 12), null);
  assert.match(bauFehler(d, 'feld', 12, 12, { spieler: { x: 12, y: 12 } }), /im Weg/);
  assert.equal(bauFehler(d, 'baeckerei', 10, 10), null);
  baue(d, 'baeckerei', 10, 10);
  assert.match(bauFehler(d, 'baeckerei', 3, 10), /schon/);
  assert.match(bauFehler(d, 'feld', 12, 13), /Tür/);               // direkt vor der Bäckertür
  assert.equal(reisseAb(d, d.objekte.find((o) => o.art === 'baeckerei')), BAUPLAENE.baeckerei.preis / 2);
  assert.deepEqual(bauOrt('feld', 5, 5, 'down'), { x: 5, y: 6 });
  assert.deepEqual(bauOrt('kuhstall', 5, 9, 'up'), { x: 3, y: 6 });   // die Tür liegt genau vor der Figur
});

test('Felder wachsen in Echtzeit, auch wenn das Spiel zu ist, und lassen sich ernten', () => {
  const f = { art: 'feld' };
  assert.equal(stufe(f, 0), -1);
  pflanze(f, 'saat_weizen', 0);
  assert.equal(stufe(f, 1 * MIN), 0);
  assert.equal(ernte(f, 2 * MIN), null);
  assert.equal(stufe(f, SAATEN.saat_weizen.dauer * MIN), 3);
  assert.deepEqual(ernte(f, 99 * MIN), { item: 'weizen', menge: SAATEN.saat_weizen.menge });
  assert.equal(stufe(f, 99 * MIN), -1);
});

test('Ställe sammeln Ware bis zu einem Höchstwert; Erz wächst nach', () => {
  const d = neuesDorf(0);
  const s = baue(d, 'huehnerstall', 12, 10, 0);
  assert.equal(stallBereit(s, 4 * MIN), 0);
  assert.equal(stallBereit(s, 11 * MIN), 2);
  assert.equal(stallBereit(s, 999 * MIN), 4);
  assert.deepEqual(stallAbholen(s, 11 * MIN), { item: 'ei', menge: 2 });
  assert.equal(stallBereit(s, 11 * MIN), 0);
  const [x, y] = [23, 18];
  assert.equal(DORF_GRUND[y][x], 'ê');
  assert.ok(bauErzAb(d, x, y, 0, () => 0.9) === 1);
  assert.equal(bauErzAb(d, x, y, 1 * MIN), 0);                      // gerade abgebaut
  assert.equal(dorfKarte(d, profil, { now: 1 * MIN }).rows[y][x], 'ë');
  assert.ok(erzDa(d, x, y, 10 * MIN));
});

test('Arbeiter: Bauer erntet und sät neu (auch rückwirkend), Bäcker backt, Schmied schmilzt', () => {
  const d = neuesDorf(0);
  const items = { saat_weizen: 12, erz: 7 };
  d.arbeiter.bauer = { seit: 0 };
  arbeiterTick(d, items, 0);                                          // leere Äcker werden besät
  assert.equal(items.saat_weizen, 8);
  arbeiterTick(d, items, 9 * MIN);                                    // zwei Runden à 4 Minuten vorbei
  assert.equal(items.weizen, 4 * 2 * SAATEN.saat_weizen.menge);
  d.objekte.push({ id: 'b', art: 'baeckerei', x: 12, y: 10 }, { id: 's', art: 'schmiede', x: 16, y: 10 });
  d.arbeiter.baecker = { seit: 9 * MIN };
  d.arbeiter.schmied = { seit: 9 * MIN };
  const vorher = items.weizen;
  arbeiterTick(d, items, 15 * MIN);
  assert.equal(items.brot, 2);
  assert.ok(items.weizen < vorher + 99);
  assert.equal(items.eisen, 2);
  assert.equal(items.erz, 1);
  assert.equal(stelleHer({ weizen: 1 }, 'brot'), false);
});

test('Schmiede: besseres Schwert macht mehr Schaden', () => {
  assert.equal(schwertBonus({ schwert: 1 }), 0);
  assert.equal(schwertBonus({ schwert: 3 }), 2);
  assert.equal(schwertBonus(undefined), 0);
});

test('Dorf-Gegenstände stehen im Beutel; Startdorf hat ein Portal', () => {
  for (const id of Object.keys(DORF_ITEMS)) assert.ok(ITEMS[id]?.name, id);
  const m = MAPS.startdorf;
  const [x, y] = Object.entries(m.interact).find(([, e]) => e.portal)[0].split(',').map(Number);
  assert.equal(m.rows[y][x], 'Ω');
  assert.equal(TILE_INFO[m.rows[18][20]].solid, false, 'Ankunft vor dem Portal in Startdorf');
});
