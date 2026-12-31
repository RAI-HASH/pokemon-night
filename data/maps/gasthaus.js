// Gasthäuser: Namen, Einrichtung und Gäste je Volk. Die alten Pflegehäuser werden zu Gasthäusern
// (Bauplan: src/world/gasthaus.js). Jedes Gasthaus bekommt einen eigenen Namen, eine von drei Einrichtungen
// und ein Obergeschoss mit Gästezimmern.
//
// Zeichen im Grundriss (data/maps/tiles.js):
//   w Wand   _ Boden   K Tresen   X Fußmatte (Ausgang)   U Treppe   ḋ Kamin   ȁ Fass   g Tisch   Ḃ Stuhl
//   Ḗ Wandregal   ḕ Fenster   ḑ Wandbild   Ḋ Kerzen   c Bett   x Teppich   Ḅ Schrank   p Pflanze

export const GASTHAUS_NAMEN = {
  mensch: ['Zum Goldenen Krug', 'Zur Alten Linde', 'Zum Schwarzen Eber', 'Zum Tanzenden Kessel', 'Zur Eisernen Laterne',
    'Zum Müden Wanderer', 'Zum Roten Hahn', 'Zur Krummen Eiche', 'Zum Singenden Fass', 'Zum Grauen Mond', 'Zur Silbernen Gans', 'Zum Lahmen Esel'],
  zwerge: ['Zum Glühenden Amboss', 'Halle der Tiefen Krüge', 'Zum Bärtigen Hammer'],
  elben: ['Herberge Silberblatt', 'Haus unter den Sternen', 'Zum Mondtau'],
  ork: ['Rauchhalle', 'Zum Gebrochenen Hauer', 'Knochenfeuer'],
};

// Tapete und Boden (data/dorf/moebel.js) je Volk
export const GASTHAUS_INNEN = {
  mensch: { tapete: 'holz', boden: 'dielen' },
  zwerge: { tapete: 'ziegel', boden: 'stein' },
  elben: { tapete: 'mint', boden: 'parkett' },
  ork: { tapete: 'holz', boden: 'stein' },
};

// Erdgeschoss, 10 breit und 9 hoch. Fest: Wirt auf 4,2 hinter dem Tresen (Reihe 3), Ausgang 4,7 und 5,7.
export const UNTEN = [
  { treppe: [8, 2], rows: [
    'wwwwwwwwww',
    'wḕwḑwwḖwḕw',
    'wḋ___ȁȁ_Uw',
    'w_KKKKKK_w',
    'w________w',
    'wḂg_ḂgḂ__w',
    'w________w',
    'wȁ__XX_Ḃgw',
    'wwwwwwwwww'] },
  { treppe: [1, 2], rows: [
    'wwwwwwwwww',
    'wwḕwḑwwḕww',
    'wU_ȁ_ȁ_ḋ_w',
    'w_KKKKKK_w',
    'w________w',
    'w_gg__gg_w',
    'w_ḂḂ__ḂḂ_w',
    'wp__XX__pw',
    'wwwwwwwwww'] },
  { treppe: [8, 2], rows: [
    'wwwwwwwwww',
    'wḖwḕwwḑwḕw',
    'wȁȁ__ȁ__Uw',
    'w_KKKKKK_w',
    'w________w',
    'w_Ḃg__gḂ_w',
    'w________w',
    'wḋ__XX_ȁȁw',
    'wwwwwwwwww'] },
];

// Obergeschoss mit Gästezimmern. Treppe nach unten auf 8,7, man kommt auf 8,6 an.
export const OBEN = [
  'wwwwwwwwww',
  'wḕwḖwḑwḕww',
  'wcḊ_cḊ_cḊw',
  'w________w',
  'w_xx__Ḅp_w',
  'w_xx_____w',
  'wg_Ḃ__ȁȁ_w',
  'wp______Uw',
  'wwwwwwwwww',
];

