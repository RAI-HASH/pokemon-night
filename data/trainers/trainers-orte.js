// Trainer der neuen Dörfer und Städte (data/maps/orte.js): ein Trainer je Dorf, zwei je Stadt.
// Teams, Namen und Sprüche entstehen aus den Angaben des Ortes (lv, arten, thema).

import { ORTE, trainerId } from '../maps/orte.js';

const TITEL = {
  land: ['Bauer', 'Gärtnerin', 'Wanderer', 'Imkerin'],
  kueste: ['Angler', 'Matrosin', 'Strandläufer', 'Fischerin'],
  fels: ['Bergmann', 'Steinmetzin', 'Kletterer', 'Schieferbrecher'],
  strom: ['Tüftlerin', 'Elektriker', 'Techniker', 'Kabelleger'],
  wind: ['Drachenflieger', 'Windläuferin', 'Wanderer', 'Segelmacherin'],
  moor: ['Torfstecher', 'Sammlerin', 'Fährmann', 'Schilfschneiderin'],
  asche: ['Schmied', 'Köhlerin', 'Heizer', 'Funkenmeisterin'],
  frost: ['Eisfischer', 'Skiläuferin', 'Pelzjäger', 'Schlittenfahrerin'],
  gipfel: ['Pilgerin', 'Sterngucker', 'Wächter', 'Grübler'],
};
const NAMEN = ['Henk', 'Lotte', 'Bruno', 'Fenja', 'Ole', 'Jasper', 'Mara', 'Tilda', 'Karl', 'Svenja', 'Yannik', 'Greta', 'Paul', 'Heidi', 'Jonte', 'Nele'];
const INTRO = [
  ['Ein Fremder in unserem Ort! Kämpfen wir?'],
  ['Du siehst stark aus. Zeig mal, was du kannst!'],
  ['Mein Team und ich haben lange nicht gekämpft. Los!'],
  ['Wer durch unseren Ort läuft, muss sich einem Kampf stellen!'],
];
const WIN = [['Du bist besser, als du aussiehst.'], ['Au! Da habe ich wohl zu wenig trainiert.'], ['Gut gekämpft!']];
const AFTER = [['Komm gern wieder vorbei!'], ['Unser Ort hat noch mehr zu bieten, schau dich um.'], ['Meine Monster ruhen sich jetzt aus.']];

function trainerFuer(o, i, anzahl, hash) {
  const titel = TITEL[o.thema][(hash + i) % TITEL[o.thema].length];
  const name = NAMEN[(hash * 3 + i * 5) % NAMEN.length];
  const team = [];
  for (let k = 0; k < anzahl; k++) team.push({ species: o.arten[(k + i) % o.arten.length], level: o.lv + k + (i ? 1 : 0) });
  return {
    name: `${titel} ${name}`,
    team,
    reward: o.lv * 25 + i * 100,
    intro: INTRO[(hash + i) % INTRO.length],
    win: WIN[(hash + i) % WIN.length],
    after: AFTER[(hash + i) % AFTER.length],
  };
}

export const TRAINERS_ORTE = {};
ORTE.forEach((o, n) => {
  const anzahl = o.typ === 'stadt' ? 2 : 1;
  for (let i = 0; i < anzahl; i++) TRAINERS_ORTE[trainerId(o, i)] = trainerFuer(o, i, o.typ === 'stadt' ? 3 : 2, n);
});
