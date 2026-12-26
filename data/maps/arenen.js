// Die zehn Arenen mit ihrem "Dreher" (Rätsel). Ersetzen die alten Einheits-Räume (gleiche Karten-IDs).
// Jede Arena ist 11 Felder breit; Eingang unten (Mitte), der Arenaleiter steht oben.
//
//   Hecken        arena          Hecken-Labyrinth: im Zickzack nach oben (Trainer versperren die Gänge)
//   Pegelstand    arena_wasser   Ein Bodenschalter lässt einen Steg aus dem Wasser auftauchen
//   Stromkreis    arena_elektro  Zwei Sperren, zwei Bodenschalter
//   Steinschlag   arena_gestein  Drei Reihen mit Steinschlag im Takt: nur betreten, wenn die Reihe ruhig ist
//   Windbänder    arena_flug     Windbänder tragen dich im Zickzack nach oben
//   Spukspiegel   arena_geist    Dunkel, drei Spiegel, nur einer führt weiter
//   Flammenreihen arena_feuer    Drei Reihen mit Flammenstößen im Takt
//   Perlenvorhang arena_normal   Vorhänge öffnen sich erst, wenn der Trainer davor besiegt ist
//   Glatteis      arena_eis      Eisfeld mit Kristallen: du rutschst, bis etwas im Weg ist
//   Schattenwände arena_nacht    Dunkel, Schattensperren, Bodenschalter
//
// Felder (tiles.js): 1 Hecke, 3 Sperre, 4 Eis, 5-8 Wind, 9 Flammen/Steinschlag, 0 Spiegel, $ Vorhang.
// Zusätze einer Karte: plates (Bodenschalter), gates (veränderbare Felder), hazard, gateStyle, entry (wohin die Stadt-Tür führt).

const ICEROWS = ["w4*4444444w", "w444444*4*w", "w44*444444w", "w*444*44**w", "w444*4**44w", "w4**444444w"];

const TOP = ['wwwwwwwwwww', 'wwwwwwwwwww'];
const BOTTOM = ['w____X____w', 'wwwwwwwwwww'];                  // Fußmatte (Ausgang) und Wand; die Reihe darüber ist der Eingang
const LEADER = (id, x = 5) => ({ x, y: 2, dir: 'down', look: 'leader', trainer: id, sight: 0 });
const row = (c) => `w${c.repeat(9)}w`;
const gateRow = (y, req, open = '_') => Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => [`${x},${y}`, { requires: req, open }]));

function arenaMap({ id, name, town, door, rows, npcs, plates, gates, hazard, gateStyle, cave, warps }) {
  const h = rows.length;
  const out = { x: door[0], y: door[1] + 1, dir: 'down' };
  return {
    id, name, indoor: true, cave: !!cave,
    rows,
    warps: { [`5,${h - 2}`]: { map: town, ...out }, ...(warps ?? {}) },
    entry: { x: 5, y: h - 3, dir: 'up' },
    npcs,
    interact: {},
    ...(plates ? { plates } : {}),
    ...(gates ? { gates } : {}),
    ...(hazard ? { hazard } : {}),
    ...(gateStyle ? { gateStyle } : {}),
  };
}

// 1. Hecken-Labyrinth (Pflanze)
const hecken = arenaMap({
  id: 'arena', name: 'Arena', town: 'kristallstadt', door: [14, 4],
  rows: [...TOP, 'wp_______pw', 'w1111_1111w', row('_'), 'w_11111111w', row('_'), 'w11111111_w', row('_'), 'w11_111_11w', row('_'), row('_'), ...BOTTOM],
  npcs: [
    LEADER('kira'),
    { x: 4, y: 6, dir: 'right', look: 'trainerRed', trainer: 'ben', sight: 4, until: { defeated: 'ben' }, text: ['Du hast mich besiegt. Geh weiter!'] },
    { x: 2, y: 10, dir: 'right', look: 'trainerGreen', trainer: 'fenja', sight: 3 },
  ],
});

