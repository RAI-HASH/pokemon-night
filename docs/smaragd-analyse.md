# Analyse: Pokémon Smaragd als Vorbild

Grundlage: die 15 Screenshots, die du geschickt hast, plus allgemeines Wissen über Spielprinzip und Aufbau
von Pokémon Smaragd. Wir übernehmen **Prinzipien und Aufbau**, malen aber **alle Grafiken, Monster, Namen
und Texte selbst**. Original-Sprites, -Namen und -Code sind Eigentum von Nintendo/Game Freak. Das Spiel
liegt öffentlich im Netz, deshalb kopieren wir davon nichts 1:1. Das passt auch zu deinem Ziel
„eigene Monster, eigene Story“.

## 1. Was auf den Screenshots zu sehen ist

| Bildtyp | Was auffällt | Bei uns |
|---|---|---|
| Hall of Fame | Teams aus je 6 Monstern, jedes mit eigener Farbwelt und Silhouette | Jedes Monster hat eigene Farben und Form (siehe `data/monsters/looks.js`) |
| Team-Menü | Aktives Monster groß links, die anderen als Balken rechts; Name, Level, KP-Balken, KP-Zahl; Text unten | `src/ui/party-list.js` (Zeilenliste mit Bild, Typ, Balken) |
| PC-Box | Raster mit 30 Plätzen, Monster-Info daneben | ✅ Raster mit 6×5 Plätzen, Infofeld, Reiter, Banner, Zeiger, Tauschen. Offen: Boxen umbenennen, Hintergründe wechseln |
| Kampf | Spieler von hinten unten links, Gegner oben rechts auf grüner Plattform, Info-Kästen mit Name/Level/KP, Menü „Was soll … tun?“ mit 4 Feldern | umgesetzt: Plattformen, Info-Kästen, 2×2-Menü (Kampf / Beutel / Team / Flucht) |
| Pflegezentrum | Rotes Dach, Schwester hinter der Theke, Heilgerät, Computer, gekachelter Boden | umgesetzt: Pflegehaus mit grünem Dach (eigene Farbe, nicht rot), Mond-Zeichen, Schwester, Heilgerät |
| Laden | Blaues Dach, Verkäufer hinter der Theke, Regale | umgesetzt: Laden mit blauem Dach, Münz-Zeichen, Kaufmenü |
| Welt | Echte Häuser mit Dach, Tür, Fenster; Bäume, hohes Gras, Wege, Wasser mit Ufer, Strand, Höhlen | umgesetzt: neue Texturen für Gras, Weg, Sand, Wasser, Wald, Kiefern, Fels, Höhlenboden, Kristalle |

**Warum es vorher „verklumpt“ aussah:** Flache Farbflächen ohne Umriss, keine Schattierung, Monster
als Klumpen. Jetzt gilt überall dasselbe Rezept: dunkler Umriss, drei Farbtöne (hell, mittel, dunkel), Licht
von oben links, kleine Details (Glanzpunkte, Zierlinien).

## 2. Spielprinzipien aus Smaragd und was wir daraus machen

| Prinzip | Stand |
|---|---|
| Team aus bis zu 6 Monstern, Rest in der Box | Team ✅, Box ✅ (Anzeige am PC) |
| Kampf mit Kampf / Beutel / Team / Flucht | ✅ |
| Wechsel im Kampf (freiwillig kostet einen Zug, nach K.o. Pflicht) | ✅ |
| Attacken mit PP (Einsatzpunkte) und „Notwehr“ bei 0 PP | ✅ |
| Pflegezentrum heilt KP **und** PP | ✅ mit Animation, Piep-Piep-Piep, 3 Sekunden |
| Laden: Tränke und Bälle kaufen, Geld durch Kämpfe | ✅ (Münzen) |
| Heiltränke in 3 Stufen, Bälle in 3 Stufen | ✅ Heiltrank / Kraftelixier / Lebenssaft, Fangstein / Silberstein / Goldstein |
| Karten mit Türen, Innenräume, Höhlen | ✅ Dorf, Pflegehaus, Laden, Wohnhaus, Wald, Höhle |
| Zustände (Gift, Schlaf, Verbrennung ...) + Heilmittel („Hyperheiler“) | offen: der Heiler kommt dazu, sobald es Zustände gibt |
| Attacken lernen nach Level (max. 4, Vergessen-Auswahl), Trefferchance | ✅ |
| Entwicklung (Spezial-Entwicklung bei Level 85) | offen |
| Trainer, die einen herausfordern; Arenen mit Orden | ✅ Sichtfeld, Trainer-Kämpfe, Arena 1 mit Orden. Offen: Arenen 2 bis 10 und die Liga |
| Tag/Nacht, Wetter | offen (zum Namen „Night“ passt: Nacht-Monster) |
| Versteckte Gegenstände, Bergbau, Tauchen, Fliegen | offen |

