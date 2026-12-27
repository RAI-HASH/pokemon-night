// Wie jede Attacke im Kampf aussieht (gezeichnet in src/battle/battle-fx.js).
//   stoss    = Angreifer springt vor, am Ziel ein Treffer-Effekt (Kontakt-Attacken)
//   geschoss = etwas fliegt vom Angreifer zum Ziel und zerplatzt dort
//   strahl   = ein Strahl verbindet Angreifer und Ziel
//   flaeche  = der Effekt tobt rund um das Ziel (Sturm, Welle, Blitz von oben, Steinhagel)
// Status-Attacken (Wolke beim Ziel) und Heilung (Funkeln beim Anwender) ergeben sich aus dem "effect" der Attacke.

export const ANIM_FORM = {
  rempler: 'stoss', kratzer: 'stoss', biss: 'stoss', wuchtschlag: 'stoss', schmetterschlag: 'stoss',
  funken: 'geschoss', glutball: 'geschoss', flammenwurf: 'strahl', infernostoss: 'stoss',
  spritzer: 'geschoss', wasserstrahl: 'strahl', flutwelle: 'flaeche', tsunami: 'flaeche',
  blattwurf: 'geschoss', rankenhieb: 'stoss', blattsturm: 'flaeche', sonnenstrahl: 'strahl',
  stromstoss: 'geschoss', blitzschlag: 'flaeche', donnerkeil: 'flaeche', gewitter: 'flaeche',
  steinwurf: 'geschoss', felsbrocken: 'geschoss', geroellhagel: 'flaeche', bergsturz: 'flaeche',
  fluegelschlag: 'stoss', windstoss: 'flaeche', sturzflug: 'stoss', orkan: 'flaeche',
  schreck: 'flaeche', spukball: 'geschoss', schattenhieb: 'stoss', fluchwelle: 'flaeche',
  frostatem: 'strahl', eisspeer: 'geschoss', blizzard: 'flaeche', gletschersturz: 'stoss',
  dunkelhieb: 'stoss', nachtschlag: 'stoss', duesterwelle: 'flaeche', schwarzesloch: 'flaeche',
};
