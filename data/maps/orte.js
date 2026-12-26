// Neue Orte: 30 Dörfer und 5 Städte, die an die bestehenden Karten angeschlossen werden (Bauplan: src/world/ortbau.js).
// Hier stehen nur Daten. Jeder Ort bekommt Häuser mit Innenräumen, Schilder, Einwohner, einen Trainer (Städte zwei)
// und Kleinigkeiten (Beerenbüsche, einen Fund, ein verstecktes Fundstück).
//
// eltern  = Karte, an die der Ort angeschlossen wird;  seite = Rand der Eltern-Karte (n/s/w/e), an dem der Ausgang liegt
// thema   = Gelände + Einwohner-Texte (siehe GELAENDE unten und data/story/dorfleben.js)
// lv      = Stufe der Trainer;  arten = deren Monster
// gebaeude (optional) = Liste der Häuser: 'wohn', 'laden', 'pflege'. Standard: Dorf 2 Wohnhäuser, Stadt Pflegehaus + Laden + 5 Wohnhäuser

export const GELAENDE = {
  land: { g: '.', rand: '#', baum: '#', deko: 'f' },
  kueste: { g: '-', rand: '~', baum: '#', deko: 'f' },
  fels: { g: '.', rand: '^', baum: '^', deko: 'f' },
  strom: { g: '.', rand: '#', baum: '#', deko: 'f' },
  wind: { g: '.', rand: '#', baum: '#', deko: 'f' },
  moor: { g: '"', rand: 't', baum: 't', deko: null },
  asche: { g: '.', rand: '^', baum: '^', deko: 'f' },
  frost: { g: 'i', rand: '^', baum: 't', deko: null },
  gipfel: { g: 'k', rand: '^', baum: 'q', deko: null },
};

/** Trainer-ID des i-ten Trainers eines Ortes. */
export const trainerId = (o, i) => `t_${o.id}_${i}`;

const d = (id, name, eltern, seite, thema, lv, arten, schild, extra = {}) => ({ typ: 'dorf', id, name, eltern, seite, thema, lv, arten, schild, ...extra });
const s = (id, name, eltern, seite, thema, lv, arten, schild, extra = {}) => ({ typ: 'stadt', id, name, eltern, seite, thema, lv, arten, schild, ...extra });

