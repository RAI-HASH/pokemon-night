// Herzteile: versteckte Fundstücke in der Welt. 4 Teile ergeben ein neues Herz (Abenteuer-Modus, src/abenteuer/abenteuer.js).
// Koordinaten gelten für die fertigen Karten (nach dem Aufbau in data/maps/index.js); tests/herzteile.test.js prüft,
// dass jedes Teil auf begehbarem Boden liegt und von einer Tür der Karte aus erreichbar ist.
// Meist liegen sie in kleinen Nischen am Rand – wer die Ecken absucht, wird belohnt.

export const HERZTEILE_PRO_HERZ = 4;

export const HERZTEILE = [
  { id: 'herzteil_route2', map: 'route2', x: 11, y: 20 },             // Nische im Süden, hinter dem Teich
  { id: 'herzteil_fluesterwald', map: 'fluesterwald', x: 1, y: 12 },  // ganz links unten zwischen den Bäumen
  { id: 'herzteil_floszroute', map: 'floszroute', x: 3, y: 18 },      // Felsnische am Westufer
  { id: 'herzteil_route3', map: 'route3', x: 70, y: 2 },              // Lücke in der Baumreihe ganz oben
  { id: 'herzteil_route4', map: 'route4', x: 20, y: 35 },             // Ecke an der Felswand
  { id: 'herzteil_route5', map: 'route5', x: 72, y: 15 },             // im Schnee zwischen den Bäumen
  { id: 'herzteil_route6', map: 'route6', x: 21, y: 57 },             // am Ende der Felskante
  { id: 'herzteil_frostpfad', map: 'frostpfad', x: 22, y: 3 },        // ganz oben auf dem Frostpfad
];
