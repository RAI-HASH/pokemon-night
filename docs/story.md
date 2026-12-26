# Story: Die Letzte Nacht

Alles hier ist eigene Erfindung (Namen, Figuren, Handlung). Die Daten stehen in `data/story/story.js`
(Figuren und Szenen) und `data/trainers/trainers-story.js` (Kämpfe und Texte).

## Worum es geht

Unter dem **Nachtgipfel** schläft *der Schlafende*, ein uraltes Wesen, das die Sterne trinkt. Die Leuchtkristalle in den
Höhlen sind sein Atem, und sie flackern seit einiger Zeit. Der **Zirkel der Letzten Nacht** sammelt ihre Kraft, um ihn zu wecken.
Dazu muss er die Stadtruine **Aeternum** öffnen. Das Tor braucht **drei Ruinenschlüssel**, und die geben die Hüter der Ruinen nur dem, der sie
besiegt. Der Zirkel war dafür zu schwach. Also lässt er **dich** die Schlüssel holen.

## Figuren

| Figur | Rolle |
|---|---|
| **Oda** | Älteste von Startdorf, gibt euch die ersten Monster und warnt vor den Kutten |
| **Rhea** | deine Freundin und Rivalin, wählt immer das Monster, das gegen dein Start-Monster gewinnt |
| **Zirkler** (Brann, Ilka, Joran) | Fußvolk, Nacht- und Geist-Monster |
| **Schleier** (Corvin, Selke, Tarek) | drei Anführer des Zirkels |
| **Magister Vael** | Anführer. Hat jemanden an die Nacht verloren und will ihn mit Hilfe des Schlafenden zurückholen |

## Ablauf (Kapitel 1)

| Etappe | Szene |
|---|---|
| Startdorf | Prolog (violetter Himmel), Oda erzählt die Legende, Start-Monster wählen |
| Flüsterwald | **Rhea 1** (Lv 5) wartet auf dem Weg |
| Kristallhöhle | **Zirkler Brann** sammelt Kristalle, erster Hinweis auf den Zirkel |
| Route 2 | **Rhea 2** (Lv 15) erzählt von den Kutten und dem Namen des Zirkels |
| Voltburg und Bergwerk | Der Kapuzenträger hat das Dynamo-Teil ausgebaut. **Schleier Corvin** (Bergwerk) deutet an: Der Zirkel braucht noch drei Schlüssel und jemanden, der sie holt |
| Route 3 | **Rhea 3** (Lv 28) hat in Odas Buch von Aeternum, den drei Schlüsseln und dem Schlafenden gelesen |
| Route 5 | **Zirklerin Ilka** (Nebelmoor ist der Treffpunkt) |
| Geisterturm | **Schleierin Selke** fragt die Geister nach dem Weg, die Ruinen öffnen sich nur den Siegern der Hüter |
| Aschendorf | **Rhea 4** (Lv 44) fürchtet: Der Zirkel lässt uns laufen. **Zirkler Joran** |
| Perlinsel | **Schleier Tarek** verrät den Plan: „Hol den Schlüssel für uns. Wir warten in Aeternum.“ |
| Aeternum | Szene: **Vael** erscheint, dankt für das geöffnete Tor und geht nach Norden zum Schlafenden |
| Nachtgipfel | **Rhea 5** (Lv 66) lässt dich erst vorbei, wenn du beweist, dass du stark genug bist. Dann der Endkampf gegen **Magister Vael** (Lv 67 bis 70) direkt vor der Tür zur Liga |
| Nach Vael | Der Schlafende hat sich nur kurz gerührt und schläft weiter. Vael bringt die Kristalle zurück |
| Liga | Vier Elite-Trainer, Champion Aeon, danach das Ende mit Rhea |

## Nachspiel (Kapitel 2, nach dem Sieg über Champion Aeon)

| Ort | Szene |
|---|---|
| Startdorf | **Oda** hat neue Texte (die Kristalle leuchten wieder, am Nachtgipfel ist eine Tür aufgegangen). **Rhea** wartet auf der Straße zum **Rückkampf (rhea_6)**, Level 74 bis 76, Preis 12000 Münzen und 3 Lebenssäfte |
| Kristallhöhle | **Vael** legt die Kristalle zurück (schon nach seiner Niederlage), nach der Liga erzählt er von der Tür im Fels |
| Kristallstadt, Salzbucht, Voltburg, Aschendorf, Perlinsel | je eine Stimme aus dem Volk: Die Kristalle singen wieder, der Zirkel ist weg |
| Nachtgipfel | Tür im Fels (links vom Weg, Feld 4,6): vor der Liga verschlossen, danach offen |
| Schlafkammer | Der **Schlafende** (optionaler Superboss, sechs Nacht-/Geist-Monster, Level 82 bis 88). Preis 30000 Münzen, 5 Lebenssäfte, 5 Hyperheiler, 5 Goldsteine. Merker `schlafender_besiegt` |

Geschenke von Story-Gegnern ohne Orden (`gift` im Trainer) gibt es nur beim ersten Sieg.

## Nebenquests

