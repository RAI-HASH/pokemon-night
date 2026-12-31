// Ortbau: erzeugt aus einer Beschreibung (data/maps/orte.js) ein Dorf oder eine Stadt samt Innenräumen
// und schließt sie an eine bestehende Karte an. Alles ist deterministisch (gleiche Eingabe = gleiche Karte).
//
// Aufbau jeder Karte: Rand aus Bäumen/Fels, Hauptstraße (Zeile 7) mit Häusern darüber, in Städten eine zweite Straße
// (Zeile 16) mit einer zweiten Hausreihe. Der Ausgang liegt auf der Seite "seite" (w/e/n/s). Hindernisse (Bäume, Teich ...)
// stehen nur dort, wo ringsum alles frei ist, damit nie ein Weg zugestellt wird.

import { TILE_INFO } from '../../data/maps/tiles.js';
import { GELAENDE, trainerId } from '../../data/maps/orte.js';
import { pflegehaus, laden, wohnhaus } from '../../data/maps/innen.js';
import { THEMEN } from '../../data/story/dorfleben.js';
import { hash01 } from '../systems/zeit/zeit.js';

const HAUS = {
  pflege: ['RRRR', 'rMrr', 'HHDH'],
  laden: ['BBBB', 'bCbb', 'HHDH'],
  wohn: ['YYYY', 'yyyy', 'HHDH'],
};
const ROAD_A = 7;                  // Hauptstraße
const ROAD_B = 16;                 // zweite Straße (nur Städte)
const CORRIDOR = 6;                // Spalte des senkrechten Weges (Ausgang oben/unten, Verbindung der Straßen)
const GEGENSEITE = { n: 's', s: 'n', w: 'e', e: 'w' };

const ITEMS = {
  niedrig: ['heiltrank', 'heiltrank', 'heiltrank'],
  mittel: ['kraftelixier', 'kraftelixier', 'heiltrank', 'heiltrank'],
  hoch: ['lebenssaft', 'kraftelixier', 'heiltrank'],
};
const HAUS_LOOKS = ['granny', 'dame', 'kind', 'bauer', 'gelehrte', 'wanderer'];

const walk = (c) => { const t = TILE_INFO[c]; return !!t && !t.solid && !t.requires; };

