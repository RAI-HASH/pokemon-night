// Aussehen der Abenteuer-Gegner (Pixelfiguren im Stil von drawPerson in src/world/draw.js, eigener Entwurf).
//   Nahkämpfer  = Skelette:  Skelettkrieger (Helm + Schwert), Skelettspringer (Holzschild, springt)
//   Fernkämpfer = Magier:    Spitzhut, Gesicht im Schatten mit glühenden Augen, Stab mit Kugel
//   Boss        = Knochenritter: doppelt so groß, Hörnerhelm, Brustpanzer, Schulterplatten, Großschwert
// Gezeichnet wird in 16x16 „Kunstpixeln“ pro Feld; links/rechts ist gespiegelt.

import { spinne, wolf, ork, goblin } from './tierbild.js';

const OUT = '#1d1a2e';
const sterne = (rect, benommen, time) => { if (benommen) for (let i = 0; i < 3; i++) { const w = time * 5 + (i * Math.PI * 2) / 3; rect(7.5 + Math.cos(w) * 5, -3 + Math.sin(w) * 1.2, 1, 1, '#ffe060'); } };
const KNOCHEN = '#ece6d6', KNOCHEN_DUNKEL = '#b3a88f', HOEHLE = '#2a2238';

/** Farben je Gegnerart. */
export const BILD = {
  schatten: { name: 'Skelettkrieger', augen: '#ff5a3a', helm: '#6f6a78', helmDunkel: '#4a4652', klinge: '#d8e0ec', klingeDunkel: '#8e98a8', griff: '#7a4a24', gold: '#e8c040' },
  hopser: { name: 'Skelettspringer', augen: '#5ae8ff', holz: '#8a5a2a', holzDunkel: '#5e3a1a', beschlag: '#b8bcc8' },
  boss: { name: 'Knochenritter', augen: '#ff3030', helm: '#4a4652', helmDunkel: '#2e2b36', horn: '#e8dcc0', hornDunkel: '#a89c80', klinge: '#d8e0ec', klingeDunkel: '#8e98a8', griff: '#5a2a1a', gold: '#e8c040', ruestung: '#5a5668', ruestungHell: '#8a86a0', ruestungDunkel: '#3a3646' },
  spucker: { name: 'Magier', augen: '#ffd84a', robe: '#5a3a8a', robeDunkel: '#3e2766', robeHell: '#7a56b0', gold: '#e8c040', gesicht: '#140f22', stab: '#7a4a24', kugel: '#ff6ad5', kugelHell: '#ffd0f4' },
};

/** Farbe der Teilchen, wenn ein Gegner zerfällt. */
export const ZERFALL = { spinne: ['#4a3428', '#c8302a'], wolf: ['#5c5c6a', '#8c8c9c'], ork: ['#5e8a3a', '#6a4628'], goblin: ['#9aaa44', '#7a5a3a'], boss: ['#ece6d6', '#e8c040'], schatten: ['#ece6d6', '#b3a88f'], hopser: ['#ece6d6', '#8a5a2a'], spucker: ['#7a56b0', '#ff6ad5'], geist: ['#9ab0e8', '#e0f0ff'], flammenschaedel: ['#ff8a20', '#efe6d0'], daemonenfuerst: ['#ff3a5a', '#2a0a14'] };

/**
 * Zeichnet einen Gegner. ox/oy = linke obere Ecke des Feldes in Bildschirmpixeln.
 * schritt = Laufbild (0/1), aua = blitzt weiß, zauber = 0..1 (Magier lädt einen Zauber auf),
 * benommen = Boss ist nach dem Aufprall benommen (graue Augen, Sternchen), wut = Boss holt aus (Augen glühen heller).
 */
