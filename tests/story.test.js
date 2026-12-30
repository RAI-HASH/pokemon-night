// Prüft die Hauptgeschichte (data/story/story.js, data/trainers/trainers-story.js): Rivalin Rhea, Zirkel, Magister Vael.

import { MIT_MONSTERN } from '../data/spielmodus.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { TRAINERS_STORY } from '../data/trainers/trainers-story.js';
import { STORY_NPCS, STORY_EVENTS } from '../data/story/story.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { LOOKS } from '../src/world/draw.js';
import { Dialog } from '../src/ui/dialog.js';
import { meets } from '../src/world/gates.js';

const STARTERS = ['glimmo', 'tropfi', 'laubi'];
const solid = (m, x, y) => TILE_INFO[m.rows[y]?.[x]]?.solid ?? true;

test('Alle Story-Trainer haben echte Monster, Texte und sind in trainers.js eingetragen', () => {
  for (const [id, t] of Object.entries(TRAINERS_STORY)) {
    assert.ok(TRAINERS[id], `${id} fehlt in TRAINERS`);
    assert.ok(t.team.length > 0 && t.intro.length && t.win.length && t.after.length, `${id}: Teams/Texte fehlen`);
    const teams = [t.team, ...Object.values(t.teamBy ?? {})];
    for (const team of teams) for (const m of team) {
      assert.ok(MONSTERS[m.species], `${id}: Art ${m.species} gibt es nicht`);
      assert.ok(m.level >= 1 && m.level <= 100, `${id}: Level`);
    }
  }
});

test('Rhea wählt immer das Monster, das gegen dein Start-Monster gewinnt, und wird stärker', () => {
  const counter = { glimmo: 'tropfi', tropfi: 'laubi', laubi: 'glimmo' };
  let last = 0;
  for (let i = 1; i <= 5; i++) {
    const t = TRAINERS_STORY[`rhea_${i}`];
    const root = (id) => (MONSTERS[id].evolvesFrom ? root(MONSTERS[id].evolvesFrom.id) : id);   // Rheas Monster darf schon entwickelt sein
    for (const s of STARTERS) assert.equal(root(t.teamBy[s][0].species), counter[s], `rhea_${i} gegen ${s}`);
    const top = Math.max(...t.teamBy.glimmo.map((m) => m.level));
    assert.ok(top > last, `rhea_${i} muss stärker sein als der Kampf davor`);
    last = top;
    assert.equal(t.teamBy.glimmo.length, t.teamBy.tropfi.length);
    if (i === 3) assert.equal(t.teamBy.glimmo[0].species, 'flutlachs', 'Rhea ist entwickelt (Stufe 2 ab Level 16)');
    if (i === 4) assert.equal(t.teamBy.laubi[0].species, 'magmador', 'Stufe 3 ab Level 36');
  }
});

test('Der Zirkel kämpft mit Nacht- und Geist-Monstern (Erkennungszeichen)', () => {
  for (const id of ['zk_brann', 'zk_corvin', 'zk_ilka', 'zk_selke', 'zk_joran', 'zk_tarek', 'vael']) {
    const types = TRAINERS_STORY[id].team.map((m) => MONSTERS[m.species].type);
    assert.ok(types.every((t) => t === 'nacht' || t === 'geist'), `${id}: ${types.join(',')}`);
  }
});