Elf Figuren geben 21 Aufgaben, siehe `data/story/quests.js`. Im Pausemenü gibt es dazu das Auftragsbuch.

| Figur | Ort | Aufgaben |
|---|---|---|
| Hanne | Startdorf | 3 Heilbeeren, 2 Klarbeeren, 2 Saftbeeren |
| Gerd | Startdorf | ein Fusions-Monster zeigen |
| Elke | Kristallstadt | Monsterdex: 10, 25, 40, alle Arten |
| Mats / Jule / Rune / Pit | Salzbucht / Voltburg / Felsheim / Windkamm | je eine seltene Art fangen (Sägehai, Donnerwyrm, Zangor, Mondmotte), Belohnung ist ein Stein |
| Tilo / Sigrun | Aschendorf / Perlinsel | Irrlichtwächter, Eishai fangen |
| Anja | Aschendorf | Level 30, 50, 70, 90 |
| Kai | Aeternum (nach der Liga) | 1, 3, 10 Kampfturm-Serien |

## Dörfer und Städte: die Chroniken (Runde 4)

In jedem der 30 neuen Dörfer und 5 neuen Städte (siehe `docs/welt-layout.md`, Abschnitt 6) sitzt ein **Chronist** und erzählt die Geschichte des Ortes.
Jeder Ort hat eine kleine eigene Legende (zum Beispiel der hohle Baum in Birkenau, die Kreidezeichnung in Kabelstein, die zugeklebten Wünsche in Sternenruh).
Die Kapitel schalten sich nacheinander frei, so zieht die Geschichte den Spieler durch den Ort:

| Kapitel | Dorf (3) | Stadt (4) |
|---|---|---|
| 1 | sofort | sofort |
| 2 | wenn die Aufgaben des Dorfes erledigt sind | wenn die Aufgaben der ersten Figur erledigt sind |
| 3 | wenn der Dorf-Trainer besiegt ist | wenn die Aufgaben der zweiten Figur erledigt sind |
| 4 | | wenn beide Stadt-Trainer besiegt sind |

Nach dem letzten Kapitel gibt es ein einmaliges **Geschenk** (Münzen und Gegenstände nach Stufe des Ortes, in Städten ein Goldstein und ein Stein).
Nach dem Sieg über Champion Aeon sagt jeder Chronist einen zusätzlichen Nachspiel-Satz. Die Städte haben ein **Wahrzeichen**, das am Ortsschild steht.
Ein Ort ist **komplett**, wenn alle Aufgaben, Trainer und Kapitel erledigt sind; die Weltkarte zeigt dann einen goldenen Stern.
Tagsüber und nachts sagen die laufenden Einwohner verschiedene Sätze (`nacht` in `data/story/dorfleben.js`).

## Rheas Spur (Runde 5)

Rhea reist nach jedem Kampf mit dir weiter und übt in den Dörfern. Du triffst sie dort zwischen zwei Hauptkämpfen: Wiesenrain (nach Kampf 1), Kleefeld (nach 2), Heidehof (nach 3), Kohlenau (nach 4).
Nach dem Rückkampf findest du sie in Raureifhof und Sternenruh. Jedes Mal gibt es einen freiwilligen Übungskampf mit etwas Geld und ein paar Sätzen, die ihre Entwicklung zeigen:
erst Rivalin, dann Verbündete (Angst vor Aeternum), am Ende Freundin („Wir waren nie nur Rivalen.“).

## Technik (für Weiterbauen)

- **Szenen:** `STORY_EVENTS` in `data/story/story.js`. Betritt man das Gebiet (`area`), läuft der Text einmal. Mit `battle` folgt ein Kampf.
  Der Merker heißt `ev_<id>`, andere Figuren können mit `from` / `until` darauf reagieren.
- **Figuren:** `STORY_NPCS`, werden in `data/maps/index.js` an die Karten gehängt. Eine Figur und eine Szene gehören zusammen:
  die Szene löst den Kampf zuverlässig aus, die Figur steht sichtbar auf der Karte und kämpft nach einer Niederlage erneut.
- **Namensschild:** Schreibweise `"Rhea|Hallo!"` in jedem Text. Über der Textbox erscheint „Rhea“.
- **Rivale:** `teamBy` im Trainer (je Start-Monster ein Team). `sets` setzt nach dem Sieg einen Merker (z. B. `vael_besiegt`).
- **Neue Bedingungen** in `src/world/gates.js`: `{ starter: true }` und `{ not: ... }`.
- **Chroniken:** Texte in `data/story/chroniken.js` (Dorf: `[ortId, Name, [3 Kapitel], danach]`, Stadt: dazu Wahrzeichen), Regeln und Geschenke in `src/systems/chronik/chronik.js`, Stand in `flags.chronik`. Neuer Ort = ein Eintrag in `orte.js` und einer in `chroniken.js` (der Test `tests/chronik.test.js` meldet, wenn einer fehlt).

## Noch offen für spätere Kapitel

- Nebenfiguren in den Städten mit eigenen Mini-Geschichten (bisher nur einzelne Stimmen)
- Ein eigenes Aussehen für den Schlafenden (er nutzt bisher das Aussehen von Vael)
