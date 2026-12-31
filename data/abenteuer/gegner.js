// Wer wo lebt (Weltbuch 6a, 6.3) und die 17 Wächter (Weltbuch 6c). Nur Daten.
// Logik: src/abenteuer/abenteuer.js (neueKarte), Lohn: src/core/game.js (onWaechter).

/** Gegner je Region (je öfter genannt, desto häufiger). Nachts kommen überall Nachtgeister dazu. */
export const GEBIET_GEGNER = {
  grenzmark: ['schatten', 'schatten', 'hopser', 'spinne', 'wolf', 'goblin', 'spucker'],
  kueste: ['ork', 'ork', 'goblin', 'schatten', 'spucker', 'hopser'],
  totenfelder: ['schatten', 'schatten', 'hopser', 'hopser', 'spucker', 'geist'],
  zwerge: ['goblin', 'goblin', 'spinne', 'ork', 'schatten', 'hopser', 'spucker'],
  elben: ['spinne', 'wolf', 'geist', 'spucker', 'schatten', 'hopser'],
  moor: ['schatten', 'geist', 'spinne', 'hopser', 'spucker'],
  orkland: ['ork', 'ork', 'ork', 'goblin', 'wolf', 'spucker', 'schatten'],
  eis: ['wolf', 'wolf', 'schatten', 'hopser', 'geist', 'ork'],
  gipfel: ['schatten', 'spucker', 'spucker', 'geist', 'hopser'],
};

/** Skelett-Trupp: so wahrscheinlich steht draußen auf einer größeren Karte zusätzlich ein Trupp aus drei Skeletten zusammen. */
export const SKELETT_TRUPP = { chance: 0.55, nachtChance: 0.9, arten: ['schatten', 'schatten', 'hopser'], abFeldern: 30 };

/** Wörter im Ortstext (data/world/weltbuch.js), die zusätzliche Gegner auf die Karte bringen. */
export const WORT_GEGNER = [
  [/spinne|netz|seide/i, ['spinne', 'spinne', 'spinne']],
  [/wolf|wölf|rudel/i, ['wolf', 'wolf', 'wolf']],
  [/\bork|korsar|plünder/i, ['ork', 'ork']],
  [/goblin/i, ['goblin', 'goblin']],
  [/läuter|kult|kapuze/i, ['spucker', 'spucker']],
  [/grab|gruft|toten|knochen|skelett/i, ['schatten', 'hopser']],
];

/** Ein Rudel hat einen Alpha: Fällt er, fliehen die anderen (Weltbuch 6a). */
export const RUDEL_WORT = /rudel|alpha/i;

/**
 * Die 17 Wächter: uralte Bestien abseits der Geschichte (Weltbuch 6c).
 * ws = empfohlene Weltstufe (so stark sind sie), akt = ab wann man es versuchen sollte, trophae = Material für die Runenschmiede.
 */
export const WAECHTER = [
  { id: 'graue_mutter', name: 'Die Graue Mutter', karte: 'birkenau', akt: 2, ws: 4, trophae: 'Grauer Reißzahn', bewacht: 'den Wolfsbau mit einem Stück von Heddas Grabtafel' },
  { id: 'krummhorn', name: 'Krummhorn', karte: 'kleefeld', akt: 2, ws: 4, trophae: 'Krummes Horn', bewacht: 'das Hügelgrab hinter der Weide' },
  { id: 'seidenkoenigin', name: 'Die Seidenkönigin', karte: 'moosgrotte_2', akt: 3, ws: 5, trophae: 'Seidendrüse', bewacht: 'die Kokonkammer' },
  { id: 'salzmaul', name: 'Salzmaul', karte: 'gischtwinkel', akt: 3, ws: 5, trophae: 'Salzschuppe', bewacht: 'das Wrack eines Tributschiffs' },
  { id: 'schlickkoenig', name: 'Der Schlickkönig', karte: 'schilfbucht', akt: 3, ws: 5, trophae: 'Krötenzunge', bewacht: 'die versunkene Hafenglocke von Salzbucht' },
  { id: 'rostmarschall', name: 'Der Rostmarschall', karte: 'route3', akt: 4, ws: 6, trophae: 'Rostsporn', bewacht: 'das Allianzbanner des Glockenkriegs' },
  { id: 'wurmmutter', name: 'Die Wurmmutter', karte: 'schieferdorf', akt: 4, ws: 6, trophae: 'Wurmring', bewacht: 'den alten Clan-Tunnel' },
  { id: 'hallfresser', name: 'Der Hallfresser', karte: 'pfeifstein', akt: 5, ws: 7, trophae: 'Hallzahn', bewacht: 'ein Bruchstück einer Rune der Stille' },
  { id: 'kaarwen', name: 'Kaarwen, die Sturmgreifin', karte: 'boenhof', akt: 6, ws: 8, trophae: 'Sturmkralle', bewacht: 'ihr Gelege' },
  { id: 'schlammvater', name: 'Der Schlammvater', karte: 'schilfwerder', akt: 6, ws: 8, trophae: 'Schlammherz', bewacht: 'den versunkenen Kirchturm' },
  { id: 'laternenmutter', name: 'Die Laternenmutter', karte: 'schilfpfad', akt: 7, ws: 9, trophae: 'Erloschener Docht', bewacht: 'verlorene Wanderer im Sumpf' },
  { id: 'schlund', name: 'Schlund', karte: 'schlackenhoehle_2', akt: 7, ws: 9, trophae: 'Glutherz', bewacht: 'die Urglut' },
  { id: 'grell_gorm', name: 'Grell und Gorm', karte: 'safari', akt: 7, ws: 9, trophae: 'Ogerkette', bewacht: 'den Wettpott der Grube' },
  { id: 'alter_frost', name: 'Alter Frost', karte: 'eiswindweg', akt: 8, ws: 10, trophae: 'Weißer Stoßzahn', bewacht: 'den Herdenfriedhof der Mammuts' },
  { id: 'gruva', name: 'Gruva, die Trollmutter', karte: 'gletscherspalte_2', akt: 8, ws: 11, trophae: 'Trollmutterhauer', bewacht: 'den Kronschatz von Reifhammer' },
  { id: 'fahlhals', name: 'Fahlhals', karte: 'sternenpfad', akt: 9, ws: 11, trophae: 'Schwarzer Fang', bewacht: 'ein Drachengelege' },
  { id: 'schlackenchor', name: 'Der Schlackenchor', karte: 'schlafkammer', akt: 9, ws: 12, lebenWs: 12, trophae: 'Sterneneisenschlacke', bewacht: 'Ondraks Schwert und den ersten Klöppel' },
];

/** Ein Wächter hat etwa so viele Treffer Leben (Weltbuch 6c). */
export const WAECHTER_TREFFER = 110;

/** Id des Trophäen-Gegenstands eines Wächters. */
export const trophaeId = (w) => `trophae_${w.id}`;
