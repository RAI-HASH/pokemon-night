// Zusammen spielen im Dorf: gemeinsames Projekt, Gießen und Streicheln beim Freund, Geschenke, zusammen sitzen.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PROJEKTE, GIESSEN_ANTEIL } from '../data/dorf/zusammen.js';
import { BAUPLAENE } from '../data/dorf/bauplaene.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { drawTile, drawSitzend } from '../src/world/draw.js';
import { neuesDorf, dorfKarte, baue, pflanze, stufe, restMinuten, objektAuf, tafelFreiraeumen, stallAbholen, DORF_POST, DORF_PROJEKT } from '../src/dorf/dorf.js';
import { offenePlaene } from '../src/dorf/auftraege.js';
import {
  projektStand, aktuellesProjekt, beitragen, projekteFreischalten, kannGiessen, giessen, hilfeGiessen, hilfeAnwenden,
  geschenkAnnehmen, sitzPlatz, zusammenSitzen,
} from '../src/dorf/zusammen.js';

const MIN = 60000;

test('Gemeinsames Projekt: beide legen dazu, nie mehr als nötig; fertig bekommen beide den Bauplan', () => {
  const ich = neuesDorf(0), du = neuesDorf(0);
  const p = PROJEKTE[0];
  assert.equal(aktuellesProjekt(ich.projekt, du.projekt).id, p.id);
  const meine = { weizen: 30, ei: 3 }, deine = { weizen: 5, ei: 20, erz: 20 };
  assert.equal(beitragen(ich, meine, p.id, 'weizen', Infinity), p.braucht.weizen);   // alles auf einmal, aber nur so viel wie gebraucht
  assert.equal(meine.weizen, 30 - p.braucht.weizen);
  assert.equal(beitragen(du, deine, p.id, 'weizen', Infinity, ich.projekt), 0);       // Weizen ist schon voll
  assert.equal(beitragen(ich, meine, p.id, 'ei', Infinity, du.projekt), 3);
  assert.equal(beitragen(du, deine, p.id, 'ei', Infinity, ich.projekt), p.braucht.ei - 3);
  assert.equal(projektStand(p.id, ich.projekt, du.projekt).fertig, false);
  assert.deepEqual(projekteFreischalten(ich, du.projekt), []);
  beitragen(du, deine, p.id, 'erz', Infinity, ich.projekt);
  assert.ok(projektStand(p.id, du.projekt, ich.projekt).fertig);
  assert.deepEqual(projekteFreischalten(du, ich.projekt).map((q) => q.id), [p.id]);
  assert.deepEqual(projekteFreischalten(ich, du.projekt).map((q) => q.id), [p.id]);   // der andere bekommt ihn auch
  assert.deepEqual(projekteFreischalten(ich, du.projekt), []);
  assert.equal(aktuellesProjekt(ich.projekt, du.projekt).id, PROJEKTE[1].id);
});

test('Projekt-Baupläne gibt es nicht an der Auftragstafel, und jeder hat ein Feld und ein Bild', () => {
  const d = neuesDorf(0);
  for (const p of PROJEKTE.filter((q) => q.plan !== false)) {   // Projekte ohne Bauplan geben nur Lohn
    assert.ok(BAUPLAENE[p.id]?.projekt && BAUPLAENE[p.id].plan, p.id);
    assert.ok(!offenePlaene(d).includes(p.id));
    assert.equal(TILE_INFO[BAUPLAENE[p.id].feld].name, p.id);
  }
});

test('Gießen beim Freund: einmal pro Aussaat, ein Teil der Wachszeit fällt weg; der Besitzer prüft, ob es noch dieselbe Saat ist', () => {
  const besitzer = neuesDorf(0);
  const feld = baue(besitzer, 'feld', 12, 9);
  assert.equal(kannGiessen(feld, 0), false);                          // leer
  pflanze(feld, 'saat_karotte', 0);                                    // 8 Minuten
  const kopie = JSON.parse(JSON.stringify(besitzer)).objekte.find((o) => o.id === feld.id);   // so sieht es der Besuch
  const h = hilfeGiessen(kopie);
  assert.ok(giessen(kopie, 0));
  assert.equal(kannGiessen(kopie, 0), false);                         // schon gegossen
  assert.equal(restMinuten(kopie, 0), Math.ceil(8 * (1 - GIESSEN_ANTEIL)));
  assert.deepEqual(hilfeAnwenden(besitzer, [h, h], 0), { gegossen: 1, gestreichelt: 0 });   // doppelt zählt nicht
  assert.equal(restMinuten(feld, 0), Math.ceil(8 * (1 - GIESSEN_ANTEIL)));
  pflanze(feld, 'saat_weizen', 10 * MIN);                              // neu gesät: alte Hilfe passt nicht mehr
  assert.equal(feld.gegossen, undefined);
  assert.deepEqual(hilfeAnwenden(besitzer, [h], 10 * MIN), { gegossen: 0, gestreichelt: 0 });
  pflanze(feld, 'saat_weizen', 0);
  feld.gegossen = true;
  feld.seit = -4 * MIN;
  assert.equal(stufe(feld, 0), 3);
  assert.equal(kannGiessen(feld, 0), false);                          // reif: nichts zu gießen
});

