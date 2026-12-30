/**
 * transicion2.js — Fase 7: Sección Transición 2
 *
 * Lógica:
 * - A medida que el usuario scrollea, se calculan 3 umbrales para mostrar cada una de las 3 partes
 * - Primera parte (Top Left): "Y NADIE" + Foto 1
 * - Segunda parte (Center): "LO PUEDE"
 * - Tercera parte (Bottom Right): "PARAR...aa" + Foto 2
 * - Parallax cruzado real vinculado al scroll en frases y fotos polaroid
 */

const t2Section = document.getElementById('transicion-2');
const t2Parts = t2Section ? [...t2Section.querySelectorAll('.t2-part')] : [];
const t2ReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let t2RafId = null;

function updateT2() {
  t2RafId = null;
  if (!t2Section || t2Parts.length === 0) return;

  const rect = t2Section.getBoundingClientRect();
  const seccionH = t2Section.offsetHeight;
  const viewH = window.innerHeight;

  // Progreso normalizado (0 al entrar el top, 1 al salir el bottom)
  const progress = Math.max(0, Math.min(1,
    (viewH - rect.top) / (seccionH + viewH)
  ));
  const centered = progress - 0.5; // -0.5 a +0.5

  if (!t2ReducedMotion) {
    // SVG de fondo en direcciones opuestas
    const bgOffsetX = centered * 96;
    t2Section.style.setProperty('--t2-bg-x', `${bgOffsetX.toFixed(1)}px`);

    // Parallax cruzado en las 3 frases y las 2 fotos polaroid
    t2Section.style.setProperty('--t2-shift-l', `${(centered * 46).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-shift-y-l', `${(centered * -24).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-shift-c', `${(centered * -28).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-shift-r', `${(centered * -46).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-shift-y-r', `${(centered * 24).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-img-y1', `${(centered * -34).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-img-y2', `${(centered * 34).toFixed(1)}px`);
    t2Section.style.setProperty('--t2-img-tilt', `${(centered * 5).toFixed(2)}deg`);
  }

  // Las partes aparecen en distintos umbrales — más tempranos para mobile
  const THRESHOLDS = [0.10, 0.28, 0.46];

  t2Parts.forEach((part, idx) => {
    if (t2ReducedMotion || progress >= THRESHOLDS[idx]) {
      part.classList.add('visible');
    } else {
      part.classList.remove('visible');
    }
  });
}

function onScrollT2() {
  if (!t2RafId) {
    t2RafId = requestAnimationFrame(updateT2);
  }
}

if (t2Section) {
  window.addEventListener('scroll', onScrollT2, { passive: true });
  window.addEventListener('resize', onScrollT2, { passive: true });
  updateT2();
}

/* ── HMR cleanup ── */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', onScrollT2);
    window.removeEventListener('resize', onScrollT2);
    if (t2RafId) cancelAnimationFrame(t2RafId);
  });
}
