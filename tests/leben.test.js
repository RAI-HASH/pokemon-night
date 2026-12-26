// Dorfleben: Einwohner stehen auf freien Feldern, sind bei jedem Start gleich und versperren nirgends einen Weg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { KARTEN, THEMEN } from '../data/story/dorfleben.js';
import { LOOKS } from '../src/world/draw.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { ringOffen } from '../src/world/platz.js';

test('Jede Karte in dorfleben.js gibt es, ihr Thema auch, und die Aussehen existieren', () => {
  for (const [id, k] of Object.entries(KARTEN)) {
    assert.ok(MAPS[id], `Karte ${id} fehlt`);
    assert.ok(THEMEN[k.thema], `Thema ${k.thema} fehlt`);
  }
  for (const [name, t] of Object.entries(THEMEN)) {
    for (const l of t.looks) assert.ok(LOOKS[l], `Aussehen ${l} (Thema ${name}) fehlt`);
    for (const x of t.texte) assert.ok(Array.isArray(x) && x.length >= 1 && x.every((z) => z.length <= 60), `Text zu lang im Thema ${name}`);
  }
});

test('Einwohner stehen mit freiem Umfeld, nicht auf Türen, Schildern oder aufeinander', () => {
  for (const m of Object.values(MAPS)) {
    const leute = (m.npcs ?? []).filter((n) => n.wander);
    const seen = new Set();
    for (const n of leute) {
      const key = `${n.x},${n.y}`;
      assert.ok(!seen.has(key), `${m.id}: zwei Einwohner auf ${key}`);
      seen.add(key);
      assert.ok(!m.warps?.[key] && !m.interact?.[key], `${m.id}: Einwohner auf Tür/Schild ${key}`);
      assert.ok(ringOffen((x, y) => { const t = TILE_INFO[m.rows[y]?.[x]]; return !!t && !t.solid && !t.requires; }, n.x, n.y), `${m.id}: ${key} ist eng`);
      assert.ok(n.text.length >= 1);
    }
    for (const o of m.npcs ?? []) if (!o.wander) for (const n of leute) assert.ok(Math.abs(o.x - n.x) + Math.abs(o.y - n.y) >= 2, `${m.id}: Einwohner direkt neben ${o.x},${o.y}`);
  }
});

test('Orte mit Dorfleben haben wirklich Einwohner', () => {
  for (const id of ['startdorf', 'kristallstadt', 'voltburg', 'aeternum', 'aschendorf']) {
    assert.ok(MAPS[id].npcs.filter((n) => n.wander).length >= 4, `${id} ist zu leer`);
  }
});
