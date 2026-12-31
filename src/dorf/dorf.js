// Heimatdorf: Karte aus dem Dorf-Zustand bauen, Bauplätze prüfen, Felder, Tiere, Steinbruch und Arbeiter.
// Alles ohne Zeichnen, damit es sich am Computer testen lässt (tests/dorf.test.js). Daten: data/dorf/bauplaene.js.
//
// Dorf-Zustand (steht in flags.dorf und wird mitgespeichert):
//   objekte:  [{ id, art, x, y, saat?, seit? }]   gebaute Dinge; Felder merken Saat und Pflanzzeit, Ställe die letzte Abholung
//   erz:      { 'x,y': Zeitpunkt }                 abgebaute Rohstoffe (Erz, Holz, Muscheln, Kristalle; wachsen nach, siehe data/dorf/land.js)
//   land:     { wald: true, ... }                  gekauftes Land (die Karte wird größer)
//   stufe:    1..5                                 höchste erreichte Dorfstufe; ruhm: Ansehen aus Aufträgen
//   auftraege: siehe src/dorf/auftraege.js;  plaene: ['goldstatue', ...] freigeschaltete Belohnungs-Deko
//   arbeiter: { bauer: { seit } }                  eingestellte Leute und wann sie zuletzt gearbeitet haben
//   schwert:  1..3                                 Stufe aus der Schmiede
//   truhe:    { weizen: 4, ... }                   Farmtruhe vor der Scheune (hier legt der Bauer die Ernte hinein)
//   schmiedekiste: { erz, eisen }                Kiste vor der Schmiede: der Knecht legt Erz hinein, der Schmied Eisen, der Lagerist holt ab
//   lager:    { eisen: 3, ... }                    Lagerhaus;  arbeiter.knecht.sack / arbeiter.lagerist.karren: was sie gerade tragen
// Gebäude mit Anbau (Farmtruhe, Amboss) merken sich, wo er steht: objekt.anbau = { x, y }; die Schmiede auch ihre Kiste: objekt.kiste
// Umfärben: Gebäude merken objekt.dach und objekt.wand, Deko objekt.stil, das eigene Haus dorf.haus = { dach, wand }
// Brücke und Seerose auf einem gebauten Teich merken objekt.aufTeich (reißt man sie ab, ist der Teich wieder da)

import { BAUPLAENE, EINMALIG, SAATEN, TIERE, REZEPTE, ARBEITER, DORF_START, SCHWERTER, DACH_ALLE, WANDFARBEN, BEETE, DORFSTUFEN, SCHMIEDEKISTE_ERZ_MAX } from '../../data/dorf/bauplaene.js';
import { WALD, STRAND, BERG, LAND, ROHSTOFFE } from '../../data/dorf/land.js';
import { SITZE } from '../../data/dorf/zusammen.js';

import { TILE_INFO } from '../../data/maps/tiles.js';

const MIN = 60000;

// Grundkarte: 30 breit, 24 hoch. Y = Dach (wird durch die Dachfarbe ersetzt), Ð = Haustür, κ = Marktkiste,
// S = Bautafel, ȩ = Auftragstafel, Ω = Portal, ê = Erzfelsen, - = Kies im Steinbruch. Rechts und unten: Land zum Kaufen (data/dorf/land.js).
const GRUND_ALT = [
  '##############################',
  '#............................#',
  '#.YYYY...........f.....f.....#',
  '#.yyyy.......................#',
  '#.HHÐHκ.ǽ..S..ȩ.......Ɏ......#',
  '#...,,,,,,,,,,,,,,,,,,.......#',
  '#....................,.......#',
  '#...f................,....f..#',
  '#....................,.......#',
  '#....................,.......#',
  '#....................,.......#',
  '#....................,.......#',
  '#.f..................,.......#',
  '#....................,.......#',
  '#....................,....f..#',
  '#....................,.......#',
  '#..-----.............,.......#',
  '#.-~~~~~-............,^^^^^^.#',
  '#.-~~~~~-............,-ê-ê-ê.#',
  '#.-~~~~~-............,,-----.#',
  '#..-----...............-ê-ê-.#',
  '#....f.......................#',
  '#............................#',
  '##############################',
];

/** Burg: Mauer mit Türmen am Rand, Marktplatz mit Ständen und Prunkbrunnen oben rechts (Bilder: src/dorf/burgbild.js). */
export const MARKT = { x0: 22, y0: 5, x1: 28, y1: 11 };
export const MARKT_STAENDE = [{ x: 23, y: 6 }, { x: 25, y: 6 }, { x: 27, y: 6 }];
const TUERME = new Set(['0,0', '10,0', '19,0', '29,0', '0,8', '0,16', '29,6', '29,17', '0,23', '6,23', '20,23', '29,23']);
const GRUND = GRUND_ALT.map((zeile, y) => [...zeile].map((c, x) => {
  if (x === 0 || x === 29 || y === 0 || y === 23) return TUERME.has(`${x},${y}`) ? 'Ф' : 'П';
  if (MARKT_STAENDE.some((m) => m.x === x && m.y === y)) return 'Ш';
  if (x >= 24 && x <= 26 && y >= 8 && y <= 10) return 'Φ';
  if (y === 11 && (x === 23 || x === 27)) return 'à';
  if (x >= MARKT.x0 && x <= MARKT.x1 && y >= MARKT.y0 && y <= MARKT.y1) return 'Ч';
  return c;
}).join(''));

/** Händler an den Marktständen (gleiche Reihenfolge wie MARKT_STAENDE). */
export const HAENDLER = [
  { look: 'bauerMA1', name: 'Gemüsehändlerin', text: ['Frisches aus der Gegend!', 'Bring mir deine Ernte, ich zahle gut. Saat habe ich auch.'] },
  { look: 'haendler0', name: 'Fischhändler', text: ['Fisch, frisch aus dem Meer!', 'Hast du etwas geangelt? Leg es auf meinen Tresen.'] },
  { look: 'haendler2', name: 'Tuchhändlerin', text: ['Wolle, Leinen, feine Stoffe!', 'Was du in deinem Dorf herstellst, nehme ich gern.'] },
];

export const DORF_TUER = { x: 4, y: 4 };            // Haustür
export const DORF_PORTAL = { x: 19, y: 4 };
export const DORF_KISTE = { x: 6, y: 4 };
export const DORF_TAFEL = { x: 11, y: 4 };
export const DORF_ANKUNFT = { x: 19, y: 5, dir: 'down' };   // hier kommt man aus dem Portal
export const DORF_AUFTRAEGE = { x: 14, y: 4 };      // Auftragstafel
export const DORF_POST = { x: 8, y: 4 };            // Briefkasten: Geschenke und Briefe
export const DORF_PROJEKT = { x: 22, y: 4 };        // Platz für das gemeinsame Projekt
/** Feste Plätze in der oberen Reihe, die alte Spielstände freiräumen müssen. */
const NEUE_PLAETZE = [DORF_AUFTRAEGE, DORF_POST, DORF_PROJEKT];
export const DORF_BREITE = 44;
export const DORF_HOEHE = 34;

