# Aufgabenliste: Spiel fertigstellen (Runde 4)

Auftrag vom Nutzer: Mehr Story in den Dörfern, dann alles abarbeiten, bis das Spiel rund ist. 50 Aufgaben, der Reihe nach.
`[x]` = erledigt und getestet. Die Monster-Designs macht der Nutzer selbst, daran wird nichts gemacht.

## A. Menü passt auf jeden Bildschirm
1. [x] Pausemenü schrumpft die Zeilen, wenn der Bildschirm zu niedrig ist (Querformat: 9 Einträge passen sonst nicht)
2. [x] Plaketten (Zeit, Münzen, Orden) bleiben lesbar und überlappen keine Zeile
3. [x] Test: Menühöhe ≤ Bildschirmhöhe in Hochformat, Querformat und auf kleinem Handy

## B. Ortsname beim Betreten
4. [x] Banner mit dem Ortsnamen beim Betreten eines Ortes (Dorf, Stadt, Route, Höhle)
5. [x] „Neu entdeckt!" beim allerersten Besuch
6. [x] Kein Banner in Häusern, im Kampf oder beim Hin- und Herlaufen auf derselben Karte
7. [x] Test der Banner-Logik (reine Funktion)

## C. Dorf-Chroniken (Geschichten der 30 Dörfer)
8. [x] Chronik-Texte für alle 30 Dörfer (je drei Kapitel plus ein Satz fürs Nachspiel)
9. [x] Chronist-Figur in jedem Dorf auf einem freien Platz
10. [x] Kapitel schalten sich nacheinander frei (Besuch → Aufgaben erledigt → Dorf-Trainer besiegt)
11. [x] Nach dem letzten Kapitel ein einmaliges Geschenk
12. [x] Nach dem Sieg über Champion Aeon erzählt jeder Chronist, wie sich sein Dorf verändert hat
13. [x] Test: jedes Dorf hat Chronik, Figur, Geschenk; Kette lässt sich komplett durchspielen

## D. Geschichten der fünf neuen Städte
14. [x] Stadtchroniken mit vier Kapiteln für Sonnental, Muschelwall, Eisenau, Hochwind, Schneeglanz
15. [x] Je ein Wahrzeichen (Schild mit Geschichte) pro Stadt
16. [x] Größere Geschenke für die Städte (Steine, Heilmittel)
17. [x] Test: Stadtchroniken vollständig und durchspielbar

## E. Weltkarte wird zum Fortschrittsbuch
18. [x] Weltkarte zeigt je Ort: Aufgaben x/y, Chronik x/n, Trainer besiegt
19. [x] Goldener Stern an Orten, die komplett erledigt sind
20. [x] Zähler „Orte komplett" auf der Karte
21. [x] Neue Aufgabenart `visited` (so viele Orte besucht)
22. [x] Entdecker-Aufgaben in fünf Stufen (10, 20, 35, 50, alle Orte), Auftraggeberin in Startdorf
23. [x] Test: Fortschritt und Stern stimmen, Entdecker-Aufgaben erfüllbar

## F. Lebendigere Orte
24. [x] Einwohner sagen nachts andere Sätze als tagsüber
25. [x] Nachttexte für alle Themen (Land, Stadt, Küste, Strom, Fels, Wind, Moor, Asche, Frost, Gipfel)
26. [x] Test: Tag/Nacht-Auswahl funktioniert, jedes Thema hat Nachttexte

## G. Balance der neuen Orte
27. [x] Test: Trainerstufe jedes neuen Ortes passt zu den wilden Monstern der Eltern-Karte
28. [x] Test: Geld-Belohnungen der Aufgaben steigen mit der Stufe und sprengen die Wirtschaft nicht
29. [x] Ausreißer korrigieren, falls die Tests welche finden

## H. Offline und alte Spielstände
30. [x] Test: Jede Datei, die das Spiel lädt, steht in `public/sw.js` (Import-Kette wird gelesen)
31. [x] Test: Spielstand aus einer früheren Version (ohne neue Merker) startet und wird ergänzt
32. [x] Test: `CACHE_VERSION` ist eine ganze Zahl und größer als in der letzten Runde

## I. Texte aufräumen
33. [x] Test: Keine leeren oder kaputten Texte (undefined, Doppelpunkte, doppelte Leerzeichen) in Karten, Figuren, Aufgaben
34. [x] Test: Dialogzeilen sind nicht zu lang für das Textfeld
35. [x] Gefundene Texte korrigieren

## J. Durchspiel-Tests
36. [x] Test: Spaziergang über die ganze Weltkarte von Startdorf aus mit allen Fähigkeiten
37. [x] Test: Jeder Ort lässt sich auf „komplett" bringen (Aufgaben + Chronik + Trainer)
38. [x] Test: Spielstand speichern und laden behält Chronik, besuchte Orte und Aufgaben

## K. Abschluss
39. [x] Browser-Prüfung: Banner, Chronist, Karte mit Fortschritt (Hochformat und Querformat)
40. [x] `docs/story.md`: Abschnitt „Dörfer und Städte"
41. [x] `docs/welt-layout.md`: neue Orte, Weltkarte
42. [x] README: Punkte 52 bis 55
43. [x] `public/sw.js`: neue Dateien eintragen, `CACHE_VERSION` erhöhen
44. [x] Alle Tests grün
45. [x] Veröffentlichung nach `main` und Pages-Check
46. [x] Browser-Gegenprobe auf der veröffentlichten Seite
47. [x] Offene Punkte ehrlich aufschreiben (was nur ein echtes iPhone zeigen kann)
48. [x] Test-Server stoppen (nur der eigene, per PID)
49. [x] Aufgabenliste abhaken
50. [x] Abschlussbericht

## Stand und offene Punkte (ehrlich)

- Alle 50 Aufgaben sind erledigt. 877 Tests laufen grün, die Seite ist veröffentlicht (Cache-Version 55).
- Aufgabe 29 (Ausreißer korrigieren): Die Balance-Tests fanden keine Ausreißer, es musste nichts geändert werden.
- Was nur ein echtes iPhone zeigen kann: Spielgefühl der Steuerung, Lesbarkeit der kleinen Schrift auf der Weltkarte, ob der Offline-Modus
  im Safari sauber startet (im Browser-Fenster der Entwicklung meldet die Service-Worker-Anmeldung einen Fehler, die Dateien selbst laden).
- Nicht gebaut: Wegweiser-Schilder an den Routen, wandernde Einwohner im Nachtgipfel (zu wenig Platz), Monster-Designs (macht der Nutzer selbst).

