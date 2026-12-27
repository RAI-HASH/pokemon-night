// Freies Laufen im Abenteuer-Modus (statt Feld für Feld wie bei Pokémon).
// Die Figur hat eine Kommazahl-Position (p.fx, p.fy = linke obere Ecke ihres Feldes) und eine kleine
// Kollisions-Box an den Füßen. p.x, p.y bleiben das Feld unter den Füßen: alles, was an Feldern hängt
// (Türen, Schalter, Szenen, Ansprechen mit A), funktioniert dadurch weiter.
//
// Damit die Rätsel genau bleiben, laufen Eis, Wind und Felskanten wie bisher feldweise ab:
//   Eis/Wind: man rastet auf der Feldmitte ein und rutscht von Feld zu Feld, bis etwas im Weg ist.
//   Felskante: läuft man von oben dagegen, springt man zwei Felder hinunter.

import { jetActive } from '../world/movement.js';

export const LAUF = 4.2;           // Felder pro Sekunde
export const RENNEN = 6.6;         // mit B gehalten
export const RUTSCHEN = 6;         // auf Eis und im Wind
export const SPRUNG_DAUER = 0.42;  // Sprung über eine Felskante
export const SCHNEE = 0.55;        // Tiefschnee: etwas mehr als halbe Geschwindigkeit
const BOX = { l: 0.22, r: 0.78, o: 0.42, u: 0.96 };   // Fuß-Box innerhalb des Feldes (0..1)
const ECKE = 0.42;                 // so weit rutscht man um Ecken herum (Zelda-Gefühl: nicht an Kanten hängen bleiben)
const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** Feld unter den Füßen. */
export const fussFeld = (fx, fy) => [Math.floor(fx + 0.5), Math.floor(fy + 0.72)];

/**
 * Ist die Box an dieser Stelle irgendwo blockiert?
 * gegner = true: Gegner meiden zusätzlich Türen, Durchgänge mit Tor/Gitter (auch offene), Kanten, Eis, Wind und Flammen –
 * so bleibt jeder Gegner in seinem Raum (der Boss stürmt nicht durch die offene Tür hinaus).
 */
export function blockiert(world, fx, fy, gegner = false) {
  const x0 = Math.floor(fx + BOX.l), x1 = Math.floor(fx + BOX.r - 1e-6);
  const y0 = Math.floor(fy + BOX.o), y1 = Math.floor(fy + BOX.u - 1e-6);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (world.isBlocked(tx, ty)) return true;
      if (gegner) {
        const t = world.tileAt(tx, ty);
        const key = `${tx},${ty}`;
        if (t.ledge || t.slide || t.push || t.hazard || world.map.warps?.[key] || world.map.gates?.[key]) return true;
      }
    }
  }
  return false;
}

/**
 * Bewegt einen Körper { fx, fy } um (dx, dy), Achse für Achse, in kleinen Schritten.
 * ecken = true: an einer Kante leicht seitlich vorbeigleiten. Rückgabe: { x: blockiert?, y: blockiert? }
 */
export function bewege(world, k, dx, dy, { gegner = false, ecken = false } = {}) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2));
  const sx = dx / n, sy = dy / n;
  const stoss = { x: false, y: false };
  const frei = (x, y) => !blockiert(world, x, y, gegner);
  const schonFest = !frei(k.fx, k.fy);                 // steckt schon fest (z. B. Figur ist hineingelaufen): trotzdem heraus lassen
  for (let i = 0; i < n; i++) {
    if (sx) {
      if (schonFest || frei(k.fx + sx, k.fy)) k.fx += sx;
      else {
        stoss.x = true;
        if (ecken && !sy) {
          for (const o of [0.1, 0.2, 0.3, ECKE]) {
            const seite = [o, -o].find((d) => frei(k.fx + sx, k.fy + d) && frei(k.fx, k.fy + Math.sign(d) * 0.05));
            if (seite !== undefined) { k.fy += Math.sign(seite) * Math.min(Math.abs(sx), 0.05); break; }
          }
        }
      }
    }
    if (sy) {
      if (schonFest || frei(k.fx, k.fy + sy)) k.fy += sy;
      else {
        stoss.y = true;
        if (ecken && !sx) {
          for (const o of [0.1, 0.2, 0.3, ECKE]) {
            const seite = [o, -o].find((d) => frei(k.fx + d, k.fy + sy) && frei(k.fx + Math.sign(d) * 0.05, k.fy));
            if (seite !== undefined) { k.fx += Math.sign(seite) * Math.min(Math.abs(sy), 0.05); break; }
          }
        }
      }
    }
  }
  return stoss;
}

