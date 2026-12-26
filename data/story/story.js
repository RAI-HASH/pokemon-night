// Die Hauptgeschichte als Daten: Figuren und Szenen, die an die Karten "angehängt" werden (data/maps/index.js).
//
// Handlung in Kürze:
//  - Rhea, deine Freundin aus Startdorf, ist die Rivalin. Fünf Kämpfe begleiten die Reise (rhea_1 ... rhea_5).
//  - Der "Zirkel der Letzten Nacht" sammelt die Kraft der Kristalle, um "den Schlafenden" unter dem Nachtgipfel zu wecken.
//    Dazu braucht er die drei Ruinenschlüssel. Die kann nur holen, wer die Hüter besiegt: also lässt der Zirkel dich laufen.
//  - Magister Vael, der Anführer, wartet auf dem Nachtgipfel vor dem Eingang zur Liga.
//
// STORY_NPCS:   { karte: [ npc, ... ] }    Figuren (Felder wie in den Karten: x, y, dir, look, trainer, sight, text, from, until)
// STORY_EVENTS: { karte: [ ereignis ] }    Szenen: { id, area: {x,y,w,h}, requires?, lines, battle?, sets? }
//   Betritt man das Gebiet, läuft der Text einmal. Mit "battle" folgt danach der Kampf. Merker: "ev_<id>".

import { TRAINERS_STORY as T } from '../trainers/trainers-story.js';

const NACHT = 'Nacht-Siegel';

export const STORY_NPCS = {
  startdorf: [
    {
      x: 13, y: 6, dir: 'down', look: 'granny',
      text: [
        'Oda|Ah, da seid ihr. Alt genug für die Reise.',
        'Oda|Seht ihr die Kristalle in den Höhlen? Sie leuchten nachts schwächer als früher.',
        'Oda|Die Alten sagen: Unter dem Nachtgipfel schläft etwas. Die Kristalle sind sein Atem.',
        'Oda|Sammelt Siegel, wandert weit. Und achtet auf Leute in dunklen Kutten.',
      ],
    },
  ],
  fluesterwald: [
    { x: 7, y: 8, dir: 'left', look: 'rhea', trainer: 'rhea_1', sight: 4, from: { starter: true }, until: { defeated: 'rhea_1' }, text: T.rhea_1.after },
  ],
  kristallhoehle: [
    { x: 8, y: 7, dir: 'down', look: 'zirkel', trainer: 'zk_brann', sight: 4 },
  ],
  route2: [
    { x: 17, y: 7, dir: 'right', look: 'rhea', trainer: 'rhea_2', sight: 4, from: { defeated: 'kira' }, until: { defeated: 'rhea_2' }, text: T.rhea_2.after },
  ],
  bergwerk: [
    { x: 21, y: 5, dir: 'left', look: 'schleier', trainer: 'zk_corvin', sight: 5 },
  ],
  route3: [
    { x: 14, y: 7, dir: 'right', look: 'rhea', trainer: 'rhea_3', sight: 4, from: { defeated: 'funka' }, until: { defeated: 'rhea_3' }, text: T.rhea_3.after },
  ],
  route5: [
    { x: 30, y: 7, dir: 'left', look: 'zirkel', trainer: 'zk_ilka', sight: 4 },
  ],
  geisterturm_2: [
    { x: 17, y: 3, dir: 'left', look: 'schleier', trainer: 'zk_selke', sight: 5 },
  ],
  aschendorf: [
    { x: 16, y: 20, dir: 'down', look: 'rhea', trainer: 'rhea_4', sight: 4, from: { defeated: 'irma' }, until: { defeated: 'rhea_4' }, text: T.rhea_4.after },
    { x: 26, y: 8, dir: 'left', look: 'zirkel', trainer: 'zk_joran', sight: 4 },
  ],
  perlinsel: [
    { x: 19, y: 14, dir: 'left', look: 'schleier', trainer: 'zk_tarek', sight: 4 },
  ],
  nachtgipfel: [
    { x: 12, y: 10, dir: 'down', look: 'rhea', trainer: 'rhea_5', sight: 2, until: { defeated: 'rhea_5' }, text: T.rhea_5.after },
    { x: 12, y: 5, dir: 'down', look: 'magister', trainer: 'vael', sight: 2, until: { defeated: 'vael' }, text: T.vael.after },
  ],
};

