// Weltkarte zum Planen (tools/weltkarte.html): legt alle Außenkarten so nebeneinander, wie ihre Ausgänge sie verbinden.
// Nur ein Werkzeug, das Spiel lädt diese Datei nicht. Ohne Zeichnen, damit es auch in Node läuft.

const RAND_LUECKE = 4;                                                  // Felder Abstand zwischen zwei Karten

/** Welche Art von Ort ist eine Karte? (für Farbe und Legende) */
export function artVon(m, orte = []) {
  const o = orte.find((x) => x.id === m.id);
  if (m.cave) return 'hoehle';
  if (o?.typ === 'dorf') return 'dorf';
  if (o?.typ === 'stadt' || m.fly) return 'stadt';
  if (m.safari) return 'safari';
  if (m.id.endsWith('_garten')) return 'garten';
  return 'route';
}

export const ARTEN = {
  stadt: { name: 'Stadt', farbe: '#ffd166' },
  dorf: { name: 'Dorf', farbe: '#9be37a' },
  route: { name: 'Route / Weg', farbe: '#7ab8ff' },
  hoehle: { name: 'Höhle / Turm', farbe: '#c08cff' },
  safari: { name: 'Safari', farbe: '#ff9f6b' },
  garten: { name: 'Garten', farbe: '#7fe0c8' },
};

/** Alle Verbindungen zwischen Außenkarten: { von, nach, x, y, seite } (seite: n/s/w/e am Rand, sonst 'innen'). */
export function verbindungen(maps) {
  const draussen = new Set(Object.values(maps).filter((m) => !m.indoor).map((m) => m.id));
  const liste = [];
  for (const id of draussen) {
    const m = maps[id], w = m.rows[0].length, h = m.rows.length;
    for (const [k, z] of Object.entries(m.warps ?? {})) {
      if (!draussen.has(z.map) || z.map === id) continue;
      const [x, y] = k.split(',').map(Number);
      const seite = y === 0 ? 'n' : y === h - 1 ? 's' : x === 0 ? 'w' : x === w - 1 ? 'e' : 'innen';
      liste.push({ von: id, nach: z.map, x, y, zx: z.x, zy: z.y, seite });
    }
  }
  return liste;
}

/**
 * Legt die Karten aus: Start bei startdorf, jede Nachbarkarte kommt an die Seite, an der ihr Ausgang liegt,
 * so verschoben, dass die beiden Übergänge sich gegenüberstehen. Überlappt sie etwas, rückt sie weiter nach außen.
 * Gibt { id: { x, y, w, h } } in Feldern zurück.
 */
export function auslegen(maps, start = 'startdorf') {
  const kanten = verbindungen(maps);
  const pos = {};
  const groesse = (id) => ({ w: maps[id].rows[0].length, h: maps[id].rows.length });
  const ueberlappt = (id, x, y) => {
    const { w, h } = groesse(id);
    return Object.entries(pos).some(([, p]) => x < p.x + p.w + RAND_LUECKE && x + w + RAND_LUECKE > p.x && y < p.y + p.h + RAND_LUECKE && y + h + RAND_LUECKE > p.y);
  };
  const setze = (id, x, y) => { pos[id] = { x, y, ...groesse(id) }; };
  const schlange = [];
  const auslegenAb = (wurzel, x0, y0) => {
    setze(wurzel, x0, y0);
    schlange.push(wurzel);
    while (schlange.length) {
      const id = schlange.shift(), p = pos[id];
      // Randausgänge zuerst (sie bestimmen die Lage), Höhleneingänge danach
      const raus = kanten.filter((k) => k.von === id && !pos[k.nach]).sort((a, b) => (a.seite === 'innen') - (b.seite === 'innen'));
      for (const k of raus) {
        if (pos[k.nach]) continue;
        const { w, h } = groesse(k.nach);
        let seite = k.seite;
        if (seite === 'innen') {                                        // Höhle/Turm mitten in der Karte: an die nächste Kante legen
          const ab = { n: k.y, s: p.h - 1 - k.y, w: k.x, e: p.w - 1 - k.x };
          seite = Object.entries(ab).sort((a, b) => a[1] - b[1])[0][0];
        }
        const r = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[seite];
        // Erste Lage: Übergänge gegenüber
        let x = seite === 'w' ? p.x - w - RAND_LUECKE : seite === 'e' ? p.x + p.w + RAND_LUECKE : p.x + k.x - k.zx;
        let y = seite === 'n' ? p.y - h - RAND_LUECKE : seite === 's' ? p.y + p.h + RAND_LUECKE : p.y + k.y - k.zy;
        // Ausweichen: erst nach außen, dann quer schieben
        let n = 0;
        while (ueberlappt(k.nach, x, y) && n < 400) {
          n++;
          const quer = Math.ceil(n / 2) * (n % 2 ? 1 : -1) * 6;
          x = (seite === 'w' || seite === 'e') ? x + r[0] * 3 : (seite === 'n' || seite === 's') ? p.x + k.x - k.zx + quer : x;
          y = (seite === 'n' || seite === 's') ? y + r[1] * (n % 2 ? 0 : 3) : p.y + k.y - k.zy + quer;
        }
        setze(k.nach, x, y);
        schlange.push(k.nach);
      }
    }
  };
  auslegenAb(start, 0, 0);
  // Karten ohne Verbindung zur Startinsel (z. B. Safari): unten in einer Reihe
  let maxY = Math.max(...Object.values(pos).map((p) => p.y + p.h)) + 12, x = Math.min(...Object.values(pos).map((p) => p.x));
  for (const m of Object.values(maps)) {
    if (m.indoor || pos[m.id]) continue;
    auslegenAb(m.id, x, maxY);
    x = Math.max(...Object.values(pos).map((p) => p.x + p.w)) + 10;
  }
  // Alles ins Positive schieben
  const minX = Math.min(...Object.values(pos).map((p) => p.x)), minY = Math.min(...Object.values(pos).map((p) => p.y));
  for (const p of Object.values(pos)) { p.x -= minX - 6; p.y -= minY - 6; }
  return pos;
}

/** Überlappende Kartenpaare (für den Test und als Warnung auf der Seite). */
export function ueberlappungen(pos) {
  const e = Object.entries(pos), aus = [];
  for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) {
    const [a, p] = e[i], [b, q] = e[j];
    if (p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y) aus.push([a, b]);
  }
  return aus;
}
