// Arbeiter-Kreislauf: Schmiedekiste, Schmiedknecht, Zwergenschmied und Lagerist. Nichts darf verschwinden oder doppelt entstehen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  neuesDorf, baue, bauFehler, dorfKarte, arbeiterTick, erzFelsen, inTruhe, schmiedekiste, kistePlatz, kisteAbholbar, verfuegbar,
  reservieren, freigeben, schmiedSchmilzt, knechtSchritt, lagerStopps, lagerAbholen, insLager, kisteOrt, verschiebe,
} from '../src/dorf/dorf.js';
import { SCHMIEDEKISTE_ERZ_MAX } from '../data/dorf/bauplaene.js';
import { World } from '../src/world/world.js';
import { DorfLeben } from '../src/dorf/dorfleben.js';

const MIN = 60000;

function dorf(now = 0) {
  const d = neuesDorf(now);
  const platz = (art) => { for (let y = 6; y < 30; y++) for (let x = 2; x < 40; x++) if (!bauFehler(d, art, x, y)) return baue(d, art, x, y, now); };
  platz('schmiede'); platz('lagerhaus'); platz('scheune');
  return d;
}
const felsenLeer = (d, now) => { d.erz ??= {}; for (const [x, y] of erzFelsen(d)) d.erz[`${x},${y}`] = now + 1e9; };
/** Alles Erz im Dorf, Eisen zählt 3 (so viel Erz steckt darin). */
const erzSumme = (d) => {
  const k = schmiedekiste(d), l = d.lager ?? {}, sack = d.arbeiter.knecht?.sack ?? {}, karren = d.arbeiter.lagerist?.karren ?? {};
  return k.erz + 3 * k.eisen + (l.erz ?? 0) + 3 * (l.eisen ?? 0) + (sack.erz ?? 0) + (karren.erz ?? 0) + 3 * (karren.eisen ?? 0) + (d.truhe?.erz ?? 0);
};

test('Die Schmiede hat ihre eigene Kiste mit Fächern für Erz und Eisen, Vorrat höchstens 5', () => {
  const d = dorf();
  const s = d.objekte.find((o) => o.art === 'schmiede');
  assert.ok(s.kiste, 'Platz der Kiste');
  assert.equal(SCHMIEDEKISTE_ERZ_MAX, 5);
  assert.deepEqual(schmiedekiste(d), { erz: 0, eisen: 0 });
  const m = dorfKarte(d, {}, { now: 0 });
  assert.equal(m.rows[s.kiste.y][s.kiste.x], 'ƛ');
  assert.equal(m.interact[`${s.kiste.x},${s.kiste.y}`].dorf, 'schmiedekiste');
  const vorher = { ...s.kiste };
  verschiebe(d, s, s.x + 1, s.y);
  assert.deepEqual(s.kiste, { x: vorher.x + 1, y: vorher.y }, 'die Kiste zieht mit um');
  delete s.kiste;
  assert.ok(kisteOrt(d, s), 'alte Spielstände bekommen einen Platz');
});

test('Schmied: nimmt 3 Erz aus der Kiste, legt 1 Eisen zurück; was der Lagerist eingeplant hat, rührt er nicht an', () => {
  const d = dorf();
  const k = schmiedekiste(d);
  k.erz = 7;
  assert.equal(schmiedSchmilzt(d), true);
  assert.deepEqual(k, { erz: 4, eisen: 1 });
  reservieren(d, 'lagerist', 'kiste', 'erz', 2);
  assert.equal(schmiedSchmilzt(d), false, 'nur 2 frei');
  freigeben(d, 'lagerist');
  assert.equal(schmiedSchmilzt(d), true);
  assert.deepEqual(k, { erz: 1, eisen: 2 });
});

test('Knecht: erst Erz von den Felsen (auch über 5), sonst 1 Erz aus dem Lager, bis die Kiste voll ist', () => {
  const d = dorf();
  d.lager = { erz: 20 };
  for (let i = 0; i < erzFelsen(d).length; i++) assert.equal(knechtSchritt(d, 0).von, 'fels');
  assert.ok(schmiedekiste(d).erz >= erzFelsen(d).length);
  assert.equal(d.lager.erz, 20, 'solange es Felsen gibt, kein Erz aus dem Lager');
  const d2 = dorf(); d2.lager = { erz: 20 }; felsenLeer(d2, 0);
  for (let i = 0; i < 10; i++) knechtSchritt(d2, 0);
  assert.equal(schmiedekiste(d2).erz, 5, 'bis die Kiste voll ist');
  assert.equal(d2.lager.erz, 15, 'jedes Mal genau 1');
  assert.equal(kistePlatz(d2), 0);
});

