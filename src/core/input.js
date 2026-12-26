// Eingabe: Touch (Steuerkreuz, A, B, Start) und Tastatur (nur zum Testen am PC).
//
// So fragt das Spiel die Eingabe ab:
//   input.dir            -> gerade gehaltene Richtung ('up' | 'down' | 'left' | 'right' | null)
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

  isDown(name) {
    return !!this.held[name];
  }

  /** true, wenn der Knopf frisch gedrückt wurde. Gilt nur einmal pro Druck. */
  consume(name) {
    const had = this.presses.has(name);
    this.presses.delete(name);
    return had;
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
    window.addEventListener('keydown', (e) => {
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
      if (Math.hypot(dx, dy) > r.width * 0.1) {            // kleine Totzone in der Mitte
        d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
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
