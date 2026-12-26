// Rheas Übungskämpfe in den Dörfern (Daten: data/story/rhea-spur.js). Gleiches Prinzip wie in der Hauptgeschichte:
// Ihr Start-Monster schlägt deins (teamBy), dazu ein paar Begleiter.
import { rhea } from './trainers-story.js';
import { RHEA_SPUR } from '../story/rhea-spur.js';

export const TRAINERS_RHEA = Object.fromEntries(RHEA_SPUR.map((r) => [r.id, rhea(0, r.lv, r.others, { reward: r.reward, intro: r.intro, win: r.win, after: r.after })]));
