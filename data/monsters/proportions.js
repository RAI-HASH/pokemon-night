// Proportionen je Monster (Erklärung: src/monsters/proportions.js).
//   head: Kopfgröße (1 = wie gezeichnet)   tall: Körperlänge (1 = wie gezeichnet)
//   ears: false, wenn "ears" Flügel/Flossen sind und nicht zum Kopf gehören
//   false = unverändert lassen (die Zeichnung ist schon so gedacht)
// Nicht eingetragene Monster bekommen den Standard (head 0.88, tall 1.12).

export const PROPORTIONS = {
  glimmo: { head: 0.86, tall: 1.14 }, tropfi: { head: 0.86, tall: 1.14 }, laubi: { head: 0.86, tall: 1.14 },
  fluffo: { head: 0.88, tall: 1.12 }, zappel: { head: 0.86, tall: 1.14 },
  ampero: false, kiesel: { head: 0.9, tall: 1.1 }, brockus: false,
  pieps: { head: 0.9, tall: 1.1, ears: false }, wolkina: false, schemi: { head: 0.88, tall: 1.06 },
  nebuli: false, moosling: { head: 0.92, tall: 1.08 }, quallo: false,
  haselmon: false, funkwurm: false, tuempelo: false, klippkrab: false, laternix: false, hortino: false, zapfstein: false,
  kolibrix: { head: 0.9, tall: 1.08, ears: false },
  zunderfux: { head: 0.84, tall: 1.16 }, distax: { head: 0.86, tall: 1.14 },
  mondmotte: { head: 0.9, tall: 1.1, ears: false }, spuligel: { head: 0.9, tall: 1.08 },
};
