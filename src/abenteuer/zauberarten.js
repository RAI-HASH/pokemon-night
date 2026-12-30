// Eigene Zauberarten der Stäbe: Nicht jeder Stab schießt eine Kugel.
//   boden    Stacheln brechen nacheinander aus dem Boden und laufen zum Gegner, dahinter reißt die Erde auf
//            (ding: 'erde' = Fels mit Kristallspitzen, 'eis' = Eisstacheln, 'knochen' = Knochenspieße). Durchbohrt alles in der Reihe.
//   blitz    Ein Blitz schlägt sofort ein und springt weiter (himmel: true = fällt aus dem Himmel auf das Ziel).
//   lache    Ein Giftklumpen fliegt im Bogen, platzt und hinterlässt eine brodelnde Giftlache.
//   strahl   Ein glühender Strahl brennt sofort durch alle Gegner in einer Linie.
// Welcher Stab was kann, steht in data/abenteuer/waffenkunst.js (zauber: { art, ding }).

const STACHEL_ABSTAND = 0.5;     // alle halbe Felder bricht ein Stachel hervor
const STACHEL_TEMPO = 11;        // so schnell läuft die Stachelreihe (Felder je Sekunde)
const STACHEL_LEBEN = 0.55;      // so lange steht ein Stachel
const BODEN_WEITE = 6.5;
const BLITZ_WEITE = 7;
const STRAHL_WEITE = 7;
const LACHE_FLUG = 0.32;

const DINGE = {
  erde: { stein: '#6a4a30', hell: '#a07a50', dunkel: '#2a1a10', staub: '#8a6a48', riss: 'rgba(20,10,4,0.75)', glut: null },
  eis: { stein: '#7ad0f0', hell: '#e8fbff', dunkel: '#2a5a7a', staub: '#d8f6ff', riss: 'rgba(40,110,150,0.55)', glut: '#c8f4ff' },
  knochen: { stein: '#d8d0b8', hell: '#fffaf0', dunkel: '#4a3a2a', staub: '#b8b098', riss: 'rgba(30,10,10,0.7)', glut: '#ff4a2a' },
};

/** Lebende Gegner, die man treffen kann (nicht hoch in der Luft). */
function ziele(a) { return a.gegner.filter((g) => g.kp > 0 && !(g.hoch > 0.6)); }

function naechster(a, x, y, weite, ohne = null) {
  let best = null, nah = Infinity;
  for (const g of ziele(a)) {
    if (ohne?.has(g)) continue;
    const [gx, gy] = a._mitte(g);
    const d = Math.hypot(gx - x, gy - y) - (g.boss ? 0.6 : 0);
    if (d <= weite && d < nah) { nah = d; best = g; }
  }
  return best;
}

function fest(world, x, y) {
  const t = world.tileAt(Math.floor(x), Math.floor(y));
  return !t || (t.solid && t.name !== 'water' && !t.ledge && !t.hazard);
}

/** Zickzack-Pfad für einen Blitz von (x1,y1) nach (x2,y2). */
function zickzack(a, x1, y1, x2, y2, n = 7, aus = 0.35) {
  const p = [x1, y1];
  const nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < n; i++) {
    const f = i / n, s = (a.zufall() - 0.5) * 2 * aus;
    p.push(x1 + (x2 - x1) * f + (nx / l) * s, y1 + (y2 - y1) * f + (ny / l) * s);
  }
  p.push(x2, y2);
  return p;
}

/**
 * Zauber eines Stabs mit eigener Zauberart auslösen. Gibt false zurück, wenn der Stab eine normale Kugel schießt.
 * @param art kugelArt(stufe): art.n = 1 bis 5 (wird hier zu Reihen, Sprüngen, Breite)
 */
