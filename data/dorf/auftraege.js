// Auftragstafel im Heimatdorf: wer etwas bestellt, was man liefern kann und was es dafür gibt (Logik: src/dorf/auftraege.js).

/** Leute aus der Gegend, die Aufträge an die Tafel hängen. */
export const LEUTE = [
  { name: 'Oma Erna', text: 'Ich backe für meine Enkel und brauche noch ein paar Sachen.' },
  { name: 'Ritter Bodo', text: 'Für die lange Reise zum Schloss brauche ich Proviant.' },
  { name: 'Zwerg Grimbart', text: 'Im Zwergenberg wird gefeiert! Bring uns etwas mit.' },
  { name: 'Fischer Jan', text: 'Mein Boot ist leck und meine Vorräte leer.' },
  { name: 'Kräuterhexe Mira', text: 'Für einen geheimen Trank. Frag lieber nicht, wofür.' },
  { name: 'Prinzessin Lea', text: 'Ich plane ein großes Fest im Schloss.' },
  { name: 'Händlerin Suki', text: 'Meine Kunden in der Stadt fragen danach.' },
  { name: 'Kind Paul', text: 'Ich will meiner Mama eine Überraschung machen!' },
  { name: 'Bürgermeister Hold', text: 'Für das Dorffest am Wochenende.' },
  { name: 'Bardin Fee', text: 'Wer singt, muss auch gut essen.' },
];

/** Was man sich wünschen kann und ab welcher Dorfstufe. */
export const WUENSCHE = {
  weizen: 1, karotte: 1, erdbeere: 1, ei: 1, milch: 1, brot: 1, erz: 1, kuerbis: 1,
  kuchen: 2, eisen: 2, mehl: 2, honig: 2, holz: 2, pfannkuchen: 2, wolle: 2, fisch_karpfen: 2, fisch_barsch: 2,
  flachs: 3, leinen: 3, muschel: 3, honigkuchen: 3, trueffel: 3, pullover: 3, fisch_hering: 3,
  trueffelbrot: 4,
  kristall: 4, edel_saphir: 4,
  edel_topas: 3,
};

/** So viele Aufträge hängen gleichzeitig an der Tafel (je Dorfstufe 1..5). */
export const AUFTRAEGE_OFFEN = [2, 3, 3, 4, 5];

/** Nach einem erledigten Auftrag kommt nach so vielen Minuten ein neuer. Am nächsten Tag hängen alle neu. */
export const NACHSCHUB_MIN = 10;

/** Chance, dass ein Auftrag einen besonderen Bauplan als Belohnung hat (nur solange es noch welche gibt). */
export const PLAN_CHANCE = 0.3;
