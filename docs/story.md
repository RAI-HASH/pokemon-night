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

## Technik (für Weiterbauen)

- **Szenen:** `STORY_EVENTS` in `data/story/story.js`. Betritt man das Gebiet (`area`), läuft der Text einmal. Mit `battle` folgt ein Kampf.
  Der Merker heißt `ev_<id>`, andere Figuren können mit `from` / `until` darauf reagieren.
- **Figuren:** `STORY_NPCS`, werden in `data/maps/index.js` an die Karten gehängt. Eine Figur und eine Szene gehören zusammen:
  die Szene löst den Kampf zuverlässig aus, die Figur steht sichtbar auf der Karte und kämpft nach einer Niederlage erneut.
- **Namensschild:** Schreibweise `"Rhea|Hallo!"` in jedem Text. Über der Textbox erscheint „Rhea“.
- **Rivale:** `teamBy` im Trainer (je Start-Monster ein Team). `sets` setzt nach dem Sieg einen Merker (z. B. `vael_besiegt`).
- **Neue Bedingungen** in `src/world/gates.js`: `{ starter: true }` und `{ not: ... }`.

## Noch offen für spätere Kapitel

- Nebenfiguren in den Städten mit eigenen Mini-Geschichten
- Eine Stelle, an der man Vael die Kristalle zurückbringen sieht (nach dem Sieg)
- Schlafender als optionaler Superboss nach der Liga
