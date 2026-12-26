// Team: Reihenfolge ändern und Bericht im Pausemenü.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swapParty } from '../src/systems/team/team.js';
import { PauseMenu } from '../src/ui/pause.js';
import { createMonster } from '../src/monsters/monster.js';

test('swapParty tauscht zwei Plätze, ungültige Plätze nicht', () => {
  const p = ['a', 'b', 'c'];
  assert.equal(swapParty(p, 0, 2), true);
  assert.deepEqual(p, ['c', 'b', 'a']);
  assert.equal(swapParty(p, 1, 1), false);
  assert.equal(swapParty(p, 0, 3), false);
  assert.equal(swapParty(p, -1, 0), false);
  assert.deepEqual(p, ['c', 'b', 'a']);
});

function menu(party) {
  const m = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getParty: () => party, getItems: () => ({}), getMoney: () => 0 });
  let pressed = null;
  let dir = null;
  const input = { consume: (n) => (pressed === n ? ((pressed = null), true) : false), consumeDirPress: () => { const d = dir; dir = null; return d; }, isDown: () => false };
  const tap = (n) => { pressed = n; m.update(input); pressed = null; };
  const go = (d) => { dir = d; m.update(input); dir = null; };
  return { m, tap, go };
}

test('Pausemenü: Team → Tauschen verschiebt ein Monster, B bricht ab', () => {
  const party = [createMonster('glimmo', 10), createMonster('tropfi', 11), createMonster('laubi', 12)];
  const [a, b, c] = party;
  const { m, tap, go } = menu(party);
  m.open();
  m.index = m.labels().indexOf('Team');
  tap('a');
  assert.equal(m.view, 'team');
  tap('a');                                  // Kleinmenü
  assert.equal(m.view, 'teamact');
  go('down'); tap('a');                      // "Tauschen"
  assert.equal(m.view, 'swap');
  go('down'); go('down');                    // auf Platz 3
  tap('a');
  assert.equal(m.view, 'team');
  assert.deepEqual(party, [c, b, a]);
  // abbrechen ändert nichts
  tap('a'); go('down'); tap('a'); go('down'); tap('b');
  assert.deepEqual(party, [c, b, a]);
  assert.equal(m.view, 'team');
});

test('Pausemenü: Bericht öffnen, mit rechts weiterblättern, B zurück', () => {
  const party = [createMonster('glimmo', 10), createMonster('tropfi', 11)];
  const { m, tap, go } = menu(party);
  m.open();
  m.index = m.labels().indexOf('Team');
  tap('a'); tap('a'); tap('a');              // Team, Monster wählen, "Bericht" (steht vorn)
  assert.equal(m.view, 'report');
  assert.equal(m.teamIndex, 0);
  go('right');
  assert.equal(m.teamIndex, 1);
  tap('b');
  assert.equal(m.view, 'team');
});

test('Pausemenü: Team-Ansicht mit nur einem Monster: Tauschen tut nichts, kein Absturz', () => {
  const party = [createMonster('glimmo', 10)];
  const { m, tap, go } = menu(party);
  m.open();
  m.index = m.labels().indexOf('Team');
  tap('a'); tap('a'); go('down'); tap('a');
  assert.equal(m.view, 'team');
});
