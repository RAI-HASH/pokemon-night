import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WELT } from '../data/world/weltbuch.js';
import { MAPS, UMBENANNT } from '../data/maps/index.js';
import { istSicher, istKampf, weltstufe, zeilen } from '../src/abenteuer/welt.js';
import { gefahr } from '../src/abenteuer/abenteuer.js';

test('Weltbuch: 10 Zufluchten, 4 Außenposten, 73 Kampfkarten, jede Außenkarte hat einen Eintrag', () => {
  const arten = Object.values(WELT).reduce((a, w) => ({ ...a, [w.art]: (a[w.art] ?? 0) + 1 }), {});
  assert.deepEqual(arten, { zuflucht: 10, aussenposten: 4, kampf: 73 });
  for (const m of Object.values(MAPS)) if (!m.indoor && !m.hausInnen) assert.ok(WELT[m.id], `${m.id} fehlt im Weltbuch`);
  for (const id of Object.keys(WELT)) assert.ok(MAPS[id], `${id} gibt es nicht als Karte`);
});

test('Weltbuch: Namen, Schilder, sichere Orte und Weltstufen', () => {
  assert.ok(UMBENANNT.length > 60);
  assert.equal(MAPS.startdorf.name, 'Hollerbrunn');
  assert.equal(MAPS.birkenau.name, 'Wolfsbirken');
  assert.equal(MAPS.moosgrotte_2.name, 'Spinnenbau, Tiefe');
  const schild = Object.values(MAPS.birkenau.interact).find((e) => Array.isArray(e) && e[0] === 'Wolfsbirken');
  assert.ok(schild && schild[1].includes('Schattenwolf'));
  assert.ok(istSicher('startdorf') && istSicher('eisbach') && !istSicher('birkenau') && istKampf('aschendorf'));
  assert.equal(weltstufe('fluesterwald'), 2);
  assert.equal(weltstufe('fluesterwald', true), 3);
  assert.equal(weltstufe('nachtgipfel'), 10);
  assert.equal(gefahr(MAPS.geisterturm), 5);
  for (const w of Object.values(WELT)) assert.ok(w.ws >= 1 && w.ws <= 12 && w.text.length > 5, w.name);
});

test('Weltbuch: lange Schildtexte werden in Zeilen bis 90 Zeichen geteilt', () => {
  const z = zeilen('Baumstadt mit Hängebrücken. Menschen dürfen nur auf die untere Ebene. Im Norden die versiegelte Reifpforte');
  assert.equal(z.length, 3);
  for (const t of zeilen('a'.repeat(50) + ', ' + 'b'.repeat(50) + ', c')) assert.ok(t.length <= 91);
});
