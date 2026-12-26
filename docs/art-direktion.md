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
- **Kreaturen-Baukasten** (Erwachsenen-Stil) ist im Renderer: Röhren (`tube`: Schweife, Hörner, Krallen, Arme, Fangarme), gedrehte Ellipsen (`rot`), Raubtier-Augen (`fierce`), leere Leuchtaugen (`void`), Mäuler mit Reißzähnen (`fangs`, `snarl`), Randlicht (`rim`), harter Kontrast (`punch`).
- Drei Entwicklungsreihen mit je drei Stufen, vom niedlichen Anfang zum Furcht einflößenden Ende:
  - Feuer: Zunderfux → Brandjäger → Glutalpha (Aschewolf, Rudelführer mit Hörnern und Glutkern)
  - Gestein: Klippkrab → Felsenscherer → Granitkoloss (Brecher-Krabbe, unsymmetrisch: Granitfaust und Kristallkeule)
  - Geist: Laternix → Irrlichtwächter → Seelenhirte (Kapuzenwächter mit Hakenstab, Geweih und Seelenlichter)
- Fusionen übernehmen Leuchtfarbe, Randlicht und Kontrast, so entstehen neue Kreaturen aus den Teilen.
- Die zwölf Natur-Monster sind im Konzeptbild-Stil neu gezeichnet (siehe unten).

## Konzeptbild-Stil (Runde 2)

Maßstab sind die acht Konzeptbilder des Spielers (Stabil/Ruhig, Schnell/Instinktiv, Unstet/Fremd): sehr große, glänzende, fast schwarze Augen mit blauem Schimmer und zwei Lichtpunkten, winziger Mund, weiche Verläufe mit feiner Körnung, klare Silhouetten, Leuchteffekte. Umgesetzt im Renderer:

- Auflösung 320 px (K = 8) statt 160: glatte Kanten, beim Verkleinern sauber geglättet.
- Augenart `glossy` (`s` = Größe, `lid` = wütender Lid-Schnitt 0 bis 1), Mund `dot`.
- Look-Schalter `soft` (blaugrauer statt schwarzer Umriss, 19 statt 13 Helligkeitsstufen) und `tex: 'speckle'` (feine Körnung). Alle Monster laufen über `soft`.
- Die zwölf Natur-Monster sind neu entworfen (`data/monsters/looks-natur.js`). Zunderfux, Klippkrab und Laternix sind die Jungtiere ihrer Reihen und entstehen mit `junior()` aus der Endform (kleiner, große Kinderaugen).
- Auch die 14 ersten Monster (Glimmo bis Quallo) sind neu gezeichnet (`data/monsters/looks-start.js`). Gemeinsame Bausteine in `data/monsters/kit.js`. Augen-Option `base` ändert die Augenfarbe (Schemi: gelb).

## Wie ein neues Monster entsteht

1. Idee mit Grund (Vorbild, Lebensraum, Geschichte), Silhouette zuerst: Soll man es auch als schwarzer Umriss erkennen?
2. Aussehen in `data/monsters/looks-kreatur.js` aus Röhren, Ellipsen, Vielecken zusammensetzen. Kopf als Keil (Raubtier) oder Maske (Geist), nicht als Kugel.
3. Werte und Entwicklung in `data/monsters/arten-kreatur.js`, Pokédex mit Grund in `data/monsters/dex.js`.
4. `npm test` und im Browser ansehen.

## Kampf-Ansicht

- `src/battle/battle-scene.js`: Hintergründe (Wiese, Abend, Wald, Höhle, Arena), einmal gemalt und zwischengespeichert, plus Standflächen und schwebende Lichtpunkte. `sceneFor(mapId)` wählt die Bühne.
- `src/battle/battle-view.js`: Monster mit Animationen, Anzeigen, Menü, Attacken-Karten, Fangstein.
- `src/ui/theme.js`: gemeinsame Bausteine (Pergament-Rahmen, dunkle Plakette, Pille, Balken). Alle anderen Menüs sollen nach und nach darauf umgestellt werden (`drawFrame` nutzt es schon).

## Noch offen

- Alle anderen Menüs (Pause, Laden, Team, Box, Fusion, Titel) im neuen Design
- Attacken-Animationen: jede Attacke mit eigener Animation
- Monster-Qualität weiter anheben (Ziel: wie von einem Spielestudio entworfen): mehr Körperformen (Raubvogel, Schlange, Drache, Meerestier), Schatten-/Leuchteffekte, Posen statt immer Frontansicht, Entwicklungsreihen für die ersten Monster

- ~~Entwicklungs-Vorgang im Spiel~~ ist da (README Punkt 29). Offen: Entwicklungs-Stufen für die anderen Monster (brauchen neue Zeichnungen)
- Weitere Baupläne: Flug-Raubvogel, Schlange, Insekt, Drache, Meerestier, Pflanzenwesen
- Alle Monster in die Karten verteilen (Wildnis, Arenen, Seltene)

