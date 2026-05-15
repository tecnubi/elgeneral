/**
 * transicion1.js — Fase 3: Sección Transición 1
 * Lógica:
 *  1. Parallax del disco: baja más lento que el scroll (factor 0.35)
 *  2. Rotación del disco: proporcional al scrollY (1° cada 3px de scroll)
 *  3. Fade-out suave del disco al entrar la sección siguiente
 *     (usando IntersectionObserver sobre el spacer que sigue a #transicion-1)
 */

/* ── Referencias DOM ─────────────────────────── */
const seccion       = document.getElementById('transicion-1');
const discoWrapper  = document.getElementById('t1-disco');
const discoImg      = discoWrapper?.querySelector('.t1-disco-img');

if (!seccion || !discoWrapper || !discoImg) {
  // Si algún elemento no existe, no hacer nada (protección robusta)
  console.warn('[transicion1] Elementos no encontrados, skipping.');
} else {
  initTransicion1();
}

function initTransicion1() {
  /* ── Parámetros ──────────────────────────────── */
  const PARALLAX_FACTOR = 0.35;   // cuánto se mueve el disco vs el scroll (0 = fijo, 1 = mismo que scroll)
  const ROTATION_PER_PX = 0.12;  // grados de rotación por pixel de scroll
  const FADE_THRESHOLD  = 0.08;  // fracción del viewport donde empieza el fade-out

  let currentRotation = 0;
  let rafId = null;
  let isVisible = false;

  /* ── IntersectionObserver: detectar si la sección está en viewport ── */
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          scheduleUpdate();
        } else {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -10% 0px' }
  );

  visibilityObserver.observe(seccion);

  /* ── IntersectionObserver: fade-out al salir por abajo ─────────────
     Se observa la propia sección: cuando está dejando el viewport por arriba
     (el usuario ya scrolleó más allá), el disco desaparece suavemente.
  ─────────────────────────────────────────────────────────────────── */
  const fadeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // ratio: cuánto de la sección sigue visible
        const ratio = entry.intersectionRatio;
        if (!entry.isIntersecting || ratio < FADE_THRESHOLD) {
          // Sección fuera de vista → disco invisible
          discoWrapper.style.transition = 'opacity 0.8s ease';
          discoWrapper.style.opacity = '0';
        } else {
          discoWrapper.style.transition = 'opacity 0.4s ease';
          discoWrapper.style.opacity = '1';
        }
      });
    },
    {
      threshold: Array.from({ length: 21 }, (_, i) => i * 0.05), // 0, 0.05, … 1.0
      rootMargin: '0px 0px 0px 0px'
    }
  );

  fadeObserver.observe(seccion);

  /* ── Scroll handler ──────────────────────────── */
  function onScroll() {
    if (isVisible) scheduleUpdate();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Loop RAF ────────────────────────────────── */
  function scheduleUpdate() {
    if (!rafId) {
      rafId = requestAnimationFrame(updateDisco);
    }
  }

  function updateDisco() {
    rafId = null;

    const seccionRect = seccion.getBoundingClientRect();
    const scrollY     = window.scrollY;

    /* Parallax vertical:
       cuando el scroll lleva la sección al top, queremos que el disco
       se haya movido menos que el scroll → desplazamiento relativo */
    const seccionTop    = seccionRect.top + scrollY;         // posición absoluta
    const scrollIntoSec = scrollY - seccionTop;             // cuánto se scrolleó dentro de la sección
    const parallaxY     = scrollIntoSec * PARALLAX_FACTOR;  // movimiento reducido

    /* Rotación acumulada */
    currentRotation = scrollY * ROTATION_PER_PX;

    /* Aplicar transform al disco */
    discoImg.style.transform = `translateY(${parallaxY}px) rotate(${currentRotation}deg)`;

    if (isVisible) {
      rafId = requestAnimationFrame(updateDisco);
    }
  }

  /* ── Cleanup (por si el módulo se recarga en HMR) ── */
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener('scroll', onScroll);
      visibilityObserver.disconnect();
      fadeObserver.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    });
  }
}
