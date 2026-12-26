// Trainer: Name, Team, Belohnung und Texte. Der Schlüssel (z. B. 'timo') steht in der Karte beim NPC.
//
// team:   Liste aus { species, level }
// reward: Münzen fürs Gewinnen
// intro:  Text vor dem Kampf        after: Text, wenn man schon gewonnen hat
// win:    Text direkt nach dem Sieg (optional)
// badge:  nur Arenaleiter: Name des Ordens, den man bekommt (und gift = Geschenk)

export const TRAINERS = {
  timo: {
    name: 'Käfersammler Timo',
    team: [{ species: 'fluffo', level: 5 }, { species: 'fluffo', level: 6 }],
    reward: 200,
    intro: ['Hey! Du hast mich gesehen! Jetzt kämpfen wir!'],
    win: ['Oh nein, verloren ...'],
    after: ['Du bist stark! Die Arena ist im Norden der Stadt.'],
  },
  mia: {
    name: 'Schülerin Mia',
    team: [{ species: 'laubi', level: 7 }],
    reward: 250,
    intro: ['Mein Laubi und ich trainieren jeden Tag. Los geht\'s!'],
    win: ['Wow, du bist richtig gut!'],
    after: ['Kira in der Arena setzt auf Pflanzen-Monster. Feuer wirkt da gut!'],
  },
  ben: {
    name: 'Lehrling Ben',
    team: [{ species: 'glimmo', level: 8 }, { species: 'tropfi', level: 8 }],
    reward: 320,
    intro: ['Du willst zu Kira? Erst musst du an mir vorbei!'],
    win: ['Okay, okay. Du darfst durch.'],
    after: ['Viel Glück gegen Kira!'],
  },
  lena: {
    name: 'Wanderin Lena',
    team: [{ species: 'ruedan', level: 9 }, { species: 'pieps', level: 9 }],
    reward: 380,
    intro: ['Nach Westen? Dann musst du an meinem Rüdan vorbei!'],
    win: ['Du bist wirklich stark.'],
    after: ['Hinter den Büschen liegt noch etwas.', 'Ohne Sichel kommt man nicht ran.'],
  },
  jonas: {
    name: 'Hirte Jonas',
    team: [{ species: 'kuhloss', level: 10 }],
    reward: 400,
    intro: ['Meine Kuhloss lässt sich von nichts aufhalten!'],
    win: ['Sogar das hat nicht gereicht ...'],
    after: ['Der Weg nach Salzbucht wird bald fertig, sagt man.'],
  },
  kira: {
    name: 'Arenaleiterin Kira',
    team: [
      { species: 'laubi', level: 10 },
      { species: 'fluffo', level: 10 },
      { species: 'laubi', level: 12 },
    ],
    reward: 800,
    intro: ['Willkommen in meiner Arena! Ich bin Kira.', 'Zeig mir, was du und deine Monster draufhaben!'],
    win: ['Beeindruckend! Du hast gewonnen.'],
    after: ['Du trägst das Blatt-Siegel. Weitere Arenen warten auf dich!'],
    badge: 'Blatt-Siegel',
    ability: 'sichel',
    gift: { kraftelixier: 2 },
  },
};

export const BADGE_TOTAL = 10;   // so viele Arenen soll es am Ende geben
