/**
 * scroll-animations.js — Sistema cinematográfico de Scroll Progress,
 * Conectores de Capítulo, Coreografía Diferenciada por Sección,
 * Rotación del Disco (Historia → Música), Contadores Animados,
 * Parallax y Pausa Automática de Videos fuera de vista.
 */

(function initScrollAnimations() {
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 0. Barra dorada ultrafina de progreso de scroll ───────── */
  const siteHeader = document.getElementById('site-header');
  let progressFill = null;

  if (!document.getElementById('scroll-progress-bar')) {
    const bar = document.createElement('div');
    bar.id = 'scroll-progress-bar';
    bar.className = siteHeader ? 'scroll-progress-bar' : 'scroll-progress-bar scroll-progress-bar--fixed';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="scroll-progress-bar__fill"></span>';
    progressFill = bar.querySelector('.scroll-progress-bar__fill');
    if (siteHeader) {
      siteHeader.appendChild(bar);
    } else {
      document.body.appendChild(bar);
    }
  }

  if (progressFill) {
    let progressRaf = null;
    const updateScrollProgress = () => {
      progressRaf = null;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const scheduleProgress = () => {
      if (!progressRaf) progressRaf = requestAnimationFrame(updateScrollProgress);
    };
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress, { passive: true });
    updateScrollProgress();
  }

  if (!('IntersectionObserver' in window)) return;

  /* ── 1. Coreografía Diferenciada por Sección ─────────────────
     Evita repetir la misma entrada en cada capítulo; reserva
     movimientos fuertes solo para momentos focales.
  ──────────────────────────────────────────────────────────── */
  const revealTargets = [
    // Bienvenida / Sobre El General (editorial limpio; la frase ya anima en sobre.js)
    { selector: '.sobre-p2-recordemos', type: 'clip-up' },
    { selector: '.sobre-p2-separador', type: 'fade-up' },
    { selector: '.sobre-p2-left', type: 'fade-lift' },

    // Anécdotas / Mural (entrada directa, sin competir con el mural de fondo)
    { selector: '.anecdotas-pagination', type: 'fade-up' },
    { selector: '.anecdotas-bottom-cta', type: 'fade-up' },

    // Galería (el túnel Polaroid es el protagonista; la tarjeta entra sutil)
    { selector: '.galeria-home-card', type: 'fade-lift' },

    // Historia (enfoque cinematográfico blur-in + escenario central)
    { selector: '.historia-home-titulo', type: 'blur-in' },
    { selector: '.historia-home-subtitulo', type: 'fade-up' },
    { selector: '.historia-home-stage', type: 'scale' },
    { selector: '.historia-home-left', type: 'fade-up' },
    { selector: '.historia-era-panel', type: 'fade-lift' },

    // Música (título con máscara editorial + paneles sobrios)
    { selector: '.musica-home-titulo', type: 'clip-up' },
    { selector: '.musica-home-subtitulo', type: 'fade-up' },
    { selector: '#musica-top-panel', type: 'fade-lift' },
    { selector: '.musica-ambient-tag', type: 'fade-up' },

    // Blog / Noticias y Comentarios (sobrio y legible)
    { selector: '.blog-home-cta-wrap', type: 'fade-up' },
    { selector: '.home-comments-list', type: 'fade-up' },
    { selector: '.home-comment-form-wrap', type: 'fade-lift' },

    // Hero Slider de Videos y Contáctenos
    { selector: '.hero-slider-hud', type: 'fade-up' },
    { selector: '.contactenos-signal-panel', type: 'slide-left' },
    { selector: '.contactenos-home-card', type: 'fade-lift' },
    { selector: '.contactenos-socials-wrap', type: 'fade-up' },
  ];

  /* ── 2. Stagger ágil en Grupos de Cards, Stats y Encabezados ── */
  const staggerTargets = [
    { selector: '.historia-era-stats', stagger: 90 },
    { selector: '.historia-home-cards', stagger: 75 },
    { selector: '.musica-home-cards', stagger: 95 },
    { selector: '.anecdotas-header', stagger: 75 },
    { selector: '.blog-home-header', stagger: 75 },
    { selector: '.home-comments-header', stagger: 75 },
    { selector: '.main-footer .footer-content', stagger: 70 },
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

  // Conectores dorados de capítulo
  document.querySelectorAll('.chapter-divider').forEach((el) => {
    observedEls.push(el);
  });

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
      threshold: 0.14,
      rootMargin: '0px 0px -8% 0px',
    }
  );

  observedEls.forEach((el) => {
    if (REDUCED_MOTION) {
      el.classList.add('is-revealed');
    } else {
      observer.observe(el);
    }
  });

  /* ── 3. Contadores animados en cifras clave (Historia) ─────── */
  const statNumbers = Array.from(document.querySelectorAll('.historia-stat-pill__num'));
  if (statNumbers.length > 0 && !REDUCED_MOTION) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          statObserver.unobserve(el);

          const rawText = (el.textContent || '').trim();
          const target = parseInt(rawText, 10);
          if (!Number.isFinite(target) || target <= 0) return;

          const duration = 900;
          const start = performance.now();

          const step = (now) => {
            const elapsed = now - start;
            const t = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(eased * target));
            if (t < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = rawText;
            }
          };

          el.textContent = '0';
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.45 }
    );

    statNumbers.forEach((el) => statObserver.observe(el));
  }

  /* ── 4. Giro de vinilo vinculado al scroll (Historia → Música) ─ */
  const historiaSection = document.getElementById('historia-home');
  const historiaDisco = historiaSection?.querySelector('.t1-disco-img');

  if (historiaSection && historiaDisco && !REDUCED_MOTION) {
    let discoRaf = null;

    const updateHistoriaDisco = () => {
      discoRaf = null;
      const rect = historiaSection.getBoundingClientRect();
      const viewH = window.innerHeight;
      if (rect.bottom < -120 || rect.top > viewH + 120) return;

      const progress = Math.max(0, Math.min(1, (viewH - rect.top) / (viewH + rect.height)));
      const deg = (progress - 0.5) * 48;
      const shiftY = (progress - 0.5) * 36;
      historiaDisco.style.setProperty('--historia-disco-rot', `${deg.toFixed(2)}deg`);
      historiaDisco.style.setProperty('--historia-disco-y', `${shiftY.toFixed(1)}px`);
    };

    const scheduleDisco = () => {
      if (!discoRaf) discoRaf = requestAnimationFrame(updateHistoriaDisco);
    };

    window.addEventListener('scroll', scheduleDisco, { passive: true });
    window.addEventListener('resize', scheduleDisco, { passive: true });
    updateHistoriaDisco();
  }

  /* ── 5. Pausa automática de videos de fondo fuera de pantalla ─ */
  const bgVideos = Array.from(
    document.querySelectorAll('.musica-home-video, .contactenos-home-video')
  );
  if (bgVideos.length > 0) {
    const videoVisibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            if (vid.paused) {
              vid.play().catch(() => {});
            }
          } else if (!vid.paused) {
            vid.pause();
          }
        });
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );

    bgVideos.forEach((vid) => videoVisibilityObserver.observe(vid));
  }

  /* ── 6. Stagger dinámico + explosión dorada para las cards del Blog (#blog-cards-grid) ── */
  const blogGrid = document.getElementById('blog-cards-grid');
  if (blogGrid) {
    blogGrid.setAttribute('data-reveal-stagger', '');
    const BURST_STEP_MS = 180;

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
        threshold: 0.2,
        rootMargin: '0px 0px -10% 0px',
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

  /* ── 7. Parallax sutil para el video de Contáctenos ────────────── */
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
