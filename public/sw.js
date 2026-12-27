// Service Worker = Offline-Modus.
//
// Beim ersten Besuch kopiert er alle Spieldateien in einen Speicher im Handy (Cache).
// Danach gilt:
//  - Mit Internet:  immer zuerst die neueste Version holen (und im Cache auffrischen).
//  - Ohne Internet: die Dateien aus dem Cache liefern -> das Spiel startet trotzdem.
//
// WICHTIG: Kommt eine neue Datei ins Spiel (z. B. src/battle/battle.js), unten in FILES eintragen
// und die Zahl bei CACHE_VERSION erhöhen. Dateien, die hier fehlen, werden zwar beim Online-Spielen
// nachträglich gemerkt, stehen aber beim allerersten Offline-Start vielleicht noch nicht bereit.

const CACHE_VERSION = 94;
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
  '../src/monsters/color.js',
  '../src/systems/fusion/fusion.js',
  '../src/ui/fusion-menu.js',
  '../src/ui/box-menu.js',
  '../src/systems/box/box.js',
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
  '../src/ui/dex-menu.js',
  '../src/ui/evolution-scene.js',
  '../src/monsters/evolution.js',
  '../src/monsters/attacke-info.js',
  '../src/systems/dex/dex.js',
  '../src/ui/theme.js',
  '../src/ui/list-box.js',
  '../src/ui/party-list.js',
  '../src/ui/shop.js',
  '../src/battle/battle.js',
  '../src/battle/battle-logic.js',
  '../src/battle/battle-view.js',
  '../src/battle/battle-scene.js',
  '../src/monsters/monster.js',
  '../src/monsters/sprite.js',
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
  '../src/systems/team/team.js',
  '../src/world/ambient.js',
  '../src/world/platz.js',
  '../src/world/leben.js',
  '../src/world/ortbau.js',
  '../data/maps/orte.js',
  '../data/trainers/trainers-orte.js',
  '../data/story/dorfleben.js',
  '../data/story/quests-orte.js',
  '../src/systems/quests/quests-orte.js',
  '../src/ui/monster-report.js',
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
  '../src/abenteuer/waffenwahl.js',
  '../src/abenteuer/beute.js',
  '../src/dorf/schritte.js',
  '../data/dorf/schritte.js',
  '../data/abenteuer/waffen.js',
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
  '../data/monsters/arten-stein.js',
  '../data/monsters/looks-stein.js',
  '../data/monsters/dex-stein.js',
  '../data/monsters/arten-reife.js',
  '../data/monsters/looks-reife.js',
  '../data/monsters/dex-reife.js',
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
  '../data/monsters/arten-eisnacht.js',
  '../data/monsters/arten-starter.js',
  '../data/monsters/test-entwicklung.js',
  '../data/monsters/dex-starter.js',
  '../data/monsters/looks-starter.js',
  '../data/monsters/dex-eisnacht.js',
  '../data/monsters/looks-eisnacht.js',
  '../data/trainers/trainers-spaet.js',
  '../data/trainers/trainers-story.js',
  '../data/trainers/trainers-arena.js',
  '../data/maps/arenen.js',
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
  '../data/monsters/monsters.js',
  '../data/monsters/looks.js',
  '../data/monsters/looks-start.js',
  '../data/monsters/looks-tiere.js',
  '../data/monsters/arten-tiere.js',
  '../data/monsters/dex-tiere.js',
  '../data/monsters/bilder.js',
  '../data/monsters/kit.js',
  '../data/monsters/lines.js',
  '../data/monsters/arten-natur.js',
  '../data/monsters/arten-kreatur.js',
  '../data/monsters/looks-kreatur.js',
  '../data/monsters/looks-natur.js',
  '../data/monsters/dex.js',
  '../data/monsters/proportions.js',
  '../src/monsters/proportions.js',
  '../src/monsters/registry.js',
  '../src/monsters/generator/looks.js',
  '../src/monsters/generator/species.js',
  '../data/moves/moves.js',
  '../data/moves/status.js',
  '../data/monsters/status-attacken.js',
  '../data/monsters/faehigkeiten.js',
  '../src/monsters/ability.js',
  '../src/systems/items/use-item.js',
  '../src/systems/kampfturm/kampfturm.js',
  '../src/systems/safari/safari.js',
  '../data/items/items.js',
  '../data/items/shops.js',
  '../data/types/types.js',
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
