// Tests für den Tageswettbewerb in Kristallstadt.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { createMonster } from '../src/monsters/monster.js';
import { CATEGORIES, categoryOfDay, dayNumber, score, rivals, runContest, prizeFor, ensureContest, playedToday } from '../src/systems/wettbewerb/wettbewerb.js';
import { ITEMS } from '../data/items/items.js';

const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('Die Kategorie wechselt jeden Tag und durchläuft alle fünf', () => {
  const day = dayNumber(Date.UTC(2026, 5, 1, 12));
  const seen = new Set();
  for (let i = 0; i < 5; i++) seen.add(categoryOfDay(day + i).id);
  assert.equal(seen.size, CATEGORIES.length);
  assert.equal(dayNumber(Date.UTC(2026, 5, 1, 12)) + 1, dayNumber(Date.UTC(2026, 5, 2, 12)));
  assert.notEqual(categoryOfDay(-1), undefined);
});

test('Punkte: höheres Level bringt in jeder Kategorie nicht weniger Punkte', () => {
  for (const cat of CATEGORIES) {
    const lo = createMonster('flammolch', 5);
    const hi = createMonster('flammolch', 40);
    assert.ok(score(hi, cat.id) >= score(lo, cat.id), cat.id);
  }
});

test('Gegner: drei verschiedene Arten rund um dein Level', () => {
  const r = rivals(30, seq(0.1, 0.5, 0.9, 0.3));
  assert.equal(r.length, 3);
  assert.equal(new Set(r.map((m) => m.species)).size, 3);
  for (const m of r) assert.ok(m.level >= 27 && m.level <= 33);
});

test('Wettbewerb: Rangliste hat vier Teilnehmer, der Platz passt zur Reihenfolge', () => {
  const mon = createMonster('flammolch', 30);
  const { field, rank } = runContest(mon, 'staerke', seq(0.2, 0.6, 0.8, 0.4));
  assert.equal(field.length, 4);
  assert.equal(field.filter((f) => f.you).length, 1);
  assert.equal(field[rank - 1].you, true);
  for (let i = 1; i < field.length; i++) assert.ok(field[i - 1].score >= field[i].score);
});

test('Preise: bessere Plätze zahlen mehr, alle Gegenstände existieren', () => {
  const lv = 30;
  const m = [1, 2, 3, 4].map((r) => prizeFor(r, lv).money);
  assert.ok(m[0] > m[1] && m[1] > m[2] && m[2] >= m[3]);
  for (const r of [1, 2, 3, 4]) { const p = prizeFor(r, lv); if (p.item) assert.ok(ITEMS[p.item[0]], p.item[0]); }
});

test('Einmal pro Tag: Merker im Spielstand', () => {
  const flags = {};
  const now = Date.UTC(2026, 5, 1, 12);
  assert.equal(playedToday(flags, now), false);
  ensureContest(flags).day = dayNumber(now);
  assert.equal(playedToday(flags, now), true);
  assert.equal(playedToday(flags, now + 86400000), false);
});

test('Wettbewerbshalle: Theke vorhanden, Tür in Kristallstadt führt hinein und wieder heraus', () => {
  const halle = MAPS.wettbewerbshalle;
  assert.ok(Object.values(halle.interact).some((v) => v.contest));
  const [key, door] = Object.entries(MAPS.kristallstadt.warps).find(([, w]) => w.map === 'wettbewerbshalle');
  const [x, y] = key.split(',').map(Number);
  assert.equal(MAPS.kristallstadt.rows[y][x], 'D');
  assert.ok(!TILE_INFO[halle.rows[door.y][door.x]].solid);
  for (const w of Object.values(halle.warps)) {
    const t = TILE_INFO[MAPS.kristallstadt.rows[w.y][w.x]];
    assert.ok(t && !t.solid);
  }
});
