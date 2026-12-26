# Monster-System

> **Wichtig:** Der Generator unten ist nur noch ein Werkzeug für Entwürfe und Varianten. Die Monster im Spiel werden **einzeln entworfen** (`data/monsters/arten-natur.js`, `looks-natur.js`, `dex.js`), siehe `docs/art-direktion.md`. Die Linien in `lines.js` sind leer.

Ziel: **hunderte Monster**, ohne jedes von Hand zu malen. Jedes Monster ist einzigartig, gleiche Beschreibung ergibt immer das gleiche Monster.

## So funktioniert es

```
data/monsters/lines.js      Beschreibung der Linien (Entwicklungsreihen)  <- hier neue Monster eintragen
src/monsters/generator/
  looks.js                  baut aus Bauplan + Wesensart + Merkmalen das Aussehen (Teile-Liste)
  species.js                macht daraus Werte, Attacken, Entwicklungen
src/monsters/registry.js    führt handgemachte und erzeugte Monster zusammen (alles liest nur von hier)
src/monsters/sprite.js      zeichnet das Aussehen scharf (4-fach fein, glatte Schattierung, Glanzaugen)
```

## Bausteine

- **Bauplan**: `blob` (rund), `biped` (aufrecht), `quad` (Vierbeiner), `ghost` (schwebend), `bird` (Vogel)
- **Wesensart** (aus deinen Konzepten):
  - `A` Stabil / Ruhig: Steinplatten, helle blasse Farben, zäh und langsam
  - `B` Schnell / Instinktiv: Rückenstacheln, Tempostreifen, kräftige Farben, flink
  - `C` Unstet / Fremd: dunkel, leuchtende Augen, schwebende Splitter, zerbrechlich aber gefährlich
- **Merkmale**: Ohren (`point round horn fin`), Schwanz (`spike fluff zig whip fin`), Kopfschmuck (`spikes gem leaf antenna flame`)
- **Typ** bestimmt die Grundfarbe, **Stufe** (2 = Basis, 3 = Entwicklung) bestimmt Größe und Details
- **Varianten**: eine Basis-Form kann sich in mehrere Endformen entwickeln, z. B. *Der Anker* / *Der Stratege*

Allein die Merkmale ergeben 3240 verschiedene Grund-Aussehen, mit Farben und Zufallszahl unbegrenzt viele.

## Neues Monster eintragen

In `data/monsters/lines.js` eine Linie ergänzen (Beispiel steht oben in der Datei), dann `npm test`.
Der Test prüft: gültige Werte/Attacken, kein doppeltes Aussehen, keine doppelten Namen, **keine zwei Namen mit denselben fünf Anfangsbuchstaben** (sonst heißen Fusionen gleich).
Neue Arten haben `unplaced: true`, bis sie in einer Karte als wilde Monster eingetragen sind (`wild: true` bei der Form setzen, wenn es soweit ist).

## Stand

- 26 einzeln entworfene Arten (14 + 12 Natur-Monster) mit Pokédex-Eintrag und Grund fürs Design
- Die erzeugten Klon-Linien wurden entfernt (gleicher Körper, andere Farben war nicht gewollt)
- Die Konzeptbilder selbst liegen **nicht** im öffentlichen Repo (nur diese Beschreibung)

## Offen

- Endformen-Besonderheit ab Level 85 (Konzept: besondere Entwicklung)
- weitere Baupläne (Schlange, Insekt, Fisch, Drache, ...) und Muster (Streifen, Flecken)
- mehr Linien (Ziel: hunderte), Verteilung auf die Karten
