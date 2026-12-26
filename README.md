# Pokémon Night

Eigenes Monster-Sammelspiel im GBA-Pixel-Look als Webspiel fürs iPhone.
Eigene Monster, eigene Story.

## Steuerung

| Touch | Tastatur (zum Testen am PC) |
|---|---|
| Steuerkreuz unten links | Pfeiltasten oder WASD |
| A (interagieren) | Leertaste oder J |
| B (gehalten = rennen) | Shift oder K |
| START (Pause-Menü) | Enter oder Esc |

Hochformat ist das Hauptlayout, Querformat funktioniert auch.
Der Spielstand wird automatisch gespeichert (beim Verlassen der App und alle 5 Sekunden).

## Spielablauf (aktueller Stand)

1. Im Startdorf stehen drei Podeste: Feuer, Wasser, Pflanze. Mit A nimmst du dein erstes Monster (endgültig!) und bekommst 5 Fangsteine, 2 Heiltränke und 300 Münzen.
2. Im hohen Gras, im Flüsterwald und in der Kristallhöhle tauchen wilde Monster auf.
3. Im Kampf: **Kampf** (Attacke wählen, jede hat PP), **Beutel** (Tränke, Fangsteine), **Team** (Monster wechseln, kostet einen Zug) oder **Flucht**. Wird dein Monster besiegt, wählst du ein neues.
4. Siegen gibt Erfahrung, Level-Aufstiege und Münzen. Verlierst du, wirst du im Pflegehaus gesund gepflegt.
5. **Pflegehaus (grünes Dach):** Sprich mit der Schwester an der Theke. Die Bälle kommen ins Gerät, es piept dreimal, nach etwa 3 Sekunden sind KP **und** alle Attacken (PP) voll.
6. **Laden (blaues Dach):** Tränke und Fangsteine kaufen. Mit links/rechts stellst du die Menge ein.
7. **Fusions-Altar** (tief in der Kristallhöhle, Tipp von der Oma im Wohnhaus): zwei Monster aus dem Team verschmelzen dauerhaft zu einem neuen Wesen. Fusions-Monster kann man erneut fusionieren, bei Stufe 3 ist Schluss (Endstufe).
8. **Trainer:** Sie sehen dich, wenn du in ihre Blickrichtung läufst (oder sprich sie mit A an). Gegen Trainer kann man nicht fliehen und ihre Monster nicht fangen. Sieg bringt Münzen.
9. **Kristallstadt** (Südausgang des Dorfs): zwei Trainer auf der Route, dann die erste **Arena** (violettes Dach). Arenaleiterin Kira gibt das Blatt-Siegel (Orden 1 von 10).
10. **Attacken lernen:** Jedes Monster hat bis zu 4 Attacken und lernt neue beim Level-Aufstieg. Sind schon 4 da, wählst du, welche vergessen wird (oder „Nicht lernen“). Manche Attacken können danebengehen.
11. **14 Monster, 8 Typen:** Neben den vier ersten gibt es Elektro-, Gestein-, Flug- und Geist-Monster (Liste in `docs/monsterliste.md`).
14. **Monster-Generator:** Aus kurzen Beschreibungen (`data/monsters/lines.js`) entstehen weitere Monster mit Aussehen, Werten und Entwicklungen (3 Wesensarten, Varianten wie „Der Anker“). Details in `docs/monster-system.md`. Gezeichnet wird jetzt scharf und fein statt grobpixelig.
15. **Erwachsenen-Stil:** Kreaturen-Baukasten (Röhren, Hörner, Krallen, Raubtier-Augen, Randlicht) und drei Entwicklungsreihen mit je drei Stufen, Pokédex-Einträge mit Grund fürs Design (`docs/art-direktion.md`).
16. **Kampf-Redesign:** Große Monster auf Standflächen vor Hintergründen je nach Ort (Wiese, Abend, Wald, Höhle, Arena), dunkle Anzeigen mit Typ-Streifen, Level-Plakette und farbigem KP-Balken, vier Menü-Knöpfe mit Symbolen, Attacken als Karten mit Typ, PP und „stark/schwach“-Hinweis. Animationen: Auftritt, Treffer-Wackeln, Abtauchen beim K.o., Fangstein mit Wackeln. Läuft hochkant und quer. Gemeinsames Design der Menüs in `src/ui/theme.js`.
17. **Welt-Netz, Abschnitt A (Sperren und Fähigkeiten):** Kristallstadt ist jetzt eine richtige Stadt (Pflegehaus, Laden, Arena). Im Westen steht ein **Wächter**, der nur Trainer mit Orden durchlässt. Kira gibt nach dem Sieg die **Sichel**: Damit kommst du durch dichte **Büsche** (Route 2, versteckte Nische im Flüsterwald mit Fundstücken). Neue Sperr-Felder: Busch, Felsbrocken, Felswand, Wasserweg, Lava (jeweils mit eigener Fähigkeit, siehe `data/world/abilities.js`). Dazu: Fundstücke am Boden, Türen mit Bedingung (Einbahn-Türen), Aufwachen im zuletzt benutzten Pflegehaus und der Pause-Punkt **Fähigkeiten**. `tests/welt.test.js` spielt die Welt am Computer durch (alle Karten erreichbar, Sperren lösbar, keine Sackgasse).
18. **Welt-Netz, Abschnitt B (Route 2 und Salzbucht):** Route 2 führt jetzt nach Westen in die Hafenstadt **Salzbucht** (Pflegehaus, Laden, Strand, Steg). Der **Hafenmeister** am Steg braucht einen **Kristallkern**: Der liegt zurück in der **Kristallhöhle** hinter einem Busch (Sichel!). Erst wenn du ihm den Kern gebracht hast, öffnet die **Wasser-Arena** (Wächter weg). Leiterin Meeri gibt das **Wellen-Siegel** und das **Floß**: Damit erreichst du die Insel mit Fundstück. Der Kern gibt außerdem den **Leuchtkristall**. Neue Trainer und Monster-Begegnungen (auch die neuen Tiere). Aufträge laufen über Figuren mit `quest` in der Karte.
19. **Welt-Netz, Abschnitt C (Floßroute, Voltburg, Felsheim):** Von Salzbucht legt das **Floß** vom Steg im Süden ab (Floßroute: nur Wasserweg, Inseln, Angler). Es führt in die Hub-Stadt **Voltburg** mit Pflegehaus, Laden, **Kraftwerk** und **Elektro-Arena** (Funka, Funken-Siegel). Das Kraftwerk steht still: Der Techniker braucht ein **Dynamo-Teil** aus dem **Bergwerk** in **Felsheim** (Route 3 nach Westen). Das Bergwerk ist stockdunkel und geht nur mit dem **Leuchtkristall** (aus der Kristallhöhle). Dort wartet auch die **Gestein-Arena** (Granit, Fels-Siegel, gibt den **Kraftring**). Sobald das Kraftwerk läuft, öffnen sich Arena und Brücke in Voltburg.
20. **Welt-Netz, Abschnitt D (Windkamm und Schnellreise):** Mit dem Kraftring von Granit schiebst du in Voltburg den Felsbrocken im Norden weg. Dahinter liegt **Route 4** (Bergpfad mit Nische hinter Felsbrocken und Busch) und die Klippenstadt **Windkamm** mit Pflegehaus, Laden, **Flugschule** und der **Flug-Arena** (Böe, Wind-Siegel, gibt den **Flügelpass**). Mit dem Pass erscheint im Pause-Menü **Reisen**: Du fliegst in jede Stadt, in der du schon warst (Karten mit `fly`-Punkt, Merker `flags.visited`).
21. **Welt-Netz, Abschnitt E und F (der Rest der Welt):** Hinter der Ost-Brücke von Voltburg liegt die **Flussroute (Route 5)** und die Sumpfstadt **Nebelmoor** (Holzstege, Geist-Arena mit Irma). Der **Geisterturm** gibt den **Kletterhaken** (Felswand auf **Route 6** nach **Aschendorf**: Vulkandorf, Schmiede, Feuer-Arena mit Ascan, **Aschenschuhe** für Lava). Mit dem Glut-Siegel fährt die Fähre ab Salzbucht nach **Perlinsel** (Normal-Arena mit Perla, **Taucherglocke**, Tiefwasser-Insel mit Ruinenschlüssel I und Fusions-Altar). Hinter den Felswänden von Windkamm liegen der **Frostpfad** nach **Frostzinne** (Eis-Arena mit Frida, Ruinenschlüssel II) und die **Windkamm-Ruine** (Hüter Kael, Ruinenschlüssel III). Mit allen drei Schlüsseln öffnet sich das Tor nach **Aeternum** (Ruinenstadt, Nacht-Arena mit Nox, Fusions-Altar). Danach führt der **Nachtgipfel** über ein Lavafeld zur **Liga**: vier Elite-Trainer in vier Hallen und Champion Aeon.
22. **Neue Typen Eis und Nacht:** Typentabelle, Attacken und sieben neue Monster (Frostel, Raureif, Gletscherrind, Eishai, Finsterhirsch, Schattenfalke, Sternenwisch). Nachtfang ist jetzt Nacht-Typ.
23. **Welt-Galerie:** `tools/welt-galerie.html` zeigt alle Außenkarten, Türen (gelb) und Figuren. Öffnen mit dem Entwicklungs-Server (`http://localhost:8080/tools/welt-galerie.html`).
24. **Hauptgeschichte:** Rivalin **Rhea** (fünf Kämpfe, wählt immer das Monster, das gegen deins gewinnt) und der **Zirkel der Letzten Nacht** mit Zirklern, drei Schleiern und **Magister Vael** als Endgegner vor der Liga. Szenen mit Namensschild über der Textbox. Details: `docs/story.md`.
25. **Vergleich mit Smaragd:** `docs/smaragd-vergleich.md` (Aufbau-Rhythmus und was noch fehlt).
26. **Arena-Dreher:** Jede der zehn Arenen hat ein eigenes Rätsel (Hecken, Pegel-Schalter, Strom-Sperren, Steinschlag, Windbänder, Spukspiegel, Flammenreihen, Perlenvorhänge, Glatteis, Schattenwände) und zwei Trainer vor dem Leiter. Karten in `data/maps/arenen.js`, Regeln in `src/world/movement.js`, Beschreibung in `docs/arenen.md`.
27. **Kampf-Zustände:** Gift (1/8 KP pro Runde), Verbrennung (1/16 KP, schwächere Angriffe), Lähmung (halb so schnell, 25 % Aussetzer) und Schlaf (1–3 Runden). Attacken von Feuer, Pflanze, Nacht, Elektro, Eis und Geist können sie auslösen (10/20/30 % je nach Stärke). Daten: `data/moves/status.js`, Rechnung: `src/battle/battle-logic.js`. Heilmittel (Gegengift, Brandsalbe, Lockerpuder, Weckglocke, Hyperheiler) gibt es im Laden; das Pflegehaus heilt alles. Schlaf endet mit dem Kampf, Gift/Brand/Lähmung bleiben, bis man heilt.
28. **Monsterdex:** Pause-Menü → Monsterdex. Jede Art, die du im Kampf siehst, wird eingetragen (○), gefangene oder im Team/in der Box vorhandene zählen als gefangen (●). Die Seite zeigt Bild, Typ, Kategorie, Größe, Gewicht, Beschreibung und "Warum sieht es so aus?" sowie die Entwicklungs-Verwandten. Code: `src/systems/dex/dex.js`, `src/ui/dex-menu.js`; gespeichert in `flags.dex`.
29. **Entwicklungen:** Nach einem Kampf prüft das Spiel, ob ein Monster im Team das Entwicklungs-Level erreicht hat (`evolvesFrom.level` bei der Ziel-Art). Dann leuchtet es, wechselt die Gestalt, bekommt mehr KP und füllt freie Attacken-Plätze mit passenden Attacken der neuen Art. B bricht ab, beim nächsten Level wird es wieder angeboten. Fusionen entwickeln sich nicht. Daten gibt es für die drei Starter (Glimmo → Flammolch (Lv 16) → Magmador (Lv 36), Tropfi → Flutlachs → Tidenwal, Laubi → Sprossbock → Eichenkönig; Rheas Start-Monster entwickelt sich mit) sowie für Zunderfux, Klippkrab und Laternix. Die Starter-Stufen sind nur durch Entwicklung zu bekommen. Aussehen: `data/monsters/looks-starter.js` (baut auf dem Körper der Vorstufe auf).
30. **Tag und Nacht, Wetter, Beeren:** Die Tageszeit folgt der Uhr des Geräts (Morgen 5–8, Tag 8–18, Abend 18–21, Nacht 21–5 Uhr) und färbt die Außenwelt. Nachts tauchen zusätzliche wilde Monster auf (`when: 'nacht'`). Das Wetter (Regen, Nebel, Schnee) wird alle 20 Minuten aus Uhrzeit und Karten-Klima berechnet (`climate`: mild, nass, trocken, kalt). Im Kampf draußen verstärkt Regen Wasser (×1,3) und schwächt Feuer (×0,7), Schnee stärkt Eis, Nebel stärkt Geist und Nacht. Beerenbüsche (Feld `2`, A) tragen alle 30 Minuten wieder Beeren (Heil-, Saft-, Klarbeere). Daten: `data/maps/umwelt.js`; Code: `src/systems/zeit/`, `src/systems/beeren/`, `src/world/atmosphere.js`. Zum Testen am Laptop: in der Browser-Konsole `window.__game.zeit = { phase: 'nacht', weather: 'regen' }`.
31. **Status-Attacken:** Fünf Attacken richten keinen Schaden an (`power: 0`, `effect` in `data/moves/moves.js`): Schlafsang (Schlaf), Giftwolke, Donnerwelle (Lähmung), Glutschleier (Brand) und Erholung (heilt die Hälfte der Max-KP). Sie können danebengehen, wirken nicht bei schon vorhandenem Zustand oder bei geschützten Typen. Gezielter Schlaf hält 2–4 Runden. Wer sie lernt, steht in `data/monsters/status-attacken.js`. Die Gegner-KI setzt sie nur ein, wenn sie etwas bringen. Im Kampf-Menü zeigt die Plakette „Status“ statt „stark/schwach“.
32. **Fähigkeiten:** Jedes Monster hat eine passive Fähigkeit passend zu seinem Typ (`data/monsters/faehigkeiten.js`, Zuordnung `src/monsters/ability.js`; eine Art kann mit `ability: 'id'` eine eigene festlegen). Zehn Stück: Flammenhaut, Giftdorn, Statik (Berührung löst mit 30 % einen Zustand beim Angreifer aus), Dickfell (−15 % Schaden), Notkraft (+30 % bei wenig KP), Regenfreund (heilt im Regen), Windlauf (+15 % Tempo), Frostpanzer (kein Brand, weniger Feuer-Schaden), Spukschleier (kein Schlaf), Schattenhaut (10 % Ausweichen). Im Monsterdex steht sie bei gefangenen Monstern.
33. **Gegenstände im Pausemenü:** Im Beutel wählt man mit A einen Heiltrank, eine Beere oder ein Zustands-Mittel und dann das Team-Monster (`src/systems/items/use-item.js`, Menü in `src/ui/pause.js`). Wirkungslose Einsätze (volle KP, falscher Zustand, besiegtes Monster) verbrauchen nichts. Unten im Beutel steht die Beschreibung des Gegenstands. In der Team-Liste sitzt die Zustands-Plakette jetzt neben dem Typ und liegt nicht mehr über dem KP-Balken.
34. **Kampfturm (Endgame):** In Aeternum (Gebäude rechts neben der Nacht-Arena) steht der Kampfturm. Erst nach dem Sieg über Champion Aeon darf man mit der Theke eine Serie starten: 5 Kämpfe am Stück gegen Turm-Kämpfer mit zufälligen Teams (3, ab Runde 4 vier Monster). Die Stärke folgt deinem besten Monster, zwischen den Kämpfen wird nicht geheilt. Am Ende gibt es Münzen, Hyperheiler und Kraftelixiere; die beste Serie und die gewonnenen Serien stehen in `flags.tower`. Code: `src/systems/kampfturm/kampfturm.js` (Logik), `game.js` (`_tower…`), Karte `data/maps/kampfturm.js`. Außerdem passt die Trainer-Plakette im Kampf ihre Schrift jetzt langen Namen an.
35. **Sandsturm und Aschefall:** Zwei weitere Wetter (`sand`, `asche`) mit eigener Zeichnung. Klima `sandig` (Felsheim, Route 3, Route 4) und `aschig` (Aschendorf, Route 6). Im Kampf: Sandsturm stärkt Gestein (×1,3) und schwächt Flug (×0,8); Aschefall stärkt Feuer (×1,2) und schwächt Pflanze (×0,8) und Wasser (×0,9). `docs/smaragd-vergleich.md` zeigt jetzt den Stand aller Bausteine.
36. **Safari-Zone:** Auf Perlinsel (Gebäude mit gelbem Dach neben dem Gras, Tür 24,4) liegt das Safari-Tor. Für 500 Münzen gibt es 20 Safari-Steine und 300 Schritte Zeit (`flags.safari`). Hinter dem Tor liegt die Zone mit drei Monstern, die es sonst nirgends gibt: Haselmon, Spuligel und Finsterhirsch (dazu Kolibrix, Sternenwisch, Schattenfalke). Ein Zähler zeigt Schritte und Steine. Bei 0 Schritten oder beim Verlassen endet die Safari, die Steine verfallen. Code: `src/systems/safari/safari.js`, `data/maps/safari.js`, Anbindung `game.js` (`_safari…`).
37. **Versteckte Fundstücke und Geheimbasis:** 27 unsichtbare Gegenstände liegen auf freiem Boden der Karten (Liste und Auswahl der Stelle in `data/maps/umwelt.js`, `HIDDEN_ITEMS`). In ihrer Nähe (3 Felder) glitzert es; mit A davor stehen hebt sie auf (`flags.taken`). Im Flüsterwald führt der hohle Baum (zweiter von unten in der Baumreihe, Hinweis von einer alten Frau) in die Geheimbasis (`data/maps/geheimbasis.js`): ein Heilgerät und ein PC (Box).
38. **Steinhändler:** In Kristallstadt (gelbes Dach neben dem Rathaus, Tür 19,4) verkauft der Steinhändler die Entwicklungs-Steine (siehe Punkt 39). Karte `data/maps/steinhaendler.js`. (Einen Wettbewerb gibt es bewusst nicht.)
39. **Stein-Entwicklungen:** Sechs Monster entwickeln sich nicht durch Level, sondern mit einem Stein: Zappel → Zapparo (Blitzstein), Quallo → Kronqual (Flutstein), Moosling → Moosbaron (Blattstein), Kiesel → Felsgigant (Erdstein), Schemi → Spukfürst (Mondstein), Pieps → Windpieper (Windstein). Die Steine gibt es beim Steinhändler in Kristallstadt (je 1500 Münzen). Im Beutel auf das Monster benutzen, dann läuft die Entwicklungs-Szene (ohne Abbrechen, der Stein ist verbraucht). Daten: `data/monsters/arten-stein.js` (`evolvesFrom: { id, stone }`), Aussehen `looks-stein.js` (aus den Vorstufen umgeformt), Pokédex `dex-stein.js`, Logik `stoneTarget` in `src/monsters/evolution.js`.
40. **Safari-Kampfmodus:** In der Safari-Zone wird nicht gekämpft: Das Menü heißt Stein / Köder / Wurf / Flucht. Köder beruhigt (Fangen schwerer, läuft seltener weg), Wurf macht nervös (Fangen leichter, läuft eher weg). Dein Monster wird nie getroffen, ohne Steine endet die Begegnung. Code: `Battle` (`safari`-Option, `safariBall/Bait/Rock/Run/Enemy`), Menü in `battle-view.js`.
41. **Acht weitere Level-Entwicklungen:** Fluffo → Wollmantel, Ampero → Gigavolt, Brockus → Monolith, Wolkina → Himmelhort, Nebuli → Nebelgeist, Kolibrix → Glitzerflug, Haselmon → Waldhüter, Tümpelo → Teichregent (Level 28 bis 34). Daten `arten-reife.js`, Aussehen `looks-reife.js`, Dex `dex-reife.js`.
43. **Balance-Feinschliff:** Nach einer Simulation der ganzen Story (Erfahrung entlang der Trainer, Stärke der Anführer-Teams nach Basiswerten) gab es vier Änderungen: (1) Erfahrung fürs Besiegen +40 % (`xpReward` teilt durch 5 statt 7), weil man sonst ab der Mitte 5 bis 10 Level hinter den Anführern lag; (2) Münzen für wilde Monster halbiert (Level × 10 statt × 20), weil man sie beliebig oft farmen kann; (3) zu schwache Anführer-Teams verstärkt (Granit, Boee, Perla, Frida, Sarik, Wella: schwache Vorstufen durch passende stärkere Arten ersetzt oder Level erhöht); (4) Rhea-Kämpfe 2 und 3 etwas leichter (Level 15 → 13 und 28 → 26). Alles ohne Test auf echten Spielern: Das ist eine Rechnung, kein Spielgefühl.
44. **Erfahrung fürs ganze Team:** Das kämpfende Monster bekommt wie bisher die volle Erfahrung, alle anderen **lebenden** Monster im Team die Hälfte (abgerundet, mindestens 1). Ohnmächtige gehen leer aus. Auf der Bank gibt es Level-Aufstiege mit Meldung; lernt ein Bank-Monster beim Aufstieg eine Attacke und kennt schon vier, erscheint direkt die Frage „Welche vergessen?“ für dieses Monster, danach geht der Kampf normal weiter. **Entwicklung mitten im Kampf:** Erreicht das kämpfende oder ein Bank-Monster das Entwicklungs-Level, läuft sofort die Entwicklungs-Animation (B bricht ab), danach geht der Kampf normal weiter (`maybeEvolve` in `src/battle/battle.js`, `startOne` in `src/ui/evolution-scene.js`, `_battleEvolve` in `src/core/game.js`). Ohne diese Szene (z. B. in Tests) bleibt die Entwicklung für nach dem Kampf. Code: `enemyFainted` in `src/battle/battle.js`, Tests in `tests/lernen.test.js`. Code: `src/monsters/evolution.js`, `src/ui/evolution-scene.js`.
45. **Nachspiel (Kapitel 2):** Nach dem Sieg über Champion Aeon gibt es mehr Story: Rhea fordert in Startdorf zum Rückkampf (Level 74 bis 76), Oda und Vael haben neue Texte, fünf Städte haben neue Stimmen, und am Nachtgipfel öffnet sich links vom Weg eine Tür zur **Schlafkammer** mit dem **Schlafenden** (optionaler Superboss, Level 82 bis 88, großer Preis). Story-Gegner ohne Orden können jetzt ein `gift` haben (einmalig beim ersten Sieg). Details und Ablauf: `docs/story.md`, Tests: `tests/nachspiel.test.js`.
46. **Nebenquests und Auftragsbuch:** Elf Figuren in Startdorf, Kristallstadt, Salzbucht, Voltburg, Felsheim, Windkamm, Aschendorf, Perlinsel und Aeternum geben 21 Aufgaben (Beeren sammeln, Monster fangen, Fusion zeigen, Dex füllen, Level erreichen, Kampfturm-Serien). Ketten laufen nacheinander (Elke: Dex 10/25/40/alle, Anja: Level 30/50/70/90, Hanne: drei Beeren, Kai: Turm). Belohnung: Münzen und Gegenstände (auch Steine und Goldsteine). Das **Auftragsbuch** steht im Pausemenü unter „Aufträge" (offen mit Fortschritt, erledigt mit ✔). Daten: `data/story/quests.js`, Logik: `src/systems/quests/quests.js`, Tests: `tests/quests.test.js`. Neue Aufgabe = ein Eintrag in `QUESTS` und eine Figur in `QUEST_GIVERS`. **Zweite Welle:** sieben weitere Figuren mit 26 Aufgaben (Stein-Entwicklungen bei Ole in Voltburg, starke Attacken bei Orlo, Level-Entwicklungen bei Rike in Windkamm, starkes Team bei Vera und Orden bei Fia in Kristallstadt, Zirkel-Jagd bei Berndt in Aschendorf, Typ-Archiv bei Lenz in Aeternum). Neue Arten von Aufgaben: `have`, `party`, `power`, `badges`, `defeat`, `typecaught`, `evolved` (Beschreibung im Kopf von `quests.js`).
47. **Team wechseln und Monster-Bericht:** Pausemenü → Team → A auf ein Monster → *Bericht* (Bild, Typ, Level, KP, Erfahrung bis zum nächsten Level, Angriff, Abwehr, Tempo, Fähigkeit, Attacken mit Stärke und PP; links/rechts blättert durch das Team) oder *Tauschen* (danach den Platz wählen, A tauscht; das erste lebende Monster kämpft zuerst). Code: `src/ui/monster-report.js`, `src/systems/team/team.js`, Tests: `tests/team.test.js`.
48. **Belebte Welt:** In Dörfern, Städten und auf Routen laufen Einwohner herum (`data/story/dorfleben.js` = Themen und Texte, `src/world/leben.js` + `platz.js` = freie Plätze, die nie einen Weg versperren). Dazu Schmetterlinge am Tag, Glühwürmchen nachts und ziehende Vögel (`src/world/ambient.js`). Zehn neue Figuren-Aussehen (Bauer, Fischer, Kind, Wanderer, Bäcker, Schmied, Gärtner, Dame, Matrose, Gelehrte). Der neue Wege-Test (`tests/wege.test.js`) prüft für jede Karte, dass alle Türen, Figuren und Schilder erreichbar sind.
12. **Box:** Am PC im Pflegehaus (links oben) öffnet sich die Box wie im Vorbild: Infofeld mit Monster-Daten, Reiter, Banner mit Box-Nummer und eine Wiese mit 30 Plätzen pro Box. Mit dem Steuerkreuz bewegst du den Zeiger, am Rand blätterst du zur nächsten Box, mit A wählst du: ins Team holen, in die Box lagern oder tauschen. Ein kampffähiges Monster bleibt immer im Team. Gefangene Monster landen bei vollem Team automatisch in der Box.
13. START-Menü: Team, Beutel, Speichern, Orden-Anzeige.

