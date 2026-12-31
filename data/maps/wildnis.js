// Wildnis: lange Routen mit eigener Höhle am Ende (Bauplan: src/world/wildnis.js). Hier stehen nur Daten.
//
// eltern / seite = an welche Karte und welchen Rand die Route angeschlossen wird
// thema          = Gelände (wald, kueste, fels, moor, asche, frost, stern; siehe WILD_GELAENDE)
// lv             = Grundstufe der Wildmonster und Trainer;  laenge = Länge der Route in Feldern
// arten          = Wildmonster der Route: [Art, Stufe + x, Gewicht]
// abschnitte     = Reihenfolge der Abschnitte (gras, wald, see, lichtung, felsen), wiederholt sich
// trainer        = [Name, Aussehen, Satz vor dem Kampf, Satz nach dem Sieg]
// stein          = erstes Fundstück der Route (sonst Heilsachen nach Stufe)
// hoehle         = Höhle am Ende: Name, Wildmonster, seltene Arten (nur unten), Schatz (unten), Trainer, Einsiedler

const t = (name, look, intro, win) => ({ name, look, intro, win });

export const WILDNISSE = [
  {
    id: 'moosweg', name: 'Moosweg', eltern: 'fluesterwald', seite: 'e', thema: 'wald', lv: 6, laenge: 50,
    arten: [['moosling', 0, 14], ['rankviper', 0, 12], ['pieps', 0, 12], ['fluffo', 0, 10], ['kolibrix', 1, 6], ['nebuli', 1, 6]],
    abschnitte: ['gras', 'wald', 'lichtung', 'see', 'gras', 'wald'],
    trainer: [
      t('Pilzsammlerin Ida', 'dame', 'Ida|Psst! Hier wachsen die besten Pilze. Erst kämpfen, dann zeig ich dir welche.', 'Ida|Schon gut, schon gut. Die roten mit Punkten: Finger weg.'),
      t('Wanderer Ole', 'wanderer', 'Ole|Ich laufe den Moosweg jeden Morgen. Du bist mir im Weg!', 'Ole|Na gut. Morgen laufe ich eben woanders.'),
      t('Schüler Finn', 'trainerBlue', 'Finn|Ich schwänze die Schule zum Trainieren. Verrat mich nicht!', 'Finn|Vielleicht hätte ich doch lernen sollen.'),
    ],
    stein: 'edel_smaragd',
    schild: ['Moosweg', 'Am Ende: die Moosgrotte. Vorsicht, nasse Steine!'],
    hoehle: {
      id: 'moosgrotte', name: 'Moosgrotte',
      arten: [['kiesel', 0, 14], ['nebuli', 0, 12], ['schemi', 0, 10], ['moosling', 0, 8]],
      selten: [['zapfstein', 2, 4]],
      schatz: 'edel_amethyst', fund: 'heiltrank',
      trainer: t('Höhlenforscher Bent', 'wanderer', 'Bent|Ohne Lampe hier runter? Mutig. Oder dumm. Finden wir es raus!', 'Bent|Mutig. Eindeutig mutig.'),
      einsiedler: ['Einsiedler|Ich wohne hier unten seit dem Winter, in dem die Kristalle flackerten.', 'Einsiedler|Oben redet jeder. Hier unten tropft nur das Wasser. Das ist mir lieber.'],
    },
  },
  {
    id: 'klippenpfad', name: 'Klippenpfad', eltern: 'salzbucht', seite: 'w', thema: 'kueste', lv: 14, laenge: 54,
    arten: [['quallo', 0, 14], ['tuempelo', 0, 12], ['klippkrab', 0, 12], ['pieps', 0, 10], ['wolkina', 0, 8], ['saegehai', 3, 4]],
    abschnitte: ['see', 'gras', 'felsen', 'see', 'lichtung', 'gras'],
    trainer: [
      t('Fischer Henning', 'bauer', 'Henning|Die Fische beißen nicht. Dann beißt eben mein Monster!', 'Henning|Heute beißt gar nichts. Typisch.'),
      t('Taucherin Merle', 'dame', 'Merle|Unter Wasser ist es still. Hier oben bist du zu laut. Kampf!', 'Merle|Ich tauche wieder ab. Tschüss.'),
      t('Strandläufer Jasper', 'trainerGreen', 'Jasper|Sand zwischen den Zehen, Wind im Haar. Und jetzt ein Kampf!', 'Jasper|Der Wind hat gedreht. Gegen mich.'),
    ],
    stein: 'edel_saphir',
    schild: ['Klippenpfad', 'Folge dem Pfad bis zur Brandungshöhle. Flut beachten!'],
    hoehle: {
      id: 'brandungshoehle', name: 'Brandungshöhle',
      arten: [['klippkrab', 0, 14], ['quallo', 0, 12], ['kiesel', 0, 10], ['schemi', 0, 8]],
      selten: [['saegehai', 2, 5]],
      schatz: 'edel_saphir', fund: 'kraftelixier',
      trainer: t('Muschelsucherin Wiebke', 'dame', 'Wiebke|Die schönsten Muscheln liegen ganz hinten. Meine Muscheln!', 'Wiebke|Na gut. Eine darfst du behalten.'),
      einsiedler: ['Alter Kapitän|Mein Schiff liegt da draußen auf dem Grund. Ich höre es bei Flut noch knarren.', 'Alter Kapitän|Nimm dir, was du findest. Das Meer nimmt sowieso alles zurück.'],
    },
  },
  {
    id: 'geroellsteig', name: 'Geröllsteig', eltern: 'felsheim', seite: 's', thema: 'fels', lv: 22, laenge: 56,
    arten: [['kiesel', 0, 14], ['zangor', 0, 12], ['ruedan', 0, 10], ['kuhloss', 0, 10], ['sturzaar', 1, 8], ['zackosaur', 2, 5]],
    abschnitte: ['felsen', 'gras', 'wald', 'felsen', 'gras', 'lichtung'],
    trainer: [
      t('Bergmann Kuno', 'wanderer', 'Kuno|Hier wird kein Erz mehr geschürft. Aber gekämpft wird noch!', 'Kuno|Hart wie Granit, dein Team.'),
      t('Kletterin Svea', 'trainerGreen', 'Svea|Oben auf dem Grat sieht man bis Voltburg. Erst musst du an mir vorbei.', 'Svea|Gut. Du darfst hoch.'),
      t('Steinmetz Arno', 'bauer', 'Arno|Ich haue Figuren aus dem Fels. Deine wird ein Häufchen Elend!', 'Arno|Ich hau dich lieber in Stein. Als Sieger.'),
      t('Geologin Thea', 'gelehrte', 'Thea|Diese Schichten sind älter als jede Stadt. Und mein Team ist fast so alt.', 'Thea|Faszinierend. Du bist eine neue Schicht.'),
    ],
    stein: 'edel_rubin',
    schild: ['Geröllsteig', 'Steinschlag möglich. Zur Erzspalte geradeaus.'],
    hoehle: {
      id: 'erzspalte', name: 'Erzspalte',
      arten: [['kiesel', 0, 14], ['brockus', 0, 10], ['zangor', 0, 10], ['klippkrab', 0, 8]],
      selten: [['felsenscherer', 2, 5]],
      schatz: 'edel_saphir', fund: 'kraftelixier',
      trainer: t('Erzsucher Volker', 'wanderer', 'Volker|Die Ader gehört mir! Ich habe sie zuerst gesehen!', 'Volker|Teilen wir eben. Fifty-fifty.'),
      einsiedler: ['Alte Steigerin|Die Mine hat meinen Mann genommen und mir die Ruhe gegeben.', 'Alte Steigerin|Hör mal, wie der Berg atmet. Er ist nie ganz still.'],
    },
  },
  {
    id: 'schilfpfad', name: 'Schilfpfad', eltern: 'torfhausen', seite: 's', thema: 'moor', lv: 36, laenge: 56,
    arten: [['moosling', 0, 12], ['tuempelo', 0, 12], ['rankviper', 0, 10], ['schemi', 0, 10], ['laternix', 1, 8], ['distax', 1, 8]],
    abschnitte: ['gras', 'see', 'wald', 'gras', 'see', 'lichtung'],
    trainer: [
      t('Torfstecher Gerd', 'bauer', 'Gerd|Im Moor verschwindet alles. Auch deine Siegchancen.', 'Gerd|Ich steche lieber wieder Torf.'),
      t('Kräuterfrau Alma', 'granny', 'Alma|Ich koche Tee aus Moorkraut. Nach dem Kampf bekommst du keinen.', 'Alma|Na gut, eine Tasse. Aber nur eine.'),
      t('Irrlichtjäger Bo', 'trainerBlue', 'Bo|Siehst du die Lichter da hinten? Die gehören mir. Kampf!', 'Bo|Die Lichter lachen über mich.'),
    ],
    schild: ['Schilfpfad', 'Auf den Stegen bleiben. Zur Nebelgrotte nach Süden.'],
    hoehle: {
      id: 'nebelgrotte', name: 'Nebelgrotte',
      arten: [['nebuli', 0, 14], ['schemi', 0, 12], ['laternix', 0, 10], ['moosling', 0, 8]],
      selten: [['irrlichtwaechter', 2, 5], ['seelenhirte', 3, 3]],
      schatz: 'edel_amethyst', fund: 'heiltrank',
      trainer: t('Geisterseherin Runa', 'dame', 'Runa|Die Toten flüstern deinen Namen. Kämpf, damit sie aufhören.', 'Runa|Jetzt flüstern sie meinen. Danke auch.'),
      einsiedler: ['Stummer Mann|...', 'Stummer Mann|(Er zeigt auf ein Kreidezeichen an der Wand: ein Auge, durchgestrichen.)'],
    },
  },
  {
    id: 'glutsteig', name: 'Glutsteig', eltern: 'kohlenau', seite: 's', thema: 'asche', lv: 44, laenge: 56,
    arten: [['zunderfux', 0, 14], ['zangor', 0, 12], ['zackosaur', 0, 10], ['felsenscherer', 0, 10], ['mondmotte', 1, 8], ['kolibrix', 0, 6]],
    abschnitte: ['felsen', 'gras', 'felsen', 'wald', 'gras', 'lichtung'],
    trainer: [
      t('Köhler Ruprecht', 'bauer', 'Ruprecht|Asche auf den Schuhen, Glut im Herzen. Los!', 'Ruprecht|Ausgebrannt. Ich und mein Team.'),
      t('Feuerläuferin Ylvi', 'trainerGreen', 'Ylvi|Ich laufe barfuß über heiße Steine. Du schaffst nicht mal mich.', 'Ylvi|Autsch. Das hat gebrannt.'),
      t('Aschemaler Theo', 'gelehrte', 'Theo|Ich male mit Asche. Dein Ende wird ein Kunstwerk.', 'Theo|Ein trauriges Bild. Meins.'),
    ],
    stein: 'edel_topas',
    schild: ['Glutsteig', 'Heißer Boden. Zur Schlackenhöhle geradeaus.'],
    hoehle: {
      id: 'schlackenhoehle', name: 'Schlackenhöhle',
      arten: [['zunderfux', 0, 14], ['felsenscherer', 0, 12], ['zackosaur', 0, 10], ['brandjaeger', 1, 6]],
      selten: [['glutalpha', 2, 4]],
      schatz: 'edel_saphir', fund: 'heiltrank',
      trainer: t('Schmied Ansgar', 'wanderer', 'Ansgar|Hier unten ist die Hitze genau richtig zum Schmieden. Und Kämpfen!', 'Ansgar|Das Eisen ist kalt geworden. Ich auch.'),
      einsiedler: ['Schmiedin|Ich schmiede hier Messer, die niemand kauft. Das Feuer ist trotzdem schön.', 'Schmiedin|Asche ist nur Holz, das sich ausgeruht hat.'],
    },
  },
  {
    id: 'eiswindweg', name: 'Eiswindweg', eltern: 'eisbach', seite: 's', thema: 'frost', lv: 56, laenge: 58,
    arten: [['frostel', 0, 14], ['raureif', 0, 12], ['gletscherrind', 0, 10], ['wolkina', 0, 10], ['sturzaar', 0, 8], ['eishai', 2, 5]],
    abschnitte: ['gras', 'wald', 'felsen', 'gras', 'see', 'wald'],
    trainer: [
      t('Skiläuferin Inga', 'trainerGreen', 'Inga|Der Wind kommt von vorn. Ich auch!', 'Inga|Weggeweht. Na toll.'),
      t('Eisfischer Lasse', 'bauer', 'Lasse|Ich sitze seit Stunden am Loch. Endlich ein Kampf!', 'Lasse|Zurück ans Loch. Da gewinne ich wenigstens manchmal.'),
      t('Bergführer Matthis', 'wanderer', 'Matthis|Wer hier allein läuft, braucht einen Führer. Zeig, dass du keinen brauchst.', 'Matthis|Du brauchst keinen. Gut.'),
    ],
    stein: 'edel_saphir',
    schild: ['Eiswindweg', 'Am Ende: die Gletscherspalte. Warm anziehen!'],
    hoehle: {
      id: 'gletscherspalte', name: 'Gletscherspalte',
      arten: [['frostel', 0, 14], ['raureif', 0, 12], ['gletscherrind', 0, 10], ['zangor', 0, 8]],
      selten: [['eishai', 3, 5]],
      schatz: 'edel_saphir', fund: 'kraftelixier',
      trainer: t('Eiskletterer Vidar', 'wanderer', 'Vidar|Im Eis ist alles klar und kalt. So kämpfe ich auch.', 'Vidar|Getaut. Peinlich.'),
      einsiedler: ['Frierende Frau|Ich warte auf jemanden, der vor vielen Jahren hier hinunterstieg.', 'Frierende Frau|Er hat gesagt, er kommt zurück. Das Eis hält Versprechen gut fest.'],
    },
  },
  {
    id: 'sternenpfad', name: 'Sternenpfad', eltern: 'schneeglanz', seite: 'e', thema: 'stern', lv: 72, laenge: 60,
    arten: [['mondmotte', 1, 12], ['schattenfalke', 0, 12], ['sternenwisch', 0, 12], ['nachtfang', 0, 10], ['seelenhirte', 1, 6], ['funkelflug', 1, 6]],
    abschnitte: ['lichtung', 'gras', 'felsen', 'wald', 'gras', 'see'],
    trainer: [
      t('Sterndeuterin Lene', 'gelehrte', 'Lene|Die Sterne sagen, du verlierst. Die Sterne irren sich selten.', 'Lene|Heute irren sie sich. Ausnahmsweise.'),
      t('Nachtwanderer Kai', 'wanderer', 'Kai|Ich laufe nur nachts. Tagsüber sieht man zu viel.', 'Kai|Jetzt habe ich genug gesehen.'),
      t('Veteranin Brigitta', 'dame', 'Brigitta|Ich war schon Trainerin, als Aeon noch Windeln trug. Zeig, was du hast.', 'Brigitta|Du erinnerst mich an mich. Früher.'),
      t('Pilger Edmund', 'bauer', 'Edmund|Ich pilgere zur Uralten Tiefe. Nur die Würdigen dürfen hinab.', 'Edmund|Du bist würdig. Ich offenbar nicht.'),
    ],
    stein: 'edel_amethyst',
    schild: ['Sternenpfad', 'Zur Uralten Tiefe. Wer hinabsteigt, kommt verändert zurück.'],
    sperre: { requires: { defeated: 'aeon' }, lockedText: ['Ein Sternentor versperrt den Weg.', 'Nur wer den Champion besiegt hat, darf zur Uralten Tiefe.'] },   // Nachspiel
    hoehle: {
      id: 'uralte_tiefe', name: 'Uralte Tiefe',
      arten: [['granitkoloss', 0, 12], ['schemenfuerst', 0, 10], ['nebelgeist', 0, 10], ['sternenwisch', 0, 10]],
      selten: [['monolith', 2, 4], ['donnerwyrm', 2, 4]],
      schatz: 'edel_saphir', fund: 'lebenssaft',
      trainer: t('Hüter Ambros', 'gelehrte', 'Ambros|Ich hüte diese Tiefe, seit der Schlafende schlief. Prüfung!', 'Ambros|Geh hinab. Und sei leise.'),
      einsiedler: ['Alte Stimme|Vor Aeternum gab es hier unten eine Stadt. Ohne Namen, ohne Licht.', 'Alte Stimme|Sie haben sich nicht verabschiedet. Sie sind einfach eingeschlafen.'],
    },
  },
];
