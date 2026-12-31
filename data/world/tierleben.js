// Tierleben in der Welt: wie viele Tiere wo leben. Nur Zierde, keine Kollision. Nur Daten.
// Wie sie leben und aussehen: src/world/tierleben.js.
//
//   tauben   picken auf Wegen und Plätzen in Städten und Dörfern, fliegen auf, wenn man kommt
//   katzen   sitzen auf Wegen in Städten, peitschen mit dem Schwanz, springen weg
//   hasen    hoppeln auf Wiesen draußen, flüchten ins Gras
//   enten    schwimmen mit ihren Küken am Ufer
//   fische   springen ab und zu aus dem Wasser
//   blaetter fallen von Laubbäumen (nicht im Schnee)
//   eulen    sitzen nachts in Bäumen, die Augen leuchten und blinzeln
//   schneehasen  weiße Hasen im Schnee
//   froesche     quaken im Moor (Kehlblase), springen weg
//   irrlichter   schweben nachts über dem Moor
//   krabben      laufen seitwärts am Strand (Sand am Wasser)
//   glut         Funken steigen aus der Asche
//   fledermaeuse flattern in Höhlen (nurHoehle)

export const TIERLEBEN = {
  tauben: { max: 5, jeFelder: 26, schwarm: [3, 5], felder: ['path', 'steinweg', 'ziegelweg', 'kiesweg', 'pflaster', 'sandboden'], nurStadt: true },
  katzen: { max: 3, jeFelder: 45, felder: ['path', 'steinweg', 'ziegelweg', 'kiesweg', 'pflaster'], nurStadt: true },
  hasen: { max: 6, jeFelder: 40, felder: ['grass', 'flower', 'forestFloor'], nurWildnis: true },
  enten: { max: 3, jeFelder: 14, felder: ['water'], ufer: true },
  fische: { max: 5, jeFelder: 10, felder: ['water', 'deepwater'] },
  blaetter: { max: 14, jeFelder: 6, felder: ['tree'] },
  eulen: { max: 3, jeFelder: 20, felder: ['tree', 'pine'] },
  schneehasen: { max: 5, jeFelder: 40, felder: ['snow', 'deepSnow'], nurWildnis: true },
  froesche: { max: 6, jeFelder: 18, felder: ['moor'] },
  irrlichter: { max: 5, jeFelder: 25, felder: ['moor'] },
  krabben: { max: 4, jeFelder: 6, felder: ['sand'], nahe: ['water', 'deepwater'], minWasser: 90 },   // nur an der Küste, nicht am Dorfteich
  glut: { max: 8, jeFelder: 20, felder: ['ash'] },
  fledermaeuse: { max: 4, jeFelder: 50, felder: ['caveFloor', 'dgBoden'], nurHoehle: true },
};

/** Ab so viel Abstand (Felder) erschrecken Tauben, Katzen und Hasen. */
export const SCHRECK_ABSTAND = 1.8;
/** Nach so vielen Sekunden sind sie wieder da. */
export const WIEDER_DA = 12;
