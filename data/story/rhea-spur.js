// Rheas Spur: Rhea reist durch die neuen Dörfer. Sie steht dort nur in einem Abschnitt der Geschichte (from/until wie bei
// anderen Figuren, Bedingungen: defeated: 'rhea_2' usw.) und bietet einen freiwilligen Übungskampf an. Ihr Team richtet sich wieder
// nach deinem Start-Monster (wie in der Hauptgeschichte). Gebaut wird das in data/trainers/trainers-rhea.js (Kämpfe)
// und data/maps/index.js (Figur im Dorf).
//
// Eintrag: { id, ort, lv, others: [[Art, Stufe]], reward, from?, until?, intro, win, after }

export const RHEA_SPUR = [
  {
    id: 'rhea_s1', ort: 'wiesenrain', lv: 9, others: [['fluffo', 8]], reward: 300,
    from: { defeated: 'rhea_1' }, until: { defeated: 'rhea_2' },
    intro: ['Rhea|Du schon wieder! Ich übe hier, bevor es nach Kristallstadt geht.', 'Rhea|Hier stört mich keiner, nur die Bienen. Komm, ein Übungskampf!'],
    win: ['Rhea|Gut, du bist besser geworden. Behalte das für dich.', 'Rhea|Die Kutten aus der Höhle gehen mir nicht aus dem Kopf.'],
    after: ['Rhea|Die Wiesen sind schön zum Üben. Und zum Ärgern.'],
  },
  {
    id: 'rhea_s2', ort: 'kleefeld', lv: 18, others: [['pieps', 17], ['ruedan', 17]], reward: 800,
    from: { defeated: 'rhea_2' }, until: { defeated: 'rhea_3' },
    intro: ['Rhea|Ich suche ein vierblättriges Kleeblatt. Klara sagt, sie hat noch keins gefunden.', 'Rhea|Ich finde eins, bevor du es tust! Aber erst kämpfen wir.'],
    win: ['Rhea|Kein Kleeblatt, kein Sieg. Heute ist nicht mein Tag.', 'Rhea|Aber der Zirkel schleicht jetzt auch in Voltburg herum. Sei vorsichtig.'],
    after: ['Rhea|Vielleicht liegt das Glück gar nicht im Klee, sondern im Üben.'],
  },
  {
    id: 'rhea_s3', ort: 'heidehof', lv: 31, others: [['kuhloss', 30], ['ampero', 30]], reward: 1600,
    from: { defeated: 'rhea_3' }, until: { defeated: 'rhea_4' },
    intro: ['Rhea|Auf der Heide kann man weit sehen, auch Gedanken.', 'Rhea|Ich denke an Aeternum und die drei Schlüssel. Und an dich. Los, kämpfen wir!'],
    win: ['Rhea|Du wirst mir unheimlich stark. Und das mag ich nicht, und doch freut es mich.', 'Rhea|Wenn dieser Schlafende wirklich schläft, dann soll er es auch tun.'],
    after: ['Rhea|Die Heide blüht nur halb. Dem Land fehlt etwas.'],
  },
  {
    id: 'rhea_s4', ort: 'kohlenau', lv: 47, others: [['zunderfux', 46], ['zangor', 46]], reward: 2400,
    from: { defeated: 'rhea_4' }, until: { defeated: 'rhea_5' },
    intro: ['Rhea|Der Rauch hier brennt in den Augen. Das ist gut, dann sieht man nicht, dass ich Angst habe.', 'Rhea|Vor dem, was in Aeternum auf uns wartet. Kämpf mit mir, damit ich vergesse.'],
    win: ['Rhea|Danke. Ich habe kurz nicht an morgen gedacht.', 'Rhea|Wir sehen uns auf dem Nachtgipfel. Vor Vael lasse ich dich nicht allein.'],
    after: ['Rhea|Der Rauch steigt von allein. Das ist ein Zeichen, glaube ich.'],
  },
  {
    id: 'rhea_s5', ort: 'raureifhof', lv: 76, others: [['eishai', 75], ['gletscherrind', 75]], reward: 4500,
    from: { defeated: 'rhea_6' },
    intro: ['Rhea|Du hast mich wieder besiegt. Also trainiere ich jetzt im Schnee, da kann ich nur besser werden.', 'Rhea|Ich laufe alle Dörfer ab, auch die kleinen. Einer muss ja die Geschichten kennen.'],
    win: ['Rhea|Wieder verloren. Es macht mir weniger aus als früher.', 'Rhea|Wenn ich auch nur halb so gut werde wie du, bin ich glücklich.'],
    after: ['Rhea|Im Schnee hört man jeden Schritt. Auch den von dir.'],
  },
  {
    id: 'rhea_s6', ort: 'sternenruh', lv: 82, others: [['nachtfang', 81], ['schattenfalke', 81], ['seelenhirte', 80]], reward: 6000,
    from: { defeated: 'rhea_s5' },
    intro: ['Rhea|Der Himmel ist hier so nah. Ich habe einen Wunsch aufgeschrieben.', 'Rhea|Ich verrate ihn dir nicht. Aber kämpf mit mir, wie immer. Los!'],
    win: ['Rhea|Wie immer. Und diesmal sage ich: Danke dafür.', 'Rhea|Meinen Wunsch? Dass wir beide Freundinnen bleiben, auch wenn eine von uns gewinnt.'],
    after: ['Rhea|Beim Sternegucken fällt mir ein: Wir waren nie nur Rivalen.'],
  },
];