export function zeichneGegnerBild(ctx, art, ox, oy, T, dir, { schritt = 0, laeuft = false, aua = false, zauber = 0, time = 0, hoch = 0, benommen = false, wut = false, zustand = 'ruhe', anteil = 1, alpha = false } = {}) {
  const boss = art === 'boss' || art === 'flammenschaedel' || art === 'daemonenfuerst';
  const u = (T / 16) * (boss ? 2 : 1);                             // Boss: doppelt so groß, um sein Feld herum nach oben gewachsen
  if (boss) { ox -= T / 2; oy -= T * 0.85; }
  let B = BILD[art];
  if (benommen) B = { ...B, augen: '#8a8a9a' };
  else if (wut) B = { ...B, augen: Math.floor(time * 20) % 2 ? '#ffffff' : '#ff6040' };
  const seite = dir === 'left' || dir === 'right';
  const flip = dir === 'left';                                     // Seitenansicht ist nach rechts gezeichnet
  const fx = (x, w = 1) => (flip ? 16 - x - w : x);
  const f = (c) => (aua && c !== OUT ? '#ffffff' : c);             // getroffen: alles weiß aufblitzen
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = f(c);
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const umriss = (teile) => { for (const [x, y, w, h] of teile) rect(x - 1, y - 1, w + 2, h + 2, OUT); };

  // Schatten am Boden (bleibt beim Sprung unten)
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(Math.round(ox + 4 * u), Math.round(oy + (14 + hoch * 7) * u), Math.ceil(8 * u), Math.ceil(2 * u));

  if (art === 'spinne') { spinne(rect, fx, dir, schritt, laeuft, time); return sterne(rect, benommen, time); }
  if (art === 'wolf') { wolf(rect, fx, dir, seite, schritt, laeuft, time, alpha); return sterne(rect, benommen, time); }
  if (art === 'ork') { ork(rect, fx, dir, seite, schritt, laeuft); return sterne(rect, benommen, time); }
  if (art === 'goblin') { goblin(rect, fx, dir, seite, schritt, laeuft, zauber); return sterne(rect, benommen, time); }
  if (art === 'spucker') return magier(rect, umriss, fx, B, dir, seite, schritt, laeuft, zauber, time);
  if (art === 'geist') { ctx.globalAlpha = 0.78 + 0.12 * Math.sin(time * 7 + ox); geist(rect, fx, dir, seite, time); ctx.globalAlpha = 1; return; }
  if (art === 'flammenschaedel') { schaedel(rect, time, wut, zustand, anteil); return sterne(rect, benommen, time); }
  if (art === 'daemonenfuerst') { fuerst(rect, fx, time, wut, zustand, schritt, laeuft, anteil); return sterne(rect, benommen, time); }
  skelett(rect, umriss, fx, B, art, dir, seite, schritt, laeuft);
  if (benommen) {                                                  // Sternchen kreisen über dem Kopf
    for (let i = 0; i < 3; i++) {
      const w = time * 5 + (i * Math.PI * 2) / 3;
      rect(7.5 + Math.cos(w) * 5, -5 + Math.sin(w) * 1.2, 1, 1, '#ffe060');
    }
  }
}

