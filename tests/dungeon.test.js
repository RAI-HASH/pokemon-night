// Dungeon der zehn Kammern, Dungeon-Beute, Rüstung, Weltuhr und gleiche Gegner zu zweit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DUNGEON_KARTEN, KAMMERN, VORRAUM, kammerId, ANZAHL_KAMMERN } from '../data/maps/dungeon.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { WAFFEN, DUNGEON_WAFFEN, FUNDWAFFEN } from '../data/abenteuer/waffen.js';
import { RUESTUNG } from '../data/abenteuer/ruestung.js';
import { kammerBeute } from '../src/abenteuer/dungeonbeute.js';
import { werte, ruestungFinden, ruestungAnwenden } from '../src/abenteuer/ruestung.js';
import { weltZeit, TAG_MINUTEN } from '../src/systems/zeit/zeit.js';
import { World } from '../src/world/world.js';
import { Abenteuer, GEGNER_ARTEN } from '../src/abenteuer/abenteuer.js';
import { Dungeon } from '../src/abenteuer/dungeon.js';
import { MAPS } from '../data/maps/index.js';

const KARTEN = Object.fromEntries(DUNGEON_KARTEN.map((m) => [m.id, m]));
const fest = (m, x, y) => TILE_INFO[m.rows[y]?.[x]]?.solid ?? true;

test('Vorraum und zehn Kammern: gleich lange Zeilen, bekannte Felder', () => {
  assert.equal(ANZAHL_KAMMERN, 10);
  assert.equal(DUNGEON_KARTEN.length, 11);
  for (const m of DUNGEON_KARTEN) {
    const w = m.rows[0].length;
    m.rows.forEach((r, y) => {
      assert.equal(r.length, w, `${m.id} Zeile ${y}`);
      for (const c of r) assert.ok(TILE_INFO[c], `${m.id}: unbekanntes Feld ${c}`);
    });
  }
});

test('Türen führen auf freie Felder und nie direkt auf eine Tür; Tor und Truhenplätze sind frei', () => {
  for (const m of DUNGEON_KARTEN) {
    for (const [key, wp] of Object.entries(m.warps)) {
      const [x, y] = key.split(',').map(Number);
      assert.equal(fest(m, x, y), false, `${m.id}: Tür ${key} liegt auf festem Feld`);
      const z = KARTEN[wp.map];
      assert.ok(z, `${m.id}: Ziel ${wp.map} fehlt`);
      assert.equal(fest(z, wp.x, wp.y), false, `${m.id} -> ${wp.map} ${wp.x},${wp.y} ist fest`);
      assert.ok(!z.warps[`${wp.x},${wp.y}`], 'Ziel liegt auf einer Tür');
    }
    if (!m.dg.kammer) continue;
    assert.ok(m.gates[`${m.dg.tor.x},0`], `${m.id}: Dämonentor fehlt`);
    for (const t of m.dg.truhen) assert.equal(fest(m, t.x, t.y), false, `${m.id}: Truhenplatz ${t.x},${t.y}`);
  }
});

test('In jeder Kammer kommt man vom Eingang zum Tor und zu jedem Gegner', () => {
  for (const m of DUNGEON_KARTEN.filter((k) => k.dg.kammer)) {
    const seen = new Set([`${m.spawn.x},${m.spawn.y}`]);
    const q = [[m.spawn.x, m.spawn.y]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (seen.has(k) || fest(m, x + dx, y + dy)) continue;
        seen.add(k); q.push([x + dx, y + dy]);
      }
    }
    assert.ok(seen.has(`${m.dg.tor.x},1`), `${m.id}: Tor nicht erreichbar`);
    for (const [x, y] of m.gegner) assert.ok(seen.has(`${x},${y}`), `${m.id}: Gegner bei ${x},${y} unerreichbar`);
    if (m.dgBoss) assert.ok(seen.has(`${m.dgBoss.x},${m.dgBoss.y}`), `${m.id}: Boss unerreichbar`);
  }
});

