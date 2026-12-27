// Salzbucht: Hafenstadt mit Pflegehaus, Laden und der Wasser-Arena (violettes Dach).
// Am Steg steht der Hafenmeister: Die Fähre ist kaputt, ihm fehlt ein Kristallkern (liegt in der Kristallhöhle bei Startdorf).
// Erst wenn er den Kern hat, öffnet die Arena (Wächter davor). Auf der kleinen Insel liegt ein Fundstück: nur mit dem Floß erreichbar. Ganz oben am Nordausgang legt das Floß nach Voltburg ab (Floßroute).
// Alle Zeilen sind 30 Zeichen lang.

export default {
  id: 'salzbucht',
  name: 'Salzbucht',
  spawn: { x: 28, y: 11, dir: 'left' },
  fly: { x: 5, y: 5, dir: 'down' },
  respawn: null,

  rows: [
    '####################,#########',
    '#...................,........#',
    '#..RRRR.....NNNNNN..,..BBBB..#',
    '#..rMrr.....nnOnnn..,..bCbb..#',
    '#..HHDH.....HHHDHH..,..HHDH..#',
    '#....,.........,....,....,...#',
    '#....,...f...S.,....,....,...#',
    '#....,.........,....,....,...#',
    '#....,....f....,....,....,..f#',
    '#....,......f..,....,f...,...#',
    '#....,.........,....,....,...#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#.GGGGG........,.S.GGGGG.....#',
    '#.GGGGG.f......,...GGGGG...f.#',
    '#---------S----,-------------#',
    '#~~~~~~~~,~~~~~,~~~~~~~~W~~~~#',
    '#~~~~~~~~,~~~~~,~~~~~~~....~~#',
    '#~~~~~~~~~~~~~~,,~~~~~~..T.~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_sb', x: 4, y: 6, dir: 'up' },
    '15,4': { map: 'arena_wasser', x: 4, y: 7, dir: 'up' },
    '25,4': { map: 'laden_sb', x: 4, y: 6, dir: 'up' },
    '29,11': { map: 'route2', x: 1, y: 7, dir: 'right' },
    '9,16': {
      map: 'perlinsel', x: 1, y: 20, dir: 'right',
      requires: { all: [{ flag: 'kern_abgegeben' }, { badge: 'Glut-Siegel' }] },
      lockedText: ['Die Fähre nach Perlinsel!', 'Sie fährt erst, wenn der Antrieb läuft', 'und der Kapitän das Glut-Siegel aus Aschendorf an dir sieht.'],
    },
    '20,0': {                                                         // die Floßroute liegt im Norden: oben raus, dort unten rein
      map: 'floszroute', x: 11, y: 20, dir: 'up',
      requires: { ability: 'floss' },
      lockedText: ['Der Weg zur Floßroute führt über den Fluss.', 'Ohne Floß kommst du nicht hinüber.', 'Meeri aus der Arena kann dir helfen.'],
    },
  },

  interact: {
    '13,6': ['Salzbucht', 'Norden: Arena. Links: Pflegehaus.', 'Rechts: Laden. Norden: Floßroute.'],
    '10,14': ['Fähre nach Perlinsel', 'Abfahrt am westlichen Steg.', 'Nur mit dem Glut-Siegel aus Aschendorf.'],
    '17,12': ['Hafen von Salzbucht', 'Fähre nach Perlinsel: Steg am Westufer.'],
    '25,17': { item: 'lebenssaft', n: 1, id: 'salzbucht_insel', leave: '.' },     // Insel: nur mit dem Floß erreichbar
  },

  npcs: [
    {
      x: 16, y: 17, dir: 'left', look: 'clerk',
      quest: {
        needs: 'kristallkern', sets: 'kern_abgegeben',
        ask: ['Die Fähre ist kaputt!', 'Mir fehlt ein Kristallkern für den Antrieb.', 'Der soll tief in der Kristallhöhle liegen, im Wald bei Startdorf.', 'Hinter einem Busch, sagt man. Nimm eine Sichel mit!'],
        done: ['Das ist ein Kristallkern! Perfekt!', 'Die Fähre läuft bald wieder.', 'Meeri wartet in der Arena im Norden auf dich.'],
        after: ['Danke nochmal für den Kern!', 'Nach Perlinsel geht es später. Erst die Arena!'],
      },
    },
    {
      x: 15, y: 5, dir: 'down', look: 'trainerRed', until: { flag: 'kern_abgegeben' },
      text: ['Die Arena ist geschlossen!', 'Meeri hilft heute dem Hafenmeister.', 'Sprich erst mit ihm am Steg im Süden.'],
    },
    { x: 9, y: 12, dir: 'right', look: 'trainerBlue', trainer: 'finn', sight: 4 },
    { x: 21, y: 13, dir: 'left', look: 'trainerGreen', trainer: 'nora', sight: 3 },
  ],

  encounters: [
    { species: 'tropfi', min: 10, max: 13, weight: 20 },
    { species: 'quallo', min: 10, max: 13, weight: 16 },
    { species: 'ampero', min: 10, max: 12, weight: 12 },
    { species: 'pieps', min: 9, max: 12, weight: 12 },
    { species: 'wolkina', min: 10, max: 13, weight: 12 },
    { species: 'saegehai', min: 12, max: 14, weight: 5 },
    { species: 'sturzaar', min: 11, max: 13, weight: 4 },
  ],
};
