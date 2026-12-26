// Zweite Trainer in den Arenen (Arena-Schüler). Format wie trainers.js.

export const TRAINERS_ARENA = {
  fenja: {
    name: 'Gärtnerin Fenja', team: [{ species: 'laubi', level: 9 }, { species: 'fluffo', level: 9 }], reward: 300,
    intro: ['Hecken schneiden ist Kunst. Kämpfen auch!'], win: ['Du schneidest besser ab als ich.'], after: ['Kira wartet am Ende der Hecken.'],
  },
  svea: {
    name: 'Taucherin Svea', team: [{ species: 'tropfi', level: 15 }, { species: 'quallo', level: 15 }], reward: 700,
    intro: ['Ein Steg ist nur so gut wie sein Pegel. Kämpfen wir!'], win: ['Abgetaucht.'], after: ['Meeri liebt Wasser mehr als Menschen.'],
  },
  jarno: {
    name: 'Elektriker Jarno', team: [{ species: 'zappel', level: 20 }, { species: 'ampero', level: 21 }], reward: 900,
    intro: ['Strom? Den schalte ich ein, wann ich will!'], win: ['Kurzschluss.'], after: ['Such die Bodenschalter. Zwei Sperren, zwei Schalter.'],
  },
  hagen: {
    name: 'Steinmetz Hagen', team: [{ species: 'kiesel', level: 25 }, { species: 'brockus', level: 26 }], reward: 1100,
    intro: ['Steinschlag wartet nicht. Ich auch nicht!'], win: ['Gebrochen.'], after: ['Geh nur, wenn die Reihe still ist.'],
  },
  lotta: {
    name: 'Segelfliegerin Lotta', team: [{ species: 'pieps', level: 30 }, { species: 'wolkina', level: 31 }, { species: 'kolibrix', level: 31 }], reward: 1300,
    intro: ['Der Wind trägt nur, wer sich tragen lässt!'], win: ['Der Wind hat gedreht.'], after: ['Lass dich vom Wind nach oben tragen.'],
  },
  ottilie: {
    name: 'Medium Ottilie', team: [{ species: 'schemi', level: 37 }, { species: 'nebuli', level: 38 }], reward: 1500,
    intro: ['Spiegel lügen. Geister auch. Ich nicht!'], win: ['Du hast mich durchschaut.'], after: ['Der rechte Spiegel schweigt, und nur er führt weiter.'],
  },
  kerstin: {
    name: 'Schmiedin Kerstin', team: [{ species: 'zunderfux', level: 44 }, { species: 'glimmo', level: 44 }], reward: 1800,
    intro: ['Heiß ist nur der Anfang. Komm näher!'], win: ['Abgekühlt.'], after: ['Tritt erst vor, wenn die Reihe nicht lodert.'],
  },
  berit: {
    name: 'Händlerin Berit', team: [{ species: 'hortino', level: 49 }, { species: 'kuhloss', level: 50 }], reward: 2000,
    intro: ['Perlenvorhänge öffnen sich nur für Sieger!'], win: ['Der Vorhang ist offen.'], after: ['Perla wartet. Sie ist stur.'],
  },
  ylva: {
    name: 'Eisläuferin Ylva', team: [{ species: 'frostel', level: 55 }, { species: 'raureif', level: 56 }], reward: 2200,
    intro: ['Auf dem Eis zählt der Anlauf. Los!'], win: ['Ausgerutscht.'], after: ['Such Kanten, an denen du hängen bleibst.'],
  },
  kolja: {
    name: 'Schattenläufer Kolja', team: [{ species: 'nachtfang', level: 60 }, { species: 'finsterhirsch', level: 61 }], reward: 2500,
    intro: ['Im Dunkeln sieht man, wer wirklich sucht.'], win: ['Licht aus.'], after: ['Die Schatten-Sperren öffnen sich über Bodenschalter.'],
  },
};
