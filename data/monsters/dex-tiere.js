// Pokédex für die Tier-Körperformen: neue Texte der neu gezeichneten Starter (überschreiben nichts mehr in dex.js)
// und die neun neuen Arten. Gedanke dahinter: Jedes Monster stellt ein Tier dar, das man sofort erkennt.

export const DEX_TIERE = {
  glimmo: {
    kategorie: 'Glut-Salamander', hoehe: 0.6, gewicht: 8.5,
    text: 'Die Flamme auf seinem Schwanz brennt hell, solange es gesund ist. Im Regen rollt es sich ein und hält den Schwanz unter sich.',
    grund: 'Ein Salamander, der aus der Glut eines Lagerfeuers kriecht: vier Beine, langer Rücken, die Flamme als Schwanzspitze. Die Rückenzacken sind kleine Flammen und zeigen seine Laune.',
  },
  tropfi: {
    kategorie: 'Tropfen-Fisch', hoehe: 0.7, gewicht: 9.2,
    text: 'Es schwimmt auf Bachwellen, springt über Steine und schmeckt dabei den Regen. Die Rückenflosse zeigt an, woher der Wind weht.',
    grund: 'Ein kleiner Fisch, dessen Körper ein Wassertropfen ist: runder Kopf, spitzer Schwanz. Der Fisch ist das erste Wasser-Tier, das man in einem Bach sieht.',
  },
  laubi: {
    kategorie: 'Spross-Hirschkalb', hoehe: 0.9, gewicht: 14.0,
    text: 'Auf seinem Kopf treiben im Frühling zwei Ranken aus. Wo es schläft, wächst am nächsten Morgen Klee.',
    grund: 'Ein Hirschkalb mit Knospen statt Geweih: Aus Geweih wird später ein Baum. Die weißen Tupfen im Fell sind Blütenblätter, die auf Rehkitzen liegen blieben.',
  },
  fluffo: {
    kategorie: 'Lausch-Hase', hoehe: 0.5, gewicht: 5.0,
    text: 'Mit den langen Ohren hört es Schritte schon von weitem. Wird es überrascht, springt es mit den kräftigen Hinterbeinen davon.',
    grund: 'Ein Hase im Profil: lange Lauscher, riesige Hinterfüße, kleiner Stummelschwanz. Die Silhouette zeigt sofort: dieses Tier flieht, statt zu kämpfen.',
  },
  zappel: {
    kategorie: 'Blitz-Wiesel', hoehe: 0.4, gewicht: 3.2,
    text: 'Es flitzt so schnell durch das Gras, dass die Luft um es knistert. Der gezackte Schweif speichert Strom für den nächsten Sprint.',
    grund: 'Ein Wiesel hat den langgestreckten Körper eines Läufers. Der Schweif ist ein erstarrter Blitz, weil Zappel in einer Gewitternacht geboren wurde.',
  },
  kiesel: {
    kategorie: 'Fels-Schildkröte', hoehe: 0.6, gewicht: 14.0,
    text: 'Im Winter zieht es den Kopf in den Panzer und schläft. Die orangen Kristalle auf dem Rücken wachsen mit jedem Jahr.',
    grund: 'Eine Schildkröte mit Stein statt Horn: Der Panzer ist aus Felsplatten, genau wie ein Geröllhaufen aus der Ferne. Langsam, sicher und hart im Nehmen.',
  },
  pieps: {
    kategorie: 'Wind-Singvogel', hoehe: 0.4, gewicht: 2.6,
    text: 'Es kann noch nicht hoch fliegen und segelt lieber von Ästen herunter. Laut piepsend übt es jeden Tag weiter.',
    grund: 'Ein kleiner Singvogel im Profil: runder Körper, spitzer Schnabel, langer Schwanz. Das Blau erinnert es daran, wohin es einmal fliegen will.',
  },
  wolkina: {
    kategorie: 'Nebel-Rochen', hoehe: 0.5, gewicht: 0.9,
    text: 'Es gleitet lautlos durch die Morgenluft, als wäre diese Wasser. Mit den Flügeln fächelt es Reif auf die Gräser.',
    grund: 'Ein Rochen, der statt im Meer im Nebel schwimmt: breite Flügel, dünner Schwanz, ruhige Bewegungen. Die rosa Wangen sind die einzige Farbe im Dunst.',
  },
  schemi: {
    kategorie: 'Dachboden-Fledermaus', hoehe: 0.5, gewicht: 4.1,
    text: 'Tagsüber hängt es kopfüber in dunklen Ecken. Nur die gelben Augen verraten, dass es einen beobachtet.',
    grund: 'Eine Fledermaus: gespannte Flügelhäute, spitze Ohren, Fangzähne. Die einzigen hellen Stellen sind die gelben Augen: Mehr will es nicht zeigen.',
  },

  rankviper: {
    kategorie: 'Efeu-Natter', hoehe: 1.8, gewicht: 12.0,
    text: 'Sie wartet reglos im Gestrüpp, bis sie wie eine Ranke aussieht. Die gelben Augen sind das Einzige, das sich bewegt.',
    grund: 'Die Schlange ist ein Hinterhalt-Jäger, darum trägt sie Muster aus Blattgrün und Blüten-Gelb. Aufgerichtet breitet sie ihre Haube aus, um größer zu wirken, als sie ist.',
  },
  zangor: {
    kategorie: 'Zangen-Käfer', hoehe: 0.9, gewicht: 42.0,
    text: 'Zwei mächtige Zangen schieben Felsbrocken beiseite und knacken Nüsse. Wer sie sieht, tritt lieber zurück.',
    grund: 'Ein Hirschkäfer aus Stein: Der Panzer ist hart wie Granit, die Zangen sind der Beweis, dass er sich nicht verstecken muss. Sechs Beine und der harte Rücken machen ihn zum klassischen Käfer.',
  },
  nachtfang: {
    kategorie: 'Mond-Wolf', hoehe: 1.3, gewicht: 46.0,
    text: 'Bei Vollmond heult es von Hügeln und ruft sein Rudel. Seine Mähne leuchtet so hell wie der Mond.',
    grund: 'Ein Wolf in Nachtfarben: dunkles Fell, helle Mähne und gelbe Augen. Die Silhouette im Profil mit gesenktem Kopf zeigt ein Raubtier auf der Pirsch.',
  },
  ruedan: {
    kategorie: 'Hof-Hund', hoehe: 0.8, gewicht: 22.0,
    text: 'Es bewacht jeden, der es füttert, bis zum letzten Atemzug. Am Halsband hängt eine Glocke, die es selbst nie hören will.',
    grund: 'Ein ganz normaler Hund: Schlappohr, Schnauze, wedelnder Schwanz. Das Halsband zeigt, dass er zu jemandem gehört. So sieht ein Begleiter aus, der nicht kämpfen will, aber kämpfen wird.',
  },
  kuhloss: {
    kategorie: 'Weide-Kuh', hoehe: 1.5, gewicht: 310.0,
    text: 'Es trottet gemächlich über die Wiese und lässt sich von nichts aus der Ruhe bringen. Die Glocke um den Hals hört man schon von weitem.',
    grund: 'Eine Kuh mit Flecken und Euter: ruhig, breit und stark. Wer sie reizt, bekommt zwei Hörner zu spüren. Der Euter-Wasserstrahl ist ihr unerwarteter Trick.',
  },
  zackosaur: {
    kategorie: 'Platten-Dino', hoehe: 2.1, gewicht: 520.0,
    text: 'Die Platten auf seinem Rücken nehmen Sonnenwärme auf. Der Schwanz mit den Stacheln trifft jeden, der ihm zu nahe kommt.',
    grund: 'Ein Stegosaurus-artiger Dino: schwerer Körper, kleiner Kopf, große Rückenplatten und Stachelschwanz. So sieht ein Urzeit-Tier aus, das nicht fliehen muss.',
  },
  donnerwyrm: {
    kategorie: 'Gewitter-Drache', hoehe: 3.4, gewicht: 88.0,
    text: 'Er schlängelt sich durch Gewitterwolken und lädt sich an Blitzen auf. Sein Brüllen klingt wie Donner im Tal.',
    grund: 'Ein östlicher Drache: lang wie eine Schlange, mit zwei kurzen Beinen und einer Mähne aus Blitzen. Die Schlangenform erlaubt ihm, durch Wolken zu gleiten.',
  },
  saegehai: {
    kategorie: 'Sägen-Hai', hoehe: 2.2, gewicht: 180.0,
    text: 'Mit der gezackten Schnauze sägt er Fischernetze entzwei und schreckt Schwärme auf. Seine Rückenflosse durchschneidet die Wellen lautlos.',
    grund: 'Ein Hai mit Sägen-Schnauze: Kiemenschlitze, Rückenflosse, Schwanzflosse und eine lange Schnauze mit Zähnen. So erkennt jeder sofort: das ist ein Raubfisch.',
  },
  sturzaar: {
    kategorie: 'Sturz-Adler', hoehe: 1.4, gewicht: 14.0,
    text: 'Aus großer Höhe stürzt er mit angelegten Flügeln auf Beute, schneller als jedes andere Tier. Sein Blick verliert nie das Ziel.',
    grund: 'Ein Adler im Sturzflug: breite Flügel, Hakenschnabel, Krallen nach vorn. Die Silhouette soll schon beim Heranfliegen Angst machen.',
  },
};