/** Baut einen Ort. Gibt { karte, innen: [Karten] } zurück. */
export function baueOrt(spec, encountersDerEltern) {
  const gel = GELAENDE[spec.thema];
  const stadt = spec.typ === 'stadt';
  const w = stadt ? 36 : 24;
  const h = stadt ? 26 : 16;
  const g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? gel.rand : gel.g)));
  const set = (x, y, c) => { g[y][x] = c; };
  const rnd = (tag, n) => hash01(`${spec.id}${tag}`, n);

  // ---- Wege ----
  const road = (y, x0, x1) => { for (let x = x0; x <= x1; x++) set(x, y, ','); };
  const seite = spec.seite;
  road(ROAD_A, seite === 'w' ? 0 : 2, seite === 'e' ? w - 1 : w - 3);
  if (stadt) road(ROAD_B, 2, w - 3);
  const col = (x, y0, y1) => { for (let y = y0; y <= y1; y++) set(x, y, ','); };
  if (seite === 'n') col(CORRIDOR, 0, ROAD_A);
  if (seite === 's') col(CORRIDOR, ROAD_A, h - 1);
  if (stadt) col(CORRIDOR, ROAD_A, ROAD_B);

  // Ausgang (auf dem Randfeld) und Ankunftsfeld (davor, innen)
  const ausgang = { w: [0, ROAD_A], e: [w - 1, ROAD_A], n: [CORRIDOR, 0], s: [CORRIDOR, h - 1] }[seite];
  const ankunft = { w: [1, ROAD_A, 'right'], e: [w - 2, ROAD_A, 'left'], n: [CORRIDOR, 1, 'down'], s: [CORRIDOR, h - 2, 'up'] }[seite];

  // ---- Häuser ----
  const kinds = spec.gebaeude ?? (stadt ? ['pflege', 'laden', 'wohn', 'wohn', 'wohn', 'wohn', 'wohn'] : ['wohn', 'wohn']);
  const slots = [];
  for (let x0 = 2; x0 + 3 <= w - 3; x0 += 6) slots.push([x0, ROAD_A - 5, ROAD_A]);
  if (stadt) for (let x0 = 9; x0 + 3 <= w - 3; x0 += 6) slots.push([x0, ROAD_B - 5, ROAD_B]);
  const tueren = [];
  kinds.slice(0, slots.length).forEach((kind, i) => {
    const [x0, y0, strasse] = slots[i];
    HAUS[kind].forEach((row, dy) => { for (let dx = 0; dx < 4; dx++) set(x0 + dx, y0 + dy, row[dx]); });
    col(x0 + 2, y0 + 3, strasse - 1);
    tueren.push({ kind, x: x0 + 2, y: y0 + 2, nr: tueren.length });
  });

  // ---- Reservierte Felder (hier kommen keine Hindernisse hin) ----
  const reserviert = new Set();
  const reserve = (x, y, r = 1) => { for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) reserviert.add(`${x + dx},${y + dy}`); };
  reserve(ankunft[0], ankunft[1], 2);
  const trainerPlaetze = stadt ? [[14, ROAD_A + 2], [26, ROAD_B + 2]] : [[seite === 'w' ? 12 : 10, ROAD_A + 2]];
  trainerPlaetze.forEach(([x, y]) => { reserve(x, y, 1); reserve(x, y - 1, 1); });

  const frei = (x, y) => x > 1 && y > 1 && x < w - 2 && y < h - 2 && g[y][x] === gel.g && !reserviert.has(`${x},${y}`);
  const ringFrei = (x, y) => {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!walk(g[y + dy]?.[x + dx])) return false;
      if (reserviert.has(`${x + dx},${y + dy}`) && (dx || dy)) return false;
    }
    return true;
  };
  const zellen = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) zellen.push([x, y, rnd('z', y * 100 + x)]);
  zellen.sort((a, b) => a[2] - b[2]);
  /** Setzt ein Zeichen auf ein freies Feld mit freiem Umfeld; gibt die Stelle zurück oder null. */
  const hindernis = (zeichen) => {
    for (const [x, y] of zellen) {
      if (frei(x, y) && ringFrei(x, y)) { set(x, y, zeichen); reserve(x, y, 1); return [x, y]; }
    }
    return null;
  };

  // Teich mit Sandufer
  const rechteckFrei = (x, y, bw, bh) => {
    for (let dy = -1; dy <= bh; dy++) for (let dx = -1; dx <= bw; dx++) if (!(frei(x + dx, y + dy) && walk(g[y + dy][x + dx]))) return false;
    return true;
  };
  const baueTeich = () => {
    for (const [x, y] of zellen) {
      if (!rechteckFrei(x, y, 6, 5)) continue;
      for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 6; dx++) set(x + dx, y + dy, dy === 0 || dy === 4 || dx === 0 || dx === 5 ? '-' : '~');
      for (let dy = -1; dy <= 5; dy++) for (let dx = -1; dx <= 6; dx++) reserviert.add(`${x + dx},${y + dy}`);
      return;
    }
  };
  if (spec.teich !== false && spec.thema !== 'kueste') baueTeich();

  // Gras mit wilden Monstern (die Monster der Eltern-Karte)
  let encounters;
  if (spec.gras !== false && encountersDerEltern?.length) {
    for (const [x, y] of zellen) {
      if (!rechteckFrei(x, y, 4, 3)) continue;
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 4; dx++) set(x + dx, y + dy, 'G');
      for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 4; dx++) reserviert.add(`${x + dx},${y + dy}`);
      encounters = encountersDerEltern.filter((e) => !e.when).map((e) => ({ ...e }));
      break;
    }
  }

  // Beerenbüsche, Bäume, Blumen
  for (let i = 0; i < (stadt ? 3 : 2); i++) hindernis('2');
  const baeume = Math.floor((w * h) / 28);
  for (let i = 0; i < baeume; i++) hindernis(gel.baum);
  if (gel.deko) {
    for (const [x, y] of zellen.slice(0, Math.floor(zellen.length / 9))) if (frei(x, y) && g[y][x] === gel.g) set(x, y, gel.deko);
  }

  // Fundstück (Ball am Boden) und verstecktes Fundstück
  const tier = spec.lv <= 12 ? 'niedrig' : spec.lv <= 35 ? 'mittel' : 'hoch';
  const item = ITEMS[tier][Math.floor(rnd('i', 1) * ITEMS[tier].length)];
  const interact = {};
  const ball = hindernis('T');
  if (ball) interact[`${ball[0]},${ball[1]}`] = { item, n: 1, id: `ort_${spec.id}_fund`, leave: gel.g };
  let hidden;
  for (const [x, y] of zellen) {
    if (g[y][x] === gel.g && frei(x, y) && ringFrei(x, y)) {
      const key = ITEMS[tier][Math.floor(rnd('h', 2) * ITEMS[tier].length)];
      hidden = { [`${x},${y}`]: { item: key, n: 1, id: `ort_${spec.id}_versteckt` } };
      break;
    }
  }

  // Schild am Eingang
  const sx = { w: 2, e: w - 3, n: CORRIDOR + 1, s: CORRIDOR + 1 }[seite];
  const sy = seite === 's' ? ROAD_A + 1 : ROAD_A - 1;
  set(sx, sy, 'S');
  interact[`${sx},${sy}`] = [...spec.schild, ...(stadt ? ['Pflegehaus und Laden findest du an der Hauptstraße.'] : [])];

  // ---- Innenräume ----
  const innen = [];
  const draussen = { map: spec.id };
  const zurueck = (t) => { const wp = { ...draussen, x: t.x, y: t.y + 1, dir: 'down' }; return wp; };
  const themenTexte = THEMEN[spec.thema].texte;
  let pflegeTuer = null;
  for (const t of tueren) {
    const back = zurueck(t);
    if (t.kind === 'pflege') {
      pflegeTuer = t;
      innen.push({ ...pflegehaus, id: `pflegehaus_${spec.id}`, warps: { '4,7': back, '5,7': back }, respawn: { ...back } });
    } else if (t.kind === 'laden') {
      innen.push({ ...laden, id: `laden_${spec.id}`, warps: { '4,7': back, '5,7': back } });
    } else {
      const k = t.nr;
      const mkNpc = (x, y, n) => ({
        x, y, dir: ['down', 'left', 'right'][Math.floor(rnd('hd', k * 5 + n) * 3)],
        look: HAUS_LOOKS[Math.floor(rnd('hl', k * 5 + n) * HAUS_LOOKS.length)],
        text: themenTexte[Math.floor(rnd('ht', k * 5 + n) * themenTexte.length)],
      });
      innen.push({
        ...wohnhaus, id: `${spec.id}_haus${k}`, name: `Haus in ${spec.name}`, warps: { '3,6': back, '4,6': back },
        npcs: [mkNpc(2, 3, 0), ...(k % 2 ? [mkNpc(5, 4, 1)] : [])],
      });
    }
  }
  const tuerZiel = {};
  for (const t of tueren) tuerZiel[`${t.x},${t.y}`] = { map: t.kind === 'pflege' ? `pflegehaus_${spec.id}` : t.kind === 'laden' ? `laden_${spec.id}` : `${spec.id}_haus${t.nr}`, x: t.kind === 'wohn' ? 3 : 4, y: t.kind === 'wohn' ? 5 : 6, dir: 'up' };

  // ---- Trainer ----
  const npcs = trainerPlaetze.map(([x, y], i) => ({
    x, y, dir: 'up', look: ['trainerRed', 'trainerBlue', 'trainerGreen'][Math.floor(rnd('tl', i) * 3)], trainer: trainerId(spec, i), sight: 3,
  }));

  const rows = g.map((r) => r.join(''));
  const karte = {
    id: spec.id,
    name: spec.name,
    rows,
    warps: { ...tuerZiel },        // der Ausgang wird beim Anschließen ergänzt
    interact,
    npcs,
    ...(hidden ? { hidden } : {}),
    ...(encounters ? { encounters } : {}),
    ...(stadt && pflegeTuer ? { fly: { x: pflegeTuer.x, y: pflegeTuer.y + 1, dir: 'down' } } : {}),
    leben: { thema: spec.thema, anzahl: stadt ? 6 : 3, extra: spec.texte ?? [] },
    ausgang, ankunft,
  };
  return { karte, innen };
}

