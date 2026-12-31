// Paläste der Völker: großer Thronsaal mit Herrscher, Wachen und Hofleuten. Nur Daten.
// Bauplan: src/world/palast.js, Bilder: src/world/tempelbild.js (gleiche Steine wie die Tempel, je Volk gefärbt).
//
// Im Palast: Vor dem Thron liegen drei Stufen. Wer dort A drückt, spricht mit dem Herrscher.
// Beim ersten Besuch schenkt er dir etwas (flags.palastGunst), danach erzählt er von seinem Volk.
//
// Felder:  Ж Boden  З Wand  И Fenster  Ы Wandbanner  К Säule  М Feuerschale  Н Teppich  Щ Thron (Armlehne)  Ъ Thronsitz (der Herrscher sitzt dort)  Ь Thronstufe  X Ausgang

export const PALAST_PLAN = [
  'ЗЗЗЗЗЗЗЗЗЗЗЗЗЗЗ',
  'ЗИЗЫЗИЗЫЗИЗЫЗИЗ',
  'ЗМЖКЖЖЩЪЩЖЖКЖМЗ',
  'ЗЖЖЖЖЖЬЬЬЖЖЖЖЖЗ',
  'ЗЖКЖЖЖЖНЖЖЖЖКЖЗ',
  'ЗЖЖЖЖЖЖНЖЖЖЖЖЖЗ',
  'ЗЖКЖЖЖЖНЖЖЖЖКЖЗ',
  'ЗЖЖЖЖЖЖНЖЖЖЖЖЖЗ',
  'ЗЖКЖЖЖЖНЖЖЖЖКЖЗ',
  'ЗМЖЖЖЖЖНЖЖЖЖЖМЗ',
  'ЗЖЖЖЖЖЖXЖЖЖЖЖЖЗ',
  'ЗЗЗЗЗЗЗЗЗЗЗЗЗЗЗ',
];
export const PALAST_THRON = { x: 7, y: 2 };                         // der Herrscher sitzt auf dem Thron
export const PALAST_WACHEN = [{ x: 5, y: 3, dir: 'down' }, { x: 9, y: 3, dir: 'down' }];
export const PALAST_HOF = [{ x: 4, y: 7, dir: 'right' }, { x: 10, y: 7, dir: 'left' }];

/**
 * Welcher Palast wo steht. ort = Stadt, tuer = Tür in der Stadt. bau: neues Gebäude in der Stadt (data/maps/<ort>.js).
 * Der Mondpalast nutzt die alte Flugschule (gleiche Karten-ID, damit alte Spielstände passen).
 */
export const PALAESTE = [
  { id: 'burg_hohenwall', ort: 'voltburg', tuer: [27, 20], volk: 'mensch', name: 'Burg Hohenwall' },
  { id: 'flugschule', ort: 'windkamm', tuer: [23, 10], volk: 'elben', name: 'Mondpalast' },
  { id: 'orkfestung', ort: 'aschendorf', tuer: [5, 20], volk: 'ork', name: 'Kriegsfestung der Orks' },
  { id: 'bergkoenigshalle', ort: 'frostzinne', tuer: [16, 9], volk: 'zwerge', name: 'Halle des Bergkönigs' },
];

