// Rheas Spur: Übungskämpfe in sechs Dörfern, nur in ihrem Abschnitt der Geschichte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RHEA_SPUR } from '../data/story/rhea-spur.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { MAPS } from '../data/maps/index.js';
import { ORTE } from '../data/maps/orte.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { createMonster } from '../src/monsters/monster.js';
import { meets } from '../src/world/gates.js';

const stufeVon = (id) => TRAINERS[id].teamBy.glimmo[0].level;          // Level von Rheas Start-Monster
const flagsMit = (...ids) => ({ defeated: Object.fromEntries(ids.map((i) => [i, true])), badges: [], abilities: {} });

test('Jeder Eintrag hat Ort, Kampf, Texte und ein gültiges Team für alle drei Start-Monster', () => {
  assert.equal(RHEA_SPUR.length, 6);
  const ids = new Set();
  for (const r of RHEA_SPUR) {
    assert.ok(!ids.has(r.id)); ids.add(r.id);
    assert.ok(ORTE.some((o) => o.id === r.ort && o.typ === 'dorf'), `${r.id}: ${r.ort} ist kein neues Dorf`);
    const t = TRAINERS[r.id];
    assert.ok(t, `${r.id}: Kampf fehlt`);
    assert.equal(t.name, 'Rhea');
    for (const starter of ['glimmo', 'tropfi', 'laubi']) {
      const team = t.teamBy[starter];
      assert.ok(team.length >= 2);
      for (const m of team) { assert.ok(MONSTERS[m.species], `${r.id}: ${m.species} gibt es nicht`); assert.doesNotThrow(() => createMonster(m.species, m.level)); }
    }
    for (const z of [...t.intro, ...t.win, ...t.after]) {
      assert.ok(z.startsWith('Rhea|') && z.length <= 100 && !/undefined|\s\s/.test(z), `${r.id}: Text unsauber: ${z}`);
    }
    assert.ok(t.reward > 0 && t.reward <= 100 * r.lv);
  }
});

test('Die Abschnitte passen zur Geschichte: Stufe liegt zwischen den Hauptkämpfen, Rhea steht nie an zwei Orten gleichzeitig (Hauptweg)', () => {
  const [s1, s2, s3, s4, s5, s6] = RHEA_SPUR;
  const grenzen = [['rhea_1', 'rhea_2'], ['rhea_2', 'rhea_3'], ['rhea_3', 'rhea_4'], ['rhea_4', 'rhea_5']];
  [s1, s2, s3, s4].forEach((r, i) => {
    const [von, bis] = grenzen[i];
    assert.deepEqual(r.from, { defeated: von });
    assert.deepEqual(r.until, { defeated: bis });
    assert.ok(stufeVon(r.id) > stufeVon(von) - 1 && stufeVon(r.id) <= stufeVon(bis), `${r.id}: Stufe ${stufeVon(r.id)} passt nicht zwischen ${von} und ${bis}`);
  });
  assert.ok(stufeVon('rhea_s5') >= stufeVon('rhea_6') - 2, 'Nachspiel-Rhea nicht schwächer als im Rückkampf');
  assert.ok(stufeVon('rhea_s6') > stufeVon('rhea_s5'));
  assert.deepEqual(s5.from, { defeated: 'rhea_6' });
  assert.deepEqual(s6.from, { defeated: 'rhea_s5' });
  // Zu jedem Zeitpunkt der Hauptgeschichte sind höchstens so viele Rheas zu sehen wie nötig
  const stand = [[], ['rhea_1'], ['rhea_1', 'rhea_2'], ['rhea_1', 'rhea_2', 'rhea_3'], ['rhea_1', 'rhea_2', 'rhea_3', 'rhea_4'], ['rhea_1', 'rhea_2', 'rhea_3', 'rhea_4', 'rhea_5']];
  for (const s of stand) {
    const da = RHEA_SPUR.filter((r) => (!r.from || meets(flagsMit(...s), r.from)) && (!r.until || !meets(flagsMit(...s), r.until)));
    assert.ok(da.length <= 1, `Beim Stand ${s.at(-1) ?? 'Anfang'} stehen ${da.length} Rheas gleichzeitig herum`);
  }
});

test('Die Rhea-Figuren stehen in den Dörfern, auf freien Feldern, mit den richtigen Bedingungen', () => {
  for (const r of RHEA_SPUR) {
    const m = MAPS[r.ort];
    const f = m.npcs.filter((n) => n.trainer === r.id);
    assert.equal(f.length, 1, `${r.ort}: Rhea fehlt`);
    assert.equal(f[0].look, 'rhea');
    assert.ok(!f[0].sight, 'Übungskampf: kein Überfall aus der Ferne');
    assert.deepEqual(f[0].from, r.from);
    assert.deepEqual(f[0].until, r.until);
    assert.equal(m.npcs.filter((n) => n.x === f[0].x && n.y === f[0].y).length, 1, `${r.ort}: zwei Figuren auf einem Feld`);
    assert.ok(m.npcs.some((n) => n.chronik) && m.npcs.some((n) => n.questIds), `${r.ort}: Chronist oder Auftraggeber verdrängt`);
  }
});

test('Der Übungskampf zählt nicht für "Ort komplett" und verändert die Hauptgeschichte nicht', () => {
  for (const r of RHEA_SPUR) assert.equal(TRAINERS[r.id].sets, undefined);
  for (const id of ['rhea_1', 'rhea_6']) assert.ok(TRAINERS[id]);
});
