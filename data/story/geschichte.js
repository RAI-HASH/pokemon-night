// Die neue Geschichte „Das Letzte Geläut“ (docs/spielskript.md) für das Abenteuer ohne Monster. Nur Daten.
// Ersetzt im Abenteuer die alte Monster-Geschichte (data/story/story.js), siehe data/maps/index.js.
//
// GESCHICHTE_EVENTS: { karte: [ szene ] }   wie STORY_EVENTS, dazu:
//   akt: n        setzt den Akt (flags.akt, höchstens steigend; bestimmt, wie weit Schmied und Zauberer lehren)
//   gibt: {id: n} legt Gegenstände in den Beutel
//   danach: 'gegner'  nach dem Text erscheinen die Gegner neu (Prolog: die Nacht der Knochen)
// GESCHICHTE_NPCS:  { karte: [ figur ] }    wie STORY_NPCS (from/until mit { flag })
// GESCHICHTE_BOSSE: { bossflag: { name, text, sets, akt, gibt, strophe } }   Lohn eines Story-Bosses (src/core/game.js)
// PROLOG_NACHT: Gegner in Hollerbrunn, solange die Nacht der Knochen läuft (src/abenteuer/abenteuer.js).

const nach = (flag) => ({ flag });
const nochNicht = (flag) => ({ not: { flag } });
const beide = (...r) => ({ all: r });

export const PROLOG_NACHT = {
  karte: 'startdorf',
  von: 'prolog_nacht',
  bis: 'prolog_ende',
  gegner: [['schatten', 3, 10], ['schatten', 9, 10], ['hopser', 17, 10], ['schatten', 6, 17], ['schatten', 10, 17], ['schatten', 17, 16]],
};

