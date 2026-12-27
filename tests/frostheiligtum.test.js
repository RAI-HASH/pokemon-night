// Frostheiligtum (data/maps/frostheiligtum.js): Runensteine öffnen das Tor zum Altar, der Altar ist ein Platzhalter für die Legende.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { meets } from '../src/world/gates.js';

const m = MAPS.frostheiligtum;

test('Frostheiligtum: von Frostzinne erreichbar und zurück', () => {
  assert.ok(m, 'Karte fehlt');
  assert.ok(m.rows.every((r) => r.length === 24));
  const hin = Object.values(MAPS.frostzinne.warps).find((w) => w.map === 'frostheiligtum');
  assert.ok(hin, 'kein Weg aus Frostzinne');
  assert.equal(m.rows[hin.y][hin.x], 'i');
  assert.ok(Object.values(m.warps).some((w) => w.map === 'frostzinne'));
  assert.equal(m.climate, 'kalt');
  assert.ok(m.rows.join('').includes('e'), 'kein Tiefschnee');
  assert.ok(m.rows.join('').includes('U'), 'keine Holztreppe zwischen den Terrassen');
});

test('Frostheiligtum: drei Runensteine, erst alle zusammen öffnen das Tor', () => {
  const runen = Object.entries(m.interact).filter(([, e]) => e.lesen?.sets?.startsWith('rune_frost_'));
  assert.equal(runen.length, 3);
  for (const [k] of runen) { const [x, y] = k.split(',').map(Number); assert.equal(TILE_INFO[m.rows[y][x]].name, 'runenstein'); }
  const flags = { set: {} };
  const tor = Object.values(m.gates);
  assert.ok(tor.length >= 1);
  for (const [, e] of runen) {
    assert.ok(tor.every((g) => !meets(flags, g.requires)), 'Tor schon offen');
    flags.set[e.lesen.sets] = true;
  }
  assert.ok(tor.every((g) => meets(flags, g.requires)), 'Tor bleibt zu');
});

test('Frostheiligtum: Altar hinter dem Tor, Platzhalter-Text, keine Zeile zu lang', () => {
  const altar = Object.entries(m.interact).filter(([, e]) => e.lesen?.sets === 'frostheiligtum_altar');
  assert.ok(altar.length >= 1);
  for (const [k] of altar) { const [x, y] = k.split(',').map(Number); assert.equal(TILE_INFO[m.rows[y][x]].name, 'altar'); assert.ok(y < 5, 'Altar liegt nicht im Tempel'); }
  for (const e of Object.values(m.interact)) for (const s of [...e.lesen.text, ...(e.lesen.sonst ?? [])]) assert.ok(s.length <= 96, s);
});
