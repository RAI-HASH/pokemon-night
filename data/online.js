// Zusammen spielen über Supabase (src/online/online.js). Diese Adresse und der "publishable" Schlüssel sind öffentlich
// gedacht (sie stehen in jeder Web-App). Wer was sehen darf, regelt die Datenbank selbst: nur die zwei Spieler einer Welt.
export const SUPABASE = {
  url: 'https://eqbrojxaktqctmboqygm.supabase.co',
  key: 'sb_publishable_Us9ziqHadF95arpGDN2wBQ_uDuTevmD',
  bibliothek: 'https://esm.sh/@supabase/supabase-js@2.121.0',
};

/** So oft wird der Spielstand hochgeladen (Sekunden) und so oft die eigene Position gesendet. */
export const HOCHLADEN_ALLE = 20;
export const POSITION_ALLE = 0.12;
