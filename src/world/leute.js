// Bewohner im Abenteuer: Die alten Looks aus der Monster-Zeit (Trainer, Verkäuferin, Arenaleiter ...) werden zu Leuten
// aus einem alten Dorf (Bürger, Bäuerin, Wache, Mönch, Händler, Heilerin, Ritter). Jede Figur bekommt nach ihrem
// Platz eine von drei Farbvarianten, damit nicht alle gleich aussehen. Die Bilder stehen in LOOKS (src/world/draw.js).

const ZU_MA = {
  trainerBlue: ['buerger', 'buergerin', 'bauerMA'],
  trainerGreen: ['buergerin', 'bauerMA', 'kindMA'],
  trainerRed: ['wache', 'buerger', 'haendler'],
  leader: ['ritter'],
  granny: ['alte'],
  clerk: ['haendler'],
  nurse: ['heilerin'],
  gelehrte: ['moench'],
  bauer: ['bauerMA'],
  kind: ['kindMA'],
  fischer: ['buerger'],
  dame: ['buergerin'],
  gaertner: ['bauerMA'],
  rhea: ['buergerin'],
};

/** Ein fester Zufallswert je Figur (gleich bei jedem Bild, verschieden zwischen Figuren). */
export function figurSeed(n) {
  const a = (n.hx ?? n.x ?? 0) * 73856093 ^ (n.hy ?? n.y ?? 0) * 19349663;
  return 1 + (Math.abs(a) % 997);
}

const VOLK_LOOK = { ork: 'ork', elben: 'elbe', zwerge: 'zwergMA' };

/**
 * Welcher Look im Abenteuer? lookMA in den Daten gewinnt. Bei Orks, Elben und Zwergen (volk aus src/world/kartenstil.js)
 * sehen die Bewohner wie ihr Volk aus, sonst Art nach dem alten Look. Die Variante kommt vom Platz.
 */
export function lookImAbenteuer(n, volk = null) {
  if (n.lookMA) return n.lookMA;
  if (VOLK_LOOK[volk] && ZU_MA[n.look]) return `${VOLK_LOOK[volk]}${figurSeed(n) % 3}`;
  const arten = ZU_MA[n.look];
  if (!arten) return n.look;
  const s = figurSeed(n);
  return `${arten[s % arten.length]}${Math.floor(s / 7) % 3}`;
}
