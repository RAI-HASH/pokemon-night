// Tempel der Völker: Sie ersetzen die alten Arenen (gleiche Karten-IDs, damit Türen und alte Spielstände passen).
// Bauplan: src/world/tempel.js, Bilder: src/world/tempelbild.js. Nur Daten.
//
// Im Tempel: Der Priester hinter dem Altar heilt alle Herzen. Die beiden Opferschalen schenken einmal am Tag einen Segen
// (einen Heiltrank). Der Altar erzählt ein Stück Geschichte des Volks.
//
// Felder:  Ж Boden  З Wand  И Glasfenster  Й Bank  К Säule  Л Altar  М Opferschale  Н Teppich  X Ausgang

export const TEMPEL_PLAN = [
  'ЗЗЗЗЗЗЗЗЗЗЗЗЗ',
  'ЗИЗЗИЗЗЗИЗЗИЗ',
  'ЗКМЖЖЖЖЖЖЖМКЗ',
  'ЗЖЖЖЖЛЛЛЖЖЖЖЗ',
  'ЗКЖЖЖЖНЖЖЖЖКЗ',
  'ЗЖЙЙЙЖНЖЙЙЙЖЗ',
  'ЗКЙЙЙЖНЖЙЙЙКЗ',
  'ЗЖЙЙЙЖНЖЙЙЙЖЗ',
  'ЗКЖЖЖЖНЖЖЖЖКЗ',
  'ЗЖЖЖЖЖНЖЖЖЖЖЗ',
  'ЗЖЖЖЖЖXЖЖЖЖЖЗ',
  'ЗЗЗЗЗЗЗЗЗЗЗЗЗ',
];
export const TEMPEL_PRIESTER = { x: 6, y: 2 };                     // steht hinter dem Altar, man spricht über den Altar mit ihm
export const TEMPEL_GLAEUBIGE = [{ x: 5, y: 6, dir: 'up' }, { x: 9, y: 8, dir: 'up' }];

/** Welcher Tempel wo steht (id = alte Arena, ort = Stadt, tuer = Haustür in der Stadt). */
export const TEMPEL = [
  { id: 'arena', ort: 'kristallstadt', tuer: [14, 4], volk: 'mensch', name: 'Kapelle der Wacht' },
  { id: 'arena_wasser', ort: 'salzbucht', tuer: [15, 4], volk: 'mensch', name: 'Seemannskapelle' },
  { id: 'arena_elektro', ort: 'voltburg', tuer: [11, 4], volk: 'mensch', name: 'Burgkapelle von Hohenwall' },
  { id: 'arena_gestein', ort: 'felsheim', tuer: [12, 4], volk: 'zwerge', name: 'Ahnenhalle' },
  { id: 'arena_flug', ort: 'windkamm', tuer: [16, 4], volk: 'elben', name: 'Mondtempel' },
  { id: 'arena_geist', ort: 'nebelmoor', tuer: [25, 4], volk: 'mensch', name: 'Pfahlkapelle' },
  { id: 'arena_feuer', ort: 'aschendorf', tuer: [17, 4], volk: 'ork', name: 'Ahnenschrein der Orks' },
  { id: 'arena_normal', ort: 'perlinsel', tuer: [17, 4], volk: 'mensch', name: 'Inselkapelle' },
  { id: 'arena_eis', ort: 'frostzinne', tuer: [17, 4], volk: 'zwerge', name: 'Halle der Frostahnen' },
  { id: 'arena_nacht', ort: 'aeternum', tuer: [17, 4], volk: 'glocke', name: 'Entweihte Kapelle' },
];

