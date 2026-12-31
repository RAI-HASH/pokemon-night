// Filmsequenzen, Bewohner im Abenteuer und Bäume mit Stamm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Film } from '../src/world/film.js';
import { FILME } from '../data/story/filme.js';
import { GESCHICHTE_EVENTS } from '../data/story/geschichte.js';
import { akteBauen } from '../src/abenteuer/akte.js';
import { LOOKS, drawTile } from '../src/world/draw.js';
import { lookImAbenteuer } from '../src/world/leute.js';

/** Ein Textfeld zum Testen: öffnet sofort, schließt beim nächsten weiter(). */
function testDialog() {
  return {
    active: false, gezeigt: [],
    open(lines, zu) { this.active = true; this.gezeigt.push(...lines); this._zu = zu; },
    weiter() { if (!this.active) return; this.active = false; this._zu?.(); },
  };
}
function testWelt() {
  return { p: { x: 5, y: 5, fx: 5, fy: 5, dir: 'down' }, teleport(t) { Object.assign(this.p, t, { fx: t.x, fy: t.y }); } };
}
/** Spielt einen Film bis zum Ende ab (klickt jeden Text weg). */
function abspielen(schritte, { max = 4000 } = {}) {
  const film = new Film(), dialog = testDialog(), welt = testWelt();
  let fertig = false;
  film.start(schritte, { dialog, welt, ton: () => {}, beben: () => {}, fertig: () => { fertig = true; } });
  for (let i = 0; i < max && !fertig; i++) { film.update(0.05); if (dialog.active) dialog.weiter(); }
  return { fertig, dialog, film, welt };
}

test('Ein Film läuft Schritt für Schritt: Figur läuft hin, Text wartet, am Ende ist alles weg', () => {
  const { fertig, dialog, film } = abspielen([
    { figur: 'a', look: 'buerger0', x: 1, y: 1 },
    { geh: 'a', nach: [4, 3] },
    { emote: 'a', zeichen: '!' },
    { sag: ['Hallo'] },
    { titel: 'Akt I', unter: 'Test', dauer: 1 },
  ]);
  assert.ok(fertig);
  assert.deepEqual(dialog.gezeigt, ['Hallo']);
  assert.equal(film.aktiv, false);
  assert.equal(film.figuren.size, 0);
});

test('Laufen braucht Zeit und endet genau am Ziel', () => {
  const film = new Film(), welt = testWelt();
  film.start([{ figur: 'a', x: 0, y: 0 }, { geh: 'a', nach: [3, 2], tempo: 2 }, { warte: 5 }], { dialog: testDialog(), welt, fertig: () => {} });
  for (let i = 0; i < 10; i++) film.update(0.1);
  const a = film.figuren.get('a');
  assert.ok(a.x > 0 && a.x < 3, 'nach einer Sekunde unterwegs');
  for (let i = 0; i < 30; i++) film.update(0.1);
  assert.deepEqual([a.x, a.y], [3, 2]);
});

test('„bei“ setzt Figuren neben den Spieler, „setze ich“ setzt den Spieler (zu zweit ein Feld daneben)', () => {
  const film = new Film(), welt = testWelt();
  film.start([{ figur: 'a', bei: [1, -2] }, { setze: 'ich', x: 9, y: 9 }, { warte: 1 }], { dialog: testDialog(), welt, zweiter: true, fertig: () => {} });
  assert.deepEqual([film.figuren.get('a').x, film.figuren.get('a').y], [6, 3]);
  assert.deepEqual([welt.p.x, welt.p.y], [10, 9]);
});

test('Alle Story-Filme laufen bis zum Ende und zeigen denselben Text wie die Szene', () => {
  const events = Object.values(GESCHICHTE_EVENTS).flat();
  for (const [id, schritte] of Object.entries(FILME)) {
    const ev = events.find((e) => e.id === id);
    assert.ok(ev, `Szene ${id} gibt es`);
    const { fertig, dialog } = abspielen(schritte);
    assert.ok(fertig, `Film ${id} endet`);
    assert.deepEqual(dialog.gezeigt, ev.lines, `Film ${id} zeigt den ganzen Text der Szene`);
  }
});

test('Akte II–IX: erster Schritt mit Akt-Titel, Boss-Schritt bebt', () => {
  const { events } = akteBauen();
  const alle = Object.values(events).flat();
  const titel = alle.filter((e) => e.film?.some((s) => s.titel));
  assert.equal(titel.length, 8);
  for (const e of alle.filter((x) => x.film)) assert.ok(abspielen(e.film).fertig, e.id);
  assert.ok(alle.filter((e) => e.danach === 'gegner').every((e) => e.film?.some((s) => s.beben)));
});

test('Bewohner im Abenteuer tragen alte Kleider, und jedes Bild dazu gibt es', () => {
  for (const look of ['trainerBlue', 'trainerGreen', 'trainerRed', 'leader', 'granny', 'clerk', 'nurse', 'gelehrte', 'bauer', 'kind', 'rhea']) {
    for (let x = 0; x < 12; x++) {
      const ma = lookImAbenteuer({ look, x, y: x * 3 });
      assert.ok(LOOKS[ma], `${look} → ${ma}`);
      assert.notEqual(ma, look);
    }
  }
  assert.equal(lookImAbenteuer({ look: 'granny', lookMA: 'alte0', x: 1, y: 1 }), 'alte0');
  const varianten = new Set(Array.from({ length: 20 }, (_, i) => lookImAbenteuer({ look: 'trainerBlue', x: i, y: 2 * i })));
  assert.ok(varianten.size >= 4, 'nicht alle sehen gleich aus');
});

test('Baum mit später gemalter Krone hat einen Stamm, der bis unter die Krone reicht', () => {
  const holz = new Set(['#8a5a30', '#7a5030']);
  const rects = [];
  const ctx = { set fillStyle(v) { this._f = v; }, get fillStyle() { return this._f; }, fillRect(x, y, w, h) { rects.push({ f: this._f, y, h }); }, createRadialGradient: () => ({ addColorStop() {} }) };
  drawTile(ctx, 'tree', 0, 0, 16, 3, 4, 0, { kronenSpaeter: true }, () => 'grass');
  const stamm = rects.filter((r) => holz.has(r.f));
  assert.ok(stamm.length, 'Stamm gemalt');
  assert.ok(Math.min(...stamm.map((r) => r.y)) <= 7, 'Stamm beginnt direkt unter der Krone (die 5 Pixel höher hängt)');
});
