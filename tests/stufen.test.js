// Fähigkeiten-Stufen 1–20 mit Meisterstufe: Kosten, alte Spielstände, jede Stufe jeder Fähigkeit läuft, Meister-Angriffe wirken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer, GEGNER_ARTEN } from '../src/abenteuer/abenteuer.js';
import { FAEHIGKEITEN, aufwertKosten, kraftUmstellen, stufenText, MAX_STUFE } from '../data/abenteuer/faehigkeiten.js';
import { MEISTER_LADEN, TEILCHEN_MAX, kugelArt, felsArt } from '../src/abenteuer/stufen.js';
import { nebenEinsatz } from '../src/abenteuer/nebenwaffen.js';

const ROWS = Array.from({ length: 21 }, () => '.'.repeat(31));
const eingabe = ({ x = 0, y = 0, a = false, b = false } = {}) => {
  const l = Math.hypot(x, y) || 1;
  return { dir: null, vec: { x: x / l, y: y / l }, consume: () => false, consumeDirPress: () => null, isDown: (k) => (k === 'a' ? a : k === 'b' ? b : false) };
};
function aufbau(klasse, kraft = {}) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, { x: 15, y: 10, dir: 'right' });
  let n = 0;
  const a = new Abenteuer({ flags: { klasse, kraft }, zufall: () => ((n = (n * 9301 + 49297) % 233280) / 233280) });
  w.abenteuer = a;
  w.teleport({ x: 15, y: 10, dir: 'right' });
  a.gegner = [];
  return { w, a };
}
const gegner = (a, x, y, o = {}) => {
  const g = { id: `g${a.gegner.length}`, art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 999, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0, ...o };
  a.gegner.push(g);
  return g;
};
const lauf = (w, sek, input = eingabe()) => { for (let t = 0; t < sek - 1e-9; t += 0.02) w.update(0.02, input); };
const verlust = (g, start = 999) => start - g.kp;

test('Kosten: Stufe 2 bis 20 nach Weltbuch (150 bis 4000 Münzen, zusammen 23 900), Sternsplitter ab 10, nichts über 20', () => {
  for (const id of Object.keys(FAEHIGKEITEN)) {
    for (let s = 2; s <= MAX_STUFE; s++) {
      const k = aufwertKosten(id, s);
      assert.ok(k && k.muenzen >= 150 && k.muenzen <= 4000, `${id} ${s}`);
      if (s > 2) assert.ok(k.muenzen > aufwertKosten(id, s - 1).muenzen, `${id} ${s} teurer als davor`);
      assert.equal(!!k.items.edel_sternsplitter, [10, 15, 20].includes(s), `${id} ${s} Splitter`);
    }
    assert.equal(aufwertKosten(id, 21), null);
    let summe = 0; for (let s = 2; s <= 20; s++) summe += aufwertKosten(id, s).muenzen;
    assert.equal(summe, 23900);
    assert.ok(stufenText(id, 20).startsWith('MEISTERSTUFE'));
    assert.ok(stufenText(id, 7).length > 5, 'Zwischenstufe hat einen Text');
  }
  assert.ok(FAEHIGKEITEN.schild, 'Der Schild hat jetzt auch Stufen');
});

test('Alte Spielstände: Stufe 2 wird 3, Stufe 3 wird 5 (gleiche Effekte), nur einmal', () => {
  const f = { kraft: { schlag: 3, kugel: 2, fels: 1 } };
  assert.equal(kraftUmstellen(f), true);
  assert.deepEqual(f.kraft, { schlag: 5, kugel: 3, fels: 1 });
  assert.equal(kraftUmstellen(f), false);
  assert.deepEqual(f.kraft, { schlag: 5, kugel: 3, fels: 1 });
  const neu = {};
  kraftUmstellen(neu);
  assert.equal(neu.kraftV, 2);
});

