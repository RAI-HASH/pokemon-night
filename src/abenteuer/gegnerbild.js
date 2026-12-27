// Aussehen der Abenteuer-Gegner (Pixelfiguren im Stil von drawPerson in src/world/draw.js, eigener Entwurf).
//   Nahkämpfer  = Skelette:  Skelettkrieger (Helm + Schwert), Skelettspringer (Holzschild, springt)
//   Fernkämpfer = Magier:    Spitzhut, Gesicht im Schatten mit glühenden Augen, Stab mit Kugel
//   Boss        = Knochenritter: doppelt so groß, Hörnerhelm, Brustpanzer, Schulterplatten, Großschwert
// Gezeichnet wird in 16x16 „Kunstpixeln“ pro Feld; links/rechts ist gespiegelt.

const OUT = '#1d1a2e';
const KNOCHEN = '#ece6d6', KNOCHEN_DUNKEL = '#b3a88f', HOEHLE = '#2a2238';

/** Farben je Gegnerart. */
export const BILD = {
  schatten: { name: 'Skelettkrieger', augen: '#ff5a3a', helm: '#6f6a78', helmDunkel: '#4a4652', klinge: '#d8e0ec', klingeDunkel: '#8e98a8', griff: '#7a4a24', gold: '#e8c040' },
  hopser: { name: 'Skelettspringer', augen: '#5ae8ff', holz: '#8a5a2a', holzDunkel: '#5e3a1a', beschlag: '#b8bcc8' },
  boss: { name: 'Knochenritter', augen: '#ff3030', helm: '#4a4652', helmDunkel: '#2e2b36', horn: '#e8dcc0', hornDunkel: '#a89c80', klinge: '#d8e0ec', klingeDunkel: '#8e98a8', griff: '#5a2a1a', gold: '#e8c040', ruestung: '#5a5668', ruestungHell: '#8a86a0', ruestungDunkel: '#3a3646' },
  spucker: { name: 'Magier', augen: '#ffd84a', robe: '#5a3a8a', robeDunkel: '#3e2766', robeHell: '#7a56b0', gold: '#e8c040', gesicht: '#140f22', stab: '#7a4a24', kugel: '#ff6ad5', kugelHell: '#ffd0f4' },
};

/** Farbe der Teilchen, wenn ein Gegner zerfällt. */
export const ZERFALL = { boss: ['#ece6d6', '#e8c040'], schatten: ['#ece6d6', '#b3a88f'], hopser: ['#ece6d6', '#8a5a2a'], spucker: ['#7a56b0', '#ff6ad5'] };

/**
 * Zeichnet einen Gegner. ox/oy = linke obere Ecke des Feldes in Bildschirmpixeln.
 * schritt = Laufbild (0/1), aua = blitzt weiß, zauber = 0..1 (Magier lädt einen Zauber auf),
 * benommen = Boss ist nach dem Aufprall benommen (graue Augen, Sternchen), wut = Boss holt aus (Augen glühen heller).
 */
export function zeichneGegnerBild(ctx, art, ox, oy, T, dir, { schritt = 0, laeuft = false, aua = false, zauber = 0, time = 0, hoch = 0, benommen = false, wut = false } = {}) {
  const boss = art === 'boss';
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

  if (art === 'spucker') return magier(rect, umriss, fx, B, dir, seite, schritt, laeuft, zauber, time);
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