const grundSpeicher = new Map();
/** Die Grundkarte samt gekauftem Land (nicht gekauft: dichter Wald, an der Grenze ein Schild). 44 x 34 Felder. */
export function grund(dorf) {
  const land = dorf?.land ?? {};
  const key = Object.keys(land).filter((z) => land[z]).sort().join(',');
  if (grundSpeicher.has(key)) return grundSpeicher.get(key);
  const zu = (b, h) => Array.from({ length: h }, () => '#'.repeat(b));
  const wald = land.wald ? WALD : zu(14, 24);
  const unten = (land.strand ? STRAND : zu(30, 10)).map((r, i) => r + (land.berg ? BERG : zu(14, 10))[i]);
  const rows = [...GRUND.map((r, i) => r + wald[i]), ...unten].map((r) => [...r]);
  for (const [zone, l] of Object.entries(LAND)) {
    if (land[zone]) {
      for (const [x, y, nachbar] of l.tor) {                     // Grenze öffnen (Sand, wo Sand daneben liegt)
        if (nachbar && !land[nachbar]) continue;
        if (rows[y][x] === 'П') { rows[y][x] = 'Ц'; continue; }   // Tor in der Burgmauer
        rows[y][x] = [rows[y][x - 1], rows[y][x + 1], rows[y - 1]?.[x], rows[y + 1]?.[x]].includes('-') ? '-' : '.';
      }
    } else {
      for (const sch of l.schild) if (!sch.ueber || land[sch.ueber]) { rows[sch.y][sch.x] = 'ɀ'; break; }
    }
  }
  const out = rows.map((r) => r.join(''));
  grundSpeicher.set(key, out);
  return out;
}

/** Darf man auf diesem Feld der Grundkarte bauen? Gras, Blumen und der Sand am Strand. */
function bebaubar(G, x, y) {
  const c = G[y]?.[x];
  return c === '.' || c === 'f' || (c === '-' && y >= 24);
}

const DACH = { Green: ['R', 'r'], Blue: ['B', 'b'], Yellow: ['Y', 'y'], Purple: ['N', 'n'], Red: ['Ŕ', 'ŕ'], Brown: ['Ƀ', 'ƀ'], Stone: ['Ś', 'ś'] };
const EMBLEM = { ei: 'ǝ', milch: 'ǜ', weizen: 'ǚ', brot: 'ǘ', amboss: 'ǖ', honig: 'Ʉ', leinen: 'Ʌ', wolle: 'ȯ', trueffel: 'ȱ' };

/** Neues, leeres Dorf mit vier Äckern vor dem Haus. */
export function neuesDorf(now = Date.now()) {
  const objekte = [];
  for (let i = 0; i < 4; i++) objekte.push({ id: `start${i}`, art: 'feld', x: 7 + i, y: 7 });
  const d = { objekte, erz: {}, arbeiter: {}, schwert: 1, angelegt: now, naechsteId: 1 };
  runensteinSetzen(d);
  portaleSetzen(d);
  return d;
}

/** Das Reiseportal steht am alten Platz, das Dungeonportal neben dem Runenstein. Beide sind verschiebbar, aber nicht abreißbar. */
export function portaleSetzen(dorf) {
  let neu = false;
  if (!dorf.objekte.some((o) => o.art === 'reiseportal')) {
    const besetzt = dorf.objekte.some((o) => flaeche(o.art, o.x, o.y).some(([x, y]) => x === DORF_PORTAL.x && y === DORF_PORTAL.y));
    const platz = besetzt ? freierPlatz(dorf, 'reiseportal', DORF_PORTAL.x, DORF_PORTAL.y) : [DORF_PORTAL.x, DORF_PORTAL.y];
    if (platz) { dorf.objekte.push({ id: 'reiseportal', art: 'reiseportal', x: platz[0], y: platz[1] }); neu = true; }
  }
  if (!dorf.objekte.some((o) => o.art === 'dungeonportal')) {
    const stein = dorf.objekte.find((o) => o.art === 'runenstein') ?? DORF_TUER;
    const platz = freierPlatz(dorf, 'dungeonportal', stein.x, stein.y);
    if (platz) { dorf.objekte.push({ id: 'dungeonportal', art: 'dungeonportal', x: platz[0], y: platz[1] }); neu = true; }
  }
  return neu;
}

/** Erster freier Bauplatz rund um x, y (nah zuerst). */
function freierPlatz(dorf, art, x0, y0) {
  for (let r = 1; r < 10; r++) {
    for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!bauFehler(dorf, art, x0 + dx, y0 + dy)) return [x0 + dx, y0 + dy];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!bauFehler(dorf, art, x0 + dx, y0 + dy)) return [x0 + dx, y0 + dy];
  }
  return null;
}