test('Streicheln beim Freund: der Stall des Besitzers gibt einmal am Tag ein Extra-Stück', () => {
  const d = neuesDorf(0);
  const stall = baue(d, 'huehnerstall', 12, 9, 0);
  const tag = '2026-12-27';
  assert.deepEqual(hilfeAnwenden(d, [{ art: 'streicheln', id: stall.id, tag }, { art: 'streicheln', id: stall.id, tag }]), { gegossen: 0, gestreichelt: 1 });
  assert.equal(stallAbholen(stall, 60 * MIN).extra, 1);
  assert.deepEqual(hilfeAnwenden(d, [{ art: 'streicheln', id: 'gibtsnicht', tag }, { art: 'quatsch', id: stall.id }, null]), { gegossen: 0, gestreichelt: 0 });
});

test('Geschenke: Waren und Münzen kommen an, Unsinn wird ignoriert', () => {
  const g = { money: 10, items: { honig: 1 } };
  assert.deepEqual(geschenkAnnehmen(g, { honig: 5, muenzen: 100, ei: -3, milch: 'viel', kristall: 1e9 }), [{ id: 'honig', n: 5 }]);
  assert.equal(g.items.honig, 6);
  assert.equal(g.money, 110);
  assert.equal(g.items.ei, undefined);
  assert.deepEqual(geschenkAnnehmen(g, null), []);
});

test('Zusammen sitzen: Bank, Decke, Strohballen und Lagerfeuer; nah beieinander am selben Ort', () => {
  const d = neuesDorf(0);
  const bank = baue(d, 'bank', 12, 9), feuer = baue(d, 'lagerfeuer', 15, 9), baum = baue(d, 'baum', 18, 9);
  assert.deepEqual(sitzPlatz(bank, { x: 12, y: 10, dir: 'up' }), { x: 12, y: 9, dir: 'down', auf: bank.id });
  assert.deepEqual(sitzPlatz(feuer, { x: 15, y: 10, dir: 'up' }), { x: 15, y: 10, dir: 'up', am: feuer.id });
  assert.equal(sitzPlatz(baum, { x: 18, y: 10 }), null);
  const karte = dorfKarte(d, null);
  assert.equal(karte.interact['12,9'].dorf, 'sitz');
  assert.equal(karte.interact['15,9'].dorf, 'sitz');
  assert.ok(zusammenSitzen({ m: 'dorf:a', sitz: { x: 12, y: 9 } }, { m: 'dorf:a', sitz: { x: 13, y: 9 } }));
  assert.ok(!zusammenSitzen({ m: 'dorf:a', sitz: { x: 12, y: 9 } }, { m: 'dorf:b', sitz: { x: 13, y: 9 } }));
  assert.ok(!zusammenSitzen({ m: 'dorf:a', sitz: { x: 12, y: 9 } }, { m: 'dorf:a', sitz: { x: 20, y: 9 } }));
  assert.ok(!zusammenSitzen({ m: 'dorf:a', sitz: null }, { m: 'dorf:a', sitz: { x: 13, y: 9 } }));
});

test('Briefkasten und Projektplatz stehen fest oben im Dorf; alte Spielstände räumen die Plätze frei', () => {
  const d = neuesDorf(0);
  const karte = dorfKarte(d, null, { besuch: true });
  assert.deepEqual(karte.interact[`${DORF_POST.x},${DORF_POST.y}`], { dorf: 'post', besuch: true });
  assert.deepEqual(karte.interact[`${DORF_PROJEKT.x},${DORF_PROJEKT.y}`], { dorf: 'projekt', besuch: true });
  assert.equal(karte.rows[DORF_PROJEKT.y][DORF_PROJEKT.x], 'Ɏ');
  const vorher = d.objekte.length;
  d.objekte.push({ id: 'a', art: 'bank', x: DORF_POST.x, y: DORF_POST.y }, { id: 'b', art: 'laterne', x: DORF_PROJEKT.x, y: DORF_PROJEKT.y });
  assert.ok(tafelFreiraeumen(d));
  assert.ok(tafelFreiraeumen(d));
  assert.equal(tafelFreiraeumen(d), null);
  assert.equal(objektAuf(d, DORF_POST.x, DORF_POST.y), null);
  assert.equal(objektAuf(d, DORF_PROJEKT.x, DORF_PROJEKT.y), null);
  assert.equal(d.objekte.length, vorher + 2);                                    // verschoben, nicht abgerissen
});

test('Neue Bilder lassen sich zeichnen (Projektplatz, Herzbank, Festbaum, Freundschaftsbaum, sitzende Figur)', () => {
  const ctx = { fillRect() {}, beginPath() {}, rect() {}, clip() {}, arc() {}, fill() {}, save() {}, restore() {}, createRadialGradient: () => ({ addColorStop() {} }), set fillStyle(v) {}, set globalAlpha(v) {} };
  for (const n of ['projektplatz', 'herzbank', 'maibaum', 'freundschaftsbaum']) drawTile(ctx, n, 0, 0, 32, 1, 1, 2, { phase: 'nacht' }, () => 'grass');
  for (const dir of ['down', 'up', 'left', 'right']) drawSitzend(ctx, 0, 0, 32, dir, 'player');
});
