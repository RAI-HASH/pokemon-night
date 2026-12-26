// Gemeinsame Bausteine zum Beschreiben von Monster-Aussehen (40 x 40 Raster, Erklärung: data/monsters/looks.js).
//   E = Ellipse   P = Vieleck   T = geschwungene Röhre (wird dünner)   eyes/mouth = Gesicht   dots = Punkte
//   TT / PP = Teil und sein Spiegelbild   fan = Strahlen um einen Mittelpunkt (Stacheln, Kronen)

export const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
export const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
export const T = (r, layer, col, pts, w0, w1, x = {}) => ({ r, t: 'tube', layer, col, pts, w: [w0, w1], ...x });
export const eyes = (kind, at, x = {}) => ({ r: 'head', t: 'eyes', layer: 8, kind, at, ...x });
export const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 8, kind, at });
export const V = (r, layer, pts, w0 = 0.9, w1 = 0.5, x = {}) => ({ r, t: 'vein', layer, col: 'glow', pts, w: [w0, w1], ...x });   // Leuchtader
export const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
export const mx = (pts, c = 20) => pts.map(([x, y]) => [2 * c - x, y]);
export const TT = (r, layer, col, pts, w0, w1, x = {}, c = 20) => [T(r, layer, col, pts, w0, w1, x), T(r, layer, col, mx(pts, c), w0, w1, x)];
export const PP = (r, layer, col, pts, x = {}, c = 20) => [P(r, layer, col, pts, x), P(r, layer, col, mx(pts, c), x)];
export const EE = (r, layer, col, [x, y, rx, ry], o = {}, c = 20) => [
  E(r, layer, col, [x, y, rx, ry], o),
  E(r, layer, col, [2 * c - x, y, rx, ry], o.rot ? { ...o, rot: -o.rot } : o),
];
export const fan = (r, layer, col, [cx, cy], angles, inner, outer, w0, x = {}) => angles.map((deg) => {
  const a = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.sin(a), -Math.cos(a)];
  return T(r, layer, col, [[cx + ux * inner, cy + uy * inner], [cx + ux * (inner + outer) / 2, cy + uy * (inner + outer) / 2], [cx + ux * outer, cy + uy * outer]], w0, 0.25, x);
});
