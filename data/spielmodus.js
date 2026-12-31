// Spielregeln des Abenteuers. (Das alte Monster-System ist ganz entfernt.)

// Abenteuer: Diese Sperren sind NICHT einfach offen, sondern brauchen das Schwert oder später einen Gegenstand
// (Schritt 4 in docs/minish-cap-analyse.md). Alle anderen Fähigkeiten gelten vorerst weiter als vorhanden.
export const ABENTEUER_SPERREN = {
  sichel: { mit: 'schwert', hint: ['Ein dichter Busch versperrt den Weg.', 'Schlag ihn mit dem Schwert ab (A)!'] },
};

// Abenteuer: Orte ohne Gegner. Im Startdorf wacht man nach dem Umfallen auf, dort soll man in Ruhe durchatmen können.
export const SICHERE_ORTE = new Set(['startdorf']);
// Weltbuch: Zufluchten und Außenposten sind sicher, alle anderen Außenkarten sind Wildnis mit Gegnern (src/abenteuer/welt.js).

// Abenteuer: Leute gibt es nur in Städten und Dörfern (samt ihren Häusern und Arenen). Auf Routen, in Wäldern,
// Höhlen, Ruinen und Dungeons sind nur Monster unterwegs. dorfIds: Orte vom Typ 'dorf' (data/maps/orte.js).
export const OHNE_LEUTE = (m, dorfIds = new Set()) => !!(m.cave || m.dungeon) && !m.id.startsWith('arena') || !(m.fly || m.indoor || m.dorf || m.hausInnen || dorfIds.has(m.id) || SICHERE_ORTE.has(m.id) || m.id.startsWith('arena'));
