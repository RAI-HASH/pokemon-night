// Dorfleben: Einwohner, die in den Orten und auf den Routen herumlaufen und etwas zu erzählen haben.
// Hier stehen nur Daten (Themen, Texte, Anzahl je Karte); die Plätze sucht src/world/leben.js.
// Jede Karte bekommt ihre Leute aus dem Thema (look = Aussehen aus LOOKS in src/world/draw.js).

export const THEMEN = {
  land: {
    looks: ['bauer', 'kind', 'gaertner', 'wanderer', 'dame'],
    texte: [
      ['Frisches Gras, gute Luft.', 'Ein Tag wie gemalt!'],
      ['Mein Hund liegt am liebsten im Gras.', 'Ich bekomme ihn kaum noch nach Hause.'],
      ['Heute Nacht leuchten hier Glühwürmchen.', 'Schau mal nach der Dämmerung vorbei!'],
      ['Im hohen Gras draußen raschelt es immer.', 'Ich gehe da nur mit einem guten Schwert hin.'],
      ['Früher kannte hier jeder jeden.', 'Heute kommen ständig Reisende vorbei.'],
      ['Heilkräuter wachsen an den Büschen.', 'Man darf pflücken, aber nur eine Handvoll!'],
      ['Meine Oma sagt: Wer läuft, sieht mehr.', 'Recht hat sie.'],
      ['Schmetterlinge tanzen über den Blumen.', 'Das beruhigt mich.'],
    ],
    nacht: [
      ["Nachts ist es hier so still, dass man Gras wachsen hört.", "Ich sitze noch ein bisschen draußen."],
      ["Die Glühwürmchen tanzen um meine Katze.", "Sie schläft dabei fast ein."],
      ["Ich kann nicht schlafen, die Sterne sind zu schön.", "Schau, da: eine Sternschnuppe!"],
      ["Im hohen Gras raschelt es nachts doppelt so laut.", "Ich bleibe lieber auf dem Weg."],
    ],
  },
  stadt: {
    looks: ['dame', 'gelehrte', 'baecker', 'kind', 'wanderer', 'schmied'],
    texte: [
      ['Hier ist immer was los!', 'Ich liebe den Trubel der Stadt.'],
      ['Der Bäcker an der Ecke macht die besten Brötchen.', 'Frag mich nicht, wie er das schafft.'],
      ['Reisende aus aller Welt kommen hierher.', 'Man hört jede Sprache.'],
      ['Mein Hund und ich drehen jeden Morgen eine Runde.', 'Das hält uns beide fit.'],
      ['Nachts sind die Straßen ganz still.', 'Dann hört man nur den Wind in den Gassen.'],
      ['Hast du schon im Laden vorbeigeschaut?', 'Heilmittel sind nie verkehrt.'],
      ['Wer gegen die Nacht bestehen will, braucht Geduld.', 'Und eine gute Klinge!'],
      ['Ich sammle Geschichten über die alten Zeiten.', 'Erzähl mir deine, wenn du magst.'],
    ],
    nacht: [
      ["Nachts gehört die Stadt den Eulen und den Bäckern.", "Das Brot duftet schon bis hierher."],
      ["Die Laternen sind mein liebstes Licht.", "Sie brennen, bis die Sonne übernimmt."],
      ["Noch nicht müde? Dann sieh dir die Sterne über dem Marktplatz an.", "Sie sind hier besonders klar."],
      ["Nachts flüstern die Toten im Wind.", "Ich habe es gehört. Ehrlich!"],
    ],
  },
  kueste: {
    looks: ['fischer', 'matrose', 'kind', 'dame', 'wanderer'],
    texte: [
      ['Das Meer ist heute ruhig.', 'Gutes Wetter zum Angeln!'],
      ['Salzige Luft macht hungrig.', 'Ich habe immer Fisch dabei.'],
      ['Meine Angelschnur ist vom letzten Fang noch nass.', 'Es war ein Riese, ehrlich!'],
      ['Robben springen manchmal an der Mole.', 'Ein toller Anblick.'],
      ['Wenn die Möwen schreien, kommt ein Sturm.', 'Heute schreien sie nicht.'],
      ['Ein Floß trägt dich über das Wasser.', 'Aber nur, wenn du es dir verdient hast.'],
      ['Ich bin auf See geboren.', 'An Land wird mir schwindelig!'],
      ['Perlen findet man nur bei Ebbe.', 'Du musst früh aufstehen.'],
    ],
    nacht: [
      ["Nachts leuchtet das Meer manchmal blau.", "Niemand weiß genau, warum."],
      ["Die Fischer sind schon vor Mitternacht draußen.", "Beim Mond beißen sie besser."],
      ["Ich höre die Wellen und die Gedanken werden leise.", "Das ist mein liebster Teil des Tages."],
      ["Nachts sieht man die Leuchtfeuer der anderen Orte.", "Man ist nie ganz allein."],
    ],
  },
  strom: {
    looks: ['schmied', 'gelehrte', 'kind', 'wanderer', 'baecker'],
    texte: [
      ['Hörst du das Summen?', 'Das Kraftwerk läuft auf Hochtouren.'],
      ['Meine Haare stehen schon den ganzen Tag zu Berge.', 'Hier ist die Luft geladen!'],
      ['Bei Gewitter knistert die Luft hier.', 'Man sieht abends Funken über den Dächern.'],
      ['Ohne Strom gäbe es kein Licht in Voltburg.', 'Und keinen Kaffee!'],
      ['Kleine Funken am Zaun sind harmlos.', 'Aber fass trotzdem nichts an.'],
      ['Wer hier wohnt, trägt Gummisohlen.', 'Sicher ist sicher.'],
    ],
    nacht: [
      ["Nachts knistert es noch stärker in der Luft.", "Meine Haare stehen zu Berge."],
      ["Alle Kabel summen ein leises Lied.", "Hörst du es? Ganz tief."],
      ["Die Funken tanzen nachts wie Glühwürmchen.", "Aber sie beißen."],
      ["Gute Nacht? Ich schlafe seit Jahren nicht.", "Der Strom hält mich wach."],
    ],
  },
  fels: {
    looks: ['schmied', 'wanderer', 'kind', 'gelehrte', 'bauer'],
    texte: [
      ['Der Berg gibt, der Berg nimmt.', 'Vor allem Zeit.'],
      ['Im Bergwerk glitzert es.', 'Aber im Dunkeln ist es nicht ungefährlich.'],
      ['Der Fels hier ist zäh.', 'Wie die Leute hier.'],
      ['Mein Vater war Bergmann, mein Großvater auch.', 'Ich bin lieber an der frischen Luft.'],
      ['Wenn es poltert, bleib ruhig stehen.', 'Meist ist es nur ein Steinschlag.'],
      ['Aus Felsheim kommt der beste Stein.', 'Frag den Juwelier in Kristallstadt!'],
    ],
    nacht: [
      ["Nachts glitzert der Fels im Mondlicht.", "Als hätte jemand Sterne hineingestreut."],
      ["Im Gestein klopft es manchmal leise.", "Die Alten sagen, das sind die Zwerge in der Tiefe."],
      ["Der Berg ist nachts ein anderer.", "Größer, kälter, ehrlicher."],
      ["Ich schlafe bei offenem Fenster.", "Der Fels flüstert mich in den Schlaf."],
    ],
  },
  wind: {
    looks: ['wanderer', 'kind', 'dame', 'gaertner', 'fischer'],
    texte: [
      ['Der Wind erzählt Geschichten.', 'Du musst nur zuhören.'],
      ['Hier oben weht es immer.', 'Ich habe es aufgegeben, frisiert zu sein.'],
      ['Adler segeln über dem Kamm.', 'Man sieht sie stundenlang kreisen.'],
      ['Wenn der Wind dreht, fängt es an zu pfeifen.', 'Dann schließe ich lieber die Fenster.'],
      ['Mein Drachen hängt schon wieder im Baum.', 'Schon der dritte diesen Monat!'],
      ['Die Ruine im Berg ist uralt.', 'Keiner weiß, wer sie gebaut hat.'],
    ],
    nacht: [
      ["Nachts ist der Wind sanfter.", "Wie ein Kind, das müde wird."],
      ["Die Sterne wirken im Wind näher.", "Ich könnte sie fast pflücken."],
      ["Wer nachts fliegt, sieht die ganze Welt schlafen.", "Es ist ein schönes Bild."],
      ["Der Wind singt nachts leiser, aber tiefer.", "Man muss still sein, um es zu hören."],
    ],
  },
  moor: {
    looks: ['wanderer', 'fischer', 'gelehrte', 'kind', 'gaertner'],
    texte: [
      ['Bleib auf den Stegen.', 'Das Moor holt sich, was ihm gehört.'],
      ['Nachts huschen Lichter durch den Nebel.', 'Ich habe aufgehört, sie zu zählen.'],
      ['Geister sind nicht böse.', 'Nur ein bisschen einsam.'],
      ['Der Nebel hier ist so dicht, dass man sich verläuft.', 'Selbst auf bekannten Wegen!'],
      ['Moos wächst hier auf jedem Stein.', 'Sogar auf meinem Hut.'],
      ['Frag den Turmwächter nach dem Siegel.', 'Er ist freundlicher, als er aussieht.'],
    ],
    nacht: [
      ["Nachts steigen Irrlichter aus dem Moor.", "Folge ihnen nie, auch wenn sie schön sind."],
      ["Der Nebel wird nachts dicker.", "Ich finde den Heimweg nur mit Rufen."],
      ["Im Schilf quakt und knistert es.", "Das Moor schläft nie ganz."],
      ["Nachts ist das Moor zauberhaft und gefährlich.", "Meistens beides auf einmal."],
    ],
  },
  asche: {
    looks: ['schmied', 'wanderer', 'kind', 'bauer', 'dame'],
    texte: [
      ['Die Asche macht alles grau.', 'Aber die Wärme ist angenehm.'],
      ['Salamander fühlen sich hier wie zu Hause.', 'Und ich auch, ehrlich gesagt.'],
      ['Der Boden ist warm unter den Füßen.', 'Im Winter ein Segen!'],
      ['Mit Aschenschuhen kommst du über die Lava.', 'Ohne sie besser nicht.'],
      ['Bei uns brennt immer irgendwo ein Feuer.', 'Meist ein gewolltes.'],
      ['Meine Schmiede läuft das ganze Jahr.', 'Ich wünschte, ich hätte mal Ferien.'],
    ],
    nacht: [
      ["Nachts sieht man die Glut in den Hängen.", "Wie rote Augen, die blinzeln."],
      ["Die Esse glüht auch nachts.", "Heiß und tröstlich zugleich."],
      ["In der Dunkelheit ist die Asche warm unter den Füßen.", "Man vergisst fast, dass es Nacht ist."],
      ["Die Funken steigen höher, wenn es dunkel ist.", "Man könnte glauben, sie wollen zu den Sternen."],
    ],
  },
  frost: {
    looks: ['wanderer', 'kind', 'dame', 'gelehrte', 'bauer'],
    texte: [
      ['Brr! Meine Nase ist ein Eiszapfen.', 'Ich komme nur wegen der Aussicht her.'],
      ['Schneeflocken fallen hier fast das ganze Jahr.', 'Ich habe mich dran gewöhnt.'],
      ['Schneefüchse tollen im Schnee.', 'Ein süßer Anblick, aber sie haben scharfe Zähne.'],
      ['Auf dem Eis rutscht man einfach weiter.', 'Plane lieber voraus!'],
      ['Heißer Tee ist hier Gold wert.', 'Ich teile gern, wenn du frierst.'],
      ['Die Zinne wirkt uralt.', 'Wer sie wohl gebaut hat?'],
    ],
    nacht: [
      ["Nachts funkelt der Schnee wie Zucker.", "Aber er ist kälter als Zucker."],
      ["Die Sterne sind hier eiskalt und klar.", "Ich zähle sie mit klammen Fingern."],
      ["Nachts knirscht der Frost laut unter den Schuhen.", "Man kann sich nicht anschleichen."],
      ["Mein Hund wärmt mich nachts besser als jede Decke.", "Ich würde ihn nie hergeben."],
    ],
  },
  gipfel: {
    looks: ['wanderer', 'gelehrte', 'dame'],
    texte: [
      ['Hier oben ist es still.', 'Man hört die Sterne fast singen.'],
      ['Ich bin hergekommen, um nachzudenken.', 'Es hilft wirklich.'],
      ['Der Gipfel ist nicht für jeden.', 'Aber wer ihn erreicht, versteht ihn.'],
      ['Zwischen den Säulen wohnte einmal eine ganze Stadt.', 'Heute wohnen nur noch Erinnerungen hier.'],
    ],
    nacht: [
      ["Nachts ist es hier oben, als gehörte man zu den Sternen.", "Das macht mich ganz still."],
      ["Die Ruinen flüstern nachts lauter.", "Ich verstehe ein paar Wörter."],
      ["Wenn der Mond aufgeht, sieht man weit.", "Bis zu den Lichtern der anderen Orte."],
      ["Es heißt, nachts erinnert sich der Berg.", "An alles, was er je gesehen hat."],
    ],
  },
};

