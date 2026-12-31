// Alle Karten an einem Ort (das Spiel und die Tests lesen von hier). Neue Karte: oben importieren, unten eintragen.

import { STADTMAUERN } from './stadtmauer.js';
import { stadtmauerBauen } from '../../src/world/stadtmauer.js';
import startdorf from './startdorf.js';
import fluesterwald from './fluesterwald.js';
import kristallhoehle from './kristallhoehle.js';
import kristallstadt from './kristallstadt.js';
import route2 from './route2.js';
import { pflegehaus, laden, wohnhaus, arena } from './innen.js';
import { pflegehausKS, ladenKS } from './innen-kristallstadt.js';
import salzbucht from './salzbucht.js';
import { pflegehausSB, ladenSB, arenaWasser } from './innen-salzbucht.js';
import voltburg from './voltburg.js';
import floszroute from './floszroute.js';
import route3 from './route3.js';
import felsheim from './felsheim.js';
import bergwerk from './bergwerk.js';
import { pflegehausVB, ladenVB, kraftwerk, arenaElektro } from './innen-voltburg.js';
import { pflegehausFH, ladenFH, arenaGestein } from './innen-felsheim.js';
import route4 from './route4.js';
import windkamm from './windkamm.js';
import { pflegehausWK, ladenWK, arenaFlug } from './innen-windkamm.js';
import route5 from './route5.js';
import nebelmoor from './nebelmoor.js';
import geisterturm from './geisterturm.js';
import geisterturm_2 from './geisterturm_2.js';
import route6 from './route6.js';
import aschendorf from './aschendorf.js';
import perlinsel from './perlinsel.js';
import frostpfad from './frostpfad.js';
import frostzinne from './frostzinne.js';
import frostheiligtum from './frostheiligtum.js';
import wurzeltempel from './wurzeltempel.js';
import windkamm_ruine from './windkamm_ruine.js';
import aeternum from './aeternum.js';
import kampfturm from './kampfturm.js';
import nachtgipfel from './nachtgipfel.js';
import liga_1 from './liga_1.js';
import liga_2 from './liga_2.js';
import liga_3 from './liga_3.js';
import liga_4 from './liga_4.js';
import liga_5 from './liga_5.js';
import { SPAET_INNEN } from './innen-spaet.js';
import { STORY_NPCS as MONSTER_NPCS } from '../story/story.js';   // alte Figurenplätze (für die Rastfeuer-Suche)
import { GESCHICHTE_NPCS, GESCHICHTE_EVENTS as PROLOG_AKT1, GESCHICHTE_BOSS_ORTE as BOSS_ORTE_AKT1, GESCHICHTE_BOSSE } from '../story/geschichte.js';
import { akteBauen } from '../../src/abenteuer/akte.js';
import { AKT_ORTE } from '../story/akte.js';
import { setzeRastfeuer } from '../../src/world/licht.js';
import { questNpcs } from '../../src/systems/quests/quests.js';
import { TEMPEL_KARTEN } from '../../src/world/tempel.js';
import { PALAST_KARTEN } from '../../src/world/palast.js';
import { safari, safaritor } from './safari.js';
import geheimbasis from './geheimbasis.js';
import steinhaendler from './steinhaendler.js';
import schlafkammer from './schlafkammer.js';
import { withUmwelt, mitFunden } from './umwelt.js';
import { belebe } from '../../src/world/leben.js';
import { baueGasthaeuser } from '../../src/world/gasthaus.js';
import { schmueckeAlle } from '../../src/world/zierde.js';
import { richteAlleEin } from '../../src/world/einrichten.js';
import { ORTE } from './orte.js';
import { baueOrte, findeAnschluss } from '../../src/world/ortbau.js';
import { WILDNISSE } from './wildnis.js';
import { baueWildnisse } from '../../src/world/wildnis.js';
import { STRECKEN } from './strecken.js';
import { verlaengereRouten } from '../../src/world/strecken.js';
import { platziereGeber } from '../../src/world/leben.js';
import { ORT_GEBER } from '../../src/systems/quests/quests-orte.js';
import { RHEA_SPUR } from '../story/rhea-spur.js';
import { CHRONISTEN, mitWahrzeichen } from '../../src/systems/chronik/chronik.js';
import { STADTHAEUSER, ROUTENHAEUSER, DORFHAEUSER } from './stadthaeuser.js';
import { benenneUm } from '../../src/abenteuer/welt.js';
import { verdichteStaedte } from '../../src/world/verdichten.js';

// Rhea-Figuren in den Dörfern (data/story/rhea-spur.js): nur in ihrem Abschnitt der Geschichte zu sehen
const RHEA_FIGUREN = RHEA_SPUR.map((r) => ({ ort: r.ort, look: 'rhea', npc: { trainer: r.id, text: r.after, ...(r.from ? { from: r.from } : {}), ...(r.until ? { until: r.until } : {}) } }));