## 3. Wo wir besser als Smaragd werden wollen

1. **Fusion** statt nur Entwicklung: zwei Monster werden zu einem neuen (siehe `fusion-konzept.md`).
2. **Alles speichert automatisch**, auch beim Schließen der App. Kein „Fortschritt weg“.
3. **Touch zuerst:** große Knöpfe, kurze Menüs, kein Menü-Gefummel.
4. **Handwerk (Crafting)** und **Kristalle/Ruinen** als eigene Spielidee.
5. Jedes Monster ist wirklich einzigartig: Teile-System für das Aussehen (kein Klon mit anderer Farbe).

## 4. Was wir bewusst NICHT 1:1 übernehmen

- Original-Monster, ihre Namen, Grafiken, Musik, Texte und Kartenlayouts.
- Original-Quellcode oder daraus abgeleitete Tabellen.

Die Spielregeln (Schadensformel, Fangchance usw.) sind allgemeine Mechaniken. Wir nutzen vereinfachte,
selbst geschriebene Varianten (siehe `src/battle/battle-logic.js`).

## 5. Stil-Regel (von dir festgelegt)

Der **Stil** von Smaragd (Aufbau von Häusern, Land, Wasser, Figuren, Monster-Look) darf sehr ähnlich sein, aber
jedes Design ist **eigen**: andere Formen, Farben und Namen. Beispiel: Das Pflegehaus hat ein **grünes** Dach
(statt rot), der Laden ein blaues. Umgesetzt: Umrisse an Gebäuden, Schatten unter Häusern, Uferschaum am Wasser,
Wegränder, Raster-Schattierung (Dithering) bei den Monstern.

## Routen im Detail (Runde 6, Kartenbilder angesehen)

Diesmal haben wir Kartenbilder einzelner Routen und Höhlen angesehen: Route 104 und Route 119, die Granithöhle und die
Meteorfälle (Bilder aus dem Bulbagarden-Archiv, nur angeschaut, nichts kopiert oder gespeichert). Was dabei auffällt und was wir daraus gebaut haben:

| Beobachtung | Bei uns (src/world/wildnis.js) |
|---|---|
| Routen sind **lang und schmal**: 40 Felder breit, 80 bis 140 lang. Unsere alten Routen waren 30 x 14. | Neue Routen: 28 breit, 50 bis 60 lang |
| Der **Rand ist nie gerade**: Waldkanten springen vor und zurück, dazwischen Buchten | Rand 2 bis 4 Felder tief, wellig |
| **Dichte Wälder**: die Baumkronen überlappen, man sieht kein Gras dazwischen, nur am Rand runde Kronen | Bäume neu gezeichnet: runde Krone ohne Quadrat, im Wald füllt dunkles Blätterdach die Lücken |
| Der **Weg windet sich**, zwei Felder breit, mit Ecken und langen Geraden | Wegpunkte alle ~10 Felder, Weg zwei breit |
| **Abschnitte** mit eigenem Charakter: Teich mit Steg, Grasfeld, Waldstück, Strand, Felsen | Abschnitte gras, wald, see, lichtung, felsen in wechselnder Reihenfolge |
| **Felsvorsprünge**: man springt hinunter, aber nicht hinauf (Einbahn-Abkürzung) | Neues Feld `j`, Sprung über zwei Felder mit Hüpfer |
| **Zäune** und Schilder gliedern offene Flächen | Neues Feld `z` (Holzzaun), Schild am Eingang |
| **Sackgassen** mit Fundstück hinter Bäumen | Fundstücke dort, wo viele Wände ringsum sind und der Weg weit weg ist |
| Trainer stehen **am Wegrand** und schauen auf den Weg | Trainer neben dem Weg, Blick auf den Weg, Sichtweite 3 |
| **Höhlen haben Stockwerke**: Leitern nach unten, Kammern, erhöhte Felskanten mit Licht oben und Schatten unten | Höhle mit 6 Kammern, Gänge, Leiter `v` in die Tiefe; Fels mit hellem Grat und Felswand |
| Ganz unten liegt **das Seltene** | Unten seltene Monster, Schatz und ein Einsiedler mit einer kleinen Geschichte |