const ACHT = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];

/** Eine der 8 Blickrichtungen. Mit etwas Spielraum, damit die Figur beim Wackeln am Steuerkreuz nicht flackert. */
export function richtung8Von(x, y, bisher) {
  const w = Math.atan2(y, x) / (Math.PI / 4);
  const i = ((Math.round(w) % 8) + 8) % 8;
  const alt = ACHT.indexOf(bisher);
  if (alt >= 0 && alt !== i) {
    let d = Math.abs(w - alt) % 8;
    d = Math.min(d, 8 - d);
    if (d < 0.62) return bisher;
  }
  return ACHT[i];
}

/** Hauptrichtung eines Vektors (für Blickrichtung und Eis). */
export function richtungVon(x, y, bisher) {
  if (!x && !y) return bisher;
  if (Math.abs(x) > Math.abs(y) + 0.01) return x < 0 ? 'left' : 'right';
  if (Math.abs(y) > Math.abs(x) + 0.01) return y < 0 ? 'up' : 'down';
  const kandidaten = [x < 0 ? 'left' : 'right', y < 0 ? 'up' : 'down'];   // genau schräg: alte Richtung behalten, wenn sie passt
  return kandidaten.includes(bisher) ? bisher : kandidaten[1];
}

/**
 * Ein Bild weiter für die Figur. tempo = Felder/Sekunde (0 = stehen), v = Richtungsvektor,
 * dreh = darf sich die Blickrichtung ändern (beim Aufladen der Wirbelattacke nicht), schub = Rückstoß { x, y } in Feldern/Sekunde.
 * Gibt true zurück, wenn ein Feldwechsel das Weiterlaufen stoppt (Tür, Szene ...).
 */
export function laufe(world, dt, { v, tempo, dreh = true, schub = { x: 0, y: 0 } }) {
  const p = world.p;
  if (p.sprung) return springe(world, dt);
  if (p.rutsch) return rutsche(world, dt);

  if (dreh) p.dir = richtungVon(v.x, v.y, p.dir);
  if (dreh && (v.x || v.y)) p.dir8 = richtung8Von(v.x, v.y, p.dir8);      // 8 Blickrichtungen fürs Bild (schräg laufen)
  const [ux, uy] = fussFeld(p.fx, p.fy);
  if (world.tileAt(ux, uy)?.slow) tempo *= SCHNEE;                   // Tiefschnee bremst
  const dx = (v.x * tempo + schub.x) * dt, dy = (v.y * tempo + schub.y) * dt;
  const vorher = { fx: p.fx, fy: p.fy };
  const stoss = bewege(world, p, dx, dy, { ecken: true });
  const weg = Math.hypot(p.fx - vorher.fx, p.fy - vorher.fy);
  p.moving = weg > 0.0005 && tempo > 0;
  hinweisAnSperre(world, dt, (stoss.x || stoss.y) && tempo > 0 && !schub.x && !schub.y);
  p.weg = (p.weg ?? 0) + weg;
  while (p.weg >= 0.5) { p.weg -= 0.5; p.stepCount++; }            // Schritt-Animation

  // Felskante: von oben gegen eine Kante laufen = hinunterspringen
  if (stoss.y && v.y > 0.5 && !schub.y) {
    const [kx, ky] = fussFeld(p.fx, p.fy);
    const unter = world.tileAt(kx, ky + 1);
    if (unter?.ledge === 'down' && !world.npcAt(kx, ky + 1) && !world.isBlocked(kx, ky + 2)) {
      p.sprung = { t: 0, vonY: p.fy, nachY: ky + 2 };
      p.fx = kx;
      p.dir = 'down';
      return false;
    }
  }
  // Auf Eis oder Wind (stehend): in Laufrichtung loslegen
  const [tx, ty] = fussFeld(p.fx, p.fy);
  const t = world.tileAt(tx, ty);
  if ((t?.slide || t?.push) && !p.rutsch) {
    const dir = t.push ?? (v.x || v.y ? richtungVon(v.x, v.y, p.dir) : null);
    const [wx, wy] = VEC[dir] ?? [0, 0];
    // Wind gegen eine Wand (Ende des Windbands): schiebt nicht mehr, man darf frei herunterlaufen
    const amEnde = t.push && world.isBlocked(tx + wx, ty + wy);
    if (dir && !amEnde) p.rutsch = { dir, zx: tx, zy: ty };          // erst zur Feldmitte, dann weiter
  }
  return feldwechsel(world);
}