export const GESCHICHTE_EVENTS = {
  startdorf: [
    {
      id: 'erntefest',
      area: { x: 0, y: 0, w: 24, h: 20 },
      requires: nochNicht('prolog_nacht'),
      sets: 'prolog_nacht',
      danach: 'gegner',
      lines: [
        'Erntefest in Hollerbrunn. Laternen hängen zwischen den Häusern, jemand spielt Fiedel, es riecht nach gebrannten Nüssen.',
        'Am Feuer erzählt deine Großmutter Oda den Kindern die alte Geschichte von der Glocke auf dem Nachtgipfel.',
        'Oda|Wer sie hört, darf seine Toten noch einmal sehen. So hat es König Ondrak versprochen. Und die Glocke hielt ihr Wort.',
        'Oda|Die Toten standen auf. Aber sie gingen nicht wieder. Sie hatten nur Hunger.',
        'Rhea|Jedes Jahr die gleiche Gruselgeschichte, Oda.',
        'Oda lächelt nicht.',
        'Um Mitternacht schlägt die Dorfglocke. Niemand zieht am Seil.',
        'Auf dem Friedhof bricht die Erde auf. Skelette steigen heraus. Du erkennst ihre Kleider: die Großeltern des Dorfes.',
        'Ein Mann im grauen Mantel tritt ins Licht.',
        'Hallmar|Guten Abend, Oda. Du siehst alt aus.',
        'Oda|Und du siehst aus wie jemand, der seit zwanzig Jahren nicht geschlafen hat, Ivo.',
        'Der Brunnenstein zerspringt. Fern im Norden dröhnt ein tiefer Ton, alle Lichter flackern.',
        'Oda|Kinder in die Kapelle! Und du: Halt sie auf!',
        'Wehr die Skelette ab! (A: Schlag)',
      ],
    },
    {
      id: 'hollerbrunn_danach',
      area: { x: 0, y: 0, w: 24, h: 20 },
      requires: beide(nach('prolog_ende'), nochNicht('akt1_start')),
      sets: 'akt1_start',
      akt: 1,
      lines: [
        'Hollerbrunn ist halb verbrannt. Die Überlebenden kauern im Gemeindehaus.',
        'Rhea|Die Kapuzen sind nach Osten gezogen. In den Raunwald.',
        'Rhea|Mein Vater starb bei einem Überfall der Ork-Korsaren. Ich will Antworten. Ich komme mit.',
        'Akt I: Schatten über der Grenzmark. Folge der Spur in den Raunwald (Osten).',
      ],
    },
  ],
  fluesterwald: [
    {
      id: 'raunwald',
      area: { x: 0, y: 0, w: 40, h: 30 },
      requires: nach('prolog_ende'),
      lines: [
        'Es flüstert zwischen den Bäumen. Von den Ästen hängen Netze, so dick wie Seile.',
        'Rhea|Hier sind sie durch. Die Grabräuber und die Kapuzen. Die Spur führt zur Glimmgruft im Norden.',
      ],
    },
  ],
  kristallhoehle: [
    {
      id: 'hallmars_lager',
      area: { x: 1, y: 10, w: 14, h: 3 },
      requires: nach('prolog_ende'),
      lines: [
        'Ein verlassenes Lager: kalte Asche, eine Decke, ein zerknitterter Brief.',
        'Ein Brief: „Lieber Papa, heute habe ich Oda beim Kräuterholen geholfen. Sie sagt, ich hab gute Hände. Kommst du bald? Deine Lisbet.“',
        'Das ist der erste von drei Briefen Lisbets an ihren Vater.',
        'Tiefer in der Gruft liegt Heddas Grab, das Grab der ersten Hüterin. Etwas Großes bewegt sich dort.',
      ],
    },
  ],
  glimmerrast: [
    {
      id: 'bosko',
      area: { x: 0, y: 0, w: 40, h: 30 },
      requires: nach('tessra_boss'),
      sets: 'bosko_frei',
      lines: [
        'Ein geplünderter Zwergen-Handelsposten. In einer Kiste sitzt ein gefesselter Zwerg.',
        'Bosko|Na endlich! Die Goblins sind weg, haben alles mitgenommen außer mir. Beleidigend.',
        'Bosko|Bosko heiß ich, Händler und Schmied. Hollerbrunn, sagst du? Dann zieh ich zu dir und bau dir eine Schmiede.',
      ],
    },
  ],
  moosweg: [
    {
      id: 'brigga',
      area: { x: 0, y: 0, w: 40, h: 30 },
      requires: nach('prolog_ende'),
      sets: 'brigga_frei',
      lines: [
        'Zwischen Giftpilzen sitzt eine alte Frau auf einem Stein und raucht Pfeife.',
        'Brigga|Gerettet? Ach was. Ich hab nur gewartet, dass einer mit einem Schwert vorbeikommt.',
        'Brigga|Mutter Brigga, Kräuterfrau. In Hollerbrunn bau ich mir eine Hütte. Dort braust du Heiltränke.',
      ],
    },
  ],
  quarzdorf: [
    {
      id: 'lisbet_brief_2',
      area: { x: 0, y: 0, w: 40, h: 30 },
      requires: nach('prolog_ende'),
      lines: [
        'In einem Ork-Spählager steht ein Zelt, das nicht zu den Orks passt. Bücher, eine Lampe, ein Brief.',
        'Ein Brief: „Papa, mir ist so kalt, auch unter drei Decken. Oda singt mir was vor. Sie singt schön, aber traurig.“',
        'Der zweite Brief Lisbets. Hallmar hat ihn hiergelassen. Oder verloren.',
      ],
    },
  ],
  kristallstadt: [
    {
      id: 'kettel',
      area: { x: 0, y: 0, w: 28, h: 20 },
      requires: nach('tessra_boss'),
      sets: 'akt1_ende',
      akt: 2,
      lines: [
        'Grauwacht, die Grenzfeste. Söldner auf den Mauern, ein Händler, eine Kopfgeldtafel.',
        'Kettel|Läuter in Hollerbrunn? Dann ist es so weit. Mein Bruder Fenn trägt jetzt auch so eine Kapuze.',
        'Kettel|Nur der König in Hohenwall kann die Völker rufen. Der Nordweg ist gesperrt. Bleibt der Galgenweg zur Küste.',
        'Du denkst an Hallmars Blick. Er kennt deine Großmutter besser als du. Lies, was sie dir hinterlassen hat.',
        'Ende von Akt I. Akt II: Salz und Verrat. Über den Galgenweg zur Salzbucht.',
      ],
    },
  ],
};

