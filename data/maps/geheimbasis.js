// Geheimbasis: ein versteckter Raum hinter einem hohlen Baum im Flüsterwald (Eingang bei (8,4)).
// Hier gibt es ein Heilgerät und einen PC (Box), nur für Finder des Geheimnisses.

export default {
  id: 'geheimbasis',
  name: 'Geheimbasis',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wQ__EE_Zpw',
    'w________w',
    'w________w',
    'w_p____p_w',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'fluesterwald', x: 9, y: 4, dir: 'right' },
    '5,7': { map: 'fluesterwald', x: 9, y: 4, dir: 'right' },
  },
  npcs: [],
  interact: {
    '1,2': { box: true },
    '7,2': { heal: true },
    '4,2': ['Ein altes Regal.', 'Kritzeleien: "Wer diesen Raum findet, darf sich ausruhen."'],
  },
  respawn: { map: 'fluesterwald', x: 9, y: 4, dir: 'right' },
};
