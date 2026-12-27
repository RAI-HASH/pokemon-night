// Aufwert-Szene: 1,2 Sekunden Feier, wenn eine Fähigkeit eine Stufe steigt (Schmied oder Zauberer).
// Dunkler Grund, goldener Strahlenkranz (mehr Strahlen je Stufe), Banner „STUFE n“ mit Name und Rang.
// Meisterstufe (20): Regenbogen-Strahlen, „MEISTERSTUFE“ und der Name des Meister-Angriffs.
// Eigener Entwurf, alles per Code gemalt. Zeitgesteuert über performance.now(), braucht kein update().

const DAUER = 1.2;
const MEISTER_DAUER = 2;

export class AufwertSzene {
  constructor() { this.s = null; }

  /** name = Fähigkeit, st = neue Stufe, rangName z. B. „Experte“, meister = Name des Meister-Angriffs. */
  start(name, st, rangName = '', meister = '') {
    this.s = { name, st, rangName, meister, t0: performance.now() };
  }

  get aktiv() { return !!this.s; }

  render(ctx, W, H, T) {
    const s = this.s;
    if (!s) return;
    const dauer = s.st >= 20 ? MEISTER_DAUER : DAUER;
    const t = Math.max(0, (performance.now() - s.t0) / 1000);
    if (t > dauer) { this.s = null; return; }
    const rein = Math.min(1, t / 0.15), raus = t > dauer - 0.3 ? Math.max(0, (dauer - t) / 0.3) : 1;
    const a = rein * raus;
    const cx = W / 2, cy = H * 0.36;
    ctx.save();
    ctx.globalAlpha = 0.55 * a;                                            // Grund abdunkeln
    ctx.fillStyle = '#0a0418';
    ctx.fillRect(0, 0, W, H);

    // Strahlenkranz: 12 Strahlen, je 5 Stufen 4 mehr; dreht sich langsam
    const n = 12 + Math.floor(s.st / 5) * 4, lang = Math.max(W, H) * 0.7 * (0.4 + 0.6 * rein);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const w = t * 0.6 + (i / n) * Math.PI * 2, b = (Math.PI / n) * 0.45;
      ctx.globalAlpha = a * (i % 2 ? 0.22 : 0.38);
      ctx.fillStyle = s.st >= 20 ? `hsl(${(i * 360) / n + t * 120},100%,65%)` : i % 2 ? '#ffd040' : '#fff2b0';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(w - b) * lang, cy + Math.sin(w - b) * lang);
      ctx.lineTo(cx + Math.cos(w + b) * lang, cy + Math.sin(w + b) * lang);
      ctx.closePath(); ctx.fill();
    }
    const kern = ctx.createRadialGradient(cx, cy, 0, cx, cy, T * 3);   // nur 1,2 s lang: Verlauf ist hier günstig genug
    kern.addColorStop(0, 'rgba(255,240,180,0.9)');
    kern.addColorStop(1, 'rgba(255,200,60,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = kern;
    ctx.fillRect(cx - T * 3, cy - T * 3, T * 6, T * 6);
    // Funken fliegen nach außen
    for (let i = 0; i < 18; i++) {
      const w = i * 2.4, d = T * (1 + t * 7 + (i % 3)), g = Math.max(2, Math.round(T * 0.1));
      ctx.globalAlpha = a * Math.max(0, 1 - t / dauer);
      ctx.fillStyle = i % 3 ? '#ffe27a' : '#ffffff';
      ctx.fillRect(Math.round(cx + Math.cos(w) * d), Math.round(cy + Math.sin(w) * d * 0.8), g, g);
    }
    ctx.globalCompositeOperation = 'source-over';

    // Banner
    const pop = t < 0.12 ? 1.6 - (t / 0.12) * 0.6 : 1;
    const gross = Math.round(T * (s.st >= 20 ? 1.05 : 0.95) * pop);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const titel = s.st >= 20 ? 'MEISTERSTUFE' : `STUFE ${s.st}`;
    ctx.font = `bold ${gross}px monospace`;
    ctx.lineWidth = Math.max(3, gross * 0.2); ctx.strokeStyle = '#a8300a';
    ctx.strokeText(titel, cx, cy);
    ctx.fillStyle = '#ffe27a';
    ctx.fillText(titel, cx, cy);
    const unter = s.st >= 20 && s.meister ? `${s.name} · ${s.meister}` : `${s.name}${s.rangName ? ` · ${s.rangName}` : ''}`;
    ctx.font = `bold ${Math.round(T * 0.45)}px monospace`;
    ctx.lineWidth = Math.max(2, T * 0.08); ctx.strokeStyle = '#1d1a2e';
    ctx.strokeText(unter, cx, cy + T * 0.95);
    ctx.fillStyle = '#fff6d8';
    ctx.fillText(unter, cx, cy + T * 0.95);
    ctx.restore();
  }
}
