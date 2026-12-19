/**
 * scroll-animations.js — Sistema elegante de Scroll Reveal, Scale Reveal,
 * Stagger Animation y Parallax con IntersectionObserver.
 */

(function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Scale Reveal en Títulos Dorados y Scroll Reveal ────── */
  const revealTargets = [
    { selector: '.sobre-p2-recordemos', type: 'scale' },
    { selector: '.anecdotas-titulo', type: 'scale' },
    { selector: '.galeria-home-titulo', type: 'scale' },
    { selector: '.historia-home-titulo', type: 'scale' },
    { selector: '.musica-home-titulo', type: 'scale' },
    { selector: '.blog-home-titulo', type: 'scale' },
    { selector: '.contactenos-home-title', type: 'scale' },
    { selector: '.anecdotas-pagination', type: 'fade-up' },
    { selector: '.blog-home-cta-wrap', type: 'fade-up' },
  ];

  /* ── 2. Stagger Animation en Grupos de Cards y Secciones ───── */
  const staggerTargets = [
    { selector: '.historia-home-cards', stagger: 140 },
    { selector: '.musica-home-cards', stagger: 160 },
    { selector: '.anecdotas-header', stagger: 110 },
    { selector: '.blog-home-header', stagger: 110 },
    { selector: '.main-footer .footer-content', stagger: 100 },
  ];

  const observedEls = [];

  revealTargets.forEach(({ selector, type }) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.setAttribute('data-reveal', type);
      observedEls.push(el);
    });
  });

  staggerTargets.forEach(({ selector, stagger }) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.setAttribute('data-reveal-stagger', '');
      Array.from(el.children).forEach((child, idx) => {
        child.style.setProperty('--reveal-delay', `${idx * stagger}ms`);
      });
      observedEls.push(el);
    });
  });

  // Se dispara cuando el elemento entra claramente en la zona visible (no al borde inferior)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: '0px 0px -14% 0px',
    }
  );

  observedEls.forEach((el) => {
    if (REDUCED_MOTION) {
      el.classList.add('is-revealed');
    } else {
      observer.observe(el);
    }
  });

  /* ── 3. Stagger dinámico para las cards del Blog (#blog-cards-grid) ── */
  const blogGrid = document.getElementById('blog-cards-grid');
  if (blogGrid) {
    blogGrid.setAttribute('data-reveal-stagger', '');

    const applyBlogStagger = () => {
      Array.from(blogGrid.children).forEach((card, idx) => {
        card.style.setProperty('--reveal-delay', `${idx * 140}ms`);
      });
    };

    applyBlogStagger();
    if (REDUCED_MOTION) {
      blogGrid.classList.add('is-revealed');
    } else {
      observer.observe(blogGrid);
      const mut = new MutationObserver(() => {
        applyBlogStagger();
        const rect = blogGrid.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.86) {
          requestAnimationFrame(() => blogGrid.classList.add('is-revealed'));
        }
      });
      mut.observe(blogGrid, { childList: true });
    }
  }

  /* ── 4. Parallax sutil para el video de Contáctenos ────────────── */
  const contactenosSection = document.getElementById('contactenos-home');
  const contactenosVideo = contactenosSection?.querySelector('.contactenos-home-video');

  if (contactenosSection && contactenosVideo && !REDUCED_MOTION) {
    let rafId = null;

    const updateContactenosParallax = () => {
      rafId = null;
      const rect = contactenosSection.getBoundingClientRect();
      const viewH = window.innerHeight;
      if (rect.bottom < 0 || rect.top > viewH) return;

      const progress = (viewH - rect.top) / (viewH + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      const shiftPct = -8 + clamped * 8;
      contactenosVideo.style.setProperty('--contactenos-parallax-y', `${shiftPct.toFixed(2)}%`);
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updateContactenosParallax);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    updateContactenosParallax();
  }
})();
