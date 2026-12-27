// Abenteuer-Welt ↔ Heimatdorf (reine Logik): Edelsteine würfeln, Boss-Beute, besondere Fundstücke ins Dorf und Haus bringen.
// Daten: data/dorf/schaetze.js.

import { EDELSTEINE, BEUTE, STERNSPLITTER_CHANCE, BOSS_BEUTE, SCHATZ_FUNDE } from '../../data/dorf/schaetze.js';
import { BAUPLAENE } from '../../data/dorf/bauplaene.js';
import { MOEBEL } from '../../data/dorf/moebel.js';
import { innenAnlegen, insLager } from './haus.js';

const FUND_ANSEHEN = 5;                       // ein seltener Fund macht das Dorf berühmter

/** Lässt ein Gegner (oder Gras: art 'gras') einen Edelstein fallen? Gibt die Id zurück oder null. */
export function edelsteinWurf(art, zufall = Math.random, glueck = 1) {
  const b = BEUTE[art];
  if (!b || zufall() >= b.chance * glueck) return null;               // bessere Schwerter haben mehr Glück
  if (art !== 'gras' && zufall() < STERNSPLITTER_CHANCE) return 'edel_sternsplitter';
  return b.steine[Math.floor(zufall() * b.steine.length)];
}

/** Gehört dir dieses Möbel schon (aufgestellt oder im Lager)? */
export function hatMoebel(innen, art) {
  return !!innen && ((innen.lager?.[art] ?? 0) > 0 || innen.moebel.some((o) => o.art === art));
}

function planGeben(dorf, art, zeilen) {
  dorf.plaene ??= [];
  if (dorf.plaene.includes(art)) return;
  dorf.plaene.push(art);
  zeilen.push(`Ein alter Bauplan: ${BAUPLAENE[art].name}! Du findest ihn an der Bautafel unter „Besonderes“.`);
}

function moebelGeben(dorf, art, zeilen) {
  const innen = innenAnlegen(dorf);
  if (MOEBEL[art].fund && hatMoebel(innen, art)) return;
  insLager(innen, art);
  zeilen.push(`${MOEBEL[art].name} für dein Haus! Es liegt in der Möbelkiste im Lager.`);
}

/**
 * Boss zum ersten Mal besiegt: Baupläne und Möbel kommen sofort ins Dorf (nur einmal je Boss).
 * Gibt { steine, zeilen } zurück (die Edelsteine lässt das Spiel als Funde auf den Boden fallen) oder null.
 */
export function bossBeute(dorf, flag) {
  const b = BOSS_BEUTE[flag];
  if (!b) return null;
  dorf.beute ??= {};
  if (dorf.beute[flag]) return null;
  dorf.beute[flag] = true;
  const zeilen = [];
  for (const art of b.plaene ?? []) planGeben(dorf, art, zeilen);
  for (const art of b.moebel ?? []) moebelGeben(dorf, art, zeilen);
  dorf.ruhm = (dorf.ruhm ?? 0) + FUND_ANSEHEN;
  return { steine: { ...b.steine }, zeilen };
}

/** Ist das ein besonderes Fundstück (Bauplan oder Möbel statt Gegenstand)? */
export function istSchatzFund(id) {
  return !!SCHATZ_FUNDE[id];
}

/** Besonderes Fundstück aufgehoben: Bauplan oder Möbel ins Dorf. Gibt die Zeilen für die Meldung zurück. */
export function schatzFinden(dorf, id) {
  const f = SCHATZ_FUNDE[id];
  if (!f) return [];
  const zeilen = [];
  if (f.plan) planGeben(dorf, f.plan, zeilen);
  if (f.moebel) moebelGeben(dorf, f.moebel, zeilen);
  if (zeilen.length) dorf.ruhm = (dorf.ruhm ?? 0) + FUND_ANSEHEN;
  return zeilen.length ? zeilen : ['Das hast du schon.'];
}

export function edelsteinName(id) {
  return EDELSTEINE[id]?.name ?? id;
}
