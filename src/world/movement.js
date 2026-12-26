// Regeln für Eis, Windbänder und Flammenstöße (reine Funktionen, damit auch die Tests sie benutzen können).

export const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** Ist der Flammenstoß / Steinschlag in dieser Reihe gerade aktiv? Wechselt alle 1,2 Sekunden, benachbarte Reihen abwechselnd. */
export function jetActive(time, x, y) {
  return (Math.floor(time / 1.2) + y) % 2 === 0;
}

/**
 * Wohin schiebt dich dieses Feld nach dem Betreten? tile = TILE_INFO-Eintrag, travelDir = Laufrichtung.
 * Eis: weiter in Laufrichtung. Wind: in Pfeilrichtung. Sonst null.
 */
export function forcedDir(tile, travelDir) {
  if (tile?.slide) return travelDir;
  return tile?.push ?? null;
}
