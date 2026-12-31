// Dungeon der zehn Kammern: Eingang ist das Dungeonportal im Heimatdorf (frei verschiebbar, data/dorf/bauplaene.js).
// Eigener Entwurf. Ablauf (Logik: src/abenteuer/dungeon.js):
//   Vorraum: Lagertruhe (Sachen ablegen und holen), Heilbrunnen, hier wacht man auf, wenn alle Herzen weg sind.
//   Kammer 1 bis 10, von unten nach oben: alle Gegner besiegt = das Dämonentor oben öffnet sich und daneben stehen
//   zwei Schatztruhen, eine für jeden Spieler. Kammer 5 und 10 sind Bosskammern.
//
// Zeichen der Pläne unten (werden in Feld-Zeichen aus data/maps/tiles.js übersetzt):
//   W Wand   . Boden   F Feuerschale   L Lava   R Runenkreis   K Knochen   T Teppich   S Dämonenstatue   X Abgrund
//   G Dämonentor (zu)   E Durchgang (offen)   C Lagertruhe   B Heilbrunnen   P Portal nach Hause   D Druckplatte
//   Gegner: s Skelettkrieger  h Skelettspringer  m Magier  g Nachtgeist   x/y/z dasselbe als Elite (Skelett, Magier, Geist)
//           a Riesenspinne  w Schattenwolf  o Ork  b Goblin   q/v/u dasselbe als Elite (Spinne, Wolf, Ork)
// Die Pläne unten sind die festen Kammern. Jeder neue Lauf würfelt die Kammern 1–4 und 6–9 neu (src/abenteuer/dungeongen.js),
// die Bosskammern 5 und 10 bleiben.
//   O Boss

const ZEICHEN = { W: 'Ɗ', '.': 'Ɖ', F: 'Ǝ', L: 'Ə', R: 'Ɛ', K: 'Ƒ', T: 'Ɩ', S: 'Ɨ', X: 'Ƙ', G: 'Ɠ', E: 'Ɣ', C: 'ƙ', B: 'ƚ', P: 'Ⱬ', D: 'Ɯ' };
export const GEGNER = {
  s: ['schatten'], h: ['hopser'], m: ['spucker'], g: ['geist'], x: ['schatten', true], y: ['spucker', true], z: ['geist', true],
  a: ['spinne'], w: ['wolf'], o: ['ork'], b: ['goblin'], q: ['spinne', true], v: ['wolf', true], u: ['ork', true],
};

export const VORRAUM = 'dg_vorraum';
export const kammerId = (n) => `dg_kammer${n}`;
export const VORRAUM_ANKUNFT = { x: 6, y: 8, dir: 'up' };