export const ORTE = [
  // ---- Dörfer ----
  d('birkenau', 'Birkenau', 'startdorf', 'n', 'land', 4, ['fluffo', 'laubi'], ['Birkenau', 'Hier wachsen die weißesten Birken weit und breit.']),
  d('wiesenrain', 'Wiesenrain', 'startdorf', 'w', 'land', 5, ['tropfi', 'fluffo'], ['Wiesenrain', 'Ein stilles Dorf mitten in Blumenwiesen.']),
  d('kleefeld', 'Kleefeld', 'route2', 'n', 'land', 8, ['ruedan', 'pieps'], ['Kleefeld', 'Vierblättrige Kleeblätter bringen Glück!']),
  d('muehlbach', 'Mühlbach', 'route2', 's', 'land', 9, ['kuhloss', 'zappel'], ['Mühlbach', 'Die alte Mühle klappert noch jeden Tag.']),
  d('glimmerrast', 'Glimmerrast', 'kristallstadt', 'w', 'fels', 7, ['kiesel', 'zappel'], ['Glimmerrast', 'Rastplatz für müde Kristallsucher.']),
  d('quarzdorf', 'Quarzdorf', 'kristallstadt', 'e', 'fels', 7, ['kiesel', 'ampero'], ['Quarzdorf', 'Aus unserem Steinbruch kommt der klarste Quarz.']),
  d('muschelweiler', 'Muschelweiler', 'salzbucht', 'w', 'kueste', 11, ['quallo', 'tropfi'], ['Muschelweiler', 'Fischerdorf mit Muscheln an jeder Tür.']),
  d('gischtwinkel', 'Gischtwinkel', 'salzbucht', 'e', 'kueste', 12, ['saegehai', 'quallo'], ['Gischtwinkel', 'Wenn die Wellen schlagen, spritzt es bis ins Dorf.']),
  d('funkenau', 'Funkenau', 'voltburg', 'n', 'strom', 17, ['zappel', 'funkwurm'], ['Funkenau', 'Hier knistert die Luft.']),
  d('kabelstein', 'Kabelstein', 'voltburg', 's', 'strom', 18, ['ampero', 'funkwurm'], ['Kabelstein', 'Dorf der Kabelleger und Tüftler.']),
  d('heidehof', 'Heidehof', 'route3', 'n', 'land', 18, ['rankviper', 'kuhloss'], ['Heidehof', 'Weite Heide, wenig Leute, viel Ruhe.']),
  d('eichenfurt', 'Eichenfurt', 'route3', 's', 'land', 19, ['ruedan', 'zangor'], ['Eichenfurt', 'Alte Eichen beschatten den Dorfplatz.']),
  d('schieferdorf', 'Schieferdorf', 'felsheim', 's', 'fels', 22, ['kiesel', 'klippkrab'], ['Schieferdorf', 'Die Dächer hier sind aus echtem Schiefer.']),
  d('erzgrund', 'Erzgrund', 'felsheim', 'n', 'fels', 22, ['zangor', 'brockus'], ['Erzgrund', 'Bergleute graben nach Erz und Geschichten.']),
  d('lerchenfeld', 'Lerchenfeld', 'route4', 'w', 'wind', 27, ['wolkina', 'pieps'], ['Lerchenfeld', 'Die Lerchen singen schon vor Sonnenaufgang.']),
  d('pfeifstein', 'Pfeifstein', 'route4', 'e', 'wind', 28, ['sturzaar', 'zangor'], ['Pfeifstein', 'Der Fels pfeift, wenn der Wind weht.']),
  d('boenhof', 'Böenhof', 'windkamm', 'n', 'wind', 30, ['kolibrix', 'wolkina'], ['Böenhof', 'Ein Gehöft im Dauerwind.']),
  d('segelruh', 'Segelruh', 'windkamm', 's', 'wind', 30, ['mondmotte', 'sturzaar'], ['Segelruh', 'Hier landen die Gleiter der Flugschule.']),
  d('schilfwerder', 'Schilfwerder', 'route5', 'n', 'moor', 34, ['moosling', 'tuempelo'], ['Schilfwerder', 'Dorf auf Pfählen im Schilf.']),
  d('torfhausen', 'Torfhausen', 'route5', 's', 'moor', 35, ['rankviper', 'schemi'], ['Torfhausen', 'Wo Torf gestochen wird, ist der Kamin nie kalt.']),
  d('kohlenau', 'Kohlenau', 'route6', 'w', 'asche', 41, ['zunderfux', 'zangor'], ['Kohlenau', 'Köhlerdorf unter dunklen Rauchfahnen.']),
  d('russbach', 'Rußbach', 'route6', 'e', 'asche', 42, ['glimmo', 'felsenscherer'], ['Rußbach', 'Der Bach ist grau, das Herz ist warm.']),
  d('schlackenhain', 'Schlackenhain', 'aschendorf', 'n', 'asche', 45, ['brandjaeger', 'funkwurm'], ['Schlackenhain', 'Schmiedevolk am Aschenhang.']),
  d('zunderheim', 'Zunderheim', 'aschendorf', 's', 'asche', 45, ['zunderfux', 'zapfstein'], ['Zunderheim', 'Hier wird noch mit Funken gekocht.']),
  d('raureifhof', 'Raureifhof', 'frostzinne', 'n', 'frost', 55, ['frostel', 'raureif'], ['Raureifhof', 'Auch im Sommer glitzert hier der Frost.']),
  d('eisbach', 'Eisbach', 'frostzinne', 's', 'frost', 56, ['eishai', 'gletscherrind'], ['Eisbach', 'Der Bach friert nie ganz zu, sagt man.']),
  d('ruinenrast', 'Ruinenrast', 'aeternum', 'n', 'gipfel', 60, ['seelenhirte', 'granitkoloss'], ['Ruinenrast', 'Rast zwischen alten Säulen.']),
  d('sternenruh', 'Sternenruh', 'nachtgipfel', 'n', 'gipfel', 62, ['nachtfang', 'schattenfalke'], ['Sternenruh', 'Der Himmel ist hier zum Greifen nah.']),
  d('floesserhafen', 'Flößerhafen', 'floszroute', 'n', 'kueste', 14, ['quallo', 'saegehai'], ['Flößerhafen', 'Von hier legen die Flöße ab.']),
  d('schilfbucht', 'Schilfbucht', 'floszroute', 's', 'kueste', 14, ['tropfi', 'ampero'], ['Schilfbucht', 'Ruhige Bucht für müde Flößer.']),

  // ---- Städte (mit Pflegehaus und Laden, aber ohne Arena) ----
  s('sonnental', 'Sonnental', 'route3', 'w', 'land', 18, ['ruedan', 'kuhloss', 'rankviper'], ['Sonnental', 'Handelsstadt im sonnigsten Tal.'],
    { texte: [['Auf dem Markt von Sonnental gibt es alles.', 'Nur keine Ruhe.']] }),
  s('muschelwall', 'Muschelwall', 'salzbucht', 'n', 'kueste', 12, ['quallo', 'saegehai', 'sturzaar'], ['Muschelwall', 'Hafenstadt mit der längsten Mole der Küste.'],
    { texte: [['Aus Muschelwall laufen die großen Schiffe aus.', 'Aber nur bei gutem Wetter.']] }),
  s('eisenau', 'Eisenau', 'felsheim', 'e', 'fels', 23, ['kiesel', 'zangor', 'klippkrab'], ['Eisenau', 'Bergbaustadt. Hier schlägt das Herz des Berges.'],
    { texte: [['In Eisenau wird Tag und Nacht gehämmert.', 'Man gewöhnt sich dran.']] }),
  s('hochwind', 'Hochwind', 'windkamm', 'w', 'wind', 31, ['wolkina', 'kolibrix', 'sturzaar'], ['Hochwind', 'Stadt der Windmühlen und Drachenflieger.'],
    { texte: [['In Hochwind steigt jeden Sonntag ein Drachenfest.', 'Bring deinen eigenen Drachen mit!']] }),
  s('schneeglanz', 'Schneeglanz', 'frostzinne', 'w', 'frost', 56, ['frostel', 'eishai', 'raureif'], ['Schneeglanz', 'Die weiße Stadt. Hier funkelt sogar die Luft.'],
    { texte: [['Schneeglanz leuchtet nachts wie ein Sternenbild.', 'Komm unbedingt im Dunkeln!']] }),
];
