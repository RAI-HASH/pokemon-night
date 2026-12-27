// Outfits der beiden Klassen: je 5 Looks (am Runenstein oder im Waffenhaus wählen). Bild: src/world/outfitbild.js.
//
// Magier: Kapuze und Robe (düster), leuchtende Augen im Schatten der Kapuze.
// Krieger: Helm, Rüstung, Umhang.

export const OUTFITS = {
  magier: [
    { name: 'Schattenkutte', text: 'Schwarze Kutte mit violettem Saum.', art: 'kapuze', robe: '#1c1828', hell: '#2e2840', saum: '#8a5ae8', mantel: '#141020', augen: '#c89aff', deko: 'runen' },
    { name: 'Sternenmantel', text: 'Nachtblau mit goldenen Sternen.', art: 'kapuze', robe: '#141c3e', hell: '#24306a', saum: '#e8c048', mantel: '#0e1430', augen: '#ffe890', deko: 'sterne' },
    { name: 'Blutmond', text: 'Dunkelrot, rote Augen, Knochenschnalle.', art: 'kapuze', robe: '#2a0e14', hell: '#4a1820', saum: '#d0303a', mantel: '#1a080c', augen: '#ff4a4a', deko: 'schaedel' },
    { name: 'Frostseher', text: 'Tiefblau, eisige Runen und weißer Pelz.', art: 'kapuze', robe: '#10283a', hell: '#1e4058', saum: '#9ae0ff', mantel: '#e8f0f8', augen: '#bff4ff', deko: 'eis' },
    { name: 'Seelenfeuer', text: 'Schwarz-grün mit geisterhaften Flammen.', art: 'kapuze', robe: '#0e1a14', hell: '#1a2e22', saum: '#5aff9a', mantel: '#08120c', augen: '#7affb0', deko: 'flammen' },
  ],
  krieger: [
    { name: 'Eisenwächter', text: 'Stahlhelm mit Sehschlitz, blauer Wappenrock.', art: 'helm', platte: '#9aa4b4', hell: '#d8e0ea', dunkel: '#5a6474', rock: '#2f55b0', umhang: '#24407e', deko: 'kamm', schmuck: '#e8c040' },
    { name: 'Goldritter', text: 'Goldene Rüstung mit roter Feder.', art: 'helm', platte: '#d8a830', hell: '#fff0a0', dunkel: '#8a6418', rock: '#b02a2a', umhang: '#8a1a1a', deko: 'feder', schmuck: '#e83a3a' },
    { name: 'Nachtklinge', text: 'Schwarze Stachelrüstung, rot glühendes Visier.', art: 'helm', platte: '#2e2e3a', hell: '#5a5a6e', dunkel: '#16161e', rock: '#4a0e14', umhang: '#1a1a22', deko: 'stacheln', schmuck: '#ff3a3a', glut: '#ff3a3a' },
    { name: 'Drachentöter', text: 'Bronze-Schuppen und Hörnerhelm.', art: 'helm', platte: '#5a8a4a', hell: '#a8d08a', dunkel: '#2e4a26', rock: '#8a5a1a', umhang: '#3a2a1a', deko: 'hoerner', schmuck: '#e8dcc0' },
    { name: 'Frostwolf', text: 'Silberrüstung mit Wolfshelm und Pelzkragen.', art: 'helm', platte: '#c8d4e0', hell: '#ffffff', dunkel: '#7a8898', rock: '#3a6a8a', umhang: '#5a6a7a', deko: 'ohren', schmuck: '#e8e0d0', pelz: '#e8e4dc', glut: '#8ad8ff' },
  ],
};

/** Gewähltes Outfit (oder null, wenn ausgeschaltet). */
export function outfitVon(flags) {
  const klasse = flags.klasse === 'magier' ? 'magier' : 'krieger';
  const i = flags.outfit?.[klasse] ?? 0;
  return i < 0 ? null : OUTFITS[klasse][i] ?? OUTFITS[klasse][0];
}

/** Kurzform fürs Senden an den Mitspieler: 'magier:2', '' = keins. */
export const outfitKey = (flags) => { const o = outfitVon(flags); return o ? `${flags.klasse === 'magier' ? 'magier' : 'krieger'}:${OUTFITS[flags.klasse === 'magier' ? 'magier' : 'krieger'].indexOf(o)}` : ''; };
export const outfitAusKey = (k) => { if (!k) return null; const [kl, i] = String(k).split(':'); return OUTFITS[kl]?.[+i] ?? null; };