export function zauberWirken(a, world, hx, hy, winkel, w, st, art, schaden, groesse = 1) {
  const z = w.zauberArt;
  if (!z) return false;
  const farbe = w.farben;
  if (z.art === 'boden') {
    const ziel = naechster(a, hx, hy, BODEN_WEITE);
    const weite = ziel ? Math.min(BODEN_WEITE, Math.hypot(a._mitte(ziel)[0] - hx, a._mitte(ziel)[1] - hy) + 1.2) : 4.5;
    const reihen = Math.min(3, z.breit ?? art.n);
    const getroffen = new Set();                                            // gemeinsam: jeder Gegner nur einmal je Zauber, auch wenn sich Reihen kreuzen
    for (let i = 0; i < reihen; i++) {
      const wi = winkel + (reihen === 1 ? 0 : (i - (reihen - 1) / 2) * 0.32);
      const sx = hx + Math.cos(wi) * 0.45, sy = hy + 0.25 + Math.sin(wi) * 0.45;   // die Reihe beginnt vor der Figur, nicht unter ihr
      a.geschosse.push({ art: 'boden', ding: z.ding ?? 'erde', x: sx, y: sy, vx: Math.cos(wi), vy: Math.sin(wi), weg0: 0, weite, gelegt: STACHEL_ABSTAND * 0.9,
        stacheln: [], riss: [sx, sy], t: 0, schaden, element: w.element, farbe, getroffen, groesse: groesse * (0.85 + Math.min(0.5, st * 0.02)), lauf: true });
    }
    return true;
  }
  if (z.art === 'blitz') {
    const getroffen = new Set();
    const pfade = [];
    let g = naechster(a, hx, hy, BLITZ_WEITE);
    if (!g) {                                                               // kein Ziel: der Blitz zuckt geradeaus und fährt in den Boden
      const ex = hx + Math.cos(winkel) * 3.5, ey = hy + Math.sin(winkel) * 3.5;
      pfade.push(z.himmel ? zickzack(a, ex + 0.6, ey - 6, ex, ey, 8, 0.5) : zickzack(a, hx, hy, ex, ey));
      a._schneide(world, Math.floor(ex), Math.floor(ey));
      a.ringe.push({ x: ex, y: ey, t: 0, dauer: 0.2, gross: 0.7, farbe: farbe[1] });
    }
    let vx = hx, vy = hy, sprung = 0;
    const spruenge = 1 + Math.min(4, art.n - 1) + (z.himmel ? 1 : 0);
    while (g && sprung < spruenge) {
      const [gx, gy] = a._mitte(g);
      pfade.push(sprung === 0 && z.himmel ? zickzack(a, gx + 0.8, gy - 7, gx, gy, 9, 0.55) : zickzack(a, vx, vy, gx, gy, sprung ? 5 : 7));
      getroffen.add(g);
      a._gegnerGetroffen(world, g, sprung ? Math.max(1, schaden - sprung) : schaden, gx - vx, gy - vy, { element: 'blitz', kette: true, farbe: farbe[0], stark: sprung === 0 });
      a.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.24, gross: z.himmel && !sprung ? 1.4 : 0.9, farbe: farbe[1] });
      for (let i = 0; i < 6; i++) { const r = a.zufall() * Math.PI * 2; a.teilchen.push({ x: gx, y: gy, vx: Math.cos(r) * 6, vy: Math.sin(r) * 6, farbe: i % 2 ? '#ffffff' : farbe[0], t: 0, dauer: 0.18, fall: 0 }); }
      vx = gx; vy = gy; sprung++;
      g = naechster(a, gx, gy, 3.5, getroffen);
    }
    if (z.himmel) { a.blitzlicht = Math.max(a.blitzlicht ?? 0, 0.18); a.wackeln = Math.max(a.wackeln ?? 0, 0.12); }
    a.geschosse.push({ art: 'blitzschlag', x: hx, y: hy, pfade, t: 0, dauer: 0.2, farbe, himmel: !!z.himmel });
    return true;
  }
  if (z.art === 'strahl') {
    let lang = 0;
    const cx = Math.cos(winkel), cy = Math.sin(winkel);
    while (lang < STRAHL_WEITE && !fest(world, hx + cx * (lang + 0.25), hy + cy * (lang + 0.25))) lang += 0.25;
    const breite = 0.45 + Math.min(0.35, art.n * 0.07);
    for (const g of ziele(a)) {
      const [gx, gy] = a._mitte(g);
      const s = (gx - hx) * cx + (gy - hy) * cy;                            // wie weit entlang des Strahls
      const q = Math.abs((gx - hx) * cy - (gy - hy) * cx);                  // wie weit daneben
      if (s < 0 || s > lang + 0.3 || q > breite + (g.boss ? 0.6 : 0.2)) continue;
      a._gegnerGetroffen(world, g, schaden, cx, cy, { element: w.element, farbe: farbe[0] });
      a._knall(gx, gy, farbe, 0.7, w.spur);
    }
    a.geschosse.push({ art: 'strahl', x: hx, y: hy, cx, cy, lang, breite, t: 0, dauer: 0.24, farbe });
    a.wackeln = Math.max(a.wackeln ?? 0, 0.06);
    return true;
  }
  if (z.art === 'lache') {
    const ziel = naechster(a, hx, hy, 6.5);
    const [zx, zy] = ziel ? a._mitte(ziel) : [hx + Math.cos(winkel) * 3.5, hy + Math.sin(winkel) * 3.5];
    a.geschosse.push({ art: 'lache', x: hx, y: hy, vonX: hx, vonY: hy, nachX: zx, nachY: zy, flug: true, hoch: 0, t: 0, schaden, element: w.element ?? 'gift', farbe,
      r: 1.0 + Math.min(0.6, art.n * 0.12), dauer: 2.4, tick: 0 });
    return true;
  }
  return false;
}