function skelett(rect, umriss, fx, B, art, dir, seite, schritt, laeuft) {
  const boss = art === 'boss';
  const krieger = art === 'schatten' || boss;
  const a = laeuft && schritt % 2 === 1, b = laeuft && !a;
  const beinL = a ? 2 : 3, beinR = b ? 2 : 3;
  const vorne = dir === 'down', hinten = dir === 'up';

  // Was hinter dem Körper liegt
  if (hinten && krieger) schwert(rect, umriss, 2, B, true, boss);
  if (hinten && !krieger) schild(rect, umriss, 11, B, true);

  // Umriss des Körpers
  const teile = seite
    ? [[7, 10, 2, 1], [7, 11, 1, beinL], [8, 11, 1, beinR], [6, 6, 4, 4], [fx(8, 1), 6, 1, 5], [4, 0, 8, 6]]
    : [[5, 10, 6, 1], [6, 11, 1, beinL], [9, 11, 1, beinR], [5, 6, 6, 4], [3, 6, 1, 5], [12, 6, 1, 5], [4, 0, 8, 6]];
  umriss(teile);

  // Beine und Füße
  if (seite) {
    rect(7, 10, 2, 1, KNOCHEN);
    rect(7, 11, 1, beinL, KNOCHEN); rect(8, 11, 1, beinR, KNOCHEN_DUNKEL);
    rect(fx(7, 2), 10 + beinL, 2, 1, KNOCHEN); rect(fx(8, 2), 10 + beinR, 2, 1, KNOCHEN_DUNKEL);
  } else {
    rect(5, 10, 6, 1, KNOCHEN);                                    // Becken
    rect(6, 11, 1, beinL, KNOCHEN); rect(9, 11, 1, beinR, KNOCHEN);
    rect(5, 10 + beinL, 2, 1, KNOCHEN); rect(9, 10 + beinR, 2, 1, KNOCHEN);
  }

  // Brustkorb: Rippen mit Lücken, Wirbelsäule in der Mitte
  if (seite) {
    rect(6, 6, 4, 4, KNOCHEN);
    rect(fx(6, 2), 7, 2, 1, HOEHLE); rect(fx(6, 2), 9, 2, 1, HOEHLE);
    rect(fx(8, 1), 6, 1, 5, KNOCHEN_DUNKEL);                       // Arm
  } else {
    rect(5, 6, 6, 4, KNOCHEN);
    rect(5, 7, 2, 1, HOEHLE); rect(9, 7, 2, 1, HOEHLE);
    rect(5, 9, 2, 1, HOEHLE); rect(9, 9, 2, 1, HOEHLE);
    rect(7, 6, 2, 4, hinten ? KNOCHEN_DUNKEL : KNOCHEN);
    rect(3, 6, 1, 5, KNOCHEN); rect(12, 6, 1, 5, KNOCHEN);         // Arme
    rect(3, 6, 2, 1, KNOCHEN); rect(11, 6, 2, 1, KNOCHEN);         // Schultern
  }

  // Schädel
  rect(4, 0, 8, 6, KNOCHEN);
  rect(4, 5, 8, 1, KNOCHEN_DUNKEL);
  if (vorne) {
    rect(5, 2, 2, 2, HOEHLE); rect(9, 2, 2, 2, HOEHLE);            // Augenhöhlen
    rect(6, 3, 1, 1, B.augen); rect(9, 3, 1, 1, B.augen);          // glühende Augen
    rect(7, 4, 2, 1, HOEHLE);                                      // Nase
    rect(5, 5, 6, 1, KNOCHEN); rect(6, 5, 1, 1, HOEHLE); rect(8, 5, 1, 1, HOEHLE);   // Zähne
  } else if (hinten) {
    rect(7, 1, 1, 3, KNOCHEN_DUNKEL);                              // Riss im Hinterkopf
  } else {
    rect(fx(8, 2), 2, 2, 2, HOEHLE); rect(fx(9, 1), 3, 1, 1, B.augen);
    rect(fx(11, 1), 4, 1, 1, HOEHLE);
    rect(fx(8, 4), 5, 4, 1, KNOCHEN); rect(fx(9, 1), 5, 1, 1, HOEHLE); rect(fx(11, 1), 5, 1, 1, HOEHLE);
  }

  // Knochenritter: Brustpanzer und Schulterplatten über den Rippen
  if (boss) {
    if (seite) {
      umriss([[6, 6, 4, 2], [fx(7, 3), 5, 3, 2]]);
      rect(6, 6, 4, 2, B.ruestung); rect(6, 6, 4, 1, B.ruestungHell);
      rect(fx(7, 3), 5, 3, 2, B.ruestungDunkel); rect(fx(7, 3), 5, 3, 1, B.ruestung);
    } else {
      umriss([[5, 6, 6, 2], [2, 5, 3, 2], [11, 5, 3, 2]]);
      rect(5, 6, 6, 2, hinten ? B.ruestungDunkel : B.ruestung);
      if (!hinten) { rect(5, 6, 6, 1, B.ruestungHell); rect(7, 7, 2, 1, B.gold); }
      rect(2, 5, 3, 2, B.ruestung); rect(11, 5, 3, 2, B.ruestung);
      rect(2, 5, 3, 1, B.ruestungHell); rect(11, 5, 3, 1, B.ruestungHell);
    }
  }

  // Helm (Krieger)
  if (krieger) {
    umriss([[4, -1, 8, 3], [3, 1, 10, 1]]);
    rect(4, -1, 8, 3, B.helm);
    rect(3, 1, 10, 1, B.helmDunkel);                               // Krempe
    rect(7, -1, 2, 2, B.gold);                                     // Kamm
    if (vorne) rect(4, -1, 8, 1, boss ? '#6a6676' : '#8f8a98');
  }
  if (boss) {                                                      // Hörner am Helm (der Ritter stürmt wie ein Stier)
    // ein Horn: Ansatz am Helm, nach außen und oben geschwungen (x0 = Ansatz, r = Richtung nach außen)
    const horn = (x0, r) => {
      const sx = x0 + r * 2 + (r > 0 ? 1 : 0);                      // Spitze ganz außen
      umriss([[x0, 0, 2, 1], [x0 + r, -1, 2, 1], [sx, -4, 1, 3]]);
      rect(x0, 0, 2, 1, B.hornDunkel);
      rect(x0 + r, -1, 2, 1, B.horn);
      rect(sx, -3, 1, 2, B.horn);
      rect(sx, -4, 1, 1, '#ffffff');                                 // helle Spitze
    };
    if (seite) horn(flipX(fx, 11), fx(0, 1) === 0 ? 1 : -1);
    else { horn(3, -1); horn(11, 1); }
  }

  // Waffe und Schild vorn
  if (krieger && !hinten) schwert(rect, umriss, seite ? fx(11, 1) : 13, B, false, boss);
  if (!krieger && !hinten) schild(rect, umriss, seite ? fx(9, 4) : 1, B, false, seite);
}

