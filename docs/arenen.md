# Arena-Dreher

Jede Arena ist 11 Felder breit, hat unten den Eingang und oben den Leiter. Dazwischen steht ein Rätsel plus zwei Trainer.
Alle Karten stehen in `data/maps/arenen.js` und ersetzen die alten Einheits-Arenen (gleiche Karten-IDs).

| Arena | Typ | Dreher |
|---|---|---|
| `arena` (Kira) | Pflanze | Hecken-Labyrinth, Trainer Ben und Fenja versperren die Gänge |
| `arena_wasser` (Meeri) | Wasser | Bodenschalter links unten lässt einen Steg durchs Wasser auftauchen |
| `arena_elektro` (Funka) | Elektro | Zwei Strom-Sperren, zwei Bodenschalter (unten rechts, oben links) |
| `arena_gestein` (Granit) | Gestein | Drei Reihen mit Steinschlag im Takt (1,2 s) |
| `arena_flug` (Böe) | Flug | Windbänder tragen dich im Zickzack nach oben |
| `arena_geist` (Irma) | Geist | Dunkel, drei Spiegel, nur der rechte führt weiter |
| `arena_feuer` (Ascan) | Feuer | Drei Reihen mit Flammenstößen im Takt |
| `arena_normal` (Perla) | Normal | Perlenvorhänge öffnen sich, wenn Berit bzw. Pau besiegt sind |
| `arena_eis` (Frida) | Eis | Glatteis mit Kristallen: du rutschst, bis etwas im Weg ist |
| `arena_nacht` (Nox) | Nacht | Dunkel, Schattenwände, zwei Bodenschalter |

## Bausteine

- **Felder** (`data/maps/tiles.js`): `1` Hecke, `3` Sperre, `4` Eis, `5 6 7 8` Wind (hoch/runter/links/rechts), `9` Flammen oder Steinschlag, `0` Spiegel, `$` Vorhang.
- **Eis und Wind** (`src/world/movement.js`, `forcedDir`): nach dem Betreten wird man in Richtung des Felds weitergeschoben. Eis: in Laufrichtung, bis etwas im Weg ist.
- **Flammen / Steinschlag** (`jetActive`): jede Reihe wechselt alle 1,2 s zwischen ruhig und aktiv, benachbarte Reihen abwechselnd. Steht man beim Ankommen in einer aktiven Reihe, wird man aufs Feld davor zurückgeworfen.
- **Bodenschalter** (`map.plates`, `{ 'x,y': { flag, text } }`): beim Betreten wird der Merker gesetzt.
- **Veränderbare Felder** (`map.gates`, `{ 'x,y': { requires, open } }`): sobald die Bedingung (siehe `gates.js`) gilt, steht dort das Zeichen `open`.
- **Spiegel**: Warp-Felder, die in dieselbe Karte führen.
- Zusätze einer Karte: `hazard` ('fire' oder 'rock'), `gateStyle` ('electric' oder 'shadow'), `cave` (Dunkelheit), `entry` (wohin die Tür der Stadt führt; `index.js` verdrahtet die Türen automatisch).

Die Tests (`tests/arenen.test.js`) prüfen: jede Arena ist lösbar, ohne den Dreher kommt man nicht zum Leiter, die Gefahren-Reihen sind lückenlos.