/** Je Volk: Priester, Gläubige und Texte. */
export const TEMPEL_VOLK = {
  mensch: {
    priester: 'moench0',
    gruss: ['Willkommen im Haus des Lichts.', 'Setz dich einen Augenblick. Draußen ist es dunkel genug.'],
    segen: 'Das erste Licht des Morgens wacht über dich.',
    altar: ['Eine goldene Sonnenscheibe auf rotem Tuch.', 'Die Menschen glauben: Das erste Licht des Morgens bettet die Toten zur Ruhe.',
      'Darum läuten ihre Glocken nur bei Sonnenaufgang. Nie in der Nacht.'],
    glaeubige: [['alte0', ['Ich bete für meinen Sohn. Er ist Wache auf der Mauer.']], ['bauerMA0', ['Seit die Glocke summt, kommen jeden Tag mehr Leute hierher.']]],
  },
  elben: {
    priester: 'elbe1',
    gruss: ['Sei gegrüßt, Wanderer. Hier singen wir für die, die vor uns gingen.', 'Lausch dem Mondlicht. Es heilt mehr als Kräuter.'],
    segen: 'Das Mondlicht hüllt dich ein wie ein Mantel.',
    altar: ['Eine silberne Schale, in der Mondlicht steht wie Wasser.', 'Hier sangen die Elben zum ersten Mal die sieben Runen der Stille.',
      'Jede Note ist in den Säulen eingeritzt. Kein Elb hat sie je vergessen.'],
    glaeubige: [['elbe0', ['Wir Elben vergessen nichts. Das ist unser Segen und unser Fluch.']], ['elbe2', ['Still. Hörst du? Der Tempel summt mit, wenn wir singen.']]],
  },
  zwerge: {
    priester: 'zwergMA1',
    gruss: ['Willkommen in der Ahnenhalle. Hier hören die Alten zu.', 'Nimm den Helm ab, Fremder. Und dann ruh dich aus.'],
    segen: 'Die Ahnen schlagen ihren Hammer für dich.',
    altar: ['Ein alter Amboss. In ihm glüht eine Rune.', 'Die Zwerge schlugen sechs Runen der Stille in sechs Steine.',
      'Die Namen der Meißler stehen in Gold in den Säulen. Jeder Zwerg kennt sie auswendig.'],
    glaeubige: [['zwergMA0', ['Mein Urgroßvater steht da in der Säule. Dritter Name von oben.']], ['zwergMA2', ['Granitbund und Rote Esse beten im selben Raum. Aber nie zur selben Stunde.']]],
  },
  ork: {
    priester: 'ork2',
    gruss: ['Hrm. Ein Kleiner im Schrein der Ahnen.', 'Die Schamanin sagt, jeder darf hier sitzen. Also sitz.'],
    segen: 'Die Ahnen knurren zufrieden. Ihre Stärke ist bei dir.',
    altar: ['Ein gehörnter Schädel über glühender Kohle.', 'Die Orks ehren hier die Ahnen, die im ewigen Krieg fielen.',
      'Nicht jeder Ork liebt die Glocke. Manche flüstern hier, wenn keiner zuhört.'],
    glaeubige: [['ork0', ['Mein Bruder ist gefallen. Jetzt marschiert er wieder. Das ist kein Leben.']], ['ork1', ['Hier drin ist Frieden. Draußen sag ich das nicht.']]],
  },
  glocke: {
    priester: 'moench2',
    gruss: ['Du hast den Weg hierher gefunden? Dann bist du mutig oder dumm.', 'Ich bin geblieben, als alle gingen. Jemand muss die Kerzen anzünden.'],
    segen: 'Ein kleines, trotziges Licht. Es reicht für dich.',
    altar: ['Auf dem Altar steht eine kleine schwarze Glocke. Die Läuter haben das Altarbild übermalt.',
      'Unter der Farbe sieht man noch eine Sonne. Früher war das eine Kapelle des Lichts.'],
    glaeubige: [['moench1', ['Die Läuter kommen nachts und singen rückwärts. Ich halte mir die Ohren zu.']], ['alte2', ['Ich bete, dass jemand die Glocke zum Schweigen bringt. Vielleicht du?']]],
  },
};

export const TEMPEL_HEILEN = ['Der Priester legt dir die Hand auf die Stirn.', 'Deine Herzen sind wieder voll!'];
export const SCHALE_SCHON = ['Die Flamme brennt ruhig.', 'Ihren Segen hast du heute schon bekommen. Komm morgen wieder.'];