/** Ansatzpunkt eines 2 Pixel breiten Teils in der (gespiegelten) Seitenansicht. */
const flipX = (fx, x) => fx(x, 2);

/** Rostiges Kurzschwert, senkrecht in der Hand (gross = Großschwert des Knochenritters, länger). */
function schwert(rect, umriss, x, B, verdeckt, gross = false) {
  const oben = gross ? -2 : 2;
  umriss([[x, oben, 1, 11 - oben], [x - 1, 10, 3, 1], [x, 11, 1, 2]]);
  rect(x, oben, 1, 10 - oben, B.klinge);
  if (!verdeckt) rect(x, oben, 1, 1, '#ffffff');
  rect(x, 9, 1, 1, B.klingeDunkel);
  rect(x - 1, 10, 3, 1, B.gold);                                   // Parierstange
  rect(x, 11, 1, 2, B.griff);
}

/** Runder Holzschild mit Metallbuckel. */
function schild(rect, umriss, x, B, verdeckt, seite = false) {
  const w = seite ? 3 : 4;
  umriss([[x, 7, w, 5]]);
  rect(x, 7, w, 5, B.holz);
  rect(x, 9, w, 1, B.holzDunkel);
  if (!verdeckt) rect(x + Math.floor(w / 2) - (seite ? 0 : 1), 8, seite ? 1 : 2, 2, B.beschlag);
}