/** Die Kammern: Name, Farbe, Stärke der Gegner (stufe) und der Plan. */
export const KAMMERN = [
  { name: 'Kammer der Knochen', farbe: 'lila', stufe: 1, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W...............W',
    'W..K.........K..W',
    'W......s........W',
    'W.....RRRRR.....W',
    'W..S..R...R..S..W',
    'W.....R.s.R.....W',
    'W..S..R...R..S..W',
    'W.....RRRRR.....W',
    'W...........s...W',
    'W..K.........K..W',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Glutgang', farbe: 'rot', stufe: 2, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W...............W',
    'WLL.....m.....LLW',
    'WLLL.........LLLW',
    'WLL...........LLW',
    'W....s.....s....W',
    'W.......S.......W',
    'W...............W',
    'WLL.....h.....LLW',
    'WLLL.........LLLW',
    'WLL...........LLW',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Säulenhalle', farbe: 'gruen', stufe: 2, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W...............W',
    'W..WW...m...WW..W',
    'W..WW.......WW..W',
    'W.......h.......W',
    'W.s...........g.W',
    'W.....WW.WW.....W',
    'W.....WW.WW.....W',
    'W...h...........W',
    'W..WW.......WW..W',
    'W..WW.......WW..W',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Abgrundbrücke', farbe: 'blau', stufe: 3, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W....m.....m....W',
    'W...............W',
    'WXXXXX.....XXXXXW',
    'WXXXXX..s..XXXXXW',
    'WXXXXX.....XXXXXW',
    'W.g...........s.W',
    'W...............W',
    'WXXXX.......XXXXW',
    'WXXXX...h...XXXXW',
    'WXXXX.......XXXXW',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Thron des Flammenschädels', farbe: 'rot', stufe: 3, boss: 'flammenschaedel', plan: [
    'WWWWWWWWWGWWWWWWWWW',
    'WF...............FW',
    'W.................W',
    'W..S...........S..W',
    'W.......RRR.......W',
    'W......R...R......W',
    'W.LL..R.....R..LL.W',
    'W.LL..R..O..R..LL.W',
    'W.LL..R.....R..LL.W',
    'W......R...R......W',
    'W.......RRR.......W',
    'W..S...........S..W',
    'W.................W',
    'W........T........W',
    'WF.......T.......FW',
    'W........T........W',
    'WWWWWWWWWEWWWWWWWWW'] },
  { name: 'Spinnenkrypta', farbe: 'schwarz', stufe: 4, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W..m.........m..W',
    'W...K.......K...W',
    'W.S...........S.W',
    'W.....s...s.....W',
    'W...WW.....WW...W',
    'W...WW..x..WW...W',
    'W...............W',
    'W.h....RRR....h.W',
    'W......R.R......W',
    'W.g....RRR......W',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Lavafälle', farbe: 'rot', stufe: 5, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W...m.......m...W',
    'WLLL.........LLLW',
    'WLLL...s.s...LLLW',
    'W...............W',
    'W..h....y....h..W',
    'W.....LLLLL.....W',
    'W.....LLLLL.....W',
    'W..s.........g..W',
    'W...............W',
    'WLLL.........LLLW',
    'WLLL.........LLLW',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Runenlabyrinth', farbe: 'lila', stufe: 5, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.............FW',
    'W.m...........m.W',
    'W.WWW.WWWWW.WWW.W',
    'W...s...R...s...W',
    'W.WWWWW.R.WWWWW.W',
    'W...h...R...h...W',
    'WWWW.WWWRWWW.WWWW',
    'W..g....R....y..W',
    'W.WWWW..R..WWWW.W',
    'W....x..R..s....W',
    'W.WW.WWWWWWW.WW.W',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Vorhof des Fürsten', farbe: 'schwarz', stufe: 6, plan: [
    'WWWWWWWWGWWWWWWWW',
    'WF.....S.S.....FW',
    'W..m.........m..W',
    'W....x.....x....W',
    'W.S...........S.W',
    'W...h.......h...W',
    'W......LLL......W',
    'W.z....LLL....g.W',
    'W......LLL......W',
    'W...s.......s...W',
    'W.S...........S.W',
    'W....y.....m....W',
    'W...............W',
    'WF......T......FW',
    'WWWWWWWWEWWWWWWWW'] },
  { name: 'Thronsaal des Dämonenfürsten', farbe: 'schwarz', stufe: 6, boss: 'daemonenfuerst', plan: [
    'WWWWWWWWWWGWWWWWWWWWW',
    'WF.................FW',
    'W...S...........S...W',
    'W...................W',
    'W.LL.....RRR.....LL.W',
    'W.LL...RR...RR...LL.W',
    'W.....R.......R.....W',
    'W....R....O....R....W',
    'W....R.........R....W',
    'W....R.........R....W',
    'W.....R.......R.....W',
    'W.LL...RR...RR...LL.W',
    'W.LL.....RRR.....LL.W',
    'W...................W',
    'W...S...........S...W',
    'W.........T.........W',
    'WF........T........FW',
    'W.........T.........W',
    'WWWWWWWWWWEWWWWWWWWWW'] },
];

/**
 * Bewohner gewürfelter Kammern: jede Kammer gehört einem Monstervolk (Gegner-Zeichen oben), mit Farbe und Namen.
 * gegner = gewöhnliche, elite = starke Vertreter. Ab Stufe 3 kommen mehr Eliten.
 */
export const THEMEN = {
  untote: { farbe: 'lila', gegner: 'shg', elite: 'xz', namen: ['Gruft der Knochen', 'Beinhaus', 'Krypta der Wiederkehr', 'Halle der Gehenkten'] },
  spinnen: { farbe: 'schwarz', gegner: 'aah', elite: 'q', namen: ['Spinnennest', 'Kokonhalle', 'Netzgewölbe', 'Brutkammer'] },
  woelfe: { farbe: 'gruen', gegner: 'www', elite: 'v', namen: ['Wolfsbau', 'Höhle des Rudels', 'Knochengrube der Wölfe'] },
  orks: { farbe: 'rot', gegner: 'obb', elite: 'u', namen: ['Orkfeste', 'Kriegslager', 'Halle der Plünderer', 'Goblinhort'] },
  zirkel: { farbe: 'blau', gegner: 'mgs', elite: 'yz', namen: ['Zirkel der Seher', 'Runensaal', 'Spiegelgewölbe'] },
  hort: { farbe: 'gold', gegner: 'obs', elite: 'ux', namen: ['Schatzgewölbe', 'Goldene Halle'] },
};

/** Grundriss-Arten gewürfelter Kammern (Aufbau in src/abenteuer/dungeongen.js). */
export const GRUNDRISSE = ['saeulen', 'lava', 'abgrund', 'runen', 'labyrinth', 'gruft', 'kreuz', 'inseln'];

