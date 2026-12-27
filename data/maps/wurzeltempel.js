// Wurzeltempel: der erste Dungeon (Abenteuer-Modus, siehe docs/minish-cap-analyse.md). Eigener Entwurf.
// Eingang: Route 2, hinter dem schmalen Pfad im Norden (wird in data/maps/index.js eingesetzt, DUNGEONS).
//
// Ablauf:
//   Eingangshalle (unten Mitte) -> links Eisraum: auf dem Eis zur Truhe rutschen = Schlüssel 1
//   -> rechts die verschlossene Tür (Schlüssel 1) -> Schalterraum: Bodenschalter öffnet das Gitter in der Eingangshalle,
//      Truhe = Schlüssel 2
//   -> Flammenhalle (Mitte): im richtigen Takt durch die Flammenreihen, große Truhe = Laterne
//   -> verschlossene Tür (Schlüssel 2) -> Bossraum. Nach dem Sieg öffnet sich oben der Ausgang.
// Der Boss ist ein PLATZHALTER (großer Schatten), bis der Nutzer ihn gestaltet.
// Felder: ^ Fels  k Boden  q Säule  4 Eis  9 Flammen  ! Truhe  + verschlossene Tür  3 Gitter (Schalter)  A Ein-/Ausgang

export default {
  id: 'wurzeltempel',
  name: 'Wurzeltempel',
  dungeon: true,
  indoor: true,                                       // drinnen: kein Wetter, keine Schmetterlinge
  respawn: null,
  wiederbeginn: { x: 14, y: 24, dir: 'up' },       // alle Herzen weg: hier geht es weiter (statt im Pflegehaus)
  hazard: 'fire',
  gateStyle: 'gitter',                                // Gitter (Feld 3) als Eisenstäbe zeichnen
  rows: [
    '^^^^^^^^^^^^^^A^^^^^^^^^^^^^^',
    '^^^^^^^^kkkkkkkkkkkkk^^^^^^^^',
    '^^^^^^^^kkqkkkkkkkqkk^^^^^^^^',
    '^^^^^^^^kkkkkkkkkkkkk^^^^^^^^',
    '^^^^^^^^kkkkkkkkkkkkk^^^^^^^^',
    '^^^^^^^^kkqkkkkkkkqkk^^^^^^^^',
    '^^^^^^^^kkkkkkkkkkkkk^^^^^^^^',
    '^^^^^^^^^^^^^^+^^^^^^^^^^^^^^',
    '^4444!4^kkkkkkkkkkkkk^kkkkkk^',
    '^444444^kk!kkkkkkkkkk^kkkkkk^',
    '^444444^kkkkkkkkkkkkk^kqkkqk^',
    '^444444^9999999999999^kkkkkk^',
    '^444444^kkkkkkkkkkkkk^kkkkkk^',
    '^444444^9999999999999^kkkk!k^',
    '^4q4444^kkkkkkkkkkkkk^kkkkkk^',
    '^q44q4q^kkkkkkkkkkkkk^kkkkkk^',
    '^44q444^^^^^^^3^^^^^^^kkkkkk^',
    '^444444^kkkkkkkkkkkkk^kkkkkk^',
    '^4q44q4^kkkkkkkkkkkkk^kkkkkk^',
    '^kkkkkk^kkqkkkkkkkqkk^kkkkkk^',
    '^kkkkkkkkkkkkkkkkkkkk+kkkkkk^',
    '^kkkkkk^kkkkkkkkkkkkk^kkkkkk^',
    '^kkkkkk^kkkkkkkkkkkkk^kkkkkk^',
    '^kkkkkk^kkqkkkkkkkqkk^kkkkkk^',
    '^kkkkkk^kkkkkkkkkkkkk^kkkkkk^',
    '^^^^^^^^^^^^^^A^^^^^^^^^^^^^^',
  ],
  warps: {},                                          // die Wege zurück setzt data/maps/index.js (DUNGEONS), passend zum Eingang
  ausgaenge: ['14,25', '14,0'],                       // Eingang unten, Ausgang oben (erst nach dem Boss offen)
  eingang: { map: 'route2', x: 53, y: 1, ankunft: { x: 14, y: 24, dir: 'up' } },
  interact: {
    '5,8': { truhe: { id: 'wurzel_truhe1', inhalt: 'schluessel', dungeon: 'wurzeltempel' } },
    '26,13': { truhe: { id: 'wurzel_truhe2', inhalt: 'schluessel', dungeon: 'wurzeltempel' } },
    '10,9': { truhe: { id: 'wurzel_laterne', inhalt: 'laterne', gross: true } },
    '21,20': { tuer: { flag: 'wurzel_tuer1', dungeon: 'wurzeltempel' } },
    '14,7': { tuer: { flag: 'wurzel_tuer2', dungeon: 'wurzeltempel' } },
  },
  gates: {
    '21,20': { requires: { flag: 'wurzel_tuer1' }, open: 'k' },
    '14,7': { requires: { flag: 'wurzel_tuer2' }, open: 'k' },
    '14,16': { requires: { flag: 'wurzel_schalter' }, open: 'k' },
    '14,0': { requires: { not: { flag: 'wurzel_boss' } }, open: '^' },   // Ausgang: Fels davor, solange der Boss lebt
  },
  plates: {
    '26,22': { flag: 'wurzel_schalter', text: 'Klick! In der Eingangshalle hebt sich ein Gitter.' },
  },
  gegner: [[11, 21, 'schatten'], [17, 21, 'hopser'], [23, 16, 'hopser'], [26, 18, 'spucker'], [16, 14, 'spucker'], [12, 9, 'schatten']],   // [x, y, Art] (src/abenteuer/abenteuer.js, GEGNER_ARTEN)
  boss: { x: 14, y: 3, flag: 'wurzel_boss' },
  npcs: [],
  events: [
    { id: 'wurzeltempel_ankunft', area: { x: 13, y: 23, w: 3, h: 2 }, lines: ['Alte Wurzeln haben sich durch die Mauern gegraben.', 'Irgendwo hier unten soll eine Laterne liegen, die nie erlischt.'] },
  ],
};