/** Wo man aus dem Reiseportal kommt: das freie Feld davor (sonst daneben, sonst der alte Platz). */
export function portalAnkunft(dorf, rows = null) {
  const p = dorf?.objekte?.find((o) => o.art === 'reiseportal');
  if (!p) return { ...DORF_ANKUNFT };
  const frei = (x, y) => (rows ? TILE_INFO[rows[y]?.[x]]?.solid === false : !bauFehler(dorf, 'feld', x, y));
  for (const [dx, dy, dir] of [[0, 1, 'down'], [1, 0, 'right'], [-1, 0, 'left'], [0, -1, 'up']]) if (frei(p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy, dir };
  return { ...DORF_ANKUNFT };
}

/** Der Runenstein (Klasse wählen) steht von Anfang an neben dem Haus. Alte Spielstände bekommen ihn nachgeliefert. */
export function runensteinSetzen(dorf) {
  if (dorf.objekte.some((o) => o.art === 'runenstein')) return false;
  const wunsch = [[2, 5], [1, 5], [7, 5], [8, 5], [1, 6], [2, 6], [9, 5], [3, 7], [12, 6], [13, 5]];
  for (let r = 1; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) wunsch.push([DORF_TUER.x + dx, DORF_TUER.y + 1 + dy]);
  for (const [x, y] of wunsch) {
    if (bauFehler(dorf, 'runenstein', x, y)) continue;
    dorf.objekte.push({ id: 'runenstein', art: 'runenstein', x, y });
    return true;
  }
  return false;
}

export { DORF_START };

/** Felder, die ein Bauplan belegt (links oben x, y). */
export function flaeche(art, x, y) {
  const b = BAUPLAENE[art];
  const out = [];
  for (let j = 0; j < (b?.h ?? 1); j++) for (let i = 0; i < (b?.b ?? 1); i++) out.push([x + i, y + j]);
  return out;
}

/** Tür eines Gebäudes (4x3): dritte Spalte, unterste Reihe. */
export function tuerVon(o) {
  return { x: o.x + 2, y: o.y + 2 };
}

function belegt(dorf, ohne = null) {
  const m = new Map();
  for (const o of dorf.objekte) {
    if (o === ohne) continue;
    for (const [x, y] of flaeche(o.art, o.x, o.y)) m.set(`${x},${y}`, o);
    if (o.anbau) m.set(`${o.anbau.x},${o.anbau.y}`, o);              // Farmtruhe, Amboss gehören zum Gebäude
    if (o.kiste) m.set(`${o.kiste.x},${o.kiste.y}`, o);              // die Schmiedekiste auch
  }
  return m;
}

/** Wunschplatz des Anbaus (Farmtruhe, Amboss) für ein Gebäude mit der linken oberen Ecke x, y. */
export function anbauWunsch(art, x, y) {
  const a = BAUPLAENE[art]?.anbau;
  return a ? { x: x + a.felder[0][0], y: y + a.felder[0][1] } : null;
}

/** Wunschplatz der Kiste (nur die Schmiede hat eine): erstes Feld der Liste. */
export function kisteWunsch(art, x, y) {
  const a = BAUPLAENE[art]?.kiste;
  return a ? { x: x + a.felder[0][0], y: y + a.felder[0][1] } : null;
}

/** Alle Zusatzfelder vor einem Gebäude (Anbau und Kiste) als [[x, y], ...]. */
function zusatzFelder(art, x, y) {
  return [anbauWunsch(art, x, y), kisteWunsch(art, x, y)].filter(Boolean).map((p) => [p.x, p.y]);
}

const SCHLUESSEL_WEGE = () => [DORF_TUER, DORF_PORTAL, DORF_KISTE, DORF_TAFEL, ...NEUE_PLAETZE].map((k) => `${k.x},${k.y + 1}`);

/** Wo steht der Anbau? Gespeicherter Platz, sonst der erste freie der möglichen Plätze (für alte Spielstände). */
export function anbauOrt(dorf, o) {
  const a = BAUPLAENE[o.art]?.anbau;
  if (!a) return null;
  if (o.anbau) return o.anbau;
  const besetzt = belegt(dorf, o);
  const vorTueren = new Set(dorf.objekte.filter((d) => BAUPLAENE[d.art]?.haus).map((d) => { const t = tuerVon(d); return `${t.x},${t.y + 1}`; }));
  const wege = SCHLUESSEL_WEGE();
  for (const [dx, dy] of a.felder) {
    const x = o.x + dx, y = o.y + dy, key = `${x},${y}`;
    if (bebaubar(grund(dorf), x, y) && !besetzt.has(key) && !vorTueren.has(key) && !wege.includes(key)) return { x, y };
  }
  return null;
}

/** Wo steht die Schmiedekiste? Gespeicherter Platz, sonst der erste freie der möglichen Plätze (alte Spielstände). */
export function kisteOrt(dorf, o) {
  const a = BAUPLAENE[o?.art]?.kiste;
  if (!a) return null;
  if (o.kiste) return o.kiste;
  const besetzt = belegt(dorf);
  const vorTueren = new Set(dorf.objekte.filter((d) => BAUPLAENE[d.art]?.haus).map((d) => { const t = tuerVon(d); return `${t.x},${t.y + 1}`; }));
  const wege = SCHLUESSEL_WEGE();
  for (const [dx, dy] of a.felder) {
    const x = o.x + dx, y = o.y + dy, key = `${x},${y}`;
    if (bebaubar(grund(dorf), x, y) && !besetzt.has(key) && !vorTueren.has(key) && !wege.includes(key)) return { x, y };
  }
  return null;
}

/** Alte Spielstände: Gebäude ohne gespeicherten Anbau (oder ohne Schmiedekiste) bekommen einen Platz (true = etwas geändert). */
export function anbauNachruesten(dorf) {
  let neu = false;
  for (const o of dorf.objekte) {
    if (BAUPLAENE[o.art]?.anbau && !o.anbau) { const ort = anbauOrt(dorf, o); if (ort) { o.anbau = ort; neu = true; } }
    if (BAUPLAENE[o.art]?.kiste && !o.kiste) { const ort = kisteOrt(dorf, o); if (ort) { o.kiste = ort; neu = true; } }
  }
  return neu;
}

/** Das Objekt, das auf diesem Feld steht (oder null). */
export function objektAuf(dorf, x, y) {
  return belegt(dorf).get(`${x},${y}`) ?? null;
}

/** Wo käme ein Bauplan hin, wenn die Figur auf (px, py) in Richtung dir schaut? Gebäude: die Tür liegt vor dir. */
export function bauOrt(art, px, py, dir) {
  const b = BAUPLAENE[art] ?? { b: 1, h: 1 };
  const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
  const fx = px + dx, fy = py + dy;
  if (b.b === 1 && b.h === 1) return { x: fx, y: fy };
  if (dir === 'up') return { x: fx - 2, y: fy - 2 };
  if (dir === 'down') return { x: fx - 2, y: fy };
  if (dir === 'left') return { x: fx - 3, y: fy - 2 };
  return { x: fx, y: fy - 2 };
}

/** Darf hier gebaut werden? Gibt null zurück (= ja) oder den Grund. */
export function bauFehler(dorf, art, x, y, { spieler = null, figuren = [], ohne = null } = {}) {
  const b = BAUPLAENE[art];
  if (!b) return 'Unbekannter Bauplan.';
  if (EINMALIG.has(art) && !ohne && dorf.objekte.some((o) => o.art === art)) return `Du hast schon eine ${b.name}.`;
  const besetzt = belegt(dorf, ohne);                             // ohne: das Objekt, das gerade verschoben wird
  if (b.aufWasser) {                                              // Brücke, Seerose: nur auf Wasser (See im Dorf oder gebauter Teich)
    const da = besetzt.get(`${x},${y}`);
    if (da ? da.art !== 'teich' : grund(dorf)[y]?.[x] !== '~') return 'Das geht nur auf Wasser.';
    return null;
  }
  const zusatz = zusatzFelder(art, x, y);                         // Farmtruhe, Amboss, Schmiedekiste
  const vorTueren = new Set(dorf.objekte.filter((o) => o !== ohne && BAUPLAENE[o.art]?.haus).map((o) => { const t = tuerVon(o); return `${t.x},${t.y + 1}`; }));
  for (const [fx, fy] of [...flaeche(art, x, y), ...zusatz]) {   // Gebäude samt Farmtruhe, Amboss oder Kiste davor
    if (vorTueren.has(`${fx},${fy}`)) return 'Vor der Tür muss Platz sein.';
    if (!bebaubar(grund(dorf), fx, fy)) return 'Hier ist kein freier Bauplatz.';
    if (besetzt.has(`${fx},${fy}`)) return 'Hier steht schon etwas.';
    if (spieler && spieler.x === fx && spieler.y === fy) return 'Du stehst im Weg.';
    if (figuren.some((n) => n.x === fx && n.y === fy)) return 'Hier steht jemand.';
  }
  if (b.haus) {                                                 // vor der Tür muss man stehen können
    const t = tuerVon({ x, y });
    const vor = grund(dorf)[t.y + 1]?.[t.x];
    if (!vor || vor === '#' || vor === 'П' || vor === 'Ф' || besetzt.has(`${t.x},${t.y + 1}`)) return 'Vor der Tür muss Platz sein.';
  }
  for (const k of [DORF_TUER, DORF_PORTAL, DORF_KISTE, DORF_TAFEL, ...NEUE_PLAETZE]) {   // Wege vor Haus, Portal, Kiste und Tafeln bleiben frei
    if ([...flaeche(art, x, y), ...zusatz].some(([fx, fy]) => fx === k.x && fy === k.y + 1)) return 'Dieser Weg muss frei bleiben.';
  }
  return null;
}

/** Baut (ohne zu bezahlen; das macht das Spiel). Gibt das neue Objekt zurück. */
export function baue(dorf, art, x, y, now = Date.now()) {
  const o = { id: `o${dorf.naechsteId++}`, art, x, y };
  if (TIERE[art]) o.seit = now;
  const anbau = anbauWunsch(art, x, y);
  if (anbau) o.anbau = anbau;
  const kiste = kisteWunsch(art, x, y);
  if (kiste) o.kiste = kiste;
  if (BAUPLAENE[art]?.aufWasser) aufsWasser(dorf, o);
  dorf.objekte.push(o);
  return o;
}

/** Brücke oder Seerose auf einen gebauten Teich: der Teich geht darin auf (und kommt beim Abreißen zurück). */
function aufsWasser(dorf, o) {
  const teich = dorf.objekte.find((t) => t.art === 'teich' && t.x === o.x && t.y === o.y);
  if (teich) { dorf.objekte.splice(dorf.objekte.indexOf(teich), 1); o.aufTeich = true; }
  else delete o.aufTeich;
}

/** Vom Wasser weg (abreißen, verschieben): stand es auf einem gebauten Teich, ist der Teich wieder da. */
function teichZurueck(dorf, o) {
  if (o.aufTeich) dorf.objekte.push({ id: `o${dorf.naechsteId++}`, art: 'teich', x: o.x, y: o.y });
  delete o.aufTeich;
}

/** Verschieben: das Objekt steht danach auf x, y. Alles andere (Saat, Tiere, Arbeiter, Farben) bleibt. Prüfen vorher mit bauFehler(..., { ohne: o }). */
export function verschiebe(dorf, o, x, y) {
  if (!dorf.objekte.includes(o)) return false;
  if (BAUPLAENE[o.art]?.aufWasser) teichZurueck(dorf, o);
  o.x = x;
  o.y = y;
  if (BAUPLAENE[o.art]?.anbau) o.anbau = anbauWunsch(o.art, x, y);
  if (BAUPLAENE[o.art]?.kiste) o.kiste = kisteWunsch(o.art, x, y);
  if (BAUPLAENE[o.art]?.aufWasser) aufsWasser(dorf, o);
  return true;
}

/** Steht man vor dem eigenen Haus (Wand, Dach oder Tür)? */
export function istHaus(x, y) {
  return x >= 2 && x <= 5 && y >= 2 && y <= 4;
}

/**
 * Was kann man an diesem Ding umfärben? Liste von { was, name, optionen: { wert: Name }, jetzt }.
 * ziel: ein Objekt oder 'haus' (das eigene Haus).
 */
export function farbWahl(dorf, ziel, profil = null) {
  if (ziel === 'haus') {
    return [
      { was: 'dach', name: 'Dach', optionen: DACH_ALLE, jetzt: dorf.haus?.dach ?? profil?.dach ?? 'Yellow' },
      { was: 'wand', name: 'Wand', optionen: WANDFARBEN, jetzt: dorf.haus?.wand ?? 'creme' },
    ];
  }
  const b = BAUPLAENE[ziel?.art];
  if (!b) return [];
  if (b.haus && (!b.eigenbau || b.faerbbar)) {
    return [
      { was: 'dach', name: 'Dach', optionen: DACH_ALLE, jetzt: ziel.dach ?? b.haus.dach },
      { was: 'wand', name: 'Wand', optionen: WANDFARBEN, jetzt: ziel.wand ?? b.wandStandard ?? 'creme' },
    ];
  }
  if (BEETE.includes(ziel.art)) return [{ was: 'art', name: 'Blumen', optionen: Object.fromEntries(BEETE.map((a) => [a, BAUPLAENE[a].name.replace('Blumenbeet ', '')])), jetzt: ziel.art }];
  if (b.stile) return [{ was: 'stil', name: 'Farbe', optionen: b.stile, jetzt: ziel.stil ?? Object.keys(b.stile)[0] }];
  return [];
}

/** Umfärben (kostet nichts). Gibt true zurück, wenn es geklappt hat. */
export function faerbe(dorf, ziel, was, wert, profil = null) {
  const wahl = farbWahl(dorf, ziel, profil).find((w) => w.was === was);
  if (!wahl || !(wert in wahl.optionen)) return false;
  if (ziel === 'haus') { dorf.haus = { ...dorf.haus, [was]: wert }; return true; }
  ziel[was] = wert;
  return true;
}

/** Abreißen: gibt die Hälfte des Preises zurück (in Münzen). */
export function reisseAb(dorf, o) {
  const i = dorf.objekte.indexOf(o);
  if (i < 0) return 0;
  dorf.objekte.splice(i, 1);
  if (BAUPLAENE[o.art]?.aufWasser) teichZurueck(dorf, o);
  for (const [art, a] of Object.entries(ARBEITER)) if (a.ort === o.art) delete dorf.arbeiter[art];   // ohne Gebäude kein Arbeiter
  return Math.floor((BAUPLAENE[o.art]?.preis ?? 0) / 2);
}

// ---------- Felder ----------

/** Wachstum: -1 = leer, 0..2 = wächst, 3 = reif. */
export function stufe(o, now = Date.now()) {
  if (!o?.saat) return -1;
  const s = SAATEN[o.saat];
  const anteil = (now - o.seit) / (s.dauer * (o.tempo ?? 1) * MIN);
  return anteil >= 1 ? 3 : Math.min(2, Math.floor(anteil * 3));
}

/** Minuten, bis ein Feld reif ist. */
export function restMinuten(o, now = Date.now()) {
  if (!o?.saat) return 0;
  return Math.max(0, Math.ceil((o.seit + SAATEN[o.saat].dauer * (o.tempo ?? 1) * MIN - now) / MIN));
}

/** Säen. tempo 0.5 = doppelt so schnell (Gewächshaus in der Nähe, siehe wachsTempo). */
export function pflanze(o, saat, now = Date.now(), tempo = 1) {
  o.saat = saat;
  o.seit = now;
  if (tempo !== 1) o.tempo = tempo; else delete o.tempo;
  delete o.gegossen;                                             // neue Aussaat: darf wieder gegossen werden
}

/** Liegt ein Gebäude dieser Art höchstens "weit" Felder entfernt? */
function inDerNaehe(dorf, o, art, weit = 4) {
  return dorf.objekte.filter((g) => g.art === art).some((g) => o.x >= g.x - weit && o.x <= g.x + 3 + weit && o.y >= g.y - weit && o.y <= g.y + 2 + weit);
}

/** Wie schnell wächst Saat auf diesem Acker? 0.5 neben einem Gewächshaus, sonst 1. */
export function wachsTempo(dorf, o) {
  return dorf && inDerNaehe(dorf, o, 'gewaechshaus') ? 0.5 : 1;
}

const BLUMEN = new Set(['beet_rot', 'beet_gelb', 'beet_blau', 'beet_rosa', 'blumen', 'blumentopf', 'sonnenblumen', 'rosenbogen', 'herzhecke', 'kirschbaum', 'apfelbaum']);
/** Imkerei: je Blume in der Nähe (bis 4 Felder) arbeiten die Bienen 8 % schneller, höchstens 60 %. */
export function bienenTempo(dorf, o) {
  if (!dorf) return 1;
  const n = dorf.objekte.filter((b) => BLUMEN.has(b.art) && b.x >= o.x - 4 && b.x <= o.x + 7 && b.y >= o.y - 4 && b.y <= o.y + 6).length;
  return Math.max(0.4, 1 - 0.08 * n);
}

/** Erntet ein reifes Feld. Gibt { item, menge } zurück oder null. */
export function ernte(o, now = Date.now()) {
  if (stufe(o, now) !== 3) return null;
  const s = SAATEN[o.saat];
  delete o.saat;
  delete o.seit;
  delete o.gegossen;
  return { item: s.wird, menge: s.menge };
}

// ---------- Tiere ----------

/** Wie viel Ware im Stall bereitliegt. */
export function stallBereit(o, now = Date.now(), dorf = null) {
  const t = TIERE[o.art];
  if (!t) return 0;
  return Math.min(t.max, Math.floor((now - (o.seit ?? now)) / (stallTakt(o, dorf) * MIN)));
}

/** Minuten pro Stück Ware (Bienen sind mit Blumen in der Nähe schneller). */
export function stallTakt(o, dorf = null) {
  const t = TIERE[o.art];
  return t.alle * (o.art === 'imkerei' ? bienenTempo(dorf, o) : 1);
}

/** Holt die Ware ab. Gibt { item, menge } zurück (menge kann 0 sein). Gestreichelte Tiere geben ein Stück extra. */
export function stallAbholen(o, now = Date.now(), dorf = null) {
  const t = TIERE[o.art];
  const n = stallBereit(o, now, dorf);
  o.seit = n >= t.max ? now : (o.seit ?? now) + n * stallTakt(o, dorf) * MIN;
  const extra = n > 0 ? (o.bonus ?? 0) : 0;
  if (extra) delete o.bonus;
  return { item: t.ware, menge: n + extra, extra };
}

/** Einmal am Tag streicheln (tag = z. B. '2026-12-27'): true, wenn es heute das erste Mal war (dann gibt es ein Extra-Stück). */
export function streicheln(o, tag) {
  if (!TIERE[o?.art] || o.liebe === tag) return false;
  o.liebe = tag;
  o.bonus = 1;
  return true;
}

// ---------- Farmtruhe ----------

/** Legt Ernte in die Farmtruhe. */
export function inTruhe(dorf, item, menge) {
  dorf.truhe ??= {};
  dorf.truhe[item] = (dorf.truhe[item] ?? 0) + menge;
}

/** Wie viel insgesamt in der Farmtruhe liegt. */
export function truheAnzahl(dorf) {
  return Object.values(dorf?.truhe ?? {}).reduce((s, n) => s + n, 0);
}

/** Nimmt alles aus der Farmtruhe in den Beutel. Gibt [{ item, menge }] zurück. */
export function truheLeeren(dorf, items) {
  const out = Object.entries(dorf.truhe ?? {}).filter(([, n]) => n > 0).map(([item, menge]) => ({ item, menge }));
  for (const { item, menge } of out) items[item] = (items[item] ?? 0) + menge;
  dorf.truhe = {};
  return out;
}

// ---------- Wege für die Leute im Dorf ----------

const NACHBARN = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/**
 * Kürzester Weg (Breitensuche) von start zu einem der Ziele. frei(x, y): darf man dort stehen?
 * ziele: Liste von [x, y]. Gibt die Felder ohne den Start zurück ([] = schon da) oder null (kein Weg).
 */
export function wegSuchen(frei, start, ziele, max = 900) {
  const ziel = new Set(ziele.map(([x, y]) => `${x},${y}`));
  const key = (x, y) => `${x},${y}`;
  if (ziel.has(key(start.x, start.y))) return [];
  const von = new Map([[key(start.x, start.y), null]]);
  const schlange = [[start.x, start.y]];
  while (schlange.length && von.size < max) {
    const [x, y] = schlange.shift();
    for (const [dx, dy] of NACHBARN) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (von.has(k) || !frei(nx, ny)) continue;
      von.set(k, key(x, y));
      if (ziel.has(k)) {
        const weg = [];
        for (let c = k; c && c !== key(start.x, start.y); c = von.get(c)) weg.unshift(c.split(',').map(Number));
        return weg;
      }
      schlange.push([nx, ny]);
    }
  }
  return null;
}