/** Läuft man eine Weile gegen eine Sperre (z. B. dichter Busch), kommt einmal pro Kartenbesuch ein Hinweis. */
function hinweisAnSperre(world, dt, drueckt) {
  const p = world.p;
  p.drueck = drueckt ? (p.drueck ?? 0) + dt : 0;
  if (p.drueck < 0.4) return;
  p.drueck = 0;
  const [vx, vy] = VEC[p.dir];
  const [x, y] = fussFeld(p.fx, p.fy);
  const sperre = world.gateAt(x + vx, y + vy);
  if (!sperre || world.can(sperre.requires) || world.hinweise?.has(sperre.requires)) return;
  world.hinweise?.add(sperre.requires);
  world.onBlocked?.(sperre);
}

/** Sprung über eine Felskante. */
function springe(world, dt) {
  const p = world.p;
  const s = p.sprung;
  s.t += dt;
  const k = Math.min(1, s.t / SPRUNG_DAUER);
  p.fy = s.vonY + (s.nachY - s.vonY) * k;
  p.jump = true;
  p.progress = k;
  p.moving = true;
  if (k >= 1) { p.sprung = null; p.jump = false; p.progress = 0; p.fy = s.nachY; return feldwechsel(world); }
  return false;
}

/** Rutschen auf Eis / Schieben im Wind: Feld für Feld, wie in den Rätseln vorgesehen. */
function rutsche(world, dt) {
  const p = world.p;
  const r = p.rutsch;
  p.dir = r.dir;
  p.moving = true;
  let rest = RUTSCHEN * dt;
  while (rest > 0 && p.rutsch) {
    const ddx = r.zx - p.fx, ddy = r.zy - p.fy;
    const d = Math.hypot(ddx, ddy);
    if (d > rest) { p.fx += (ddx / d) * rest; p.fy += (ddy / d) * rest; rest = 0; break; }
    p.fx = r.zx; p.fy = r.zy; rest -= d;
    if (feldwechsel(world)) { p.rutsch = null; return true; }
    const t = world.tileAt(r.zx, r.zy);
    const dir = t?.push ?? (t?.slide ? r.dir : null);
    if (!dir) { p.rutsch = null; break; }                            // normaler Boden: stehen bleiben
    const [vx, vy] = VEC[dir];
    if (world.isBlocked(r.zx + vx, r.zy + vy)) { p.rutsch = null; break; }   // Hindernis: auf dem Eis stehen bleiben
    r.dir = dir; r.zx += vx; r.zy += vy;
  }
  return false;
}

/** Neues Feld unter den Füßen? Dann Flammen prüfen und dem Spiel Bescheid geben (Türen, Schalter, Szenen). */
function feldwechsel(world) {
  const p = world.p;
  const [x, y] = fussFeld(p.fx, p.fy);
  const t = world.tileAt(x, y);
  if (t?.hazard && jetActive(world.time, x, y)) {                    // Flammenstoß: zurück aufs letzte sichere Feld
    const s = p.sicher ?? { x: p.x, y: p.y };
    world.teleport({ x: s.x, y: s.y, dir: p.dir });
    world.onHazard?.();
    return true;
  }
  if (x === p.x && y === p.y) return false;
  p.x = x; p.y = y; p.fromX = x; p.fromY = y;
  if (!t?.hazard) p.sicher = { x, y };
  return world.onStep?.(x, y) ?? false;
}
