// Gemalte Filmbilder für den Anfangsfilm (die Geschichte der Glocke). Jedes Bild ist eine kleine animierte Szene,
// gemalt auf 240 × 160 Pixel (GBA-Größe) und groß gezogen, ohne Weichzeichnen, damit es pixelig bleibt.
// Aufruf: zeichneFilmBild(ctx, W, H, name, t) – t = Sekunden, seit das Bild zu sehen ist. Benutzt von src/world/film.js.

const BW = 240, BH = 160;
let puffer = null, pctx = null;

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Malhelfer für den kleinen Puffer: R = Rechteck (wird auf ganze Pixel gerundet). */
function maler(c) {
  const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const P = (x, y, f) => R(x, y, 1, 1, f);
  /** Himmel in Farbbändern (von oben nach unten), mit Pixel-Raster an den Übergängen. */
  const himmel = (farben, bis = BH) => {
    const n = farben.length, hb = bis / n;
    farben.forEach((f, i) => {
      R(0, i * hb, BW, hb + 1, f);
      if (i + 1 < n) for (let x = (i % 2); x < BW; x += 2) P(x, (i + 1) * hb - 1, farben[i + 1]);
    });
  };
  const sterne = (t, anzahl = 70, bis = 90) => {
    for (let i = 0; i < anzahl; i++) {
      const fun = Math.sin(t * (1.5 + hash(i) * 3) + i) > 0.6;
      P(hash(i) * BW, hash(i + 99) * bis, fun ? '#ffffff' : hash(i + 7) > 0.5 ? '#9aa8d8' : '#5a6898');
    }
  };
  /** Bergkette als Säulen; hoehe(x) gibt die Höhe des Gipfels über dem Boden. */
  const berg = (boden, hoehe, f, kante) => {
    for (let x = 0; x < BW; x++) { const h = Math.round(hoehe(x)); R(x, boden - h, 1, h, f); if (kante) P(x, boden - h, kante); }
  };
  /** Menschliche Figur, Füße bei (x, y). o: kleid, haut, haar, krone, s (Größe), schatten, kniet, umhang, dir (1 = rechts). */
  const figur = (x, y, o = {}) => {
    const s = o.s ?? 1, sch = o.schatten;
    const kl = sch ?? o.kleid ?? '#5a3a8a', ht = sch ?? o.haut ?? '#f0c8a0', hr = sch ?? o.haar ?? '#3a2418';
    const hoch = (o.kniet ? 15 : 22) * s, b = 8 * s;
    const top = y - hoch;
    if (o.umhang) R(x - b / 2 - 1 * s, top + 6 * s, b + 2 * s, hoch - 6 * s, sch ?? o.umhang);
    if (o.lang) R(x - b / 2 - 1 * s, top + 8 * s, b + 2 * s, hoch - 8 * s, kl);   // langes Kleid
    R(x - b / 2, top + 7 * s, b, hoch - 7 * s - (o.kniet ? 0 : 5 * s), kl);         // Körper
    if (!o.kniet && !o.lang) { R(x - b / 2 + 1 * s, y - 5 * s, 2.5 * s, 5 * s, sch ?? '#2a2030'); R(x + b / 2 - 3.5 * s, y - 5 * s, 2.5 * s, 5 * s, sch ?? '#2a2030'); }
    R(x - 3 * s, top, 6 * s, 7 * s, ht);                                              // Kopf
    R(x - 3 * s, top, 6 * s, 2 * s, hr);
    if (o.langHaar) R(x - 3.5 * s, top, 1.5 * s, 9 * s, hr), R(x + 2 * s, top, 1.5 * s, 9 * s, hr);
    if (!sch) { P(x - 1.5 * s + (o.dir ?? 0), top + 3.5 * s, '#1d1a2e'); P(x + 1 * s + (o.dir ?? 0), top + 3.5 * s, '#1d1a2e'); }
    if (o.krone) { R(x - 3 * s, top - 2 * s, 6 * s, 2 * s, '#e8c048'); P(x - 3 * s, top - 3 * s, '#e8c048'); P(x, top - 3 * s, '#f8e070'); P(x + 2.5 * s, top - 3 * s, '#e8c048'); }
    if (o.kapuze) { R(x - 4 * s, top - 2 * s, 8 * s, 6 * s, o.kapuze); R(x - 5 * s, top + 4 * s, 10 * s, 4 * s, o.kapuze); R(x - 2 * s, top + 2 * s, 4 * s, 3 * s, '#0a0810'); }
  };
  /** Skelett, Füße bei (x, y), auf = 0 … 1 (wie weit es aus der Erde ragt). */
  const skelett = (x, y, auf, t, i) => {
    const h = 20 * auf, top = y - h, k = '#d8d4c0', d = '#8a8678';
    if (h < 1) return;
    R(x - 3, top, 6, Math.min(h, 6), k);
    if (h > 3) { P(x - 2, top + 2, '#7af0a0'); P(x + 1, top + 2, '#7af0a0'); }      // grüne Augen
    if (h > 7) { R(x - 1, top + 6, 2, Math.min(h - 6, 9), k); for (let r = 0; r < 3 && 8 + r * 2 < h; r++) R(x - 3, top + 8 + r * 2, 6, 1, d); }
    if (h > 9) { const a = Math.sin(t * 3 + i) * 2; R(x - 5, top + 8 + a, 2, 6, k); R(x + 3, top + 8 - a, 2, 6, k); }
  };
  return { R, P, himmel, sterne, berg, figur, skelett };
}

