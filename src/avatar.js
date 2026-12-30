/**
 * avatar.js — Módulo de Avatar Guía Interactivo
 * El General Legacy
 */

const videoAvatar1 = new URL('../avatar/avatar.webm', import.meta.url).href;
const videoAvatar2 = new URL('../avatar/avatar2.webm', import.meta.url).href;
const videoAvatar3 = new URL('../avatar/avatar3.webm', import.meta.url).href;
const videoAvatar4 = new URL('../avatar/avatar4.webm', import.meta.url).href;
const videoAvatar5 = new URL('../avatar/avatar5.webm', import.meta.url).href;
const videoAvatar6 = new URL('../avatar/avatar6.webm', import.meta.url).href;
const videoAnecdotas = new URL('../avatar/anecdotas.webm', import.meta.url).href;
const videoGaleria   = new URL('../avatar/galeria.webm', import.meta.url).href;
const videoHistoria  = new URL('../avatar/historia.webm', import.meta.url).href;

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
  const INITIAL_BLINK_MS    = 4000; // Aparece a los 4 segundos tras cargar la escena principal
  const SECTION_REAPPEAR_MS = 3000; // Reaparece a los 3 segundos en las demás secciones
  const EXPLODE_DURATION_MS = 360;  // Duración de la explosión/nube al cerrar
  const TYPE_SPEED_TEXT_MS  = 32;   // Velocidad de escritura en texto normal
  const TYPE_SPEED_MENU_MS  = 22;   // Velocidad de escritura en ítems de menú
  const PAUSE_AFTER_TEXT_MS = 4200; // Espera antes de pasar al siguiente texto
  const PAUSE_AFTER_MENU_MS = 6500; // Espera en menús para dar tiempo de hacer clic
  const AVATAR_MUTE_KEY     = 'el_general_avatar_muted';

  /* ── Videos del avatar según la sección ─────────────── */
  const DEFAULT_VIDEO = videoAvatar1;
  const SECTION_VIDEOS = {
    'anecdotas':        videoAnecdotas,
    'galeria':          videoAvatar3,
    'galeria-home':     videoGaleria,
    'historia-home':    videoHistoria,
    'musica-home':      videoAvatar4,
    'blog-section':     videoAvatar5,
    'contactenos-home': videoAvatar6
  };

  /* ── Diapositivas contextuales, breves y concretas por sección ── */
  const SECTION_SLIDES = {
    'cuartel-home': [
      '¡Bienvenido al Cuartel Musical de El General! Yo seré tu guía.',
      'Haz clic en los objetos del cuartel para descubrir cada rincón de mi legado.'
    ],
    'sobre-general': [
      'Recordemos juntos esta época de la Música Latina',
      'Saludos y una cordial Bienvenida, te envía El General'
    ],
    'anecdotas': [
      '¡Estás en el Mural de Anécdotas! Aquí los fans comparten sus recuerdos con El General.',
      '¿Y tú? ¿Qué recuerdo tienes con El General?'
    ],
    'galeria-home': [
      'Explora la Galería Visual con momentos inolvidables de una época dorada.',
      'Te invitamos a ver nuestra exposición de fotografías'
    ],
    'galeria': [
      'Explora la Galería Visual con momentos inolvidables de una época dorada.',
      'Te invitamos a ver nuestra exposición de fotografías'
    ],
    'transicion-2': [
      '"Y nadie lo puede Parar aa" "Tu Pum Pum mami mami no me va matar"',
      '¿Y tú? ¿Qué frase recuerdas del Raggamufin El General?'
    ],
    'historia-home': [
      'Conoce cada detalle de el Legado Latino y recorre nuestra Historia',
      'Sin duda una de las mejores épocas, con tu Reggamufin El General'
    ],
    'musica-home': [
      'Explora la discografía completa y el museo con archivos históricos',
      '¿Cuál fue tu disco o canción favorito?'
    ],
    'blog-section': [
      'Descubre las últimas noticias, artículos e historias del legado musical.',
      'Estos son los 4 últimos artículos publicados, déjanos tu comentario'
    ],
    'home-comments-section': [
      'Los comentarios de nuestra comunidad son recibidos con aprecio por El General',
      '¿Te gustaría formar parte de nuestra comunidad?'
    ],
    'comentarios': [
      'Los comentarios de nuestra comunidad son recibidos con aprecio por El General',
      '¿Te gustaría formar parte de nuestra comunidad?'
    ],
    'hero-section': [
      '¡Dale play a los videos y revive la energía de nuestra música!',
      'Sígue nuestro canal de youtube para más contenido'
    ],
    'contactenos-home': [
      '¡Ahora tienes línea directa para comunicarte con El General! Pulsa el botón y envía tu mensaje',
      'Todas las redes sociales oficiales las encontrarás aquí'
    ],
    'historia-scroll-wrapper': [
      'Conoce cada detalle de el Legado Latino y recorre nuestra Historia',
      'Sin duda una de las mejores épocas, con tu Reggamufin El General'
    ],
    'redes-scroll-wrapper': [
      'Conéctate a las plataformas y redes oficiales de El General.',
      'Todas las redes sociales oficiales las encontrarás aquí'
    ]
  };

  /* ── Diapositivas activas del cuadro de diálogo ─────── */
  function buildSlidesForSection(sectionId) {
    const msgs = SECTION_SLIDES[sectionId] || SECTION_SLIDES['cuartel-home'];
    return msgs.map((text, idx) => ({
      id: `${sectionId}-${idx}`,
      type: 'text',
      text
    }));
  }

  let slides = buildSlidesForSection('cuartel-home');

  /* ── Estado interno ─────────────────────────────────── */
  let isOpen                 = false;
  let isExploding            = false;
  let currentSlideIdx        = 0;
  let initialTimer           = null;
  let sectionReappearTimer   = null;
  let explodeTimer           = null;
  let typingTimer            = null;
  let autoNextTimer          = null;
  let isTyping               = false;
  let isHoveringDialog       = false;
  let isHoldingCustomMessage = false;
  let currentSectionId       = 'cuartel-home';
  let currentVideoUrl        = DEFAULT_VIDEO;

  function isAutoMuted() {
    try {
      return localStorage.getItem(AVATAR_MUTE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function setAutoMuted() {
    try {
      localStorage.setItem(AVATAR_MUTE_KEY, '1');
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }

  /* ── Carga diferida del video del avatar (tras la intro) ── */
  let avatarVideoLoaded = false;

  function ensureAvatarVideoLoaded() {
    if (!avatarVideo || avatarVideoLoaded) return;
    avatarVideoLoaded = true;
    const targetSrc = currentVideoUrl || avatarVideo.dataset.src || DEFAULT_VIDEO;
    avatarVideo.src = targetSrc;
    avatarVideo.muted = true;
    avatarVideo.load();
  }

  /* ── Asegurar carga de video antes de mostrar avatar ── */
  function whenAvatarVideoReady(callback) {
    ensureAvatarVideoLoaded();
    if (!avatarVideo || avatarVideo.readyState >= 3) {
      callback();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      avatarVideo.removeEventListener('canplay', finish);
      avatarVideo.removeEventListener('loadeddata', finish);
      avatarVideo.removeEventListener('error', finish);
      callback();
    };
    avatarVideo.addEventListener('canplay', finish, { once: true });
    avatarVideo.addEventListener('loadeddata', finish, { once: true });
    avatarVideo.addEventListener('error', finish, { once: true });
    // Timeout de respaldo para no bloquear indefinidamente si falla la red
    setTimeout(finish, 3000);
  }

  /* ── Nube de explosión al cerrar ────────────────────── */
  function triggerExplosionCloud() {
    const circle = avatarGuide.querySelector('.avatar-video-circle') || avatarGuide;
    const rect = circle.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const cloud = document.createElement('div');
    cloud.className = 'avatar-explosion-cloud';
    cloud.style.left = `${rect.left + rect.width / 2}px`;
    cloud.style.top = `${rect.top + rect.height / 2}px`;

    const puffCount = 10;
    for (let i = 0; i < puffCount; i++) {
      const puff = document.createElement('span');
      puff.className = 'avatar-puff';
      const angle = (Math.PI * 2 * i) / puffCount + (i % 2 ? 0.18 : -0.14);
      const dist = 36 + (i % 3) * 26;
      const size = 34 + (i % 3) * 14;
      puff.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      puff.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      puff.style.setProperty('--puff-size', `${size}px`);
      cloud.appendChild(puff);
    }

    document.body.appendChild(cloud);
    setTimeout(() => cloud.remove(), 460);
  }

  /* ── Cambio dinámico de video del avatar ────────────── */
  function updateAvatarVideoForSection(sectionId) {
    if (!avatarVideo) return;
    const nextVideoUrl = SECTION_VIDEOS[sectionId] || DEFAULT_VIDEO;
    if (nextVideoUrl === currentVideoUrl) return;

    currentVideoUrl = nextVideoUrl;
    avatarVideoLoaded = true;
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
    if (sectionReappearTimer) {
      clearTimeout(sectionReappearTimer);
      sectionReappearTimer = null;
    }
    if (explodeTimer) {
      clearTimeout(explodeTimer);
      explodeTimer = null;
    }
    isExploding = false;
    avatarGuide.classList.remove('is-exploding');

    if (isOpen) return;
    isOpen = true;

    // Detener parpadeo y ocultar el botón lateral derecho con animación
    btnAvatar.classList.remove('titilar-avatar');
    btnAvatar.classList.add('avatar-open');
    btnAvatar.setAttribute('aria-expanded', 'true');

    // Mostrar el avatar y el cuadro de diálogo con opacidad y escala
    avatarGuide.classList.add('is-open');
    avatarGuide.setAttribute('aria-hidden', 'false');

    // Asegurar carga y reproducción del video WebM sin audio
    if (avatarVideo) {
      ensureAvatarVideoLoaded();
      avatarVideo.muted = true;
      avatarVideo.play().catch(() => {});
    }

    renderSlide(currentSlideIdx);
  }

  function closeAvatar() {
    if (!isOpen || isExploding) return;
    isOpen = false;
    isExploding = true;

    clearDialogTimers();
    triggerExplosionCloud();

    avatarGuide.classList.add('is-exploding');
    avatarGuide.classList.remove('is-open');

    if (explodeTimer) clearTimeout(explodeTimer);
    explodeTimer = setTimeout(() => {
      isExploding = false;
      avatarGuide.classList.remove('is-exploding');
      avatarGuide.setAttribute('aria-hidden', 'true');

      // Volver a mostrar el botón contraído a la derecha
      btnAvatar.classList.remove('avatar-open');
      btnAvatar.setAttribute('aria-expanded', 'false');
    }, EXPLODE_DURATION_MS);
  }

  /* ── Link sutil "no mostrar más" abajo a la derecha ─── */
  let btnDontShow = document.getElementById('avatar-dont-show');
  if (!btnDontShow) {
    btnDontShow = document.createElement('button');
    btnDontShow.type = 'button';
    btnDontShow.id = 'avatar-dont-show';
    btnDontShow.className = 'avatar-mute-link';
    btnDontShow.textContent = 'no mostrar más';
    avatarGuide.appendChild(btnDontShow);
  }

  btnDontShow.addEventListener('click', (e) => {
    e.stopPropagation();
    setAutoMuted();
    if (initialTimer) {
      clearTimeout(initialTimer);
      initialTimer = null;
    }
    if (sectionReappearTimer) {
      clearTimeout(sectionReappearTimer);
      sectionReappearTimer = null;
    }
    closeAvatar();
  });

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
  const observedSectionIds = Object.keys(SECTION_SLIDES);
  const sectionElements = observedSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function activateSection(secId) {
    if (!secId || !SECTION_SLIDES[secId] || secId === currentSectionId) return;
    currentSectionId = secId;
    isHoldingCustomMessage = false;
    slides = buildSlidesForSection(secId);
    currentSlideIdx = 0;
    updateAvatarVideoForSection(secId);

    if (sectionReappearTimer) {
      clearTimeout(sectionReappearTimer);
      sectionReappearTimer = null;
    }

    // Al salir de la sección anterior, cerrar el avatar con efecto explosión/nube
    if (isOpen) {
      closeAvatar();
    }

    // Si estamos en una sección diferente al Home y no marcó "no mostrar más", reaparece a los 3s
    if (secId !== 'cuartel-home' && !isAutoMuted()) {
      sectionReappearTimer = setTimeout(() => {
        if (currentSectionId !== secId || isOpen || isAutoMuted()) return;
        whenAvatarVideoReady(() => {
          if (currentSectionId === secId && !isOpen && !isAutoMuted()) {
            currentSlideIdx = 0;
            openAvatar();
          }
        });
      }, SECTION_REAPPEAR_MS);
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

  /* ── Temporizador inicial de 4 segundos (sincronizado tras la intro del Cuartel) ── */
  function startInitialTimer() {
    if (isAutoMuted()) return;
    if (initialTimer) clearTimeout(initialTimer);
    initialTimer = setTimeout(() => {
      if (isAutoMuted()) return;
      whenAvatarVideoReady(() => {
        if (!isOpen && !isAutoMuted()) {
          openAvatar();
        }
      });
    }, INITIAL_BLINK_MS);
  }

  const cuartelHomeEl = document.getElementById('cuartel-home');
  const isWaitingForIntro =
    document.body.classList.contains('cuartel-intro-active') ||
    (cuartelHomeEl && (cuartelHomeEl.classList.contains('is-loading') || cuartelHomeEl.classList.contains('is-playing-intro')));

  if (isWaitingForIntro) {
    window.addEventListener('cuartel:intro-loaded', () => {
      ensureAvatarVideoLoaded();
    }, { once: true });
    window.addEventListener('cuartel:scene-ready', () => {
      ensureAvatarVideoLoaded();
      startInitialTimer();
    }, { once: true });
  } else {
    ensureAvatarVideoLoaded();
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
          ensureAvatarVideoLoaded();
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

  window.addEventListener('elg:transition-start', () => {
    closeAvatar();
  });
})();
