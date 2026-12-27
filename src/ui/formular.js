// Kleines HTML-Fenster über dem Spiel für Eingaben (Anmelden, Welt-Code, Gästebuch). Gleiches Aussehen wie das Figur-Fenster.
// formular({...}) gibt ein Promise zurück: { knopf, werte } oder null (Abbrechen).

/**
 * @param {object} o
 * @param {string} o.titel
 * @param {string} [o.text]                         Erklärung oben
 * @param {{name: string, label: string, type?: string, max?: number, auto?: string}[]} [o.felder]
 * @param {{text: string, wert: string, haupt?: boolean}[]} o.knoepfe
 * @param {(knopf, werte) => Promise<string|null>} [o.pruefen]  gibt einen Fehlertext zurück (Fenster bleibt offen) oder null
 */
export function formular({ titel, text = '', felder = [], knoepfe, pruefen = null }) {
  return new Promise((fertig) => {
    const box = document.createElement('div');
    box.id = 'profil';
    const form = document.createElement('form');
    form.className = 'profil-karte';
    const h = document.createElement('h2');
    h.textContent = titel;
    form.appendChild(h);
    if (text) { const p = document.createElement('p'); p.className = 'erklaerung'; p.textContent = text; form.appendChild(p); }
    for (const f of felder) {
      const l = document.createElement('label');
      l.textContent = f.label;
      const i = document.createElement(f.type === 'textarea' ? 'textarea' : 'input');
      i.name = f.name;
      if (f.type !== 'textarea') i.type = f.type ?? 'text';
      if (f.max) i.maxLength = f.max;
      i.autocomplete = f.auto ?? 'off';
      i.autocapitalize = f.type === 'email' || f.type === 'password' ? 'none' : 'sentences';
      l.appendChild(i);
      form.appendChild(l);
    }
    const fehler = document.createElement('p');
    fehler.className = 'fehler';
    fehler.hidden = true;
    form.appendChild(fehler);
    let gewaehlt = null;
    for (const k of knoepfe) {
      const b = document.createElement('button');
      b.type = 'submit';
      b.className = k.haupt ? 'los' : 'los zweit';
      b.textContent = k.text;
      b.addEventListener('click', () => { gewaehlt = k.wert; });
      form.appendChild(b);
    }
    const ab = document.createElement('button');
    ab.type = 'button';
    ab.className = 'los zweit';
    ab.textContent = 'Abbrechen';
    ab.addEventListener('click', () => { box.remove(); fertig(null); });
    form.appendChild(ab);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const werte = Object.fromEntries(felder.map((f) => [f.name, form.elements[f.name].value.trim()]));
      const knopf = gewaehlt ?? knoepfe[0].wert;
      if (pruefen) {
        form.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        fehler.hidden = false;
        fehler.className = 'fehler warte';
        fehler.textContent = 'Einen Moment ...';
        const f = await pruefen(knopf, werte).catch((err) => err.message ?? String(err));
        form.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        fehler.className = 'fehler';
        if (f) { fehler.textContent = f; return; }
      }
      box.remove();
      fertig({ knopf, werte });
    });
    box.appendChild(form);
    document.getElementById('app').appendChild(box);
    form.querySelector('input, textarea')?.focus();
  });
}
