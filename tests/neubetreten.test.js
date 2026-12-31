// „Raum neu betreten“ (Rettung, wenn man feststeckt) und „Spielstand löschen“ im Pausemenü.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PauseMenu } from '../src/ui/pause.js';
import { Game } from '../src/core/game.js';
import { MAPS } from '../data/maps/index.js';

test('Pausemenü: „Spielstand löschen“ direkt unter „Speichern“, dann „Raum neu betreten“', () => {
  let geloescht = 0;
  const m = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getItems: () => ({}), getMoney: () => 0, onLoeschen: () => geloescht++ });
  const l = m.labels();
  assert.equal(l.indexOf('Spielstand löschen'), l.indexOf('Speichern') + 1);
  assert.equal(l.indexOf('Raum neu betreten'), l.indexOf('Spielstand löschen') + 1);
  m.open();
  m.index = l.indexOf('Spielstand löschen');
  m.update({ consumeDirPress: () => null, consume: (k) => k === 'a', isDown: () => false });
  assert.equal(geloescht, 1, 'fragt nach (die Rückfrage öffnet das Spiel)');
  assert.equal(m.active, false);
});

test('Spielstand löschen: erst „Nein“ markiert, „Ja“ löscht alles und startet neu', () => {
  let offen = null, geladen = 0;
  const speicher = new Map([['pokemon-night:save', '{}'], ['pokemon-night:save:backup', '{}'], ['pokemon-night:anmeldung', 'x']]);
  globalThis.localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v), removeItem: (k) => speicher.delete(k) };
  globalThis.location = { reload: () => geladen++ };
  const g = { auswahl: { open: (o) => { offen = o; } }, dialog: { open: () => {} } };
  Game.prototype.spielstandLoeschen.call(g);
  assert.equal(offen.rows[0].label, 'Nein');
  offen.onWahl(offen.rows[0]);
  assert.ok(speicher.has('pokemon-night:save') && geladen === 0, 'Nein: nichts passiert');
  offen.onWahl(offen.rows[1]);
  assert.ok(!speicher.has('pokemon-night:save') && !speicher.has('pokemon-night:save:backup'), 'Spielstand und Backup sind weg');
  assert.ok(g.nichtSpeichern && geladen === 1, 'danach wird nichts mehr gespeichert und das Spiel startet neu');
  delete globalThis.localStorage; delete globalThis.location;
});

test('Pausemenü: „Raum neu betreten“ schließt das Menü', () => {
  let gerufen = 0;
  const m = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getItems: () => ({}), getMoney: () => 0, onNeuBetreten: () => gerufen++ });
  const l = m.labels();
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
  assert.ok(alt.y >= MAPS.arena_flug.rows.length - 3, `an der Eingangstür (unten), nicht mitten im Tempel: ${alt.x},${alt.y}`);
  const d = eingang('wurzeltempel');
  assert.deepEqual([d.x, d.y], [MAPS.wurzeltempel.wiederbeginn.x, MAPS.wurzeltempel.wiederbeginn.y]);
});