test('Story-Figuren stehen auf begehbaren Feldern, nicht auf Türen oder anderen Figuren', () => {
  for (const [mapId, list] of Object.entries(STORY_NPCS)) {
    const m = MAPS[mapId];
    assert.ok(m, `Karte ${mapId} fehlt`);
    const seen = new Set();
    for (const n of m.npcs) {
      const key = `${n.x},${n.y},${JSON.stringify(n.from ?? null)},${JSON.stringify(n.until ?? null)}`;     // gleiche Stelle ist erlaubt, wenn die Figuren zu verschiedenen Zeiten dort stehen (from/until)
      assert.ok(!seen.has(key), `${mapId}: zwei Figuren auf ${key}`);
      seen.add(key);
    }
    for (const n of list) {
      assert.equal(solid(m, n.x, n.y), false, `${mapId}: Figur ${n.x},${n.y} steht auf festem Feld`);
      assert.ok(!m.warps?.[`${n.x},${n.y}`] && !m.interact?.[`${n.x},${n.y}`], `${mapId}: Figur auf Tür/Schild`);
      assert.ok(LOOKS[n.look], `Aussehen ${n.look} fehlt`);
      if (n.trainer) assert.ok(TRAINERS[n.trainer], `${n.trainer} fehlt`);
      if (!n.trainer) assert.ok(n.text?.length, `${mapId}: Figur ohne Text`);
    }
  }
});

test('Story-Szenen: Gebiet liegt auf der Karte und ist begehbar, Texte passen in die Textbox', () => {
  for (const [mapId, list] of Object.entries(STORY_EVENTS)) {
    const m = MAPS[mapId];
    assert.ok(m, `Karte ${mapId} fehlt`);
    const ids = new Set();
    for (const ev of list) {
      assert.ok(!ids.has(ev.id), `Szene ${ev.id} doppelt`);
      ids.add(ev.id);
      const a = ev.area;
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= m.rows[0].length && a.y + a.h <= m.rows.length, `${ev.id}: Gebiet außerhalb`);
      let walkable = 0;
      for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++) if (!solid(m, x, y)) walkable++;
      assert.ok(walkable > 0, `${ev.id}: im Gebiet kann niemand laufen`);
      if (ev.battle) assert.ok(TRAINERS[ev.battle], `${ev.id}: Trainer ${ev.battle} fehlt`);
      for (const line of ev.lines) {
        const text = line.replace(/^[^|]{1,24}\|/, '');
        assert.ok(text.length <= 130, `${ev.id}: Seite zu lang (${text.length}): ${text.slice(0, 40)}`);
      }
    }
  }
  for (const t of Object.values(TRAINERS_STORY)) {
    for (const line of [...t.intro, ...t.win, ...t.after]) assert.ok(line.replace(/^[^|]{1,24}\|/, '').length <= 130, `zu lang: ${line.slice(0, 40)}`);
  }
});

test('Vael steht vor der Tür zur Liga: ohne ihn zu besiegen kommt man nicht hinein', { skip: !MIT_MONSTERN && 'Monster-Geschichte ist im Abenteuer aus (data/spielmodus.js)' }, () => {
  const m = MAPS.nachtgipfel;
  const [dx, dy] = Object.entries(m.warps).find(([, w]) => w.map === 'liga_1')[0].split(',').map(Number);
  const open = [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([ax, ay]) => !solid(m, dx + ax, dy + ay));
  assert.equal(open.length, 1, 'Die Tür darf nur von einem Feld aus erreichbar sein');
  const vael = m.npcs.find((n) => n.trainer === 'vael');
  assert.deepEqual([vael.x, vael.y], [dx + open[0][0], dy + open[0][1]]);
  assert.ok(vael.until.defeated === 'vael');
});

test('Szenen und Figuren reagieren richtig auf Merker', () => {
  assert.equal(meets({ starter: 'glimmo' }, { starter: true }), true);
  assert.equal(meets({}, { starter: true }), false);
  assert.equal(meets({}, { not: { starter: true } }), true);
  const ende = STORY_EVENTS.liga_5[0];
  assert.deepEqual(ende.requires, { defeated: 'aeon' });
});

test('Textbox: "Name|Text" macht ein Namensschild und entfernt den Namen aus dem Text', () => {
  const d = new Dialog();
  d.open(['Rhea|Hallo!', 'Ohne Namen.']);
  assert.deepEqual(d.speakers, ['Rhea', null]);
  assert.deepEqual(d.pages, ['Hallo!', 'Ohne Namen.']);
});
