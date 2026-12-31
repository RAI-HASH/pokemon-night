// Innenräume nach Rolle: verschiedene Wohnhäuser, Bibliothek, Gasthof und Sammler-Haus mit Auftrag.
// Vorbild: In den GBA/DS-Spielen hat fast jedes Haus eine eigene Rolle. Grundrisse und Möbel sind eigene Entwürfe.
// Jeder Raum: Fußmatte X unten = Tür nach draußen (warps), Ankunft über der Matte.

import { BUECHER } from '../../data/story/buecher.js';

/** Zahl 0..1 aus einem Text (immer gleich für dasselbe Haus). */
function zufall(text, n = 0) {
  let h = 2166136261 ^ n;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}
const wahl = (liste, text, n) => liste[Math.floor(zufall(text, n) * liste.length)];

// Grundrisse (w Wand, _ Boden, X Fußmatte, E Bücherregal, p Pflanze, c Bett, g Tisch, F Fernseher, I Herd, J Sofa, x Teppich, K Theke)
const WOHN = [
  [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wEE_F__Ipw',
    'w________w',
    'wc__gg___w',
    'wc__gg_JJw',
    'w__xxxx__w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wpI___EEcw',
    'w_______cw',
    'w_gg_____w',
    'w_gg_xxx_w',
    'w____xxxpw',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wcc_F_E_pw',
    'w________w',
    'w_JJ__gg_w',
    'w_____gg_w',
    'wp_xxxx__w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
];

const BIBLIOTHEK = [
  'wwwwwwwwwwwwww',
  'wwwwwwwwwwwwww',
  'wEEEEEp_pEEEEw',
  'w____________w',
  'w_EEE_gg_EEE_w',
  'w____________w',
  'w_EEE_gg_EEE_w',
  'w____________w',
  'w__p_xxxx_p__w',
  'w_____XX_____w',
  'wwwwwwwwwwwwww',
];

const GASTHOF = [
  'wwwwwwwwwwww',
  'wwwwwwwwwwww',
  'wc_p____p_cw',
  'wc__KKKK__cw',
  'w__________w',
  'wJJ____gg__w',
  'w______gg_pw',
  'w____XX____w',
  'wwwwwwwwwwww',
];

const LOOKS = ['granny', 'dame', 'kind', 'bauer', 'gelehrte', 'wanderer'];

// Sammler-Aufträge: bring einen Gegenstand, bekomm etwas Besseres
const WUENSCHE = [
  { needs: 'heiltrank', wer: 'Meine Großmutter hustet seit Tagen. Hast du einen Heiltrank?' },
  { needs: 'kraftelixier', wer: 'Mein Mann will zur Nachtwache. Ein Kraftelixier würde ihm helfen.' },
  { needs: 'heiltrank', wer: 'Für meinen Kräutertee brauche ich einen Heiltrank als Grundlage.' },
  { needs: 'heiltrank', wer: 'Mein Hund wurde von einer Spinne gebissen, und der Laden hat zu!' },
  { needs: 'heiltrank', wer: 'Ich habe mich am Ofen verbrannt. Hast du einen Heiltrank?' },
];
const BELOHNUNGEN = ['kraftelixier', 'kraftelixier', 'lebenssaft', 'heiltrank', 'edel_rubin'];

const zurueck = (back, matten) => Object.fromEntries(matten.map((k) => [k, { ...back }]));
const matten = (rows) => {
  const out = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'X') out.push(`${x},${y}`); }));
  return out;
};
/** Ankunft: Feld über der linken Fußmatte, Blick nach oben. */
const ankunft = (rows) => { const [x, y] = matten(rows)[0].split(',').map(Number); return { x, y: y - 1, dir: 'up' }; };

/**
 * Baut einen Innenraum.
 * @param {string} rolle 'wohn' | 'bibliothek' | 'gasthof' | 'sammler'
 * @param {object} o  { id, ort (Name), back (Warp nach draußen), texte (Einwohner-Sätze), nr }
 * @returns {object} Karte (mit .ankunft für die Tür draußen)
 */