function magier(rect, umriss, fx, B, dir, seite, schritt, laeuft, zauber, time) {
  const vorne = dir === 'down', hinten = dir === 'up';
  const saum = laeuft ? (schritt % 2 ? 1 : 0) : 0;                 // Robe schwingt beim Gehen
  const stabX = seite ? fx(11, 1) : 13;

  if (hinten) stab(rect, umriss, 2, B, zauber, time, true);

  // Robe (unten breiter) und Hut
  umriss([[4, 6, 8, 4], [3 + saum, 10, 10, 4], [2, 3, 12, 1], [5, 1, 6, 2], [6, -1, 4, 2], [seite ? fx(9, 2) : 9, -3, 2, 2]]);
  rect(4, 6, 8, 4, B.robe);
  rect(3 + saum, 10, 10, 4, B.robe);
  rect(3 + saum, 13, 10, 1, B.gold);                               // goldener Saum
  rect(seite ? fx(4, 2) : 10, 6, 2, 7, B.robeDunkel);              // Schattenseite
  if (vorne) {
    rect(7, 6, 2, 7, B.robeHell);                                  // Mittelstreifen
    rect(7, 9, 2, 1, B.gold);                                      // Gürtelschnalle
  }
  // Hände
  if (!hinten) rect(seite ? fx(10, 1) : 12, 9, 1, 1, '#c8b8a8');

  // Gesicht im Schatten unter der Hutkrempe
  if (!hinten) {
    rect(seite ? fx(6, 5) : 5, 4, seite ? 5 : 6, 2, B.gesicht);
    if (vorne) { rect(6, 4, 1, 1, B.augen); rect(9, 4, 1, 1, B.augen); }
    else rect(fx(9, 1), 4, 1, 1, B.augen);
  } else {
    rect(5, 4, 6, 2, B.robeDunkel);
  }

  // Spitzhut
  rect(2, 3, 12, 1, B.robeDunkel);                                 // Krempe
  rect(5, 1, 6, 2, B.robe);
  rect(5, 2, 6, 1, B.gold);                                        // Hutband
  rect(6, -1, 4, 2, B.robe);
  rect(seite ? fx(9, 2) : 9, -3, 2, 2, B.robe);                    // abgeknickte Spitze
  rect(seite ? fx(10, 1) : 10, -3, 1, 1, B.robeHell);

  if (!hinten) stab(rect, umriss, stabX, B, zauber, time, false);
}

/** Holzstab mit Zauberkugel; zauber > 0: die Kugel glüht auf (Vorwarnung vor dem Schuss). */
function stab(rect, umriss, x, B, zauber, time, verdeckt) {
  umriss([[x, 1, 1, 13], [x - 1, -2, 3, 3]]);
  rect(x, 1, 1, 13, B.stab);
  if (zauber > 0 && !verdeckt) {
    const r = 1 + Math.round(zauber * 2 + Math.sin(time * 40) * 0.5);
    rect(x - r, -1 - r, 1 + 2 * r, 1 + 2 * r, 'rgba(255,106,213,0.35)');
  }
  rect(x - 1, -2, 3, 3, B.kugel);
  rect(x - 1, -2, 1, 1, B.kugelHell);
  if (zauber > 0.5) rect(x, -1, 1, 1, '#ffffff');
}

/** Nachtgeist: Laken mit Kapuze, hohles Gesicht mit leuchtenden Augen, Fetzen am Saum wehen. */
function geist(rect, fx, dir, seite, time) {
  const b = Math.sin(time * 4) * 0.8;                              // schwebt auf und ab
  const hell = '#a8bcf0', mitte = '#8298d8', dunkel = '#5a6aa8';
  rect(5, 1 + b, 6, 2, OUT); rect(3, 2 + b, 10, 10, OUT);
  rect(6, 2 + b, 4, 1, hell); rect(4, 3 + b, 8, 9, mitte); rect(5, 3 + b, 3, 6, hell);
  for (let i = 0; i < 4; i++) {                                    // Fetzen unten
    const h = 2 + ((Math.floor(time * 6) + i) % 2);
    rect(3.5 + i * 2.3, 11.5 + b, 1.8, h, OUT); rect(3.8 + i * 2.3, 11.5 + b, 1.2, h - 0.5, dunkel);
  }
  rect(1.5, 6 + b + Math.sin(time * 5) * 0.6, 2, 3, mitte); rect(12.5, 6 + b - Math.sin(time * 5) * 0.6, 2, 3, mitte);   // Ärmel
  if (dir === 'up') return;
  const dx = seite ? (dir === 'left' ? -1 : 1) : 0;
  rect(fx(5 + dx, 6), 5 + b, 6, 4, '#141a34');                     // hohles Gesicht
  const auge = Math.floor(time * 3) % 7 ? '#a0f8ff' : '#ffffff';
  if (!seite || dir === 'left') rect(fx(6 + dx), 6 + b, 1, 1.4, auge);
  if (!seite || dir === 'right') rect(fx(9 + dx), 6 + b, 1, 1.4, auge);
  rect(fx(7 + dx, 2), 8 + b, 2, 0.8, '#060a18');
}