/** Ein Bild weiter. Gibt true zurück, wenn k eine dieser Zauberarten ist. */
export function zauberTick(a, world, k, dt) {
  if (k.art === 'boden') {
    const d = DINGE[k.ding] ?? DINGE.erde;
    if (k.lauf) {
      const schritt = STACHEL_TEMPO * dt;
      k.x += k.vx * schritt; k.y += k.vy * schritt; k.weg0 += schritt; k.gelegt += schritt;
      if (fest(world, k.x, k.y)) k.lauf = false;                          // an Mauern und Felsen ist Schluss
      while (k.lauf && k.gelegt >= STACHEL_ABSTAND) {
        k.gelegt -= STACHEL_ABSTAND;
        const s = { x: k.x, y: k.y, t: 0, dreh: (a.zufall() - 0.5) * 0.5, gross: k.groesse * (0.8 + a.zufall() * 0.45) };
        k.stacheln.push(s);
        k.riss.push(k.x + (a.zufall() - 0.5) * 0.25, k.y + (a.zufall() - 0.5) * 0.2);
        for (const g of ziele(a)) {                                         // der Stachel spießt alles auf, was hier steht
          if (k.getroffen.has(g)) continue;
          const [gx, gy] = a._mitte(g);
          if (Math.hypot(gx - k.x, gy - k.y) > 0.6 + (g.boss ? 0.6 : 0)) continue;
          k.getroffen.add(g);
          a._gegnerGetroffen(world, g, k.schaden, k.vx, k.vy - 0.6, { element: k.element, farbe: d.hell });
          a.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.22, gross: 0.9, farbe: d.hell });
        }
        for (let i = 0; i < 3; i++) a.teilchen.push({ x: k.x, y: k.y, vx: (a.zufall() - 0.5) * 3, vy: -1.5 - a.zufall() * 2.5, farbe: i ? d.staub : d.hell, t: 0, dauer: 0.35, fall: 9 });
        a._schneide(world, Math.floor(k.x), Math.floor(k.y));
        if (k.weg0 >= k.weite) k.lauf = false;
      }
    }
    for (const s of k.stacheln) s.t += dt;
    if (!k.lauf && k.stacheln.every((s) => s.t > STACHEL_LEBEN) && k.t > 1.3) k.weg = true;
    return true;
  }
  if (k.art === 'blitzschlag' || k.art === 'strahl') {
    if (k.art === 'blitzschlag' && Math.floor(k.t * 30) !== Math.floor((k.t - dt) * 30)) {   // Blitze zucken: der Pfad springt ein paarmal
      k.pfade = k.pfade.map((p) => { const n = p.length / 2 - 1; return zickzack(a, p[0], p[1], p[p.length - 2], p[p.length - 1], n, 0.3); });
    }
    if (k.t > k.dauer) k.weg = true;
    return true;
  }
  if (k.art === 'lache') {
    if (k.flug) {
      const f = Math.min(1, k.t / LACHE_FLUG);
      k.x = k.vonX + (k.nachX - k.vonX) * f; k.y = k.vonY + (k.nachY - k.vonY) * f;
      k.hoch = Math.sin(f * Math.PI) * 1.2;
      if (f >= 1) {                                                       // platzt: voller Schaden in der Mitte, dann brodelt die Lache
        k.flug = false; k.t = 0; k.hoch = 0;
        for (const g of ziele(a)) {
          const [gx, gy] = a._mitte(g);
          if (Math.hypot(gx - k.x, gy - k.y) < k.r + (g.boss ? 0.6 : 0.2)) a._gegnerGetroffen(world, g, k.schaden, gx - k.x, gy - k.y, { element: k.element, farbe: k.farbe[0] });
        }
        a._knall(k.x, k.y, k.farbe, 1.1, ['blase', k.farbe[0], k.farbe[1]]);
      }
      return true;
    }
    k.tick += dt;
    if (k.tick >= 0.5) {                                                  // jede halbe Sekunde ätzt die Lache alle, die drinstehen
      k.tick -= 0.5;
      for (const g of ziele(a)) {
        const [gx, gy] = a._mitte(g);
        if (Math.hypot(gx - k.x, (gy - k.y) * 1.6) < k.r + (g.boss ? 0.5 : 0.1)) a._gegnerGetroffen(world, g, 1, 0, 0, { element: k.element, farbe: k.farbe[0], nach: true });
      }
    }
    if (a.zufall() < dt * 14) a.teilchen.push({ x: k.x + (a.zufall() - 0.5) * k.r * 1.6, y: k.y + (a.zufall() - 0.5) * k.r * 0.8, vx: 0, vy: -0.8, farbe: k.farbe[a.zufall() < 0.5 ? 0 : 1], t: 0, dauer: 0.5, fall: 0 });
    if (k.t > k.dauer) k.weg = true;
    return true;
  }
  return false;
}