Team, Box, Beutel, Münzen und Fortschritt stehen im Spielstand und gehen nicht verloren.

## Tests

```bash
npm test
```

Prüft die Kampf-Rechnung und spielt Kämpfe durch (Wechsel, Beutel, PP, Fangen, Heilung). Läuft im Terminal, ohne Browser.

## Offline und Icon

- Offline-Modus: `public/sw.js` (Service Worker) speichert alle Spieldateien im Handy. Neue Dateien dort in `FILES` eintragen und `CACHE_VERSION` erhöhen.
- App-Icon: `python3 tools/make-icons.py` malt es und schreibt die PNGs nach `public/icons/`.

## Starten (am Laptop)

```bash
cd ~/Schreibtisch/Pokemon-Night
python3 -m http.server 8080
```

Dann im Browser `http://localhost:8080/public/index.html` öffnen.

## Ordner

| Ordner | Inhalt |
|---|---|
| `public/` | Startseite (`index.html`), Manifest, Service Worker – alles, was der Browser direkt lädt |
| `src/core/` | Spiel-Schleife, Eingabe (Touch), Speichern/Laden, Hilfsfunktionen |
| `src/scenes/` | Bildschirme: Titel, Menü, Overworld, Kampf, … |
| `src/world/` | Karte, Bewegung, NPCs, Fliegen, Tauchen |
| `src/battle/` | Kampfsystem |
| `src/monsters/` | Monster-Logik (Werte, Level, Entwicklung) |
| `src/systems/fusion/` | Dauerhafte Fusion zweier Monster |
| `src/systems/crafting/` | Crafting-System |
| `src/systems/progress/` | Orden, Arenen, Liga, Story-Fortschritt |
| `src/ui/` | Menüs, Textboxen, HUD |
| `data/` | Reine Spieldaten (Monster, Attacken, Typen, Items, Karten, Story, Arenen) |
| `assets/` | Grafiken, Tilesets, Schriften, Musik, Soundeffekte |
| `docs/` | Spielidee, Story, Monsterliste, Smaragd-Analyse, Fusions-Konzept, Monster-System, Welt-Layout (Karten-Netz mit Sperren und Rückwegen) |
| `tools/` | Hilfsskripte (z. B. Sprites bauen) |
| `tests/` | Tests |

Grundregel: **Daten** (`data/`) und **Logik** (`src/`) bleiben getrennt.
