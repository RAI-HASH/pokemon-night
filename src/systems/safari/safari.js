// Safari-Zone (Perlinsel): Für eine Gebühr bekommt man Safari-Steine und eine begrenzte Zahl Schritte.
// In der Zone leben seltene Monster, die es sonst nirgends in freier Wildbahn gibt.
// Gespeichert wird nur flags.safari = { steps } (fehlt = keine Safari läuft). Reine Funktionen, testbar.

export const SAFARI_FEE = 500;
export const SAFARI_STEPS = 300;
export const SAFARI_BALLS = 20;
export const SAFARI_BALL_ID = 'safaristein';
export const SAFARI_MAP = 'safari';
export const SAFARI_GATE = 'safaritor';

export const safariActive = (flags) => !!flags.safari;

/** Beginnt eine Safari: zieht die Gebühr ab und gibt die Steine. Gibt false zurück, wenn das Geld fehlt. */
export function startSafari(game) {
  if (game.money < SAFARI_FEE || game.flags.safari) return false;
  game.money -= SAFARI_FEE;
  game.flags.safari = { steps: SAFARI_STEPS };
  game.flags.set.safari_pass = true;                 // öffnet das Tor im Safari-Tor-Gebäude
  game.items[SAFARI_BALL_ID] = SAFARI_BALLS;
  return true;
}

/** Ein Schritt in der Zone. Gibt die übrigen Schritte zurück (0 = vorbei). */
export function safariStep(flags) {
  if (!flags.safari) return 0;
  flags.safari.steps = Math.max(0, flags.safari.steps - 1);
  return flags.safari.steps;
}

/** Beendet die Safari: übrige Safari-Steine werden zurückgegeben. */
export function endSafari(game) {
  delete game.flags.safari;
  delete game.flags.set.safari_pass;
  delete game.items[SAFARI_BALL_ID];
}
