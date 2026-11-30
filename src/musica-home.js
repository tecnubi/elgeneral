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
    const maxShift = rect.height * 0.1;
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
})();
