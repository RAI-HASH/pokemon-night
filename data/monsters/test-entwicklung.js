// TEST-SCHALTER für Entwicklungen (zum Ausprobieren, vorerst eingeschaltet).
//
// an: true  → alle Entwicklungen über Level laufen auf festen Stufen:
//             erste Entwicklung (Basis → zweite Form) ab "ersteStufe",
//             zweite Entwicklung (zweite → dritte Form) ab "zweiteStufe".
// an: false → es gelten wieder die eigentlichen Stufen der Arten (z. B. Zunderfux → Brandjäger ab 24).
//
// Entwicklungen mit Stein bleiben Stein-Entwicklungen. Die eigentlichen Stufen bleiben in den Arten-Dateien
// unverändert stehen; dieser Schalter überschreibt sie nur beim Laden (src/monsters/registry.js).

export const TEST_ENTWICKLUNG = { an: true, ersteStufe: 20, zweiteStufe: 22 };