## Tier-Körperformen (Runde 3)

Regel: **Jedes Monster stellt ein Wesen dar, das man sofort erkennt** – nicht eine Schablone mit anderer Farbe.
Die 14 Starter wurden zuerst alle mit demselben dicken Zweibeiner-Körper gezeichnet. Das war falsch. Jetzt gibt es echte Körperformen:

| Körperform | Monster |
|---|---|
| Salamander (Seitenansicht, 4 Beine) | Glimmo |
| Fisch | Tropfi |
| Hirschkalb | Laubi |
| Hase | Fluffo |
| Wiesel (langer Körper) | Zappel |
| Schildkröte | Kiesel |
| Singvogel | Pieps |
| Rochen/Falter mit Flügeln | Wolkina |
| Fledermaus | Schemi |
| Schlange (aufgerichtet, Haube) | Rankviper |
| Hirschkäfer (6 Beine, Zangen) | Zangor |
| Wolf | Nachtfang |
| Hund | Rüdan |
| Kuh | Kuhloss |
| Dino mit Rückenplatten | Zackosaur |
| Östlicher Drache (lang) | Donnerwyrm |
| Hai mit Sägen-Schnauze | Sägehai |
| Adler (Flügel gespreizt) | Sturzaar |

Dateien: Aussehen `data/monsters/looks-tiere.js`, Werte `arten-tiere.js`, Pokédex `dex-tiere.js`. Gemischt mit den alten Formen (Frosch, Golem, Irrlicht, Pilz, Qualle) gibt es jetzt 23 handgemachte Körperformen.

**Seitenansicht:** Die Tiere schauen nach links und haben ein einzelnes Auge (`eyes(kind, [x, y], { facing: -1 })`). Das eigene Monster im Kampf wird gespiegelt gezeigt (schaut nach rechts zum Gegner), weil Seitenansichten keine Rückseite haben. Das macht `drawMonster` in `sprite.js` automatisch, sobald ein Auge ein `facing` hat.

**Neue Tier-Monster bauen:** Zuerst überlegen, welches Tier es ist (Skelett: Wirbelsäule als `tube`, Beine als `tube`, Kopf als Ellipse), dann Gesicht und Details. Nie den Körper eines anderen Monsters kopieren und nur die Farbe ändern.

## Fertige Monster-Bilder (statt Code-Zeichnung)

Code-gezeichnete Formen erreichen die Qualität gemalter Konzeptbilder nur begrenzt. Darum kann jedes Monster ein fertiges Bild bekommen:
1. PNG mit transparentem Hintergrund (Monster freigestellt, möglichst quadratisch, ca. 512×512, Blick nach links) nach `assets/sprites/monsters/<id>.png`.
2. ID in `data/monsters/bilder.js` eintragen. Ohne Eintrag bleibt die Code-Zeichnung.
3. Pfad in `public/sw.js` bei `FILES` eintragen, `CACHE_VERSION` erhöhen.
Das Spiel nutzt das Bild automatisch überall (Kampf, Team, Box, Fusion). Das eigene Monster im Kampf wird gespiegelt. Ein Test prüft, dass Datei und Art existieren.

## Nacht-Stil (dunkler, gefährlicher)

`nightLook` in `src/monsters/sprite.js` gilt automatisch für **alle** Monster (auch Fusionen), solange ein Aussehen nicht `night: false` setzt:
- Körper und Bauch werden dunkler (`deepen`: Farbton bleibt, Helligkeit runter – Orange bleibt Glutrot, Blau bleibt tiefblau).
- Leuchtfarbe = `colors.glow` oder die kräftigste Akzentfarbe. Sie färbt Randlicht, Augen-Schimmer, Aura und Lichtpunkte.
- Augen: Lid mindestens 0.3 (grimmiger Blick), Iris in Leuchtfarbe, Augen strahlen in die Umgebung. Lächeln wird zum kleinen Strich.
- Aura um die Silhouette (blendet zum Bildrand aus), ca. 16 treibende Lichtpunkte (immer gleich pro Monster), härterer Kontrast, spitzere Ecken.
- **Leuchtadern:** Teil `V(rolle, layer, punkte, breite0, breite1)` aus `kit.js` (Typ `vein`): ungeschattete Linie in Leuchtfarbe, die in den Körper strahlt – für Lava, Blitze, Risse, magische Adern. Bisher bei Glimmo, Zappel, Kiesel, Zackosaur, Donnerwyrm, Nachtfang, Schemi, Sturzaar.
Das Leuchten wird in einem Viertel der Auflösung berechnet (schnell) und mit dem Bild zwischengespeichert.
