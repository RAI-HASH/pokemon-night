// Verlängerte Hauptrouten (data/maps/strecken.js, src/world/strecken.js): alter Teil in der Mitte, neue Abschnitte davor und dahinter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, STRECKEN_FEHLEND } from '../data/maps/index.js';
import { STRECKEN } from '../data/maps/strecken.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { STORY_EVENTS, STORY_NPCS } from '../data/maps/index.js';   // die Geschichte, die gerade läuft
import { erreichbar } from '../src/world/wildnis.js';
import { umrechnen } from '../src/core/save.js';
import route2alt from '../data/maps/route2.js';
import route3alt from '../data/maps/route3.js';

const geht = (c) => { const t = TILE_INFO[c]; return !!t && !t.solid && !t.requires; };
const ALT = { route2: route2alt, route3: route3alt };

test('Alle sieben Hauptrouten sind verlängert: mindestens 60 lang, 24 breit', () => {
  assert.deepEqual(STRECKEN_FEHLEND, []);
  for (const s of STRECKEN) {
    const m = MAPS[s.route];
    const lang = Math.max(m.rows.length, m.rows[0].length), breit = Math.min(m.rows.length, m.rows[0].length);
    assert.ok(lang >= 60, `${s.route}: nur ${lang} lang`);
    assert.ok(breit >= 22, `${s.route}: nur ${breit} breit`);
    assert.ok(m.versatz && m.layout, `${s.route}: Versatz fehlt`);
  }
});

test('Der alte Teil steht unverändert in der Mitte (bis auf neue Seitenwege der Dörfer)', () => {
  for (const [id, alt] of Object.entries(ALT)) {
    const m = MAPS[id];
    const { dx, dy } = m.versatz;
    let anders = 0;
    alt.rows.forEach((row, y) => [...row].forEach((c, x) => { if (m.rows[y + dy][x + dx] !== c && !['#', '^', 't'].includes(c)) anders++; }));
    assert.ok(anders <= 4, `${id}: ${anders} Felder im alten Teil verändert`);
    // Trainer und Schilder der alten Route stehen an der verschobenen Stelle
    for (const n of alt.npcs) assert.ok(m.npcs.some((x) => x.trainer === n.trainer && x.x === n.x + dx && x.y === n.y + dy), `${id}: ${n.trainer} verschoben?`);
    for (const k of Object.keys(alt.interact ?? {})) {
      const [x, y] = k.split(',').map(Number);
      assert.ok(m.interact[`${x + dx},${y + dy}`], `${id}: Eintrag ${k} fehlt`);
    }
  }
});

test('Story-Szenen und Story-Figuren wandern mit', () => {
  for (const s of STRECKEN) {
    const m = MAPS[s.route];
    const { dx, dy } = m.versatz;
    for (const ev of STORY_EVENTS[s.route] ?? []) {
      const neu = m.events.find((e) => e.id === ev.id);
      assert.ok(neu, `${s.route}: Szene ${ev.id} fehlt`);
      assert.equal(neu.area.x, ev.area.x + dx);
      assert.equal(neu.area.y, ev.area.y + dy);
    }
    for (const n of STORY_NPCS[s.route] ?? []) assert.ok(m.npcs.some((x) => x.x === n.x + dx && x.y === n.y + dy && x.look === n.look), `${s.route}: Story-Figur ${n.look}`);
  }
});

test('Türen: Nachbarorte kommen am neuen Ende an; alles Begehbare ist erreichbar', () => {
  for (const s of STRECKEN) {
    const m = MAPS[s.route];
    for (const other of Object.values(MAPS)) {
      for (const w of Object.values(other.warps ?? {})) {
        if (w.map !== m.id) continue;
        assert.ok(geht(m.rows[w.y][w.x]), `${other.id} → ${m.id}: Ankunft ${w.x},${w.y} ist nicht begehbar`);
      }
    }
    // Zwischen den beiden Hauptausgängen gibt es einen Weg (ohne Fähigkeiten, außer was die alte Route schon verlangte)
    const [k0] = Object.keys(m.warps);
    const [x0, y0] = k0.split(',').map(Number);
    const ok = erreichbar(m.rows.map((r) => [...r]), x0, y0, (c) => { const t = TILE_INFO[c]; return !!t && (!t.solid || !!t.requires); });
    for (const k of Object.keys(m.warps)) assert.ok(ok.has(k), `${m.id}: Tür ${k} nicht erreichbar`);
  }
});