Alle Karten entstehen aus Daten (`data/maps/wildnis.js`) und sind immer gleich (kein Zufall beim Spielen).
Nach jedem Bauschritt wird geprüft, dass jedes begehbare Feld erreichbar bleibt.


## Welt-Umbau: Smaragd-Aufbau, Platin-Optik (Runde 8)

Entscheidung: **Aufbau und Inhalt** der Welt nach Smaragd, **Grafik** in der feinen 2D-Pixeloptik der Platin-Edition
(nicht die 3D-Neuauflage). Angeschaut (nur studiert, nichts kopiert oder gespeichert): Lilycove, Fortree, Mossdeep, Sootopolis,
Canalave, Snowpoint, Celestic, Route 216, Sky Pillar, Sealed Chamber, Snowpoint Temple, Solaceon Ruins.

**Was die Städte so voll macht**
- 6 bis 10 Gebäude pro Stadt, und fast jedes hat eine Rolle: Kaufhaus mit mehreren Stockwerken, Museum mit Sammel-Auftrag,
  Gasthof/Motel, Hafen, Fanclub, Attacken-Lehrer und -Vergesser, Tauschpartner, „Hinterhaus“ (Haus mit zweitem Ausgang),
  Bibliothek mit Büchern über die Mythen der Region.
- Kleine Orte erzählen Geschichte: Schrein im Ortskern, Ruinen am Rand, Familie einer wichtigen Figur.

**Legenden-Orte**
- Tempel unter der Stadt mit mehreren Stockwerken und Eis-Rutsch-Rätseln, erst im Nachspiel offen.
- Versiegelte Kammer mit Inschrift in alter Schrift: Man muss die Schrift lesen und tun, was dort steht, dann öffnen sich
  andere Höhlen. Ruinen mit Schriftzeichen, deren Inschrift den Weg durch die Räume verrät.
- Ein Turm/Gipfel, auf dem das Legenden-Monster erscheint, wenn die Story so weit ist.

**Optik (Platin, Route 216 und Snowpoint)**
- Kleinere Felder: man sieht viel mehr Welt (DS: 16 x 12 Felder). Bei uns jetzt etwa 15 Felder im Hochformat.
- Bäume sind größer als ein Feld, die Krone ragt nach oben, Reihen überlappen sich: Wald wirkt wie ein Teppich, nicht wie Kacheln.
- Hänge als viele schmale Stufen mit dunkler Kante, dazwischen Holztreppen.
- Rasthaus mit Schneedach am Routenrand, daneben ein Grasfeld.
- Tiefschnee als heller Pfad, auf dem man langsamer geht.
- Weiche Farben, Schatten unter allem, keine harten Muster (kein Schachbrett im Boden).
- Am Kartenrand geht die Landschaft weiter, es gibt keinen schwarzen Rand.

**Was wir NICHT übernehmen:** Kacheln, Stadtpläne, Gebäude-Grafiken, Namen und die Legenden-Geschichte. Alles wird selbst gezeichnet
und neu angeordnet. Die Monster (auch den Monstergott) entwirfst du selbst.