/** Sucht am Rand der Eltern-Karte eine Stelle für den Ausgang. */
export function findeAnschluss(eltern, seite, spec, belegt) {
  const w = eltern.rows[0].length;
  const h = eltern.rows.length;
  const okBoden = (c) => '.,f-i"a'.includes(c);
  const randig = (c) => '#^t'.includes(c);
  const nah = (x, y, r) => {
    for (const k of Object.keys(eltern.warps ?? {})) { const [a, b] = k.split(',').map(Number); if (Math.abs(a - x) + Math.abs(b - y) < r) return true; }
    for (const n of eltern.npcs ?? []) if (Math.abs(n.x - x) + Math.abs(n.y - y) < 2) return true;
    for (const k of Object.keys(eltern.interact ?? {})) { const [a, b] = k.split(',').map(Number); if (Math.abs(a - x) + Math.abs(b - y) < 2) return true; }
    return belegt.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < r);
  };
  const kand = [];
  const R = eltern.rows;
  if (seite === 'n') for (let x = 3; x < w - 3; x++) if (randig(R[0][x]) && [x - 1, x, x + 1].every((i) => okBoden(R[1][i])) && !nah(x, 1, 4)) kand.push([x, 0, x, 1, 'down']);
  if (seite === 's') for (let x = 3; x < w - 3; x++) if (randig(R[h - 1][x]) && [x - 1, x, x + 1].every((i) => okBoden(R[h - 2][i])) && !nah(x, h - 2, 4)) kand.push([x, h - 1, x, h - 2, 'up']);
  if (seite === 'w') for (let y = 3; y < h - 3; y++) if (randig(R[y][0]) && [y - 1, y, y + 1].every((j) => okBoden(R[j][1])) && !nah(1, y, 4)) kand.push([0, y, 1, y, 'right']);
  if (seite === 'e') for (let y = 3; y < h - 3; y++) if (randig(R[y][w - 1]) && [y - 1, y, y + 1].every((j) => okBoden(R[j][w - 2])) && !nah(w - 2, y, 4)) kand.push([w - 1, y, w - 2, y, 'left']);
  if (!kand.length) {
    // Dicker Rand (z. B. verlängerte Routen): bis zu 7 Felder tief nach Boden suchen; die Felder dazwischen werden zum Weg (6. Eintrag)
    const at = (x, y) => R[y]?.[x] ?? '';
    const [dx, dy, len, dir] = { n: [0, 1, w, 'down'], s: [0, -1, w, 'up'], w: [1, 0, h, 'right'], e: [-1, 0, h, 'left'] }[seite];
    for (let i = 3; i < len - 3; i++) {
      const [ex, ey] = { n: [i, 0], s: [i, h - 1], w: [0, i], e: [w - 1, i] }[seite];
      if (!randig(at(ex, ey))) continue;
      const gang = [];
      for (let d = 1; d <= 7; d++) {
        const [x, y] = [ex + dx * d, ey + dy * d];
        const quer = dx ? [[x, y - 1], [x, y], [x, y + 1]] : [[x - 1, y], [x, y], [x + 1, y]];
        if (quer.every(([a, b]) => okBoden(at(a, b)))) {
          if (!nah(x, y, 4) && gang.length) kand.push([ex, ey, gang[0][0], gang[0][1], dir, gang.slice()]);   // Ankunft gleich hinter dem Rand
          break;
        }
        if (!randig(at(x, y))) break;
        gang.push([x, y]);
      }
    }
  }
  if (!kand.length) return null;
  return kand[Math.floor(hash01(`${spec.id}a`, 7) * kand.length)];
}

