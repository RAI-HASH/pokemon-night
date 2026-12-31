// Gewürfelte Dungeon-Kammern, Druckplatten, Aussehen je Gegend und Volk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wuerfleKammern, zufallVon } from '../src/abenteuer/dungeongen.js';
import { KAMMERN, baueKammer, THEMEN, GEGNER } from '../data/maps/dungeon.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { volkVon, istVerlassen, hoehlenStil, fackelnFinden, kartenFx } from '../src/world/kartenstil.js';
import { lookImAbenteuer } from '../src/world/leute.js';
import { LOOKS } from '../src/world/draw.js';
import { MAPS } from '../data/maps/index.js';

/** Begehbare Felder ab dem Eingang einer fertigen Karte. */
function erreichbar(m) {
  const fest = (x, y) => { const c = m.rows[y]?.[x]; return !c || TILE_INFO[c]?.solid; };
  const start = m.spawn, seen = new Set([`${start.x},${start.y}`]), q = [[start.x, start.y]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (seen.has(k) || fest(x + dx, y + dy)) continue;
      seen.add(k); q.push([x + dx, y + dy]);
    }
  }
  return seen;
}

test('Gleiche Zahl = gleiche Kammern, andere Zahl = andere Kammern', () => {
  assert.deepEqual(wuerfleKammern(42).map((k) => k.plan), wuerfleKammern(42).map((k) => k.plan));
  assert.notDeepEqual(wuerfleKammern(42).map((k) => k.plan), wuerfleKammern(43).map((k) => k.plan));
  assert.equal(wuerfleKammern(0), KAMMERN, 'ohne Zahl die festen Kammern');
  const z = zufallVon(7), w = zufallVon(7);
  assert.equal(z(), w());
});

test('200 Läufe: jede Kammer ist lösbar (Tor, Gegner und Druckplatten erreichbar), Bosskammern bleiben', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const liste = wuerfleKammern(seed);
    assert.equal(liste.length, 10);
    assert.equal(liste[4], KAMMERN[4]); assert.equal(liste[9], KAMMERN[9]);
    liste.forEach((k, i) => {
      const m = baueKammer(k, i, liste);
      const weg = erreichbar(m);
      assert.ok(weg.has(`${m.dg.tor.x},1`), `Lauf ${seed}, Kammer ${i + 1}: Tor erreichbar`);
      for (const [x, y] of m.gegner) assert.ok(weg.has(`${x},${y}`), `Lauf ${seed}, Kammer ${i + 1}: Gegner bei ${x},${y}`);
      for (const p of m.dg.platten ?? []) assert.ok(weg.has(`${p.x},${p.y}`), `Lauf ${seed}, Kammer ${i + 1}: Platte`);
      if (m.dg.geheim) assert.ok(weg.has(`${m.dg.geheim.x},${m.dg.geheim.y}`), 'Geheimtruhe erreichbar');
      if (!k.boss) assert.ok(m.gegner.length >= 4, 'genug Gegner');
    });
  }
});

test('Echte Monstervölker: Spinnen, Wölfe, Orks, Goblins und Untote kommen vor, tiefer gibt es mehr Eliten', () => {
  const arten = new Set();
  let elitenVorn = 0, elitenHinten = 0, platten = 0;
  for (let seed = 1; seed <= 60; seed++) {
    wuerfleKammern(seed).forEach((k, i) => {
      if (k.boss) return;
      const m = baueKammer(k, i);
      for (const [, , art, elite] of m.gegner) { arten.add(art); if (elite) { if (i < 4) elitenVorn++; else elitenHinten++; } }
      if (m.dg.platten) platten++;
    });
  }
  for (const a of ['spinne', 'wolf', 'ork', 'goblin', 'schatten', 'spucker', 'geist']) assert.ok(arten.has(a), a);
  assert.ok(elitenHinten > elitenVorn * 1.5, `Eliten vorn ${elitenVorn}, hinten ${elitenHinten}`);
  assert.ok(platten > 30, `Druckplatten in ${platten} Kammern`);
  for (const t of Object.values(THEMEN)) for (const c of t.gegner + t.elite) assert.ok(GEGNER[c], c);
});

test('Gegenden und Völker: Orks in Zelten, Elben im Wald, Zwerge im Schnee, zerstörte Orte verlassen', () => {
  assert.equal(volkVon('kabelstein'), 'ork');
  assert.equal(volkVon('aschendorf'), 'ork');
  assert.equal(volkVon('windkamm'), 'elben');
  assert.equal(volkVon('felsheim'), 'zwerge');
  assert.equal(volkVon('startdorf'), null);
  assert.ok(istVerlassen('birkenau') && istVerlassen('muschelweiler'));
  assert.ok(!istVerlassen('startdorf') && !istVerlassen('salzbucht'), 'Zufluchten sind bewohnt');
  const fx = kartenFx(MAPS.felsheim, () => null);
  assert.ok(fx.schneeDecke);
  assert.ok(kartenFx(MAPS.windkamm, () => null).elbenwald);
  for (const v of ['ork', 'elben', 'zwerge']) for (let x = 0; x < 8; x++) assert.ok(LOOKS[lookImAbenteuer({ look: 'trainerBlue', x, y: 2 }, v)]);
  assert.match(lookImAbenteuer({ look: 'trainerBlue', x: 1, y: 2 }, 'ork'), /^ork/);
});