/** Je Volk: Herrscher, Wachen, Hofleute und Texte. gunst: was er beim ersten Besuch schenkt. */
export const PALAST_VOLK = {
  mensch: {
    herrscher: { look: 'ritter2', name: 'Burgherrin Adelheid' },
    wache: 'wache0',
    gruss: ['Burgherrin Adelheid|Ein Reisender in Hohenwall? Tritt näher.', 'Burgherrin Adelheid|Diese Mauern haben drei Belagerungen überstanden. Die Glocke ist die vierte.'],
    gunst: ['Burgherrin Adelheid|Nimm das. Eine Burg ist nur so stark wie die, die sie verlassen, um zu kämpfen.'],
    spaeter: ['Burgherrin Adelheid|Meine Wachen zählen jede Nacht die Schläge der Glocke.', 'Burgherrin Adelheid|Es werden mehr. Bring sie zum Schweigen, dann läuten wir dir zu Ehren. Bei Sonnenaufgang.'],
    hof: [['buerger2', ['Der Burgschreiber hat jeden Glockenschlag aufgeschrieben. Er braucht schon ein drittes Buch.']], ['buergerin2', ['Früher gab es hier Feste mit Musik. Heute flüstern alle.']]],
  },
  elben: {
    herrscher: { look: 'elbe2', name: 'Fürst Ilvarion' },
    wache: 'elbe0',
    gruss: ['Fürst Ilvarion|Sei willkommen im Mondpalast, Kind der Menschen.', 'Fürst Ilvarion|Wir haben diese Glocke schon einmal gehört. Damals waren meine Haare noch dunkel.'],
    gunst: ['Fürst Ilvarion|Nimm diese Tränke. Sie sind aus Mondtau gebraut, er heilt auch das Herz.'],
    spaeter: ['Fürst Ilvarion|Sieben Runen der Stille haben wir gesungen. Eine davon ist verstummt.', 'Fürst Ilvarion|Finde heraus, wer sie zum Schweigen gebracht hat.'],
    hof: [['elbe1', ['Die Adler des Palastes tragen dich in jede Stadt, in der du schon warst.', 'Öffne das Pause-Menü und wähle „Reisen“.']], ['elbe1', ['Hier wurde seit dreihundert Jahren nicht mehr gelacht. Aber wir lächeln viel.']]],
  },
  ork: {
    herrscher: { look: 'ork1', name: 'Kriegshäuptling Grashnak' },
    wache: 'ork0',
    gruss: ['Kriegshäuptling Grashnak|Hrrm. Ein Kleiner in meiner Festung. Mutig.', 'Kriegshäuptling Grashnak|Die Glocke ruft unsere Toten zurück. Mein Vater marschiert jetzt für sie.'],
    gunst: ['Kriegshäuptling Grashnak|Nimm. Wer gegen die Glocke kämpft, kämpft auch für uns.', 'Kriegshäuptling Grashnak|Sag das keinem anderen Ork.'],
    spaeter: ['Kriegshäuptling Grashnak|Nicht jeder Ork liebt den Krieg. Aber jeder Ork liebt seine Ahnen.', 'Kriegshäuptling Grashnak|Lass sie ruhen. Dann ist der Pakt erfüllt.'],
    hof: [['ork2', ['Der Häuptling schläft nicht mehr. Er sitzt nachts auf dem Thron und horcht.']], ['ork0', ['Früher schlugen wir die Trommeln gegen die Menschen. Heute schlagen wir sie gegen die Stille.']]],
  },
  zwerge: {
    herrscher: { look: 'zwergMA2', name: 'Bergkönig Hadrik Eisenbart' },
    wache: 'zwergMA0',
    gruss: ['Bergkönig Hadrik|Willkommen in meiner Halle. Schüttle den Schnee ab.', 'Bergkönig Hadrik|Sechs Runensteine haben wir geschlagen. Zwei davon sind gesprungen.'],
    gunst: ['Bergkönig Hadrik|Ein Zwerg schickt niemanden mit leeren Händen in die Kälte. Nimm.'],
    spaeter: ['Bergkönig Hadrik|Das Erz der Glocke kam aus unseren Bergen. Das wird uns kein Zwerg je verzeihen.', 'Bergkönig Hadrik|Bring es in Ordnung. Dann schmieden wir dir einen Namen in Gold.'],
    hof: [['zwergMA1', ['Der König flicht seinen Bart nicht mehr, seit die Glocke schlägt. Ein schlechtes Zeichen.']], ['zwergMA1', ['In den tiefen Stollen hört man die Glocke durch den Stein.']]],
  },
};

/** Was die Herrscher schenken (einmal je Palast). */
export const PALAST_GESCHENK = { muenzen: 150, heiltrank: 3 };
