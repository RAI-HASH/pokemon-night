// Eingabe: Touch (Steuerkreuz, A, B, Start) und Tastatur (nur zum Testen am PC).
//
// So fragt das Spiel die Eingabe ab:
//   input.dir            -> gerade gehaltene Richtung ('up' | 'down' | 'left' | 'right' | null)
//   input.vec            -> Laufrichtung mit Schrägen { x, y } (Abenteuer: freies Laufen)
//   input.isDown('b')    -> wird B gerade gehalten? (zum Rennen)
//   input.consume('a')   -> wurde A frisch gedrückt? (true nur EINMAL pro Druck)
//   input.consumeDirPress() -> frisch gedrückte Richtung (für Menüs)

const KEYMAP = {
  // Richtungen: Pfeiltasten oder WASD
  arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right',
  // Knöpfe
  ' ': 'a', j: 'a',
  shift: 'b', k: 'b',
  enter: 'start', escape: 'start',
};
const DIRS = ['up', 'down', 'left', 'right'];

export class Input {
  constructor({ dpad, btnA, btnB, btnStart }) {
    this.dpadEl = dpad;
    this.held = { a: false, b: false };   // Knöpfe, die gerade gehalten werden
    this.keyDirs = [];                    // gehaltene Richtungstasten (neueste hinten)
    this.touchDir = null;                 // Richtung vom Steuerkreuz
    this.touchVec = null;                 // Steuerkreuz als Vektor mit 8 Richtungen (Abenteuer: freies Laufen)
    this.presses = new Set();             // frische Drücke seit dem letzten Aufräumen
    this.dirPress = null;                 // frisch gedrückte Richtung

    this._bindKeyboard();
    this._bindDpad(dpad);
    this._bindButton(btnA, 'a');
    this._bindButton(btnB, 'b');
    this._bindButton(btnStart, 'start');
  }

  get dir() {
    return this.touchDir ?? this.keyDirs[this.keyDirs.length - 1] ?? null;
  }

  /** Laufrichtung mit Schrägen: { x, y } mit Länge 1 (oder 0, 0). Tastatur: gehaltene Pfeile kombiniert. */
  get vec() {
    if (this.touchVec) return this.touchVec;
    let x = 0, y = 0;
    for (const d of this.keyDirs) { if (d === 'left') x -= 1; if (d === 'right') x += 1; if (d === 'up') y -= 1; if (d === 'down') y += 1; }
    const l = Math.hypot(x, y);
    return l ? { x: x / l, y: y / l } : { x: 0, y: 0 };
  }

  isDown(name) {
    return !!this.held[name];
  }

  /** true, wenn der Knopf frisch gedrückt wurde. Gilt nur einmal pro Druck. */
  consume(name) {
    const had = this.presses.has(name);
    this.presses.delete(name);
    return had;
  }

  /** Gehaltene Richtung wiederholt sich (wie am Game Boy): nach 0,4 s alle 0,11 s ein neuer Druck. Nur Menüs lesen dirPress. */
  tick(dt) {
    const d = this.dir;
    if (d !== this._wd) { this._wd = d; this._wt = 0; return; }
    if (d && (this._wt += dt) > 0.4) { this.dirPress = d; this._wt -= 0.11; }
  }

  consumeDirPress() {
    const d = this.dirPress;
    this.dirPress = null;
    return d;
  }

  /** Am Ende jedes Frames aufrufen, damit nichts "hängen bleibt". */
  endFrame() {
    this.presses.clear();
    this.dirPress = null;
  }

  /** Alles loslassen (z. B. wenn die App in den Hintergrund geht). */
  releaseAll() {
    this.held.a = this.held.b = false;
    this.keyDirs.length = 0;
    this._setTouchDir(null);
    this.presses.clear();
    this.dirPress = null;
  }

  // ---------- Tastatur ----------
  _bindKeyboard() {
    const tippt = (e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName);   // in einem Textfeld: Tasten gehören dem Feld
    window.addEventListener('keydown', (e) => {
      if (tippt(e)) return;
      const target = KEYMAP[e.key.toLowerCase()];
      if (!target || e.repeat) return;
      e.preventDefault();
      if (DIRS.includes(target)) {
        this.keyDirs = this.keyDirs.filter((d) => d !== target);
        this.keyDirs.push(target);
        this.dirPress = target;
      } else {
        this._press(target);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (tippt(e)) return;
      const target = KEYMAP[e.key.toLowerCase()];
      if (!target) return;
      if (DIRS.includes(target)) this.keyDirs = this.keyDirs.filter((d) => d !== target);
      else this._release(target);
    });
  }

  // ---------- Steuerkreuz ----------
  // Wir schauen, wo der Finger relativ zur Mitte des Kreuzes liegt.
  // So kann man den Daumen einfach rüberschieben, ohne abzusetzen.
  _bindDpad(el) {
    const update = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      let d = null;
      this.touchVec = null;
      if (Math.hypot(dx, dy) > r.width * 0.1) {            // kleine Totzone in der Mitte
        d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);   // auf 8 Richtungen einrasten
        this.touchVec = { x: Math.round(Math.cos(a) * 1000) / 1000, y: Math.round(Math.sin(a) * 1000) / 1000 };
      }
      this._setTouchDir(d);
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      update(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (el.hasPointerCapture(e.pointerId)) update(e);
    });
    const end = () => this._setTouchDir(null);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  _setTouchDir(d) {
    if (!d) this.touchVec = null;
    if (d === this.touchDir) return;
    this.touchDir = d;
    this.dpadEl.dataset.dir = d ?? '';
    if (d) this.dirPress = d;
  }

  // ---------- A / B / Start ----------
  _bindButton(el, name) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('active');
      this._press(name);
    });
    const end = () => {
      el.classList.remove('active');
      this._release(name);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _press(name) {
    if (name in this.held) this.held[name] = true;
    this.presses.add(name);
  }

  _release(name) {
    if (name in this.held) this.held[name] = false;
  }
}
