// Runenkreis am Boden: zwei Ringe mit kreisenden Runenzeichen, innen ein blitzendes Pentagramm.
// Für den Meteor des Magiers (lila), die Seelenwaffen und die Runenfelder des Dämonenfürsten (rot, warnt vor der Explosion).
// Eigener Entwurf. Gezeichnet leicht flach gedrückt, damit er auf dem Boden zu liegen scheint.

/** Kleine Runenzeichen als Strichlisten (in Einheiten von -1 bis 1). */
const ZEICHEN = [
  [[0, -1, 0, 1], [0, -0.2, 0.7, -0.9], [0, -0.2, -0.7, -0.9]],          // Gabel
  [[-0.6, -1, -0.6, 1], [-0.6, -1, 0.6, -0.3], [0.6, -0.3, -0.6, 0.4]],  // Dorn
  [[0, -1, 0, 1], [-0.7, -0.4, 0.7, 0.4]],                               // Schräger Strich
  [[-0.6, 1, 0, -1], [0, -1, 0.6, 1], [-0.3, 0.2, 0.3, 0.2]],           // Spitze
  [[-0.6, -1, 0.6, 1], [0.6, -1, -0.6, 1]],                              // Kreuz
  [[0, -1, 0, 1], [0, -1, 0.7, -0.4], [0, 0, 0.7, -0.4], [0, 0, 0.7, 0.6]],
];

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx, cy  Mitte in Bildschirmpixeln;  r Radius in Pixeln
 * @param {{t:number, dauer:number, farbe:string, warnung?:boolean, time?:number}} o
 */
export function zeichneRunenkreis(ctx, cx, cy, r, { t = 0, dauer = 1, farbe = '#b040ff', warnung = false, time = 0 } = {}) {
  const k = Math.min(1, t / dauer);
  let a;
  if (warnung) a = 0.35 + k * 0.65;                                      // Runenfeld: wird immer heller, bis es knallt
  else a = Math.min(1, t / 0.12) * (k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1);   // Einschlag: blitzt auf, verglimmt langsam
  if (warnung && t > dauer) a = Math.max(0, 1 - (t - dauer) / 0.3);
  if (a <= 0) return;
  const dreh = time * (warnung ? 1.2 + k * 4 : 0.9);
  const groesse = warnung ? 1 : 0.75 + Math.min(1, t / 0.25) * 0.25;
  const R = r * groesse;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.62);
  ctx.globalAlpha = a;
  ctx.lineCap = 'round';

  // Leuchten am Boden
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
  g.addColorStop(0, warnung ? `rgba(255,40,70,${0.25 + 0.25 * Math.abs(Math.sin(time * 10))})` : 'rgba(200,90,255,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2); ctx.fill();

  const breit = Math.max(1.5, R * 0.05);
  ctx.strokeStyle = farbe;
  ctx.shadowColor = farbe;
  ctx.shadowBlur = R * 0.25;
  ctx.lineWidth = breit;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();               // äußerer Ring
  ctx.lineWidth = breit * 0.7;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2); ctx.stroke();        // innerer Ring

  // Runenzeichen zwischen den Ringen, kreisen langsam
  const n = 8, rz = R * 0.89, gz = R * 0.075;
  ctx.lineWidth = Math.max(1, breit * 0.6);
  for (let i = 0; i < n; i++) {
    const w = dreh + (i / n) * Math.PI * 2;
    ctx.save();
    ctx.translate(Math.cos(w) * rz, Math.sin(w) * rz);
    ctx.rotate(w + Math.PI / 2);
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of ZEICHEN[i % ZEICHEN.length]) { ctx.moveTo(x1 * gz, y1 * gz); ctx.lineTo(x2 * gz, y2 * gz); }
    ctx.stroke();
    ctx.restore();
  }

  // Pentagramm: dreht sich andersherum und blitzt
  const blitz = 0.55 + 0.45 * Math.abs(Math.sin(time * (warnung ? 16 : 11)));
  ctx.globalAlpha = a * blitz;
  ctx.strokeStyle = warnung ? '#ffd0d8' : '#ffb8ff';
  ctx.lineWidth = breit * 0.9;
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const w = -dreh * 0.7 - Math.PI / 2 + (i * 2 * (Math.PI * 2)) / 5;     // jeder zweite Punkt: Stern in einem Zug
    const x = Math.cos(w) * R * 0.76, y = Math.sin(w) * R * 0.76;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = a;
  ctx.fillStyle = warnung ? '#ff8090' : '#f0c0ff';                       // glühender Punkt in der Mitte
  ctx.beginPath(); ctx.arc(0, 0, R * 0.08 * (1 + 0.3 * blitz), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