/** Glockenform: runde Haube, schmale Taille, unten weit ausgestellter Rand. y von 0 (oben) bis hoch. Gibt die halbe Breite. */
const glockenBreite = (y, hoch, gross) => {
  const t = y / hoch;
  const haube = t < 0.14 ? Math.sqrt(1 - ((0.14 - t) / 0.14) ** 2) : 1;
  const breite = (0.42 + t * 0.18 + (t > 0.72 ? ((t - 0.72) / 0.28) ** 2 * 0.55 : 0)) * haube;
  return breite * gross;
};

/** Nachtgipfel: hoher, zackiger Berg in der Mitte. */
const gipfel = (x) => 38 + Math.max(0, 92 - Math.abs(x - 120) * 1.15) + hash(Math.floor(x / 3)) * 6 + Math.sin(x * 0.21) * 3;

const BILDER = {
  // Sieben Sterne fallen auf den Nachtgipfel.
  sterne(m, t) {
    const { R, P, himmel, sterne, berg } = m;
    himmel(['#06081a', '#0a0e28', '#101638', '#18204a', '#22285a', '#2e2e64']);
    sterne(t, 90, 110);
    berg(160, (x) => 26 + Math.sin(x * 0.05) * 8 + hash(Math.floor(x / 4)) * 5, '#0c1024');
    berg(160, gipfel, '#141a34', '#3a4678');
    for (let x = 100; x < 140; x++) { const h = gipfel(x); if (h > 110) P(x, 160 - h + 1, '#c8d0f0'); }   // Schnee auf der Spitze
    for (let i = 0; i < 7; i++) {                                     // fallende Sterne, nacheinander
      const ph = ((t * 0.45) + i / 7) % 1;
      const sx = 20 + i * 30 + ph * (120 - (20 + i * 30)), sy = -10 + ph * 42;
      for (let k = 0; k < 14; k++) P(sx - k * (120 - (20 + i * 30)) / 60, sy - k * 0.7, `rgba(255,${220 - k * 8},${160 - k * 6},${(1 - k / 14).toFixed(2)})`);
      R(sx - 1, sy - 1, 3, 3, '#fff8d0');
      if (ph > 0.94) for (let k = 0; k < 10; k++) P(120 + Math.cos(k) * 8 * (ph - 0.9) * 20, 30 + Math.sin(k) * 4 * (ph - 0.9) * 20, '#ffe8a0');
    }
    const glut = 0.25 + Math.sin(t * 4) * 0.1;
    R(110, 28, 20, 6, `rgba(255,200,120,${glut.toFixed(2)})`);
  },

  // Der König im Thronsaal, mit Königin und Söhnen.
  koenig(m, t) {
    const { R, P, figur } = m;
    R(0, 0, BW, BH, '#2a1e1c');
    for (let y = 0; y < 120; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < BW; x += 16) R(x, y, 15, 7, '#3a2a26');   // Steinwand
    for (const bx of [30, 90, 150, 210]) {                            // Bögen mit Fenstern
      R(bx - 12, 20, 24, 60, '#1a1214'); R(bx - 10, 14, 20, 8, '#1a1214');
      R(bx - 7, 26, 14, 40, '#2a3a6a'); for (let k = 0; k < 5; k++) P(bx - 5 + hash(k + bx) * 10, 30 + hash(k * 3 + bx) * 30, '#c8d0f0');
    }
    for (const bx of [60, 180]) { R(bx - 6, 10, 12, 44, '#8a1a20'); R(bx - 6, 10, 12, 3, '#e8c048'); R(bx - 2, 26, 4, 6, '#e8c048'); R(bx - 6, 52, 3, 4, '#8a1a20'); R(bx + 3, 52, 3, 4, '#8a1a20'); }
    R(0, 120, BW, 40, '#4a3428'); for (let x = 0; x < BW; x += 12) R(x, 120, 1, 40, '#3a281e');
    R(80, 120, 80, 40, '#7a1a1e'); R(84, 120, 72, 40, '#9a2228');    // roter Teppich
    R(104, 70, 32, 52, '#5a3a1e'); R(106, 64, 28, 8, '#e8c048'); R(108, 74, 24, 30, '#7a1a1e');   // Thron
    figur(120, 122, { kleid: '#6a1a2a', umhang: '#8a1a20', krone: true, haar: '#5a3a20', s: 1.5 });
    figur(146, 122, { kleid: '#3a5aa0', lang: true, langHaar: true, haar: '#d8a840', krone: true, s: 1.35, dir: -1 });
    figur(92, 122, { kleid: '#2a6a3a', haar: '#5a3a20', s: 0.85 });
    figur(78, 122, { kleid: '#3a7a5a', haar: '#5a3a20', s: 0.7 });
    for (const [lx, ly] of [[44, 92], [196, 92]]) {                   // Kerzenständer
      R(lx - 1, ly, 2, 30, '#8a6a3a'); R(lx - 6, ly, 12, 2, '#8a6a3a');
      for (const dx of [-5, 0, 5]) { const f = Math.sin(t * 9 + dx + lx) > 0; R(lx + dx - 0.5, ly - 4, 1, 3, '#f8f0d8'); P(lx + dx, ly - 6 - (f ? 1 : 0), '#ffd860'); }
    }
    R(0, 0, BW, BH, `rgba(255,170,80,${(0.08 + Math.sin(t * 2) * 0.02).toFixed(3)})`);
  },

  // Das Kaltfieber: drei Gräber im Schnee, der König kniet.
  fieber(m, t) {
    const { R, P, himmel, figur } = m;
    himmel(['#1a2238', '#222c48', '#2c3858', '#384668', '#465678']);
    m.berg(110, (x) => 20 + Math.sin(x * 0.04) * 10 + hash(Math.floor(x / 5)) * 4, '#5a6888', '#8a98b8');
    R(0, 110, BW, 50, '#c8d4e8'); for (let x = 0; x < BW; x += 3) P(x, 110 + hash(x) * 50, '#a8b8d0');
    const grab = (x, h) => { R(x - 6, 120 - h, 12, h, '#6a7080'); R(x - 4, 122 - h - 3, 8, 4, '#6a7080'); R(x - 6, 120 - h, 12, 2, '#e8f0ff'); R(x - 1, 124 - h, 2, h - 8, '#4a5060'); R(x - 4, 128 - h, 8, 2, '#4a5060'); R(x - 8, 120, 16, 4, '#9aa8c0'); };
    grab(100, 28); grab(128, 20); grab(150, 20);
    for (const [kx, ky] of [[88, 124], [116, 124], [140, 124], [162, 124]]) { R(kx, ky - 4, 2, 4, '#f8f0d8'); P(kx + 0.5, ky - 6 - (Math.sin(t * 8 + kx) > 0 ? 1 : 0), '#ffc860'); R(kx - 3, ky - 9, 8, 8, 'rgba(255,200,100,0.12)'); }
    figur(120, 146, { kleid: '#3a2a3a', umhang: '#5a1a24', krone: true, kniet: true, haar: '#5a3a20', s: 1.3 });
    const atem = (t * 0.6) % 1;                                        // Atemwolke
    R(124 + atem * 6, 120 - atem * 6, 3 + atem * 3, 2, `rgba(255,255,255,${(0.5 - atem * 0.5).toFixed(2)})`);
    for (let i = 0; i < 80; i++) {                                     // Schneefall
      const y = (hash(i) * BH + t * (12 + hash(i + 5) * 10)) % BH, x = (hash(i + 3) * BW + Math.sin(t + i) * 4) % BW;
      P(x, y, i % 3 ? '#ffffff' : '#c8d8f0');
    }
  },

  // Der Glockenguss in der Schmiede auf dem Gipfel.
  guss(m, t) {
    const { R, P, figur } = m;
    R(0, 0, BW, BH, '#120a0a');
    for (let i = 0; i < 40; i++) R(hash(i) * BW, hash(i + 1) * 100, 10 + hash(i + 2) * 20, 6, '#1e1210');   // Felswand
    const puls = 0.55 + Math.sin(t * 3) * 0.12;
    R(60, 104, 120, 40, '#2a1a14'); R(84, 110, 72, 26, '#1a0e0a');   // Gießgrube
    R(90, 114, 60, 18, `rgba(255,120,30,${puls.toFixed(2)})`); R(100, 118, 40, 10, `rgba(255,210,90,${puls.toFixed(2)})`);
    R(150, 30, 34, 26, '#4a3a34'); R(154, 34, 26, 18, '#ff8a2a'); R(158, 36, 18, 8, '#ffd870');   // Tiegel
    R(146, 54, 6, 4, '#4a3a34');
    for (let y = 58; y < 116; y++) {                                  // flüssiges Sternenerz läuft hinein
      const w = 3 + Math.sin(y * 0.4 + t * 12) * 1;
      R(148 - (y - 58) * 0.45 - w / 2, y, w, 1, y % 3 ? '#ffb040' : '#fff0a0');
    }
    for (let i = 0; i < 30; i++) {                                     // Funken
      const ph = (t * 0.8 + hash(i)) % 1;
      P(120 + (hash(i + 4) - 0.5) * 80 * ph, 110 - ph * 70 + ph * ph * 30, `rgba(255,${200 - ph * 120 | 0},80,${(1 - ph).toFixed(2)})`);
    }
    const hieb = Math.sin(t * 5) > 0.3 ? -3 : 0;
    for (const [fx, d] of [[50, 1], [196, -1], [32, 1]]) {            // Schmiede als Schatten im Glutlicht
      figur(fx, 140, { schatten: '#0a0606', s: 1.3 });
      R(fx + d * 4, 108 + hieb, 2, 12, '#0a0606'); R(fx + d * 3, 104 + hieb, 6, 4, '#0a0606');
    }
    R(0, 0, BW, BH, `rgba(255,100,30,${(puls * 0.12).toFixed(3)})`);
  },

  // Die Glocke hängt auf dem Gipfel und schlägt.
  glocke(m, t) {
    const { R, P, himmel, sterne } = m;
    himmel(['#1a0610', '#2a0a14', '#3a0e18', '#4a141e', '#5a1a22']);
    sterne(t, 40, 60);
    m.berg(160, (x) => 30 + Math.max(0, 30 - Math.abs(x - 120) * 0.5), '#0e0608', '#3a1a20');
    R(84, 40, 6, 80, '#2a1a1a'); R(150, 40, 6, 80, '#2a1a1a'); R(78, 34, 84, 8, '#3a2424'); R(78, 34, 84, 2, '#5a3a34');   // Glockenstuhl
    const w = Math.sin(t * 2.2) * 0.18;                                // Schwingen
    const cx = 120, top = 44;
    for (let y = 0; y < 50; y++) {
      const half = glockenBreite(y, 50, 30);
      const ox = Math.sin(w) * y;
      R(cx - half + ox, top + y, half * 2, 1, y < 3 ? '#5a5a62' : y === 40 || y === 44 ? '#2a2a32' : '#3a3a44');
      P(cx - half + ox + 2, top + y, '#7a7a88'); P(cx - half + ox + 3, top + y, '#5a5a68');
    }
    R(cx - 3 + Math.sin(w) * 54, top + 50, 6, 6, '#2a2a32');         // Klöppel
    const ring = (t * 0.7) % 1;                                        // Schallwellen
    for (let r = 0; r < 3; r++) {
      const rr = ((ring + r / 3) % 1) * 140, a = 1 - ((ring + r / 3) % 1);
      for (let k = 0; k < 90; k++) { const wi = (k / 90) * Math.PI * 2; P(cx + Math.cos(wi) * rr, top + 30 + Math.sin(wi) * rr * 0.6, `rgba(255,200,160,${(a * 0.7).toFixed(2)})`); }
    }
  },

  // Die Toten stehen auf.
  tote(m, t) {
    const { R, P, himmel, skelett } = m;
    himmel(['#060c10', '#0a1418', '#0e1c20', '#122428']);
    R(180, 14, 18, 18, '#d8e8d0'); R(184, 12, 10, 2, '#d8e8d0'); R(186, 18, 4, 4, '#b8c8b0');   // Mond
    R(0, 112, BW, 48, '#1a2418'); for (let x = 0; x < BW; x += 2) P(x, 112 + hash(x) * 48, '#24321e');
    const graeber = [[34, 0], [70, 0.4], [106, 0.9], [142, 0.2], [178, 0.6], [214, 1.1]];
    graeber.forEach(([gx, v], i) => {
      R(gx - 5, 96, 10, 20, '#4a5048'); R(gx - 3, 93, 6, 4, '#4a5048'); R(gx - 1, 100, 2, 10, '#2a302a'); R(gx - 3, 103, 6, 2, '#2a302a');
      const auf = Math.max(0, Math.min(1, (t - v) / 2.2));
      R(gx - 7 + 12, 128, 14, 3, '#2a1e14');
      skelett(gx + 12, 132, auf, t, i);
      if (auf > 0 && auf < 1) for (let k = 0; k < 4; k++) P(gx + 8 + hash(k + i) * 10, 128 - ((t * 3 + k) % 1) * 8, '#5a4630');
    });
    for (let i = 0; i < 14; i++) {                                     // grüner Nebel
      const x = (hash(i) * BW + t * 8 * (i % 2 ? 1 : -1) + BW) % BW;
      R(x, 118 + hash(i + 2) * 30, 24, 4, 'rgba(110,220,150,0.10)');
    }
  },

  // Der König steigt in die glühende Form.
  form(m, t) {
    const { R, figur } = m;
    R(0, 0, BW, BH, '#100808');
    const hell = Math.min(1, t / 4);
    R(70, 96, 100, 44, '#2a1a14'); R(84, 102, 72, 30, `rgba(255,140,40,${(0.5 + hell * 0.5).toFixed(2)})`); R(100, 108, 40, 18, `rgba(255,230,140,${(0.5 + hell * 0.5).toFixed(2)})`);
    const x = 30 + Math.min(1, t / 3.5) * 90, sink = Math.max(0, t - 3.5) * 14;
    figur(x, 112 + sink, { schatten: '#000000', krone: true, umhang: '#000000', s: 1.6 });
    figur(36, 140, { schatten: '#1a0a0a', s: 1.2 }); figur(204, 140, { schatten: '#1a0a0a', s: 1.2 });
    R(0, 0, BW, BH, `rgba(255,170,80,${(hell * 0.18).toFixed(3)})`);
    if (t > 3.9) R(0, 0, BW, BH, `rgba(255,255,255,${Math.max(0, 1 - (t - 3.9) * 1.5).toFixed(2)})`);
  },

  // Der Glockenherr: die Glocke mit glühenden Augen.
  glockenherr(m, t) {
    const { R, P } = m;
    R(0, 0, BW, BH, '#08040c');
    for (let i = 0; i < 40; i++) {                                     // dunkle Aura steigt auf
      const ph = (t * 0.25 + hash(i)) % 1;
      R(60 + hash(i + 1) * 120, 150 - ph * 160, 2, 4, `rgba(120,60,170,${(0.5 * (1 - ph)).toFixed(2)})`);
    }
    for (const [ax, d] of [[40, 1], [200, -1]]) for (let y = 0; y < 60; y += 4) R(ax + d * y * 0.9, y, 4, 3, y % 8 ? '#3a3440' : '#5a5464');   // Ketten
    const cx = 120, top = 26;
    for (let y = 0; y < 96; y++) {
      const half = glockenBreite(y, 96, 62);
      R(cx - half, top + y, half * 2, 1, y % 12 === 0 ? '#1a1a22' : '#24242e');
      P(cx - half + 3, top + y, '#3a3a48');
    }
    for (let y = 30; y < 90; y++) P(cx + 10 + Math.sin(y * 0.5) * 3, top + y, '#5a2a6a');   // Riss
    const blick = 0.7 + Math.sin(t * 1.6) * 0.3;
    for (const ex of [-14, 10]) { R(cx + ex, top + 44, 6, 3, `rgba(255,60,90,${blick.toFixed(2)})`); R(cx + ex + 2, top + 44, 2, 3, '#fff0f0'); R(cx + ex - 4, top + 40, 14, 11, `rgba(255,40,80,${(blick * 0.15).toFixed(2)})`); }
    R(cx - 10, top + 64, 20, 2, '#3a1a2a');                            // Mund: ein Spalt
  },

  // Der Glockenkrieg: Menschen, Elben und Zwerge gegen das Totenheer.
  krieg(m, t) {
    const { R, P, himmel, figur, skelett } = m;
    himmel(['#2a1a2a', '#4a2430', '#7a3a34', '#a8583a', '#c87a44']);
    R(0, 108, BW, 52, '#3a2a20'); for (let x = 0; x < BW; x += 2) P(x, 108 + hash(x) * 52, '#2a1e18');
    const banner = (x, f, z) => { R(x, 48, 2, 64, '#2a1e14'); const w = Math.sin(t * 3 + x) * 2; R(x + 2, 50, 18 + w, 14, f); R(x + 2, 64, 18 + w, 2, '#e8c048'); R(x + 8, 54, 6, 6, z); };
    banner(20, '#a02028', '#e8c048'); banner(50, '#2a6a4a', '#d0e8f0'); banner(80, '#3a4a6a', '#a8a8b8');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const x = 14 + i * 16 + r * 6, y = 124 + r * 12;
      const art = (i + r) % 3;
      figur(x, y, art === 0 ? { kleid: '#6a2a2a', haar: '#3a2418', s: 0.75 } : art === 1 ? { kleid: '#3a6a4a', haar: '#d8d0a0', langHaar: true, s: 0.85 } : { kleid: '#4a4a5a', haar: '#8a4a20', s: 0.62 });
      R(x + 3, y - 18, 1, 12, '#c8c8d0');
    }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) skelett(150 + i * 15 + r * 5, 126 + r * 12, 1, t, i + r * 6);
    for (let i = 0; i < 8; i++) {                                     // Pfeile fliegen
      const ph = (t * 0.7 + i / 8) % 1, x = 40 + ph * 120, y = 70 - Math.sin(ph * Math.PI) * 30 + i * 2;
      R(x, y, 5, 1, '#e8e0c0'); P(x + 5, y, '#ffffff');
    }
  },

  // Die Elben singen die Runen der Stille, die Zwerge meißeln sie in Stein.
  runen(m, t) {
    const { R, P, himmel, figur } = m;
    himmel(['#0a1420', '#10202e', '#16303c', '#1e3e48']);
    for (const tx of [10, 40, 200, 228]) { R(tx, 30, 6, 100, '#1a2a22'); for (let k = 0; k < 6; k++) R(tx - 10 + hash(k + tx) * 6, 20 + k * 12, 26, 10, '#1e3a2a'); }
    R(0, 128, BW, 32, '#1a2a24');
    figur(64, 132, { kleid: '#c8d8e0', haar: '#e8e0c0', langHaar: true, lang: true, s: 1.1 });
    figur(84, 134, { kleid: '#a8c8c0', haar: '#d8d0a8', langHaar: true, lang: true, s: 1.1 });
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; P(74 + Math.sin(ph * 9) * 6, 104 - ph * 30, `rgba(200,240,255,${(1 - ph).toFixed(2)})`); }   // Gesang
    for (let i = 0; i < 7; i++) {                                     // sieben Runen im Kreis
      const a = t * 0.5 + (i / 7) * Math.PI * 2, rx = 120 + Math.cos(a) * 36, ry = 62 + Math.sin(a) * 16;
      const f = i === 6 ? '#ffd870' : '#7af0ff';
      R(rx - 1, ry - 4, 2, 8, f); R(rx - 3, ry - 2 + (i % 2) * 3, 6, 1, f); R(rx + (i % 3) - 1, ry - 4, 3, 1, f);
      R(rx - 4, ry - 6, 9, 12, i === 6 ? 'rgba(255,210,100,0.15)' : 'rgba(120,240,255,0.12)');
    }
    R(156, 112, 22, 20, '#6a6a74'); R(156, 112, 22, 2, '#9a9aa8'); R(162, 118, 10, 8, '#7af0ff');   // Runenstein
    const hieb = Math.sin(t * 6) > 0;
    figur(192, 134, { kleid: '#4a4a5a', haar: '#a85a20', s: 0.8 });
    R(180, hieb ? 112 : 106, 8, 3, '#8a8a94'); R(186, hieb ? 112 : 106, 2, 10, '#5a3a20');
    if (hieb) for (let k = 0; k < 5; k++) P(176 + hash(k + Math.floor(t * 6)) * 6, 112 + hash(k * 2) * 4, '#ffe8a0');
  },

  // Hedda: die siebte Rune geht in ihr Blut.
  hedda(m, t) {
    const { R, P, figur } = m;
    R(0, 0, BW, BH, '#0a0a14');
    for (let i = 0; i < 4; i++) figur(48 + i * 48 - (i > 1 ? 0 : 0), 150, { schatten: `rgba(255,210,120,${(0.06 + i * 0.03).toFixed(2)})`, s: 1.1 });   // Nachfahren im Dunkeln
    const g = Math.min(1, t / 3);
    for (let r = 30; r > 0; r -= 6) R(120 - r, 90 - r, r * 2, r * 2, `rgba(255,210,110,${(0.04 * g).toFixed(3)})`);
    figur(120, 130, { kleid: '#7a3a2a', haar: '#a83a20', langHaar: true, lang: true, s: 1.6 });
    for (let i = 0; i < 12; i++) {                                     // Funken spiralen in sie hinein
      const ph = (t * 0.4 + i / 12) % 1, a = ph * 10 + i, r = (1 - ph) * 60;
      P(120 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.6, `rgba(255,220,120,${ph.toFixed(2)})`);
    }
    R(118, 104, 4, 4, `rgba(255,230,150,${(0.4 + g * 0.6).toFixed(2)})`);   // die Rune auf ihrer Brust
  },

  // Die Völker nehmen die Steine mit nach Hause: alte Karte.
  steine(m, t) {
    const { R, P } = m;
    R(0, 0, BW, BH, '#2a1e14'); R(14, 10, 212, 140, '#d8c498'); R(18, 14, 204, 132, '#e4d2a8');
    for (let i = 0; i < 300; i++) P(18 + hash(i) * 204, 14 + hash(i + 50) * 132, '#cdb888');
    const lk = '#8a6a44';
    for (let x = 30; x < 210; x += 2) P(x, 120 + Math.sin(x * 0.05) * 10, lk);   // Küste
    for (let i = 0; i < 6; i++) { const bx = 104 + i * 6; R(bx, 22 + (i % 2) * 2, 4, 6, '#9a8060'); }   // Berge im Norden
    R(118, 20, 6, 7, '#3a3a44'); R(116, 26, 10, 2, '#3a3a44');      // die Glocke ganz im Norden
    const orte = [[50, 60], [80, 100], [170, 56], [196, 96], [140, 112], [104, 74]];
    orte.forEach(([ox, oy], i) => {
      const sichtbar = t > 0.4 + i * 0.5;
      for (let k = 0; k <= 20; k++) if ((k + Math.floor(t * 6)) % 3) P(121 + (ox - 121) * k / 20, 28 + (oy - 28) * k / 20, sichtbar ? '#8a4a3a' : 'rgba(0,0,0,0)');
      if (!sichtbar) return;
      R(ox - 3, oy - 5, 6, 8, '#6a6a74'); R(ox - 1, oy - 3, 2, 4, '#3ad0e8');
      R(ox - 5, oy - 7, 10, 12, `rgba(80,220,255,${(0.15 + Math.sin(t * 3 + i) * 0.08).toFixed(2)})`);
    });
    R(14, 10, 212, 2, '#a8946a'); R(14, 148, 212, 2, '#a8946a');
  },

  // Heute: Risse im Stein, die Läuter singen.
  heute(m, t) {
    const { R, P, himmel, figur } = m;
    himmel(['#0a0610', '#140a1c', '#1e0e28', '#281434']);
    R(0, 124, BW, 36, '#1a141e');
    R(98, 56, 44, 72, '#5a5a66'); R(98, 56, 44, 3, '#8a8a98'); R(112, 76, 16, 20, '#3ad0e8');   // Runenstein
    const riss = Math.min(1, t / 5);
    const pfad = [[120, 56], [116, 66], [124, 76], [114, 88], [122, 100], [110, 114], [118, 128]];
    for (let k = 0; k < (pfad.length - 1) * riss; k++) {
      const [ax, ay] = pfad[k], [bx, by] = pfad[k + 1];
      for (let s = 0; s <= 10; s++) R(ax + (bx - ax) * s / 10, ay + (by - ay) * s / 10, 2, 2, '#c050ff');
    }
    R(112, 76, 16, 20, `rgba(10,0,20,${(riss * 0.7).toFixed(2)})`);
    for (const [lx, d] of [[52, 1], [76, 1], [164, -1], [188, -1]]) {
      figur(lx, 140, { kleid: '#3a2a4a', kapuze: '#4a3a5a', s: 1.3 });
      const ph = (t * 0.6 + lx) % 1;
      P(lx + d * (6 + ph * 20), 100 - ph * 10, `rgba(200,120,255,${(1 - ph).toFixed(2)})`);
    }
    R(0, 0, BW, BH, `rgba(160,60,220,${(0.05 + Math.sin(t * 2) * 0.03).toFixed(3)})`);
  },
};