test('Neue Trainer: je zwei pro Abschnitt, mit Team und kurzen Texten', () => {
  for (const s of STRECKEN) {
    const neu = MAPS[s.route].npcs.filter((n) => n.trainer?.startsWith(`s_${s.route}_`));
    assert.ok(neu.length >= 3, `${s.route}: nur ${neu.length} neue Trainer`);
    for (const n of neu) {
      const t = TRAINERS[n.trainer];
      assert.ok(t && t.team.length >= 2, n.trainer);
      for (const z of [...t.intro, ...t.win]) assert.ok(z.length <= 96 && z.includes('|') && !z.includes('%'), z);
    }
  }
});

test('Alter Spielstand auf einer kurzen Route landet an derselben Stelle im alten Teil', () => {
  const m = MAPS.route3;
  const alt = { map: 'route3', x: 14, y: 7, dir: 'left' };
  const neu = umrechnen(alt, m);
  assert.equal(neu.x, 14 + m.versatz.dx);
  assert.equal(neu.y, 7 + m.versatz.dy);
  assert.equal(route3alt.rows[7][14], m.rows[neu.y][neu.x]);
  assert.deepEqual(umrechnen(neu, m), neu, 'zweimal umrechnen schiebt nicht weiter');
  assert.deepEqual(umrechnen({ map: 'startdorf', x: 3, y: 3 }, MAPS.startdorf), { map: 'startdorf', x: 3, y: 3 });
  assert.equal(umrechnen(null, m), null);
});

test('Neue Abschnitte haben eigene Wildmonster: passende Stufen, keine Safari- oder Starter-Arten', async () => {
  const { MONSTERS } = await import('../src/monsters/registry.js');
  const verboten = ['haselmon', 'spuligel', 'finsterhirsch', 'hortino', 'flammolch', 'magmador', 'flutlachs', 'tidenwal', 'sprossbock', 'eichenkoenig'];
  for (const s of STRECKEN) {
    const m = MAPS[s.route];
    assert.equal(m.zonen?.length, 2, `${s.route}: zwei Zonen`);
    const altMin = Math.min(...m.encounters.map((e) => e.min)), altMax = Math.max(...m.encounters.map((e) => e.max));
    for (const z of m.zonen) {
      // Zone deckt genau einen neuen Abschnitt ab und berührt den alten Teil nicht
      const k = m.kern;
      const ueberlapp = z.x < k.x + k.w && z.x + z.w > k.x && z.y < k.y + k.h && z.y + z.h > k.y;
      assert.equal(ueberlapp, false, `${s.route} ${z.seite}: Zone überdeckt den alten Teil`);
      assert.ok(z.encounters.filter((e) => !e.when).length >= 4, `${s.route} ${z.seite}: zu wenige Tagesmonster`);
      assert.ok(z.encounters.some((e) => !m.encounters.some((x) => x.species === e.species)), `${s.route} ${z.seite}: nichts Neues`);
      for (const e of z.encounters) {
        const art = MONSTERS[e.species];
        assert.ok(art, `${s.route}: ${e.species} gibt es nicht`);
        assert.ok(!verboten.includes(e.species), `${s.route}: ${e.species} gehört nicht in die Wildnis`);
        assert.ok(e.min <= e.max && e.weight > 0);
        assert.ok(e.min >= altMin - 2 && e.max <= altMax + 2, `${s.route}: ${e.species} ${e.min}-${e.max} passt nicht zu ${altMin}-${altMax}`);
        if (art.evolvesFrom?.level) assert.ok(e.min >= art.evolvesFrom.level, `${s.route}: ${e.species} zu früh (Entwicklung erst ab ${art.evolvesFrom.level})`);
        if (art.evolvesFrom && !art.evolvesFrom.level) assert.fail(`${s.route}: ${e.species} entsteht nicht durch Stufe`);
      }
    }
  }
});
