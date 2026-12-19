/**
 * musica-home.js — Sección Música en Home (index.html)
 * 1. Activa animaciones CSS progresivas al entrar en viewport.
 * 2. Aplica efecto parallax con el scroll al fondo izquierdo.
 */

(function initMusicaHome() {
  const section = document.getElementById('musica-home');
  if (!section) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.12 }
  );
  observer.observe(section);

  const picture = section.querySelector('.musica-home-picture');
  if (!picture) return;

  let rafId = null;

  function updateParallax() {
    rafId = null;
    const rect = section.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewH) return;

    const totalTravel = viewH + rect.height;
    const progress = totalTravel > 0 ? (viewH - rect.top) / totalTravel : 0.5;
    const clamped = Math.max(0, Math.min(1, progress));
    const maxShift = rect.height * 0.08;
    const offsetY = (clamped - 0.5) * 2 * maxShift;

    picture.style.setProperty('--musica-parallax-y', `${offsetY.toFixed(1)}px`);
  }

  function scheduleParallax() {
    if (!rafId) {
      rafId = requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });
  updateParallax();

  // Interacción 3D tilt, spotlight dorado y reacción del fondo al enfocar tarjetas
  const cards = section.querySelectorAll('.musica-home-card');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  cards.forEach((card) => {
    const setCardHover = (active) => {
      section.classList.toggle('is-card-hover', active);
    };

    card.addEventListener('mouseenter', () => setCardHover(true));
    card.addEventListener('mouseleave', () => setCardHover(false));
    card.addEventListener('focus', () => setCardHover(true));
    card.addEventListener('blur', () => setCardHover(false));

    if (hasFinePointer && !prefersReducedMotion) {
      const MAX_TILT = 6.5;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = Math.max(0, Math.min(1, x / rect.width));
        const py = Math.max(0, Math.min(1, y / rect.height));

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

        const rotateY = (px - 0.5) * (MAX_TILT * 2);
        const rotateX = (0.5 - py) * (MAX_TILT * 2);
        card.classList.add('is-tilting');
        card.style.transform =
          `perspective(950px) translateY(-7px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    }
  });
})();