export const STORY_EVENTS = {
  startdorf: [
    {
      id: 'prolog',
      area: { x: 0, y: 0, w: 24, h: 20 },
      requires: { not: { starter: true } },
      lines: [
        'Seit Wochen glimmt der Himmel über dem Nachtgipfel in einem seltsamen Violett.',
        'Die Alten tuscheln. Die Kristalle in den Höhlen flackern.',
        'Älteste Oda hat dich und deine Freundin Rhea zu sich gerufen.',
        'Sprich mit Oda und wähle dein erstes Monster. Dann beginnt deine Reise.',
      ],
    },
  ],
  fluesterwald: [
    { id: 'rhea_1', area: { x: 3, y: 7, w: 4, h: 3 }, requires: { starter: true }, lines: T.rhea_1.intro, battle: 'rhea_1' },
  ],
  kristallhoehle: [
    { id: 'zk_brann', area: { x: 3, y: 8, w: 12, h: 2 }, lines: T.zk_brann.intro, battle: 'zk_brann' },
  ],
  route2: [
    { id: 'rhea_2', area: { x: 18, y: 6, w: 4, h: 3 }, requires: { defeated: 'kira' }, lines: T.rhea_2.intro, battle: 'rhea_2' },
  ],
  bergwerk: [
    { id: 'zk_corvin', area: { x: 17, y: 4, w: 5, h: 3 }, lines: T.zk_corvin.intro, battle: 'zk_corvin' },
  ],
  route3: [
    { id: 'rhea_3', area: { x: 15, y: 6, w: 4, h: 3 }, requires: { defeated: 'funka' }, lines: T.rhea_3.intro, battle: 'rhea_3' },
  ],
  route5: [
    { id: 'zk_ilka', area: { x: 28, y: 6, w: 3, h: 3 }, lines: T.zk_ilka.intro, battle: 'zk_ilka' },
  ],
  geisterturm_2: [
    { id: 'zk_selke', area: { x: 12, y: 3, w: 5, h: 2 }, lines: T.zk_selke.intro, battle: 'zk_selke' },
  ],
  aschendorf: [
    { id: 'rhea_4', area: { x: 14, y: 19, w: 5, h: 3 }, requires: { defeated: 'irma' }, lines: T.rhea_4.intro, battle: 'rhea_4' },
    { id: 'zk_joran', area: { x: 22, y: 7, w: 4, h: 3 }, lines: T.zk_joran.intro, battle: 'zk_joran' },
  ],
  perlinsel: [
    { id: 'zk_tarek', area: { x: 14, y: 13, w: 5, h: 3 }, lines: T.zk_tarek.intro, battle: 'zk_tarek' },
  ],
  aeternum: [
    {
      id: 'vael_aeternum',
      area: { x: 1, y: 10, w: 30, h: 13 },
      lines: [
        'Ein Mann in dunklem Umhang erwartet dich auf dem Platz.',
        'Vael|Drei Schlüssel. Ein Kind hat geschafft, was dem Zirkel nie gelang.',
        'Vael|Die Hüter der Ruinen öffnen nur dem, der sie besiegt. Wir waren zu schwach.',
        'Vael|Ich bin Magister Vael. Ich danke dir, dass du das Tor geöffnet hast.',
        'Vael|Hinter dem Nachtgipfel schläft er, der die Sterne trinkt. Heute Nacht wecke ich ihn.',
        'Vael|Wer ihn sieht, fürchtet die Dunkelheit nie wieder. Es wird keine andere mehr geben.',
        'Vael|Folge mir, wenn du willst. Du wirst zu spät kommen.',
        `Vael verschwindet zwischen den Ruinen. Das Tor nach Norden bleibt dir zu, bis du das ${NACHT} trägst.`,
      ],
    },
  ],
  nachtgipfel: [
    { id: 'rhea_5', area: { x: 11, y: 10, w: 3, h: 2 }, lines: T.rhea_5.intro, battle: 'rhea_5' },
    { id: 'vael', area: { x: 10, y: 5, w: 5, h: 2 }, lines: T.vael.intro, battle: 'vael' },
  ],
  liga_5: [
    {
      id: 'ende',
      area: { x: 1, y: 2, w: 8, h: 8 },
      requires: { defeated: 'aeon' },
      sets: 'spiel_durchgespielt',
      lines: [
        'Aeon|Du hast mich besiegt. Die Liga hat einen neuen Champion.',
        'Hoch über der Halle beginnen die Kristalle zu leuchten, so hell wie seit Jahrhunderten nicht.',
        'Rhea|Hey! Du hast es wirklich getan! Ich bin so wütend. Und so stolz.',
        'Rhea|Nächstes Mal bin ich dran. Aber jetzt komm, ich lade dich zum Essen ein.',
        'Oda hat recht behalten: Die Nacht ist kein Feind. Sie ist nur der Teil des Tages, den man nicht allein durchstehen muss.',
        'ENDE von Kapitel 1. Die Welt steht dir weiter offen: Monster fusionieren, sammeln, die Liga erneut herausfordern.',
      ],
    },
  ],
};
