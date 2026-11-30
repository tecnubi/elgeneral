/**
 * avatar.js — Módulo de Avatar Guía Interactivo
 * El General Legacy
 */

const videoAvatar1 = new URL('../avatar/avatar.webm', import.meta.url).href;
const videoAvatar2 = new URL('../avatar/avatar2.webm', import.meta.url).href;
const videoAvatar3 = new URL('../avatar/avatar3.webm', import.meta.url).href;

(function () {
  const btnAvatar     = document.getElementById('btn-avatar');
  const avatarGuide   = document.getElementById('avatar-guide');
  const btnClose      = document.getElementById('avatar-close');
  const dialogEl      = document.getElementById('avatar-dialog');
  const contentEl     = document.getElementById('avatar-dialog-content');
  const btnPrev       = document.getElementById('avatar-prev');
  const btnNext       = document.getElementById('avatar-next');
  const avatarVideo   = document.getElementById('avatar-video');

  if (!btnAvatar || !avatarGuide || !contentEl) return;

  /* ── Configuración de tiempos ───────────────────────── */
  const INITIAL_BLINK_MS    = 7000; // Parpadea los primeros 7 segundos
  const TYPE_SPEED_TEXT_MS  = 32;   // Velocidad de escritura en texto normal
  const TYPE_SPEED_MENU_MS  = 22;   // Velocidad de escritura en ítems de menú
  const PAUSE_AFTER_TEXT_MS = 4200; // Espera antes de pasar al siguiente texto
  const PAUSE_AFTER_MENU_MS = 6500; // Espera en menús para dar tiempo de hacer clic

  /* ── Videos del avatar según la sección ─────────────── */
  const DEFAULT_VIDEO = videoAvatar1;
  const SECTION_VIDEOS = {
    'anecdotas':    videoAvatar2,
    'galeria':      videoAvatar3,
    'galeria-home': videoAvatar3
  };

  /* ── Mensajes contextuales según la sección de la web ─ */
  const SECTION_MESSAGES = {
    'cuartel-home': 'Hola! te doy la bienvenida al Cuartel Musical de El General, yo seré tu guía',
    'hero-section': '¡Dale play a los videos y revive la energía de nuestra música!',
    'anecdotas': '¡Estás en el Mural de Anécdotas! Aquí los fans comparten sus recuerdos con El General.',
    'sobre-general': 'Recordemos juntos la energía y alegría de una generación inolvidable.',
    'galeria': 'Explora la Galería Visual con momentos inolvidables de una época dorada.',
    'galeria-home': 'Explora la Galería Visual con momentos inolvidables de una época dorada.',
    'historia-home': 'Conoce cada detalle de el Legado Latino y recorre la historia de El General.',
    'musica-home': 'Explora la discografía completa y el archivo histórico musical de El General.',
    'historia-scroll-wrapper': 'Recorre paso a paso la historia y los premios internacionales de El General.',
    'redes-scroll-wrapper': '¡Sigue el ritmo! Conéctate a los canales y plataformas oficiales de El General.',
    'blog-section': 'Descubre las últimas noticias, artículos e historias del legado musical.',
    'contactenos-home': '¡Ahora tienes línea directa para comunicarte con El General! Pulsa el botón para ir al formulario o ver sus redes sociales oficiales.',
    'comentarios': '¡Deja tu huella en el VIP Backstage! Escríbenos tu mensaje o saludo.'
  };

  /* ── Diapositivas del cuadro de diálogo (sin menú numerado; la escena es interactiva) ─ */
  const slides = [
    {
      id: 'welcome',
      type: 'text',
      text: SECTION_MESSAGES['cuartel-home']
    },
    {
      id: 'explore',
      type: 'text',
      text: 'Haz clic en los objetos del cuartel para descubrir cada rincón de mi legado musical.'
    }
  ];

  /* ── Estado interno ─────────────────────────────────── */
  let isOpen                 = false;
  let currentSlideIdx        = 0;
  let initialTimer           = null;
  let typingTimer            = null;
  let autoNextTimer          = null;
  let isTyping               = false;
  let isHoveringDialog       = false;
  let isHoldingCustomMessage = false;
  let currentSectionId       = 'cuartel-home';
  let currentVideoUrl        = DEFAULT_VIDEO;

  /* ── Cambio dinámico de video del avatar ────────────── */
  function updateAvatarVideoForSection(sectionId) {
    if (!avatarVideo) return;
    const nextVideoUrl = SECTION_VIDEOS[sectionId] || DEFAULT_VIDEO;
    if (nextVideoUrl === currentVideoUrl) return;

    currentVideoUrl = nextVideoUrl;
    avatarVideo.src = nextVideoUrl;
    avatarVideo.muted = true;
    avatarVideo.load();
    avatarVideo.play().catch(() => {});
  }

  /* ── Control de timers ──────────────────────────────── */
  function clearDialogTimers() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    if (autoNextTimer) {
      clearTimeout(autoNextTimer);
      autoNextTimer = null;
    }
    isTyping = false;
  }

  function scheduleNextSlide(delayMs) {
    if (autoNextTimer) clearTimeout(autoNextTimer);
    if (isHoveringDialog || !isOpen || isHoldingCustomMessage) return;
    autoNextTimer = setTimeout(() => {
      if (!isOpen || isHoveringDialog || isHoldingCustomMessage) return;
      nextSlide();
    }, delayMs);
  }

  /**
   * Escribe un texto directo en el cuadro de diálogo con efecto máquina de escribir
   */
  function typeTextInDialog(fullText, holdAfterTyping = false) {
    clearDialogTimers();
    contentEl.innerHTML = '';

    const p = document.createElement('p');
    p.className = 'avatar-dialog__text typing-cursor';
    contentEl.appendChild(p);

    let charIdx = 0;
    isTyping = true;

    function typeNextChar() {
      if (!isOpen) return;
      if (charIdx < fullText.length) {
        p.textContent += fullText.charAt(charIdx);
        charIdx++;
        typingTimer = setTimeout(typeNextChar, TYPE_SPEED_TEXT_MS);
      } else {
        isTyping = false;
        p.classList.remove('typing-cursor');
        if (!holdAfterTyping) {
          scheduleNextSlide(PAUSE_AFTER_TEXT_MS);
        }
      }
    }

    typeNextChar();
  }

  /* ── Renderizado con efecto máquina de escribir ─────── */
  function renderSlide(index) {
    clearDialogTimers();
    currentSlideIdx = (index + slides.length) % slides.length;
    const slide = slides[currentSlideIdx];

    contentEl.innerHTML = '';

    if (slide.type === 'text') {
      const p = document.createElement('p');
      p.className = 'avatar-dialog__text typing-cursor';
      contentEl.appendChild(p);

      const fullText = slide.text;
      let charIdx = 0;
      isTyping = true;

      function typeNextChar() {
        if (!isOpen) return;
        if (charIdx < fullText.length) {
          p.textContent += fullText.charAt(charIdx);
          charIdx++;
          typingTimer = setTimeout(typeNextChar, TYPE_SPEED_TEXT_MS);
        } else {
          isTyping = false;
          p.classList.remove('typing-cursor');
          scheduleNextSlide(PAUSE_AFTER_TEXT_MS);
        }
      }

      typeNextChar();
    } else if (slide.type === 'menu') {
      const ul = document.createElement('ul');
      ul.className = 'avatar-dialog__menu';
      contentEl.appendChild(ul);

      const linkElements = slide.items.map((item) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'avatar-dialog__link';
        a.href = item.href;
        a.textContent = '';

        // Scroll suave si es ancla interna en la misma página
        if (item.href.startsWith('#')) {
          a.addEventListener('click', (e) => {
            const target = document.querySelector(item.href);
            if (target) {
              e.preventDefault();
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }

        li.appendChild(a);
        ul.appendChild(li);
        return { el: a, fullText: item.label };
      });

      let itemIdx = 0;
      let charIdx = 0;
      isTyping = true;

      function typeNextMenuChar() {
        if (!isOpen) return;
        if (itemIdx >= linkElements.length) {
          isTyping = false;
          linkElements.forEach((l) => l.el.classList.remove('typing-cursor'));
          scheduleNextSlide(PAUSE_AFTER_MENU_MS);
          return;
        }

        const currentItem = linkElements[itemIdx];
        currentItem.el.classList.add('typing-cursor');

        if (charIdx < currentItem.fullText.length) {
          currentItem.el.textContent += currentItem.fullText.charAt(charIdx);
          charIdx++;
          typingTimer = setTimeout(typeNextMenuChar, TYPE_SPEED_MENU_MS);
        } else {
          currentItem.el.classList.remove('typing-cursor');
          itemIdx++;
          charIdx = 0;
          typingTimer = setTimeout(typeNextMenuChar, 90);
        }
      }

      typeNextMenuChar();
    }
  }

  function nextSlide() {
    isHoldingCustomMessage = false;
    renderSlide(currentSlideIdx + 1);
  }

  function prevSlide() {
    isHoldingCustomMessage = false;
    renderSlide(currentSlideIdx - 1);
  }

  /* ── Abrir / Cerrar el Avatar Guía ──────────────────── */
  function openAvatar() {
    if (document.body.classList.contains('cuartel-intro-active')) return;
    if (initialTimer) {
      clearTimeout(initialTimer);
      initialTimer = null;
    }
    if (isOpen) return;
    isOpen = true;

    // Detener parpadeo y ocultar el botón lateral derecho con animación
    btnAvatar.classList.remove('titilar-avatar');
    btnAvatar.classList.add('avatar-open');
    btnAvatar.setAttribute('aria-expanded', 'true');

    // Mostrar el avatar y el cuadro de diálogo con animación
    avatarGuide.classList.add('is-open');
    avatarGuide.setAttribute('aria-hidden', 'false');

    // Asegurar reproducción del video WebM sin audio
    if (avatarVideo) {
      avatarVideo.muted = true;
      avatarVideo.play().catch(() => {});
    }

    renderSlide(currentSlideIdx);
  }

  function closeAvatar() {
    if (!isOpen) return;
    isOpen = false;

    clearDialogTimers();

    // Ocultar el avatar con animación
    avatarGuide.classList.remove('is-open');
    avatarGuide.setAttribute('aria-hidden', 'true');

    // Volver a mostrar el botón contraído a la derecha
    btnAvatar.classList.remove('avatar-open');
    btnAvatar.setAttribute('aria-expanded', 'false');
  }

  /* ── Eventos de usuario ─────────────────────────────── */
  btnAvatar.addEventListener('click', () => {
    openAvatar();
  });

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      closeAvatar();
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      prevSlide();
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', (e) => {
      e.stopPropagation();
      nextSlide();
    });
  }

  // Pausar rotación automática cuando el usuario sitúa el cursor sobre el diálogo
  if (dialogEl) {
    dialogEl.addEventListener('mouseenter', () => {
      isHoveringDialog = true;
      if (autoNextTimer) {
        clearTimeout(autoNextTimer);
        autoNextTimer = null;
      }
    });

    dialogEl.addEventListener('mouseleave', () => {
      isHoveringDialog = false;
      if (isOpen && !isTyping) {
        const currentSlide = slides[currentSlideIdx];
        const delay = currentSlide.type === 'menu' ? 3500 : 2800;
        scheduleNextSlide(delay);
      }
    });
  }

  /* ── Observador de secciones para mensajes y videos dinámicos ── */
  const observedSectionIds = Object.keys(SECTION_MESSAGES);
  const sectionElements = observedSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function activateSection(secId) {
    if (!secId || !SECTION_MESSAGES[secId] || secId === currentSectionId) return;
    currentSectionId = secId;
    isHoldingCustomMessage = false;
    slides[0].text = SECTION_MESSAGES[secId];
    updateAvatarVideoForSection(secId);

    // Si el avatar está abierto y no está el cursor encima, mostrar el mensaje de la sección
    if (isOpen && !isHoveringDialog) {
      renderSlide(0);
    }
  }

  if ('IntersectionObserver' in window && sectionElements.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activateSection(entry.target.id);
          }
        });
      },
      {
        // Detecta la sección que ocupa la franja central de la ventana (funciona en secciones normales y sticky largas)
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0
      }
    );

    sectionElements.forEach((el) => sectionObserver.observe(el));
  }

  /* ── Temporizador inicial de 7 segundos (sincronizado tras la intro del Cuartel) ── */
  function startInitialTimer() {
    if (initialTimer) clearTimeout(initialTimer);
    initialTimer = setTimeout(() => {
      openAvatar();
    }, INITIAL_BLINK_MS);
  }

  const cuartelHomeEl = document.getElementById('cuartel-home');
  const isWaitingForIntro =
    document.body.classList.contains('cuartel-intro-active') ||
    (cuartelHomeEl && (cuartelHomeEl.classList.contains('is-loading') || cuartelHomeEl.classList.contains('is-playing-intro')));

  if (isWaitingForIntro) {
    window.addEventListener('cuartel:scene-ready', () => {
      startInitialTimer();
    }, { once: true });
  } else {
    startInitialTimer();
  }

  /* ── API global opcional para disparar mensajes ─────── */
  window.AvatarGuide = {
    open: openAvatar,
    close: closeAvatar,
    next: nextSlide,
    prev: prevSlide,
    setSection: activateSection,
    say(customText, options = {}) {
      if (!customText) return;
      const shouldHold = Boolean(options.hold);
      isHoldingCustomMessage = shouldHold;

      if (options.sectionId) {
        updateAvatarVideoForSection(options.sectionId);
      }

      if (!isOpen) {
        if (document.body.classList.contains('cuartel-intro-active')) return;
        if (initialTimer) {
          clearTimeout(initialTimer);
          initialTimer = null;
        }
        isOpen = true;
        btnAvatar.classList.remove('titilar-avatar');
        btnAvatar.classList.add('avatar-open');
        btnAvatar.setAttribute('aria-expanded', 'true');
        avatarGuide.classList.add('is-open');
        avatarGuide.setAttribute('aria-hidden', 'false');
        if (avatarVideo) {
          avatarVideo.muted = true;
          avatarVideo.play().catch(() => {});
        }
      }

      typeTextInDialog(customText, shouldHold);
    },
    resumeDefault() {
      if (!isHoldingCustomMessage) return;
      isHoldingCustomMessage = false;
      updateAvatarVideoForSection(currentSectionId);
      if (isOpen && !isHoveringDialog) {
        scheduleNextSlide(2800);
      }
    }
  };
})();
