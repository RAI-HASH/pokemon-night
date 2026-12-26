// Nebenquests: Figuren (QUEST_GIVERS) und ihre Aufgaben (QUESTS). Die Logik steht in src/systems/quests/quests.js.
//
// Eine Figur hat eine Liste "quests": Die Aufgaben kommen nacheinander (Kette). Wer alle erledigt hat, hört "after" der letzten.
// Aufgabe: { id, title, kind, ...Parameter, hint (kurz, fürs Auftragsbuch), ask, again, done, reward: { money, items }, after? }
// Arten der Aufgaben (kind) und ihre Parameter: siehe Kopf von quests.js.
// Figur: { map, x, y, dir, look, quests, from? }   (from: Bedingung wie bei anderen Figuren, z. B. { defeated: 'aeon' })

export const QUEST_GIVERS = [
  { map: 'startdorf', x: 11, y: 10, dir: 'right', look: 'trainerGreen', quests: ['beeren_1', 'beeren_2', 'beeren_3'] },
  { map: 'startdorf', x: 11, y: 11, dir: 'down', look: 'clerk', quests: ['fusion_1'] },
  { map: 'kristallstadt', x: 15, y: 10, dir: 'left', look: 'granny', quests: ['dex_10', 'dex_25', 'dex_40', 'dex_alle'] },
  { map: 'salzbucht', x: 16, y: 10, dir: 'left', look: 'trainerBlue', quests: ['fang_saegehai'] },
  { map: 'voltburg', x: 18, y: 12, dir: 'left', look: 'trainerRed', quests: ['fang_donnerwyrm'] },
  { map: 'felsheim', x: 15, y: 10, dir: 'down', look: 'trainerGreen', quests: ['fang_zangor'] },
  { map: 'windkamm', x: 15, y: 12, dir: 'down', look: 'clerk', quests: ['fang_mondmotte'] },
  { map: 'aschendorf', x: 15, y: 11, dir: 'right', look: 'granny', quests: ['fang_irrlichtwaechter'] },
  { map: 'aschendorf', x: 17, y: 13, dir: 'left', look: 'trainerRed', quests: ['level_30', 'level_50', 'level_70', 'level_90'] },
  { map: 'perlinsel', x: 17, y: 12, dir: 'left', look: 'trainerBlue', quests: ['fang_eishai'] },
  { map: 'aeternum', x: 15, y: 12, dir: 'down', look: 'clerk', from: { defeated: 'aeon' }, quests: ['turm_1', 'turm_3', 'turm_10'] },
];

