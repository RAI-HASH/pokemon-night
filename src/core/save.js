// Speichern und Laden (localStorage = kleiner Speicher im Browser des Handys).
//
// Sicherheitsnetz gegen Fortschrittsverlust:
//  1. Vor jedem Speichern wird der alte Stand als Backup aufgehoben.
//  2. Beim Laden: ist der Hauptstand kaputt, wird automatisch das Backup genommen.
//  3. Wir bitten den Browser, den Speicher "dauerhaft" zu halten (nicht von selbst zu löschen).

const KEY = 'pokemon-night:save';
const BACKUP_KEY = 'pokemon-night:save:backup';
const VERSION = 1;

function parse(raw) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return data && data.version === VERSION ? data : null;
  } catch {
    return null;
  }
}

/** Gibt den gespeicherten Spielstand zurück, oder null (= neues Spiel). */
export function loadGame() {
  try {
    return parse(localStorage.getItem(KEY)) ?? parse(localStorage.getItem(BACKUP_KEY));
  } catch {
    return null;
  }
}

/** Speichert den Spielstand. Gibt true zurück, wenn es geklappt hat. */
export function saveGame(state) {
  try {
    const old = localStorage.getItem(KEY);
    if (parse(old)) localStorage.setItem(BACKUP_KEY, old);
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, savedAt: Date.now(), ...state }));
    return true;
  } catch {
    return false;
  }
}

/** Löscht den Spielstand ganz (auch das Backup). Gibt true zurück, wenn es geklappt hat. */
export function deleteGame() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(BACKUP_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Bittet den Browser, den Spielstand nicht automatisch zu löschen (wichtig auf dem iPhone). */
export async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist();
  } catch {
    /* nicht schlimm, wenn der Browser es ablehnt */
  }
}

/**
 * Rechnet den gespeicherten Platz auf die heutige Karte um. Verlängerte Routen (src/world/strecken.js) haben ein
 * "layout" und einen "versatz": Wer auf der alten, kurzen Route gespeichert hat, steht danach an derselben Stelle im
 * alten Teil, der jetzt in der Mitte liegt. Gibt null zurück, wenn kein Platz gespeichert ist.
 */
export function umrechnen(player, map) {
  if (!player) return null;
  if (!map?.versatz || (player.layout ?? 0) >= (map.layout ?? 0) || player.map !== map.id) return player;
  return { ...player, x: player.x + map.versatz.dx, y: player.y + map.versatz.dy, layout: map.layout };
}
