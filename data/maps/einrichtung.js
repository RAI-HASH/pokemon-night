// Einrichtung der kleinen Wohnhäuser (8x8) je Volk. Der Einrichter (src/world/einrichten.js) wählt pro Haus
// eine Vorlage, Tapete und Boden (fest nach dem Namen des Hauses) und lässt Bewohner, Ankunft und Ausgang frei.
// Reihe 1 ist die Rückwand (Fenster ḕ, Wandbild ḑ, Wandregal Ḗ hängen dort). Zeichen: data/maps/tiles.js.
//   c Bett  g Tisch  Ḃ Stuhl  E Bücherregal  p Pflanze  x Teppich  ḋ Kamin  ȁ Fass  Ḅ Schrank
//   Ḋ Kerzen  ḩ Edellampe  Ḩ Kristallkugel  Ḝ Vitrine  Ḣ Rüstung  Ḥ Schatztruhe  ḣ Knochenhelm

export const VORLAGEN = {
  mensch: [
    ['wwwwwwww', 'wḕwḑwwḕw', 'wcp_ḋ_Ḅw', 'w______w', 'wgḂ_x__w', 'w_____ȁw', 'wp_XX_Ḃw', 'wwwwwwww'],
    ['wwwwwwww', 'wwḕwḑwḕw', 'wEE_c_pw', 'w______w', 'w_x___gw', 'wḊ____Ḃw', 'w__XX_pw', 'wwwwwwww'],
    ['wwwwwwww', 'wḕwwḖwḕw', 'wḋ_ȁȁ_cw', 'w______w', 'w_gḂ___w', 'wp____ȁw', 'w__XX__w', 'wwwwwwww'],
  ],
  elben: [
    ['wwwwwwww', 'wḕwḑwwḕw', 'wcḊ_ḩ_pw', 'w______w', 'w_x_Ḩ__w', 'wp____Ḝw', 'w__XX_pw', 'wwwwwwww'],
    ['wwwwwwww', 'wwḕwḖwḕw', 'wEpḊ_cpw', 'w______w', 'w_____gw', 'wḩ____Ḃw', 'wp_XX__w', 'wwwwwwww'],
  ],
  zwerge: [
    ['wwwwwwww', 'wḖwḑwwḖw', 'wḋȁ_c_Ḣw', 'w______w', 'wg_Ḃ___w', 'wḤ____ȁw', 'w__XX__w', 'wwwwwwww'],
    ['wwwwwwww', 'wwḖwḑwḖw', 'wcȁȁ_ḋ_w', 'w______w', 'w_____Ḣw', 'wg____ȁw', 'wḤ_XX__w', 'wwwwwwww'],
  ],
  ork: [
    ['wwwwwwww', 'wwwḑwwww', 'wḣ_ḋ__ȁw', 'w______w', 'w_xx___w', 'wc____ȁw', 'w__XX_ḣw', 'wwwwwwww'],
    ['wwwwwwww', 'wwwwwḑww', 'wȁȁ_c__w', 'w______w', 'w____x_w', 'wḋ____gw', 'w__XX__w', 'wwwwwwww'],
  ],
};

// Tapete und Boden (data/dorf/moebel.js TAPETEN, BOEDEN) je Volk: [Tapete, Boden]
export const STOFFE = {
  mensch: [['creme', 'holz'], ['streifen', 'dielen'], ['holz', 'parkett'], ['ziegel', 'dielen'], ['holz', 'dielen']],
  elben: [['sterne', 'parkett'], ['mint', 'parkett'], ['sterne', 'marmor']],
  zwerge: [['ziegel', 'stein'], ['holz', 'stein']],
  ork: [['holz', 'stein'], ['ziegel', 'dielen']],
};

// Was man mit A an den Möbeln liest
export const MOEBEL_TEXTE = {
  ḋ: ['Im Kamin glimmt noch etwas Glut.'],
  ȁ: ['Ein Fass mit eingelegtem Kohl. Riecht kräftig.', 'Ein Fass voll Regenwasser.'],
  Ḅ: ['Im Schrank hängen geflickte Mäntel.'],
  E: ['Alte Bücher über Kräuter, Sterne und die Glocke.'],
  Ḣ: ['Eine alte Rüstung. Sie hat schon viele Schlachten gesehen.'],
  Ḥ: ['Die Truhe ist fest verschlossen. Hier liegt der Familienschatz.'],
  ḣ: ['Ein Helm aus Knochen. Die Orks tragen ihn bei Festen.'],
  Ḩ: ['In der Kristallkugel zieht Nebel vorbei.'],
};
