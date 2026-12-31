// Filmsequenzen der Geschichte (Abenteuer). Schlüssel = id der Story-Szene (data/story/geschichte.js).
// Wie die Schritte funktionieren: src/world/film.js. Gibt es hier einen Film, spielt er statt des reinen Textes;
// der Text der Szene steht dann in den „sag“-Schritten. Nur Daten.
//
// Akt-Titel und Boss-Auftritte der Akte II–IX baut src/abenteuer/akte.js selbst (filmFuerSchritt).

const L = (...lines) => ({ sag: lines });

export const FILME = {
  // ---- Prolog: Das Erntefest und die Nacht der Knochen (Hollerbrunn) ----
  erntefest: [
    { schwarz: 1, sofort: true },
    { ohneLeute: true },
    { setze: 'ich', x: 10, y: 15, dir: 'up' },
    { figur: 'feuer', ding: 'feuer', x: 10, y: 12 },
    { figur: 'laterne1', ding: 'laterne', x: 7, y: 10 },
    { figur: 'laterne2', ding: 'laterne', x: 14, y: 10 },
    { figur: 'oda', look: 'alte0', x: 9, y: 11, dir: 'down' },
    { figur: 'kind1', look: 'kindMA0', x: 8, y: 13, dir: 'up' },
    { figur: 'kind2', look: 'kindMA1', x: 12, y: 13, dir: 'up' },
    { figur: 'rhea', look: 'buergerin1', x: 11, y: 15, dir: 'up' },
    { figur: 'fiedler', look: 'buerger2', x: 13, y: 12, dir: 'left' },
    { figur: 'bauer', look: 'bauerMA0', x: 7, y: 12, dir: 'right' },
    { titel: 'Prolog', unter: 'Das Letzte Geläut', dauer: 3.4 },
    { schwarz: 0 },
    { emote: 'fiedler', zeichen: '♪', zugleich: true },
    L('Erntefest in Hollerbrunn. Laternen hängen zwischen den Häusern, jemand spielt Fiedel, es riecht nach gebrannten Nüssen.'),
    { kamera: 'oda', dauer: 0.8 },
    L('Am Feuer erzählt deine Großmutter Oda den Kindern die alte Geschichte von der Glocke auf dem Nachtgipfel.',
      'Oda|Wer sie hört, darf seine Toten noch einmal sehen. So hat es König Ondrak versprochen. Und die Glocke hielt ihr Wort.'),
    { emote: 'kind1', zeichen: '?', zugleich: true },
    L('Oda|Die Toten standen auf. Aber sie gingen nicht wieder. Sie hatten nur Hunger.'),
    { kamera: [10.5, 12] },
    { dreh: 'rhea', dir: 'left', zugleich: true },
    L('Rhea|Jedes Jahr die gleiche Gruselgeschichte, Oda.'),
    { dreh: 'oda', dir: 'right' },
    { warte: 0.5 },
    L('Oda lächelt nicht.'),
    { schwarz: 0.55 },
    { ton: 'glocke' },
    { beben: 0.6 },
    { schwarz: 0.25 },
    L('Um Mitternacht schlägt die Dorfglocke. Niemand zieht am Seil.'),
    { emote: 'ich', zeichen: '!', zugleich: true },
    { emote: 'rhea', zeichen: '!', zugleich: true },
    { emote: 'oda', zeichen: '!' },
    { kamera: [9, 16], dauer: 0.9 },
    { erscheine: 'sk1', art: 'schatten', x: 6, y: 17, dir: 'up', zugleich: true },
    { erscheine: 'sk2', art: 'schatten', x: 10, y: 17, dir: 'up', dauer: 1.5, zugleich: true },
    { ton: 'rumms', zugleich: true },
    { beben: 0.4 },
    { erscheine: 'sk3', art: 'schatten', x: 3, y: 10, dir: 'right', dauer: 1.1, zugleich: true },
    { erscheine: 'sk4', art: 'hopser', x: 17, y: 16, dir: 'left', dauer: 1.3 },
    L('Auf dem Friedhof bricht die Erde auf. Skelette steigen heraus. Du erkennst ihre Kleider: die Großeltern des Dorfes.'),
    { kamera: [11, 10.5] },
    { figur: 'hallmar', look: 'hallmar', x: 17, y: 10, dir: 'left' },
    { geh: 'hallmar', nach: [13, 11], tempo: 1.4 },
    { dreh: 'hallmar', dir: 'left' },
    L('Ein Mann im grauen Mantel tritt ins Licht.', 'Hallmar|Guten Abend, Oda. Du siehst alt aus.'),
    { geh: 'oda', nach: [11, 11], tempo: 1.2 },
    { dreh: 'oda', dir: 'right' },
    L('Oda|Und du siehst aus wie jemand, der seit zwanzig Jahren nicht geschlafen hat, Ivo.'),
    { blitz: 1, zugleich: true },
    { beben: 1.1, zugleich: true },
    { ton: 'boss' },
    { weg: 'feuer', rauch: true, zugleich: true },
    { weg: 'hallmar', rauch: true },
    L('Der Brunnenstein zerspringt. Fern im Norden dröhnt ein tiefer Ton, alle Lichter flackern.'),
    { dreh: 'oda', dir: 'down' },
    { geh: 'kind1', nach: [8, 9], tempo: 3.4, zugleich: true },
    { geh: 'kind2', nach: [12, 9], tempo: 3.4, zugleich: true },
    { geh: 'fiedler', nach: [16, 9], tempo: 3, zugleich: true },
    L('Oda|Kinder in die Kapelle! Und du: Halt sie auf!'),
    { weg: 'kind1', zugleich: true }, { weg: 'kind2', zugleich: true }, { weg: 'fiedler', zugleich: true }, { weg: 'bauer' },
    L('Wehr die Skelette ab! (A: Schlag)'),
  ],

  // ---- Akt I beginnt: Hollerbrunn am Morgen danach ----
  hollerbrunn_danach: [
    { titel: 'Akt I', unter: 'Schatten über der Grenzmark', dauer: 3.2 },
    { figur: 'rhea', look: 'buergerin1', x: 13, y: 9, dir: 'down' },
    L('Hollerbrunn ist halb verbrannt. Die Überlebenden kauern im Gemeindehaus.'),
    { geh: 'rhea', bei: [0, -1], tempo: 2.4 },
    { dreh: 'rhea', zu: 'ich' },
    { emote: 'rhea', zeichen: '…' },
    L('Rhea|Die Kapuzen sind nach Osten gezogen. In den Raunwald.',
      'Rhea|Mein Vater starb bei einem Überfall der Ork-Korsaren. Ich will Antworten. Ich komme mit.'),
    { emote: 'ich', zeichen: '!' },
    L('Akt I: Schatten über der Grenzmark. Folge der Spur in den Raunwald (Osten).'),
    { weg: 'rhea' },
  ],

  // ---- Bosko in der Kiste ----
  bosko: [
    { figur: 'bosko', look: 'zwerg', bei: [1, -2], dir: 'down' },
    { emote: 'bosko', zeichen: '!' },
    L('Ein geplünderter Zwergen-Handelsposten. In einer Kiste sitzt ein gefesselter Zwerg.',
      'Bosko|Na endlich! Die Goblins sind weg, haben alles mitgenommen außer mir. Beleidigend.'),
    { emote: 'bosko', zeichen: '♥' },
    L('Bosko|Bosko heiß ich, Händler und Schmied. Hollerbrunn, sagst du? Dann zieh ich zu dir und bau dir eine Schmiede.'),
    { geh: 'bosko', bei: [1, 6], tempo: 3 },
    { weg: 'bosko' },
  ],

  // ---- Mutter Brigga mit der Pfeife ----
  brigga: [
    { figur: 'brigga', look: 'alte1', bei: [-1, -2], dir: 'down' },
    { emote: 'brigga', zeichen: '…' },
    L('Zwischen Giftpilzen sitzt eine alte Frau auf einem Stein und raucht Pfeife.',
      'Brigga|Gerettet? Ach was. Ich hab nur gewartet, dass einer mit einem Schwert vorbeikommt.',
      'Brigga|Mutter Brigga, Kräuterfrau. In Hollerbrunn bau ich mir eine Hütte. Dort braust du Heiltränke.'),
    { weg: 'brigga', rauch: true },
  ],

  // ---- Akt I endet in Grauwacht ----
  kettel: [
    { figur: 'kettel', look: 'wache1', bei: [2, -1], dir: 'left' },
    L('Grauwacht, die Grenzfeste. Söldner auf den Mauern, ein Händler, eine Kopfgeldtafel.'),
    { emote: 'kettel', zeichen: '!' },
    L('Kettel|Läuter in Hollerbrunn? Dann ist es so weit. Mein Bruder Fenn trägt jetzt auch so eine Kapuze.',
      'Kettel|Nur der König in Hohenwall kann die Völker rufen. Der Nordweg ist gesperrt. Bleibt der Galgenweg zur Küste.',
      'Du denkst an Hallmars Blick. Er kennt deine Großmutter besser als du. Lies, was sie dir hinterlassen hat.'),
    { weg: 'kettel' },
    { titel: 'Ende von Akt I', unter: 'Weiter über den Galgenweg zur Salzbucht', dauer: 3 },
    L('Ende von Akt I. Akt II: Salz und Verrat. Über den Galgenweg zur Salzbucht.'),
  ],
};

/** Römische Zahlen für die Akt-Titel. */
export const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** Wie die Sprecher der Akte II–IX in den Filmen aussehen (Name vor dem „|“ im Text, Bilder in src/world/draw.js LOOKS). */
export const SPRECHER = {
  Rhea: 'buergerin1', Kettel: 'wache1', Hallmar: 'hallmar', Borrik: 'zwergMA0', 'König': 'ritter0', Mirra: 'alte1',
  Brannick: 'haendler0', Ilvara: 'elbe0', Aelthar: 'elbe1', Ozra: 'ork2', Bosko: 'zwerg', Oda: 'alte0', Brigga: 'bauerMA1',
  Ragna: 'alte2', Jost: 'buerger2', Seranel: 'elbe2',
};
