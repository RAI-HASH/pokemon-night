// Welche Arten zusätzlich eine Status-Attacke lernen: Art -> [Level, Attacke].
// (Die Attacken selbst stehen in data/moves/moves.js unter STATUS_MOVES.)

export const STATUS_LEARN = {
  // Schlummerlied (Schlaf)
  nebuli: [10, 'schlummerlied'], schemi: [10, 'schlummerlied'], laternix: [16, 'schlummerlied'], sternenwisch: [16, 'schlummerlied'],
  irrlichtwaechter: [24, 'schlummerlied'], seelenhirte: [24, 'schlummerlied'],
  // Giftwolke (Gift)
  rankviper: [12, 'giftwolke'], tuempelo: [12, 'giftwolke'], distax: [16, 'giftwolke'], moosling: [10, 'giftwolke'], nachtfang: [16, 'giftwolke'],
  // Donnerwelle (Lähmung)
  zappel: [10, 'donnerwelle'], ampero: [14, 'donnerwelle'], funkwurm: [16, 'donnerwelle'], donnerwyrm: [24, 'donnerwelle'],
  // Glutschleier (Verbrennung)
  zunderfux: [10, 'glutschleier'], brandjaeger: [20, 'glutschleier'], glutalpha: [24, 'glutschleier'],
  // Erholung (heilt die Hälfte der Max-KP)
  kuhloss: [14, 'erholung'], granitkoloss: [20, 'erholung'], gletscherrind: [20, 'erholung'], kiesel: [16, 'erholung'],
};