test('Höhlen sehen je Gegend anders aus und haben Fackeln an den Wänden', () => {
  const a = hoehlenStil(MAPS.kristallhoehle), b = hoehlenStil(MAPS.erzspalte);
  assert.ok(a && b);
  assert.notEqual(a.boden[0], b.boden[0]);
  assert.equal(b.deko, 'erz');
  assert.equal(hoehlenStil(MAPS.startdorf), null);
  const name = (m) => (x, y) => TILE_INFO[m.rows[y]?.[x]]?.name;
  const f = fackelnFinden(MAPS.kristallhoehle, name(MAPS.kristallhoehle));
  assert.ok(f.length >= 2);
  for (const [x, y] of f) { assert.equal(name(MAPS.kristallhoehle)(x, y), 'rock'); assert.equal(name(MAPS.kristallhoehle)(x, y + 1), 'caveFloor'); }
});

test('Druckplatten: allein nacheinander in 5 Sekunden, dann erscheint eine Geheimtruhe (einmal je Lauf)', async () => {
  const { World } = await import('../src/world/world.js');
  const { Abenteuer } = await import('../src/abenteuer/abenteuer.js');
  const { Dungeon } = await import('../src/abenteuer/dungeon.js');
  const { kammerId, DUNGEON_KARTEN } = await import('../data/maps/dungeon.js');
  for (const k of DUNGEON_KARTEN) MAPS[k.id] ??= k;                    // wie in game.js
  let seed = 1, n = 0;
  for (; seed < 200 && !n; seed++) n = wuerfleKammern(seed).findIndex((k) => k.geheim) + 1;
  seed--;
  const flags = {};
  const meldungen = [];
  const g = { flags, items: {}, money: 0, dorf: { meldung: (t) => meldungen.push(t) }, save() {}, dialog: { open() {} } };
  const d = new Dungeon(g);
  d.neuerLauf(false, seed);
  const m = MAPS[kammerId(n)];
  assert.ok(m.dg.platten?.length === 2 && m.dg.geheim, 'gewürfelte Kammer mit Platten');
  const w = new World(m, m.spawn);
  const a = new Abenteuer({ flags, zufall: () => 0.5 });
  w.abenteuer = a; g.world = w; g.abenteuer = a;
  a.neueKarte(w);
  const [p1, p2] = m.dg.platten;
  const stell = (p) => { w.p.fx = p.x; w.p.fy = p.y; };
  stell(p1); d.update(0.1);
  stell(m.spawn); for (let i = 0; i < 70; i++) d.update(0.1);   // 7 Sekunden: erste Platte ist wieder aus
  stell(p2); d.update(0.1);
  assert.ok(!a.funde.some((f) => f.dg?.geheim), 'zu langsam: keine Truhe');
  stell(p1); d.update(0.1); stell(p2); for (let i = 0; i < 5; i++) d.update(0.1);
  assert.ok(a.funde.some((f) => f.dg?.geheim && f.art === 'truhe'), 'Geheimtruhe da');
  assert.ok(meldungen.some((t) => /Geheimtruhe/.test(t)));
  d.update(0.1);
  assert.equal(a.funde.filter((f) => f.dg?.geheim).length, 1, 'nur eine');
  d.neuerLauf(false, 0);                                                // aufräumen: feste Kammern für die anderen Tests
});

test('Jede Kachel der Karten hat ein Bild (kein pinkes Feld), auch mit Völker-, Schnee- und Höhlenstil', async () => {
  const { drawTile } = await import('../src/world/draw.js');
  const namen = new Set();
  for (const m of Object.values(MAPS)) for (const r of m.rows ?? []) for (const c of r) if (TILE_INFO[c]) namen.add(TILE_INFO[c].name);
  const stile = [{}, { mittelalter: true }, { mittelalter: true, volk: 'ork' }, { mittelalter: true, volk: 'elben' }, { mittelalter: true, volk: 'zwerge', schneeDecke: true }, { mittelalter: true, verlassen: true }, { hoehle: hoehlenStil(MAPS.erzspalte) }];
  const fehlt = new Set();
  for (const fx of stile) {
    for (const n of namen) {
      let pink = false;
      const ctx = { set fillStyle(v) { if (v === '#ff00ff') pink = true; }, get fillStyle() { return ''; }, fillRect() {}, save() {}, restore() {}, beginPath() {}, rect() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {}, arc() {}, fill() {}, stroke() {}, drawImage() {}, createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), globalAlpha: 1 };
      try { drawTile(ctx, n, 0, 0, 16, 3, 4, 1, fx, () => 'grass'); } catch (e) { fehlt.add(`${n} (Fehler: ${e.message})`); }
      if (pink) fehlt.add(n);
    }
  }
  assert.deepEqual([...fehlt], []);
});