export const GESCHICHTE_NPCS = {
  startdorf: [
    {
      x: 13, y: 6, dir: 'down', look: 'granny', lookMA: 'alte0', until: nach('prolog_nacht'),
      text: ['Oda|Bleib heute Nacht in der Nähe, ja? Ich hab so ein Gefühl.', 'Oda|Und wenn die Glocke schlägt, ohne dass einer zieht: Lauf nicht weg. Schlag zu.'],
    },
    {
      x: 13, y: 6, dir: 'down', look: 'rhea', from: nach('prolog_ende'),
      text: ['Rhea|Hier ist Odas Grab. Ich hab Blumen gebracht.', 'Rhea|Sie hat gesagt, du bist nur die Letzte in der Reihe. Dann pass auf dich auf, Letzte.'],
    },
  ],
  kristallstadt: [
    {
      x: 8, y: 12, dir: 'down', look: 'leader', lookMA: 'wache1', from: nach('tessra_boss'),
      text: ['Kettel|Der Galgenweg führt zur Küste. Nimm Gegengift mit, und schlaf nicht unter freiem Himmel.', 'Kettel|Wenn du Fenn siehst, meinen Bruder: Bring ihn heim. Wenn es geht.'],
    },
  ],
};

/** Bosse der Geschichte: Wo sie stehen (in die Karte eingesetzt, data/maps/index.js) und was sie geben. */
export const GESCHICHTE_BOSS_ORTE = {
  kristallhoehle: { x: 7, y: 3, flag: 'tessra_boss', name: 'Spinnmutter Tessra', nach: 'prolog_ende' },
};

export const GESCHICHTE_BOSSE = {
  tessra_boss: {
    strophe: 1,
    muenzen: 150,
    gibt: { laterne: 1 },
    text: [
      'Spinnmutter Tessra zerfällt. Unter der Seide liegen alte Knochen: Hedda, die erste Hüterin.',
      'Hallmar hat ihre Grabtafel zerschlagen. Auf den Scherben stand, wo die sechs Runensteine stehen.',
      'Neben dem Grab liegt die Laterne der Hüter. Sie leuchtet auf, als du sie berührst.',
      'Du summst die alte Melodie, die Oda dir als Kind vorgesungen hat. Die Laterne antwortet.',
      'Die erste Strophe des Hüterlieds wacht in dir auf! (Strophe 1 von 7)',
      'Rhea|Woher kennst du den Text?',
      'Du weißt es nicht. Das Lied schläft in deinem Blut.',
      'Zurück durch den Raunwald. Von Hollerbrunn aus geht es weiter nach Grauwacht, der Grenzfeste.',
    ],
  },
};

/** Abschied von Oda: wenn das letzte Skelett der Nacht der Knochen fällt. */
export const ODA_ABSCHIED = {
  sets: 'prolog_ende',
  gibt: { runenmal: 1 },
  lines: [
    'Es wird still. Asche fällt wie Schnee.',
    'Vor der Kapelle liegt Oda. Sie drückt dir ein Amulett in die Hand: ihr Runenmal.',
    'Oda|Sie werden dir sagen, du bist etwas Besonderes. Glaub ihnen nicht. Du bist nur die Letzte in der Reihe.',
    'Oda|Und gib es niemandem. Egal, was er dir verspricht.',
    'Hallmar sieht dich. Er hebt die Hand, zögert und senkt sie wieder.',
    'Hallmar|Nicht heute.',
    'Dann geht er.',
    'Du hast das Runenmal bekommen. Am Runenstein wählst du, ob du als Krieger oder Magier kämpfst.',
  ],
};
