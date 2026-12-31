// Beerenbüsche: Man pflückt sie mit A, nach einer Weile tragen sie wieder Beeren.
// Gespeichert wird nur der Zeitpunkt des letzten Pflückens: flags.berries = { 'route2:10,5': 1735000000000 }.

import { hash01 } from '../zeit/zeit.js';

export const BERRY_REGROW_MINUTES = 30;

/** Welche Beere wächst an diesem Busch, und wie viele (1-3)? Immer dieselbe pro Busch. */
export function berryAt(mapId, x, y) {
  const key = `${mapId}:${x},${y}`;
  const r = hash01(key, 7);
  const id = r < 0.5 ? 'heiltrank' : r < 0.8 ? 'heiltrank' : 'kraftelixier';
  return { key, id, n: 1 + Math.floor(hash01(key, 11) * 3) };
}

export function berryReady(flags, mapId, x, y, nowMs) {
  const last = flags.berries?.[`${mapId}:${x},${y}`];
  return last == null || nowMs - last >= BERRY_REGROW_MINUTES * 60000;
}

/** Pflückt: gibt { id, n } zurück oder null, wenn noch nichts da ist. Der Aufrufer legt die Beeren in den Beutel. */
export function pickBerry(flags, mapId, x, y, nowMs) {
  if (!berryReady(flags, mapId, x, y, nowMs)) return null;
  const b = berryAt(mapId, x, y);
  flags.berries ??= {};
  flags.berries[b.key] = nowMs;
  return { id: b.id, n: b.n };
}

/** Wie lange (in Minuten, aufgerundet) dauert es noch, bis der Busch wieder Beeren trägt? */
export function minutesLeft(flags, mapId, x, y, nowMs) {
  const last = flags.berries?.[`${mapId}:${x},${y}`];
  if (last == null) return 0;
  return Math.max(0, Math.ceil((BERRY_REGROW_MINUTES * 60000 - (nowMs - last)) / 60000));
}