/** Ignar, der Flammenschädel: riesiger schwebender Schädel mit Flammenkrone. Öffnet beim Feuerring das Maul. */
function schaedel(rect, time, wut, zustand, anteil) {
  const b = Math.sin(time * 2.4) * 0.6;
  const zorn = anteil < 0.5;
  for (let i = 0; i < 7; i++) {                                    // Flammenkrone
    const h = 3 + (Math.sin(time * 10 + i * 1.3) + 1) * (zorn ? 2.2 : 1.5);
    const x = 1.8 + i * 1.8;
    rect(x, 4.5 + b - h, 1.8, h, i % 2 ? '#ff7a20' : '#ffb030');
    rect(x + 0.5, 4.5 + b - h * 0.55, 0.8, h * 0.55, zorn ? '#ffffff' : '#fff2a0');
  }
  rect(2, 3.5 + b, 12, 8.5, OUT);
  rect(3, 4 + b, 10, 7.5, '#efe6d0'); rect(3, 4 + b, 10, 1, '#fffaf0'); rect(3, 9.5 + b, 10, 2, '#c8bca0');
  rect(6, 4.5 + b, 0.7, 2, '#8a7a60'); rect(6.7, 6 + b, 0.7, 1, '#8a7a60');   // Riss
  rect(3.8, 6 + b, 3.2, 3, '#1a0a08'); rect(9, 6 + b, 3.2, 3, '#1a0a08');      // Augenhöhlen
  const glut = wut ? (Math.floor(time * 20) % 2 ? '#ffffff' : '#ffe060') : '#ff5a10';
  rect(4.8, 7 + b, 1.2, 1.2, glut); rect(10, 7 + b, 1.2, 1.2, glut);
  rect(7.3, 9 + b, 1.4, 1.2, '#2a1410');
  const maul = zustand === 'zauber' ? 1.6 : 0;                     // Maul klappt beim Feuerring auf
  rect(3.5, 11.5 + b + maul, 9, 2.6, OUT); rect(4, 11.5 + b + maul, 8, 1.8, '#efe6d0');
  for (let x = 4.4; x < 11.5; x += 1.5) rect(x, 11.2 + b + maul, 0.8, 0.9, '#ffffff');
  if (maul) { rect(4, 11.5 + b, 8, maul, '#3a0a04'); rect(6, 11.6 + b, 4, maul * 0.6, '#ff8a20'); }
}

