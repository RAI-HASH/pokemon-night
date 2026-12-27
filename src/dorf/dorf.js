// Heimatdorf: Karte aus dem Dorf-Zustand bauen, Bauplätze prüfen, Felder, Tiere, Steinbruch und Arbeiter.
// Alles ohne Zeichnen, damit es sich am Computer testen lässt (tests/dorf.test.js). Daten: data/dorf/bauplaene.js.
//
// Dorf-Zustand (steht in flags.dorf und wird mitgespeichert):
//   objekte:  [{ id, art, x, y, saat?, seit? }]   gebaute Dinge; Felder merken Saat und Pflanzzeit, Ställe die letzte Abholung
//   erz:      { 'x,y': Zeitpunkt }                 abgebaute Erzfelsen (wachsen nach ERZ_NACHWACHSEN Minuten nach)
//   arbeiter: { bauer: { seit } }                  eingestellte Leute und wann sie zuletzt gearbeitet haben
//   schwert:  1..3                                 Stufe aus der Schmiede
//   truhe:    { weizen: 4, ... }                   Farmtruhe vor der Scheune (hier legt der Bauer die Ernte hinein)
// Gebäude mit Anbau (Farmtruhe, Amboss) merken sich, wo er steht: objekt.anbau = { x, y }

import { BAUPLAENE, EINMALIG, SAATEN, TIERE, REZEPTE, ARBEITER, ERZ_NACHWACHSEN, DORF_START, SCHWERTER } from '../../data/dorf/bauplaene.js';

const MIN = 60000;

// Grundkarte: 30 breit, 24 hoch. Y = Dach (wird durch die Dachfarbe ersetzt), Ð = Haustür, κ = Marktkiste,
// S = Bautafel, Ω = Portal, ê = Erzfelsen, - = Kies im Steinbruch.
const GRUND = [
  '##############################',
  '#............................#',
  '#.YYYY...........f.....f.....#',
  '#.yyyy.......................#',
  '#.HHÐHκ....S.......Ω.........#',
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

export const DORF_TUER = { x: 4, y: 4 };            // Haustür
export const DORF_PORTAL = { x: 19, y: 4 };
export const DORF_KISTE = { x: 6, y: 4 };
export const DORF_TAFEL = { x: 11, y: 4 };
export const DORF_ANKUNFT = { x: 19, y: 5, dir: 'down' };   // hier kommt man aus dem Portal

const DACH = { Green: ['R', 'r'], Blue: ['B', 'b'], Yellow: ['Y', 'y'], Purple: ['N', 'n'], Red: ['Ŕ', 'ŕ'], Brown: ['Ƀ', 'ƀ'], Stone: ['Ś', 'ś'] };
const EMBLEM = { ei: 'ǝ', milch: 'ǜ', weizen: 'ǚ', brot: 'ǘ', amboss: 'ǖ' };
const BEBAUBAR = new Set(['.', 'f']);

/** Neues, leeres Dorf mit vier Äckern vor dem Haus. */
export function neuesDorf(now = Date.now()) {
  const objekte = [];
  for (let i = 0; i < 4; i++) objekte.push({ id: `start${i}`, art: 'feld', x: 7 + i, y: 7 });
  return { objekte, erz: {}, arbeiter: {}, schwert: 1, angelegt: now, naechsteId: 1 };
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
  }
  return m;
}

/** Wunschplatz des Anbaus (Farmtruhe, Amboss) für ein Gebäude mit der linken oberen Ecke x, y. */
export function anbauWunsch(art, x, y) {
  const a = BAUPLAENE[art]?.anbau;
  return a ? { x: x + a.felder[0][0], y: y + a.felder[0][1] } : null;
}

const SCHLUESSEL_WEGE = () => [DORF_TUER, DORF_PORTAL, DORF_KISTE, DORF_TAFEL].map((k) => `${k.x},${k.y + 1}`);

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
    if (BEBAUBAR.has(GRUND[y]?.[x]) && !besetzt.has(key) && !vorTueren.has(key) && !wege.includes(key)) return { x, y };
  }
  return null;
}

