# Fünf Prüfer, Runde 1 (nach Weltbuch-Etappen 0 bis 3 und Akt I bis IX)

Fünf Prüfer haben das Spiel gelesen, nachgerechnet und Verbesserungen vorgeschlagen. Hier steht, was davon schon eingebaut ist (✅) und was noch offen ist (⏳).

## Prüfer 1: Geschichte und Texte
- ✅ Die Fähre zur Grauinsel öffnet nach der Szene in Salzbucht. Vorher hing sie an der alten Kristallkern-Aufgabe.
- ✅ Thurzak und der Glockenherr erscheinen direkt nach ihrer Szene. Vorher musste man dafür die Karte verlassen und wieder betreten.
- ✅ Grumhal: Es gab keinen Verrat, der Bote kam nie an.
- ✅ Weitere Texte ans Skript angepasst:
  - Sabrel: Mutter statt Frau.
  - Ozra ist eine verstoßene Schamanin, und im Orkland steht die Kriegsschmiede.
  - Mirra Nebelhand ist eine verbannte Elbe.
  - Bertram und Kasimir sind eingebaut.
  - Das Große Geläut kommt in Reifhammer.
  - Merit wird bei Skaldrith genannt.
- ✅ Wächter: Der Siegtext passt grammatisch zu allen. Der Schlackenchor gehört zu Akt IX.
- ✅ Kleine Sprachfehler behoben: Bosko, Ilvara, die Prüfungen „Stille, Wahrheit, Verzicht“, Kettel.
- ⏳ Das Skript hat 8 Strophen plus eine neunte, das Spiel 7. Was gilt, muss noch entschieden werden.

## Prüfer 2: Balance und Beute
- ✅ **Eliten:** Nach dem Sieg sind sie bis zum nächsten 20-Minuten-Abschnitt weg. Höchstens 1 Elite pro Karte am Tag, 2 in der Nacht. Vorher ließen sie sich endlos farmen, mehr als 30 000 Münzen pro Stunde.
- ✅ **Zauberkugeln:** Sie treffen jeden Gegner nur einmal pro Zauber. Vorher trafen sie einen Boss bis zu 5-mal.
- ✅ **Wächter:** Sie heilen 10 % pro Stunde und erholen sich beim Rasten um 25 %. Ihr Leben richtet sich nach dem Akt, nicht nach Akt + 1.
- ✅ **Truhen:** etwa halb so viele Münzen.
- ✅ **Kombo-Herzen:** nur bis Weltstufe 2.
- ✅ **Glockenherr:** Er hält 75 statt 50 Treffer aus.
- ✅ **Fähigkeitsdeckel:** Besuchte Karten zählen nur noch bei alten Spielständen.
- ⏳ Die Trophäe als Preis für die Meisterstufe fehlt noch.
- ⏳ Der Alpha mit 6-fachem Leben und eigenem Lohn fehlt noch.
- ⏳ Die kostbare Kriegerwaffe „Grabeisenklinge“ fehlt noch.
- ⏳ „Zu zweit Leben ×1,6“ fehlt noch.

## Prüfer 3: Code-Fehler
- ✅ Der Lichtkreis hat mit der falschen Feldgröße gerechnet.
- ✅ Story-Szenen auf verlängerten Routen sind nie gestartet, weil ihr Bereich verschoben wurde.
- ✅ Rasten hat Beute am Boden gelöscht, auch den Herzcontainer nach dem Boss.
- ✅ Der Glockenschlag hat im Pausenmenü, beim Kartenwechsel und im Laden weitergezählt.
- ✅ Im Mehrspieler-Modus wurde ein Wächter als Boss gemeldet.
- ⏳ Im Mehrspieler-Modus geht der Trefferpuffer beim Wächter noch an „boss“.

## Prüfer 4: iPhone, Touch, Tempo
- ✅ Offline: Alle 240 Dateien stehen im Service Worker.
- ✅ Die Dunkelheit wird in 1/16 der Pixel gemalt, auf einer normalen Zeichenfläche. Damit läuft sie auch unter iOS vor 16.4, und der Speicher wird freigegeben.
- ✅ Rastfeuer: Erst kommt eine Frage. Sind Gegner in der Nähe, bleibt A der Schlag.
- ✅ Dialoge: höchstens 3 Zeilen pro Seite. Antippen blättert weiter.
- ✅ Höhlen und Nächte sind nicht mehr doppelt so dunkel.
- ⏳ Ein Hinweis „A: Rasten“ in der Nähe des Feuers fehlt noch.
- ⏳ Der Service Worker sollte beim Installieren `cache: 'reload'` benutzen.
- ⏳ Für src/ und data/ wäre „zuerst Cache, dann Netz“ besser.

## Prüfer 5: Was aus dem Weltbuch noch fehlt
- ✅ Story-Bosse geben ihre Werkzeuge als Gegenstand und eine legendäre Waffe für die eigene Klasse.
- ⏳ **SOFORT-Vorschläge:**
  - Werkzeuge als echte Sperren: Enterhaken für Klippen und Wasser, Zwergenhacke für Felsen.
  - Strophen öffnen die Kammern der Alten.
- ⏳ Weitere Vorschläge:
  - eigene Bilder und Phasen für Bosse und Wächter
  - Entscheidungen mit dem Auswahlmenü (Brannick, Aelthar, Sabrel)
  - Heimatdorf-Freischaltung über Story-Merker
  - Herden mit Stampede
  - Verlorenes Bündel beim Tod
  - Völker-Ansehen
  - Torwächter am Routenende
