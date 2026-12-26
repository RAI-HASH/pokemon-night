// Neue Orte: alle Dörfer und Städte aus data/maps/orte.js sind gebaut, angeschlossen und vollständig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, ORTE_FEHLEND } from '../data/maps/index.js';
import { ORTE, trainerId } from '../data/maps/orte.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { MONSTERS } from '../src/monsters/registry.js';

test('Alle Orte konnten angeschlossen werden', () => {
  assert.deepEqual(ORTE_FEHLEND, []);
  for (const o of ORTE) assert.ok(MAPS[o.id], `${o.id} fehlt`);
});

test('Die Welt hat mindestens 15 Städte und 30 Dörfer', () => {
  const staedte = Object.keys(MAPS).filter((id) => id.startsWith('pflegehaus')).length;
  const doerfer = ORTE.filter((o) => o.typ === 'dorf').length;
  assert.ok(staedte >= 15, `nur ${staedte} Städte`);
  assert.ok(doerfer >= 30, `nur ${doerfer} Dörfer`);
});

test('Jeder Ort ist von seiner Eltern-Karte aus betretbar und hat einen Rückweg', () => {
  for (const o of ORTE) {
    const hin = Object.values(MAPS[o.eltern].warps).find((w) => w.map === o.id);
    assert.ok(hin, `${o.eltern} hat keinen Ausgang nach ${o.id}`);
    const zurueck = Object.values(MAPS[o.id].warps).find((w) => w.map === o.eltern);
    assert.ok(zurueck, `${o.id} hat keinen Rückweg`);
  }
});

test('Jeder Trainer und jede Art der neuen Orte gibt es', () => {
  for (const o of ORTE) {
    for (const a of o.arten) assert.ok(MONSTERS[a], `Art ${a} (${o.id}) gibt es nicht`);
    for (const n of MAPS[o.id].npcs.filter((x) => x.trainer)) assert.ok(TRAINERS[n.trainer], `Trainer ${n.trainer} fehlt`);
    assert.ok(TRAINERS[trainerId(o, 0)]);
  }
});

test('Städte haben Pflegehaus (mit Rückkehrpunkt) und Laden, Dörfer Häuser mit Bewohnern', () => {
  for (const o of ORTE) {
    if (o.typ === 'stadt') {
      assert.ok(MAPS[`pflegehaus_${o.id}`].respawn, `${o.id}: Pflegehaus ohne Rückkehrpunkt`);
      assert.ok(MAPS[`laden_${o.id}`], `${o.id}: Laden fehlt`);
      assert.ok(MAPS[o.id].fly, `${o.id}: kein Flugziel`);
    }
    const haeuser = Object.keys(MAPS).filter((id) => id.startsWith(`${o.id}_haus`));
    assert.ok(haeuser.length >= 1, `${o.id}: kein Haus`);
    for (const h of haeuser) assert.ok(MAPS[h].npcs.length >= 1, `${h}: leer`);
  }
});