export function baueHaus(rolle, { id, ort, back, texte = [], nr = 0 }) {
  const satz = (n) => wahl(texte.length ? texte : ['Schön, dass du vorbeischaust!'], id, n);
  const person = (x, y, n, mehr = {}) => ({ x, y, dir: wahl(['down', 'left', 'right'], id, 20 + n), look: wahl(LOOKS, id, 30 + n), text: satz(n), ...mehr });

  if (rolle === 'bibliothek') {
    const rows = BIBLIOTHEK;
    const interact = {};
    let i = Math.floor(zufall(id, 1) * BUECHER.length);
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      if (c !== 'E' || y === 2) return;                                   // die Regale im Raum kann man lesen (jedes ein anderes Buch)
      const b = BUECHER[i++ % BUECHER.length];
      interact[`${x},${y}`] = [`Ein Buch: ${b.titel}`, ...b.seiten];
    }));
    rows[2].split('').forEach((c, x) => { if (c === 'E') interact[`${x},2`] = ['Lauter dicke Chroniken über Steuern und Ernten.', 'Die Bücher in den Regalen im Raum sind spannender.']; });
    return {
      id, name: `Bibliothek von ${ort}`, indoor: true, rows, warps: zurueck(back, matten(rows)), eingang: ankunft(rows), interact,
      npcs: [
        { x: 7, y: 3, dir: 'down', look: 'gelehrte', text: ['Willkommen in der Bibliothek!', 'Stell dich vor ein Regal und drück A, dann liest du ein Buch.', 'Hier stehen die alten Geschichten unserer Region.'] },
        person(2, 7, 1),
      ],
    };
  }

  if (rolle === 'gasthof') {
    const rows = GASTHOF;
    const theke = { gasthof: true };
    return {
      id, name: `Pilgerherberge in ${ort}`, indoor: true, rows, warps: zurueck(back, matten(rows)), eingang: ankunft(rows),
      interact: { '5,3': theke, '6,3': theke },
      npcs: [
        { x: 5, y: 2, dir: 'down', look: 'clerk', lookMA: 'moench1', theke: true },     // Herbergsbruder: man spricht über den Tresen
        person(9, 4, 1),
      ],
    };
  }

  const rows = WOHN[nr % WOHN.length];
  const raum = {
    id, name: `Haus in ${ort}`, indoor: true, rows, warps: zurueck(back, matten(rows)), eingang: ankunft(rows),
    interact: {},
    npcs: [person(3, 3, 0), ...(nr % 2 ? [rows === WOHN[0] ? person(8, 4, 1) : person(6, 6, 1)] : [])],   // in Grundriss 1 nicht den Weg zu Fernseher und Herd versperren
  };
  rows.forEach((r, y) => [...r].forEach((c, x) => {                     // Möbel zum Anschauen
    if (c === 'F') raum.interact[`${x},${y}`] = ['Eine schwere Truhe mit Eisenbeschlägen.', 'Darin liegen Decken und ein altes Schwert.'];
    if (c === 'E') raum.interact[`${x},${y}`] = ['Kochbücher und alte Fotoalben.'];
    if (c === 'I') raum.interact[`${x},${y}`] = ['Es riecht nach Suppe.'];
  }));

  if (rolle === 'hinterhaus') {                                         // Haus mit Hintertür in einen versteckten Garten
    const hinten = WOHN[0].map((r, y) => (y === 2 ? r.slice(0, 8) + 'X' + r.slice(9) : r));   // Fußmatte an der Rückwand (Grundriss 1: dort ist Platz)
    const gartenId = `${id}_garten`;
    raum.rows = hinten;
    raum.warps = { ...zurueck(back, matten(WOHN[0])), '8,2': { map: gartenId, x: 4, y: 6, dir: 'up' } };
    raum.eingang = ankunft(WOHN[0]);
    raum.interact = { '4,2': raum.interact['4,2'] ?? ['Eine schwere Truhe mit Eisenbeschlägen.'] };
    raum.npcs = [{ x: 3, y: 3, dir: 'down', look: 'granny', text: ['Hinter meinem Haus liegt ein kleiner Garten.', 'Geh ruhig durch die Hintertür oben rechts!'] }];
    const fund = wahl(['edel_saphir', 'edel_amethyst', 'lebenssaft', 'kraftelixier'], id, 7);
    raum.extra = [{
      id: gartenId, name: 'Verborgener Garten', respawn: null,
      rows: [
        '############',
        '#.f..f..f..#',
        '#..ff..ff..#',
        '#f...T...f.#',
        '#..f....f..#',
        '#.f......f.#',
        '#..........#',
        '##HHDHH#####',
        '############',
      ],
      warps: { '4,7': { map: id, x: 8, y: 3, dir: 'down' } },
      interact: { '5,3': { item: fund, n: 1, id: `${gartenId}_fund`, leave: '.' } },
      npcs: [], events: [],
    }];
  }

  if (rolle === 'rast') {                                               // Rasthaus an der Route: im Bett ausruhen heilt das Team
    raum.name = `Rasthaus (${ort})`;
    raum.npcs = [{ x: 3, y: 3, dir: 'down', look: wahl(['granny', 'dame', 'bauer', 'wanderer'], id, 5),
      text: ['Willkommen im Rasthaus!', 'Leg dich ruhig ins Bett, wenn du müde bist.', satz(6)[0] ?? 'Gute Reise!'] }];
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      const davor = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => '_x'.includes(rows[y + dy]?.[x + dx] ?? 'w'));
      if (c === 'c' && davor) raum.interact[`${x},${y}`] = { gasthof: true, text: ['Ein frisch bezogenes Bett.', 'Du legst dich kurz hin ...'] };
    }));
  }

  if (rolle === 'sammler') {
    const w = wahl(WUENSCHE, id, 2);
    const besser = { heiltrank: ['kraftelixier', 'kraftelixier', 'lebenssaft', 'edel_rubin'], kraftelixier: ['lebenssaft', 'edel_rubin'] };   // immer etwas Wertvolleres zurück
    const gibt = wahl(besser[w.needs] ?? BELOHNUNGEN, id, 3);
    raum.name = `Haus in ${ort}`;
    raum.npcs = [{
      x: 3, y: 3, dir: 'down', look: wahl(LOOKS, id, 4),
      quest: {
        needs: w.needs, sets: `sammler_${id}`, reward: { item: gibt, n: 1 },
        ask: [w.wer, 'Wenn du eins hast, sprich mich nochmal an!'],
        done: ['Oh, danke! Das ist genau, was ich brauchte.', 'Hier, nimm das als Dankeschön.'],
        after: ['Danke nochmal für deine Hilfe!'],
      },
    }];
  }
  return raum;
}
