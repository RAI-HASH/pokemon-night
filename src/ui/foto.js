// Fotomodus (Pause-Menü → „Foto machen“): ein Bild vom Spiel ohne Menüs und Anzeigen, mit weißem Rahmen,
// Ortsname, Datum und euren Namen. Auf dem iPhone: Bild gedrückt halten zum Sichern, oder „Teilen“.

import { zeichneStimmung } from '../world/stimmung.js';
import { MAPS } from '../../data/maps/index.js';

/** Malt die Welt neu (ohne Menüs) und setzt einen Rahmen mit Beschriftung darum. Gibt ein Canvas zurück. */
export function fotoBild(g) {
  const quelle = g.canvas;
  const W = quelle.width, H = quelle.height;
  const welt = document.createElement('canvas');
  welt.width = W;
  welt.height = H;
  g.world.render(welt.getContext('2d'), W, H, g.weltT);
  zeichneStimmung(welt.getContext('2d'), W, H, g.world.map, g.world.time, g.world.fx?.phase, g.world.kamera);   // wie im Spiel
  g.world.zeichneOben?.(welt.getContext('2d'));                     // Meister-Moment: Zauber über der Stimmung
  g.dorf?.abendrotMalen?.(welt.getContext('2d'), W, H);            // zusammen sitzen: das Abendrot kommt mit aufs Bild
  const rand = Math.round(W * 0.04), unten = Math.round(W * 0.2);
  const bild = document.createElement('canvas');
  bild.width = W + rand * 2;
  bild.height = H + rand + unten;
  const ctx = bild.getContext('2d');
  ctx.fillStyle = '#f2e8cc';
  ctx.fillRect(0, 0, bild.width, bild.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(welt, rand, rand);
  ctx.strokeStyle = '#2a2418';
  ctx.lineWidth = Math.max(2, Math.round(W / 300));
  ctx.strokeRect(rand, rand, W, H);
  const ich = g.flags.profil?.name ?? '';
  const freund = g.online?.zusammenHier?.() ? g.online.freund()?.name : null;
  const ort = MAPS[g.world.map.id]?.name ?? '';
  const datum = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e1d16';
  ctx.font = `bold ${Math.round(unten * 0.3)}px "Trebuchet MS", Arial, sans-serif`;
  ctx.fillText([ich, freund].filter(Boolean).join(' ♥ ') || ort, bild.width / 2, H + rand + unten * 0.42);
  ctx.fillStyle = '#5e5a48';
  ctx.font = `${Math.round(unten * 0.2)}px "Trebuchet MS", Arial, sans-serif`;
  ctx.fillText(`${ort} · ${datum}`, bild.width / 2, H + rand + unten * 0.75);
  return bild;
}

/** Foto machen: kurzer Blitz, dann das Bild in einem Fenster zum Sichern oder Teilen. */
export function fotoMachen(g) {
  const bild = fotoBild(g);
  const url = bild.toDataURL('image/png');
  const blitz = document.createElement('div');
  blitz.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:60;opacity:1;transition:opacity .5s;pointer-events:none';
  document.getElementById('app').appendChild(blitz);
  requestAnimationFrame(() => requestAnimationFrame(() => { blitz.style.opacity = '0'; }));
  setTimeout(() => blitz.remove(), 600);
  g.ton?.('fund');

  const box = document.createElement('div');
  box.id = 'profil';
  const karte = document.createElement('div');
  karte.className = 'profil-karte';
  const h = document.createElement('h2');
  h.textContent = 'Foto';
  const img = document.createElement('img');
  img.src = url;
  img.alt = 'Foto aus dem Spiel';
  img.style.cssText = 'display:block;width:100%;border-radius:6px;box-shadow:0 4px 12px #0004;-webkit-touch-callout:default';
  const p = document.createElement('p');
  p.className = 'erklaerung';
  p.textContent = 'Halte das Bild gedrückt, um es in deinen Fotos zu sichern.';
  karte.append(h, img, p);
  const knopf = (text, haupt, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = haupt ? 'los' : 'los zweit';
    b.textContent = text;
    b.addEventListener('click', fn);
    karte.appendChild(b);
  };
  bild.toBlob((blob) => {
    const datei = blob && new File([blob], 'pokemon-night-foto.png', { type: 'image/png' });
    if (datei && navigator.canShare?.({ files: [datei] })) knopf('Teilen', true, () => navigator.share({ files: [datei] }).catch(() => {}));
    knopf('Fertig', false, () => { box.remove(); g.profilOffen = false; });
  }, 'image/png');
  box.appendChild(karte);
  g.profilOffen = true;
  document.getElementById('app').appendChild(box);
}
