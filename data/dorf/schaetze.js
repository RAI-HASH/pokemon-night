// Verbindung Abenteuer-Welt ↔ Heimatdorf: Edelsteine, seltene Baupläne und Möbel, die man nur unterwegs findet.
// Logik in src/dorf/schaetze.js. Verstecke stehen in data/maps/umwelt.js (HIDDEN_ITEMS), der Boss in data/maps/wurzeltempel.js.

/** Edelsteine: fallen von Gegnern, liegen versteckt in der Welt, der Boss lässt welche fallen. */
export const EDELSTEINE = {
  edel_topas: { name: 'Topas', farbe: '#f0b020', hell: '#fff0a0', wert: 120, desc: 'Ein goldgelber Edelstein aus der Abenteuer-Welt.' },
  edel_rubin: { name: 'Rubin', farbe: '#e0304a', hell: '#ffa0b0', wert: 150, desc: 'Ein feuerroter Edelstein. Skelette tragen ihn gern bei sich.' },
  edel_smaragd: { name: 'Smaragd', farbe: '#28a858', hell: '#a8f0c0', wert: 150, desc: 'Ein grüner Edelstein. Manchmal liegt er im hohen Gras.' },
  edel_saphir: { name: 'Saphir', farbe: '#3466e0', hell: '#b0c8ff', wert: 150, desc: 'Ein tiefblauer Edelstein. Magier sammeln ihn.' },
  edel_amethyst: { name: 'Amethyst', farbe: '#9a48d0', hell: '#e0b8ff', wert: 180, desc: 'Ein violetter Edelstein voller Zauberkraft.' },
  edel_sternsplitter: { name: 'Sternsplitter', farbe: '#d8d0ff', hell: '#ffffff', wert: 600, desc: 'Ein Stück von einem Stern. Sehr, sehr selten.' },
};

/** Wer was fallen lässt: chance pro besiegtem Gegner (gras = abgeschnittenes Gras oder Busch). Weltbuch 10b: etwa 5 %, Elite sicher einer. */
export const BEUTE = {
  schatten: { chance: 0.05, steine: ['edel_topas', 'edel_rubin'] },
  hopser: { chance: 0.05, steine: ['edel_topas', 'edel_smaragd'] },
  spucker: { chance: 0.07, steine: ['edel_saphir', 'edel_amethyst'] },
  spinne: { chance: 0.05, steine: ['edel_amethyst', 'edel_smaragd'] },
  wolf: { chance: 0.05, steine: ['edel_topas', 'edel_rubin'] },
  ork: { chance: 0.06, steine: ['edel_rubin', 'edel_saphir'] },
  goblin: { chance: 0.06, steine: ['edel_topas', 'edel_saphir'] },
  geist: { chance: 0.05, steine: ['edel_saphir', 'edel_amethyst'] },
  gras: { chance: 0.02, steine: ['edel_topas', 'edel_smaragd'] },
};
export const STERNSPLITTER_CHANCE = 0.04;   // so oft ist ein Edelstein von einem Gegner stattdessen ein Sternsplitter

/** Was ein Boss beim ersten Sieg zurücklässt (Schlüssel = Merker des Bosses). */
export const BOSS_BEUTE = {
  wurzel_boss: {
    name: 'Knochenritter',
    steine: { edel_rubin: 2, edel_saphir: 1, edel_amethyst: 1 },
    plaene: ['ritterstatue'],
    moebel: ['ritterruestung', 'knochenhelm'],
  },
  schlafkammer_boss: {
    name: 'Der Schlafende',
    steine: { edel_sternsplitter: 2, edel_saphir: 2, edel_amethyst: 2 },
    plaene: [],
    moebel: [],
  },
};

/** Besondere Fundstücke in der Welt (versteckt, mit A aufheben): ein Bauplan fürs Dorf oder ein Möbel fürs Haus. */
export const SCHATZ_FUNDE = {
  plan_edelbrunnen: { plan: 'edelbrunnen' },
  plan_rubinlaterne: { plan: 'rubinlaterne' },
  plan_zauberturm: { plan: 'zauberturm' },
  moebel_schatztruhe: { moebel: 'schatztruhe' },
  moebel_schatzkarte: { moebel: 'schatzkarte' },
  moebel_drachenei: { moebel: 'drachenei' },
  moebel_eiskristall: { moebel: 'eiskristall' },
};

/**
 * Wertvolle Fundstücke aus Truhen und von Elite-Gegnern: zum Verkaufen auf dem Markt oder für die Sammlung.
 * selten: 1 = Silbertruhe, 2 = Goldtruhe, 3 = nur ganz selten in Goldtruhen weit draußen.
 */
export const FUNDSTUECKE = {
  fund_muenzbeutel: { name: 'Alter Münzbeutel', wert: 60, selten: 1, desc: 'Ein Beutel voller fremder Münzen.' },
  fund_kelch: { name: 'Goldkelch', wert: 140, selten: 1, desc: 'Ein Kelch aus purem Gold.' },
  fund_ring: { name: 'Rubinring', wert: 220, selten: 2, desc: 'Ein Ring mit einem funkelnden Rubin.' },
  fund_kompass: { name: 'Sternenkompass', wert: 300, selten: 2, desc: 'Die Nadel zeigt immer zum nächsten Schatz. Sagt man.' },
  fund_krone: { name: 'Alte Krone', wert: 500, selten: 3, desc: 'Die Krone eines vergessenen Königs.' },
  fund_schaedel: { name: 'Kristallschädel', wert: 800, selten: 3, desc: 'Ein Schädel aus reinem Kristall. Er leuchtet leise.' },
};

/** Für die Anzeige im Beutel (gleiches Format wie die anderen Gegenstände). */
export const SCHATZ_ITEMS = {
  ...Object.fromEntries(Object.entries(FUNDSTUECKE).map(([id, e]) => [id, { name: e.name, kind: 'dorf', wert: e.wert, desc: e.desc }])),
  ...Object.fromEntries(Object.entries(EDELSTEINE).map(([id, e]) => [id, { name: e.name, kind: 'dorf', wert: e.wert, desc: e.desc }])),
  ...Object.fromEntries(Object.keys(SCHATZ_FUNDE).map((id) => [id, { name: id.startsWith('plan_') ? 'Alter Bauplan' : 'Fundstück', kind: 'dorf', desc: 'Kommt sofort ins Dorf oder ins Haus.' }])),
};

/** Herzamulett aus der Schmiede: einmal schmieden, ein Herz mehr im Abenteuer. */
export const HERZAMULETT = { name: 'Herzamulett', preis: 750, kosten: { edel_rubin: 3, edel_smaragd: 3, edel_topas: 3 } };
