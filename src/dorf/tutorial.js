// Tutorial im Heimatdorf: Meisterin Aldis zeigt beim ersten Spiel das Dorf, erklärt nach der Klassenwahl die
// Fähigkeiten und öffnet dann das Portal. Texte: data/story/tutorial.js. Filme laufen über game.spieleFilm (src/world/film.js).
//
// flags.tutorial: 'rundgang' (Begrüßung läuft) → 'klasse' (wartet auf die Klassenwahl) → 'fertig'.
// Alte Spielstände ohne den Merker gelten als fertig (sie kennen das Spiel schon).

import { MENTORIN, RUNDGANG, STATIONEN, ZUM_STEIN, NOCH_NICHT, KLASSE_GEWAEHLT, STUFEN_ERKLAERT, ABSCHLUSS } from '../../data/story/tutorial.js';
import { FAEHIGKEITEN, rang } from '../../data/abenteuer/faehigkeiten.js';
import { DORF_TAFEL, DORF_KISTE, DORF_PORTAL } from './dorf.js';

export const tutorialFertig = (flags) => !flags?.tutorial || flags.tutorial === 'fertig';

/** Wo die Stationen im Dorf stehen (die Dinge lassen sich verschieben, darum aus dem Dorf gelesen). */
export function stationen(dorf) {
  const von = (art, sonst) => { const o = dorf?.objekte?.find((x) => x.art === art); return o ? [o.x, o.y] : sonst; };
  return {
    runenstein: von('runenstein', [2, 5]), dungeon: von('dungeonportal', [3, 5]), portal: von('reiseportal', [DORF_PORTAL.x, DORF_PORTAL.y]),
    tafel: [DORF_TAFEL.x, DORF_TAFEL.y], kiste: [DORF_KISTE.x, DORF_KISTE.y],
  };
}

/** Film-Schritte des Rundgangs. */
export function rundgangFilm(profil, dorf) {
  const orte = stationen(dorf);
  const s = [
    { ohneLeute: true },
    { figur: 'aldis', look: MENTORIN.look, bei: [4, 1], dir: 'left' },
    { geh: 'aldis', bei: [1, 0], tempo: 1.4 },                      // kommt auf dich zu
    { dreh: 'aldis', zu: 'ich' },
    { emote: 'aldis', zeichen: '!' },
    { sag: RUNDGANG(profil) },
  ];
  for (const st of STATIONEN) {
    const [x, y] = orte[st.ort];
    s.push({ kamera: [x, y + 0.5], dauer: 1.1 }, { warte: 0.3 }, { sag: st.text });
  }
  s.push({ kamera: null, dauer: 0.9 }, { dreh: 'aldis', zu: 'ich' }, { sag: ZUM_STEIN });
  return s;
}

/** Was eine Fähigkeit am Anfang kann und wie sie sich mit den Stufen verändert (für Aldis' Erklärung). */
export function faehigkeitSaetze(klasse) {
  const out = [];
  for (const f of Object.values(FAEHIGKEITEN).filter((x) => x.klasse === klasse)) {
    out.push(`Aldis|${f.name} (${f.taste}): ${f.stufen[1]}`);
    const mitte = f.stufen[5] ?? f.stufen[3];
    if (mitte) out.push(`Aldis|Als ${rang(5)} auf Stufe 5: ${mitte}`);
    if (f.stufen[10]) out.push(`Aldis|Als ${rang(10)} auf Stufe 10: ${f.stufen[10]}`);
    out.push(`Aldis|Und auf Stufe 20, der Meisterstufe, heißt sie „${f.meister}“.`);
  }
  return out;
}

/** Film-Schritte nach der Klassenwahl. */
export function klasseFilm(klasse) {
  return [
    { figur: 'aldis', look: MENTORIN.look, bei: [2, 0], dir: 'left' },
    { dreh: 'aldis', zu: 'ich' },
    { emote: 'aldis', zeichen: '♪' },
    { sag: KLASSE_GEWAEHLT[klasse] ?? KLASSE_GEWAEHLT.krieger },
    { sag: faehigkeitSaetze(klasse) },
    { sag: STUFEN_ERKLAERT },
    { sag: ABSCHLUSS },
    { ton: 'jingle' },
    { weg: 'aldis', rauch: true },
  ];
}

/** Steuert das Tutorial für ein Spiel (game.js). */
export class Tutorial {
  constructor(g) { this.g = g; }

  /** Neues Spiel: nach dem Erstellen der Figur. */
  start() {
    const g = this.g;
    g.flags.tutorial = 'rundgang';
    g.spieleFilm(rundgangFilm(g.flags.profil ?? { name: 'Hüter', dorfname: 'deinem Dorf' }, g.flags.dorf), () => {
      g.flags.tutorial = 'klasse';
      g.save();
    });
  }

  /** Am Runenstein wurde eine Klasse gewählt. Gibt true zurück, wenn jetzt die Erklärung läuft. */
  klasseGewaehlt(klasse) {
    const g = this.g;
    if (g.flags.tutorial !== 'klasse' && g.flags.tutorial !== 'rundgang') return false;
    g.auswahl?.close?.();
    g.spieleFilm(klasseFilm(klasse), () => {
      g.flags.tutorial = 'fertig';
      g.save();
    });
    return true;
  }

  /** Das Portal: Ist es schon offen? Sonst ein Hinweis. */
  portalOffen() {
    if (tutorialFertig(this.g.flags)) return true;
    this.g.dialog.open(NOCH_NICHT);
    return false;
  }
}
