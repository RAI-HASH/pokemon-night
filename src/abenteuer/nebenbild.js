// Bilder der Bumerangs (Daten: data/abenteuer/nebenwaffen.js). Eigener Entwurf, im Pixelstil mit dunklem Rand.
// Formen: bogen (klassischer Winkel), kreuz (vier Flügel), sichel (Mondsichel), stern (fünf Zacken), knochen (Arme mit Knubbeln).
// Der Bumerang dreht sich im Flug (dreh), alpha < 1 für den Schweif, w.aura lässt exotische leuchten.

const RAND = '#1d1a2e';

/** Ein Arm: dicker Balken von der Mitte nach außen (in Einheiten u = 1/16 Feld). */
function arm(ctx, u, laenge, breite, farbe, glanz, knubbel) {
  ctx.fillStyle = RAND;
  ctx.fillRect(-u * 0.6, -breite / 2 - u * 0.6, laenge + u * 1.2, breite + u * 1.2);
  ctx.fillStyle = farbe;
  ctx.fillRect(0, -breite / 2, laenge, breite);
  ctx.fillStyle = glanz;
  ctx.fillRect(u, -breite / 2, laenge - u * 2, Math.max(1, breite * 0.3));
  if (knubbel) {
    ctx.fillStyle = RAND; ctx.fillRect(laenge - u * 1.4, -breite - u * 0.4, u * 3, breite * 2 + u * 0.8);
    ctx.fillStyle = farbe; ctx.fillRect(laenge - u * 0.8, -breite + u * 0.2, u * 1.8, breite * 2 - u * 0.4);
  }
}

/**
 * Zeichnet einen Bumerang mit der Mitte bei (x, y) Pixel.
 * @param {object} w  Nebenwaffe ({ form, farben, aura })
 * @param {number} dreh  Drehung (Bogenmaß), gross: Größe in Feldern (Halbmesser), alpha: Deckkraft
 */
export function zeichneBumerang(ctx, x, y, T, w, dreh, gross, time, alpha = 1) {
  if (alpha <= 0) return;
  const u = T / 16, L = gross * T, B = Math.max(2, L * 0.32);
  const [holz, glanz, griff, stein] = w.farben;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (w.aura && alpha > 0.9) {                                          // exotisch: pulsierender Schein
    ctx.globalAlpha = 0.25 + 0.12 * Math.sin(time * 8);
    ctx.fillStyle = w.aura;
    ctx.beginPath(); ctx.arc(x, y, L * 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';                                   // Schatten am Boden
  ctx.fillRect(Math.round(x - L * 0.6), Math.round(y + T * 0.45), Math.round(L * 1.2), Math.max(1, Math.round(u * 1.5)));
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(dreh);
  const form = w.form ?? 'bogen';
  if (form === 'kreuz') for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); arm(ctx, u, L, B * 0.85, holz, glanz); ctx.restore(); }
  else if (form === 'stern') for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 5); arm(ctx, u, L, B * 0.7, i % 2 ? glanz : holz, '#ffffff'); ctx.restore(); }
  else if (form === 'sichel') {                                          // Mondsichel: dicker Bogen
    ctx.lineCap = 'butt';
    ctx.strokeStyle = RAND; ctx.lineWidth = B + u * 1.2; ctx.beginPath(); ctx.arc(0, L * 0.35, L, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = holz; ctx.lineWidth = B; ctx.beginPath(); ctx.arc(0, L * 0.35, L, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = glanz; ctx.lineWidth = Math.max(1, B * 0.28); ctx.beginPath(); ctx.arc(0, L * 0.35, L + B * 0.25, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
  } else {                                                               // bogen und knochen: zwei Arme im Winkel
    const knochen = form === 'knochen';
    ctx.save(); ctx.rotate(-0.95); arm(ctx, u, L, B, holz, glanz, knochen); ctx.restore();
    ctx.save(); ctx.rotate(0.95); arm(ctx, u, L, B, holz, glanz, knochen); ctx.restore();
  }
  ctx.fillStyle = RAND; ctx.fillRect(-u * 1.8, -u * 1.8, u * 3.6, u * 3.6);   // Mitte: Griff mit Edelstein
  ctx.fillStyle = griff; ctx.fillRect(-u * 1.2, -u * 1.2, u * 2.4, u * 2.4);
  ctx.fillStyle = stein; ctx.fillRect(-u * 0.6, -u * 0.6, u * 1.2, u * 1.2);
  ctx.restore();
}

/** Kleines Bild für Menüs (steht still, schräg). */
export function zeichneBumerangIcon(ctx, x, y, T, w, time = 0) { zeichneBumerang(ctx, x, y, T, w, -0.5, 0.42, time, 1); }
