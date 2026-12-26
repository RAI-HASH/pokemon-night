// Proportionen je Monster (Erklärung: src/monsters/proportions.js).
//   head: Kopfgröße (1 = wie gezeichnet)   tall: Körperlänge (1 = wie gezeichnet)
//   ears: false, wenn "ears" Flügel/Flossen sind und nicht zum Kopf gehören
//   false = unverändert lassen (die Zeichnung ist schon so gedacht)
// Nicht eingetragene Monster bekommen den Standard (head 0.88, tall 1.12).

export const PROPORTIONS = {
  // die 14 ersten Monster (Konzeptbild-Stil) und die Natur-Monster sind schon so gezeichnet, wie sie sein sollen
  glimmo: false, tropfi: false, laubi: false, fluffo: false, zappel: false, ampero: false, kiesel: false,
  brockus: false, pieps: false, wolkina: false, schemi: false, nebuli: false, moosling: false, quallo: false,
  haselmon: false, rankviper: false, zangor: false, nachtfang: false, ruedan: false, kuhloss: false, zackosaur: false, donnerwyrm: false, saegehai: false, sturzaar: false, funkwurm: false, tuempelo: false, klippkrab: false, laternix: false, hortino: false, zapfstein: false,
  frostel: false, raureif: false, gletscherrind: false, eishai: false, finsterhirsch: false, schattenfalke: false, sternenwisch: false,
  kolibrix: false, zunderfux: false, distax: false, mondmotte: false, spuligel: false,
};