export const FILMBILDER = Object.keys(BILDER);

/** Malt ein Filmbild über den ganzen Bildschirm (schwarzer Rand, Bild mittig, ganz langsamer Zoom wie im Kino). */
export function zeichneFilmBild(ctx, W, H, name, t) {
  const bild = BILDER[name];
  if (!bild) return;
  if (!puffer) {
    if (typeof document === 'undefined') return;
    puffer = document.createElement('canvas'); puffer.width = BW; puffer.height = BH;
    pctx = puffer.getContext('2d');
  }
  pctx.clearRect(0, 0, BW, BH);
  bild(maler(pctx), t);
  for (let i = 0; i < 6; i++) {                                     // dunkler Rand (Vignette)
    pctx.fillStyle = `rgba(0,0,0,${(0.12 - i * 0.02).toFixed(2)})`;
    pctx.fillRect(0, i * 2, BW, 2); pctx.fillRect(0, BH - i * 2 - 2, BW, 2); pctx.fillRect(i * 2, 0, 2, BH); pctx.fillRect(BW - i * 2 - 2, 0, 2, BH);
  }
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const s = Math.min(W / BW, (H * 0.86) / BH);
  const zoom = 1 + Math.min(t, 12) * 0.004;
  const w = BW * s, h = BH * s, x = (W - w) / 2, y = Math.max(0, (H * 0.86 - h) / 2);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(puffer, x - (w * zoom - w) / 2, y - (h * zoom - h) / 2, w * zoom, h * zoom);
  ctx.restore();
}
