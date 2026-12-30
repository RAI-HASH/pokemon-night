// Bedingungen für Wächter, Türen und Sperren. Reine Funktionen: gut testbar, kein Browser nötig.
//
// Eine Bedingung ("req") ist ein Objekt mit einem dieser Felder:
//   { ability: 'sichel' }    Fähigkeit vorhanden
//   { defeated: 'kira' }     Trainer besiegt
//   { badge: 'Blatt-Siegel' } Orden vorhanden
//   { flag: 'abkuerzung1' }  Merker gesetzt (z. B. von einer Einbahn-Tür)
//   { starter: true }        Start-Monster ist schon gewählt
//   { not: req }             das Gegenteil
//   { all: [req, ...] }      alle müssen gelten
//   { any: [req, ...] }      eine reicht
// Ohne req (undefined) ist alles erlaubt.

export function meets(flags, req) {
  if (!req) return true;
  if (req.all) return req.all.every((r) => meets(flags, r));
  if (req.any) return req.any.some((r) => meets(flags, r));
  if (req.ability) return !!flags.abilities?.[req.ability];
  if (req.defeated) return !!flags.defeated?.[req.defeated];
  if (req.badge) return !!flags.badges?.includes(req.badge);
  if (req.not) return !meets(flags, req.not);
  if (req.starter) return !!flags.starter;
  if (req.flag) return !!flags.set?.[req.flag];
  return true;
}

/**
 * Wie meets, aber für den Spielmodus ohne Monster (data/spielmodus.js): Alles, was nur über Kämpfe erreichbar wäre
 * (besiegte Trainer, Orden, Start-Monster, Fähigkeiten aus Arenen), gilt als erfüllt. Merker (flag) zählen weiter normal.
 */
export function meetsOhneKampf(flags, req, streng = false) {
  if (!req) return true;
  if (req.all) return req.all.every((r) => meetsOhneKampf(flags, r, streng));
  if (req.any) return req.any.some((r) => meetsOhneKampf(flags, r, streng));
  if (req.not) return !meetsOhneKampf(flags, req.not, streng);
  if (req.flag) return !!flags.set?.[req.flag];
  return !streng;                                                      // streng (für „taucht erst auf, wenn …“): Kampfziele gelten als NICHT erreicht
}