const AKTE_2_BIS_9 = akteBauen();                 // Akt II–IX (data/story/akte.js)
const GESCHICHTE_EVENTS = { ...PROLOG_AKT1 };
for (const [k, l] of Object.entries(AKTE_2_BIS_9.events)) GESCHICHTE_EVENTS[k] = [...(GESCHICHTE_EVENTS[k] ?? []), ...l];
const GESCHICHTE_BOSS_ORTE = { ...BOSS_ORTE_AKT1, ...AKTE_2_BIS_9.bossOrte };
/** Lohn der Story-Bosse (src/core/game.js onBoss). */
export const STORY_BOSSE = { ...GESCHICHTE_BOSSE, ...AKTE_2_BIS_9.bosse };
export const STORY_NPCS = GESCHICHTE_NPCS;          // die Geschichte (data/story/geschichte.js)
export const STORY_EVENTS = GESCHICHTE_EVENTS;
const QUEST_NPCS = questNpcs();                  // Nebenquest-Figuren (data/story/quests.js)

export const MAPS = Object.fromEntries(
  [startdorf, fluesterwald, kristallhoehle, kristallstadt, route2, pflegehaus, laden, wohnhaus, arena, pflegehausKS, ladenKS, salzbucht, pflegehausSB, ladenSB, arenaWasser,
    voltburg, floszroute, route3, felsheim, bergwerk, pflegehausVB, ladenVB, kraftwerk, arenaElektro, pflegehausFH, ladenFH, arenaGestein,
    route4, windkamm, pflegehausWK, ladenWK, arenaFlug,
    route5, nebelmoor, geisterturm, geisterturm_2, route6, aschendorf, perlinsel, frostpfad, frostzinne, frostheiligtum, wurzeltempel, windkamm_ruine, aeternum, kampfturm, nachtgipfel, liga_1, liga_2, liga_3, liga_4, liga_5,
    ...SPAET_INNEN, safari, safaritor, geheimbasis, steinhaendler, schlafkammer,
    ...TEMPEL_KARTEN, ...PALAST_KARTEN]                            // Tempel der Völker statt der alten Arenen (gleiche IDs, spätere gewinnen)
    .map((m) => (GESCHICHTE_BOSS_ORTE[m.id] && !m.boss ? { ...m, boss: GESCHICHTE_BOSS_ORTE[m.id] } : m))   // Story-Bosse (Spinnmutter Tessra …)
    .map((m) => [m.id, { ...m, npcs: [...(m.npcs ?? []), ...(STORY_NPCS[m.id] ?? []), ...(QUEST_NPCS[m.id] ?? [])], events: [...(m.events ?? []), ...(STORY_EVENTS[m.id] ?? [])] }]),
);
// Klima, Nacht-Monster und Beerenbüsche (data/maps/umwelt.js)
for (const id of Object.keys(MAPS)) MAPS[id] = withUmwelt(MAPS[id]);
// Alte Hauptrouten verlängern: alter Teil bleibt als Mitte, davor und dahinter neue Abschnitte (data/maps/strecken.js)
export const STRECKEN_FEHLEND = verlaengereRouten(STRECKEN, MAPS);
// Neue Dörfer und Städte (data/maps/orte.js, Bauplan: src/world/ortbau.js)
export const ORTE_FEHLEND = baueOrte(ORTE, MAPS);

// Auftraggeber der neuen Orte (Nebenquests) auf freie Plätze
for (const o of ORTE) if (MAPS[o.id]) MAPS[o.id] = mitWahrzeichen(platziereGeber(MAPS[o.id], [...ORT_GEBER.filter((g) => g.ort === o.id), ...CHRONISTEN.filter((c) => c.ort === o.id), ...RHEA_FIGUREN.filter((r) => r.ort === o.id)]));

// Wildnis: lange Routen mit eigener Höhle am Ende (data/maps/wildnis.js, Bauplan: src/world/wildnis.js)
export const WILDNIS_FEHLEND = baueWildnisse(WILDNISSE, MAPS, findeAnschluss);

// Städte verdichten: mehr Häuser mit Rollen (data/maps/stadthaeuser.js, Bauplan: src/world/verdichten.js)
for (const id of Object.keys(MAPS)) MAPS[id] = mitFunden(MAPS[id]);   // versteckte Funde auf den Wildnis-Wegen
export const STADTHAEUSER_FEHLEND = verdichteStaedte(STADTHAEUSER, MAPS);
export const ROUTENHAEUSER_FEHLEND = verdichteStaedte(ROUTENHAEUSER, MAPS);   // Rasthäuser an den Routen
export const DORFHAEUSER_FEHLEND = verdichteStaedte(DORFHAEUSER, MAPS);       // Dörfer: Wohnhaus und Auftrag