test('Lagerist an der Kiste: alles Eisen, Erz nur der Überschuss über 5; leere Truhen sind kein Stopp', () => {
  const d = dorf();
  const k = schmiedekiste(d);
  Object.assign(k, { erz: 5, eisen: 0 });
  assert.ok(!lagerStopps(d, 0).some((s) => s.art === 'kiste'), 'nichts abzuholen');
  assert.ok(!lagerStopps(d, 0).some((s) => s.art === 'truhe'), 'leere Farmtruhe überspringen');
  Object.assign(k, { erz: 8, eisen: 2 });
  const stopp = lagerStopps(d, 0).find((s) => s.art === 'kiste');
  assert.ok(stopp);
  assert.deepEqual(lagerAbholen(d, stopp, 0), { eisen: 2, erz: 3 });
  assert.deepEqual(k, { erz: 5, eisen: 0 });
  Object.assign(k, { erz: 3, eisen: 1 });
  assert.deepEqual(lagerAbholen(d, stopp, 0), { eisen: 1 }, 'unter 5: Erz bleibt');
});

test('Reservierungen: was einer eingeplant hat, kann kein anderer nehmen', () => {
  const d = dorf();
  d.lager = { erz: 1 };
  reservieren(d, 'knecht', 'lager', 'erz', 1);
  assert.equal(verfuegbar(d, 'lager', 'erz'), 0, 'für dich und die anderen gesperrt');
  assert.equal(verfuegbar(d, 'lager', 'erz', 'knecht'), 1, 'der Knecht selbst darf');
  Object.assign(schmiedekiste(d), { erz: 9, eisen: 3 });
  reservieren(d, 'lagerist', 'kiste', 'eisen', 3);
  reservieren(d, 'lagerist', 'kiste', 'erz', 4);
  assert.equal(kisteAbholbar(d).anzahl, 0, 'ein zweiter Abholer bekäme nichts');
  assert.deepEqual(kisteAbholbar(d, 'lagerist'), { eisen: 3, erz: 4, anzahl: 7 });
  freigeben(d, 'knecht'); freigeben(d, 'lagerist');
});

test('Im Hintergrund (du bist nicht im Dorf): mehrere Stunden Kreislauf, kein Erz geht verloren', () => {
  const d = dorf(0);
  d.arbeiter = { knecht: { seit: 0, sack: { erz: 2 } }, schmied: { seit: 0 }, lagerist: { seit: 0 } };
  d.lager = { erz: 4 };
  inTruhe(d, 'erz', 3);
  const vorher = erzSumme(d);
  let abgebaut = 0;
  for (let t = 1; t <= 6 * 60; t++) {                                 // sechs Stunden, jede Minute ein Takt
    const vorSumme = erzSumme(d);
    arbeiterTick(d, {}, t * MIN);
    abgebaut += erzSumme(d) - vorSumme;                               // nur Abbau an den Felsen darf die Summe ändern
    assert.ok(erzSumme(d) >= vorSumme, `Minute ${t}: Erz verschwunden`);
    for (const ort of [schmiedekiste(d), d.lager, d.arbeiter.knecht.sack]) for (const n of Object.values(ort)) assert.ok(n >= 0);
  }
  assert.equal(erzSumme(d), vorher + abgebaut);
  assert.equal(d.truhe?.erz ?? 0, 0, 'der Lagerist leert die Farmtruhe auch im Hintergrund');
  assert.ok(d.lager.eisen > 50, `viel Eisen im Lager (${d.lager.eisen})`);
  assert.ok(schmiedekiste(d).erz <= SCHMIEDEKISTE_ERZ_MAX, 'Überschuss ist abgeholt');
  assert.equal(schmiedekiste(d).eisen, 0, 'Eisen ist abgeholt');
});

