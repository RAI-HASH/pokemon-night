// „Raum neu betreten“ (Rettung, wenn man feststeckt) und das Ende der Windbänder im freien Laufen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { PauseMenu } from '../src/ui/pause.js';
import { Game } from '../src/core/game.js';
import { MAPS } from '../data/maps/index.js';

const halte = (x, y) => ({ dir: null, vec: { x, y }, consume: () => false, consumeDirPress: () => null, isDown: () => false });

test('Flug-Arena frei laufend: am Ende eines Windbands kommt man weiter (kein Feststecken)', () => {
  const m = MAPS.arena_flug;
  const w = new World(m, { x: 5, y: 11, dir: 'up' });
  w.abenteuer = new Abenteuer({ flags: {}, zufall: () => 0.99 });
  w.teleport({ x: 5, y: 11, dir: 'up' });
  w.abenteuer.gegner = [];
  for (let t = 0; t < 8 && w.p.y > 2; t += 0.02) w.update(0.02, halte(0, -1));   // einfach „hoch“ halten: der Wind macht den Rest
  assert.equal(w.p.y, 2, `oben angekommen (steht bei ${w.p.x},${w.p.y})`);
});

test('Genau die Stelle vom Foto: links am oberen Windband, nach oben geht es weiter', () => {
  const m = MAPS.arena_flug;
  const w = new World(m, { x: 1, y: 4, dir: 'left' });
  w.abenteuer = new Abenteuer({ flags: {}, zufall: () => 0.99 });
  w.teleport({ x: 1, y: 4, dir: 'left' });
  w.abenteuer.gegner = [];
  for (let t = 0; t < 1; t += 0.02) w.update(0.02, halte(0, -1));
  assert.equal(w.p.y, 2);
});

test('Pausemenü: „Raum neu betreten“ steht unter „Speichern“ und schließt das Menü', () => {
  let gerufen = 0;
  const m = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getParty: () => [], getItems: () => ({}), getMoney: () => 0, mitMonstern: () => false, onNeuBetreten: () => gerufen++ });
  const l = m.labels();
  assert.equal(l.indexOf('Raum neu betreten'), l.indexOf('Speichern') + 1);
  m.open();
  m.index = l.indexOf('Raum neu betreten');
  m.update({ consumeDirPress: () => null, consume: (k) => k === 'a', isDown: () => false });
  assert.equal(gerufen, 1);
  assert.equal(m.active, false);
});

test('Raum-Eingang: gemerkter Eingang, sonst Dungeon-Anfang, sonst eine Tür hierher', () => {
  const eingang = (mapId, flags = {}) => Game.prototype.raumEingang.call({ world: { map: MAPS[mapId] }, flags });
  assert.deepEqual(eingang('arena_flug', { raumEingang: { map: 'arena_flug', x: 5, y: 11, dir: 'up' } }), { map: 'arena_flug', x: 5, y: 11, dir: 'up' });
  const alt = eingang('arena_flug', { raumEingang: { map: 'route2', x: 3, y: 3, dir: 'up' } });   // gemerkt war ein anderer Raum (alter Spielstand)
  assert.equal(alt.map, 'arena_flug');
  assert.ok(alt.y >= 10, `an der Eingangstür (unten), nicht mitten im Rätsel: ${alt.x},${alt.y}`);
  const d = eingang('wurzeltempel');
  assert.deepEqual([d.x, d.y], [MAPS.wurzeltempel.wiederbeginn.x, MAPS.wurzeltempel.wiederbeginn.y]);
});
