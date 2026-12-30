// Akt II bis IX von „Das Letzte Geläut“ (docs/spielskript.md) als Szenenkette. Nur Daten.
// src/abenteuer/akte.js baut daraus Szenen (wie data/story/geschichte.js), Story-Bosse und den Akt-Fortschritt.
//
// Jeder Akt: { akt, name, start (Merker, ab dem er läuft), schritte: [{ karte, id, lines }], boss, ende }
//   Ein Schritt läuft erst, wenn der vorige gesehen ist (Merker ev_<id>). Der Boss erscheint nach dem letzten Schritt.
//   boss: { karte, flag, name, strophe?, gibt?, waffe?: [Krieger, Magier] (legendäre Waffe, Weltbuch Kap. 10), text }   ende: { karte, id, lines } setzt den nächsten Akt.

export const AKTE = [
  {
    akt: 2, name: 'Salz und Verrat', start: 'akt1_ende',
    schritte: [
      { karte: 'route2', id: 'a2_galgenweg', lines: ['Der Galgenweg. An den Bäumen hängen Glocken aus Knochen. Wenn der Wind geht, klappern sie.', 'Rhea|Wer hängt hier Glocken auf? Und warum zeigen alle nach Norden?'] },
      { karte: 'salzbucht', id: 'a2_salzbucht', lines: ['Salzbucht, der Hafen. Hafenmeister Brannick empfängt euch freundlich. Zu freundlich.', 'Brannick|Korsaren? Ach, mit denen reden wir. Man zahlt, man lebt. So ist das an der Küste.', 'In der Nacht ist Rhea fort. Auf ihrem Bett liegt ein Pfeil mit einem Fetzen Segeltuch: das Zeichen der Korsaren.', 'Ein Hafenkind flüstert: Frag Mirra auf der Grauinsel. Die Fähre legt am Weststeg ab.'] },
      { karte: 'perlinsel', id: 'a2_mirra', lines: ['Auf der Grauinsel lebt Mirra Nebelhand, eine verbannte Elbe. Sie will kein Geld. Sie will eine Erinnerung.', 'Mirra|Gib mir dein Erntefest. Dann sag ich dir, wo deine Freundin ist.', 'Du denkst an Lichter und Musik. Dann ist die Erinnerung fort, wie ausgewischt.', 'Mirra|Brannick verkauft Leute an die Korsaren. Deine Freundin sitzt in der Korsarengrotte.', 'Mirra|Nimm den Klippenpfad. Und wenn du Kapitän Krahz singen hörst: Hör genau hin. Er singt, bevor er zuschlägt.'] },
    ],
    boss: { karte: 'brandungshoehle_2', flag: 'krahz_boss', name: 'Kapitän Krahz', strophe: 2, muenzen: 300, gibt: { enterhaken: 1 }, text: ['Kapitän Krahz sinkt auf die Planken. Sein Lied bricht mitten in der Strophe ab.', 'Hinter ihm, in einem Käfig: Rhea. Zerschrammt, wütend, lebendig.', 'Rhea|Brannick hat mich verkauft. Für zwölf Fässer Salz.', 'In Krahz\' Kiste liegt ein Enterhaken. Und als du die Melodie summst, wacht eine neue Zeile auf.', 'Die zweite Strophe des Hüterlieds! (Strophe 2 von 7)'] },
    ende: { karte: 'floszroute', id: 'a2_ende', lines: ['Die Schwarzfurt. Der Fährmann bringt euch über den Fluss, ohne ein Wort.', 'Rhea|Brannick soll vor dem König sprechen. Nach Hohenwall.', 'Ende von Akt II. Akt III: Stein und Stolz. Nach Hohenwall zum König.'] },
  },
  {
    akt: 3, name: 'Stein und Stolz', start: 'ev_a2_ende',
    schritte: [
      { karte: 'voltburg', id: 'a3_koenig', lines: ['Hohenwall, die Königsstadt. Der König hört dich an und reibt sich die Augen.', 'König|Die Völker rufen? Die Zwerge reden nicht mehr miteinander, seit Reifhammer fiel. Bring mir beide Clans, dann rufe ich.'] },
      { karte: 'route3', id: 'a3_totenfelder', lines: ['Die Totenfelder. Hier lag die Front des Glockenkriegs. Die Erde ist voller Rost und Knochen.', 'Manchmal bewegt sich ein Helm von allein.'] },
      { karte: 'felsheim', id: 'a3_steinwacht', lines: ['Steinwacht, die Stadt des Granitbunds. Die Zwerge mustern dich, als wärst du ein schlechter Stein.', 'Borrik|Die Rote Esse hat Reifhammer verraten. Sie standen am falschen Tor. Mit Verrätern reden wir nicht.', 'Borrik|Unten in der Amboßtiefe wütet ein Troll. Erschlag ihn, dann reden wir weiter.'] },
    ],
    boss: { karte: 'bergwerk', flag: 'grumhal_boss', waffe: ['donnerhammer', 'sternenstab'], name: 'Grumhal, der Bergtroll', strophe: 3, muenzen: 400, gibt: { zwergenhacke: 1 }, text: ['Grumhal kracht auf die Schienen der Lorenbahn und rührt sich nicht mehr.', 'Unter seinem Lager liegt ein Skelett mit einer Botentasche. Darin ein Brief, hundert Jahre alt, nie zugestellt.', 'Er beweist: Kein Clan hat den anderen verraten. Der Bote kam einfach nie an.', 'Zwischen den Knochen liegt eine alte Zwergenhacke. Sie ist noch scharf.', 'Die dritte Strophe des Hüterlieds! (Strophe 3 von 7)'] },
    ende: { karte: 'felsheim', id: 'a3_ende', lines: ['Du liest den Brief vor beiden Clans. Lange Stille. Dann legt Borrik seine Axt auf den Tisch.', 'Borrik|Wir kommen. Beide Clans. Aber erst, wenn Hohenwall noch steht.', 'Ein Bote stürzt herein: Ein Ork-Heer marschiert auf Hohenwall.', 'Ende von Akt III. Akt IV: Hohenwall brennt.'] },
  },
  {
    akt: 4, name: 'Hohenwall brennt', start: 'ev_a3_ende',
    schritte: [
      { karte: 'kabelstein', id: 'a4_lager', lines: ['Brunnwacht ist ein Belagerungslager geworden. Orks, Läuter und ein riesiger Rammbock aus schwarzem Holz.', 'Rhea|Wenn der Rammbock ans Tor kommt, ist Hohenwall verloren. Wir müssen schneller sein.'] },
      { karte: 'voltburg', id: 'a4_belagerung', lines: ['Hohenwall brennt. Die Orks stürmen in drei Wellen gegen das Tor.', 'Kettel|Haltet die Mauer! Wer läuft, den werf ich selbst runter!', 'Am Torplatz steht ihr Anführer: Thurzak der Helmsammler. An seinem Gürtel hängen die Helme gefallener Könige.'] },
    ],
    boss: { karte: 'voltburg', flag: 'thurzak_boss', name: 'Thurzak der Helmsammler', strophe: 4, muenzen: 500, text: ['Thurzak fällt. Seine Helme rollen über den Torplatz.', 'Im Thronsaal summt König Bertram das Wiegenlied der Könige. Hallmar singt dagegen. Der Thronstein bricht.', 'Fern im Norden schlägt die Glocke. Bertram lächelt: „Endlich müde genug.“ Dann schläft er ein und wacht nicht mehr auf.', 'Die Orks fliehen. Hohenwall steht, verbrannt, aber es steht.', 'Die vierte Strophe des Hüterlieds! (Strophe 4 von 7)'] },
    ende: { karte: 'voltburg', id: 'a4_ende', lines: ['Bertrams Sohn Kasimir wird König. Er macht den Thronsaal zum Kriegsrat. Auf einer Tafel steht, wer dir folgt.', 'Kasimir|Die Menschen folgen dir. Die Zwerge auch. Aber ohne die Elben bricht der Bann.', 'Kasimir|Die Elben haben seit hundert Jahren niemanden mehr in Silberhain gelassen. Versuch es trotzdem.', 'Ende von Akt IV. Akt V: Das Silberne Laub. Über den Schweigepfad nach Silberhain.'] },
  },
  {
    akt: 5, name: 'Das Silberne Laub', start: 'ev_a4_ende',
    schritte: [
      { karte: 'route4', id: 'a5_schweigepfad', lines: ['Der Schweigepfad. Kein Vogel singt, kein Blatt raschelt. Selbst deine Schritte klingen gedämpft.'] },
      { karte: 'windkamm', id: 'a5_silberhain', lines: ['Silberhain. Eine Elbin mit silbernen Augen versperrt dir den Weg.', 'Ilvara|König Aelthar empfängt keine Menschen. Schon gar nicht Odas Blut.', 'Ilvara|Aber ich will wissen, was Hallmar weiß. Komm in den Lichthof. Wenn du dich traust.'] },
      { karte: 'hochwind', id: 'a5_lichthof', lines: ['Der Lichthof, das Elbenschloss. Drei Prüfungen: Stille, Wahrheit, Verzicht.', 'Aelthar sitzt auf einem Thron aus Wurzeln. Er hat seit hundert Jahren nicht gelächelt.', 'Aelthar|Ich wollte Naeris zurücksingen. Ich habe den Stein beschädigt. Das hier ist meine Schuld.', 'Aelthar|Im Garten wacht die Mutterlinde. Sie ist krank vom Summen der Glocke. Erlöse sie.'] },
    ],
    boss: { karte: 'hochwind_hinterhaus3_garten', flag: 'aveth_boss', waffe: [null, 'phoenixstab'], name: 'Aveth, die Mutterlinde', strophe: 5, muenzen: 600, gibt: { stilleband: 1 }, text: ['Die Mutterlinde seufzt und wird still. Aus ihrer Rinde fällt ein silbernes Band.', 'Das Stilleband: Deine Schritte machen keinen Laut mehr.', 'Aelthar|Die Elben kommen. Nicht für dich. Für Naeris.', 'Die fünfte Strophe des Hüterlieds! (Strophe 5 von 7)'] },
    ende: { karte: 'windkamm', id: 'a5_ende', lines: ['Rhea|Hallmar ist im Moor gesehen worden. Beim Turm eines Totenbeschwörers.', 'Ende von Akt V. Akt VI: Nebel der Toten. Über den Leichenweg ins Bleichmoor.'] },
  },
  {
    akt: 6, name: 'Nebel der Toten', start: 'ev_a5_ende',
    schritte: [
      { karte: 'route5', id: 'a6_leichenweg', lines: ['Der Leichenweg. Im Nebel wandern Lichter, die wie Laternen aussehen. Folge ihnen nicht.'] },
      { karte: 'nebelmoor', id: 'a6_pfahlheim', lines: ['Pfahlheim, ein Dorf auf Stelzen über dem Moor. Die Leute flüstern nur.', 'In Hallmars altem Zimmer liegt der dritte Brief: „Papa, wenn ich nicht mehr aufwache, sei nicht böse auf Oda. Sie hat es versucht. Lisbet.“', 'Jetzt kennst du alle drei Briefe Lisbets.'] },
    ],
    boss: { karte: 'geisterturm_2', flag: 'sabrel_boss', waffe: ['seelenschnitter', 'seelenfackel'], name: 'Sabrel und der Knochendrache', strophe: 6, muenzen: 700, gibt: { seelenlaterne: 1 }, text: ['Sabrels Knochendrache zerfällt. Der Totenbeschwörer kniet im Staub.', 'Sabrel|Hallmar hat mir versprochen, dass meine Mutter zurückkommt. Er verspricht das allen.', 'Auf dem Altar liegt eine Seelenlaterne. Mit ihr hörst du die Namen der Toten.', 'Die sechste Strophe des Hüterlieds! (Strophe 6 von 7)'] },
    ende: { karte: 'geisterturm_2', id: 'a6_ende', lines: ['Sabrel|Hinter dem Moor, im Orkland, glüht die Kriegsschmiede. Solange sie brennt, marschieren die Orks für die Glocke.', 'Sabrel|Im Rußtal versteckt sich eine Schamanin, Ozra. Die Orks haben sie verstoßen.', 'Ende von Akt VI. Akt VII: Asche und Eisen. Über den Knochenpass ins Orkland.'] },
  },
  {
    akt: 7, name: 'Asche und Eisen', start: 'ev_a6_ende',
    schritte: [
      { karte: 'route6', id: 'a7_knochenpass', lines: ['Der Knochenpass. Riesige Rippenbögen überspannen den Weg. Hier starb vor tausend Jahren ein Drache.'] },
      { karte: 'russbach', id: 'a7_russtal', lines: ['Das Rußtal. Schmieden glühen Tag und Nacht. Orks schleppen Ketten und Kessel.', 'Ozra|Du bist das Menschenkind mit der Laterne. Brakk will mich stürzen und mit Vashruk der Glocke dienen.', 'Ozra|Erschlag sie beide, und die Orks hören auf mich. Und dann auf dich.'] },
    ],
    boss: { karte: 'aschendorf', flag: 'vashruk_boss', waffe: ['hoellenfeuer', 'hoellenauge'], name: 'Brakk und Vashruk', strophe: 7, muenzen: 900, gibt: { kriegstrommel: 1 }, text: ['Erst fällt Brakk, dann Vashruk, der Läuter-Häuptling mit der Glockenkrone.', 'Ozra schlägt ihre Kriegstrommel. Die Orks im Tal legen die Waffen nieder.', 'Ozra|Die Orks kommen. Aber sie singen ihre eigenen Lieder.', 'Die siebte und letzte Strophe des Hüterlieds! (Strophe 7 von 7)'] },
    ende: { karte: 'aschendorf', id: 'a7_ende', lines: ['Die Kriegsschmiede ist zerstört. Im Norden, hinter Silberhain, liegt nur noch der Weiße Tod.', 'Ozra|Dort oben schläft der letzte Drache. Und dort wartet Hallmar.', 'Ende von Akt VII. Akt VIII: Der weiße Tod. Über den Weißen Tod nach Reifhammer.'] },
  },
  {
    akt: 8, name: 'Der weiße Tod', start: 'ev_a7_ende',
    schritte: [
      { karte: 'frostpfad', id: 'a8_weisser_tod', lines: ['Der Weiße Tod. Der Wind schneidet durch jede Kleidung. Ohne Feuer erfrierst du hier.'] },
      { karte: 'schneeglanz', id: 'a8_reifhammer', lines: ['Reifhammer, die gefallene Zwergenfeste. Eis hat die Tore versiegelt. Dahinter: zwei Clans, die gemeinsam starben.', 'Borrik|Hier haben unsere Väter gewartet. An zwei Toren. Wir bringen es heute zu Ende.', 'Hallmar tritt aus dem Schnee.', 'Hallmar|Gib mir die siebte Rune. Dann gebe ich dir Oda zurück.', 'Du sagst Nein. Hallmar bricht den Reifstein. Die Glocke schlägt dreimal hintereinander: das Große Geläut.'] },
    ],
    boss: { karte: 'uralte_tiefe_2', flag: 'skaldrith_boss', waffe: ['drachenzahn', 'glutstab'], name: 'Skaldrith, der letzte Drache', muenzen: 1200, gibt: { drachenschuppe: 2 }, text: ['Skaldrith sinkt in den Schnee. Der Drache hasst die Glocke seit tausend Jahren.', 'Skaldrith|Ondrak hat meine Brut als Knochen geweckt. Er wollte nur seine Merit noch einmal sehen. Sag ihm, dass er gehen darf.', 'Du nimmst zwei Drachenschuppen. Der Weg zur Glockenfeste ist frei.'] },
    ende: { karte: 'uralte_tiefe_2', id: 'a8_ende', lines: ['Rhea|Das war es. Jetzt nur noch er.', 'Ende von Akt VIII. Akt IX: Das Letzte Geläut. Zur Glockenfeste und auf den Nachtgipfel.'] },
  },
  {
    akt: 9, name: 'Das Letzte Geläut', start: 'ev_a8_ende',
    schritte: [
      { karte: 'aeternum', id: 'a9_glockenfeste', lines: ['Die Glockenfeste. Die Allianz ist da: Menschen, Zwerge, Elben, Orks. Alle auf einem Feld.', 'Kettel|Für Hollerbrunn.', 'Borrik|Für Reifhammer.', 'Aelthar|Für Naeris.', 'Ozra|Für den Lärm.'] },
      { karte: 'nachtgipfel', id: 'a9_hallmar', lines: ['Auf dem Nachtgipfel wartet Hallmar. Er sieht sehr müde aus.', 'Hallmar|Die Glocke hat mir Lisbet versprochen. Jeden Abend. Zwanzig Jahre lang.', 'Du gibst ihm Lisbets Briefe. Er liest. Er weint.', 'Hallmar|Sie war nicht böse auf Oda. Sie war nie böse.', 'Hallmar tritt zur Seite. Hinter ihm hängt die Glocke. Sie atmet.'] },
    ],
    boss: { karte: 'nachtgipfel', flag: 'glockenherr_boss', treffer: 75, waffe: ['blutklinge', 'vampirstab'], name: 'Der Glockenherr', muenzen: 3000, text: ['Der Glockenherr wankt. Ondraks Gesicht erscheint im Erz, alt und müde.', 'Du singst alle sieben Strophen. Dann sagst du einen Namen: Merit.', 'Ondrak|Merit … Ich wollte mich nur verabschieden.', 'Die Glocke springt. Ein Riss, ein letzter, heller Ton. Dann Stille. Echte Stille.', 'Überall auf der Welt legen sich die Toten schlafen.'] },
    ende: { karte: 'nachtgipfel', id: 'a9_ende', lines: ['Rhea|Wir haben es geschafft. Und jetzt? Nach Hause?', 'In Hollerbrunn schlägt die neue Glocke der Lebenden. Jemand zieht am Seil.', 'ENDE. Das Letzte Geläut ist vorbei. Unter Hollerbrunn warten noch die Kammern der Alten.'] },
  },
];

/** Alte Monster-Sperren, die im Abenteuer der Geschichte folgen (data/maps/index.js baut sie ein). */
export const AKT_ORTE = {
  salzbucht: {                                                         // Fähre: nach der Szene in Salzbucht (alte Spielstände: der Kristallkern gilt weiter)
    warps: { '9,16': { requires: { any: [{ flag: 'ev_a2_salzbucht' }, { flag: 'kern_abgegeben' }] }, lockedText: ['Die Fähre zur Grauinsel liegt fest.', 'Fährmann|Wohin denn? Erst wenn du weißt, wen du suchst.'] } },
    interact: { '10,14': ['Fähre zur Grauinsel', 'Abfahrt am westlichen Steg.'], '17,12': ['Hafen von Salzbucht', 'Fähre zur Grauinsel: Steg am Westufer.'] },
  },
};