/** Die vier Felder rund um x, y. */
export function rundum(x, y) {
  return NACHBARN.map(([dx, dy]) => [x + dx, y + dy]);
}

// ---------- Steinbruch ----------

/** Ist der Rohstoff an x,y (Erz, Holzstamm, Muschel, Kristall) gerade da? */
export function erzDa(dorf, x, y, now = Date.now()) {
  const rs = ROHSTOFFE[grund(dorf)[y]?.[x]];
  const t = dorf.erz?.[`${x},${y}`];
  return t == null || !rs || now - t >= rs.nach * MIN;
}

/** Rohstoff abbauen: { item, menge (1 oder 2), ton } oder null. */
export function bauAb(dorf, x, y, now = Date.now(), zufall = Math.random) {
  const rs = ROHSTOFFE[grund(dorf)[y]?.[x]];
  if (!rs || !erzDa(dorf, x, y, now)) return null;
  dorf.erz ??= {};
  dorf.erz[`${x},${y}`] = now;
  return { item: rs.item, menge: zufall() < rs.viel ? 2 : 1, ton: rs.ton };
}

/** Erz abbauen (alte Schreibweise): Anzahl Stück. */
export function bauErzAb(dorf, x, y, now = Date.now(), zufall = Math.random) {
  return bauAb(dorf, x, y, now, zufall)?.menge ?? 0;
}

