// Kleine Töne aus dem Browser (Web Audio), ohne Sounddateien: Piepen, Fanfare.
// Browser erlauben Ton erst nach einer Berührung. Wir starten ihn deshalb erst, wenn der Ton
// wirklich gebraucht wird (das passiert immer nach einem Tastendruck des Spielers).

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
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
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Kleine Siegesmelodie (nach dem Heilen). */
export function jingle() {
  [[659, 0], [784, 0.14], [988, 0.28], [1319, 0.42]].forEach(([f, d]) => beep(f, 0.16, d, 0.1));
}
