/**
 * votaciones.js — Sección Votaciones (index.html)
 * Sticky video background + animaciones de entrada de cards
 * El General Legacy
 */

(function () {
  const section      = document.getElementById('votaciones');
  const video        = document.querySelector('.votaciones-video');
  const stickyWrap   = document.querySelector('.votaciones-sticky-wrapper');
  const cards        = document.querySelectorAll('.votacion-card');
  const sobreSection = document.getElementById('sobre-general');

  if (!section || !video) return;

  /* ── Ocultar video cuando "Sobre El General" entra un 20% ──
     Usamos IntersectionObserver con threshold 0.2.
     Cuando sobre-general es ≥20% visible → ocultamos el sticky video.
     Cuando baja de 0% (usuario sube) → lo mostramos de nuevo.
  ─────────────────────────────────────────────────────────── */
  if (stickyWrap && sobreSection) {
    // Garantizar loop en todo momento (algunos navegadores pausan con opacity:0)
    video.loop = true;
    video.muted = true;
    video.play().catch(() => {});

    // Si el navegador pausa el video (p.ej. al ocultarse), reanudarlo
    video.addEventListener('pause', () => {
      // Solo reanudar si no es una pausa intencional del usuario
      requestAnimationFrame(() => {
        if (video.paused && !document.hidden) {
          video.play().catch(() => {});
        }
      });
    });

    const hideObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // Si el tope de 'sobre-general' cruza el 80% inferior de la pantalla (ya sea que esté visible o hayamos scrolleado más abajo)
        if (entry.boundingClientRect.top <= window.innerHeight * 0.8) {
          stickyWrap.classList.add('votaciones-sticky--hidden');
        } else {
          // Solo lo mostramos si volvemos a subir por encima de 'sobre-general'
          stickyWrap.classList.remove('votaciones-sticky--hidden');
          if (video.paused) {
            video.play().catch(() => {});
          }
        }
      });
    }, { 
      // Observamos cuando entra (0) y múltiples puntos para que reaccione bien
      threshold: [0, 0.2] 
    });

    hideObs.observe(sobreSection);
  }


  /* ── Animación de entrada cards ────────────────────────── */
  if (!cards.length) return;

  const cardObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('votacion-card--visible');
        cardObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  cards.forEach(card => cardObs.observe(card));
})();