export const QUESTS = [
  // ---- Gärtnerin Hanne (Startdorf): Beeren von den Büschen
  {
    id: 'beeren_1', title: 'Hannes Tee', kind: 'item', item: 'heilbeere', n: 3,
    hint: 'Hanne (Startdorf): 3 Heilbeeren',
    ask: ['Hanne|Mein Beet ist leer, und mein Tee schmeckt ohne Heilbeeren nach Wasser.', 'Hanne|Bringst du mir 3 Heilbeeren? Sie wachsen an Büschen auf den Wegen und nach einer Weile wieder nach.'],
    again: ['Hanne|Noch keine 3 Heilbeeren? Such an den Büschen an den Wegen.'],
    done: ['Hanne|Heilbeeren! Der Tee wird heute wunderbar.', 'Hanne|Hier, für deine Mühe.'],
    reward: { money: 400, items: { kraftelixier: 2 } },
  },
  {
    id: 'beeren_2', title: 'Bittere Medizin', kind: 'item', item: 'klarbeere', n: 2,
    hint: 'Hanne (Startdorf): 2 Klarbeeren',
    ask: ['Hanne|Meine Nachbarin ist erkältet. Dagegen hilft nur die Klarbeere, bitter wie Medizin.', 'Hanne|Bring mir 2 Klarbeeren, bitte.'],
    again: ['Hanne|2 Klarbeeren, die bittere Sorte. Die Büsche tragen alle 30 Minuten neu.'],
    done: ['Hanne|Die ist wirklich bitter! Genau richtig.', 'Hanne|Die Nachbarin wird es dir danken. Ich tue es schon mal.'],
    reward: { money: 800, items: { hyperheiler: 2 } },
  },
  {
    id: 'beeren_3', title: 'Die Seltene', kind: 'item', item: 'saftbeere', n: 2,
    hint: 'Hanne (Startdorf): 2 Saftbeeren',
    ask: ['Hanne|Meine letzte Bitte: die Saftbeere. Selten, süß, kräftig.', 'Hanne|Wer sie am Strauch findet, hat Glück. Bring mir 2.'],
    again: ['Hanne|Die Saftbeere ist selten. Frag jeden Busch, es lohnt sich.'],
    done: ['Hanne|Zwei Saftbeeren! Du hast ein goldenes Händchen.', 'Hanne|Das hier ist für dich. Mein Gemüsegarten ist dein Gemüsegarten.'],
    reward: { money: 1500, items: { lebenssaft: 2 } },
    after: ['Hanne|Mein Tee ist der beste im Dorf. Dank dir.'],
  },

  // ---- Bastler Gerd (Startdorf): Fusion
  {
    id: 'fusion_1', title: 'Zwei in einem', kind: 'fusion',
    hint: 'Gerd (Startdorf): Fusion zeigen',
    ask: ['Gerd|Am Altar in der Kristallhöhle kann man zwei Monster verschmelzen. Ich habe nie den Mut gehabt.', 'Gerd|Zeig mir ein Fusions-Monster in deinem Team oder in der Box, dann bin ich beeindruckt.'],
    again: ['Gerd|Du hast noch keine Fusion. Der Altar steht tief in der Kristallhöhle.'],
    done: ['Gerd|Zwei Wesen, ein Herz. Unglaublich!', 'Gerd|Das war mutig. Nimm das hier.'],
    reward: { money: 2500, items: { silberstein: 3 } },
    after: ['Gerd|Eines Tages traue ich mich auch an den Altar. Vielleicht.'],
  },

  // ---- Forscherin Elke (Kristallstadt): Monsterdex
  {
    id: 'dex_10', title: 'Elkes Forschung I', kind: 'dexcount', n: 10,
    hint: 'Elke (Kristallstadt): 10 Arten',
    ask: ['Elke|Ich schreibe ein Buch über alle Monster dieser Welt, aber ich komme kaum aus der Stadt.', 'Elke|Fang 10 verschiedene Arten, dann trage ich sie ein.'],
    again: ['Elke|Ich zähle deine Funde im Monsterdex. 10 verschiedene Arten brauche ich.'],
    done: ['Elke|10 Arten! Du bist eine echte Forscherin. Oder ein Forscher.', 'Elke|Hier, die Fangsteine kannst du sicher gebrauchen.'],
    reward: { money: 1000, items: { fangstein: 5 } },
  },
  {
    id: 'dex_25', title: 'Elkes Forschung II', kind: 'dexcount', n: 25,
    hint: 'Elke (Kristallstadt): 25 Arten',
    ask: ['Elke|Jetzt wird es ernst. Kapitel zwei meines Buches braucht 25 verschiedene Arten.'],
    again: ['Elke|25 Arten im Monsterdex, dann schreibe ich weiter.'],
    done: ['Elke|25! Das Buch wächst und wächst.', 'Elke|Silbersteine fangen besser. Ein kleines Dankeschön.'],
    reward: { money: 3000, items: { silberstein: 3 } },
  },
  {
    id: 'dex_40', title: 'Elkes Forschung III', kind: 'dexcount', n: 40,
    hint: 'Elke (Kristallstadt): 40 Arten',
    ask: ['Elke|Kapitel drei: die seltenen Arten. 40 verschiedene, bitte.'],
    again: ['Elke|40 verschiedene Arten. Auch die Nacht- und Eis-Monster zählen mit!'],
    done: ['Elke|Vierzig! Ich fürchte, bald hast du mehr gesehen als ich.', 'Elke|Der Goldstein ist der beste Fangstein, den ich kenne.'],
    reward: { money: 8000, items: { goldstein: 3 } },
  },
  {
    id: 'dex_alle', title: 'Elkes Forschung: Alle', kind: 'dexcount', all: true,
    hint: 'Elke (Kristallstadt): alle Arten',
    ask: ['Elke|Das letzte Kapitel: das vollständige Monsterdex. Jede Art, die es gibt.', 'Elke|Ich glaube nicht, dass das jemand schafft. Aber ich glaube an dich.'],
    again: ['Elke|Noch nicht alle. Schau im Monsterdex nach, welche Felder noch grau sind.'],
    done: ['Elke|Das gesamte Monsterdex. Ich habe Tränen in den Augen.', 'Elke|Mein Buch ist fertig, und der Titel steht fest: dein Name.'],
    reward: { money: 20000, items: { goldstein: 5 } },
    after: ['Elke|Mein Buch ist fertig. Danke für alles, Forscher-Champion.'],
  },

  // ---- Fang-Aufträge: je eine seltene Art
  {
    id: 'fang_saegehai', title: 'Der Sägezahn', kind: 'catch', species: ['saegehai'],
    hint: 'Mats (Salzbucht): Sägehai fangen',
    ask: ['Mats|Draußen vor der Bucht schwimmt ein Sägehai. Ich habe ihn schon dreimal verloren.', 'Mats|Fang einen, dann glaube ich dir, dass du ein Meister bist.'],
    again: ['Mats|Noch kein Sägehai im Monsterdex. Versuch es am Wasser mit Köder-Glück!'],
    done: ['Mats|Ein Sägehai! Und lebendig!', 'Mats|Der Flutstein hat mir mein Opa geschenkt. Er soll zu dir.'],
    reward: { money: 1200, items: { flutstein: 1 } },
    after: ['Mats|Ein Sägehai auf der Leine. Davon erzähle ich noch in zehn Jahren.'],
  },
  {
    id: 'fang_donnerwyrm', title: 'Der Donnerwurm', kind: 'catch', species: ['donnerwyrm'],
    hint: 'Jule (Voltburg): Donnerwyrm fangen',
    ask: ['Jule|Im Gras um Voltburg zuckt manchmal ein Donnerwyrm. Sehr selten, sehr schnell.', 'Jule|Fang einen für mich. Ich schaue ihn mir dann an, im Monsterdex.'],
    again: ['Jule|Noch kein Donnerwyrm. Er zeigt sich nur selten im hohen Gras.'],
    done: ['Jule|Ein Donnerwyrm! Das Dex knistert beinahe.', 'Jule|Hier, ein Blitzstein aus meiner Werkstatt.'],
    reward: { money: 2500, items: { blitzstein: 1 } },
    after: ['Jule|Wenn der Donnerwyrm grollt, trinke ich meinen Tee auf dem Balkon.'],
  },
  {
    id: 'fang_zangor', title: 'Gestein mit Charakter', kind: 'catch', species: ['zangor'],
    hint: 'Rune (Felsheim): Zangor fangen',
    ask: ['Rune|Ich führe Leute durch die Berge. Seit Wochen sehe ich einen Zangor, aber er läuft immer weg.', 'Rune|Auf Route 3 soll er sich zeigen. Fang einen!'],
    again: ['Rune|Ein Zangor, ja? Auf Route 3, in der Nähe der Felsen.'],
    done: ['Rune|Ein Zangor! Ich wusste es.', 'Rune|Der Erdstein ist ein Erbstück. Er ist bei dir besser aufgehoben.'],
    reward: { money: 2000, items: { erdstein: 1 } },
    after: ['Rune|Die Berge sind ruhig. Danke, dass du dich um den Zangor gekümmert hast.'],
  },
  {
    id: 'fang_mondmotte', title: 'Mondlicht im Wind', kind: 'catch', species: ['mondmotte'],
    hint: 'Pit (Windkamm): Mondmotte fangen',
    ask: ['Flieger-Fan Pit|Auf dem Windkamm tanzen Mondmotten im Wind. Sie sind selten und ganz hell.', 'Pit|Fang eine, und der Windstein gehört dir.'],
    again: ['Pit|Hast du die Mondmotte schon? Oben am Windkamm, im Gras.'],
    done: ['Pit|Eine Mondmotte! Sie leuchtet wirklich.', 'Pit|Der Windstein soll dir Glück bringen.'],
    reward: { money: 3000, items: { windstein: 1 } },
    after: ['Pit|Heute Nacht sehe ich nach den Mondmotten. Danke!'],
  },
  {
    id: 'fang_irrlichtwaechter', title: 'Irrlicht im Moor', kind: 'catch', species: ['irrlichtwaechter'],
    hint: 'Tilo (Aschendorf): Irrlichtwächter',
    ask: ['Tilo|Im Nebelmoor treiben Irrlichtwächter umher. Wer sie fängt, versteht die Geister.', 'Tilo|Ich traue mich nicht hin. Du schon? Fang einen.'],
    again: ['Tilo|Noch kein Irrlichtwächter. Im Nebelmoor auf den Holzstegen.'],
    done: ['Tilo|Ein Irrlichtwächter! Er schaut mich an ... uh ... das war genug.', 'Tilo|Der Mondstein hat einen kalten Glanz. Nimm ihn.'],
    reward: { money: 4000, items: { mondstein: 1 } },
    after: ['Tilo|Ich habe es dem ganzen Dorf erzählt: Du fängst Geister.'],
  },
  {
    id: 'fang_eishai', title: 'Haie im Eis', kind: 'catch', species: ['eishai'],
    hint: 'Sigrun (Perlinsel): Eishai fangen',
    ask: ['Frostforscherin Sigrun|Auf dem Frostpfad gibt es Eishaie. Niemand weiß, wie sie unter dem Schnee schwimmen.', 'Sigrun|Fang einen, damit ich ihn untersuchen kann.'],
    again: ['Sigrun|Der Eishai lebt im Tiefschnee des Frostpfads. Zieh dich warm an!'],
    done: ['Sigrun|Ein Eishai! Er schwimmt im Schnee. Wahnsinn.', 'Sigrun|Das Forschungsgeld gehört dir.'],
    reward: { money: 4500, items: { goldstein: 2 } },
    after: ['Sigrun|Mein Eishai-Kapitel steht. Danke!'],
  },

  // ---- Trainerin Anja (Aschendorf): Level-Kette
  {
    id: 'level_30', title: 'Anjas Training I', kind: 'level', level: 30,
    hint: 'Anja (Aschendorf): Level 30',
    ask: ['Anja|Ich trainiere Monster für den Kampfsport. Zeig mir, was du kannst: ein Monster auf Level 30.'],
    again: ['Anja|Level 30 hast du noch nicht. Trainiere weiter!'],
    done: ['Anja|Level 30! Der Start ist geschafft.', 'Anja|Nimm das für den Weg.'],
    reward: { money: 2000, items: { kraftelixier: 5 } },
  },
  {
    id: 'level_50', title: 'Anjas Training II', kind: 'level', level: 50,
    hint: 'Anja (Aschendorf): Level 50',
    ask: ['Anja|Jetzt Level 50. Dort trennt sich die Spreu vom Weizen.'],
    again: ['Anja|Ein Monster auf Level 50. Kämpfe gegen Trainer, das bringt am meisten.'],
    done: ['Anja|Level 50! Respekt.', 'Anja|Lebenssaft, der richtige Treibstoff.'],
    reward: { money: 5000, items: { lebenssaft: 3 } },
  },
  {
    id: 'level_70', title: 'Anjas Training III', kind: 'level', level: 70,
    hint: 'Anja (Aschendorf): Level 70',
    ask: ['Anja|Level 70. So stark sind die Elite-Trainer der Liga.'],
    again: ['Anja|Noch nicht Level 70. Du packst das.'],
    done: ['Anja|Level 70! Du gehörst in die Liga.', 'Anja|Goldsteine fangen fast jedes Monster.'],
    reward: { money: 10000, items: { goldstein: 3 } },
  },
  {
    id: 'level_90', title: 'Anjas Training IV', kind: 'level', level: 90,
    hint: 'Anja (Aschendorf): Level 90',
    ask: ['Anja|Level 90. Das schaffen nur Leute mit viel Geduld. Und Vorräten.'],
    again: ['Anja|Level 90. Der Kampfturm und der Schlafende sind gute Trainingspartner.'],
    done: ['Anja|Level 90! Ich fasse es nicht.', 'Anja|Mehr kann ich dir nicht beibringen. Aber das hier kann ich dir geben.'],
    reward: { money: 25000, items: { goldstein: 5 } },
    after: ['Anja|Level 90. Du bist die Messlatte für alle anderen.'],
  },

  // ---- Reporter Kai (Aeternum, nach der Liga): Kampfturm
  {
    id: 'turm_1', title: 'Turm-Reportage I', kind: 'tower', wins: 1,
    hint: 'Kai (Aeternum): 1 Turm-Serie',
    ask: ['Kai|Ich schreibe für die Aeternum-Zeitung über den Kampfturm. Fünf Kämpfe am Stück, ohne Heilen.', 'Kai|Gewinn eine Serie, dann habe ich eine Titelseite.'],
    again: ['Kai|Noch keine Serie gewonnen. Der Turm steht im Gebäude rechts neben der Nacht-Arena.'],
    done: ['Kai|Eine Serie! Die Titelseite steht!', 'Kai|Das ist dein Anteil am Honorar.'],
    reward: { money: 3000, items: { hyperheiler: 3 } },
  },
  {
    id: 'turm_3', title: 'Turm-Reportage II', kind: 'tower', wins: 3,
    hint: 'Kai (Aeternum): 3 Turm-Serien',
    ask: ['Kai|Die Leser wollen mehr. Drei gewonnene Serien insgesamt.'],
    again: ['Kai|Drei gewonnene Serien. Du hast bisher weniger.'],
    done: ['Kai|Drei Serien! Du bist das Gesicht des Kampfturms.', 'Kai|Und hier das Honorar.'],
    reward: { money: 8000, items: { goldstein: 3 } },
  },
  {
    id: 'turm_10', title: 'Turm-Reportage III', kind: 'tower', wins: 10,
    hint: 'Kai (Aeternum): 10 Turm-Serien',
    ask: ['Kai|Zehn Serien. Das hat noch niemand geschafft. Ich glaube auch nicht, dass du es schaffst.'],
    again: ['Kai|Zehn gewonnene Serien. Das wird eine Legende.'],
    done: ['Kai|Zehn! Ich schreibe eine Sonderausgabe.', 'Kai|Die gehört nur dir.'],
    reward: { money: 20000, items: { goldstein: 5 } },
    after: ['Kai|Du bist die Legende vom Kampfturm. Ich habe es schriftlich.'],
  },
];
