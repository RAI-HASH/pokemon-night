# Pokémon Night – Projektregeln

- Webspiel (HTML/JS, Canvas) fürs iPhone, GBA-Pixel-Look. Touch-Steuerung zuerst.
- Ordnerstruktur siehe `README.md`. Neue Dateien immer in den passenden Ordner, nichts lose im Hauptordner.
- Daten (`data/`) und Logik (`src/`) getrennt halten.
- Offline-Modus: Neue Dateien, die das Spiel lädt (JS, Daten, Grafiken), in `public/sw.js` bei `FILES` eintragen und `CACHE_VERSION` erhöhen.
- Icons entstehen mit `python3 tools/make-icons.py` (nicht von Hand ändern).
- Kleine, gezielte Änderungen statt großer Umbauten.
- Antworten auf Deutsch, locker; Fachwörter kurz erklären.