// Dungeons: Eingang (Höhlentor) in die fertige Karte setzen (die Routen sind erst jetzt fertig verlängert)
export const DUNGEONS = [wurzeltempel];
for (const d of DUNGEONS) {
  const { map, x, y, ankunft } = d.eingang;
  const m = MAPS[map];
  m.rows = m.rows.map((r, i) => (i === y ? r.slice(0, x) + 'A' + r.slice(x + 1) : r));
  m.warps = { ...m.warps, [`${x},${y}`]: { map: d.id, ...ankunft } };
  MAPS[d.id].warps = Object.fromEntries(d.ausgaenge.map((k) => [k, { map, x, y: y + 1, dir: 'down' }]));   // zurück: vor das Höhlentor
}

// Kleine Ankunftsfehler: man soll nicht direkt gegen einen Baum oder ein Dach schauen
const feld = (id, x, y, c) => { const m = MAPS[id]; if (m?.rows[y]?.[x] === 't') m.rows = m.rows.map((r, i) => (i === y ? r.slice(0, x) + c + r.slice(x + 1) : r)); };
feld('frostzinne', 2, 6, 'i');                                         // von Schneeglanz kommend
feld('eisbach', 6, 12, 'i');                                           // vor der Haustür
for (const w of Object.values(MAPS.boenhof?.warps ?? {})) if (w.map === 'windkamm' && w.x === 27 && w.y === 1) w.dir = 'left';   // nicht aufs Ladendach schauen

// Einwohner, die herumlaufen (data/story/dorfleben.js, Plätze: src/world/leben.js)
for (const id of Object.keys(MAPS)) MAPS[id] = belebe(MAPS[id]);

// Aus den Pflegehäusern werden Gasthäuser mit Obergeschoss (data/maps/gasthaus.js, Bauplan: src/world/gasthaus.js)
export const GASTHAEUSER = baueGasthaeuser(MAPS);

// Türen der Städte führen zum Eingang der Tempel (jeder Tempel legt seinen Eingang selbst fest)
for (const m of Object.values(MAPS)) {
  for (const [key, w] of Object.entries(m.warps ?? {})) {
    const target = MAPS[w.map];
    if (target?.entry && target.id !== m.id) m.warps[key] = { ...w, ...target.entry };
  }
}

// Abenteuer: neue Namen und dunkle Schilder nach dem Weltbuch (data/world/weltbuch.js)
// Geschichte auch auf den Karten, die erst oben gebaut wurden (neue Orte, Wildnis): Szenen und Figuren nachtragen
for (const [id, evs] of Object.entries(STORY_EVENTS)) {
  const m = MAPS[id];
  if (!m) continue;
  const fehlt = evs.filter((ev) => !(m.events ?? []).some((e) => e.id === ev.id));
  const npcs = (STORY_NPCS[id] ?? []).filter((n) => !(m.npcs ?? []).some((x) => x.x === n.x && x.y === n.y && x.look === n.look));
  if (fehlt.length || npcs.length) MAPS[id] = { ...m, events: [...(m.events ?? []), ...fehlt], npcs: [...(m.npcs ?? []), ...npcs] };
}
for (const [id, b] of Object.entries(GESCHICHTE_BOSS_ORTE)) if (MAPS[id] && !MAPS[id].boss) MAPS[id] = { ...MAPS[id], boss: b };   // Story-Bosse auch auf spät gebauten Karten
// Rastfeuer in der Wildnis (Weltbuch 6b): rasten heilt, die Gegner kehren zurück (src/world/licht.js)
{                                                                      // Sperren und Schilder, die der neuen Geschichte folgen
  for (const [id, o] of Object.entries(AKT_ORTE)) {
    const m = MAPS[id];
    if (!m) continue;
    const warps = { ...m.warps };
    for (const [k, w] of Object.entries(o.warps ?? {})) warps[k] = { ...warps[k], ...w };
    const npcs = (m.npcs ?? []).filter((n) => !(o.ohneLeute ?? []).some(([x, y]) => n.x === x && n.y === y));
    MAPS[id] = { ...m, warps, npcs, interact: { ...m.interact, ...o.interact } };
  }
}
export const RASTFEUER = setzeRastfeuer(MAPS, MONSTER_NPCS);
export const UMBENANNT = benenneUm(MAPS);

// Zierde je Volk und Ort: Brunnen, Laternen, Büsche, Felsen ... (data/maps/zierde.js, Bauplan: src/world/zierde.js)
export const ZIERDE = schmueckeAlle(MAPS);
// Kleine Wohnhäuser möblieren, je Volk (data/maps/einrichtung.js, Bauplan: src/world/einrichten.js)
export const EINGERICHTET = richteAlleEin(MAPS);

// Stadtmauern um die großen Städte, je Volk (data/maps/stadtmauer.js, Bauplan: src/world/stadtmauer.js)
{
  const ankunft = {};                                                  // wo man in einer Stadt ankommt: dort keine Wache
  for (const m of Object.values(MAPS)) for (const w of Object.values(m.warps ?? {})) (ankunft[w.map] ??= new Set()).add(`${w.x},${w.y}`);
  for (const id of Object.keys(STADTMAUERN)) if (MAPS[id]) MAPS[id] = stadtmauerBauen(MAPS[id], ankunft[id]);
}

export const START_MAP = MAPS.startdorf;