// ---------- Dorfstufen und Land ----------

/** Ansehen des Dorfs: Gebautes (Preis / 20 und Zutaten), eingestellte Leute, gekauftes Land und erledigte Aufträge. */
export function ansehen(dorf) {
  let n = dorf.ruhm ?? 0;
  for (const o of dorf.objekte) {
    const b = BAUPLAENE[o.art];
    if (b) n += Math.floor((b.preis ?? 0) / 20) + Object.values(b.kosten ?? {}).reduce((s, k) => s + k, 0) + (b.plan ? 15 : 0);
  }
  n += Object.keys(dorf.arbeiter ?? {}).length * 10;
  n += Object.values(dorf.land ?? {}).filter(Boolean).length * 30;
  return n;
}

/** Die Stufe zu so viel Ansehen. */
export function stufeFuer(punkte) {
  return [...DORFSTUFEN].reverse().find((s) => punkte >= s.ab);
}

/** Erreichte Stufe (sinkt nie, auch wenn man abreißt). */
export function dorfStufe(dorf) {
  return Math.max(dorf.stufe ?? 1, stufeFuer(ansehen(dorf)).stufe);
}

/** Neue Stufe erreicht? Merkt sie sich und gibt sie zurück (sonst null). */
export function stufePruefen(dorf) {
  const jetzt = stufeFuer(ansehen(dorf)).stufe;
  if (jetzt <= (dorf.stufe ?? 1)) return null;
  dorf.stufe = jetzt;
  return DORFSTUFEN[jetzt - 1];
}

/** Warum man dieses Land (noch) nicht kaufen kann, oder null. */
export function landFehler(dorf, zone, geld) {
  const l = LAND[zone];
  if (!l) return 'Unbekanntes Land.';
  if (dorf.land?.[zone]) return 'Das gehört dir schon.';
  if (dorfStufe(dorf) < l.stufe) return `Ab Stufe ${l.stufe} (${DORFSTUFEN[l.stufe - 1].name}).`;
  if (l.braucht && !l.braucht.some((z) => dorf.land?.[z])) return `Erst ${l.braucht.map((z) => LAND[z].name).join(' oder ')} kaufen.`;
  if (geld < l.preis) return `Dir fehlen ${l.preis - geld} Münzen.`;
  return null;
}

export function kaufeLand(dorf, zone) {
  dorf.land = { ...dorf.land, [zone]: true };
}

/**
 * Alte Spielstände: steht etwas auf dem Platz der Auftragstafel, wird es daneben gestellt
 * (passt es nirgends hin, wird es abgerissen). Gibt { o, geld } zurück oder null.
 */
export function tafelFreiraeumen(dorf) {
  const markt = [];
  for (let y = MARKT.y0; y <= MARKT.y1; y++) for (let x = MARKT.x0; x <= MARKT.x1; x++) markt.push({ x, y });
  const o = [...NEUE_PLAETZE, ...markt].map((p) => objektAuf(dorf, p.x, p.y)).find((q) => q && !['reiseportal', 'dungeonportal', 'runenstein'].includes(q.art));   // Portale und Runenstein bleiben, wo sie sind
  if (!o) return null;
  const plaetze = [];
  for (let y = 1; y < 23; y++) for (let x = 1; x < 29; x++) plaetze.push([x, y]);
  plaetze.sort((a, b) => Math.hypot(a[0] - o.x, a[1] - o.y) - Math.hypot(b[0] - o.x, b[1] - o.y));
  const ziel = plaetze.find(([x, y]) => !bauFehler(dorf, o.art, x, y, { ohne: o }));
  if (ziel) { verschiebe(dorf, o, ...ziel); return { o, geld: 0 }; }
  return { o, geld: reisseAb(dorf, o) };
}

// ---------- Herstellen ----------

export function kannHerstellen(items, rezeptId) {
  return Object.entries(REZEPTE[rezeptId].aus).every(([id, n]) => (items[id] ?? 0) >= n);
}

export function stelleHer(items, rezeptId) {
  if (!kannHerstellen(items, rezeptId)) return false;
  const r = REZEPTE[rezeptId];
  for (const [id, n] of Object.entries(r.aus)) items[id] -= n;
  items[r.macht] = (items[r.macht] ?? 0) + 1;
  return true;
}

/** Nächste Schwert-Stufe (oder null, wenn schon das beste). */
export function naechstesSchwert(dorf) {
  return SCHWERTER.find((s) => s.stufe === (dorf.schwert ?? 1) + 1) ?? null;
}

/** Zusätzlicher Schaden durch das Schwert aus der Schmiede (Stufe 1 = 0). */
export function schwertBonus(dorf) {
  return Math.max(0, (dorf?.schwert ?? 1) - 1);
}

// ---------- Arbeiter ----------