test('Kammern werden schwerer; 5 und 10 sind Bosskammern', () => {
  const n = KAMMERN.map((k, i) => (k.boss ? null : KARTEN[kammerId(i + 1)].gegner.length)).filter((x) => x !== null);
  for (let i = 1; i < n.length; i++) assert.ok(n[i] >= n[i - 1], 'mehr Gegner weiter oben');
  assert.equal(KARTEN[kammerId(5)].dgBoss.art, 'flammenschaedel');
  assert.equal(KARTEN[kammerId(10)].dgBoss.art, 'daemonenfuerst');
  assert.ok(GEGNER_ARTEN.daemonenfuerst.kp > GEGNER_ARTEN.flammenschaedel.kp);
  assert.ok(KARTEN[kammerId(10)].warps['10,0'].dgFertig, 'oben aus der 10. Kammer: Lauf geschafft');
  assert.equal(KARTEN[kammerId(1)].warps['8,14'].map, VORRAUM);
});

test('22 Dungeon-Waffen (episch, legendär, exotisch), draußen nicht zu finden', () => {
  assert.equal(DUNGEON_WAFFEN.length, 22);
  for (const id of DUNGEON_WAFFEN) {
    assert.ok([4, 5, 6].includes(WAFFEN[id].selten), id);
    assert.ok(!FUNDWAFFEN.includes(id), `${id} darf nicht in Welt-Truhen liegen`);
  }
  assert.equal(DUNGEON_WAFFEN.filter((id) => WAFFEN[id].klasse === 'magier').length, 10);
});

test('Kammer-Truhen: viele Münzen, weiter oben mehr; der Fürst gibt immer eine Waffe', () => {
  let r = 0;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const schnitt = (n, boss) => { let s = 0; for (let i = 0; i < 200; i++) s += kammerBeute(n, {}, rnd, boss).muenzen; return s / 200; };
  assert.ok(schnitt(1) >= 100, 'schon Kammer 1 bringt über 100 Münzen');
  assert.ok(schnitt(9) > schnitt(1) * 2);
  assert.ok(schnitt(10, 'daemonenfuerst') >= 2500);
  for (let i = 0; i < 50; i++) {
    const b = kammerBeute(10, {}, rnd, 'daemonenfuerst');
    assert.ok(b.waffe && WAFFEN[b.waffe].selten >= 5, 'mindestens legendär');
  }
});

test('Rüstung: anlegen gibt Herzen, ablegen nimmt sie wieder weg', () => {
  const f = { herzen: { max: 6, hp: 6 } };
  ruestungFinden(f, 'knochenhaube');
  assert.equal(f.ruestung.kopf, 'knochenhaube');
  assert.equal(f.herzen.max, 8);
  ruestungFinden(f, 'goldenes_auge');
  assert.ok(werte(f).gier > 0);
  f.ruestung.kopf = null;
  ruestungAnwenden(f);
  assert.equal(f.herzen.max, 6);
  assert.ok(Object.keys(RUESTUNG).length >= 9);
});

test('Weltuhr: 20 Minuten ein Tag, die Hälfte davon hell, Dämmerung je ein Achtel', () => {
  assert.equal(TAG_MINUTEN, 20);
  const zaehle = {};
  for (let s = 0; s < 1200; s++) { const p = weltZeit(s * 1000).phase; zaehle[p] = (zaehle[p] ?? 0) + 1; }
  assert.equal(zaehle.tag, 600);
  assert.equal(zaehle.morgen, 150);
  assert.equal(zaehle.abend, 150);
  assert.equal(zaehle.nacht, 300);
  assert.equal(weltZeit(4 * 60000).nacht, 0);
  assert.equal(weltZeit(16 * 60000).nacht, 1);
  assert.equal(weltZeit(0).phase, weltZeit(TAG_MINUTEN * 60000).phase, 'für alle gleich: nur die Uhrzeit zählt');
});

/** Eine Kammer zum Testen in eine Welt laden. */
function kammer(n, flags = {}) {
  const m = KARTEN[kammerId(n)];
  const w = new World(m, m.spawn);
  const a = new Abenteuer({ flags, zufall: () => 0.5 });
  w.abenteuer = a;
  a.neueKarte(w);
  return { m, w, a };
}

test('Gegner im Dungeon haben feste Nummern: beide Spieler meinen denselben', () => {
  const x = kammer(3), y = kammer(3);
  assert.deepEqual(x.a.gegner.map((g) => g.id), y.a.gegner.map((g) => g.id));
  assert.ok(x.a.gegner.every((g) => g.id.startsWith('dg_kammer3:g')));
  const b = kammer(5);
  assert.ok(b.a.gegner.some((g) => g.art === 'flammenschaedel' && g.boss));
});

