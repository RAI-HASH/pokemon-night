// Tutorial im Heimatdorf und Anfangsfilm: Ablauf von der neuen Figur bis zur ersten Reise nach Hollerbrunn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Film } from '../src/world/film.js';
import { FILMBILDER } from '../src/world/filmbild.js';
import { VORGESCHICHTE } from '../data/story/vorgeschichte.js';
import { Tutorial, tutorialFertig, rundgangFilm, klasseFilm } from '../src/dorf/tutorial.js';
import { SPIELFUEHRER } from '../data/story/tutorial.js';

/** Spielt eine Szene bis zum Ende ab; jeder Text wird sofort weggeklickt. Gibt alle Texte zurück. */
function abspielen(schritte, welt = { p: { x: 5, y: 5, fx: 5, fy: 5 }, teleport() {} }) {
  const texte = [];
  let fertig = false;
  const dialog = { active: false, open(t, zu) { texte.push(...[t].flat()); zu?.(); } };
  const f = new Film();
  f.start(schritte, { dialog, welt, fertig: () => { fertig = true; } });
  for (let i = 0; i < 20000 && f.aktiv; i++) f.update(0.05);
  return { fertig, texte, film: f };
}

test('Anfangsfilm: läuft bis zum Ende, alle Bilder gibt es, die Königin bleibt namenlos', () => {
  for (const s of VORGESCHICHTE) if (s.bild) assert.ok(FILMBILDER.includes(s.bild), `Bild ${s.bild} fehlt`);
  const { fertig, texte, film } = abspielen(VORGESCHICHTE);
  assert.ok(fertig, 'der Film endet');
  assert.equal(film.bild, null, 'danach ist kein Filmbild mehr zu sehen');
  const alles = texte.join(' ');
  for (const wort of ['Ondrak', 'Kaltfieber', 'sieben gefallenen Sternen', 'Glockenherr', 'Glockenkrieg', 'Hedda', 'Runenhüter', 'Läuter']) assert.ok(alles.includes(wort), wort);
  assert.ok(!alles.includes('Merit'), 'den Namen der Königin erfährt man erst im Finale');
});

test('Film: Schwarzblende verschwindet nach dem Ende wieder', () => {
  const { film } = abspielen([{ schwarz: 1 }, { sag: ['Hallo'] }]);
  for (let i = 0; i < 40; i++) film.update(0.05);
  assert.equal(film.schwarz, 0);
});

test('Tutorial: Rundgang, dann Klasse wählen, dann Portal offen', () => {
  const filme = [];
  const g = {
    flags: { profil: { name: 'Tester', dorfname: 'Lindenhof' }, dorf: { objekte: [] } },
    spieleFilm: (s, fertig) => { filme.push(s); fertig?.(); },
    save: () => true,
    dialog: { open: () => {} },
  };
  const t = new Tutorial(g);
  assert.ok(tutorialFertig({}), 'alte Spielstände ohne Merker: kein Tutorial');
  t.start();
  assert.equal(g.flags.tutorial, 'klasse');
  assert.equal(t.portalOffen(), false, 'Portal zu, bis die Klasse gewählt ist');
  assert.ok(t.klasseGewaehlt('magier'));
  assert.equal(g.flags.tutorial, 'fertig');
  assert.ok(t.portalOffen());
  assert.equal(t.klasseGewaehlt('krieger'), false, 'später erklärt Aldis nicht noch einmal');
  assert.equal(filme.length, 2);
});

test('Tutorial-Filme laufen durch und erklären die Fähigkeiten der gewählten Klasse', () => {
  const r = abspielen(rundgangFilm({ name: 'Tester', dorfname: 'Lindenhof' }, { objekte: [] }));
  assert.ok(r.fertig && r.texte.some((l) => l.includes('Runenstein')));
  const k = abspielen(klasseFilm('magier'));
  assert.ok(k.fertig);
  for (const n of ['Arkankugel', 'Felswurf', 'Arkansprung', 'Stufe 20']) assert.ok(k.texte.some((l) => l.includes(n)), n);
  assert.ok(!k.texte.some((l) => l.includes('Schwerthieb')), 'nur die eigene Klasse');
});

test('Spielführer: jedes Thema hat Seiten', () => {
  assert.ok(SPIELFUEHRER.length >= 10);
  for (const t of SPIELFUEHRER) assert.ok(t.titel && t.seiten.length > 0, t.titel);
});
