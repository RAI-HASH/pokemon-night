// Nebenquests der neuen Dörfer und Städte (data/maps/orte.js). Hier stehen nur die Geschichten der Auftraggeber;
// aus jeder Zeile baut src/systems/quests/quests-orte.js die Aufgaben (Fangen, Beeren, Trainer, Team ...).
//
// Dorf:  [ortId, Name, look, Problem (erster Satz der Aufgabe), Nachher (Schlusssatz)]   -> eine Figur, zwei Aufgaben
// Stadt: [ortId, [Name, look, Problem, Nachher], [Name, look, Problem, Nachher]]        -> zwei Figuren, je drei Aufgaben

export const DORF_GEBER = [
  ['birkenau', 'Birgit', 'dame', 'Meine Birken verlieren ihre Rinde. Irgendetwas knabbert nachts an den Stämmen.', 'Die Birken tragen wieder weiße Rinde. Du bist unser Held!'],
  ['wiesenrain', 'Hugo', 'bauer', 'Auf unseren Wiesen sieht man kaum noch wilde Monster. Früher war hier immer was los.', 'Jetzt raschelt es wieder im Gras. Danke dir!'],
  ['kleefeld', 'Klara', 'gaertner', 'Ich suche seit Jahren ein vierblättriges Glück. Vielleicht hast du mehr davon als ich.', 'Das Glück bleibt bei dir, aber der Klee gehört mir. Abgemacht!'],
  ['muehlbach', 'Jost', 'bauer', 'Meine Mühle steht still und ich bin mit den Nerven am Ende.', 'Die Mühle klappert wieder. Mein Lieblingsgeräusch!'],
  ['glimmerrast', 'Anselm', 'gelehrte', 'Ich forsche an Kristallen, aber ich traue mich nicht ins Gestein.', 'Meine Notizen füllen sich dank dir. Ich werde berühmt!'],
  ['quarzdorf', 'Quirin', 'schmied', 'Im Steinbruch spukt es nachts. Meine Leute arbeiten nur noch tagsüber.', 'Im Steinbruch ist es still. Die Nachtschicht ist zurück!'],
  ['muschelweiler', 'Marta', 'dame', 'Die Muscheln am Strand werden weniger, und die Möwen lachen mich aus.', 'Die Muscheln glitzern wieder. Mir geht das Herz auf.'],
  ['gischtwinkel', 'Käpt\'n Brandt', 'matrose', 'Mein Boot liegt fest, weil die Gischt-Monster das Netz zerfetzt haben.', 'Das Netz ist geflickt, die Segel gesetzt. Allzeit gute Fahrt!'],
  ['funkenau', 'Finja', 'gelehrte', 'Meine Funkenmessgeräte spielen verrückt. Hier liegt etwas in der Luft.', 'Die Geräte zeigen wieder Normalwerte. Fast langweilig. Danke!'],
  ['kabelstein', 'Konrad', 'schmied', 'Wir legen neue Kabel, aber die Monster halten sie für Spielzeug.', 'Die Leitung steht. Heute Abend gibt es Licht im ganzen Dorf!'],
  ['heidehof', 'Henrike', 'gaertner', 'Die Heide blüht nur halb. Ich glaube, die Monster fehlen ihr.', 'Die Heide steht in voller Blüte. Dank dir!'],
  ['eichenfurt', 'Eberhard', 'bauer', 'Die alte Eiche am Dorfplatz wackelt. Irgendetwas wohnt in ihr.', 'Die Eiche steht wieder fest. Unser Dorf ist gerettet.'],
  ['schieferdorf', 'Schiefer-Sven', 'schmied', 'Mein Schieferdach hat Löcher. Die Monster hier sind zu übermütig.', 'Das Dach ist dicht. Ich lade dich auf einen Tee ein!'],
  ['erzgrund', 'Erna', 'dame', 'Mein Mann gräbt im Berg nach Erz und kommt nie pünktlich zum Essen.', 'Er kam heute pünktlich. Ein Wunder, und du bist schuld.'],
  ['lerchenfeld', 'Lena', 'wanderer', 'Die Lerchen singen nicht mehr. Sie haben Angst vor etwas.', 'Die Lerchen singen wieder, schon ab vier Uhr morgens!'],
  ['pfeifstein', 'Pit', 'wanderer', 'Der Fels pfeift immer lauter. Ich schlafe seit Tagen nicht.', 'Der Fels flüstert nur noch. Endlich Ruhe, danke!'],
  ['boenhof', 'Bärbel', 'bauer', 'Der Wind hat mir die Wäsche von der Leine geweht. Zum dritten Mal.', 'Die Wäsche ist trocken und bleibt es auch. Danke!'],
  ['segelruh', 'Silke', 'matrose', 'Unsere Gleiter liegen am Boden, weil frech gewordene Flug-Monster die Segel zerrupfen.', 'Die Gleiter fliegen wieder. Ich bin dir was schuldig!'],
  ['schilfwerder', 'Schilf-Willi', 'fischer', 'Mein Steg ist morsch und im Schilf raschelt es unheimlich.', 'Der Steg hält und das Schilf ist friedlich. Gute Arbeit!'],
  ['torfhausen', 'Torben', 'bauer', 'Das Torfstechen ist hart, wenn dir Monster die Schaufel klauen.', 'Die Schaufel ist wieder da. Heute wird gestochen!'],
  ['kohlenau', 'Kolja', 'schmied', 'Unser Meiler qualmt nicht mehr richtig. Das Holz ist feucht, und die Monster sind wild.', 'Der Meiler qualmt wie früher. Herrlich!'],
  ['russbach', 'Rosa', 'dame', 'Mein Waschtag ist ruiniert: Der Bach ist wieder grau.', 'Die Wäsche ist sauber. Nun ja, so sauber es hier geht.'],
  ['schlackenhain', 'Schlomo', 'schmied', 'Meine Esse ist kalt und ich habe keine Funken mehr im Haus.', 'Die Esse glüht. Ich schmiede dir bei Gelegenheit etwas!'],
  ['zunderheim', 'Zora', 'dame', 'Wir kochen noch mit Funken, aber seit Tagen zündet nichts mehr.', 'Es zündet wieder! Heute Abend gibt es Eintopf für alle.'],
  ['raureifhof', 'Reinhild', 'dame', 'Mein Raureif-Garten ist halb verdorrt. Etwas pickt an den Kristallen.', 'Der Garten glitzert wieder. Wie im Märchen!'],
  ['eisbach', 'Eike', 'fischer', 'Der Bach friert nie ganz zu, aber meine Angel schon. Sie klebt am Eis fest.', 'Die Angel ist frei und der Fang gut. Danke, Freund!'],
  ['ruinenrast', 'Rufus', 'gelehrte', 'Zwischen den Säulen hört man Flüstern. Ich möchte wissen, wer da spricht.', 'Jetzt kenne ich die Stimmen. Es sind die alten Wächter!'],
  ['sternenruh', 'Stella', 'wanderer', 'Seit Wochen fällt hier keine Sternschnuppe mehr. Das macht mich traurig.', 'Heute Nacht fiel wieder eine. Ich habe mir was gewünscht!'],
  ['floesserhafen', 'Flo', 'fischer', 'Mein Floß treibt ab, weil die Monster das Seil durchbeißen.', 'Das Floß liegt fest. Ich schulde dir eine Überfahrt!'],
  ['schilfbucht', 'Sanne', 'dame', 'Meine Bucht war immer ruhig, aber jetzt tobt es unter dem Schilf.', 'Die Bucht ist wieder still. Genau so mag ich sie.'],
];

