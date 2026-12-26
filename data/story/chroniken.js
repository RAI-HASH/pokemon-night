// Chroniken: In jedem neuen Dorf und jeder neuen Stadt sitzt ein Chronist, der die Geschichte des Ortes erzählt.
// Die Kapitel schalten sich nacheinander frei (Regeln: src/systems/chronik/chronik.js):
//   Dorf:  Kapitel 1 sofort, Kapitel 2 nach den Aufgaben des Dorfes, Kapitel 3 nach dem Sieg über den Dorf-Trainer.
//   Stadt: Kapitel 1 sofort, 2 nach den Aufgaben der ersten Figur, 3 nach den Aufgaben der zweiten, 4 nach beiden Stadt-Trainern.
// Nach dem letzten Kapitel gibt es ein einmaliges Geschenk. "danach" sagt der Chronist, wenn Champion Aeon besiegt ist.
//
// Dorf:  [ortId, Name, [Kapitel 1, Kapitel 2, Kapitel 3], danach]      jedes Kapitel = Liste von Zeilen (je höchstens ca. 60 Zeichen)
// Stadt: [ortId, Name, [K1, K2, K3, K4], danach, [Wahrzeichen-Name, Text...]]

export const DORF_CHRONIK = [
  ['birkenau', 'Chronist Birk', [
    ['Birkenau ist so alt wie die erste weiße Birke.', 'Ein Wanderer pflanzte sie, als er sich verlaufen hatte.'],
    ['Einmal fraßen Monster fast alle Stämme kahl.', 'Das Dorf hielt zusammen und pflanzte neu, Baum für Baum.'],
    ['Die erste Birke steht noch. Sie ist hohl, ein Monster schläft darin.', 'Wir lassen es in Ruhe. Es hat sich die Ruhe verdient.'],
  ], ['Seit die Kristalle wieder singen, blühen die Birken im Herbst.', 'So etwas hat hier noch niemand gesehen.']],
  ['wiesenrain', 'Chronistin Wiese', [
    ['Wiesenrain hieß früher nur "der Rain", ein Feldweg.', 'Dann kamen Blumen, dann Bienen, dann das Dorf.'],
    ['Ein harter Winter ließ alles erfrieren.', 'Im Frühling kamen die Blumen zurück, als wäre nichts gewesen.'],
    ['Unser Geheimnis: Unter dem Dorfplatz liegt ein Samenspeicher.', 'Er stammt von den Gründern und ist bis heute voll.'],
  ], ['Die Wiesen leuchten jetzt auch nachts ein wenig.', 'Die Kinder nennen es Sternenstaub.']],
  ['kleefeld', 'Chronist Klee', [
    ['Kleefeld lebt vom Klee, das ist kein Witz.', 'Unsere Vorfahren verkauften Glück im Beutel.'],
    ['Ein Händler fand heraus, dass es gewöhnlicher Klee war.', 'Das Dorf lachte so laut, dass er blieb und heiratete.'],
    ['Der Händler und seine Frau gründeten die Kleefelder Schule.', 'Dort lernt man bis heute: Glück ist, was man draus macht.'],
  ], ['Heute kommen Reisende nur wegen des Klees.', 'Wir verkaufen ihn nicht mehr. Wir verschenken ihn.']],
  ['muehlbach', 'Chronist Mahl', [
    ['Der Mühlbach trieb die erste Mühle an, lange vor dem Dorf.', 'Der Müller baute sein Haus gleich daneben.'],
    ['Einmal blieb der Bach aus. Die Mühle stand ein ganzes Jahr.', 'Da halfen ihm die Monster beim Graben einer Umleitung.'],
    ['Seitdem darf kein Müller ein Monster wegschicken.', 'Das steht sogar im Dorfbuch, ganz vorn.'],
  ], ['Die Mühle mahlt jetzt auch nachts. Niemand weiß, wer sie anwirft.', 'Wir lassen einen Teller Mehl für den Helfer draußen stehen.']],
  ['glimmerrast', 'Chronist Glimm', [
    ['Glimmerrast war nur ein Rastplatz für Kristallsucher.', 'Wer müde war, schlief hier. Wer schlief, träumte von Gold.'],
    ['Einer träumte genau, wo ein Kristall lag, und fand ihn.', 'Seitdem schläft hier jeder gern, aber träumen kann nicht jeder.'],
    ['Der Traumkristall liegt im Gasthaus unterm Kopfkissen.', 'Er funkelt nur, wenn man ihn nicht anstarrt.'],
  ], ['Die Kristalle singen wieder. Seitdem träumt hier einfach jeder.', 'Das Gasthaus ist ausgebucht, jede Nacht.']],
  ['quarzdorf', 'Chronist Quarz', [
    ['Quarzdorf lebt vom Steinbruch am Nordhang.', 'Den klarsten Quarz sieht man dort schon von Weitem.'],
    ['Ein Steinschlag verschüttete einmal die Arbeiter.', 'Wilde Monster gruben sie aus. Seitdem sind sie Freunde.'],
    ['Der größte Quarz der Gegend ruht im Dorfbrunnen.', 'Das Wasser dort schmeckt nach Morgen. Probier es.'],
  ], ['Der Quarz leuchtet seit Neuestem von innen.', 'Die Kristalle sind wieder bei Kräften, sagen die Alten.']],
  ['muschelweiler', 'Chronistin Muschel', [
    ['Muschelweiler fing als Fischerlager an, drei Hütten am Strand.', 'Jede Hütte bekam eine Muschel über die Tür.'],
    ['Ein Sturm riss alle Hütten fort, nur die Muscheln blieben.', 'Die Fischer bauten neu und hängten sie wieder auf.'],
    ['Wer in einer Muschel Meeresrauschen hört, gehört zum Dorf.', 'Du darfst es gern versuchen, aber ehrlich sein!'],
  ], ['Die Muscheln rauschen jetzt auch in der Hand.', 'Zuhause im Dorf fühlt sich nun jeder, der sie hört.']],
  ['gischtwinkel', 'Chronist Gischt', [
    ['Gischtwinkel liegt im Windschatten einer Klippe.', 'Dort schlägt die Gischt hoch, bleibt aber trocken.'],
    ['Ein Fischer wurde von einer Welle verschluckt und kam zurück.', 'Er sagte nur: "Da unten ist es überraschend gemütlich."'],
    ['Seine Netze hängen noch im Dorfhaus.', 'Sie sind nie nass, so sehr es auch regnet.'],
  ], ['Die Wellen schlagen leiser, seit die Kristalle singen.', 'Das Wasser summt abends fast ein Lied.']],
  ['funkenau', 'Chronistin Funke', [
    ['Funkenau knistert, seit es Funkenau gibt.', 'Die Gründer hielten es für einen Streich der Natur.'],
    ['Ein Blitz teilte die Dorflinde in zwei Hälften.', 'Beide Hälften wuchsen weiter. Die Linde steht heute doppelt.'],
    ['Wer unter beiden Hälften steht, spürt ein Kribbeln.', 'Das ist der Strom des Landes, sagen die Alten.'],
  ], ['Das Kribbeln ist sanfter geworden, fast wie ein Streicheln.', 'Die Kristalle singen, und die Linde brummt mit.']],
  ['kabelstein', 'Chronist Kabel', [
    ['Kabelstein verlegte als erstes Dorf Leitungen durch die Berge.', 'Es dauerte zehn Jahre und kostete viele Nerven.'],
    ['Die Kabel gaben nie Strom, weil ein Fehler im Plan war.', 'Ein Kind fand ihn mit Kreide auf dem Dorfplatz.'],
    ['Das Kind ist heute die Dorfälteste und lacht darüber.', 'Ihre Kreidezeichnung ist noch zu sehen, unter Glas.'],
  ], ['Heute reicht der Strom bis nach Voltburg.', 'Wir sind stolz, dass es endlich einmal klappt.']],
  ['heidehof', 'Chronistin Heide', [
    ['Der Heidehof war ein einzelner Bauernhof auf offener Heide.', 'Ringsum wuchs nichts als Heidekraut.'],
    ['Die Familie nahm jeden Wanderer auf, daraus wurde ein Dorf.', 'Der Hofhund begrüßte die Gäste, er war der erste Dorfvorsteher.'],
    ['Sein Denkmal steht am Ortseingang, ein Stein mit Schnauze.', 'Wer ihn kraulen will, darf das. Es bringt Glück.'],
  ], ['Die Heide blüht jetzt zweimal im Jahr.', 'Der Hofhund hätte seine Freude gehabt.']],
  ['eichenfurt', 'Chronist Eiche', [
    ['Eichenfurt liegt an einer Furt, wo Eichen den Fluss säumen.', 'Wer hindurch wollte, musste die Eichen grüßen.'],
    ['Ein Gewitter fällte die älteste Eiche quer über den Fluss.', 'Daraus wurde die erste Brücke des Ortes.'],
    ['Die Brücke steht seit dreihundert Jahren.', 'Das Holz lebt noch. Im Frühling treibt sie Blätter.'],
  ], ['Die Brücke trägt neuerdings Eicheln. Mitten im Winter!', 'Die Kristalle sind schuld, sagen die Kinder.']],
  ['schieferdorf', 'Chronist Schiefer', [
    ['Schieferdorf wurde aus dem gebaut, was der Berg hergab.', 'Jedes Dach ist eine Wette gegen den Regen.'],
    ['Ein Dachdecker schrieb Geschichten in die Schieferplatten.', 'Wer aufs Dach sieht, liest die Dorfgeschichte.'],
    ['Die letzte Platte blieb leer, für die Zukunft.', 'Wir warten auf einen Anlass, der groß genug ist.'],
  ], ['Die letzte Platte ist beschrieben: "Die Nacht ist kein Feind."', 'Ein Reisender hat uns den Satz geschenkt.']],
  ['erzgrund', 'Chronistin Erz', [
    ['Erzgrund wuchs um den ersten Schacht herum.', 'Die Bergleute zogen Familien nach, das Dorf wuchs mit.'],
    ['Ein Einsturz schloss zwölf Männer ein.', 'Monster klopften drei Tage lang Zeichen, bis man sie fand.'],
    ['Jedes Jahr legen wir Erz an einen Stein im Wald.', 'Am Morgen ist es immer weg. Und jemand hat Beeren dagelassen.'],
  ], ['Neulich lag neben den Beeren ein glitzernder Kiesel.', 'Wir glauben, die Monster erzählen uns, dass sie uns mögen.']],
  ['lerchenfeld', 'Chronist Lerch', [
    ['Lerchenfeld hat mehr Lerchen als Einwohner.', 'Die Gründer zählten sie ein Jahr lang und gaben dann auf.'],
    ['Eine Dürre trieb die Lerchen fort, und das Dorf war still.', 'Es regnete erst wieder, als alle gemeinsam sangen.'],
    ['Seitdem singt das ganze Dorf jeden Morgen vor der Arbeit.', 'Es klingt schief, aber es wirkt.'],
  ], ['Neulich sang ein Fremder mit. Er traf jeden Ton.', 'Er hat sich als Rhea vorgestellt. Kennst du sie?']],
  ['pfeifstein', 'Chronistin Pfiff', [
    ['Der Pfeifstein ist ein Felsen mit Löchern, durch die der Wind singt.', 'Das Dorf baute sich in seinen Windschatten.'],
    ['Eine Kinderbande wollte die Löcher stopfen, damit es leise wird.', 'Es wurde so still, dass keiner schlafen konnte.'],
    ['Seitdem pfeift der Stein ungehindert.', 'Wer den Ton nicht mehr hört, weiß: Er ist zuhause.'],
  ], ['Der Stein pfeift jetzt eine Melodie, bei Westwind sogar zwei.', 'Wir haben ihr einen Namen gegeben: "Heimweg".']],
  ['boenhof', 'Chronist Böe', [
    ['Der Böenhof trotzt dem Wind seit Generationen.', 'Das Dach ist mit Steinen beschwert, die Tür mit Seilen gesichert.'],
    ['Einmal trug der Wind das ganze Heu zum Nachbarn.', 'Der Nachbar brachte es zurück und blieb zum Essen.'],
    ['Daraus wurde das Fest "Heureise", jedes Jahr im Herbst.', 'Wer sein Heu am weitesten fliegen sieht, gewinnt.'],
  ], ['Der Wind ist freundlicher geworden. Fast ein Windchen.', 'Wir feiern die Heureise trotzdem. Man muss nur pusten.']],
  ['segelruh', 'Chronistin Segel', [
    ['Segelruh war der erste Landeplatz der Gleiter vom Windkamm.', 'Hier hat man gelernt, dass Landen schwerer ist als Fliegen.'],
    ['Ein Gleiter stürzte einmal in den Dorfteich.', 'Der Pilot lachte, die Fische weniger.'],
    ['Sein Gleiter hängt jetzt am Gasthaus, als Wirtshausschild.', 'Er heißt "Zum Nassen Flügel". Das Bier ist trocken.'],
  ], ['Heute landen auch Monster hier, die selbst fliegen können.', 'Sie lassen sich von uns bewundern. Das ist ihr Eintritt.']],
  ['schilfwerder', 'Chronist Schilf', [
    ['Schilfwerder steht auf Pfählen, mitten im Moor.', 'Die Gründer flüchteten dorthin, weil dort niemand suchte.'],
    ['Ein Nebelmonat ließ die Hütten im Weiß verschwinden.', 'Man fand sich nur noch durchs Rufen.'],
    ['Aus dem Rufen wurde das Dorflied. Es hat keinen Text.', 'Nur ein langes "Hooo" und ein längeres "Hoooo".'],
  ], ['Neuerdings ruft das Moor zurück.', 'Ganz leise, aber jeder im Dorf hört es.']],
  ['torfhausen', 'Chronistin Torf', [
    ['Torfhausen wärmt sich am Torf, seit es das Dorf gibt.', 'Jeder Winter ist ein Rechenspiel: Reicht der Vorrat?'],
    ['Ein Winter dauerte acht Monate. Der Torf war nach fünf alle.', 'Die Monster brachten Reisig und bekamen dafür Suppe.'],
    ['Seitdem steht ein Topf vor jeder Tür, immer gefüllt.', 'Er gehört niemandem und jedem, der Hunger hat.'],
  ], ['Die Winter sind milder geworden. Der Topf wird trotzdem leer.', 'Es gibt eben viele Hungrige. Wir kochen gern.']],
  ['kohlenau', 'Chronist Kohl', [
    ['Kohlenau lebt von Köhlern, die im Wald Meiler brennen.', 'Der Rauch hängt wochenlang im Tal.'],
    ['Ein Meiler geriet einmal außer Kontrolle.', 'Die Feuer-Monster der Gegend löschten ihn, indem sie ihn fraßen.'],
    ['Seitdem bekommt jedes Feuer-Monster einen Platz am Dorfofen.', 'Es ist der beliebteste Platz des Dorfes.'],
  ], ['Der Rauch steigt jetzt gerade nach oben, wie an Fäden.', 'Das haben wir noch nie gesehen. Es ist schön.']],
  ['russbach', 'Chronistin Ruß', [
    ['Rußbach heißt so, weil der Bach früher schwarz war.', 'Die Kohlenwäsche am Oberlauf färbte ihn.'],
    ['Eine Waschfrau sagte: "Wasser reinigt sich selbst, man muss es nur lassen."', 'Man ließ es. Der Bach wurde grau, nie wieder schwarz.'],
    ['Das Grau ist unser Stolz. Es zeigt, dass man arbeiten kann und trotzdem lebt.', 'Auf der Dorfflagge ist ein grauer Streifen.'],
  ], ['Dieses Jahr hat der Bach einen Streifen Blau.', 'Wir sagen es keinem. Wir wollen es nicht verjagen.']],
  ['schlackenhain', 'Chronist Schlack', [
    ['Schlackenhain ist ein Schmiededorf, aufgebaut aus Abfall.', 'Aus Schlacke, Eisenresten und Dickköpfigkeit.'],
    ['Ein Schmied schmiedete ein Schwert, so scharf, dass es nichts mehr schnitt.', 'Er hängte es als Wetterfahne auf. Es zeigt nie Wind an.'],
    ['Es zeigt auf das, was man vergessen hat.', 'Das ist unbequem, aber nützlich.'],
  ], ['Gestern zeigte es auf mich. Ich hatte Geburtstag.', 'Ich hatte ihn vergessen. Das Ding ist unheimlich.']],
  ['zunderheim', 'Chronistin Zunder', [
    ['Zunderheim kochte immer mit Funken, nie mit Holz.', 'Das macht die Suppe etwas knisterig.'],
    ['Ein Funke sprang einmal auf das Dorfbuch über.', 'Die Hälfte der Chronik verbrannte. Ich schreibe sie neu.'],
    ['Deshalb ist meine Chronik voller Lücken.', 'Die Dorfkinder füllen sie mit Geschichten, die ich dann glaube.'],
  ], ['Die Lücken sind fast gefüllt. Dank dir und den Kindern.', 'Wahrheit ist, was am Feuer gut klingt.']],
  ['raureifhof', 'Chronist Reif', [
    ['Raureifhof erwacht jeden Morgen unter einer weißen Decke.', 'Auch im Sommer glitzert der Boden bis zehn Uhr.'],
    ['Ein Kaufmann wollte den Reif verkaufen, als Gewürz.', 'Es schmeckte nach nichts, aber alle schwärmten davon.'],
    ['Der Kaufmann war der erfolgreichste Betrüger der Gegend.', 'Er hat sich später entschuldigt und alles zurückgezahlt.'],
  ], ['Der Reif schmeckt jetzt tatsächlich nach etwas, nach Minze.', 'Der Kaufmann kam zurück und sagte "Ich wusste es!"']],
  ['eisbach', 'Chronistin Eis', [
    ['Der Eisbach friert nie ganz zu, das ist das Besondere.', 'Darunter fließt das Wasser, über dem Eis tanzen die Kinder.'],
    ['Einmal wollte jemand den Bach ganz einfrieren lassen.', 'Die Frost-Monster der Gegend lehnten höflich ab.'],
    ['Seitdem gilt: Frost-Monster dürfen im Dorf mitreden.', 'Sie sagen nichts, aber sie nicken, wenn es passt.'],
  ], ['Beim letzten Dorfrat nickten sie alle gleichzeitig.', 'Es war die einstimmigste Entscheidung aller Zeiten.']],
  ['ruinenrast', 'Chronist Säule', [
    ['Ruinenrast liegt zwischen den Säulen einer Stadt, die vor uns da war.', 'Niemand weiß, wie sie hieß.'],
    ['Wer die Säulen berührt, hört Stimmen, ganz leise.', 'Sie sagen Namen, immer neue Namen.'],
    ['Wir schreiben sie auf, jeden Tag einige.', 'Eines Tages finden wir den Namen der Stadt.'],
  ], ['Gestern hörte ich einen Namen, der mir bekannt vorkam.', 'Es war meiner. Ich weiß nicht, was ich davon halten soll.']],
  ['sternenruh', 'Chronistin Stern', [
    ['Sternenruh liegt so hoch, dass man die Sterne zählen kann.', 'Die Gründer haben es versucht und sind eingeschlafen.'],
    ['Seit Generationen führen wir ein Buch der Sternschnuppen.', 'Jeder Wunsch steht darin, mit Datum.'],
    ['Wünsche werden nur erfüllt, wenn man sie nicht verrät.', 'Deshalb ist das Buch zugeklebt. Wir lesen es nie.'],
  ], ['Heute fiel eine Sternschnuppe, die nie aufhörte zu fallen.', 'Ich habe nicht gewünscht. Ich wollte nur zusehen.']],
  ['floesserhafen', 'Chronist Floß', [
    ['Flößerhafen ist der Ort, wo man Flöße bindet und ablegt.', 'Die Stämme kommen den Fluss herunter, wir fangen sie ein.'],
    ['Ein Floß riss sich los und fuhr allein bis zur Salzbucht.', 'Es kam nach drei Wochen zurück, mit einem Monster als Kapitän.'],
    ['Das Monster blieb und arbeitet seitdem im Hafen.', 'Es bekommt den halben Lohn und den ganzen Respekt.'],
  ], ['Das Monster hat jetzt eine eigene Mütze.', 'Man munkelt, es sei der beste Flößer der Küste.']],
  ['schilfbucht', 'Chronistin Bucht', [
    ['Die Schilfbucht war einst ein Versteck für Schmuggler.', 'Heute versteckt sich hier niemand mehr, nur noch die Ruhe.'],
    ['Die Schmuggler hinterließen eine Truhe im Schilf.', 'Sie ist leer, nur ein Zettel liegt darin: "Danke fürs Schweigen."'],
    ['Wir haben den Zettel gerahmt und ihn nie weitergegeben.', 'So viel zum Thema Dorfgeheimnis.'],
  ], ['Heute lag ein neuer Zettel in der Truhe: "Die Zeiten sind besser."', 'Wir haben ihn dazugelegt, zum ersten.']],
];

