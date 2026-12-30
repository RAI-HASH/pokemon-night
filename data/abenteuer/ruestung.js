// Rüstungsteile aus dem Dungeon der zehn Kammern. Man trägt je Platz eines (Kopf, Brust, Amulett).
// Angelegt im Pausemenü unter „Ausrüstung“ (src/abenteuer/ruestung.js). Wirkung in src/abenteuer/abenteuer.js.
//
//   platz     'kopf' | 'brust' | 'amulett'
//   selten    4 = episch, 5 = legendär, 6 = exotisch (wie bei den Waffen)
//   herzen    mehr Herzen (in halben Herzen: 2 = ein ganzes Herz)
//   schutz    Chance, dass ein Treffer gar nichts macht (0..1)
//   tempo     schneller laufen (0.1 = 10 %)
//   gier      mehr und wertvollere Münzen (zählt mit der Waffe zusammen)
//   heil      alle so viele Sekunden heilt ein halbes Herz
//   dornen    wer dich berührt, bekommt so viel Schaden zurück
//   staerke   zusätzlicher Schaden pro Treffer

export const RUESTUNG = {
  // ---- Kopf ----
  knochenhaube: { name: 'Knochenhaube', platz: 'kopf', selten: 4, herzen: 2, text: '+1 Herz' },
  daemonenhoerner: { name: 'Dämonenhörner', platz: 'kopf', selten: 5, staerke: 1, schutz: 0.08, text: '+1 Schaden, manchmal kein Treffer' },
  krone_der_kammern: { name: 'Krone der Kammern', platz: 'kopf', selten: 6, herzen: 4, gier: 0.5, staerke: 1, text: '+2 Herzen, +1 Schaden, viel mehr Münzen' },
  // ---- Brust ----
  runenpanzer: { name: 'Runenpanzer', platz: 'brust', selten: 4, herzen: 2, schutz: 0.08, text: '+1 Herz, manchmal kein Treffer' },
  dornenruestung: { name: 'Dornenrüstung', platz: 'brust', selten: 5, herzen: 2, dornen: 2, text: '+1 Herz, Gegner verletzen sich an dir' },
  schattenmantel: { name: 'Schattenmantel', platz: 'brust', selten: 5, tempo: 0.15, schutz: 0.15, text: 'schneller, oft kein Treffer' },
  hoellenplatte: { name: 'Höllenplatte', platz: 'brust', selten: 6, herzen: 6, dornen: 3, schutz: 0.1, text: '+3 Herzen, Dornen, manchmal kein Treffer' },
  // ---- Amulett ----
  goldenes_auge: { name: 'Goldenes Auge', platz: 'amulett', selten: 4, gier: 0.5, text: 'viel mehr Münzen' },
  lebensstein: { name: 'Lebensstein', platz: 'amulett', selten: 5, heil: 12, text: 'heilt langsam von selbst' },
  sturmfeder: { name: 'Sturmfeder', platz: 'amulett', selten: 5, tempo: 0.2, text: 'viel schneller laufen' },
  herz_des_fuersten: { name: 'Herz des Fürsten', platz: 'amulett', selten: 6, heil: 10, staerke: 2, herzen: 2, text: 'heilt schnell, +2 Schaden, +1 Herz' },
};

export const PLAETZE = { kopf: 'Kopf', brust: 'Brust', amulett: 'Amulett' };
