// Dorfleben: Einwohner, die in den Orten und auf den Routen herumlaufen und etwas zu erzählen haben.
// Hier stehen nur Daten (Themen, Texte, Anzahl je Karte); die Plätze sucht src/world/leben.js.
// Jede Karte bekommt ihre Leute aus dem Thema (look = Aussehen aus LOOKS in src/world/draw.js).

export const THEMEN = {
  land: {
    looks: ['bauer', 'kind', 'gaertner', 'wanderer', 'dame'],
    texte: [
      ['Frisches Gras, gute Luft.', 'Ein Tag wie gemalt!'],
      ['Mein Monster liebt es, im Gras zu liegen.', 'Ich komme kaum noch nach Hause.'],
      ['Heute Nacht leuchten hier Glühwürmchen.', 'Schau mal nach der Dämmerung vorbei!'],
      ['Im hohen Gras raschelt es immer.', 'Ich gehe da nur mit vollem Team rein.'],
      ['Früher kannte hier jeder jeden.', 'Heute kommen ständig Reisende vorbei.'],
      ['Beeren wachsen an den Büschen.', 'Man darf pflücken, aber nur eine Handvoll!'],
      ['Meine Oma sagt: Wer läuft, sieht mehr.', 'Recht hat sie.'],
      ['Schmetterlinge tanzen über den Blumen.', 'Das beruhigt mich.'],
    ],
  },
  stadt: {
    looks: ['dame', 'gelehrte', 'baecker', 'kind', 'wanderer', 'schmied'],
    texte: [
      ['Hier ist immer was los!', 'Ich liebe den Trubel der Stadt.'],
      ['Der Bäcker an der Ecke macht die besten Brötchen.', 'Frag mich nicht, wie er das schafft.'],
      ['Trainer aus aller Welt kommen hierher.', 'Man hört jede Sprache.'],
      ['Mein Monster und ich drehen jeden Morgen eine Runde.', 'Das hält uns beide fit.'],
      ['Nachts sind die Straßen ganz still.', 'Dann hört man nur die Monster atmen.'],
      ['Hast du schon im Laden vorbeigeschaut?', 'Heilmittel sind nie verkehrt.'],
      ['Wer die Arena schaffen will, braucht Geduld.', 'Und gutes Training!'],
      ['Ich sammle Geschichten über Monster.', 'Erzähl mir deine, wenn du magst.'],
    ],
  },
  kueste: {
    looks: ['fischer', 'matrose', 'kind', 'dame', 'wanderer'],
    texte: [
      ['Das Meer ist heute ruhig.', 'Gutes Wetter zum Angeln!'],
      ['Salzige Luft macht hungrig.', 'Ich habe immer Fisch dabei.'],
      ['Meine Angelschnur ist vom letzten Fang noch nass.', 'Es war ein Riese, ehrlich!'],
      ['Wasser-Monster springen manchmal an der Mole.', 'Ein toller Anblick.'],
      ['Wenn die Möwen schreien, kommt ein Sturm.', 'Heute schreien sie nicht.'],
      ['Ein Floß trägt dich über das Wasser.', 'Aber nur, wenn du es dir verdient hast.'],
      ['Ich bin auf See geboren.', 'An Land wird mir schwindelig!'],
      ['Perlen findet man nur bei Ebbe.', 'Du musst früh aufstehen.'],
    ],
  },
  strom: {
    looks: ['schmied', 'gelehrte', 'kind', 'wanderer', 'baecker'],
    texte: [
      ['Hörst du das Summen?', 'Das Kraftwerk läuft auf Hochtouren.'],
      ['Meine Haare stehen schon den ganzen Tag zu Berge.', 'Hier ist die Luft geladen!'],
      ['Elektro-Monster laden sich am Kraftwerk auf.', 'Man sieht sie abends funkeln.'],
      ['Ohne Strom gäbe es kein Licht in Voltburg.', 'Und keinen Kaffee!'],
      ['Kleine Funken am Zaun sind harmlos.', 'Aber fass trotzdem nichts an.'],
      ['Wer hier wohnt, trägt Gummisohlen.', 'Sicher ist sicher.'],
    ],
  },
  fels: {
    looks: ['schmied', 'wanderer', 'kind', 'gelehrte', 'bauer'],
    texte: [
      ['Der Berg gibt, der Berg nimmt.', 'Vor allem Zeit.'],
      ['Im Bergwerk glitzert es.', 'Aber im Dunkeln ist es nicht ungefährlich.'],
      ['Gestein-Monster sind zäh.', 'Wie die Leute hier.'],
      ['Mein Vater war Bergmann, mein Großvater auch.', 'Ich bin lieber an der frischen Luft.'],
      ['Wenn es poltert, bleib ruhig stehen.', 'Meist ist es nur ein Steinschlag.'],
      ['Aus Felsheim kommt der beste Stein.', 'Frag den Steinhändler in Kristallstadt!'],
    ],
  },
  wind: {
    looks: ['wanderer', 'kind', 'dame', 'gaertner', 'fischer'],
    texte: [
      ['Der Wind erzählt Geschichten.', 'Du musst nur zuhören.'],
      ['Hier oben weht es immer.', 'Ich habe es aufgegeben, frisiert zu sein.'],
      ['Flug-Monster segeln über dem Kamm.', 'Manchmal darf man mitfliegen.'],
      ['Wenn der Wind dreht, fängt es an zu pfeifen.', 'Dann schließe ich lieber die Fenster.'],
      ['Mein Drachen hängt schon wieder im Baum.', 'Schon der dritte diesen Monat!'],
      ['Die Ruine im Berg ist uralt.', 'Keiner weiß, wer sie gebaut hat.'],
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
  },
  asche: {
    looks: ['schmied', 'wanderer', 'kind', 'bauer', 'dame'],
    texte: [
      ['Die Asche macht alles grau.', 'Aber die Wärme ist angenehm.'],
      ['Feuer-Monster fühlen sich hier wie zu Hause.', 'Und ich auch, ehrlich gesagt.'],
      ['Der Boden ist warm unter den Füßen.', 'Im Winter ein Segen!'],
      ['Mit Aschenschuhen kommst du über die Lava.', 'Ohne sie besser nicht.'],
      ['Bei uns brennt immer irgendwo ein Feuer.', 'Meist ein gewolltes.'],
      ['Meine Schmiede läuft das ganze Jahr.', 'Ich wünschte, ich hätte mal Ferien.'],
    ],
  },
  frost: {
    looks: ['wanderer', 'kind', 'dame', 'gelehrte', 'bauer'],
    texte: [
      ['Brr! Meine Nase ist ein Eiszapfen.', 'Ich komme nur wegen der Aussicht her.'],
      ['Schneeflocken fallen hier fast das ganze Jahr.', 'Ich habe mich dran gewöhnt.'],
      ['Eis-Monster tollen im Schnee.', 'Ein süßer Anblick, aber sie haben scharfe Zähne.'],
      ['Auf dem Eis rutscht man einfach weiter.', 'Plane lieber voraus!'],
      ['Heißer Tee ist hier Gold wert.', 'Ich teile gern, wenn du frierst.'],
      ['Die Zinne wirkt uralt.', 'Wer sie wohl gebaut hat?'],
    ],
  },
  gipfel: {
    looks: ['wanderer', 'gelehrte', 'dame'],
    texte: [
      ['Hier oben ist es still.', 'Man hört die Sterne fast singen.'],
      ['Ich bin hergekommen, um nachzudenken.', 'Es hilft wirklich.'],
      ['Der Gipfel ist nicht für jeden.', 'Aber wer ihn erreicht, versteht ihn.'],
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
  kristallstadt: { thema: 'stadt', anzahl: 6, extra: [['Kristallstadt: Stadt der Steine!', 'Der Steinhändler macht Monster stärker.']] },
  salzbucht: { thema: 'kueste', anzahl: 5 },
  floszroute: { thema: 'kueste', anzahl: 1 },
  voltburg: { thema: 'strom', anzahl: 6 },
  felsheim: { thema: 'fels', anzahl: 5 },
  windkamm: { thema: 'wind', anzahl: 5 },
  nebelmoor: { thema: 'moor', anzahl: 4 },
  aschendorf: { thema: 'asche', anzahl: 6 },
  perlinsel: { thema: 'kueste', anzahl: 5 },
  frostpfad: { thema: 'frost', anzahl: 2 },
  frostzinne: { thema: 'frost', anzahl: 4 },
  aeternum: { thema: 'stadt', anzahl: 8, extra: [['Aeternum, die ewige Stadt.', 'Hier endet jede Reise, oder beginnt eine neue.']] },
  nachtgipfel: { thema: 'gipfel', anzahl: 2 },
};
