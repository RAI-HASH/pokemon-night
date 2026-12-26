// Monster mit fertigem Bild statt Code-Zeichnung.
// Für jede ID hier muss die Datei assets/sprites/monsters/<id>.png existieren (PNG mit transparentem Hintergrund,
// Monster freigestellt, möglichst quadratisch, am besten 512x512; Blickrichtung: nach links).
// Steht eine ID nicht hier, wird das Monster wie bisher aus Teilen gezeichnet (data/monsters/looks-*.js).
// Neue Bilder: Datei in den Ordner legen, ID hier eintragen, in public/sw.js bei FILES den Pfad eintragen
// ('../assets/sprites/monsters/<id>.png') und CACHE_VERSION erhöhen.

export const BILDER = [];