// 2. Pegelstand (Wasser)
const pegel = arenaMap({
  id: 'arena_wasser', name: 'Wasser-Arena', town: 'salzbucht', door: [15, 4],
  rows: [...TOP, 'wp_______pw', row('_'), 'w~~~~~~~~~w', 'w~~~~~~~~~w', 'w~~~~~~~~~w', row('_'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  gates: { '5,4': { requires: { flag: 'arena_pegel' }, open: '=' }, '5,5': { requires: { flag: 'arena_pegel' }, open: '=' }, '5,6': { requires: { flag: 'arena_pegel' }, open: '=' } },
  plates: { '1,9': { flag: 'arena_pegel', text: ['Plätscher! Der Wasserstand fällt.', 'In der Mitte taucht ein Steg auf.'] } },
  npcs: [
    LEADER('meeri'),
    { x: 2, y: 3, dir: 'right', look: 'trainerBlue', trainer: 'svea', sight: 3 },
    { x: 4, y: 9, dir: 'left', look: 'trainerBlue', trainer: 'tom', sight: 3 },
  ],
});

// 3. Stromkreis (Elektro)
const strom = arenaMap({
  id: 'arena_elektro', name: 'Elektro-Arena', town: 'voltburg', door: [11, 4], gateStyle: 'electric',
  rows: [...TOP, 'wp_______pw', row('_'), row('3'), row('_'), row('_'), row('3'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  gates: { ...gateRow(4, { flag: 'arena_strom_b' }), ...gateRow(7, { flag: 'arena_strom_a' }) },
  plates: {
    '9,9': { flag: 'arena_strom_a', text: ['Klack! Die untere Sperre ist stromlos.'] },
    '1,5': { flag: 'arena_strom_b', text: ['Klack! Auch die obere Sperre ist stromlos.'] },
  },
  npcs: [
    LEADER('funka'),
    { x: 3, y: 5, dir: 'right', look: 'trainerBlue', trainer: 'tilda', sight: 4 },
    { x: 6, y: 9, dir: 'right', look: 'trainerRed', trainer: 'jarno', sight: 3 },
  ],
});

// 4. Steinschlag (Gestein)
const stein = arenaMap({
  id: 'arena_gestein', name: 'Gestein-Arena', town: 'felsheim', door: [12, 4], hazard: 'rock',
  rows: [...TOP, 'wp_______pw', row('_'), row('9'), row('9'), row('9'), row('_'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  npcs: [
    LEADER('granit'),
    { x: 3, y: 3, dir: 'right', look: 'trainerRed', trainer: 'bruno', sight: 3 },
    { x: 7, y: 8, dir: 'left', look: 'trainerBlue', trainer: 'hagen', sight: 4 },
  ],
});

// 5. Windbänder (Flug)
const wind = arenaMap({
  id: 'arena_flug', name: 'Flug-Arena', town: 'windkamm', door: [16, 4],
  rows: [...TOP, 'w________pw', 'w_wwwwwwwww', 'w777777777w', 'wwwwwwwww_w', 'w888888888w', 'w_wwwwwwwww', 'w777777777w', 'wwwww_wwwww', row('_'), row('_'), ...BOTTOM],
  npcs: [
    LEADER('boee'),
    { x: 2, y: 10, dir: 'right', look: 'trainerBlue', trainer: 'falko', sight: 3 },
    { x: 8, y: 10, dir: 'left', look: 'trainerGreen', trainer: 'lotta', sight: 3 },
  ],
});

// 6. Spukspiegel (Geist)
const spiegel = arenaMap({
  id: 'arena_geist', name: 'Geist-Arena', town: 'nebelmoor', door: [25, 4], cave: true,
  rows: [...TOP, 'wp_______pw', row('_'), row('_'), row('_'), 'ww0ww0ww0ww', row('_'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  warps: {
    '2,6': { map: 'arena_geist', x: 1, y: 10, dir: 'down' },
    '5,6': { map: 'arena_geist', x: 9, y: 10, dir: 'down' },
    '8,6': { map: 'arena_geist', x: 5, y: 5, dir: 'up' },
  },
  npcs: [
    LEADER('irma'),
    { x: 7, y: 4, dir: 'left', look: 'granny', trainer: 'ottilie', sight: 3 },
    { x: 2, y: 9, dir: 'right', look: 'trainerBlue', trainer: 'moritz', sight: 3 },
    { x: 7, y: 9, dir: 'down', look: 'granny', text: ['Drei Spiegel, ein Weg. Zwei lügen, einer schweigt.', 'Der Geist im rechten Spiegel flackert nie.'] },
  ],
});

// 7. Flammenreihen (Feuer)
const flammen = arenaMap({
  id: 'arena_feuer', name: 'Feuer-Arena', town: 'aschendorf', door: [17, 4], hazard: 'fire',
  rows: [...TOP, 'wp_______pw', row('_'), row('9'), row('_'), row('9'), row('_'), row('9'), row('_'), row('_'), row('_'), ...BOTTOM],
  npcs: [
    LEADER('ascan'),
    { x: 2, y: 3, dir: 'right', look: 'trainerRed', trainer: 'kerstin', sight: 3 },
    { x: 7, y: 10, dir: 'left', look: 'trainerRed', trainer: 'rufus', sight: 3 },
  ],
});

// 8. Perlenvorhang (Normal)
const perlen = arenaMap({
  id: 'arena_normal', name: 'Perlen-Arena', town: 'perlinsel', door: [17, 4],
  rows: [...TOP, 'wp_______pw', row('_'), row('$'), row('_'), row('_'), row('$'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  gates: { ...gateRow(4, { defeated: 'berit' }), ...gateRow(7, { defeated: 'pau' }) },
  npcs: [
    LEADER('perla'),
    { x: 5, y: 5, dir: 'down', look: 'clerk', trainer: 'berit', sight: 3 },
    { x: 5, y: 9, dir: 'down', look: 'trainerGreen', trainer: 'pau', sight: 3 },
  ],
});

// 9. Glatteis (Eis): Rätsel gelöst mit der Suche in tests/arenen.test.js
const eis = arenaMap({
  id: 'arena_eis', name: 'Frost-Arena', town: 'frostzinne', door: [17, 4],
  rows: [...TOP, 'wp_______pw', row('_'), ...ICEROWS, row('_'), row('_'), ...BOTTOM],
  npcs: [
    LEADER('frida'),
    { x: 3, y: 3, dir: 'down', look: 'trainerBlue', trainer: 'ylva', sight: 3 },
    { x: 7, y: 10, dir: 'left', look: 'trainerBlue', trainer: 'hjalmar', sight: 3 },
  ],
});

// 10. Schattenwände (Nacht)
const schatten = arenaMap({
  id: 'arena_nacht', name: 'Nacht-Arena', town: 'aeternum', door: [17, 4], cave: true, gateStyle: 'shadow',
  rows: [...TOP, 'wp_______pw', row('_'), row('3'), row('_'), row('_'), row('3'), row('_'), row('_'), row('_'), row('_'), ...BOTTOM],
  gates: { ...gateRow(4, { flag: 'arena_nacht_b' }), ...gateRow(7, { flag: 'arena_nacht_a' }) },
  plates: {
    '1,9': { flag: 'arena_nacht_a', text: ['Ein Schatten löst sich auf.', 'Die untere Wand ist weg.'] },
    '9,5': { flag: 'arena_nacht_b', text: ['Ein Schatten löst sich auf.', 'Die obere Wand ist weg.'] },
  },
  npcs: [
    LEADER('nox'),
    { x: 6, y: 5, dir: 'left', look: 'zirkel', trainer: 'kolja', sight: 3 },
    { x: 7, y: 9, dir: 'left', look: 'granny', trainer: 'lysa', sight: 3 },
  ],
});

export const ARENEN = [hecken, pegel, strom, stein, wind, spiegel, flammen, perlen, eis, schatten];
