// Service Worker = Offline-Modus.
//
// Beim ersten Besuch kopiert er alle Spieldateien in einen Speicher im Handy (Cache).
// Danach gilt:
//  - Mit Internet:  immer zuerst die neueste Version holen (und im Cache auffrischen).
//  - Ohne Internet: die Dateien aus dem Cache liefern -> das Spiel startet trotzdem.
//
// WICHTIG: Kommt eine neue Datei ins Spiel (z. B. src/abenteuer/dungeon.js), unten in FILES eintragen
// und die Zahl bei CACHE_VERSION erhöhen. Dateien, die hier fehlen, werden zwar beim Online-Spielen
// nachträglich gemerkt, stehen aber beim allerersten Offline-Start vielleicht noch nicht bereit.

const CACHE_VERSION = 123;
const CACHE = `pokemon-night-v${CACHE_VERSION}`;

// Pfade sind relativ zu dieser Datei (public/)
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  '../src/main.js',
  '../src/core/game.js',
  '../src/core/input.js',
  '../src/core/save.js',
  '../src/core/offline.js',
  '../src/core/audio.js',
  '../src/world/world.js',
  '../src/world/draw.js',
  '../src/world/atmosphere.js',
  '../src/world/stimmung.js',
  '../data/maps/stimmung.js',
  '../src/systems/zeit/zeit.js',
  '../src/systems/beeren/beeren.js',
  '../src/world/movement.js',
  '../src/ui/dialog.js',
  '../src/ui/pause.js',
  '../src/ui/theme.js',
  '../src/ui/list-box.js',
  '../src/ui/shop.js',
  '../data/maps/startdorf.js',
  '../data/maps/innen.js',
  '../data/maps/fluesterwald.js',
  '../data/maps/kristallhoehle.js',
  '../data/maps/kristallstadt.js',
  '../data/maps/route2.js',
  '../data/maps/innen-kristallstadt.js',
  '../data/maps/salzbucht.js',
  '../data/maps/innen-salzbucht.js',
  '../data/maps/voltburg.js',
  '../data/maps/floszroute.js',
  '../data/maps/route3.js',
  '../data/maps/felsheim.js',
  '../data/maps/bergwerk.js',
  '../data/maps/innen-voltburg.js',
  '../data/maps/innen-felsheim.js',
  '../data/maps/aeternum.js',
  '../data/maps/kampfturm.js',
  '../data/maps/safari.js',
  '../data/maps/geheimbasis.js',
  '../data/maps/steinhaendler.js',
  '../data/maps/schlafkammer.js',
  '../data/story/quests.js',
  '../src/systems/quests/quests.js',
  '../src/world/ambient.js',
  '../src/world/platz.js',
  '../src/world/leben.js',
  '../src/world/ortbau.js',
  '../data/maps/orte.js',
  '../data/trainers/trainers-orte.js',
  '../data/story/dorfleben.js',
  '../data/story/quests-orte.js',
  '../src/systems/quests/quests-orte.js',
  '../src/ui/world-map.js',
  '../src/ui/ortsbanner.js',
  '../src/systems/chronik/chronik.js',
  '../data/story/chroniken.js',
  '../data/story/rhea-spur.js',
  '../data/trainers/trainers-rhea.js',
  '../data/trainers/trainers-wildnis.js',
  '../data/maps/wildnis.js',
  '../src/world/wildnis.js',
  '../src/world/strecken.js',
  '../data/maps/strecken.js',
  '../data/trainers/trainers-strecken.js',
  '../src/world/hausbau.js',
  '../src/world/verdichten.js',
  '../data/maps/stadthaeuser.js',
  '../data/spielmodus.js',
  '../src/abenteuer/abenteuer.js',
  '../src/abenteuer/lauf.js',
  '../src/abenteuer/gegnerbild.js',
  '../src/abenteuer/waffenbild.js',
  '../src/abenteuer/zauberarten.js',
  '../src/abenteuer/welt.js',
  '../data/world/weltbuch.js',
  '../src/abenteuer/balance.js',
  '../data/abenteuer/balance.js',
  '../src/abenteuer/material.js',
  '../data/abenteuer/material.js',
  '../data/story/geschichte.js',
  '../data/abenteuer/gegner.js',
  '../src/abenteuer/tierbild.js',
  '../src/world/licht.js',
  '../src/world/film.js',
  '../src/world/filmbild.js',
  '../src/dorf/tutorial.js',
  '../data/story/tutorial.js',
  '../data/story/vorgeschichte.js',
  '../src/world/leute.js',
  '../src/world/kartenstil.js',
  '../src/world/gasthaus.js',
  '../data/maps/gasthaus.js',
  '../src/world/zierde.js',
  '../src/world/zierdebild.js',
  '../src/world/einrichten.js',
  '../data/maps/zierde.js',
  '../data/maps/einrichtung.js',
  '../src/abenteuer/dungeongen.js',
  '../data/story/filme.js',
  '../src/abenteuer/akte.js',
  '../data/story/akte.js',
  '../src/abenteuer/stufen.js',
  '../src/abenteuer/stufenbild.js',
  '../src/abenteuer/kopfgeld.js',
  '../src/abenteuer/waffenkunst.js',
  '../src/abenteuer/waffenkunstbild.js',
  '../src/abenteuer/waffenwahl.js',
  '../src/abenteuer/beute.js',
  '../src/dorf/schritte.js',
  '../data/dorf/schritte.js',
  '../data/abenteuer/waffen.js',
  '../data/abenteuer/waffenkunst.js',
  '../data/maps/dungeon.js',
  '../data/abenteuer/ruestung.js',
  '../src/abenteuer/ruestung.js',
  '../src/abenteuer/runenbild.js',
  '../src/abenteuer/dungeonbeute.js',
  '../src/abenteuer/dungeon.js',
  '../src/abenteuer/ausruestung.js',
  '../src/world/nachtlicht.js',
  '../src/ui/weltuhr.js',
  '../src/ui/aufwertszene.js',
  '../data/abenteuer/faehigkeiten.js',
  '../data/abenteuer/outfits.js',
  '../src/world/outfitbild.js',
  '../src/dorf/dorf.js',
  '../src/dorf/dorf-spiel.js',
  '../src/dorf/tierbild.js',
  '../src/dorf/dorfleben.js',
  '../src/dorf/dorfbilder.js',
  '../src/dorf/dekobild.js',
  '../src/dorf/auftraege.js',
  '../src/dorf/zusammen.js',
  '../src/dorf/natur.js',
  '../src/dorf/haus.js',
  '../src/dorf/haus-spiel.js',
  '../src/dorf/moebelbild.js',
  '../src/ui/foto.js',
  '../src/ui/auswahl.js',
  '../src/ui/profil.js',
  '../src/ui/formular.js',
  '../src/online/online.js',
  '../data/online.js',
  '../data/dorf/bauplaene.js',
  '../data/dorf/land.js',
  '../data/dorf/auftraege.js',
  '../data/dorf/zusammen.js',
  '../data/dorf/natur.js',
  '../src/dorf/schaetze.js',
  '../src/dorf/gebaeudebild.js',
  '../data/dorf/schaetze.js',
  '../data/dorf/moebel.js',
  '../data/world/herzteile.js',
  '../data/story/buecher.js',
  '../src/systems/weltkarte/weltkarte.js',
  '../data/world/weltkarte.js',
  '../data/maps/aschendorf.js',
  '../data/maps/frostpfad.js',
  '../data/maps/frostzinne.js',
  '../data/maps/frostheiligtum.js',
  '../data/maps/wurzeltempel.js',
  '../data/maps/geisterturm.js',
  '../data/maps/geisterturm_2.js',
  '../data/maps/innen-bau.js',
  '../data/maps/innen-spaet.js',
  '../data/maps/liga_1.js',
  '../data/maps/liga_2.js',
  '../data/maps/liga_3.js',
  '../data/maps/liga_4.js',
  '../data/maps/liga_5.js',
  '../data/maps/nachtgipfel.js',
  '../data/maps/nebelmoor.js',
  '../data/maps/perlinsel.js',
  '../data/maps/route5.js',
  '../data/maps/route6.js',
  '../data/maps/windkamm_ruine.js',
  '../data/trainers/trainers-spaet.js',
  '../data/trainers/trainers-story.js',
  '../data/trainers/trainers-arena.js',
  '../data/maps/tempel.js',
  '../src/world/tempel.js',
  '../src/world/tempelbild.js',
  '../src/dorf/burgbild.js',
  '../src/world/palast.js',
  '../src/world/palastbild.js',
  '../src/abenteuer/waffenangriffe.js',
  '../src/world/tierleben.js',
  '../data/world/tierleben.js',
  '../src/abenteuer/nebenwaffen.js',
  '../src/abenteuer/nebenbild.js',
  '../data/abenteuer/nebenwaffen.js',
  '../data/abenteuer/waffenangriffe.js',
  '../src/world/stadtmauer.js',
  '../src/world/stadtmauerbild.js',
  '../data/maps/stadtmauer.js',
  '../data/maps/palast.js',
  '../data/maps/umwelt.js',
  '../data/story/story.js',
  '../data/maps/route4.js',
  '../data/maps/windkamm.js',
  '../data/maps/innen-windkamm.js',
  '../data/maps/index.js',
  '../data/world/abilities.js',
  '../src/world/gates.js',
  '../data/trainers/trainers.js',
  '../data/maps/tiles.js',
  '../data/items/items.js',
  '../data/items/shops.js',
].map((path) => new URL(path, self.location).href);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  try {
    // Ist schon eine Kopie da und das Netz lahm (> 3 s), nehmen wir lieber die Kopie.
    const res = await fetch(req, {
      cache: 'no-cache',
      signal: cached ? AbortSignal.timeout(3000) : undefined,
    });
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    if (cached) return cached;
    if (req.mode === 'navigate') {
      const home = await cache.match(new URL('index.html', self.location).href);
      if (home) return home;
    }
    throw err;
  }
}
