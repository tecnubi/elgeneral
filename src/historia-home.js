/**
 * historia-home.js — Sección Historia en Home (index.html)
 * 1. Selector interactivo de 5 etapas históricas (1985–2026) sincronizado con las siluetas.
 * 2. Auto-avance con barra de progreso y pausa automática al interactuar (hover/focus).
 * 3. Spotlight dorado + parallax 3D reactivo al cursor sobre el escenario central.
 * 4. Efecto parallax del disco rodando de derecha a izquierda con el scroll (reversible).
 */

(function initHistoriaHome() {
  const section = document.getElementById('historia-home');
  if (!section) return;

  const ERAS = [
    {
      year: '01',
      title: 'LOS INICIOS',
      desc: 'De Río Abajo, Panamá, a New York en la Academia de Arte y Música Erasmus Hall, dando sus primeros pasos musicales.',
    },
    {
      year: '02',
      title: 'EL DESPEGUE',
      desc: 'Lanza su primer álbum con "Tu Pun Pun" y "Te Ves Buena", fusionando Dancehall jamaicano con sabor latino en español.',
    },
    {
      year: '03',
      title: 'FENÓMENO MUNDIAL',
      desc: '"Muévelo con El General" conquista América Latina y el mundo, sumando premios Billboard, Lo Nuestro y MTV.',
    },
    {
      year: '04',
      title: 'EL RETIRO EN LA CIMA',
      desc: 'Decide retirarse de la industria en el punto más alto de su carrera tras 32 Discos de Oro y 17 de Platino.',
    },
    {
      year: '05',
      title: 'LEGADO LATINO',
      desc: 'Pionero indiscutible cuyos ritmos fijaron los cimientos del movimiento urbano, el reggaetón y el rap en español.',
    },
  ];

  const ERA_DURATION = 4500;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const frames = [...section.querySelectorAll('.historia-seq-frame')];
  const stage = document.getElementById('historia-home-stage');
  const stageBadge = document.getElementById('historia-stage-badge');
  const panel = document.getElementById('historia-era-panel');
  const eraCard = panel?.querySelector('.historia-era-card');
  const yearEl = document.getElementById('historia-era-year');
  const stepEl = document.getElementById('historia-era-step');
  const titleEl = document.getElementById('historia-era-title');
  const descEl = document.getElementById('historia-era-desc');
  const progressBar = document.getElementById('historia-era-progress-bar');
  const prevBtn = document.getElementById('historia-era-prev');
  const nextBtn = document.getElementById('historia-era-next');
  const tabs = [...section.querySelectorAll('.historia-era-tab')];
  const discoWrapper = section.querySelector('.t1-fondo1');
  const discoImg = section.querySelector('.t1-disco-img');

  /* ── 1. Secuencia interactiva de 5 etapas ─────────────────── */
  let currentFrame = 0;
  let seqTimeout = null;
  let isInView = false;
  let isPaused = false;
  let remainingMs = ERA_DURATION;
  let cycleStartedAt = 0;

  if (panel) {
    panel.style.setProperty('--era-duration', `${ERA_DURATION}ms`);
  }

  function restartProgressBar() {
    if (!progressBar) return;
    progressBar.classList.remove('is-running');
    // Forzar reflow para reiniciar la animación CSS limpiamente
    void progressBar.offsetWidth;
    if (isInView) {
      progressBar.classList.add('is-running');
    }
  }

  function showFrame(idx, animateSwitch = true) {
    const total = Math.min(frames.length, ERAS.length);
    if (total === 0) return;

    currentFrame = ((idx % total) + total) % total;
    const era = ERAS[currentFrame];

    frames.forEach((frame, i) => {
      frame.classList.toggle('is-active', i === currentFrame);
    });

    tabs.forEach((tab, i) => {
      const active = i === currentFrame;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (stageBadge) {
      stageBadge.textContent = era.year;
    }

    if (stage && animateSwitch) {
      stage.classList.add('is-pulsing');
      window.setTimeout(() => stage.classList.remove('is-pulsing'), 420);
    }

    const applyCardText = () => {
      if (yearEl) yearEl.textContent = era.year;
      if (stepEl) stepEl.textContent = `${String(currentFrame + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      if (titleEl) titleEl.textContent = era.title;
      if (descEl) descEl.textContent = era.desc;
    };

    if (eraCard && animateSwitch) {
      eraCard.classList.add('is-switching');
      window.setTimeout(() => {
        applyCardText();
        eraCard.classList.remove('is-switching');
      }, 140);
    } else {
      applyCardText();
    }

    remainingMs = ERA_DURATION;
    restartProgressBar();
  }

  function clearTimer() {
    if (seqTimeout) {
      clearTimeout(seqTimeout);
      seqTimeout = null;
    }
  }

  function scheduleNext() {
    clearTimer();
    if (!isInView || isPaused || frames.length <= 1) return;
    cycleStartedAt = performance.now();
    seqTimeout = window.setTimeout(() => {
      showFrame(currentFrame + 1, true);
      scheduleNext();
    }, remainingMs);
  }

  function pauseAutoAdvance() {
    if (isPaused) return;
    isPaused = true;
    panel?.classList.add('is-paused');
    if (seqTimeout) {
      const elapsed = performance.now() - cycleStartedAt;
      remainingMs = Math.max(400, remainingMs - elapsed);
      clearTimer();
    }
  }

  function resumeAutoAdvance() {
    if (!isPaused) return;
    isPaused = false;
    panel?.classList.remove('is-paused');
    scheduleNext();
  }

  function goToEra(idx) {
    showFrame(idx, true);
    if (!isPaused) {
      scheduleNext();
    } else {
      remainingMs = ERA_DURATION;
    }
  }

  tabs.forEach((tab) => {
    const idx = Number(tab.dataset.eraIndex);
    tab.addEventListener('click', () => goToEra(idx));
  });

  prevBtn?.addEventListener('click', () => goToEra(currentFrame - 1));
  nextBtn?.addEventListener('click', () => goToEra(currentFrame + 1));

  if (stage) {
    stage.addEventListener('click', () => goToEra(currentFrame + 1));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        goToEra(currentFrame + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToEra(currentFrame - 1);
      }
    });
  }

  [stage, panel].forEach((el) => {
    if (!el) return;
    el.addEventListener('mouseenter', pauseAutoAdvance);
    el.addEventListener('mouseleave', resumeAutoAdvance);
    el.addEventListener('focusin', pauseAutoAdvance);
    el.addEventListener('focusout', (e) => {
      if (!el.contains(e.relatedTarget)) resumeAutoAdvance();
    });
  });

  if (frames.length > 0) {
    showFrame(0, false);
  }

  /* ── 2. Observer para animaciones CSS y secuencia ────────── */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isInView = entry.isIntersecting;
        if (isInView) {
          section.classList.add('is-visible');
          restartProgressBar();
          scheduleNext();
        } else {
          clearTimer();
          progressBar?.classList.remove('is-running');
        }
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(section);

  /* ── 3. Spotlight del cursor + Tilt 3D sutil en el escenario ─ */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    section.addEventListener('pointerenter', () => {
      section.classList.add('is-hovering');
    });

    section.addEventListener('pointermove', (e) => {
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      section.style.setProperty('--mx', `${x}px`);
      section.style.setProperty('--my', `${y}px`);

      if (stage) {
        const nx = (x / rect.width - 0.5) * 2; // -1..1
        const ny = (y / rect.height - 0.5) * 2; // -1..1
        const rotateY = nx * 7;
        const rotateX = -ny * 5;
        stage.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
    });

    section.addEventListener('pointerleave', () => {
      section.classList.remove('is-hovering');
      if (stage) {
        stage.style.transform = '';
      }
    });
  }

  /* ── 4. Parallax y rotación del disco rodando hacia la izquierda ── */
  if (discoWrapper && discoImg) {
    let rafId = null;
    let lastProgress = -1;

    function updateDisco() {
      rafId = null;
      const rect = section.getBoundingClientRect();
      const totalTravel = window.innerHeight + rect.height;
      if (totalTravel <= 0) return;

      const rawProgress = (window.innerHeight - rect.top) / totalTravel;
      const progress = Math.min(1, Math.max(0, rawProgress));
      if (progress === lastProgress) return;
      lastProgress = progress;

      // Comienza en la mitad derecha (+50vw) y rueda hacia la mitad izquierda (-50vw)
      const translateX = 50 - progress * 100;
      const rotation = -progress * 180;

      discoImg.style.transform = `translate3d(${translateX}vw, 0, 0) rotate(${rotation}deg)`;
    }

    function scheduleUpdate() {
      if (!rafId) rafId = requestAnimationFrame(updateDisco);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateDisco();
  }
})();
