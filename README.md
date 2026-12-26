# Pokémon Night

Eigenes Monster-Sammelspiel im GBA-Pixel-Look als Webspiel fürs iPhone.
Eigene Monster, eigene Story.

## Steuerung

| Touch | Tastatur (zum Testen am PC) |
|---|---|
| Steuerkreuz unten links | Pfeiltasten oder WASD |
| A (interagieren) | Leertaste oder J |
| B (gehalten = rennen) | Shift oder K |
| START (Pause-Menü) | Enter oder Esc |

Hochformat ist das Hauptlayout, Querformat funktioniert auch.
Der Spielstand wird automatisch gespeichert (beim Verlassen der App und alle 5 Sekunden).

## Offline und Icon

- Offline-Modus: `public/sw.js` (Service Worker) speichert alle Spieldateien im Handy. Neue Dateien dort in `FILES` eintragen und `CACHE_VERSION` erhöhen.
- App-Icon: `python3 tools/make-icons.py` malt es und schreibt die PNGs nach `public/icons/`.

## Starten (am Laptop)

```bash
cd ~/Schreibtisch/Pokemon-Night
python3 -m http.server 8080
```

Dann im Browser `http://localhost:8080/public/index.html` öffnen.

## Ordner

| Ordner | Inhalt |
|---|---|
| `public/` | Startseite (`index.html`), Manifest, Service Worker – alles, was der Browser direkt lädt |
| `src/core/` | Spiel-Schleife, Eingabe (Touch), Speichern/Laden, Hilfsfunktionen |
| `src/scenes/` | Bildschirme: Titel, Menü, Overworld, Kampf, … |
| `src/world/` | Karte, Bewegung, NPCs, Fliegen, Tauchen |
| `src/battle/` | Kampfsystem |
| `src/monsters/` | Monster-Logik (Werte, Level, Entwicklung) |
| `src/systems/fusion/` | Dauerhafte Fusion zweier Monster |
| `src/systems/crafting/` | Crafting-System |
| `src/systems/progress/` | Orden, Arenen, Liga, Story-Fortschritt |
| `src/ui/` | Menüs, Textboxen, HUD |
| `data/` | Reine Spieldaten (Monster, Attacken, Typen, Items, Karten, Story, Arenen) |
| `assets/` | Grafiken, Tilesets, Schriften, Musik, Soundeffekte |
| `docs/` | Spielidee, Story, Monsterliste |
| `tools/` | Hilfsskripte (z. B. Sprites bauen) |
| `tests/` | Tests |

Grundregel: **Daten** (`data/`) und **Logik** (`src/`) bleiben getrennt.
