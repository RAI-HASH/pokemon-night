// Spielt die Welt am Computer durch (Plan: docs/welt-layout.md, Abschnitt 7): Was kann man mit dem jeweiligen Stand erreichen?
// Prüft: alle Karten sind erreichbar, jede Sperre lässt sich öffnen, kein Weg führt in eine Sackgasse, Wächter wirken.

import { MIT_MONSTERN } from '../data/spielmodus.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, START_MAP } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { ABILITIES } from '../data/world/abilities.js';
import { meets } from '../src/world/gates.js';
import { forcedDir, VEC } from '../src/world/movement.js';

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];

/**
 * Läuft von Startdorf aus los. winFights: besiegt jeden Trainer, an den man herankommt (und bekommt seine Fähigkeit).
 * Gibt den Endstand zurück: erreichte Felder je Karte, Fähigkeiten, besiegte Trainer, gesetzte Merker.
 */
function explore({ winFights, without = null }) {
  const flags = { abilities: {}, defeated: {}, badges: [], set: {}, starter: 'glimmo' };
  const have = {};                                                  // Gegenstände, die man auf dem Weg einsammeln konnte
  const seeds = Object.fromEntries(Object.keys(MAPS).map((id) => [id, new Set()]));
  seeds[START_MAP.id].add(`${START_MAP.spawn.x},${START_MAP.spawn.y}`);
  let reached = {};
  let changed = true;
  while (changed) {
    changed = false;
    reached = {};
    for (const [id, m] of Object.entries(MAPS)) {
      const npcAt = new Map();
      for (const n of m.npcs ?? []) if ((!n.until || !meets(flags, n.until)) && (!n.from || meets(flags, n.from))) npcAt.set(`${n.x},${n.y}`, n);
      const charOf = (x, y) => {                                   // veränderbare Felder (Arena-Sperren, Stege)
        const g = m.gates?.[`${x},${y}`];
        return g && meets(flags, g.requires) ? g.open : m.rows[y]?.[x];
      };
      const walk = (x, y) => {
        const c = charOf(x, y);
        const t = TILE_INFO[c];
        if (!t || npcAt.has(`${x},${y}`)) return false;
        return t.requires ? !!flags.abilities[t.requires] : !t.solid;
      };
      const seen = new Set();
      const seeded = new Set();
      const queue = [...seeds[id]].map((k) => k.split(',').map(Number));
      for (const [x, y] of queue) { seen.add(`${x},${y}`); seeded.add(`${x},${y}`); }
      while (queue.length) {
        const [x, y] = queue.shift();
        for (const [dir, [dx, dy]] of Object.entries(VEC)) {
          let [nx, ny] = [x + dx, y + dy];
          if (!walk(nx, ny)) continue;
          let cur = dir;
          for (;;) {                                                // Eis und Windbänder schieben weiter
            seen.add(`${nx},${ny}`);
            const f = forcedDir(TILE_INFO[charOf(nx, ny)], cur);
            if (!f) break;
            const [fx, fy] = VEC[f];
            if (!walk(nx + fx, ny + fy)) break;
            cur = f; nx += fx; ny += fy;
          }
          if (!seeded.has(`${nx},${ny}`)) { seeded.add(`${nx},${ny}`); queue.push([nx, ny]); }
        }
      }
      reached[id] = seen;
      for (const [key, pl] of Object.entries(m.plates ?? {})) {      // Bodenschalter: Merker setzen, wenn man drauftreten kann
        if (seen.has(key) && !flags.set[pl.flag]) { flags.set[pl.flag] = true; changed = true; }
      }
      for (const key of seen) {                                    // Türen benutzen
        const w = m.warps?.[key];
        if (!w || !meets(flags, w.requires)) continue;
        if (w.setsFlag && !flags.set[w.setsFlag]) { flags.set[w.setsFlag] = true; changed = true; }
        const k = `${w.x},${w.y}`;
        if (!seeds[w.map].has(k)) { seeds[w.map].add(k); changed = true; }
      }
      const near = (x, y) => DIRS.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`));
      for (const [key, e] of Object.entries(m.interact ?? {})) {   // Fundstücke aufheben (nur wenn man davor stehen kann)
        if (!(e.item || e.ability) || have[e.id ?? e.item]) continue;
        const [x, y] = key.split(',').map(Number);
        if (!near(x, y)) continue;
        have[e.id ?? e.item] = true;
        if (e.ability && e.ability !== without) flags.abilities[e.ability] = true;
        changed = true;
      }
      for (const [key, e] of Object.entries(m.interact ?? {})) {   // Geheimeingang (hohler Baum): führt wie eine Tür in die Basis
        if (!e.secret) continue;
        const [x, y] = key.split(',').map(Number);
        const k = `${e.secret.x},${e.secret.y}`;
        if (near(x, y) && !seeds[e.secret.map].has(k)) { seeds[e.secret.map].add(k); changed = true; }
      }
      for (const [key, e] of Object.entries(m.interact ?? {})) {   // Safari-Theke: Gebühr zahlen setzt den Merker für das Tor
        const [x, y] = key.split(',').map(Number);
        if (e.safari && near(x, y) && !flags.set.safari_pass) { flags.set.safari_pass = true; changed = true; }
      }
      for (const n of m.npcs ?? []) {                              // Aufträge: Gegenstand abgeben, Merker setzen
        if (n.quest && have[n.quest.needs] && !flags.set[n.quest.sets] && near(n.x, n.y)) { flags.set[n.quest.sets] = true; changed = true; }
      }
      for (const ev of m.events ?? []) {                           // Story-Szenen: Gebiet betreten -> Merker "ev_<id>"
        if (flags.set[`ev_${ev.id}`] || !meets(flags, ev.requires)) continue;
        const a = ev.area;
        let hit = false;
        for (let y = a.y; y < a.y + a.h && !hit; y++) for (let x = a.x; x < a.x + a.w; x++) if (seen.has(`${x},${y}`)) { hit = true; break; }
        if (!hit) continue;
        flags.set[`ev_${ev.id}`] = true;
        for (const f of [ev.sets ?? []].flat()) flags.set[f] = true;
        changed = true;
      }
      if (winFights) {                                             // Trainer neben einem erreichten Feld besiegen
        for (const n of m.npcs ?? []) {
          if (!n.trainer || flags.defeated[n.trainer]) continue;
          if (!DIRS.some(([dx, dy]) => seen.has(`${n.x + dx},${n.y + dy}`))) continue;
          flags.defeated[n.trainer] = true;
          const t = TRAINERS[n.trainer];
          if (t.badge) flags.badges.push(t.badge);
          for (const f of [t.sets ?? []].flat()) flags.set[f] = true;
          if (t.ability && t.ability !== without) flags.abilities[t.ability] = true;
          changed = true;
        }
      }
    }
  }
  return { reached, flags, have };
}

test('Am Anfang kommt man nicht durch den Wächter: Route 2 bleibt zu', () => {
  const { reached } = explore({ winFights: false });
  assert.ok(reached.kristallstadt.size > 0, 'Kristallstadt muss erreichbar sein');
  assert.equal(reached.route2.size, 0, 'Route 2 darf ohne Orden nicht erreichbar sein');
});

test('Alle Karten sind erreichbar, wenn man alles gewinnt', () => {
  const { reached } = explore({ winFights: true });
  for (const id of Object.keys(MAPS)) assert.ok(reached[id].size > 0, `Karte ${id} ist nicht erreichbar`);
});

test('Jede Sperre auf einer Karte lässt sich mit einer erreichbaren Fähigkeit öffnen', () => {
  const { flags } = explore({ winFights: true });
  for (const m of Object.values(MAPS)) {
    for (const row of m.rows) for (const c of row) {
      const need = TILE_INFO[c]?.requires;
      if (need) assert.ok(ABILITIES[need], `Fähigkeit ${need} fehlt in abilities.js`);
    }
  }
  const unlock = Object.keys(flags.abilities);
  assert.ok(unlock.includes('sichel'), 'Die Sichel muss von einem Trainer zu bekommen sein');
});

test('Die Büsche in Route 2 und im Wald sind erst mit der Sichel passierbar, dahinter liegen Fundstücke', () => {
  const none = explore({ winFights: false });
  const all = explore({ winFights: true });
  const v = MAPS.route2.versatz ?? { dx: 0, dy: 0 };                    // Route 2 ist verlängert: der alte Teil liegt um 'versatz' verschoben
  const items = [['fluesterwald', '2,12'], ['route2', `${17 + v.dx},${2 + v.dy}`], ['kristallhoehle', '14,1']];
  for (const [map, key] of items) {
    const [x, y] = key.split(',').map(Number);
    assert.ok(MAPS[map].interact[key].item, `${map} ${key} ist kein Fundstück`);
    const near = (r) => DIRS.some(([dx, dy]) => r.reached[map].has(`${x + dx},${y + dy}`));
    assert.equal(near(none), false, `${map}: Fundstück ohne Sichel erreichbar`);
    assert.equal(near(all), true, `${map}: Fundstück auch mit Sichel nicht erreichbar`);
  }
});

test('Kein Weg führt in eine Sackgasse: von jeder erreichten Karte kommt man zurück nach Startdorf', () => {
  const { flags } = explore({ winFights: true });
  const back = new Set([START_MAP.id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [id, m] of Object.entries(MAPS)) {
      if (back.has(id)) continue;
      if (Object.values(m.warps ?? {}).some((w) => back.has(w.map) && meets(flags, w.requires))) { back.add(id); grew = true; }
    }
  }
  for (const id of Object.keys(MAPS)) assert.ok(back.has(id), `Von ${id} kommt man nicht zurück`);
});

test('Wächter haben eine Bedingung und einen Text; Türen mit Bedingung haben einen Sperr-Text', () => {
  for (const m of Object.values(MAPS)) {
    for (const n of m.npcs ?? []) if (n.until) assert.ok(n.text?.length, `Wächter in ${m.id} ohne Text`);
    for (const [k, w] of Object.entries(m.warps ?? {})) if (w.requires) assert.ok(w.lockedText, `Tür ${m.id} ${k} ohne lockedText`);
  }
});

test('Gates: Bedingungen werden richtig ausgewertet', () => {
  const f = { abilities: { sichel: true }, defeated: { kira: true }, badges: ['Blatt-Siegel'], set: { a: true } };
  assert.ok(meets(f, undefined));
  assert.ok(meets(f, { ability: 'sichel' }));
  assert.ok(!meets(f, { ability: 'floss' }));
  assert.ok(meets(f, { defeated: 'kira' }) && !meets(f, { defeated: 'ben' }));
  assert.ok(meets(f, { badge: 'Blatt-Siegel' }) && meets(f, { flag: 'a' }) && !meets(f, { flag: 'b' }));
  assert.ok(meets(f, { all: [{ ability: 'sichel' }, { flag: 'a' }] }) && !meets(f, { all: [{ ability: 'sichel' }, { flag: 'b' }] }));
});

test('Salzbucht: Arena erst nach dem Kristallkern, Floß-Insel erst nach dem Sieg über Meeri', () => {
  const none = explore({ winFights: false });
  assert.equal(none.reached.arena_wasser.size, 0, 'Wasser-Arena darf am Anfang nicht offen sein');
  const all = explore({ winFights: true });
  assert.ok(all.flags.set.kern_abgegeben, 'Der Auftrag mit dem Kristallkern muss lösbar sein');
  assert.ok(all.flags.abilities.floss, 'Meeri muss das Floß geben');
  assert.ok(all.flags.abilities.leuchtkristall, 'Der Kristallkern bringt den Leuchtkristall');
  const island = MAPS.salzbucht.interact['25,17'];
  assert.ok(island.item);
  assert.ok(all.have[island.id ?? island.item], 'Die Insel muss mit dem Floß erreichbar sein');
});

test('Der Auftrag braucht einen Gegenstand, den es auf einer Karte gibt', () => {
  const placed = new Set(Object.values(MAPS).flatMap((m) => Object.values(m.interact ?? {}).map((e) => e.item).filter(Boolean)));
  for (const m of Object.values(MAPS)) for (const n of m.npcs ?? []) if (n.quest) assert.ok(placed.has(n.quest.needs), `${n.quest.needs} liegt nirgends`);
});

test('Abschnitt C: Voltburg, Kraftwerk, Felsheim und Bergwerk hängen an den richtigen Schlüsseln', () => {
  const all = explore({ winFights: true });
  assert.ok(all.flags.abilities.floss && all.reached.voltburg.size > 0, 'Mit dem Floß muss Voltburg erreichbar sein');
  assert.ok(all.reached.route3.size > 0 && all.reached.felsheim.size > 0, 'Route 3 und Felsheim müssen von Voltburg aus erreichbar sein');
  assert.ok(all.reached.bergwerk.size > 0, 'Das Bergwerk muss mit dem Leuchtkristall offen sein');
  assert.ok(all.have.dynamoteil, 'Das Dynamo-Teil muss im Bergwerk zu holen sein');
  assert.ok(all.flags.set.kraftwerk_laeuft, 'Der Auftrag im Kraftwerk muss lösbar sein');
  for (const id of ['arena_elektro', 'arena_gestein']) assert.ok(all.reached[id].size > 0, `${id} muss erreichbar sein`);
  assert.ok(all.flags.abilities.kraftring, 'Granit gibt den Kraftring');
  assert.ok(all.have.route3_nische, 'Die Nische hinter dem Busch auf Route 3 muss erreichbar sein');
});

test('Ohne Auftrag bleiben Elektro-Arena, Brücke und Bergwerk zu', () => {
  const none = explore({ winFights: false });
  assert.equal(none.reached.voltburg.size, 0, 'Voltburg nur mit Floß');
  assert.equal(none.reached.bergwerk.size, 0);
  // Wächter-Figuren vor der Arena und der Brücke haben einen Merker, der erst durch das Dynamo-Teil gesetzt wird
  const guards = MAPS.voltburg.npcs.filter((n) => n.until?.flag === 'kraftwerk_laeuft');
  assert.equal(guards.length, 2, 'Arena und Brücke brauchen je einen Wächter');
  assert.ok(MAPS.felsheim.warps['25,4'].requires.ability === 'leuchtkristall' && MAPS.felsheim.warps['25,4'].lockedText.length > 0);
});

test('Abschnitt D: Der Kraftring öffnet den Weg nach Windkamm, der Flügelpass kommt von Böe', () => {
  const all = explore({ winFights: true });
  assert.ok(all.reached.route4.size > 0 && all.reached.windkamm.size > 0, 'Route 4 und Windkamm müssen erreichbar sein');
  assert.ok(all.reached.arena_flug.size > 0 && all.reached.flugschule.size > 0);
  assert.ok(all.flags.abilities.fluegelpass, 'Böe gibt den Flügelpass');
  assert.ok(all.have.route4_nische && all.have.route4_busch, 'Die Nischen auf Route 4 (Felsbrocken, Busch) müssen erreichbar sein');
  // Ohne Kraftring bleibt der Ausgang aus Voltburg zu: der Felsbrocken sperrt den einzigen Weg
  assert.equal(MAPS.voltburg.rows[3][17], 'o');
  const noRing = explore({ winFights: true, without: 'kraftring' });
  assert.equal(noRing.reached.route4.size, 0, 'Ohne Kraftring darf Route 4 nicht erreichbar sein');
});

test('Jede Stadt mit Schnellreise-Punkt hat dort ein begehbares Feld', () => {
  const towns = Object.values(MAPS).filter((m) => m.fly);
  assert.ok(towns.length >= 6, 'Mindestens sechs Städte');
  for (const m of towns) {
    const c = m.rows[m.fly.y]?.[m.fly.x];
    assert.ok(c && !TILE_INFO[c].solid, `${m.id}: Schnellreise-Punkt liegt auf festem Feld`);
  }
});

test('Abschnitt E und F: ganze Reisekette bis zum Champion ist lösbar', () => {
  const all = explore({ winFights: true });
  for (const id of ['route5', 'nebelmoor', 'geisterturm', 'geisterturm_2', 'route6', 'aschendorf', 'perlinsel', 'frostpfad', 'frostzinne', 'windkamm_ruine', 'aeternum', 'nachtgipfel', 'liga_1', 'liga_2', 'liga_3', 'liga_4', 'liga_5']) {
    assert.ok(all.reached[id].size > 0, `${id} muss erreichbar sein`);
  }
  for (const a of ['kletterhaken', 'aschenschuhe', 'taucherglocke', 'ruinenschluessel1', 'ruinenschluessel2', 'ruinenschluessel3']) assert.ok(all.flags.abilities[a], `${a} muss zu bekommen sein`);
  assert.equal(all.flags.badges.length, 10, 'Alle zehn Siegel müssen zu holen sein');
  assert.ok(all.flags.defeated.aeon, 'Der Champion muss besiegbar sein');
  for (const k of ['ad_lava', 'schluessel1']) assert.ok(all.have[k], `${k}: Fundstück muss erreichbar sein`);
  for (const k of ['route5_insel', 'route5_busch', 'route6_busch', 'frostpfad_nische', 'ruine_wk', 'turm1_elixier']) assert.ok(all.have[k], `${k}: Fundstück muss erreichbar sein`);
});

test('Jeder Schlüssel ist wirklich nötig: ohne ihn bleibt das Ziel zu', () => {
  const need = [
    ['kletterhaken', ['aschendorf', 'frostpfad', 'windkamm_ruine']],
    ['aschenschuhe', ['liga_1', 'liga_5']],
    ['ruinenschluessel1', ['aeternum', 'nachtgipfel']],
    ['ruinenschluessel2', ['aeternum']],
    ['ruinenschluessel3', ['aeternum']],
    ['floss', MIT_MONSTERN ? ['voltburg', 'perlinsel'] : ['voltburg']],   // im Abenteuer fährt die Fähre zur Grauinsel nach der Szene in Salzbucht (data/story/akte.js)
    ['leuchtkristall', ['bergwerk']],
  ];
  for (const [ability, maps] of need) {
    const r = explore({ winFights: true, without: ability });
    for (const id of maps) assert.equal(r.reached[id].size, 0, `${id} darf ohne ${ability} nicht erreichbar sein`);
  }
  const noDive = explore({ winFights: true, without: 'taucherglocke' });
  assert.ok(!noDive.have.schluessel1, 'Ohne Taucherglocke kein Ruinenschlüssel I');
});

test('Die Liga lässt sich nur der Reihe nach durchschreiten', () => {
  for (let i = 1; i <= 4; i++) {
    const m = MAPS[`liga_${i}`];
    const doors = Object.values(m.warps).filter((w) => w.requires);
    assert.ok(doors.length >= 1 && doors.every((d) => d.requires.defeated), `liga_${i}: Tür braucht den Sieg`);
  }
  assert.ok(MAPS.liga_5.npcs.some((n) => n.trainer === 'aeon'));
});

test('Hauptgeschichte: Alle Szenen laufen, alle Story-Kämpfe sind erreichbar, Vael ist besiegbar', { skip: !MIT_MONSTERN && 'Monster-Geschichte ist im Abenteuer aus (data/spielmodus.js)' }, () => {
  const all = explore({ winFights: true });
  for (const id of ['rhea_1', 'rhea_2', 'rhea_3', 'rhea_4', 'rhea_5', 'zk_brann', 'zk_corvin', 'zk_ilka', 'zk_selke', 'zk_joran', 'zk_tarek', 'vael']) {
    assert.ok(all.flags.defeated[id], `${id} muss besiegbar sein`);
  }
  assert.ok(all.flags.set.ev_vael_aeternum, 'Die Szene in Aeternum muss laufen');
  assert.ok(all.flags.set.vael_besiegt, 'Vael muss den Merker setzen');
  assert.ok(all.flags.set.spiel_durchgespielt, 'Das Ende muss erreichbar sein');
  const noVael = explore({ winFights: false });
  assert.equal(noVael.reached.liga_1.size, 0, 'Ohne Kämpfe kommt niemand in die Liga');
});
