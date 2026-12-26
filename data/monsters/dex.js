// Pokédex-Einträge. Jedes Monster hat:
//   kategorie  kurzer Beiname ("Haselnuss-Monster")      hoehe in Metern, gewicht in Kilogramm
//   text       Beschreibung für den Pokédex (zwei kurze Sätze)
//   grund      WARUM es so aussieht: der Gedanke hinter dem Design (kommt in den Pokédex und in die Doku)
// Regel: Kein Monster wird nur "anders eingefärbt". Zuerst kommt die Idee (Vorbild in der Natur,
// Lebensraum, Geschichte), dann die Silhouette. Ein Test prüft, dass keiner dieser Einträge fehlt.

export const DEX = {
  // ---------- die ersten vier ----------
  glimmo: {
    kategorie: 'Funken-Monster', hoehe: 0.6, gewicht: 8.5,
    text: 'Die Flamme an seinem Schweif brennt hell, solange es gesund ist. Im Regen kuschelt es sich eng an seinen Trainer.',
    grund: 'Es ist ein Lagerfeuer-Funke mit Ohren: Reisende wärmten sich nachts an ihm, darum ist der Körper rund, warm orange und die Flamme groß.',
  },
  tropfi: {
    kategorie: 'Tropfen-Monster', hoehe: 0.7, gewicht: 9.2,
    text: 'Der Kristall auf seinem Kopf ist ein erstarrter Tautropfen. Bei Hitze schmilzt er und kühlt das Monster.',
    grund: 'Seine Form ist ein fallender Tropfen: spitzer Scheitel, runder Bauch. Die Flossen sind die Spritzer, die beim Aufprall entstehen.',
  },
  laubi: {
    kategorie: 'Knospen-Monster', hoehe: 0.7, gewicht: 7.8,
    text: 'Die Blätter auf seinem Kopf drehen sich zum Licht. Auf Wiesen tankt es Sonne und wird dabei ganz ruhig.',
    grund: 'Es schlüpft im Frühling aus einer Knospe, deshalb hat es die Farben junger Blätter und einen runden, weichen Knospen-Körper.',
  },
  fluffo: {
    kategorie: 'Lausch-Monster', hoehe: 0.5, gewicht: 5.0,
    text: 'Mit den langen Ohren hört es Schritte schon von weitem. Wird es überrascht, versteckt es sich in seinem eigenen Fell.',
    grund: 'Ein Wesen, das kaum kämpft, braucht gute Ohren und weiches Fell zum Verstecken. Die kleinen Zähne sind sein einziger Trick.',
  },

  // ---------- die zweite Runde ----------
  zappel: {
    kategorie: 'Funken-Marder', hoehe: 0.4, gewicht: 3.2,
    text: 'Es flitzt so schnell, dass die Luft um es knistert. Sein Schweif speichert Strom für den nächsten Sprint.',
    grund: 'Der Blitz-Schweif ist ein erstarrter Blitz: Zappel wurde in einer Gewitternacht geboren und hat ihn behalten.',
  },
  ampero: {
    kategorie: 'Pfützen-Frosch', hoehe: 0.5, gewicht: 6.4,
    text: 'Nach Gewittern sitzt es in Pfützen und lässt die Kugeln auf den Antennen knistern. Es sammelt so Spannung.',
    grund: 'Die Antennen-Kugeln wirken wie ein Blitzableiter. Der Körper ist ein Frosch, weil Wasser den Strom besonders gut leitet.',
  },
  kiesel: {
    kategorie: 'Kiesel-Monster', hoehe: 0.6, gewicht: 14.0,
    text: 'Im Winter rollt es sich wie ein Stein zusammen und schläft. Die orangen Kristalle wachsen mit jedem Jahr.',
    grund: 'Es sieht aus wie ein runder Bachkiesel mit Ohren: Genau solche Steine wärmen sich im Sommer auf und halten die Wärme bis in die Nacht.',
  },
  brockus: {
    kategorie: 'Geröll-Monster', hoehe: 1.3, gewicht: 96.0,
    text: 'Sein Körper besteht aus aufeinandergeschichteten Felsplatten. Wer an ihm vorbeigeht, hält es meist für eine Mauer.',
    grund: 'Ein Geröllhaufen, der sich über Jahrhunderte zusammenschob: Die Platten sind Schichten, die türkisen Kristalle wachsen dort, wo Blitze einschlugen.',
  },
  pieps: {
    kategorie: 'Küken-Monster', hoehe: 0.4, gewicht: 2.6,
    text: 'Es kann noch nicht hoch fliegen und segelt lieber von Ästen herunter. Laut piepsend übt es jeden Tag weiter.',
    grund: 'Ein rundes Küken mit Himmelsfarben: Das Blau erinnert es daran, wohin es einmal fliegen will. Die Flügel sind noch zu klein.',
  },
  wolkina: {
    kategorie: 'Dunst-Monster', hoehe: 0.5, gewicht: 0.9,
    text: 'Sein Fell ist so leicht wie Morgennebel. Wer es streicheln will, greift oft kurz ins Leere.',
    grund: 'Es entsteht aus Morgennebel, der an kalten Kristallen gefriert. Deshalb: weiß, weich, mit Eisflügeln wie Reif an einem Fensterglas.',
  },
  schemi: {
    kategorie: 'Dachboden-Monster', hoehe: 0.5, gewicht: 4.1,
    text: 'Tagsüber hängt es still in dunklen Ecken. Nur die gelben Augen verraten, dass es einen beobachtet.',
    grund: 'Es lebt in Schatten, darum ist es violett wie die Dämmerung. Die einzigen hellen Stellen sind die Augen: Mehr will es nicht zeigen.',
  },
  nebuli: {
    kategorie: 'Irrlicht-Monster', hoehe: 0.8, gewicht: 2.2,
    text: 'Mit dem Licht auf seiner Antenne lockt es Wanderer in den Nebel. Meistens will es nur Gesellschaft.',
    grund: 'Es ist dem Irrlicht nachempfunden: ein dunkles Wesen mit einer einzigen leuchtenden Kugel, die den Weg verspricht und doch im Kreis führt.',
  },
  moosling: {
    kategorie: 'Pilz-Monster', hoehe: 0.5, gewicht: 3.5,
    text: 'Der Hut auf seinem Kopf ist ein echter Pilz. Er verfärbt sich, wenn sich das Wetter ändert.',
    grund: 'Ein Pilz braucht Feuchtigkeit und Schatten: Moosling wächst im Wald mit, trägt den Hut als Schirm und ist deshalb so gemütlich und langsam.',
  },
  quallo: {
    kategorie: 'Schweb-Monster', hoehe: 0.9, gewicht: 1.4,
    text: 'Es treibt wie eine Qualle durch die Luft. Seine Fangarme sind weich und ungefährlich.',
    grund: 'Eine Qualle, die vom Meer in den Himmel gestiegen ist: Der Schirm ist mit Wasserdampf gefüllt, daher schwebt sie und ist rosa wie ein Sonnenuntergang.',
  },

  // ---------- die zwölf Natur-Monster ----------
  haselmon: {
    kategorie: 'Haselnuss-Monster', hoehe: 0.5, gewicht: 4.8,
    text: 'Es fällt im Herbst von den Bäumen und rollt unter das Laub. Dort schläft es, bis der Frühling kommt.',
    grund: 'Eine Haselnuss, die nach dem Herunterfallen zum Leben erwachte: Die geschuppte Kappe schützt wie die echte Nusshülle, die Spitze unten ist die Nussspitze.',
  },
  funkwurm: {
    kategorie: 'Glühraupe', hoehe: 0.6, gewicht: 2.9,
    text: 'Nachts leuchtet sein Hinterteil wie eine kleine Laterne. Verirrte Tiere folgen dem Licht nach Hause.',
    grund: 'Ein Glühwürmchen in der Raupenform: Das leuchtende Hinterteil ist sein Erkennungszeichen, der Körper ist dunkelviolett, damit das Licht besser strahlt.',
  },
  tuempelo: {
    kategorie: 'Teich-Schnecke', hoehe: 0.4, gewicht: 6.0,
    text: 'Auf seinem Haus wächst eine Seerose. Wenn es regnet, sammelt sich Wasser in den Windungen und es trinkt davon.',
    grund: 'Eine Schnecke, die am Teichufer lebt: Das Haus fängt Regen, darauf wächst eine Seerose wie auf einem kleinen Teich. Die Fühler sind kurze Halme.',
  },
  klippkrab: {
    kategorie: 'Felsen-Krabbe', hoehe: 0.5, gewicht: 22.0,
    text: 'Es klopft mit den Scheren an Steine und hört, ob darunter Beute sitzt. Seine Muscheln am Panzer sind Narben von Wellen.',
    grund: 'Eine Strandkrabbe, die sich einen Felsen als Panzer gesucht hat: Die Rückenplatten sind aufgesetzte Steine, die weißen Punkte Seepocken.',
  },
  kolibrix: {
    kategorie: 'Nektar-Vogel', hoehe: 0.3, gewicht: 0.4,
    text: 'Seine Flügel schlagen so schnell, dass man nur einen blassen Schimmer sieht. Es trinkt im Schweben Nektar.',
    grund: 'Ein Kolibri mit verschwommenen Flügeln, so wie man ihn wirklich sieht. Die Kehle leuchtet pink wie die Blüten, aus denen es trinkt.',
  },
  laternix: {
    kategorie: 'Laternen-Geist', hoehe: 0.8, gewicht: 3.0,
    text: 'Es schwebt vor Reisenden her und leuchtet ihnen den Weg. Wer ihm folgt, kommt immer irgendwo an.',
    grund: 'Eine alte Laterne, in der ein freundlicher Geist wohnt: Gitterstäbe aus Eisen, Flamme als Haarschopf und Geisterhände, die den Weg weisen.',
  },
  zunderfux: {
    kategorie: 'Zunder-Fuchs', hoehe: 0.7, gewicht: 9.0,
    text: 'Seine Schweifspitze glimmt wie Zunder. Im Herbst trocknet es Laub in der Nähe und entzündet es zu einem Lagerfeuer.',
    grund: 'Ein Fuchs mit einem Schweif wie eine Fackel: Das Rot-Orange ist Herbstlaub, die hellen Wangen sind Schnee, die Spitze glimmt wie Glut.',
  },
  distax: {
    kategorie: 'Distel-Wicht', hoehe: 0.6, gewicht: 5.5,
    text: 'Seine Blütenkrone sieht weich aus, ist aber voller kleiner Spitzen. Wer es streichelt, merkt es sofort.',
    grund: 'Eine Distel, die laufen kann: Die lila Krone ist die Blüte, die gezackten Blattarme die Distelblätter. Weich im Gesicht, wehrhaft am Kopf.',
  },
  mondmotte: {
    kategorie: 'Nacht-Falter', hoehe: 0.7, gewicht: 0.6,
    text: 'Bei Vollmond zeigen sich die Mondsicheln auf seinen Flügeln besonders hell. Es flattert dann stundenlang um Laternen.',
    grund: 'Ein Nachtfalter, der wirklich den Mond sucht: Der Körper ist flauschig weiß wie Mondlicht, die Flügel dunkel wie die Nacht mit einer hellen Sichel.',
  },
  spuligel: {
    kategorie: 'Spulen-Igel', hoehe: 0.5, gewicht: 7.2,
    text: 'Seine Stacheln sind wie Kupferspulen gewickelt und laden sich beim Rollen auf. Die blauen Spitzen funkeln dann.',
    grund: 'Ein Igel, dessen Stacheln aus Kupferdraht sind: Beim Einrollen reibt es sie aneinander und erzeugt so Strom. Die Funken sitzen an den Spitzen.',
  },
  hortino: {
    kategorie: 'Hamster-Monster', hoehe: 0.4, gewicht: 6.5,
    text: 'In seinen Backen versteckt es Körner für den Winter. Wer genau hinsieht, findet sogar noch einen Vorrat in der Pfote.',
    grund: 'Ein Hamster als Sammler: Die riesigen Backen sind Vorratskammern, die Sonnenblumenkern-Streifen zeigen, was es am liebsten hortet.',
  },
  // ---------- Erwachsenen-Stil: Entwicklungsreihen ----------
  brandjaeger: {
    kategorie: 'Aschejäger', hoehe: 1.1, gewicht: 38.0,
    text: 'Es jagt im Rudel durch verbrannte Wälder und folgt dem Rauch. Wo seine Mähne glüht, bleibt kein Gras stehen.',
    grund: 'Aus dem Zunderfux wird ein Raubtier: Der Körper streckt sich, das Fell dunkelt nach wie verkohltes Holz, die Glut wandert in die Mähne. Der Keilschädel und die Krallen zeigen: Es jagt jetzt, statt sich zu verstecken.',
  },
  glutalpha: {
    kategorie: 'Rudelführer', hoehe: 1.9, gewicht: 124.0,
    text: 'Nur ein Tier pro Rudel erreicht diese Form. Der Glutkern in seiner Brust brennt heißer als jedes Schmiedefeuer, die Hörner wachsen mit jedem gewonnenen Kampf.',
    grund: 'Die Endform eines Anführers: Hörner als Zeichen von Rang, zwei Schweife wie Fackeln und ein sichtbarer Glutkern, der verrät, woher seine Kraft kommt. Kein Niedlichkeitsrest mehr: massig, tief geduckt, bereit zum Sprung.',
  },
  felsenscherer: {
    kategorie: 'Brecher-Krabbe', hoehe: 1.2, gewicht: 160.0,
    text: 'Mit den Hammerscheren zerschlägt es Felsen und frisst die Muscheln darin. Die Kristalle auf seinem Rücken wachsen aus Mineralien, die es dabei aufnimmt.',
    grund: 'Aus der Klippkrabbe wird ein Gesteinsbrecher: Der Panzer ist aus echten Steinplatten, die Scheren sind überproportional wie Vorschlaghämmer, und die Kristalle sind das, was vom gefressenen Fels übrig bleibt.',
  },
  granitkoloss: {
    kategorie: 'Berg-Krabbe', hoehe: 2.6, gewicht: 640.0,
    text: 'Wer seinen Rücken sieht, hält ihn für einen Hügel mit Kristallen. Die linke Faust ist ein einziger Brocken Granit und schlägt Schneisen in Felswände.',
    grund: 'Bewusst unsymmetrisch: Eine Seite hat sich zur Granitfaust entwickelt, die andere zur Kristallkeule. So sieht man einem Monster seine Kämpfe an. Der Kristallgarten auf dem Rücken zeigt sein Alter.',
  },
  irrlichtwaechter: {
    kategorie: 'Wegelagerer-Geist', hoehe: 1.6, gewicht: 0.3,
    text: 'Es steht an Kreuzungen und schwenkt seine Laterne. Wer ihr folgt, findet den Weg, aber nicht immer den, den er suchte.',
    grund: 'Aus der freundlichen Laterne wird ihr Träger: eine Gestalt in Kapuze, leeres Gesicht, nur leuchtende Augen. Die Laterne hängt jetzt am Hakenstab, ein Hinweis darauf, dass es Wanderer sammelt.',
  },
  seelenhirte: {
    kategorie: 'Seelenhirte', hoehe: 2.4, gewicht: 0.2,
    text: 'Es führt die Seelen Verirrter an einer Kette aus Licht. Sein Geweih trägt es seit Jahrhunderten, jede Zinke steht für eine Herde.',
    grund: 'Die Endform trägt Geweih wie ein Hirte sein Zeichen: Knochenmaske, Kapuze, Ketten mit Seelenlichtern. Die schmale, hohe Silhouette hebt sich von den breiten Raubtieren ab: nicht Kraft, sondern Ehrfurcht.',
  },
  zapfstein: {
    kategorie: 'Tropfstein-Monster', hoehe: 0.9, gewicht: 31.0,
    text: 'Jeder Ring an seinem Körper steht für ein Jahr. Der Tropfen über seiner Spitze fällt seit Jahrhunderten.',
    grund: 'Ein Tropfstein aus einer Höhle: Wasser tropft auf ihn und lässt ihn Ring für Ring wachsen. Die blauen Kristalle am Fuß sind gefrorene Tropfen.',
  },
};