// Welche Karte welches Thema hat und wie viele Einwohner sie bekommt (anzahl). "extra" sind zusätzliche Texte nur für diesen Ort.
export const KARTEN = {
  startdorf: { thema: 'land', anzahl: 4, extra: [['Willkommen in unserem kleinen Dorf!', 'Hier fängt jede Reise an.']] },
  route2: { thema: 'land', anzahl: 2 },
  route3: { thema: 'land', anzahl: 2 },
  route4: { thema: 'land', anzahl: 2 },
  route5: { thema: 'land', anzahl: 2 },
  route6: { thema: 'land', anzahl: 2 },
  fluesterwald: { thema: 'moor', anzahl: 2 },
  kristallstadt: { thema: 'stadt', anzahl: 6, extra: [['Kristallstadt: Stadt der Steine!', 'Beim Juwelier funkeln die Edelsteine.']] },
  salzbucht: { thema: 'kueste', anzahl: 5 },
  floszroute: { thema: 'kueste', anzahl: 1 },
  voltburg: { thema: 'strom', anzahl: 8 },
  felsheim: { thema: 'fels', anzahl: 5 },
  windkamm: { thema: 'wind', anzahl: 7 },
  nebelmoor: { thema: 'moor', anzahl: 7 },
  aschendorf: { thema: 'asche', anzahl: 8 },
  perlinsel: { thema: 'kueste', anzahl: 8 },
  frostpfad: { thema: 'frost', anzahl: 2 },
  frostzinne: { thema: 'frost', anzahl: 6 },
  aeternum: { thema: 'stadt', anzahl: 8, extra: [['Aeternum, die ewige Stadt.', 'Hier endet jede Reise, oder beginnt eine neue.']] },
  nachtgipfel: { thema: 'gipfel', anzahl: 2 },
};