/** Sichtbares Dorf: Figuren laufen wirklich (Weg, Karren, Kiste) und arbeiterTick läuft jede Sekunde. */
function sichtbar(minuten, { felsen = true, lagerErz = 6, truheErz = 0 } = {}) {
  let jetzt = 1_000_000_000;
  const echtNow = Date.now;
  Date.now = () => jetzt;
  try {
    const d = dorf(jetzt);
    d.arbeiter = { knecht: { seit: jetzt }, lagerist: { seit: jetzt }, schmied: { seit: jetzt } };
    d.lager = { erz: lagerErz };
    if (truheErz) inTruhe(d, 'erz', truheErz);
    if (!felsen) felsenLeer(d, jetzt);
    const map = dorfKarte(d, {}, { now: jetzt });
    const world = new World(map, { ...map.spawn });
    const meldungen = [];
    const leben = new DorfLeben({ g: { world, ton() {}, save() {}, online: null }, dorf: d, meldung: (t) => meldungen.push(t), karteNeu() {}, besuchDorf: null });
    let abgebaut = 0;
    const text = leben._text.bind(leben);
    leben._text = (x, y, t, c) => { const m = /^\+(\d) Erz$/.exec(t); if (m && c === '#8a8a98') abgebaut += +m[1]; text(x, y, t, c); };
    const ruhe = { dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: () => false };
    const start = erzSumme(d);
    const z = { lagerFahrten: 0, eisenAbgeholt: 0, ueberschuss: 0 };
    let vor = { sack: 0, lager: lagerErz, karrenErz: 0, karrenEisen: 0 };
    for (let i = 0; i < 60 * 60 * minuten; i++) {
      jetzt += 1000 / 60;
      world.update(1 / 60, ruhe);
      leben.update(1 / 60);
      if (i % 60 === 0) arbeiterTick(d, {}, jetzt, { laufen: true });
      const k = schmiedekiste(d), kn = d.arbeiter.knecht, kr = d.arbeiter.lagerist;
      assert.equal(erzSumme(d), start + abgebaut, `Bild ${i}: Erz verschwunden oder doppelt`);
      const sack = kn.sack?.erz ?? 0, karrenErz = kr.karren?.erz ?? 0, karrenEisen = kr.karren?.eisen ?? 0;
      if (sack > vor.sack && (d.lager.erz ?? 0) < vor.lager) { z.lagerFahrten++; assert.ok(k.erz + sack <= SCHMIEDEKISTE_ERZ_MAX, 'nur holen, wenn Platz ist'); }
      if (karrenErz > vor.karrenErz && leben.lagerist.stopp?.art === 'kiste') { z.ueberschuss++; assert.ok(k.erz >= SCHMIEDEKISTE_ERZ_MAX, 'nur den Überschuss'); }
      if (karrenEisen > vor.karrenEisen) z.eisenAbgeholt++;
      vor = { sack, lager: d.lager.erz ?? 0, karrenErz, karrenEisen };
    }
    return { d, z, meldungen, abgebaut };
  } finally { Date.now = echtNow; }
}

test('Sichtbar mit Erzfelsen: Knecht baut ab, Schmied schmilzt, Lagerist holt Eisen und Überschuss, mehrere Runden', () => {
  const { d, z, abgebaut } = sichtbar(12);
  assert.ok(abgebaut > 10, `abgebaut: ${abgebaut}`);
  assert.ok(z.eisenAbgeholt >= 2, `Eisen-Abholungen: ${z.eisenAbgeholt}`);
  assert.ok(z.ueberschuss >= 2, `Überschuss-Abholungen: ${z.ueberschuss}`);
  assert.ok(d.lager.eisen >= 2);
});

test('Sichtbar ohne Erz an den Felsen: Knecht bringt Stück für Stück aus dem Lager, Lagerist leert auch die Farmtruhe', () => {
  const { d, z } = sichtbar(14, { felsen: false, lagerErz: 4, truheErz: 6 });
  assert.ok(z.lagerFahrten >= 8, `Lagerfahrten: ${z.lagerFahrten}`);
  assert.equal(d.truhe?.erz ?? 0, 0);
  assert.ok(d.lager.eisen >= 2, `Eisen im Lager: ${d.lager.eisen}`);
});