/**
 * Lässt Bäcker und Schmied arbeiten, auch für die Zeit, in der das Spiel zu war.
 * Der Bauer arbeitet nur, wenn du selbst im Dorf bist: dann läuft er sichtbar über die Felder (dorfleben.js).
 * Bist du nicht da, wartet er mit der reifen Ernte auf dich (auch sein voller Korb wartet).
 * Gibt eine kleine Liste zurück, was passiert ist: [{ item, menge }].
 */
export function arbeiterTick(dorf, items, now = Date.now(), { laufen = false } = {}) {
  const a = dorf.arbeiter ?? {};
  if (a.bauer) a.bauer.seit = now;
  const werk = {};
  const lager = !!a.lagerist && dorf.objekte.some((o) => o.art === 'lagerhaus');
  for (const [wer, def] of Object.entries(ARBEITER)) {            // Bäcker, Müller, Weberin, Schmied: jeder hat sein Rezept
    const rezept = def.rezept;
    if (wer === 'schmied') continue;                                // der Schmied arbeitet mit der Schmiedekiste (schmiedeKreislauf)
    if (!rezept || !a[wer] || a[wer].pause) { if (a[wer]?.pause) a[wer].seit = now; continue; }   // Pause: arbeitet nicht, holt nichts nach
    const takt = ARBEITER[wer].alle * MIN;
    let n = Math.floor((now - a[wer].seit) / takt);
    a[wer].seit += n * takt;
    while (n-- > 0 && herstellenMitTruhe(dorf, items, rezept)) {
      const ware = REZEPTE[rezept].macht;
      if (lager) { dorf.vorrat ??= {}; const v = (dorf.vorrat[def.ort] ??= {}); v[ware] = (v[ware] ?? 0) + 1; continue; }   // mit Lagerist: wartet im Gebäude auf den Karren
      items[ware] = (items[ware] ?? 0) + 1;
      werk[ware] = (werk[ware] ?? 0) + 1;
    }
  }
  schmiedeKreislauf(dorf, now, laufen);                             // Schmiedknecht und Schmied (auch für die Zeit, in der das Spiel zu war)
  if (lager && !laufen && !a.lagerist.pause) { freigeben(dorf, 'lagerist'); lagerHintergrund(dorf, now); }   // Lagerist im Hintergrund: alles gleich ins Lager
  return Object.entries(werk).map(([item, menge]) => ({ item, menge }));
}

/** Erzfelsen im Dorf: [[x, y], ...]. */
export function erzFelsen(dorf) {
  const out = [];
  const gr = grund(dorf);
  for (let y = 0; y < gr.length; y++) for (let x = 0; x < (gr[y]?.length ?? 0); x++) if (ROHSTOFFE[gr[y][x]]?.item === 'erz') out.push([x, y]);
  return out;
}

/** Alles, was der Lagerist abholen kann: [{ art, o, waren: { id: n } }] (Gebäude-Vorrat, volle Ställe, Farmtruhe). */
export function lagerStopps(dorf, now = Date.now()) {
  const out = [];
  for (const o of dorf.objekte) {
    const v = dorf.vorrat?.[o.art];
    if (v && Object.values(v).some((n) => n > 0)) out.push({ art: 'vorrat', o });
    else if (TIERE[o.art] && stallBereit(o, now, dorf) > 0) out.push({ art: 'stall', o });
  }
  if (truheAnzahl(dorf) > 0) { const sch = dorf.objekte.find((o) => o.art === 'scheune'); if (sch) out.push({ art: 'truhe', o: sch }); }
  const schmiede = dorf.objekte.find((o) => o.art === 'schmiede');   // Schmiedekiste: nur fertiges Eisen und Erz über dem Vorrat
  if (schmiede && kisteAbholbar(dorf).anzahl > 0) out.push({ art: 'kiste', o: schmiede });
  return out;
}

/** Ein Stopp des Lageristen: die Waren abholen. Gibt { id: n } zurück. wer: wessen Reservierung eingelöst wird. */
export function lagerAbholen(dorf, stopp, now = Date.now(), wer = null) {
  const waren = {};
  if (stopp.art === 'vorrat') { const v = dorf.vorrat?.[stopp.o.art] ?? {}; for (const [id, n] of Object.entries(v)) if (n > 0) waren[id] = n; dorf.vorrat[stopp.o.art] = {}; }
  if (stopp.art === 'stall') { const e = stallAbholen(stopp.o, now, dorf); if (e.menge) waren[e.item] = e.menge; }
  if (stopp.art === 'truhe') { const leer = {}; for (const e of truheLeeren(dorf, leer)) waren[e.item] = e.menge; }
  if (stopp.art === 'kiste') {
    const k = schmiedekiste(dorf);
    const { eisen, erz } = kisteAbholbar(dorf, wer);
    if (eisen) { k.eisen -= eisen; waren.eisen = eisen; }
    if (erz) { k.erz -= erz; waren.erz = erz; }
  }
  return waren;
}

/** Waren ins Lagerhaus legen. */
export function insLager(dorf, waren) {
  dorf.lager ??= {};
  for (const [id, n] of Object.entries(waren)) if (n > 0) dorf.lager[id] = (dorf.lager[id] ?? 0) + n;
}

/** Ohne sichtbaren Lageristen: alles direkt ins Lager, auch die Farmtruhe (Bäcker und Müller holen ihre Zutaten auch aus dem Lager). */
function lagerHintergrund(dorf, now) {
  for (const s of lagerStopps(dorf, now)) insLager(dorf, lagerAbholen(dorf, s, now));
}

/** Verbraucht die Zutaten eines Rezepts, zuerst aus der Farmtruhe, dann aus dem Beutel. false = nicht genug da. */
function herstellenMitTruhe(dorf, items, rezeptId) {
  const aus = REZEPTE[rezeptId].aus;
  const truhe = dorf.truhe ?? {};
  const lager = dorf.lager ?? {};                                  // auch aus dem Lagerhaus
  if (!Object.entries(aus).every(([id, n]) => (truhe[id] ?? 0) + (lager[id] ?? 0) + (items[id] ?? 0) >= n)) return false;
  for (const [id, n] of Object.entries(aus)) {
    const ausTruhe = Math.min(n, truhe[id] ?? 0);
    if (ausTruhe) truhe[id] -= ausTruhe;
    const ausLager = Math.min(n - ausTruhe, lager[id] ?? 0);
    if (ausLager) lager[id] -= ausLager;
    if (n - ausTruhe - ausLager) items[id] -= n - ausTruhe - ausLager;
  }
  return true;
}

// ---------- Schmiedekiste und Reservierungen ----------
// Arbeiter planen Wege im Voraus. Was einer eingeplant hat, ist für die anderen reserviert, damit nie zwei dasselbe Stück holen.
// Die Reservierungen stehen nur im Speicher (nicht im Spielstand): Waren wandern erst beim Abholen, so geht beim Schließen nichts verloren.

const RESERVIERT = new WeakMap();                                  // dorf -> { wer: { 'ort:item': n } }
const reserv = (dorf) => { let r = RESERVIERT.get(dorf); if (!r) RESERVIERT.set(dorf, (r = {})); return r; };

/** Wie viel von item an ort (lager, kiste) andere als wer eingeplant haben. */
export function reserviert(dorf, ort, item, wer = null) {
  let n = 0;
  for (const [w, plan] of Object.entries(reserv(dorf))) if (w !== wer) n += plan[`${ort}:${item}`] ?? 0;
  return n;
}

/** wer plant n Stück item von ort ein. */
export function reservieren(dorf, wer, ort, item, n) {
  if (n <= 0) return;
  const plan = (reserv(dorf)[wer] ??= {});
  plan[`${ort}:${item}`] = (plan[`${ort}:${item}`] ?? 0) + n;
}

/** Alle Pläne von wer aufheben (abgeholt, abgebrochen oder Spiel im Hintergrund). */
export function freigeben(dorf, wer) {
  delete reserv(dorf)[wer];
}

