# Art-Direktion: Monster

Das Spiel ist **für Erwachsene**. Die Monster sollen gefährlich, stark oder bewusst schwach wirken, einzigartig und richtig cool. Vorbilder im Anspruch: Smaragd (Stil, saubere Pixel) und Digimon (Charakter, Wucht). Es wird nichts kopiert: alles eigene Entwürfe.

## Was der Spieler gesagt hat (Stand heute)

1. Jedes Monster einzeln entworfen, **nicht** dieselbe Form in anderen Farben.
2. Zu jedem Design gibt es einen **Grund** (Vorbild in der Natur, Lebensraum, Geschichte) und einen Pokédex-Eintrag.
3. Schärfer und detailreicher gezeichnet, bei Monstern keine großen Pixel.
4. **Weiche, geschwungene Umrisse** statt eckiger Vielecke.
5. **Nicht babyhaft:** kleinere, ausdrucksvolle Augen, schlankere Proportionen, mehr Details (Fell, Schuppen, Muskeln).
6. Erwachsener Ton: gefährlich und stark *oder* schwach, aber glaubwürdig. Kein Niedlich-Einheitsbrei.
7. Hunderte Monster. Entwicklungen sollen den Wandel von schwach zu stark sichtbar machen.

## Stand

- Renderer: feine Auflösung, abgerundete Polygone (`roundCorners`), ruhigere Augen, Proportions-System (`src/monsters/proportions.js`, Werte in `data/monsters/proportions.js`).
- 26 einzeln entworfene Monster mit Pokédex-Text und Grund (`data/monsters/dex.js`).
- Die zwölf Natur-Monster sind ein **erster Wurf** und noch zu niedlich für den Erwachsenen-Ton: sie werden im nächsten Schritt neu gezeichnet.

## Nächster Schritt: Kreaturen-Baukasten

- Anatomie statt Blob: Hörner, Krallen, Reißzähne, Panzerplatten, Muskeln, Flügel, Stachelkämme, Narben als Bauteile.
- Augen: schmale Pupillen, schwere Brauen, leuchtende Iris. Maul mit Zähnen.
- Dunklere Paletten mit hartem Licht, ein Leuchtakzent pro Monster.
- Drei Stufen je Linie: klein und schwach, kräftig, furchteinflößend. Jede Stufe eigene Silhouette, nicht nur größer.
- Pokédex-Eintrag mit Erwachsenen-Ton (Jagdverhalten, Legenden), Grund fürs Design bleibt Pflicht.