test('Mehr Kugeln und Meteore mit den Stufen', () => {
  assert.deepEqual([1, 3, 5, 10, 15, 20].map((s) => kugelArt(s).n), [1, 2, 2, 2, 3, 3]);
  assert.deepEqual([1, 5, 10].map((s) => felsArt(s).n), [1, 3, 5]);
  assert.ok(felsArt(20).radius > felsArt(1).radius * 1.5);
});

/** Eine Aktion auslösen, wie der Spieler es tut. */
function aktion(w, a, id) {
  if (id === 'schlag') { for (let i = 0; i < 3; i++) { a.schwert(w); lauf(w, 0.3); } return; }
  if (id === 'kugel') { for (let i = 0; i < 4; i++) { a.schwert(w); lauf(w, 0.25); } lauf(w, 1); return; }
  if (id === 'wirbel' || id === 'fels') {
    if (id === 'wirbel') a.schwert(w);
    lauf(w, 0.3 + a._ladeZeit(id === 'fels') + MEISTER_LADEN + 0.2, eingabe({ a: true }));
    lauf(w, 2.5);
    return;
  }
  if (id === 'sprint' || id === 'sprung') { a._sprintStart(w, 0, id === 'sprung' ? 'blink' : 'sprint'); lauf(w, 2.5); return; }
  if (id === 'schild') { lauf(w, 0.6, eingabe({ b: true })); lauf(w, 0.5); }
  if (id === 'bumerang' || id === 'bann') { nebenEinsatz(a, w); lauf(w, 2.6); }   // Y antippen: Bumerang / Bannrune
}
const nah = (id, x) => (id === 'bann' ? 16.2 : x);                     // die Bannrune wirkt nur um dich herum

test('Jede Stufe 1–20 jeder Fähigkeit beider Klassen läuft ohne Fehler und trifft', () => {
  for (const [id, f] of Object.entries(FAEHIGKEITEN)) {
    if (id === 'schild') continue;
    for (let s = 1; s <= 20; s++) {
      const { w, a } = aufbau(f.klasse, { [id]: s });
      const g = gegner(a, nah(id, 16.8), 10);
      aktion(w, a, id);
      if (id !== 'sprung' || s >= 3) assert.ok(verlust(g) > 0, `${id} Stufe ${s} trifft`);   // Arkansprung 1–2 ist nur ein Sprung
      assert.ok(a.teilchen.length <= TEILCHEN_MAX, 'Teilchen begrenzt');
    }
  }
});

test('Höhere Stufe = mehr Schaden (Stufe 20 deutlich stärker als Stufe 1)', () => {
  for (const [id, f] of Object.entries(FAEHIGKEITEN)) {
    if (id === 'schild') continue;
    const schaden = [1, 20].map((s) => { const { w, a } = aufbau(f.klasse, { [id]: s }); const g = gegner(a, nah(id, 17.2), 10); aktion(w, a, id); return verlust(g); });
    assert.ok(schaden[1] >= schaden[0] * 2, `${id}: ${schaden.join(' → ')}`);
  }
});

test('Himmelsklinge (Schwerthieb 20): beim dritten Hieb stürzt ein Lichtschwert herab, dann 4 Sekunden Pause', () => {
  const { w, a } = aufbau('krieger', { schlag: 20 });
  const g = gegner(a, 19, 10);                                            // außer Schwertweite
  for (let i = 0; i < 3; i++) { a.schwert(w); lauf(w, 0.22); }
  assert.ok(a.effekte.some((e) => e.art === 'himmel'));
  assert.ok(a.dunkel > 0, 'das Bild dunkelt ab');
  lauf(w, 0.6);
  assert.ok(verlust(g) >= 7, `Einschlag trifft hart (${verlust(g)})`);
  a.effekte = [];
  for (let i = 0; i < 3; i++) { a.schwert(w); lauf(w, 0.22); }
  assert.ok(!a.effekte.some((e) => e.art === 'himmel'), 'Abklingzeit');
});