/** Alte Spielstände: Gebäude ohne gespeicherten Anbau bekommen einen Platz (gibt true zurück, wenn sich etwas geändert hat). */
export function anbauNachruesten(dorf) {
  let neu = false;
  for (const o of dorf.objekte) {
    if (!BAUPLAENE[o.art]?.anbau || o.anbau) continue;
    const ort = anbauOrt(dorf, o);
    if (ort) { o.anbau = ort; neu = true; }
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
export function bauFehler(dorf, art, x, y, { spieler = null, figuren = [] } = {}) {
  const b = BAUPLAENE[art];
  if (!b) return 'Unbekannter Bauplan.';
  if (EINMALIG.has(art) && dorf.objekte.some((o) => o.art === art)) return `Du hast schon eine ${b.name}.`;
  const besetzt = belegt(dorf);
  const anbau = anbauWunsch(art, x, y);
  const vorTueren = new Set(dorf.objekte.filter((o) => BAUPLAENE[o.art]?.haus).map((o) => { const t = tuerVon(o); return `${t.x},${t.y + 1}`; }));
  for (const [fx, fy] of [...flaeche(art, x, y), ...(anbau ? [[anbau.x, anbau.y]] : [])]) {   // Gebäude samt Farmtruhe oder Amboss davor
    if (vorTueren.has(`${fx},${fy}`)) return 'Vor der Tür muss Platz sein.';
    if (!BEBAUBAR.has(GRUND[fy]?.[fx])) return 'Hier ist kein freier Bauplatz.';
    if (besetzt.has(`${fx},${fy}`)) return 'Hier steht schon etwas.';
    if (spieler && spieler.x === fx && spieler.y === fy) return 'Du stehst im Weg.';
    if (figuren.some((n) => n.x === fx && n.y === fy)) return 'Hier steht jemand.';
  }
  if (b.haus) {                                                 // vor der Tür muss man stehen können
    const t = tuerVon({ x, y });
    const vor = GRUND[t.y + 1]?.[t.x];
    if (!vor || vor === '#' || besetzt.has(`${t.x},${t.y + 1}`)) return 'Vor der Tür muss Platz sein.';
  }
  for (const k of [DORF_TUER, DORF_PORTAL, DORF_KISTE, DORF_TAFEL]) {   // Wege vor Haus, Portal, Kiste und Tafel bleiben frei
    if ([...flaeche(art, x, y), ...(anbau ? [[anbau.x, anbau.y]] : [])].some(([fx, fy]) => fx === k.x && fy === k.y + 1)) return 'Dieser Weg muss frei bleiben.';
  }
  return null;
}

/** Baut (ohne zu bezahlen; das macht das Spiel). Gibt das neue Objekt zurück. */
export function baue(dorf, art, x, y, now = Date.now()) {
  const o = { id: `o${dorf.naechsteId++}`, art, x, y };
  if (TIERE[art]) o.seit = now;
  const anbau = anbauWunsch(art, x, y);
  if (anbau) o.anbau = anbau;
  dorf.objekte.push(o);
  return o;
}

/** Abreißen: gibt die Hälfte des Preises zurück (in Münzen). */
export function reisseAb(dorf, o) {
  const i = dorf.objekte.indexOf(o);
  if (i < 0) return 0;
  dorf.objekte.splice(i, 1);
  for (const [art, a] of Object.entries(ARBEITER)) if (a.ort === o.art) delete dorf.arbeiter[art];   // ohne Gebäude kein Arbeiter
  return Math.floor((BAUPLAENE[o.art]?.preis ?? 0) / 2);
}

// ---------- Felder ----------

/** Wachstum: -1 = leer, 0..2 = wächst, 3 = reif. */
export function stufe(o, now = Date.now()) {
  if (!o?.saat) return -1;
  const s = SAATEN[o.saat];
  const anteil = (now - o.seit) / (s.dauer * MIN);
  return anteil >= 1 ? 3 : Math.min(2, Math.floor(anteil * 3));
}

/** Minuten, bis ein Feld reif ist. */
export function restMinuten(o, now = Date.now()) {
  if (!o?.saat) return 0;
  return Math.max(0, Math.ceil((o.seit + SAATEN[o.saat].dauer * MIN - now) / MIN));
}

export function pflanze(o, saat, now = Date.now()) {
  o.saat = saat;
  o.seit = now;
}

/** Erntet ein reifes Feld. Gibt { item, menge } zurück oder null. */
export function ernte(o, now = Date.now()) {
  if (stufe(o, now) !== 3) return null;
  const s = SAATEN[o.saat];
  delete o.saat;
  delete o.seit;
  return { item: s.wird, menge: s.menge };
}

// ---------- Tiere ----------

/** Wie viel Ware im Stall bereitliegt. */
export function stallBereit(o, now = Date.now()) {
  const t = TIERE[o.art];
  if (!t) return 0;
  return Math.min(t.max, Math.floor((now - (o.seit ?? now)) / (t.alle * MIN)));
}

/** Holt die Ware ab. Gibt { item, menge } zurück (menge kann 0 sein). Gestreichelte Tiere geben ein Stück extra. */
export function stallAbholen(o, now = Date.now()) {
  const t = TIERE[o.art];
  const n = stallBereit(o, now);
  o.seit = n >= t.max ? now : (o.seit ?? now) + n * t.alle * MIN;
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

/** Ist der Erzfelsen an x,y gerade da? */
export function erzDa(dorf, x, y, now = Date.now()) {
  const t = dorf.erz?.[`${x},${y}`];
  return t == null || now - t >= ERZ_NACHWACHSEN * MIN;
}

/** Erz abbauen: 1 bis 2 Stück. */
export function bauErzAb(dorf, x, y, now = Date.now(), zufall = Math.random) {
  if (GRUND[y]?.[x] !== 'ê' || !erzDa(dorf, x, y, now)) return 0;
  dorf.erz ??= {};
  dorf.erz[`${x},${y}`] = now;
  return zufall() < 0.35 ? 2 : 1;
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
 * Lässt die eingestellten Leute arbeiten, auch für die Zeit, in der das Spiel zu war.
 * Gibt eine kleine Liste zurück, was passiert ist: [{ item, menge }].
 */
export function arbeiterTick(dorf, items, now = Date.now(), { bauerSichtbar = false } = {}) {
  const ergebnis = {};
  const plus = (id, n) => { if (n) { inTruhe(dorf, id, n); ergebnis[id] = (ergebnis[id] ?? 0) + n; } };   // die Ernte des Bauern kommt in die Farmtruhe
  const a = dorf.arbeiter ?? {};
  if (a.bauer && !bauerSichtbar && a.bauer.korb) {                   // was er noch im Korb hatte, liegt jetzt in der Truhe
    for (const [id, n] of Object.entries(a.bauer.korb)) plus(id, n);
    delete a.bauer.korb;
  }
  if (a.bauer && bauerSichtbar) a.bauer.seit = now;                   // man sieht ihm gerade zu: dann läuft er selbst über die Felder (dorfleben.js)
  else if (a.bauer) {
    for (const o of dorf.objekte.filter((f) => f.art === 'feld')) {
      for (let runde = 0; runde < 40; runde++) {
        if (!o.saat) {                                                // leeres Feld: mit der Saat besäen, von der am meisten da ist
          const saat = Object.keys(SAATEN).filter((s) => (items[s] ?? 0) > 0).sort((x, y) => items[y] - items[x])[0];
          if (!saat) break;
          items[saat] -= 1;
          pflanze(o, saat, Math.max(a.bauer.seit, now - MIN));
          continue;
        }
        if (stufe(o, now) !== 3) break;
        const saat = o.saat;
        const reifSeit = o.seit + SAATEN[saat].dauer * MIN;
        const e = ernte(o, now);
        plus(e.item, e.menge);
        if ((items[saat] ?? 0) > 0) { items[saat] -= 1; pflanze(o, saat, reifSeit); }   // gleich wieder säen (ab dem Zeitpunkt, an dem es reif war)
      }
    }
    a.bauer.seit = now;
  }
  const werk = {};
  for (const [wer, rezept] of [['baecker', 'brot'], ['schmied', 'eisen']]) {
    if (!a[wer]) continue;
    const takt = ARBEITER[wer].alle * MIN;
    let n = Math.floor((now - a[wer].seit) / takt);
    a[wer].seit += n * takt;
    while (n-- > 0 && herstellenMitTruhe(dorf, items, rezept)) {
      items[REZEPTE[rezept].macht] = (items[REZEPTE[rezept].macht] ?? 0) + 1;
      werk[REZEPTE[rezept].macht] = (werk[REZEPTE[rezept].macht] ?? 0) + 1;
    }
  }
  return [
    ...Object.entries(ergebnis).map(([item, menge]) => ({ item, menge, truhe: true })),
    ...Object.entries(werk).map(([item, menge]) => ({ item, menge })),
  ];
}

/** Verbraucht die Zutaten eines Rezepts, zuerst aus der Farmtruhe, dann aus dem Beutel. false = nicht genug da. */
function herstellenMitTruhe(dorf, items, rezeptId) {
  const aus = REZEPTE[rezeptId].aus;
  const truhe = dorf.truhe ?? {};
  if (!Object.entries(aus).every(([id, n]) => (truhe[id] ?? 0) + (items[id] ?? 0) >= n)) return false;
  for (const [id, n] of Object.entries(aus)) {
    const ausTruhe = Math.min(n, truhe[id] ?? 0);
    if (ausTruhe) truhe[id] -= ausTruhe;
    if (n - ausTruhe) items[id] -= n - ausTruhe;
  }
  return true;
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
  const rows = GRUND.map((r) => [...r]);
  const [dach, kante] = DACH[profil?.dach] ?? DACH.Yellow;
  for (let x = 2; x <= 5; x++) { rows[2][x] = dach; rows[3][x] = kante; }
  const interact = {};
  const npcs = [];
  const k = (x, y) => `${x},${y}`;
  interact[k(DORF_TUER.x, DORF_TUER.y)] = { dorf: 'haus', besuch };
  interact[k(DORF_KISTE.x, DORF_KISTE.y)] = { dorf: 'markt', besuch };
  interact[k(DORF_TAFEL.x, DORF_TAFEL.y)] = { dorf: 'bauen', besuch };
  interact[k(DORF_PORTAL.x, DORF_PORTAL.y)] = { portal: true };

  for (let y = 0; y < rows.length; y++) {                       // Steinbruch: abgebaute Felsen sind Geröll
    for (let x = 0; x < rows[y].length; x++) {
      if (rows[y][x] !== 'ê') continue;
      if (!erzDa(dorf, x, y, now)) rows[y][x] = 'ë';
      else interact[k(x, y)] = { dorf: 'erz', x, y, besuch };
    }
  }

  for (const o of dorf.objekte) {
    const b = BAUPLAENE[o.art];
    if (!b) continue;
    if (b.haus) {
      const [d, e] = DACH[b.haus.dach];
      for (let i = 0; i < 4; i++) {
        rows[o.y][o.x + i] = b.eigenbau ?? d;                     // eigenbau: ein großes eigenes Bild (Zwergenschmiede)
        rows[o.y + 1][o.x + i] = b.eigenbau ?? (i === 1 ? EMBLEM[b.haus.emblem] : e);
        rows[o.y + 2][o.x + i] = b.eigenbau ?? (i === 2 ? 'Ð' : 'H');
      }
      const t = tuerVon(o);
      interact[k(t.x, t.y)] = { dorf: 'gebaeude', id: o.id, besuch };
      const ab = anbauOrt(dorf, o);
      if (ab) {                                                  // Farmtruhe oder Amboss vor dem Gebäude
        rows[ab.y][ab.x] = b.anbau.feld;
        interact[k(ab.x, ab.y)] = { dorf: b.anbau.art, id: o.id, besuch };
      }
      const tier = TIERE[o.art];
      if (tier) {                                                // Tiere laufen vor ihrem Stall herum (antippen: sie machen Muh oder Gack)
        const plaetze = [[0, 3], [3, 4], [1, 4], [2, 5]];
        for (let i = 0; i < tier.anzahl; i++) {
          const [dx, dy] = plaetze[i];
          npcs.push({ key: `${o.id}:${i}`, x: o.x + dx, y: o.y + dy, dir: i % 2 ? 'left' : 'right', tier: tier.tier, stall: o.id, wander: tier.tier === 'huhn' ? 3 : 2, tempo: tier.tier === 'huhn' ? 3.2 : 1.3, aktion: 'tier' });
        }
      }
    } else {
      rows[o.y][o.x] = b.feld;
      if (o.art === 'feld') interact[k(o.x, o.y)] = { dorf: 'feld', id: o.id, besuch };
    }
  }

  for (const [wer, a] of Object.entries(ARBEITER)) {            // eingestellte Leute stehen neben ihrer Tür
    if (!dorf.arbeiter?.[wer]) continue;
    const platz = dorf.objekte.find((o) => o.art === a.ort);
    if (!platz) continue;
    const t = tuerVon(platz);
    const frei = [[t.x - 1, t.y + 1], [t.x + 1, t.y + 1], [t.x - 2, t.y + 1], [t.x + 2, t.y + 1], [t.x, t.y + 2]].find(([x, y]) => ['.', ',', 'f'].includes(rows[y]?.[x]) && !npcs.some((n) => n.x === x && n.y === y));
    if (!frei) continue;
    const selbst = wer === 'schmied' || (wer === 'bauer' && !besuch);   // Bauer und Zwerg laufen selbst (dorfleben.js), der Bäcker spaziert vor seiner Tür
    npcs.push({ key: wer, rolle: wer, x: frei[0], y: frei[1], dir: 'down', look: a.look, aktion: 'person', wander: selbst ? 0 : 2, text: [`Ich bin dein ${a.name}.`, a.text] });
  }

  return {
    id,
    name: profil?.dorfname || 'Heimatdorf',
    dorf: true,
    besuch,
    rows: rows.map((r) => r.join('')),
    spawn: { ...DORF_ANKUNFT },
    respawn: { x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' },
    wiederbeginn: { x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' },
    warps: {},
    interact,
    npcs,
    encounters: [],
  };
}

/** Nur für Tests: die Grundkarte. */
export const DORF_GRUND = GRUND;