/** Die Schmiedekiste (legt sie bei alten Spielständen an). */
export function schmiedekiste(dorf) {
  dorf.schmiedekiste ??= { erz: 0, eisen: 0 };
  return dorf.schmiedekiste;
}

const bestand = (dorf, ort) => (ort === 'kiste' ? schmiedekiste(dorf) : ort === 'lager' ? (dorf.lager ??= {}) : {});

/** Wie viel von item an ort wer nehmen darf: Bestand ohne das, was andere eingeplant haben. */
export function verfuegbar(dorf, ort, item, wer = null) {
  return Math.max(0, (bestand(dorf, ort)[item] ?? 0) - reserviert(dorf, ort, item, wer));
}

/** Was der Lagerist aus der Schmiedekiste mitnehmen darf: alles Eisen, Erz nur über dem Vorrat (SCHMIEDEKISTE_ERZ_MAX). */
export function kisteAbholbar(dorf, wer = null) {
  const k = schmiedekiste(dorf);
  const eisen = verfuegbar(dorf, 'kiste', 'eisen', wer);
  const erz = Math.max(0, k.erz - reserviert(dorf, 'kiste', 'erz', wer) - SCHMIEDEKISTE_ERZ_MAX);   // Überschuss, den noch kein anderer eingeplant hat
  return { eisen, erz, anzahl: eisen + erz };
}

/** Freier Platz für Erz in der Kiste (bis SCHMIEDEKISTE_ERZ_MAX); unterwegs: Erz, das schon zur Kiste getragen wird. */
export function kistePlatz(dorf, unterwegs = 0) {
  return Math.max(0, SCHMIEDEKISTE_ERZ_MAX - schmiedekiste(dorf).erz - unterwegs);
}

/** Der Schmied schmilzt einmal: Erz aus der Kiste (nur nicht eingeplantes), Eisen zurück in die Kiste. true = geklappt. */
export function schmiedSchmilzt(dorf) {
  const r = REZEPTE[ARBEITER.schmied.rezept];
  const k = schmiedekiste(dorf);
  if (!Object.entries(r.aus).every(([id, n]) => verfuegbar(dorf, 'kiste', id, 'schmied') >= n)) return false;
  for (const [id, n] of Object.entries(r.aus)) k[id] -= n;
  k[r.macht] = (k[r.macht] ?? 0) + 1;
  return true;
}

/** Ein Arbeitsgang des Schmiedknechts im Hintergrund: erst Erz von einem Felsen, sonst 1 Erz aus dem Lager (wenn Platz ist). */
export function knechtSchritt(dorf, t = Date.now()) {
  const k = schmiedekiste(dorf);
  const fels = erzFelsen(dorf).find(([x, y]) => erzDa(dorf, x, y, t));
  if (fels) {
    const e = bauAb(dorf, fels[0], fels[1], t);
    if (e) { k[e.item] = (k[e.item] ?? 0) + e.menge; return { item: e.item, menge: e.menge, von: 'fels' }; }
  }
  const lager = dorf.objekte.some((o) => o.art === 'lagerhaus');
  if (lager && kistePlatz(dorf) > 0 && verfuegbar(dorf, 'lager', 'erz', 'knecht') >= 1) {
    dorf.lager.erz -= 1;
    k.erz += 1;
    return { item: 'erz', menge: 1, von: 'lager' };
  }
  return null;
}

/**
 * Schmiedknecht und Schmied der Reihe nach, so wie die Zeit vergangen ist (auch während das Spiel zu war).
 * laufen = du bist im Dorf: dann läuft der Knecht sichtbar (dorfleben.js) und hier arbeitet nur der Schmied.
 */
function schmiedeKreislauf(dorf, now, laufen) {
  const a = dorf.arbeiter ?? {};
  const k = schmiedekiste(dorf);
  const schritte = [];
  const zeitplan = (wer, takt, art) => {
    const n = Math.floor((now - (a[wer].seit ?? now)) / takt);
    for (let i = 1; i <= n; i++) schritte.push([(a[wer].seit ?? now) + i * takt, art]);
    a[wer].seit = (a[wer].seit ?? now) + n * takt;
  };
  if (a.knecht && !a.knecht.pause) {
    if (laufen) a.knecht.seit = now;
    else {
      freigeben(dorf, 'knecht');                                     // sichtbare Pläne zählen nicht mehr
      const sack = a.knecht.sack ?? {};                              // was er gerade trug, kommt in die Kiste
      for (const [id, n] of Object.entries(sack)) if (n > 0) k[id] = (k[id] ?? 0) + n;
      a.knecht.sack = {};
      zeitplan('knecht', 2 * MIN, 'knecht');
    }
  }
  if (a.schmied) {
    if (a.schmied.pause) a.schmied.seit = now;                      // Pause: arbeitet nicht, holt nichts nach
    else zeitplan('schmied', ARBEITER.schmied.alle * MIN, 'schmied');
  }
  schritte.sort((p, q) => p[0] - q[0]);
  for (const [t, art] of schritte) {
    if (art === 'knecht') knechtSchritt(dorf, t);
    else schmiedSchmilzt(dorf);
  }
}

/** Gibt es das Gebäude, in dem dieser Arbeiter arbeitet? */
export function arbeitsplatz(dorf, wer) {
  return dorf.objekte.find((o) => o.art === ARBEITER[wer].ort) ?? null;
}

// ---------- Karte ----------

/**
 * Baut die Spielkarte des Dorfs aus dem Zustand.
 * @param {object} dorf    flags.dorf
 * @param {object} profil  flags.profil (Dorfname, Dachfarbe)
 * @param {object} opts    id: Karten-Id, besuch: true = Dorf eines anderen (nur ansehen), now
 */