test('Klingensturm (Rundumschlag 20): nur mit Meister-Ladung, zieht heran und zerschneidet', () => {
  const { w, a } = aufbau('krieger', { wirbel: 20 });
  const g = gegner(a, 18.5, 10);
  a.schwert(w);
  lauf(w, 0.3 + a._ladeZeit(false) + 0.1, eingabe({ a: true }));
  assert.ok(a.laden?.bereit && !a.laden.meister, 'normal geladen');
  lauf(w, MEISTER_LADEN + 0.05, eingabe({ a: true }));
  assert.ok(a.laden.meister, 'Meister-Ladung');
  lauf(w, 0.04);
  assert.ok(a.effekte.some((e) => e.art === 'klingensturm'));
  lauf(w, 2);
  assert.ok(verlust(g) >= 8, `viele Treffer (${verlust(g)})`);
});

test('Kometensturz (Sprintschlag 20) und Riss der Welten (Arkansprung 20)', () => {
  for (const [klasse, id, art] of [['krieger', 'sprint', 'sprint'], ['magier', 'sprung', 'blink']]) {
    const { w, a } = aufbau(klasse, { [id]: 20 });
    const g = gegner(a, 19, 10);
    a._sprintStart(w, 0, art);
    assert.ok(a.sprint.meister, `${id} Meister`);
    lauf(w, 1.5);
    assert.ok(verlust(g) >= 5, `${id} trifft (${verlust(g)})`);
    a._sprintStart(w, Math.PI, art);
    assert.ok(!a.sprint.meister, 'Abklingzeit');
  }
});

test('Sternenherz (Arkankugel 20): der vierte Zauber wird zur Sternenkugel mit Nova', () => {
  const { w, a } = aufbau('magier', { kugel: 20 });
  const g = gegner(a, 21, 10);
  for (let i = 0; i < 3; i++) { a.schwert(w); lauf(w, 0.45); }   // Trefferstopp hält die Zeit kurz an
  assert.ok(!a.effekte.some((e) => e.art === 'sternherz'));
  a.schwert(w);
  assert.ok(a.effekte.some((e) => e.art === 'sternherz'));
  lauf(w, 2);
  assert.ok(verlust(g) >= 6, `Nova (${verlust(g)})`);
});

test('Weltenbrecher (Felswurf 20): mit Meister-Ladung; an großen Bossen gedeckelt', () => {
  const { w, a } = aufbau('magier', { fels: 20 });
  const g = gegner(a, 18, 10);
  const boss = gegner(a, 18, 12, { boss: true, art: 'daemonenfuerst', kp: 140, kpMax: 140 });
  lauf(w, 0.3 + a._ladeZeit(true) + MEISTER_LADEN + 0.1, eingabe({ a: true }));
  lauf(w, 0.04);
  assert.ok(a.effekte.some((e) => e.art === 'weltenbrecher'));
  lauf(w, 1.5);
  assert.ok(verlust(g) >= 9, `Einschlag (${verlust(g)})`);
  const bossVerlust = 140 - boss.kp;
  assert.ok(bossVerlust > 0 && bossVerlust <= 3 * Math.ceil(140 * 0.07), `Boss gedeckelt (${bossVerlust})`);
});

test('Schild: Parade ab Stufe 5, Ägis der Götter auf 20 trifft alle Gegner beim Loslassen', () => {
  const { w, a } = aufbau('krieger', { schild: 20 });
  const nah = gegner(a, 15.5, 10, { benommen: 0 });
  const fern = gegner(a, 18, 12);
  lauf(w, 0.3, eingabe({ b: true }));
  assert.ok(a.schild && a.schild.blocks >= 1, 'geblockt');
  assert.ok(a.zahlen.some((z) => z.n === 'Parade!'), 'Parade');
  lauf(w, 0.1);
  assert.ok(!a.schild);
  assert.ok(verlust(fern) >= 5, `Lichtstrahl (${verlust(fern)})`);
  assert.ok(verlust(nah) > 0);
  assert.ok(a._schildDauer() > 6.9, 'hält bis 7 Sekunden');
});

test('Gegner-Arten bleiben unverändert (Prüfung der Testannahmen)', () => {
  assert.equal(GEGNER_ARTEN.schatten.kp, 2);
});