export const BETT_TEXT = {                                          // was man im Gästebett liest, je Volk
  mensch: ['Ein weiches Bett mit Daunendecke. Das Kissen duftet nach Lavendel.', 'Du legst dich hin und schläfst sofort ein ...'],
  zwerge: ['Eine dicke Wolldecke, gleich neben dem warmen Ofenrohr.', 'Du rollst dich ein und schläfst wie ein Stein ...'],
  elben: ['Ein Bett aus Silberholz, die Decke leicht wie Nebel.', 'Du schließt die Augen und träumst von Sternen ...'],
  ork: ['Ein Lager aus Stroh und Wolfsfell. Es riecht nach Rauch.', 'Du legst dich hin. Überraschend gemütlich ...'],
};

export const DINGE = {                                               // was man im Gasthaus mit A anschauen kann
  ḋ: ['Das Feuer im Kamin knistert. Über der Glut hängt ein Kessel mit Eintopf.'],
  ȁ: ['Ein Fass voller Met. Jemand hat mit Kreide „Nicht anzapfen!“ draufgeschrieben.', 'Ein Fass Apfelwein. Es riecht süß und ein bisschen nach Abenteuer.'],
  Ḗ: ['Krüge, Becher und eine Flasche, in der etwas Grünes schwimmt.'],
  ḑ: ['Ein Bild vom Gasthaus, wie es vor hundert Jahren aussah. Es war schon damals schief.'],
};

// Gäste je Volk: Aussehen (src/world/draw.js LOOKS) und ein paar Sätze. Zwei davon sitzen in jedem Gasthaus.
export const GAESTE = {
  mensch: [
    ['bauerMA0', ['Drei Tage Regen, und jetzt schon wieder die Glocke. Noch ein Krug, bitte!']],
    ['haendler1', ['Ich handle mit Salz und Wolle. Seit die Toten wandern, kaufen alle nur noch Kerzen.']],
    ['wache2', ['Ich hab Nachtwache. Also eigentlich. Aber der Eintopf hier ist zu gut.']],
    ['alte1', ['Früher hat man hier bis zum Morgen getanzt.', 'Heute schließen alle schon bei Sonnenuntergang.']],
    ['moench0', ['Ich bete für die Wanderer da draußen. Und für den Koch. Der hat es nötig.']],
    ['buerger1', ['Hast du schon das Lied vom Glockenherrn gehört? Der Barde singt es jeden Abend falsch.']],
  ],
  zwerge: [
    ['zwergMA0', ['Unser Bier ist so stark, dass sich die Fässer selbst anzapfen.']],
    ['zwergMA1', ['In den Tiefen schlägt das Herz des Berges. Manchmal hört man es bis hier oben.']],
    ['zwergMA2', ['Ein Mensch, der Zwergenbier trinkt? Das will ich sehen!']],
  ],
  elben: [
    ['elbe0', ['Unter diesem Dach hat schon meine Urgroßmutter gesungen. Das ist erst dreihundert Jahre her.']],
    ['elbe1', ['Der Mondtau-Wein wird nur in Nächten ohne Wolken gepresst.']],
    ['elbe2', ['Der Düsterwald war einmal hell. Wir erinnern uns noch daran.']],
  ],
  ork: [
    ['ork0', ['Hier wird nicht gekämpft. Nur gegessen. Und laut gelacht.']],
    ['ork1', ['Ozra sagt, du bist ein Freund. Also setz dich, Mensch.']],
    ['ork2', ['Das Fleisch ist vom Grauwolf. Schmeckt nach Sieg!']],
  ],
};

// Wo die Gäste in den drei Einrichtungen sitzen (frei, neben einem Tisch oder Stuhl)
// [x, y, Blickrichtung] je Grundriss, zum Tisch hin. Feld 4,6 und der Weg zur Treppe bleiben frei.
export const GAST_PLAETZE = [[[3, 5, 'left'], [8, 6, 'left']], [[5, 5, 'left'], [8, 5, 'left']], [[4, 5, 'left'], [8, 5, 'left']]];