// Leute bei der Arbeit (Bilder: src/world/taetigkeit.js, Plätze: src/world/leben.js belebe).
// Sie stehen an ihrem Platz und tun etwas: fegen, Holz hacken, angeln (nur am Ufer), Kinder spielen Fangen, Musik, Ausrufer.
// nurStadt: nur in großen Orten (ab 8 Türen). Anzahl je Ort: TAETIG_ANZAHL.
export const TAETIGKEITEN = {
  fegen: { looks: ['dame', 'bauer', 'baecker'], texte: [['Staub, überall Staub!', 'Nach dem Fegen ist vor dem Fegen.'], ['Vor der eigenen Tür kehren, sagt man.', 'Ich kehre gleich die ganze Gasse.']] },
  holz: { looks: ['bauer', 'schmied', 'wanderer'], texte: [['Der Winter kommt bestimmt.', 'Wer jetzt hackt, friert später nicht.'], ['Zack! Und noch einer.', 'Halt lieber Abstand, Späne fliegen weit.']] },
  angeln: { looks: ['wanderer', 'bauer', 'kind'], wasser: true, texte: [['Pssst! Du verscheuchst die Fische.', 'Heute beißt noch keiner.'], ['Gestern hatte ich einen so großen!', 'Na gut, so groß.']] },
  fangen: { looks: ['kind'], texte: [['Fang mich doch!', 'Du kriegst mich nie!'], ['Wir spielen Fangen!', 'Wer verliert, muss die Nachtwache nachmachen.']] },
  musik: { looks: ['wanderer', 'gelehrte'], nurStadt: true, texte: [['Ein Lied für eine Münze?', 'Ach, für dich spiel ich umsonst.'], ['Ich singe von der Nacht der Knochen.', 'Die Leute wollen trotzdem tanzen.']] },
  ausrufer: { looks: ['baecker', 'dame'], nurStadt: true, texte: [['Hört, hört! Frische Ware am Markt!', 'Wer zuerst kommt, kauft zuerst!'], ['Neuigkeiten aus dem ganzen Land!', 'Die Straßen sind nachts gefährlich, bleibt auf den Wegen!']] },
};
export const TAETIG_ANZAHL = { stadt: 5, dorf: 2 };
/** Mehr Einwohner in großen Orten (ab 8 Türen): so viele kommen zu den Leuten aus KARTEN / map.leben dazu. */
export const STADT_TRUBEL = 4;