/** Vorgrimm, Fürst der Kammern: gehörnter Dämon mit Flügeln, schwarzer Rüstung und glühender Klinge. */
function fuerst(rect, fx, time, wut, zustand, schritt, laeuft, anteil) {
  const haut = '#8a1a22', hautHell = '#b02a32', ruest = '#2a2230', ruestHell = '#4a4058', gold = '#e8b040';
  const zaubert = zustand === 'runen' || zustand === 'spirale' || zustand === 'zauber';
  const flug = Math.sin(time * (wut ? 9 : 3)) * 0.8;
  for (const s of [0, 1]) {                                        // Flügel hinter dem Körper
    const x = s ? 12 : 0.2;
    rect(x, 2.5 - flug, 3.8, 9, OUT); rect(x + 0.4, 3 - flug, 3, 7.5, '#3a0a14');
    for (let i = 0; i < 3; i++) rect(x + 0.6 + (s ? i : 2 - i) * 0.9, 3.5 - flug + i * 2.2, 0.6, 2, '#6a1a2a');
  }
  const a = laeuft && schritt % 2 === 1, b2 = laeuft && !a;
  rect(5, 12, 2.4, 4 - (a ? 0.8 : 0), OUT); rect(8.6, 12, 2.4, 4 - (b2 ? 0.8 : 0), OUT);   // Beine
  rect(5.4, 12, 1.6, 3.4 - (a ? 0.8 : 0), ruest); rect(9, 12, 1.6, 3.4 - (b2 ? 0.8 : 0), ruest);
  rect(4, 6, 8, 7, OUT); rect(4.5, 6.5, 7, 6, haut); rect(5, 7.5, 6, 3.5, ruest); rect(5, 7.5, 6, 0.8, ruestHell);
  const rune = 0.5 + 0.5 * Math.sin(time * 6);
  rect(7.2, 8.6, 1.6, 1.6, `rgba(255,${Math.round(60 + 120 * rune)},90,1)`);   // glühende Rune auf der Brust
  rect(4, 6, 2.2, 1.5, ruestHell); rect(9.8, 6, 2.2, 1.5, ruestHell);   // Schulterplatten
  const arm = zaubert ? -3 : 0;                                    // beim Zaubern Arme hoch
  rect(2.5, 7 + arm, 2, 5, OUT); rect(2.9, 7.4 + arm, 1.3, 4.2, hautHell);
  rect(11.5, 7 + arm, 2, 5, OUT); rect(11.8, 7.4 + arm, 1.3, 4.2, hautHell);
  if (!zaubert) {                                                  // Klinge in der rechten Hand
    rect(fx(13.2, 1.2), 1.5, 1.2, 10, OUT); rect(fx(13.4, 0.8), 2, 0.8, 9, '#1a0a10'); rect(fx(13.9, 0.3), 2, 0.3, 9, '#ff3a5a');
    rect(fx(12.4, 2.8), 10.5, 2.8, 0.8, gold);
  } else {                                                         // Kugel aus Höllenfeuer über dem Kopf
    const r = 1.6 + Math.sin(time * 14) * 0.4;
    rect(8 - r, -2.5 - r, r * 2, r * 2, '#ff3a5a'); rect(8 - r * 0.5, -2.5 - r * 0.5, r, r, '#ffd0d8');
  }
  rect(5, 1.5, 6, 5.2, OUT); rect(5.6, 2, 4.8, 4.2, haut); rect(5.6, 2, 4.8, 1, hautHell);   // Kopf
  rect(4, -0.5, 1.6, 3.2, OUT); rect(10.4, -0.5, 1.6, 3.2, OUT);   // Hörner
  rect(4.3, 0, 1, 2.6, '#e8dcc0'); rect(10.7, 0, 1, 2.6, '#e8dcc0'); rect(3.4, -1.5, 1, 1.6, '#e8dcc0'); rect(11.6, -1.5, 1, 1.6, '#e8dcc0');
  const auge = wut ? (Math.floor(time * 20) % 2 ? '#ffffff' : '#ffe060') : '#ffd040';
  rect(6.3, 3.4, 1.2, 0.9, auge); rect(8.5, 3.4, 1.2, 0.9, auge);
  rect(6.8, 5.2, 2.4, 0.7, '#1a0a0a'); rect(7, 5.2, 0.5, 0.9, '#ffffff'); rect(8.5, 5.2, 0.5, 0.9, '#ffffff');   // Reißzähne
  if (anteil < 0.33) for (let i = 0; i < 4; i++) rect(5.5 + i * 1.4, 1.2 - ((time * 6 + i) % 2), 0.8, 1, i % 2 ? '#ff8a20' : '#ffd040');   // Zorn: Flammenkrone
}
