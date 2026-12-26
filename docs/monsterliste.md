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
| 5 | Zappel | Elektro | himmelblauer Marder mit gelbem Blitz-Schweif (Höhle, Kristallstadt) |
| 6 | Ampero | Elektro | blauer Frosch mit Antennen-Kugeln (Kristallstadt) |
| 7 | Kiesel | Gestein | Stein-Schildkröte mit Kristall-Krone (Höhle) |
| 8 | Brockus | Gestein | breiter Felsen-Golem mit Edelsteinen, selten (Höhle) |
| 9 | Pieps | Flug | blaues Vögelchen (Wald, Kristallstadt) |
| 10 | Wolkina | Flug | flauschige Wolken-Taube (Kristallstadt) |
| 11 | Schemi | Geist | Laken-Geist mit gelben Augen (Wald, Höhle) |
| 12 | Nebuli | Geist | Nebel-Geist mit Laterne (Höhle) |
| 13 | Moosling | Pflanze | Pilz-Wesen mit rotem Hut (Wald) |
| 14 | Quallo | Wasser | rosa Qualle mit Schirm, selten (Wald) |

## Typen

Acht Typen: Normal, Feuer, Wasser, Pflanze, Elektro, Gestein, Flug, Geist. Die ganze Tabelle steht in `data/types/types.js`. Kurz: Feuer > Pflanze > Wasser > Feuer; Elektro > Wasser und Flug; Gestein > Feuer und Flug; Flug > Pflanze; Geist > Geist. Gegen Normal und Geist wirkt Normal/Geist nur halb.

## Noch offen

- Spezial-Entwicklung bei Level 85, Fusion (siehe `fusion-konzept.md`), Crafting
- Ziel: rund 1000 Monster