export const STADT_GEBER = [
  ['sonnental',
    ['Händlerin Hedda', 'dame', 'Mein Marktstand läuft schlecht. Mir fehlen Kunden, die etwas erleben wollen.', 'Der Markt brummt wieder. Komm gern zum Einkaufen!'],
    ['Zunftmeister Ansgar', 'gelehrte', 'Sonnental braucht tüchtige Trainer. Zeig der Zunft, was du kannst.', 'Du hast der Zunft Ehre gemacht. Willkommen im Kreis der Besten.']],
  ['muschelwall',
    ['Hafenmeisterin Tove', 'matrose', 'Das Hafenbecken wird von frechen Monstern unsicher gemacht. Die Schiffe zögern.', 'Der Hafen ist sicher. Die Schiffe laufen aus!'],
    ['Perlentaucher Ole', 'fischer', 'Ich tauche nach Perlen, aber mir fehlen Hilfsmittel und ein starkes Team.', 'Meine Perlen funkeln. Und du bist ein Freund des Hafens.']],
  ['eisenau',
    ['Steiger Gunnar', 'schmied', 'Im Stollen herrscht Unruhe. Meine Männer brauchen jemanden, der sich auskennt.', 'Der Stollen ist wieder sicher. Glück auf!'],
    ['Erzhändlerin Mathilde', 'dame', 'Ich handle mit Erz und Raritäten, und manchmal mit Monster-Gerüchten.', 'Dank dir weiß ganz Eisenau, wer hier hilft.']],
  ['hochwind',
    ['Mühlenmeister Wendel', 'bauer', 'Die Windmühlen drehen sich, aber das Mehl wird knapp. Frech gewordene Monster stehlen die Säcke.', 'Die Mühlen mahlen, die Bäcker backen. Hochwind dankt!'],
    ['Drachenmeisterin Ilka', 'wanderer', 'Nächste Woche ist unser Drachenfest, und mein Team ist noch lange nicht fit.', 'Das Fest wird legendär. Du bist Ehrengast!']],
  ['schneeglanz',
    ['Eiskönigin Frauke', 'dame', 'Schneeglanz funkelt, aber die Wege sind vereist und die Monster sind nervös.', 'Die Wege sind frei und die Stadt leuchtet. Danke!'],
    ['Sterngucker Mats', 'gelehrte', 'Ich zähle Sterne, aber ich komme nicht weit, wenn mir ständig Monster ins Fernrohr schauen.', 'Heute Nacht zähle ich bis hundert. Dank dir!']],
];
