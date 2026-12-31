// Kleine Töne aus dem Browser (Web Audio), ohne Sounddateien: Piepen, Fanfare.
// Browser erlauben Ton erst nach einer Berührung. Wir starten ihn deshalb erst, wenn der Ton
// wirklich gebraucht wird (das passiert immer nach einem Tastendruck des Spielers).

let ctx = null;

function audio() {
  if (!ctx) {
    if (typeof window === 'undefined') return null;                 // ohne Browser (Tests): stumm
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

let haupt = null, rauschen = null;
/** Ein gemeinsamer Ausgang mit Kompressor: viele Einschläge auf einmal klingen groß statt übersteuert. */
function ausgang(a) {
  if (haupt?.context === a) return haupt;
  if (!a.createDynamicsCompressor) return a.destination;
  haupt = a.createDynamicsCompressor();
  haupt.threshold.value = -18; haupt.ratio.value = 6; haupt.attack.value = 0.003; haupt.release.value = 0.25;
  haupt.connect(a.destination);
  return haupt;
}
/** Rauschen einmal vormalen (1 Sekunde) statt bei jedem Rumms neu. */
function rauschBuffer(a) {
  if (rauschen?.sampleRate === a.sampleRate) return rauschen;
  rauschen = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = rauschen.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return rauschen;
}

/** Ein Ton: Höhe in Hertz, Dauer in Sekunden, optional verzögert. */
export function beep(freq = 880, duration = 0.18, delay = 0, volume = 0.12) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = 'square';                                  // klingt nach Gameboy
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ausgang(a));
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Kleine Siegesmelodie (nach dem Heilen). */
export function jingle() {
  [[659, 0], [784, 0.14], [988, 0.28], [1319, 0.42]].forEach(([f, d]) => beep(f, 0.16, d, 0.1));
}

/** Gleitender Ton (von einer Höhe zur anderen), z. B. für Tierlaute. typ: 'sawtooth', 'square', 'triangle', 'sine'. */
export function klang(von, bis, dauer, { typ = 'sawtooth', volume = 0.08, delay = 0, tief = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = typ;
  osc.frequency.setValueAtTime(von, t0);
  osc.frequency.exponentialRampToValueAtTime(bis, t0 + dauer);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + Math.min(0.08, dauer / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  let kette = osc;
  if (tief) {                                          // Tiefpass: macht den Ton weicher (Kuh)
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = tief;
    kette = osc.connect(f);
  }
  kette.connect(gain).connect(ausgang(a));
  osc.start(t0);
  osc.stop(t0 + dauer + 0.05);
}

/** Muuuh! (tief, weich, fällt am Ende ab) */
export function muh() {
  klang(150, 128, 0.35, { volume: 0.13, tief: 900 });
  klang(128, 92, 0.55, { volume: 0.13, tief: 900, delay: 0.3 });
}

/** Gack gack! (kurze hohe Gluckser) */
export function gack() {
  klang(900, 1400, 0.07, { typ: 'square', volume: 0.05 });
  klang(950, 1500, 0.07, { typ: 'square', volume: 0.05, delay: 0.11 });
  klang(1300, 800, 0.14, { typ: 'square', volume: 0.04, delay: 0.22 });
}

/** Mäh! (zittriger Ton) */
export function maeh() {
  for (let i = 0; i < 4; i++) klang(420 - i * 12, 400 - i * 14, 0.09, { typ: 'sawtooth', volume: 0.05, tief: 1400, delay: i * 0.08 });
}

/** Oink! (kurz und tief) */
export function grunz() {
  klang(180, 120, 0.12, { typ: 'square', volume: 0.06, tief: 700 });
  klang(200, 140, 0.1, { typ: 'square', volume: 0.05, tief: 700, delay: 0.16 });
}

/** Wuff! */
export function wuff() {
  klang(320, 180, 0.11, { typ: 'square', volume: 0.06, tief: 1100 });
}

/** Miau! */
export function miau() {
  klang(700, 1000, 0.12, { typ: 'triangle', volume: 0.07 });
  klang(1000, 650, 0.22, { typ: 'triangle', volume: 0.07, delay: 0.12 });
}

/** Kurzes Rauschen mit Tiefpass: dumpfer Einschlag (Treffer, Felsbrocken). tief = Grenzfrequenz, dauer in Sekunden. */
export function rumms(dauer = 0.18, tief = 900, volume = 0.22, delay = 0) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const q = a.createBufferSource();
  q.buffer = rauschBuffer(a);
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(tief, t0);
  f.frequency.exponentialRampToValueAtTime(Math.max(60, tief / 6), t0 + dauer);
  const g = a.createGain();
  g.gain.setValueAtTime(volume, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  q.connect(f).connect(g).connect(ausgang(a));
  q.start(t0);
  q.stop(t0 + dauer + 0.02);
}
