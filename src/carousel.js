/**
 * carousel.js — Gestión de capas del carrusel de cards
 * El General Legacy
 */

const LAYER_CLASSES = [
  'layer-front',
  'layer-back-1',
  'layer-back-2',
  'layer-back-3',
  'layer-back-4',
  'layer-back-5',
];

const INTERVAL_MS = 5000;

export class Carousel {
  /**
   * @param {HTMLElement[]} cards
   * @param {Function}      onFrontChanged  Callback(frontCardEl) al cambiar la card frontal
   */
  constructor(cards, onFrontChanged) {
    this.cards          = cards;
    this.order          = cards.map((_, i) => i);
    this.onFrontChanged = onFrontChanged || null;
    this.timer          = null;
    this.paused         = false;
    this._currentFrontCardIdx = undefined;
    this._applyLayers();
  }

  /** Aplica las clases CSS según el orden actual y dispara el callback */
  _applyLayers() {
    const prevFrontIdx = this._currentFrontCardIdx;

    this.cards.forEach(c => LAYER_CLASSES.forEach(cls => c.classList.remove(cls)));
    this.order.forEach((cardIdx, layerIdx) => {
      this.cards[cardIdx].classList.add(LAYER_CLASSES[layerIdx]);
    });

    this._currentFrontCardIdx = this.order[0];

    if (this.onFrontChanged && this._currentFrontCardIdx !== prevFrontIdx) {
      this.onFrontChanged(this.cards[this._currentFrontCardIdx]);
    }
  }

  next() { this.order.push(this.order.shift()); this._applyLayers(); }
  prev() { this.order.unshift(this.order.pop()); this._applyLayers(); }

  goTo(targetCardIdx) {
    const pos = this.order.indexOf(targetCardIdx);
    if (pos <= 0) return;
    this.order = [...this.order.slice(pos), ...this.order.slice(0, pos)];
    this._applyLayers();
  }

  getFrontCardIndex() { return this.order[0]; }

  /** Inicia el ciclo automático */
  start() {
    this.stop();
    this.paused = false;
    this.timer = setInterval(() => {
      if (!this.paused) this.next();
    }, INTERVAL_MS);
  }

  stop() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.paused = false;
  }

  /**
   * Pausa el avance automático (el timer sigue corriendo,
   * pero next() no se ejecuta mientras paused=true).
   */
  pause() { this.paused = true; }

  /**
   * Reanuda el avance. Si el timer fue detenido (stop),
   * lo reinicia automáticamente para no quedar sin timer.
   */
  resume() {
    this.paused = false;
    if (!this.timer) this.start();
  }

  /**
   * Reinicio completo: cancela el timer, resetea el flag y lo vuelve a iniciar.
   * Usar después de acciones manuales (flechas, cierre de video)
   * para dar un intervalo limpio de 4s antes del próximo avance.
   */
  restart() {
    this.stop();   // cancela timer y paused=false
    this.start();  // arranca timer fresco
  }
}
