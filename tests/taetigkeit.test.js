import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { TAETIGKEITEN } from '../data/story/dorfleben.js';
import { zeichneTaetigkeit } from '../src/world/taetigkeit.js';

const tueren = (m) => m.rows.reduce((n, r) => n + [...r].filter((c) => ['door', 'dorfTuer'].includes(TILE_INFO[c]?.name)).length, 0);
const orte = Object.values(MAPS).filter((m) => !m.indoor && !m.cave && !m.dg && !m.dorf && tueren(m) >= 3);

test('Jeder Ort hat Leute bei der Arbeit, große Städte mehr', () => {
  for (const m of orte) {
    const a = (m.npcs ?? []).filter((n) => n.taetigkeit);
    if (m.id !== 'nebelmoor') assert.ok(a.length >= 1, `${m.id} hat Leute bei der Arbeit`);   // ohne freien Platz (Pfahlheim: nur Stege) bleibt der Weg frei
    if (tueren(m) >= 8) assert.ok(a.length >= 3, `${m.id}: große Stadt, mehr Arbeit`);
    for (const n of a) {
      assert.ok(TAETIGKEITEN[n.taetigkeit], n.taetigkeit);
      assert.equal(n.wander, 0, 'wer arbeitet, bleibt stehen');
      const t = TILE_INFO[m.rows[n.y][n.x]];
      assert.ok(t && !t.solid && !t.encounter, `${m.id} ${n.x},${n.y}: freies Feld`);
      if (n.taetigkeit === 'angeln') {
        const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[n.dir];
        assert.ok(['water', 'deepwater'].includes(TILE_INFO[m.rows[n.y + dy][n.x + dx]]?.name), `${m.id}: Angler schaut aufs Wasser`);
      }
      const nb = (m.npcs ?? []).filter((o) => o !== n && Math.abs(o.x - n.x) + Math.abs(o.y - n.y) < 2);
      assert.equal(nb.length, 0, `${m.id} ${n.x},${n.y}: niemand direkt daneben`);
    }
  }
});

test('Jede Tätigkeit lässt sich zeichnen', () => {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  let figuren = 0;
  for (const art of Object.keys(TAETIGKEITEN)) for (const dir of ['down', 'up', 'left', 'right']) {
    zeichneTaetigkeit(ctx, 0, 0, 16, { taetigkeit: art, look: 'bauer', dir, x: 3, y: 4 }, 1.3, () => { figuren++; });
  }
  assert.ok(figuren >= 6 * 4);
});