/**
 * Baut alle Orte und hängt sie in "maps" ein (verändert die Eltern-Karten: ein Ausgang im Rand mit Tür zum neuen Ort).
 * Orte, deren Eltern-Karte keinen Platz hat, werden übersprungen (der Test "Orte" meldet das).
 */
export function baueOrte(orte, maps) {
  const belegt = {};
  const fehlend = [];
  for (const spec of orte) {
    const eltern = maps[spec.eltern];
    if (!eltern) { fehlend.push(spec.id); continue; }
    const stelle = findeAnschluss(eltern, spec.seite, spec, belegt[spec.eltern] ??= []);
    if (!stelle) { fehlend.push(spec.id); continue; }
    const kindSeite = GEGENSEITE[spec.seite];
    const { karte, innen } = baueOrt({ ...spec, seite: kindSeite }, eltern.encounters);
    const [ex, ey, ax, ay, adir] = stelle;
    belegt[spec.eltern].push([ex, ey]);
    // Eltern: Ausgang im Rand
    const rows = eltern.rows.map((r) => r);
    for (const [gx, gy] of [[ex, ey], ...(stelle[5] ?? [])]) rows[gy] = rows[gy].slice(0, gx) + ',' + rows[gy].slice(gx + 1);
    maps[spec.eltern] = {
      ...eltern,
      rows,
      warps: { ...(eltern.warps ?? {}), [`${ex},${ey}`]: { map: spec.id, x: karte.ankunft[0], y: karte.ankunft[1], dir: karte.ankunft[2] } },
    };
    // Kind: Rückweg
    const [kx, ky] = karte.ausgang;
    const kind = { ...karte, warps: { ...karte.warps, [`${kx},${ky}`]: { map: spec.eltern, x: ax, y: ay, dir: adir } } };
    const { ausgang, ankunft, ...rest } = kind;           // Hilfsfelder gehören nicht in die fertige Karte
    kind.rows[ky] = kind.rows[ky].slice(0, kx) + ',' + kind.rows[ky].slice(kx + 1);
    maps[spec.id] = { ...rest, rows: kind.rows, ...(eltern.climate ? { climate: eltern.climate } : {}) };
    for (const m of innen) maps[m.id] = m;
  }
  return fehlend;
}
