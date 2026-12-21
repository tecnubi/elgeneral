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

  /* ── 3. Stagger dinámico + explosión dorada para las cards del Blog (#blog-cards-grid) ── */
  const blogGrid = document.getElementById('blog-cards-grid');
  if (blogGrid) {
    blogGrid.setAttribute('data-reveal-stagger', '');
    const BURST_STEP_MS = 220;

    function spawnBlogCardExplosion(card) {
      if (!card || REDUCED_MOTION) return;
      const fx = document.createElement('div');
      fx.className = 'blog-burst-fx';
      fx.style.left = `${card.offsetLeft + card.offsetWidth / 2}px`;
      fx.style.top = `${card.offsetTop + card.offsetHeight / 2}px`;

      const flash = document.createElement('span');
      flash.className = 'blog-burst-flash';
      fx.appendChild(flash);

      const ring = document.createElement('span');
      ring.className = 'blog-burst-ring';
      fx.appendChild(ring);

      const sparkCount = 12;
      for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('span');
        spark.className = 'blog-burst-spark';
        const angle = (Math.PI * 2 * i) / sparkCount + (i % 2 ? 0.16 : -0.14);
        const dist = 62 + (i % 3) * 32;
        const size = 5 + (i % 3) * 2.5;
        spark.style.setProperty('--sx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        spark.style.setProperty('--sy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
        spark.style.setProperty('--spark-size', `${size}px`);
        fx.appendChild(spark);
      }

      blogGrid.appendChild(fx);
      setTimeout(() => fx.remove(), 860);
    }

    function triggerBlogBursts() {
      const cards = Array.from(blogGrid.querySelectorAll('.blog-card'));
      cards.forEach((card, idx) => {
        if (card.dataset.burstPlayed === '1') return;
        card.dataset.burstPlayed = '1';
        const delay = idx * BURST_STEP_MS;
        card.style.setProperty('--reveal-delay', `${delay}ms`);

        if (REDUCED_MOTION) {
          card.classList.add('has-bursted');
          return;
        }

        setTimeout(() => {
          spawnBlogCardExplosion(card);
        }, delay + 40);

        // Al terminar el keyframe, liberar transform para que hover funcione fluido
        setTimeout(() => {
          card.classList.add('has-bursted');
        }, delay + 860);
      });
    }

    const applyBlogStagger = () => {
      Array.from(blogGrid.querySelectorAll('.blog-card')).forEach((card, idx) => {
        card.style.setProperty('--reveal-delay', `${idx * BURST_STEP_MS}ms`);
      });
    };

    let isObservingBlog = false;
    let hasRevealedBlog = false;

    const blogObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (hasRevealedBlog || !entry.isIntersecting) return;
          const cards = blogGrid.querySelectorAll('.blog-card');
          if (cards.length === 0) return;

          hasRevealedBlog = true;
          blogGrid.classList.add('is-revealed');
          triggerBlogBursts();
          blogObserver.unobserve(blogGrid);
        });
      },
      {
        threshold: 0.22,
        rootMargin: '0px 0px -12% 0px',
      }
    );

    function armBlogObserverIfReady() {
      if (hasRevealedBlog || isObservingBlog) return;
      const cards = blogGrid.querySelectorAll('.blog-card');
      if (cards.length === 0) return;

      applyBlogStagger();
      isObservingBlog = true;

      if (REDUCED_MOTION) {
        hasRevealedBlog = true;
        blogGrid.classList.add('is-revealed');
        triggerBlogBursts();
      } else {
        blogObserver.observe(blogGrid);
      }
    }

    armBlogObserverIfReady();

    const mut = new MutationObserver(() => {
      applyBlogStagger();
      armBlogObserverIfReady();
    });
    mut.observe(blogGrid, { childList: true });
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
