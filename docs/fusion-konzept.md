# Fusion: Konzept und Stand

**Eingebaut:** Altar in der Kristallhöhle, Menü, 3 Stufen, einzigartiges Aussehen, Tests in `tests/fusion.test.js`.
Code: `src/systems/fusion/fusion.js` (Logik), `src/ui/fusion-menu.js` (Menü). Fusions-Monster tragen ihre Art-Daten selbst im Spielstand (`custom`).
Annahmen, die ich getroffen habe (gern ändern): Altar in der Höhle, Eltern verschwinden für immer, jeder Typ mit jedem, Typ vom ersten gewählten Monster.

Dein Wunsch, hier festgehalten, damit er nicht verloren geht:

- Zwei Monster werden zu einem **neuen Wesen** verschmolzen.
- Ein Fusions-Monster kann **wieder** fusioniert werden.
- **Maximal 3 Stufen:**
  - Stufe 1 = zwei normale Monster
  - Stufe 2 = ein Fusions-Monster (Stufe 1) mit einem weiteren Monster
  - Stufe 3 = **Endstufe**, kann nicht mehr fusioniert werden
- Jedes Ergebnis ist **einzigartig**: zwei Monster sehen nie gleich aus.

## Idee zur Umsetzung

**Daten:** Ein Monster bekommt zusätzlich `fusion: { level: 0..3, parents: [A, B] }`.
Stufe 0 = normales Monster. Ab Stufe 3 sperrt das Spiel die Fusion.

**Aussehen:** Das Aussehen ist schon jetzt eine Liste von Teilen (`data/monsters/looks.js`). Die Fusion
mischt diese Listen: z. B. Kopf und Gesicht von A, Körper und Bauch von B, Schwanz von A, Ohren von B,
dazu eine Mischfarbe. Wenige Teile werden zufällig verändert. Ein Zufallswert aus den beiden Eltern-IDs
(fester „Seed“) sorgt dafür, dass dieselben zwei Eltern immer dasselbe Kind ergeben, aber verschiedene
Eltern fast sicher ein anderes. `drawMonster` kann schon ein Aussehen direkt entgegennehmen (nicht nur eine Art-ID).

**Werte:** Grundwerte aus dem Mittel beider Eltern plus ein Bonus pro Stufe. Typ = Typ von A, bei
Stufe 2 und 3 ein zweiter Typ. Attacken: je eine von jedem Elternteil plus eine neue.

**Ablauf im Spiel:** Eine Station (z. B. ein Kristall-Altar in den Ruinen) mit Menü: erstes Monster wählen,
zweites wählen, Vorschau, bestätigen. Die Eltern verschwinden dauerhaft (Warnung davor!), das Kind
bekommt Level = Durchschnitt.

**Offene Fragen an dich:**
1. Wo findet die Fusion statt (Altar, Labor, Mensch/NPC)?
2. Sollen die Eltern ganz verschwinden oder in einem Kristall „schlafen“?
3. Dürfen Monster beliebiger Typen fusioniert werden?
