# Monsterliste

Die Daten stehen in `data/monsters/monsters.js`. Neue Monster dort unten anfügen.
Das Aussehen steht als Teile-Liste in `data/monsters/looks.js`, gezeichnet wird es von `src/monsters/sprite.js`
(GBA-Pixel-Stil mit Umriss und Schattierung). Jedes Monster ist einzigartig.

| Nr. | Name | Typ | Rolle |
|---|---|---|---|
| 1 | Glimmo | Feuer | Start-Monster, orange Kobold mit Flammenschwanz, auch wild |
| 2 | Tropfi | Wasser | Start-Monster, blauer Molch mit Kiemen-Wedeln, auch wild |
| 3 | Laubi | Pflanze | Start-Monster, grüne Knospe mit Blättern, auch wild |
| 4 | Fluffo | Normal | häufigstes wildes Monster, Plüsch-Hase mit schiefem Ohr |

## Typen

Feuer schlägt Pflanze, Pflanze schlägt Wasser, Wasser schlägt Feuer (siehe `data/types/types.js`).

## Noch offen

- Attacken lernen nach Level (aktuell hat jedes Monster 2 feste Attacken)
- Spezial-Entwicklung bei Level 85, Fusion (siehe `fusion-konzept.md`), Crafting
- Ziel: rund 1000 Monster