export function dorfKarte(dorf, profil, { id = 'heimatdorf', besuch = false, now = Date.now() } = {}) {
  const rows = grund(dorf).map((r) => [...r]);
  const [dach, kante] = DACH[dorf.haus?.dach] ?? DACH[profil?.dach] ?? DACH.Yellow;
  for (let x = 2; x <= 5; x++) { rows[2][x] = dach; rows[3][x] = kante; }
  const interact = {};
  const npcs = [];
  const k = (x, y) => `${x},${y}`;
  const stil = {};                                               // Umfärben: Wandfarbe, Zaun-Stil, Fahnenfarbe ... pro Feld (draw.js liest es über fx.stil)
  if (dorf.haus?.wand) for (let x = 2; x <= 5; x++) stil[k(x, 4)] = dorf.haus.wand;
  interact[k(DORF_TUER.x, DORF_TUER.y)] = { dorf: 'haus', besuch };
  interact[k(DORF_KISTE.x, DORF_KISTE.y)] = { dorf: 'markt', besuch };
  interact[k(DORF_TAFEL.x, DORF_TAFEL.y)] = { dorf: 'bauen', besuch };
  interact[k(DORF_AUFTRAEGE.x, DORF_AUFTRAEGE.y)] = { dorf: 'auftraege', besuch };
  interact[k(DORF_POST.x, DORF_POST.y)] = { dorf: 'post', besuch };
  interact[k(DORF_PROJEKT.x, DORF_PROJEKT.y)] = { dorf: 'projekt', besuch };
  MARKT_STAENDE.forEach((m, i) => {                             // Marktstände: Händler stehen dahinter, am Stand kauft und verkauft man
    interact[k(m.x, m.y)] = { dorf: 'haendler', i, besuch };
    const h = HAENDLER[i];
    npcs.push({ key: `haendler${i}`, x: m.x, y: m.y - 1, dir: 'down', look: h.look, aktion: 'person', wander: 0, text: h.text });
  });
  npcs.push({ key: 'burgwache', x: 28, y: 9, dir: 'left', look: 'wache1', aktion: 'person', wander: 2, text: ['Ich bewache den Markt.', 'Hinter diesen Mauern ist das Dorf sicher, auch in der dunkelsten Nacht.'] });
  for (const [zone, l] of Object.entries(LAND)) for (const sch of l.schild) if (rows[sch.y][sch.x] === 'ɀ') interact[k(sch.x, sch.y)] = { dorf: 'land', zone, besuch };

  for (let y = 0; y < rows.length; y++) {                       // Rohstoffe: abgebaut sind sie Geröll, Baumstumpf, leerer Sand ...
    for (let x = 0; x < rows[y].length; x++) {
      const rs = ROHSTOFFE[rows[y][x]];
      if (!rs) continue;
      if (!erzDa(dorf, x, y, now)) rows[y][x] = rs.leer;
      else interact[k(x, y)] = { dorf: 'rohstoff', x, y, besuch };
    }
  }

  const staelle = [];
  for (const o of dorf.objekte) {
    const b = BAUPLAENE[o.art];
    if (!b) continue;
    if (b.haus) {
      const [d, e] = DACH[o.dach] ?? DACH[b.haus.dach];
      for (let i = 0; i < 4; i++) {
        rows[o.y][o.x + i] = b.eigenbau ?? d;                     // eigenbau: ein großes eigenes Bild (Zwergenschmiede)
        rows[o.y + 1][o.x + i] = b.eigenbau ?? (i === 1 ? EMBLEM[b.haus.emblem] : e);
        rows[o.y + 2][o.x + i] = b.eigenbau ?? (i === 2 ? 'Ð' : 'H');
        if (o.wand && !b.eigenbau) stil[k(o.x + i, o.y + 2)] = o.wand;
      }
      if (o.dach && !b.eigenbau) stil[k(o.x + 1, o.y + 1)] = o.dach;   // Schild auf dem Dach in der neuen Farbe
      const t = tuerVon(o);
      interact[k(t.x, t.y)] = { dorf: 'gebaeude', id: o.id, besuch };
      const ab = anbauOrt(dorf, o);
      if (ab) {                                                  // Farmtruhe oder Amboss vor dem Gebäude
        rows[ab.y][ab.x] = b.anbau.feld;
        interact[k(ab.x, ab.y)] = { dorf: b.anbau.art, id: o.id, besuch };
      }
      const ki = kisteOrt(dorf, o);
      if (ki) {                                                  // Schmiedekiste neben der Schmiede
        rows[ki.y][ki.x] = b.kiste.feld;
        interact[k(ki.x, ki.y)] = { dorf: b.kiste.art, id: o.id, besuch };
      }
      if (TIERE[o.art]) staelle.push(o);                          // Tiere kommen dazu, wenn alles steht (damit sie nicht auf Deko landen)
    } else {
      rows[o.y][o.x] = b.feld;
      if (o.stil) stil[k(o.x, o.y)] = o.stil;
      if (o.art === 'feld') interact[k(o.x, o.y)] = { dorf: 'feld', id: o.id, besuch };
      if (SITZE[o.art]) interact[k(o.x, o.y)] = { dorf: 'sitz', id: o.id, besuch };   // hinsetzen (auch zu zweit)
      if (o.art === 'tierkorb') interact[k(o.x, o.y)] = { dorf: 'tierkorb', id: o.id, besuch };
      if (o.art === 'runenstein') interact[k(o.x, o.y)] = { dorf: 'runenstein', id: o.id, besuch };
      if (o.art === 'reiseportal') interact[k(o.x, o.y)] = { portal: true };
      if (o.art === 'dungeonportal') interact[k(o.x, o.y)] = { dorf: 'dungeon', besuch };
    }
  }

  const frei = (x, y) => TILE_INFO[rows[y]?.[x]]?.solid === false && !interact[k(x, y)] && !npcs.some((n) => n.x === x && n.y === y);
  for (const o of staelle) {                                     // Tiere laufen vor ihrem Stall herum (antippen: sie machen Muh oder Gack)
    const tier = TIERE[o.art];
    const wunsch = [[0, 3], [3, 4], [1, 4], [2, 5]];
    const umgebung = [];                                         // steht dort Deko: nächster freier Platz um den Stall
    for (let r = 3; r <= 6; r++) for (let dy = -1; dy <= r; dy++) for (let dx = -2; dx <= 5; dx++) if (Math.max(Math.abs(dx - 1.5), Math.abs(dy - 1)) <= r) umgebung.push([dx, dy]);
    for (let i = 0; i < tier.anzahl; i++) {
      const platz = [wunsch[i], ...umgebung].find(([dx, dy]) => frei(o.x + dx, o.y + dy));
      if (!platz) continue;
      npcs.push({ key: `${o.id}:${i}`, x: o.x + platz[0], y: o.y + platz[1], dir: i % 2 ? 'left' : 'right', tier: tier.tier, stall: o.id, wander: tier.tier === 'huhn' ? 3 : 2, tempo: { huhn: 3.2, schaf: 1.6, schwein: 1.5 }[tier.tier] ?? 1.3, aktion: 'tier' });
    }
  }

  for (let y = 0; y < rows.length; y++) {                       // Wasser: hier kann man angeln (Teich, See, Meer)
    for (let x = 0; x < rows[y].length; x++) {
      if (rows[y][x] !== '~' || interact[k(x, y)]) continue;
      const amUfer = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => TILE_INFO[rows[y + dy]?.[x + dx]]?.solid === false);   // nur vom Ufer aus
      if (amUfer) interact[k(x, y)] = { dorf: 'angeln', x, y, besuch };
    }
  }

  const turm = dorf.objekte.find((o) => o.art === 'magierturm');   // der Zauberer spaziert vor seinem Turm
  if (turm) {
    const t = tuerVon(turm);
    const frei = [[t.x - 1, t.y + 1], [t.x + 1, t.y + 1], [t.x - 2, t.y + 1], [t.x, t.y + 2]].find(([x, y]) => ['.', ',', 'f'].includes(rows[y]?.[x]) && !npcs.some((n) => n.x === x && n.y === y));
    if (frei) npcs.push({ key: 'zauberer', rolle: 'zauberer', x: frei[0], y: frei[1], dir: 'down', look: 'magister', aktion: 'person', wander: 2, text: ['Ich bin der Zauberer.', 'Komm in meinen Turm, dann verstärke ich deine Zauber!'] });
  }

  for (const [wer, a] of Object.entries(ARBEITER)) {            // eingestellte Leute stehen neben ihrer Tür
    if (!dorf.arbeiter?.[wer]) continue;
    const platz = dorf.objekte.find((o) => o.art === a.ort);
    if (!platz) continue;
    const t = tuerVon(platz);
    const frei = [[t.x - 1, t.y + 1], [t.x + 1, t.y + 1], [t.x - 2, t.y + 1], [t.x + 2, t.y + 1], [t.x, t.y + 2]].find(([x, y]) => ['.', ',', 'f'].includes(rows[y]?.[x]) && !npcs.some((n) => n.x === x && n.y === y));
    if (!frei) continue;
    const selbst = wer === 'schmied' || ((wer === 'bauer' || a.laeuft) && !besuch);   // Bauer und Zwerg laufen selbst (dorfleben.js), der Bäcker spaziert vor seiner Tür
    npcs.push({ key: wer, rolle: wer, x: frei[0], y: frei[1], dir: 'down', look: a.look, aktion: 'person', wander: selbst ? 0 : 2, text: [`Ich bin dein ${a.name}.`, a.text] });
  }

  return {
    id,
    name: profil?.dorfname || 'Heimatdorf',
    dorf: true,
    besuch,
    rows: rows.map((r) => r.join('')),
    spawn: portalAnkunft(dorf, rows),
    respawn: { x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' },
    wiederbeginn: { x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' },
    warps: {},
    interact,
    npcs,
    stil,
    encounters: [],
  };
}

/** Nur für Tests: die Grundkarte. */
export const DORF_GRUND = grund({});
