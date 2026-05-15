/**
 * sobre.js — Fase 4 + 5: Sección "Sobre El General"
 *
 * Fase 4 (Parte 1):
 *  - Ilumina las líneas de texto (.sobre-linea) progresivamente con el scroll
 *  - Cambia imagen polaroid general1.jpg → general2.jpg al cruzar el 50%
 *
 * Fase 5 (Parte 2):
 *  - Stack de 3 cards con swap al scroll (efecto manual de barajar)
 *  - Frase Bebas Neue con efecto typewriter (clip-path) línea a línea
 */

/* ════════════════════════════════════════════
   FASE 4 — Parte 1
════════════════════════════════════════════ */
const sobreP1     = document.getElementById('sobre-p1');
const sobreLeft   = document.getElementById('sobre-left');
const polaroidImg = document.getElementById('sobre-polaroid-img');
const lineas      = sobreLeft ? [...sobreLeft.querySelectorAll('.sobre-linea')] : [];

const IMG_1 = './sobre/general1.jpg';
const IMG_2 = './sobre/general2.jpg';
let imgActual = 1;

const preload2 = new Image();
preload2.src = IMG_2;

function setupStickyWrapper(el, heightVH) {
  if (!el) return null;
  let wrapper = el.parentElement;
  if (!wrapper.classList.contains('sobre-sticky-wrapper')) {
    wrapper = document.createElement('div');
    wrapper.className = 'sobre-sticky-wrapper';
    wrapper.style.height = heightVH + 'vh';
    wrapper.style.position = 'relative';
    el.parentNode.insertBefore(wrapper, el);
    wrapper.appendChild(el);
    el.style.position = 'sticky';
    el.style.top = '0';
  }
  return wrapper;
}

const wrapperP1 = setupStickyWrapper(sobreP1, 200);

function onScrollP1() {
  if (!sobreP1 || lineas.length === 0) return;

  const rect     = wrapperP1.getBoundingClientRect();
  const wHeight  = wrapperP1.offsetHeight;
  const viewH    = window.innerHeight;

  const scrollableDistance = wHeight - viewH;
  let progress = scrollableDistance > 0 ? (-rect.top / scrollableDistance) : 0;
  progress = Math.max(0, Math.min(1, progress));

  /* Iluminación progresiva de líneas — rango más comprimido */
  const START = 0.05;
  const END   = 0.55;
  const rangePerLine = (END - START) / lineas.length;

  lineas.forEach((linea, i) => {
    const threshold = START + i * rangePerLine;
    linea.classList.toggle('iluminada', progress >= threshold);
  });

  /* Cambio de imagen polaroid bidireccional */
  if (progress >= 0.4 && imgActual === 1) {
    imgActual = 2;
    swapPolaroid(IMG_2);
  } else if (progress < 0.4 && imgActual === 2) {
    imgActual = 1;
    swapPolaroid(IMG_1);
  }
}

function swapPolaroid(newSrc) {
  if (!polaroidImg) return;
  polaroidImg.classList.add('fade-out');
  setTimeout(() => {
    polaroidImg.src = newSrc;
    polaroidImg.onload = () => polaroidImg.classList.remove('fade-out');
    if (polaroidImg.complete) polaroidImg.classList.remove('fade-out');
  }, 350);
}

if (sobreP1) {
  window.addEventListener('scroll', onScrollP1, { passive: true });
  onScrollP1();
}

/* ════════════════════════════════════════════
   FASE 5 — Parte 2
════════════════════════════════════════════ */
const sobreP2      = document.getElementById('sobre-p2');
const cardsStack   = document.getElementById('sobre-cards-stack');
const frazeEl      = document.getElementById('sobre-frase');
const cards        = cardsStack ? [...cardsStack.querySelectorAll('.sobre-card')] : [];
const frazeLineas  = frazeEl   ? [...frazeEl.querySelectorAll('.sobre-frase-linea')] : [];

const wrapperP2 = setupStickyWrapper(sobreP2, 200);

/* ── Estado de cards ─────────────────────────
   stateMap[estado][cardIdx] = 'front'|'second'|'third'
   Hay 3 estados de rotación (una card distinta al frente cada vez)
─────────────────────────────────────────────── */
const POSITIONS = ['front', 'second', 'third'];

// stateMap[s][i] = posición de la card i en el estado s
const stateMap = [
  ['front',  'second', 'third'],   // estado 0: card0 al frente
  ['third',  'front',  'second'],  // estado 1: card1 al frente
  ['second', 'third',  'front'],   // estado 2: card2 al frente
];

let lastCardState = -1;

function applyCardState(state) {
  if (lastCardState === state) return;
  lastCardState = state;
  cards.forEach((card, i) => {
    POSITIONS.forEach(pos => card.classList.remove(`card-pos-${pos}`));
    card.classList.add(`card-pos-${stateMap[state][i]}`);
  });
}

/* ── Scroll handler Parte 2 ─────────────────── */
function onScrollP2() {
  if (!sobreP2) return;

  const rect     = wrapperP2.getBoundingClientRect();
  const wHeight  = wrapperP2.offsetHeight;
  const viewH    = window.innerHeight;

  const scrollableDistance = wHeight - viewH;
  let progress = scrollableDistance > 0 ? (-rect.top / scrollableDistance) : 0;
  progress = Math.max(0, Math.min(1, progress));

  /* ── Swap de cards: 3 estados ────────────── */
  let cardState;
  if (progress < 0.38)      cardState = 0;
  else if (progress < 0.68) cardState = 1;
  else                       cardState = 2;
  applyCardState(cardState);

  /* ── Frase: typewriter por línea — rango comprimido ─────────── */
  const FRASE_START = 0.05;
  const FRASE_END   = 0.65;
  const rangePerFLinea = (FRASE_END - FRASE_START) / frazeLineas.length;

  frazeLineas.forEach((linea, i) => {
    const threshold = FRASE_START + i * rangePerFLinea;
    linea.classList.toggle('visible', progress >= threshold);
  });
}

/* ── Inicialización del estado visual ─────── */
if (sobreP2 && cards.length === 3) {
  applyCardState(0);
  window.addEventListener('scroll', onScrollP2, { passive: true });
  onScrollP2();
}

/* ── HMR cleanup ─────────────────────────────── */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', onScrollP1);
    window.removeEventListener('scroll', onScrollP2);
  });
}


