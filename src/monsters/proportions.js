// Proportionen: macht aus einem gezeichneten Aussehen ein schlankeres, weniger "babyhaftes".
// Der Kopf wird kleiner (head < 1) und der Körper länger (tall > 1). Die Füße bleiben unten am Boden,
// der Kopf sitzt weiter oben auf dem längeren Körper. Gerechnet wird einmal beim Laden der Daten,
// deshalb nutzen auch Fusionen die schlankeren Teile.
//
// opts: { head: 0.86, tall: 1.14, ears: true }
//   ears: false = Rolle "ears" gehört nicht zum Kopf (z. B. Flügel, Flossen) und wird nur mit dem Körper gestreckt.

const FLOOR = 38;                      // Boden im 40er-Raster

const topOf = (p) => (p.t === 'tube' ? Math.min(...p.pts.map((q) => q[1])) : p.t === 'e' ? p.c[1] - p.c[3] : p.t === 'p' ? Math.min(...p.pts.map((q) => q[1])) : p.t === 'dots' ? Math.min(...p.pts.map((q) => q[1] - q[2])) : Infinity);
const bottomOf = (p) => (p.t === 'tube' ? Math.max(...p.pts.map((q) => q[1])) : p.t === 'e' ? p.c[1] + p.c[3] : p.t === 'p' ? Math.max(...p.pts.map((q) => q[1])) : p.t === 'dots' ? Math.max(...p.pts.map((q) => q[1] + q[2])) : -Infinity);

/** Verändert Punkt (x, y) mit der Funktion f (gibt [x, y] zurück) in einem Teil; Radien über sx/sy. */
function mapPart(p, f, sx, sy) {
  const q = { ...p };
  if (p.t === 'e') {
    const [x, y] = f(p.c[0], p.c[1]);
    q.c = [x, y, p.c[2] * sx, p.c[3] * sy];
  } else if (p.t === 'p') q.pts = p.pts.map(([x, y]) => f(x, y));
  else if (p.t === 'tube') q.pts = p.pts.map(([x, y]) => f(x, y));
  else if (p.t === 'dots') q.pts = p.pts.map(([x, y, r]) => [...f(x, y), r]);
  else if (p.t === 'eyes') {
    const [lx, y, rx] = p.at;
    q.at = [f(lx, y)[0], f(lx, y)[1], f(rx, y)[0]];
  } else if (p.t === 'mouth') q.at = f(p.at[0], p.at[1]);
  return q;
}

const r2 = (v) => Math.round(v * 100) / 100;

export function applyProportions(look, { head = 0.88, tall = 1.12, ears = true } = {}) {
  const inHead = (p) => p.r === 'head' || p.r === 'crest' || (ears && p.r === 'ears');
  const bodyParts = look.parts.filter((p) => p.r === 'body' && p.t !== 'eyes' && p.t !== 'mouth');
  const headShapes = look.parts.filter((p) => p.r === 'head' && (p.t === 'e' || p.t === 'p'));
  if (!bodyParts.length || !headShapes.length) return look;

  const bodyTop = Math.min(...bodyParts.map(topOf));
  const newTop = FLOOR - (FLOOR - bodyTop) * tall;
  const shift = newTop - bodyTop;                         // so weit wandert der Kopf nach oben (negativ)
  const anchor = Math.max(...headShapes.map(bottomOf));   // Kopf schrumpft zum Unterkante-Anker hin

  const stretch = (x, y) => [r2(x), r2(FLOOR - (FLOOR - y) * tall)];
  const shrink = (x, y) => [r2(20 + (x - 20) * head), r2(anchor + (y - anchor) * head + shift)];

  const parts = look.parts.map((p) => {
    if (p.r === 'legs' || p.r === 'tail') return p;
    if (inHead(p)) return mapPart(p, shrink, head, head);
    return mapPart(p, stretch, 1, tall);                  // Körper (und Flügel bei ears: false)
  });
  return { ...look, parts };
}