test('Zu zweit: Lage vom Lenker bewegt die Gegner, Treffer zählen auf beiden Seiten', () => {
  const { w, a } = kammer(2);
  const g = a.gegner[0];
  a.netz = { rolle: () => 'gast', partner: () => null, senden() {} };
  a.lageEmpfangen(w, [[g.id, g.art, g.fx + 2, g.fy, 1, 'ruhe', 0, 0, g.kp, 0], ...a.gegner.slice(1).map((e) => [e.id, e.art, e.fx, e.fy, 1, 'ruhe', 0, 0, e.kp, 0])]);
  for (let i = 0; i < 30; i++) a.update(0.02, w);
  assert.ok(Math.abs(g.fx - (g.ziel.x)) < 0.05, 'gleitet zum Platz des Lenkers');
  const vorher = g.kp;
  a.trefferFern(w, g.id, 1);
  assert.equal(g.kp, vorher - 1);
  a.trefferFern(w, g.id, 99);                                        // Unsinn wird ignoriert? Nein: 99 ist erlaubt, 999 nicht
  assert.ok(!a.gegner.includes(g), 'vom Mitspieler besiegt: verschwindet sofort');
  const gesendet = [];
  a.netz = { rolle: () => 'host', partner: () => null, senden: (art, d) => gesendet.push([art, d]) };
  for (let i = 0; i < 10; i++) a.update(0.02, w);
  assert.ok(gesendet.some(([art]) => art === 'lage'), 'der Lenker schickt die Lage');
});

test('Kammer leer: Tor öffnet sich, Truhen erscheinen, nach dem Tod beginnt der Lauf neu', () => {
  const flags = {};
  const { m, w, a } = kammer(1, flags);
  const g = { flags, abenteuer: a, world: w, online: null, dorf: { meldung() {} }, dialog: { open() {} }, save() {}, money: 0, items: {} };
  const d = new Dungeon(g);
  d.neueKarte(w);
  assert.equal(d.klar(1), false);
  a.gegner = [];
  d.update();
  assert.equal(d.klar(1), true);
  const truhen = a.funde.filter((f) => f.dg?.kammer === 1);
  assert.equal(truhen.length, 1, 'allein: eine eigene Truhe');
  d.truhe(truhen[0], true);
  assert.ok(g.money >= 100, 'viele Münzen');
  assert.ok(flags.dgLauf.offen[1]);
  d.tod();
  assert.equal(d.klar(1), false);
  assert.ok(MAPS && m.wiederbeginnKarte === VORRAUM);
});

test('Abkürzung zu Kammer 6 nach dem Flammenschädel, Rekordtafel zählt Kammer, Bestzeit und Siege', async () => {
  const { ABKUERZUNG_KAMMER, zeitText } = await import('../src/abenteuer/dungeon.js');
  const flags = {};
  let ziel = null, wahl = null, text = [];
  const g = { flags, abenteuer: null, world: { map: { id: VORRAUM, dg: { vorraum: true } } }, online: null, dorf: { meldung() {} }, dialog: { open(z) { text = z; } }, auswahl: { open(o) { wahl = o; } }, save() {}, _warp(z) { ziel = z; }, money: 0, items: {} };
  const d = new Dungeon(g);
  d.interact('abkuerzung');
  assert.equal(wahl, null, 'noch gesperrt');
  assert.match(text.join(' '), /Flammenschädel/);
  d._geschafft(ABKUERZUNG_KAMMER - 1, true);
  assert.equal(flags.dgAbkuerzung, true);
  assert.equal(d.rekord.kammer, 5);
  d.interact('abkuerzung');
  wahl.onWahl(wahl.rows[1]);
  assert.equal(ziel.map, kammerId(6));
  assert.equal(d.lauf.abk, true);
  assert.equal(fest(KARTEN[ziel.map], ziel.x, ziel.y), false, 'Ziel ist frei');
  d.fertig();
  assert.equal(d.rekord.solo, 1);
  assert.equal(d.rekord.zeit, 0, 'Abkürzung zählt nicht als Bestzeit');
  flags.dgLauf.start = Date.now() - 754000;
  d.fertig();
  assert.equal(d.rekord.zeit, 754);
  assert.equal(zeitText(754), '12:34');
  d.interact('rekorde');
  assert.match(text.join(' '), /12:34/);
});
