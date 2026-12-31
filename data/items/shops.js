// Waren der Läden. "stock" = Gegenstände aus items.js, in der Reihenfolge der Anzeige.
// Ohne price kostet ein Gegenstand das Doppelte seines Werts (wert), z. B. Edelsteine beim Juwelier.

export const SHOPS = {
  laden: {
    name: 'Krämer',
    stock: ['heiltrank', 'kraftelixier', 'lebenssaft'],
  },
  steine: {
    name: 'Juwelier',
    stock: ['edel_topas', 'edel_rubin', 'edel_smaragd', 'edel_saphir', 'edel_amethyst'],
  },
};

/** Preis eines Gegenstands im Laden. */
export const preisVon = (item) => item?.price ?? (item?.wert ?? 0) * 2;
