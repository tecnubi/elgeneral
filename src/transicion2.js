/**
 * transicion2.js — Fase 7: Sección Transición 2
 *
 * Lógica:
 * - A medida que el usuario scrollea, se calculan 3 umbrales para mostrar cada una de las 3 partes
 * - Primera parte (Top Left): "Y NADIE" + Foto 1
 * - Segunda parte (Center): "LO PUEDE"
 * - Tercera parte (Bottom Right): "PARAR...aa" + Foto 2
 */

const t2Section = document.getElementById('transicion-2');
const t2Parts = t2Section ? [...t2Section.querySelectorAll('.t2-part')] : [];

function onScrollT2() {
  if (!t2Section || t2Parts.length === 0) return;

  const rect = t2Section.getBoundingClientRect();
  const seccionH = t2Section.offsetHeight;
  const viewH = window.innerHeight;

  // Calculamos el progreso (0 al entrar el top, 1 al salir el bottom)
  const progress = Math.max(0, Math.min(1,
    (viewH - rect.top) / (seccionH + viewH)
  ));

  // Desplazamiento horizontal sutil en los SVG de fondo al scrollear
  const bgOffsetX = (progress - 0.5) * 90;
  t2Section.style.setProperty('--t2-bg-x', `${bgOffsetX.toFixed(1)}px`);

  // Las partes aparecen en distintos umbrales — más tempranos para mobile
  const THRESHOLDS = [0.10, 0.28, 0.46];

  t2Parts.forEach((part, idx) => {
    if (progress >= THRESHOLDS[idx]) {
      part.classList.add('visible');
    } else {
      part.classList.remove('visible');
    }
  });
}

if (t2Section) {
  window.addEventListener('scroll', onScrollT2, { passive: true });
  onScrollT2();
}

/* ── HMR cleanup ── */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', onScrollT2);
  });
}
