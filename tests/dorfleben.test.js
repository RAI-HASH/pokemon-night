// Leben im Dorf: im Dorf des Freundes richten sich die Figuren nach ihm, solange er selbst darin ist.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { DorfLeben, heute } from '../src/dorf/dorfleben.js';

function besuch(npcs) {
  const world = { map: { besuch: true, dorf: true }, npcs, p: { x: 0, y: 0 } };
  return new DorfLeben({ g: { world }, dorf: null, besuchDorf: { dorf: { objekte: [], arbeiter: {} } } });
}

test('Besuch: Figuren laufen ein Feld weiter, springen bei weiten Wegen und übernehmen Arbeit, Haus und Blickrichtung', () => {
  const bauer = { key: 'bauer', x: 5, y: 5, dir: 'down', wander: 2 };
  const zwerg = { key: 'schmied', x: 9, y: 9, dir: 'down', wander: 0 };
  const huhn = { key: 'o1:0', x: 2, y: 2, dir: 'left', wander: 3, tier: 'huhn' };
  const l = besuch([bauer, zwerg, huhn]);
  l.fernFiguren([['bauer', 6, 5, 'r', 2], ['schmied', 9, 9, 'u', 4], ['o1:0', 7, 7, 'd', 0]]);
  assert.deepEqual([bauer.x, bauer.y, bauer.fromX, bauer.moving, bauer.dir, bauer.arbeit], [6, 5, 5, true, 'right', true]);
  assert.equal(bauer.wander, 0);                                       // läuft nicht mehr allein herum
  assert.equal(zwerg.drin, true);
  assert.deepEqual([huhn.x, huhn.y, huhn.fromX, huhn.moving], [7, 7, 7, false]);   // zu weit: gleich dorthin
  assert.equal(l.fernAktiv(), true);
});

test('Besuch: kommt nichts mehr vom Besitzer, laufen die Figuren wieder allein', () => {
  const bauer = { key: 'bauer', x: 5, y: 5, dir: 'down', wander: 2 };
  const l = besuch([bauer]);
  l.fernFiguren([['bauer', 5, 5, 'd', 4]]);
  l.fernT -= 10000;                                                     // lange nichts gehört
  assert.equal(l.fernAktiv(), false);
  l.update(0.016);
  assert.equal(bauer.wander, 2);
  assert.equal(bauer.drin, false);
});

test('Datum fürs tägliche Streicheln', () => {
  assert.equal(heute(new Date(2026, 11, 7)), '2026-12-07');
});