const VORRAUM_PLAN = [
  'WWWWWWEWWWWWW',
  'WF....T....FW',
  'W.....T.....W',
  'W.C...T...B.W',
  'W.....T.....W',
  'W..RRRRRRR..W',
  'W..R.....R..W',
  'W..RRRRRRR..W',
  'W.S.......S.W',
  'WF.........FW',
  'WWWWWWPWWWWWW',
];

/** Plan in Feld-Zeichen übersetzen, Gegner und Boss herausziehen. */
export function lesePlan(plan) {
  const gegner = [], platten = [];
  let boss = null;
  const rows = plan.map((zeile, y) => [...zeile].map((c, x) => {
    if (GEGNER[c]) { gegner.push([x, y, ...GEGNER[c]]); return ZEICHEN['.']; }
    if (c === 'D') platten.push({ x, y });
    if (c === 'O') { boss = { x, y }; return ZEICHEN['.']; }
    if (c === 'G') return ZEICHEN.E;                                    // Tor: im Plan offen, solange die Kammer nicht leer ist, steht es zu (gates)
    return ZEICHEN[c] ?? ZEICHEN['.'];
  }).join(''));
  return { rows, gegner, boss, platten };
}

/** Wo sind Tor (oben) und Durchgang (unten) einer Kammer? */
export function torVon(k) {
  const w = k.plan[0].length, h = k.plan.length;
  return { x: k.plan[0].indexOf('G'), h, w, unten: { x: k.plan[h - 1].indexOf('E'), y: h - 1 } };
}

const basis = { dungeon: true, indoor: true, respawn: null, wiederbeginn: VORRAUM_ANKUNFT, wiederbeginnKarte: VORRAUM, npcs: [], events: [] };

function baueVorraum() {
  const { rows } = lesePlan(VORRAUM_PLAN);
  const k1 = torVon(KAMMERN[0]);
  return {
    ...basis,
    id: VORRAUM,
    name: 'Vorraum der Kammern',
    dgFarbe: 'lila',
    dg: { vorraum: true },
    rows,
    spawn: VORRAUM_ANKUNFT,
    warps: { '6,0': { map: kammerId(1), x: k1.unten.x, y: k1.unten.y - 2, dir: 'up' } },   // zwei Felder vor dem Eingang: ein Rückstoß wirft einen nicht gleich hinaus
    interact: {
      '2,3': { dg: 'lager' },
      '10,3': { dg: 'brunnen' },
      '6,10': { dg: 'heim' },
      '2,8': { dg: 'abkuerzung' },                                          // Dämonenstatue: nach dem Sieg über den Flammenschädel direkt in Kammer 6
      '10,8': { dg: 'rekorde' },                                            // Dämonenstatue: Rekordtafel
    },
  };
}

/** Eine Kammer als Karte. liste = alle zehn Kammern dieses Laufs (fest oder gewürfelt). */
export function baueKammer(k, i, liste = KAMMERN) {
  const n = i + 1;
  const { rows, gegner, boss, platten } = lesePlan(k.plan);
  const t = torVon(k);
  const weiter = n < liste.length ? (() => { const z = torVon(liste[i + 1]); return { map: kammerId(n + 1), x: z.unten.x, y: z.unten.y - 2, dir: 'up' }; })()
    : { map: VORRAUM, ...VORRAUM_ANKUNFT, dgFertig: true };
  const zurueck = n === 1 ? { map: VORRAUM, x: 6, y: 1, dir: 'down' } : (() => { const z = torVon(liste[i - 1]); return { map: kammerId(n - 1), x: z.x, y: 1, dir: 'down' }; })();
  return {
    ...basis,
    id: kammerId(n),
    name: `${n}. Kammer: ${k.name}`,
    dgFarbe: k.farbe,
    dg: { kammer: n, stufe: k.stufe, tor: { x: t.x, y: 0 }, truhen: [{ x: t.x - 2, y: 1 }, { x: t.x + 2, y: 1 }], ...(platten.length === 2 && k.geheim ? { platten, geheim: k.geheim } : {}), ...(k.thema ? { thema: k.thema } : {}) },
    rows,
    spawn: { x: t.unten.x, y: t.unten.y - 2, dir: 'up' },
    gegner,
    gegnerStufe: k.stufe,
    ...(boss ? { dgBoss: { ...boss, art: k.boss } } : {}),
    warps: { [`${t.x},0`]: weiter, [`${t.unten.x},${t.unten.y}`]: zurueck },
    gates: { [`${t.x},0`]: { requires: { not: { dgKlar: n } }, open: ZEICHEN.G } },   // zu, bis alle Gegner besiegt sind
    interact: {},
  };
}

export const DUNGEON_KARTEN = [baueVorraum(), ...KAMMERN.map((k, i) => baueKammer(k, i))];
export const ANZAHL_KAMMERN = KAMMERN.length;
