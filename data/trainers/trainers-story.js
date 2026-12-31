// Trainer der Hauptgeschichte: die Rivalin Rhea und der "Zirkel der Letzten Nacht" (Zirkler, Schleier, Magister Vael).
// Format wie trainers.js. Zusätze:
//   teamBy: Team je nach deinem Start-Monster (Rhea wählt immer das Monster, das gegen deins gewinnt)
//   sets:   Merker, der nach dem Sieg gesetzt wird
// Schreibweise "Name|Text": Im Spiel erscheint ein Namensschild über der Textbox (siehe ui/dialog.js).

/** Rheas Team: ihr Start-Monster schlägt deins, dazu gemeinsame Begleiter. */
// Rheas Start-Monster hat sich genauso entwickelt wie deins: ab Level 16 zweite, ab Level 36 dritte Stufe.
const STUFEN = { glimmo: ['glimmo', 'flammolch', 'magmador'], tropfi: ['tropfi', 'flutlachs', 'tidenwal'], laubi: ['laubi', 'sprossbock', 'eichenkoenig'] };
const stufe = (id, level) => STUFEN[id][level >= 36 ? 2 : level >= 16 ? 1 : 0];

function rival(counterLevel, others) {
  const mk = (counter) => [{ species: stufe(counter, counterLevel), level: counterLevel }, ...others.map(([species, level]) => ({ species, level }))];
  return { glimmo: mk('tropfi'), tropfi: mk('laubi'), laubi: mk('glimmo') };
}

export function rhea(n, level, others, rest) {
  const teamBy = rival(level, others);
  return { name: 'Rhea', team: teamBy.glimmo, teamBy, ...rest };
}

