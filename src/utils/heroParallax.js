/**
 * heroParallax.js — Efecto parallax reutilizable para banners de cabecera
 * (mismo comportamiento que el hero de tienda.html).
 */
export function initHeroParallax(selector = '[data-hero-parallax]') {
  const heroes = document.querySelectorAll(selector);
  if (!heroes.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);

    heroes.forEach((hero) => {
      const maxOffset = hero.offsetHeight * 0.42;
      const offset = -Math.min(scrollY * 0.35, maxOffset);
      hero.style.setProperty('--hero-parallax-y', `${offset.toFixed(1)}px`);
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', update, { passive: true });
  update();
}