// ---------------- Zeichnen ----------------

function leuchten(ctx, x, y, r, farbe, alpha) {
  if (r <= 0 || alpha <= 0) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = farbe;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = Math.min(1, alpha * 0.45);
  ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

function poly(ctx, p, farbe) {
  ctx.fillStyle = farbe;
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath(); ctx.fill();
}

/** Höhe eines Stachels über die Zeit: schießt hoch, zittert, sinkt zurück. */
function hoehe(t) {
  if (t < 0.08) return t / 0.08 * 1.15;
  if (t < 0.14) return 1.15 - (t - 0.08) / 0.06 * 0.15;
  if (t < 0.36) return 1;
  return Math.max(0, 1 - (t - 0.36) / (STACHEL_LEBEN - 0.36));
}

function stachel(ctx, x, y, T, s, d, ding, farbe) {
  const h = hoehe(s.t);
  if (h <= 0) return;
  const H = T * 0.95 * s.gross * h, B = T * 0.26 * s.gross;
  const kipp = s.dreh * H;
  ctx.fillStyle = 'rgba(10,6,4,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 1, B * 1.5, B * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  if (ding === 'eis') {                                                   // Eis: durchscheinend, zwei Spitzen, helle Kante
    ctx.globalAlpha = 0.9;
    poly(ctx, [[x - B, y], [x + kipp, y - H], [x + B, y]], d.dunkel);
    poly(ctx, [[x - B * 0.75, y], [x + kipp, y - H * 0.96], [x + B * 0.55, y]], d.stein);
    poly(ctx, [[x - B * 0.2, y], [x + kipp, y - H * 0.95], [x + B * 0.05, y - H * 0.2]], d.hell);
    poly(ctx, [[x + B * 0.4, y], [x + B * 1.25 + kipp * 0.4, y - H * 0.55], [x + B * 1.2, y]], d.stein);
    ctx.globalAlpha = 1;
    if (s.t < 0.2) leuchten(ctx, x + kipp, y - H, T * 0.12, '#ffffff', 0.8);
  } else if (ding === 'knochen') {                                        // Knochenspieß mit Gelenkknubbel und glühender Spitze
    poly(ctx, [[x - B * 0.7, y], [x + kipp - B * 0.15, y - H], [x + kipp + B * 0.15, y - H], [x + B * 0.7, y]], d.dunkel);
    poly(ctx, [[x - B * 0.5, y], [x + kipp - B * 0.08, y - H * 0.98], [x + kipp + B * 0.05, y - H * 0.98], [x + B * 0.45, y]], d.stein);
    ctx.fillStyle = d.hell; ctx.beginPath(); ctx.arc(x + kipp * 0.45, y - H * 0.45, B * 0.42, 0, Math.PI * 2); ctx.fill();
    leuchten(ctx, x + kipp, y - H, T * 0.08, d.glut, 0.8);
  } else {                                                                // Erde: grober Fels, Kristallspitze in Stabfarbe, Brocken drumherum
    poly(ctx, [[x - B * 1.1, y], [x - B * 0.3 + kipp * 0.8, y - H * 0.8], [x + kipp, y - H], [x + B * 0.9, y - H * 0.3], [x + B * 1.1, y]], d.dunkel);
    poly(ctx, [[x - B * 0.9, y], [x - B * 0.25 + kipp * 0.8, y - H * 0.76], [x + kipp * 0.95, y - H * 0.94], [x + B * 0.6, y - H * 0.3], [x + B * 0.85, y]], d.stein);
    poly(ctx, [[x - B * 0.55, y - H * 0.1], [x - B * 0.2 + kipp * 0.8, y - H * 0.74], [x + B * 0.05 + kipp * 0.5, y - H * 0.4]], d.hell);
    poly(ctx, [[x + kipp - B * 0.3, y - H * 0.82], [x + kipp, y - H * 1.25], [x + kipp + B * 0.32, y - H * 0.84]], farbe[0]);
    poly(ctx, [[x + kipp - B * 0.1, y - H * 0.86], [x + kipp, y - H * 1.18], [x + kipp + B * 0.08, y - H * 0.9]], farbe[1]);
    for (const [dx, r] of [[-1.5, 0.28], [1.45, 0.22]]) { ctx.fillStyle = d.stein; ctx.fillRect(Math.round(x + dx * B - r * B), Math.round(y - r * B * 1.6), Math.max(2, Math.round(r * B * 2)), Math.max(2, Math.round(r * B * 1.6))); }
  }
}