export const TRAINERS_STORY = {
  rhea_1: rhea(1, 5, [], {
    reward: 200,
    intro: [
      'Rhea|Na endlich! Ich warte hier seit einer Stunde.',
      'Rhea|Oda hat uns beiden ein Monster gegeben. Ich habe das genommen, das gegen deins gewinnt.',
      'Rhea|Nur eine von uns wird die Beste. Los, zeig, was du kannst!',
    ],
    win: [
      'Rhea|Tch ... Anfängerglück.',
      'Rhea|Hör zu: Oda sagt, die Kristalle flackern. In der Kristallhöhle sollen seltsame Leute rumschleichen.',
      'Rhea|Ich schau da mal nach. Wir sehen uns!',
    ],
    after: ['Rhea|Noch bin ich nicht fertig mit dir!'],
  }),
  rhea_2: rhea(2, 13, [['pieps', 12]], {
    reward: 700,
    intro: [
      'Rhea|Du hast Kira geschlagen? Ich auch. Mit Mühe.',
      'Rhea|Ich war in der Kristallhöhle. Dort sind Leute in schwarzen Kutten.',
      'Rhea|Sie nennen sich Zirkel der Letzten Nacht. Mir läuft es kalt den Rücken runter.',
      'Rhea|Egal. Erst mal zeigst du mir, was du gelernt hast!',
    ],
    win: [
      'Rhea|Autsch. Du wirst besser. Ich aber auch, warte nur.',
      'Rhea|Ich gehe weiter nach Salzbucht. Wir sehen uns!',
    ],
    after: ['Rhea|Salzbucht wartet. Los, los!'],
  }),
  rhea_3: rhea(3, 26, [['ampero', 25], ['kuhloss', 25]], {
    reward: 1500,
    intro: [
      'Rhea|Corvin, dieser Schleier, hat mich im Bergwerk nicht mal angesehen.',
      'Rhea|Das ärgert mich mehr als eine Niederlage. Also kämpfe ich jetzt gegen dich.',
      'Rhea|Ich habe in Odas altem Buch gelesen: Aeternum, drei Schlüssel, ein Schlafender.',
    ],
    win: [
      'Rhea|Ha. Ich wollte nur, dass du es merkst: Ich hole auf.',
      'Rhea|Wenn der Zirkel die Schlüssel will, müssen wir schneller sein. Pass auf dich auf.',
    ],
    after: ['Rhea|Felsheim und Windkamm, dann sehen wir weiter.'],
  }),
  rhea_4: rhea(4, 44, [['sturzaar', 42], ['saegehai', 42], ['wolkina', 42]], {
    reward: 2600,
    intro: [
      'Rhea|Ich habe Aeternum vom Berg aus gesehen. Das Tor wartet auf drei Schlüssel.',
      'Rhea|Mir kommt es vor, als ließe uns der Zirkel laufen. Als würde er warten.',
      'Rhea|Aber ohne Schlüssel kein Tor, ohne Tor kein Weg zur Liga. Ich weiß nicht, was richtig ist.',
      'Rhea|Kämpf mit mir. Dann denke ich klarer.',
    ],
    win: [
      'Rhea|Danke. Du denkst nie zu viel nach. Das macht dich gefährlich.',
      'Rhea|Ich suche die Hüter der Ruinen. Vielleicht verstehe ich mehr, wenn ich sie sehe.',
    ],
    after: ['Rhea|Geh voran. Ich komme nach.'],
  }),
  rhea_5: rhea(5, 66, [['eishai', 64], ['donnerwyrm', 64], ['granitkoloss', 65], ['sturzaar', 64], ['quallo', 63]], {
    reward: 4000,
    intro: [
      'Rhea|Ich habe ihn gesehen, wie er hinaufging. Allein, ganz ruhig.',
      'Rhea|Ich kann ihn nicht aufhalten. Aber du vielleicht.',
      'Rhea|Beweis es mir. Ein letztes Mal: du gegen mich!',
    ],
    win: [
      'Rhea|Hah ... ich wusste es. Du warst von der ersten Minute an besser.',
      'Rhea|Geh. Ich halte hier die Stellung und rufe die Liga.',
      'Rhea|Und danach schuldest du mir einen Kampf. Einen fairen. Ohne Weltuntergang.',
    ],
    after: ['Rhea|Halt ihn auf. Ich glaube an dich.'],
  }),

  // Nachspiel (nach dem Sieg über Champion Aeon)
  rhea_6: rhea(6, 76, [['eishai', 74], ['donnerwyrm', 75], ['granitkoloss', 75], ['sturzaar', 74], ['tidenwal', 76]], {
    reward: 12000,
    gift: { lebenssaft: 3 },
    intro: [
      'Rhea|Da bist du! Ich warte seit Tagen auf der Straße.',
      'Rhea|Du hast die Liga gewonnen, den Zirkel gestoppt, die Nacht gerettet. Und ich habe zugeschaut.',
      'Rhea|Jetzt will ich es wissen. Ohne Weltuntergang, ohne Zeitdruck. Nur du und ich!',
    ],
    win: [
      'Rhea|... Wieder nichts. Okay. Aber der Abstand wird kleiner, das spüre ich.',
      'Rhea|Weißt du, was Oda mir erzählt hat? Am Nachtgipfel hat sich eine Tür im Fels geöffnet. Sie war vorher nie da.',
      'Rhea|Ich traue mich nicht allein hinein. Du schon?',
    ],
    after: ['Rhea|Wenn du in die Höhle am Nachtgipfel gehst: Nimm genug Heiltränke mit.'],
  }),
  schlafender: {
    name: 'Der Schlafende',
    team: [
      { species: 'nachtfang', level: 82 }, { species: 'schattenfalke', level: 83 }, { species: 'sternenwisch', level: 84 },
      { species: 'irrlichtwaechter', level: 85 }, { species: 'nebelgeist', level: 86 }, { species: 'seelenhirte', level: 88 },
    ],
    reward: 30000,
    gift: { lebenssaft: 5, kraftelixier: 5, edel_saphir: 5 },
    sets: 'schlafender_besiegt',
    intro: [
      'Eine Stimme ohne Mund füllt die Kammer. Sie klingt wie Wind in einem leeren Brunnen.',
      'Schlafender|Du bist die, der mich nicht geweckt hat. Oder der.',
      'Schlafender|Viele wollten, dass ich aufwache. Du hast nur gefragt, ob ich schlafe.',
      'Schlafender|Seit Jahrhunderten träume ich die Nächte der Welt. Heute will ich wissen, wie stark du im Wachen bist.',
      'Schlafender|Zeig mir deine Sterne.',
    ],
    win: [
      'Schlafender|... So hell. Ich hatte vergessen, wie hell Wachen ist.',
      'Schlafender|Behalte die Nacht, Kind. Sie gehört jetzt dir, nicht umgekehrt.',
      'Schlafender|Nimm das hier. Die Kristalle haben es für dich aufgehoben.',
    ],
    after: ['Schlafender|Schlaf gut. Ich tue es auch.'],
  },

  zk_brann: {
    name: 'Zirkler Brann',
    team: [{ species: 'nachtfang', level: 9 }, { species: 'nebuli', level: 8 }],
    reward: 500,
    intro: [
      'Brann|Stopp! Hier sammelt der Zirkel der Letzten Nacht.',
      'Brann|Die Kristalle gehören der Nacht, nicht den Dörfern. Geh heim!',
    ],
    win: [
      'Brann|Autsch. Der Schleier reißt mir den Kopf ab ...',
      'Brann|Der Zirkel holt sich, was er braucht. Mit oder ohne dich.',
    ],
    after: ['Brann|Ich sage nichts mehr. Ehrlich.'],
  },
  zk_corvin: {
    name: 'Schleier Corvin',
    team: [{ species: 'schemi', level: 22 }, { species: 'nachtfang', level: 23 }, { species: 'laternix', level: 24 }],
    reward: 1800,
    intro: [
      'Corvin|Das Dynamo-Teil? Ja, das habe ich ausgebaut.',
      'Corvin|Strom ist nur das Flüstern der Kristalle. Der Zirkel braucht jedes Flüstern.',
      'Corvin|Ich bin Corvin, Schleier des Zirkels. Du kommst ungelegen.',
    ],
    win: [
      'Corvin|Nimm dein Spielzeug. Voltburg bekommt seinen Strom zurück.',
      'Corvin|Aber merk dir: Der Zirkel hat drei Schleier und einen Magister.',
      'Corvin|Wir brauchen nur noch drei Schlüssel. Und jemanden, der sie holt.',
    ],
    after: ['Corvin|Geh. Wir sehen uns wieder.'],
  },
  zk_ilka: {
    name: 'Zirklerin Ilka',
    team: [{ species: 'nebuli', level: 34 }, { species: 'nachtfang', level: 35 }],
    reward: 1700,
    intro: [
      'Ilka|Nebelmoor ist unser Treffpunkt. Nebel macht Verschwiegenheit leicht.',
      'Ilka|Du hast zu viel gesehen. Das ändern wir.',
    ],
    win: ['Ilka|Der Schleier erfährt es sowieso ... egal.'],
    after: ['Ilka|Hinter dem Moor wartet Irma. Sie hasst uns.'],
  },
  zk_selke: {
    name: 'Schleierin Selke',
    team: [{ species: 'laternix', level: 40 }, { species: 'nachtfang', level: 41 }, { species: 'seelenhirte', level: 42 }],
    reward: 3000,
    intro: [
      'Selke|Jemand im Geisterturm. Mutig oder dumm?',
      'Selke|Geister vergessen nichts. Ich frage sie nach dem Weg nach Aeternum.',
      'Selke|Sie schweigen, wenn du da bist. Also: weg mit dir.',
    ],
    win: [
      'Selke|Sie flüstern ein Wort: Schlüssel.',
      'Selke|Die Ruinen öffnen sich nur dem, der die Hüter besiegt. Dem Zirkel nie.',
      'Selke|Vael wird sich freuen, dass es dich gibt.',
    ],
    after: ['Selke|Ich habe nichts mehr zu sagen.'],
  },
  zk_joran: {
    name: 'Zirkler Joran',
    team: [{ species: 'finsterhirsch', level: 46 }, { species: 'schemi', level: 46 }, { species: 'sternenwisch', level: 47 }],
    reward: 2400,
    intro: [
      'Joran|Der Schmied will uns keine Kristallhalter schmieden. Sturer Alter.',
      'Joran|Du bist der Grund, warum der Schleier schlecht schläft.',
    ],
    win: ['Joran|Nicht mal der Schmied hält dich auf ... interessant.'],
    after: ['Joran|Ich hole mir ein anderes Handwerk.'],
  },
  zk_tarek: {
    name: 'Schleier Tarek',
    team: [
      { species: 'finsterhirsch', level: 53 }, { species: 'schattenfalke', level: 54 },
      { species: 'sternenwisch', level: 54 }, { species: 'nachtfang', level: 55 },
    ],
    reward: 4000,
    intro: [
      'Tarek|Perlen leuchten im Wasser wie kleine Monde. Der Magister liebt Monde.',
      'Tarek|Ohne Taucherglocke kommt niemand ans Riff. Perla hat dir eine gegeben, hm?',
      'Tarek|Du holst den Schlüssel für uns. Aber erst will ich wissen, wie stark du bist.',
    ],
    win: [
      'Tarek|Stark genug. Der Magister hat gut gewählt.',
      'Tarek|Hol deine Schlüssel. Wir warten in Aeternum.',
    ],
    after: ['Tarek|Hol sie dir. Wir haben Zeit.'],
  },
  vael: {
    name: 'Magister Vael',
    team: [
      { species: 'seelenhirte', level: 67 }, { species: 'schattenfalke', level: 68 }, { species: 'finsterhirsch', level: 68 },
      { species: 'sternenwisch', level: 69 }, { species: 'irrlichtwaechter', level: 69 }, { species: 'nachtfang', level: 70 },
    ],
    reward: 8000,
    sets: 'vael_besiegt',
    intro: [
      'Vael|Du bist wirklich gekommen. Nach allem.',
      'Vael|Ich habe jemanden an die Nacht verloren. Ich hasste das Warten auf den Morgen.',
      'Vael|Der Schlafende kann zurückgeben, was die Nacht genommen hat. Auch Menschen.',
      'Vael|Steh nicht im Weg. Oder zeig mir, dass du stärker bist als meine Trauer.',
    ],
    win: [
      'Vael|... Stärker als meine Trauer.',
      'Vael|Tief im Berg hat sich etwas gerührt. Und dann schlief es weiter. Es wollte nicht geweckt werden.',
      'Vael|Vielleicht hat Oda recht. Man bekommt nichts zurück. Man trägt es weiter.',
      'Vael|Geh zur Liga. Ich bringe die Kristalle zurück. Jeden einzelnen.',
    ],
    after: ['Vael|Geh. Ich habe genug Schaden angerichtet.'],
  },
};
