// Perlinsel: Tropeninsel, nur per Fähre ab Salzbucht (Steg am Westufer). Pflegehaus, Laden, Normal-Arena und das Safari-Tor (Tür 24,4).
// Im Riff liegt eine Insel im Tiefwasser: Dort der Ruinenschlüssel I (nur mit der Taucherglocke) und ein Fusions-Altar.
// Alle Zeilen sind 32 Zeichen lang.

export default {
  id: 'perlinsel',
  name: 'Perlinsel',
  spawn: { x: 1, y: 20, dir: 'right' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~##############################~',
    '~--RRRR-BBBB--NNNNNN--YYYY-----~',
    '~#-rMrr-bCbb--nnOnnn-GyyyyGGG#-~',
    '~--HHDH-HHDH--HHHDHH-GHHDHGGG--~',
    '~----,----,------,---GGGGGGGG--~',
    '~-#--,----,------,---GGGGGGGG--~',
    '~----,----,------,------------#~',
    '~,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,~',
    '~#--------#---#S,--------------~',
    '~---------------,----#---------~',
    '~------#--------,----~~~~~~~~~-~',
    '~---------------,----~ddddddd~-~',
    '~---------------,----~ddddddd~-~',
    '~--#------------,----ddd-T-dd~-~',
    '~---------------,----ddd--Vdd~-~',
    '~-GGGGGG--------,--GG~ddddddd~-~',
    '~-GGGGGG----#---,--GG~ddddddd~-~',
    '~-GGGGGG--------,--GG~~~~~~~~~-~',
    '~~~~~GGG--------,-#------------~',
    ',,,,,----#------,--------------~',
    '~~~~~--------------------------~',
    '~------------------------------~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_pi', x: 4, y: 6, dir: 'up' },
    '10,4': { map: 'laden_pi', x: 4, y: 6, dir: 'up' },
    '17,4': { map: 'arena_normal', x: 4, y: 7, dir: 'up' },
    '24,4': { map: 'safaritor', x: 4, y: 6, dir: 'up' },
    '0,20': { map: 'salzbucht', x: 9, y: 15, dir: 'up' },
  },

  interact: {
    '15,9': ['Perlinsel', 'Pflegehaus, Laden und Arena im Norden.', 'Im Riff glitzert etwas tief unten.'],
    '25,14': { ability: 'ruinenschluessel1', id: 'schluessel1', leave: '-' },
    '26,15': { fusion: true },
  },

  npcs: [
    { x: 10, y: 12, dir: 'right', look: 'trainerGreen', trainer: 'kalani', sight: 4 },
    { x: 20, y: 8, dir: 'down', look: 'trainerBlue', trainer: 'maui', sight: 4 },
  ],

  encounters: [
    { species: 'hortino', min: 46, max: 50, weight: 14 },
    { species: 'fluffo', min: 46, max: 50, weight: 12 },
    { species: 'kuhloss', min: 46, max: 50, weight: 12 },
    { species: 'ruedan', min: 46, max: 50, weight: 12 },
    { species: 'tropfi', min: 46, max: 50, weight: 10 },
    { species: 'quallo', min: 46, max: 50, weight: 10 },
    { species: 'tuempelo', min: 46, max: 50, weight: 8 },
    { species: 'kolibrix', min: 46, max: 50, weight: 10 },
    { species: 'saegehai', min: 46, max: 50, weight: 4 },
  ],
};