/** Zeichnet die eigenen Zauberarten. Gibt false zurück für alles andere (normale Kugeln, Felsbrocken). */
export function zeichneZauber(ctx, k, T, camX, camY, time) {
  if (k.art === 'boden') {
    const d = DINGE[k.ding] ?? DINGE.erde;
    const fade = Math.max(0, 1 - Math.max(0, k.t - 0.6) / 0.7);
    if (k.riss.length >= 4 && fade > 0) {                                 // aufgerissene Erde (Eis: Frostspur)
      ctx.globalAlpha = fade;
      ctx.strokeStyle = d.riss; ctx.lineWidth = Math.max(2, T * 0.1); ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(k.riss[0] * T - camX, k.riss[1] * T - camY);
      for (let i = 2; i < k.riss.length; i += 2) ctx.lineTo(k.riss[i] * T - camX, k.riss[i + 1] * T - camY);
      ctx.stroke();
      if (k.ding === 'eis') { ctx.strokeStyle = 'rgba(232,251,255,0.6)'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke(); }
      if (k.ding === 'knochen') { ctx.strokeStyle = 'rgba(255,74,42,0.35)'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    for (const s of k.stacheln) stachel(ctx, s.x * T - camX, s.y * T - camY, T, s, d, k.ding, k.farbe);
    if (k.lauf) leuchten(ctx, k.x * T - camX, k.y * T - camY, T * 0.18, d.hell, 0.5 + 0.3 * Math.sin(time * 40));   // die Spitze der Reihe glimmt unter der Erde
    return true;
  }
  if (k.art === 'blitzschlag') {
    const f = 1 - k.t / k.dauer;
    for (const p of k.pfade) {
      for (const [farbe, breite, alpha] of [[k.farbe[0], T * 0.32, 0.35], [k.farbe[0], T * 0.14, 0.9], ['#ffffff', T * 0.06, 1]]) {
        ctx.globalAlpha = alpha * f;
        ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, breite * (k.himmel ? 1.3 : 1)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p[0] * T - camX, p[1] * T - camY);
        for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * T - camX, p[i + 1] * T - camY);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const ex = p[p.length - 2] * T - camX, ey = p[p.length - 1] * T - camY;
      leuchten(ctx, ex, ey, T * (k.himmel ? 0.55 : 0.35) * f, k.farbe[1], 0.7 * f);
      if (k.himmel) {                                                     // Einschlag: kleine Ästchen zucken über den Boden
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.globalAlpha = f;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) { const a = i * 1.7 + time * 3; ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a) * T * 0.5, ey + Math.sin(a) * T * 0.22); ctx.lineTo(ex + Math.cos(a + 0.4) * T * 0.8, ey + Math.sin(a + 0.4) * T * 0.35); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    return true;
  }
  if (k.art === 'strahl') {
    const f = 1 - k.t / k.dauer;
    const x1 = k.x * T - camX, y1 = k.y * T - camY, x2 = x1 + k.cx * k.lang * T, y2 = y1 + k.cy * k.lang * T;
    const puls = 1 + 0.25 * Math.sin(time * 60);
    ctx.lineCap = 'round';
    for (const [farbe, b, alpha] of [[k.farbe[3] ?? k.farbe[0], k.breite * 2.2, 0.3], [k.farbe[0], k.breite * 1.2, 0.8], [k.farbe[1], k.breite * 0.5, 1], ['#ffffff', k.breite * 0.18, 1]]) {
      ctx.globalAlpha = alpha * f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, b * T * puls * (0.6 + 0.4 * f));
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    leuchten(ctx, x1, y1, T * 0.35 * f, k.farbe[1], 0.8);
    leuchten(ctx, x2, y2, T * 0.45 * f, k.farbe[0], 0.8);
    return true;
  }
  if (k.art === 'lache') {
    const x = k.x * T - camX, y = k.y * T - camY;
    if (k.flug) {                                                         // Giftklumpen im Flug: Schatten am Boden, tropfender Ball
      ctx.fillStyle = 'rgba(10,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + T * 0.15, T * 0.22, T * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      const by = y - k.hoch * T;
      leuchten(ctx, x, by, T * 0.28, k.farbe[0], 0.5);
      ctx.fillStyle = k.farbe[2] ?? '#3a4a20'; ctx.beginPath(); ctx.arc(x, by, T * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = k.farbe[0]; ctx.beginPath(); ctx.arc(x, by, T * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = k.farbe[1]; ctx.beginPath(); ctx.arc(x - T * 0.06, by - T * 0.07, T * 0.07, 0, Math.PI * 2); ctx.fill();
      return true;
    }
    const auf = Math.min(1, k.t / 0.15), zu = Math.max(0, Math.min(1, (k.dauer - k.t) / 0.4));
    const r = k.r * T * auf * zu;
    if (r <= 0) return true;
    ctx.globalAlpha = 0.55; ctx.fillStyle = k.farbe[2] ?? '#3a4a20';
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.08, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.75; ctx.fillStyle = k.farbe[0];
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time * 6); ctx.fillStyle = k.farbe[1];   // giftiger Schimmer
    ctx.beginPath(); ctx.ellipse(x - r * 0.15, y - r * 0.08, r * 0.55, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = k.farbe[3] ?? k.farbe[0]; ctx.lineWidth = Math.max(1, T * 0.05);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {                                         // Blasen steigen auf und platzen
      const ph = (time * 1.6 + i * 0.37) % 1;
      const bx = x + Math.cos(i * 2.4) * r * 0.6, byy = y + Math.sin(i * 2.4) * r * 0.3;
      ctx.strokeStyle = k.farbe[1]; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, byy - ph * T * 0.15, T * (0.04 + ph * 0.07), 0, Math.PI * 2); ctx.stroke();
    }
    return true;
  }
  return false;
}
