// Figur erstellen / ändern: Junge oder Mädchen, Name, Haar- und Kleidungsfarbe, Name und Dachfarbe des Heimatdorfs.
// Ein HTML-Fenster über dem Spiel (Textfelder brauchen die Handy-Tastatur). Die Vorschau zeichnet die echte Spielfigur.

import { drawPerson, LOOKS } from '../world/draw.js';
import { HAARFARBEN, KLEIDFARBEN, DACHFARBEN } from '../../data/dorf/bauplaene.js';

/** Aussehen der Spielfigur aus dem Profil. */
export function lookAusProfil(p) {
  const maedchen = p?.figur === 'maedchen';
  return {
    hair: p?.haar ?? '#3a2a1a',
    skin: '#f2c9a0',
    top: p?.kleid ?? '#d94a4a',
    bottom: maedchen ? (p?.kleid2 ?? '#3a3a6a') : '#2b3a67',
    shoe: '#222233',
    hat: maedchen ? undefined : '#f4f4f4',
    lang: maedchen,
    schleife: maedchen ? '#ffffff' : undefined,
  };
}

/** Setzt das Aussehen der Spielfigur (LOOKS.player) nach dem Profil. */
export function profilAnwenden(p) {
  const l = lookAusProfil(p);
  for (const k of Object.keys(LOOKS.player)) delete LOOKS.player[k];
  Object.assign(LOOKS.player, l);
}

/**
 * Öffnet das Fenster. onFertig(profil) wird mit dem neuen Profil aufgerufen.
 * @param {object|null} alt  bisheriges Profil (zum Ändern) oder null (neue Figur)
 */
export function zeigeProfil(alt, onFertig) {
  const p = { figur: 'junge', name: '', haar: HAARFARBEN[0], kleid: KLEIDFARBEN[0], dorfname: '', dach: 'Yellow', ...(alt ?? {}) };
  const box = document.createElement('div');
  box.id = 'profil';
  box.innerHTML = `
    <form class="profil-karte">
      <h2>${alt ? 'Figur ändern' : 'Wer bist du?'}</h2>
      <canvas class="profil-bild" width="128" height="128"></canvas>
      <div class="wahl figur">
        <button type="button" data-figur="junge">Junge</button>
        <button type="button" data-figur="maedchen">Mädchen</button>
      </div>
      <label>Dein Name<input name="name" maxlength="12" autocomplete="off" placeholder="Name"></label>
      <div class="titel">Haare</div><div class="farben" data-feld="haar"></div>
      <div class="titel">Kleidung</div><div class="farben" data-feld="kleid"></div>
      <label>Name deines Dorfs<input name="dorfname" maxlength="16" autocomplete="off" placeholder="z. B. Sonnenhügel"></label>
      <div class="titel">Dachfarbe deines Hauses</div><div class="farben dach" data-feld="dach"></div>
      <p class="fehler" hidden></p>
      <button type="submit" class="los">${alt ? 'Speichern' : 'Los geht’s!'}</button>
    </form>`;
  document.getElementById('app').appendChild(box);
  const $ = (s) => box.querySelector(s);
  const bild = $('.profil-bild');
  $('[name=name]').value = p.name;
  $('[name=dorfname]').value = p.dorfname;

  const ROOF_HEX = { Green: '#3fae4a', Blue: '#3d6fd0', Yellow: '#e0b030', Purple: '#7a52c8', Red: '#d0503a' };
  const farben = { haar: HAARFARBEN, kleid: KLEIDFARBEN, dach: Object.keys(DACHFARBEN) };
  for (const [feld, liste] of Object.entries(farben)) {
    const el = box.querySelector(`[data-feld=${feld}]`);
    for (const f of liste) {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.background = feld === 'dach' ? ROOF_HEX[f] : f;
      b.title = feld === 'dach' ? DACHFARBEN[f] : f;
      b.dataset.wert = f;
      b.addEventListener('click', () => { p[feld] = f; zeichne(); });
      el.appendChild(b);
    }
  }
  box.querySelectorAll('[data-figur]').forEach((b) => b.addEventListener('click', () => { p.figur = b.dataset.figur; zeichne(); }));

  let dreh = 0;
  const RICHTUNG = ['down', 'left', 'up', 'right'];
  function zeichne() {
    const ctx = bild.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#6cc04a';
    ctx.beginPath(); ctx.ellipse(64, 112, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
    const merk = { ...LOOKS.player };
    profilAnwenden(p);
    drawPerson(ctx, 16, 8, 96, RICHTUNG[Math.floor(dreh) % 4], 'player', Math.floor(dreh * 4), true);
    for (const k of Object.keys(LOOKS.player)) delete LOOKS.player[k];
    Object.assign(LOOKS.player, merk);
    box.querySelectorAll('[data-figur]').forEach((b) => b.classList.toggle('an', b.dataset.figur === p.figur));
    for (const feld of Object.keys(farben)) box.querySelectorAll(`[data-feld=${feld}] button`).forEach((b) => b.classList.toggle('an', b.dataset.wert === p[feld]));
  }
  const timer = setInterval(() => { dreh += 0.25; zeichne(); }, 250);
  zeichne();

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    p.name = $('[name=name]').value.trim();
    p.dorfname = $('[name=dorfname]').value.trim();
    const fehler = $('.fehler');
    if (!p.name) { fehler.textContent = 'Wie heißt du?'; fehler.hidden = false; return; }
    if (!p.dorfname) { fehler.textContent = 'Wie soll dein Dorf heißen?'; fehler.hidden = false; return; }
    clearInterval(timer);
    box.remove();
    onFertig(p);
  });
}