export const STADT_CHRONIK = [
  ['sonnental', 'Stadtchronist Sunn', [
    ['Sonnental heißt so, weil hier selbst im Regen die Sonne scheint.', 'Das behauptet jeder Einwohner, und keiner lügt.'],
    ['Die Stadt wurde um einen Marktplatz gebaut, der nie schließt.', 'Händler wechseln sich ab, damit immer Licht brennt.'],
    ['Die Zunft kontrolliert die Preise und die Fairness.', 'Wer schummelt, muss einen Tag lang kostenlos Brötchen backen.'],
    ['Der größte Schatz der Stadt ist der Sonnenstein im Rathaus.', 'Er speichert Licht und gibt es nachts zurück.'],
  ], ['Der Sonnenstein glüht seit der Liga stärker.', 'Die Stadt hat nachts jetzt fast Tageslicht.'], ['Der Sonnenstein', 'Ein runder Stein, so groß wie ein Brotlaib.', 'Er speichert Sonnenlicht und glimmt nachts rötlich nach.']],
  ['muschelwall', 'Stadtchronistin Perle', [
    ['Muschelwall ist ein Wall aus Muscheln, hunderte Meter lang.', 'Er schützt den Hafen vor dem offenen Meer.'],
    ['Jede Familie legt zur Geburt eines Kindes eine Muschel hinein.', 'So wächst der Wall und mit ihm die Stadt.'],
    ['Die Perlentaucher sind die Stolzen der Stadt.', 'Ihre Perlen schmücken die Zunftketten der ganzen Küste.'],
    ['Die größte Perle liegt im Hafenbecken, tief unten.', 'Wer sie holt, darf sie behalten. Bisher hat es keiner gewagt.'],
  ], ['Die große Perle hat sich verschoben, ein Stück nach oben.', 'Wir wagen noch nicht, sie anzusehen.'], ['Der Muschelwall', 'Hunderte Muscheln, jede mit einem Namen.', 'Am Rand steht: "Wer Platz macht, wird nicht vergessen."']],
  ['eisenau', 'Stadtchronist Eisen', [
    ['Eisenau wurde auf dem ersten Erzfund gegründet.', 'Der Finder hieß Eisen und ließ sich nicht überreden, anders zu heißen.'],
    ['Die Stadt wuchs durch die Schmieden am Fluss.', 'Ihre Hammerschläge sind der Takt der Stadt.'],
    ['Es gibt eine Regel: Kein Hammerschlag nach Sonnenuntergang.', 'Die Stille nachts nennen die Eisenauer "den Atem".'],
    ['Der Atem ist heilig, deshalb schlafen hier alle sehr gut.', 'Wer ihn bricht, zahlt mit einer Runde Erzsuppe.'],
  ], ['In der Stille der Nacht hört man jetzt ein leises Klingen.', 'Es klingt wie ein Amboss im Berg. Wir lauschen.'], ['Der Erste Amboss', 'Ein schwarzer Klotz auf dem Marktplatz.', 'Er ist angeblich vom Himmel gefallen. Er ist warm.']],
  ['hochwind', 'Stadtchronistin Aufwind', [
    ['Hochwind klebt an einer Klippe, wo der Wind nie ruht.', 'Die Häuser stehen schief, aber sie stehen.'],
    ['Die Hochwinder bauen Drachen, nicht für den Spaß.', 'Sie melden mit ihnen, wenn Gäste kommen.'],
    ['Zum Drachenfest steigen hundert Drachen gleichzeitig.', 'Der Himmel wird bunt, und die Flug-Monster tanzen mit.'],
    ['Der älteste Drachen heißt Opa Wind und hängt im Rathaus.', 'Er hat noch nie verloren. Er wurde nur nie geflogen.'],
  ], ['Beim letzten Fest flog Opa Wind zum ersten Mal.', 'Er kam in einem Stück zurück, mit einem Monster im Schwanz.'], ['Opa Wind', 'Ein Drachen aus Pergament, so groß wie ein Haus.', 'Seine Schnur ist bis heute nicht gerissen.']],
  ['schneeglanz', 'Stadtchronist Glanz', [
    ['Schneeglanz funkelt auch im Dunkeln, vom Schnee.', 'Die Stadt wurde auf einem Gletscher gegründet.'],
    ['Die Einwohner bauen Häuser aus Eisblöcken und Glasdächern.', 'Von innen ist es überraschend warm.'],
    ['In der Stadtmitte steht ein Observatorium.', 'Die Sterngucker kennen jede Sternschnuppe beim Namen.'],
    ['Die größte Entdeckung: ein Stern, der sich nicht bewegt.', 'Er steht über dem Nachtgipfel. Seit jeher.']
  ], ['Der Stern über dem Nachtgipfel blinkt jetzt.', 'Zweimal kurz, einmal lang. Die Sterngucker rätseln.'], ['Das Observatorium', 'Ein Fernrohr, so lang wie ein Wal.', 'Auf der Linse steht: "Schau, wohin keiner schaut."']],
];
