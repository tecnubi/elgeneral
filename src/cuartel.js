/**
 * cuartel.js — Preloader con Logo, Video de Intro (/cuartel/intro.webm)
 * e interacción / navegación panorámica del Cuartel Musical.
 * (Incluye preservado el motor de animación SVG Ojo 1990 -> Sombrero 2026).
 * El General Legacy
 */

const icoAnecdotas    = new URL('../cuartel/ico-anecdotas.svg', import.meta.url).href;
const icoArchivos     = new URL('../cuartel/ico-archivos.svg', import.meta.url).href;
const icoContacto     = new URL('../cuartel/ico-contacto.svg', import.meta.url).href;
const icoCuriosidades = new URL('../cuartel/ico-curiosidades.svg', import.meta.url).href;
const icoDiscografia  = new URL('../cuartel/ico-discografia.svg', import.meta.url).href;
const icoGaleria      = new URL('../cuartel/ico-galeria.svg', import.meta.url).href;
const icoHistoria     = new URL('../cuartel/ico-historia.svg', import.meta.url).href;

(function initCuartelScene() {
  const cuartelHome    = document.getElementById('cuartel-home');
  const viewport       = document.getElementById('cuartel-viewport');
  const scene          = document.getElementById('cuartel-scene');
  const dragHint       = document.getElementById('cuartel-drag-hint');
  const preloader      = document.getElementById('cuartel-preloader');
  const preloaderBar   = document.getElementById('cuartel-preloader-bar');
  const preloaderPct   = document.getElementById('cuartel-preloader-percent');

  // Referencias del Video Intro
  const introContainer = document.getElementById('cuartel-intro');
  const introVideo     = document.getElementById('cuartel-intro-video');
  const btnSound       = document.getElementById('cuartel-intro-sound');
  const btnSoundText   = document.getElementById('cuartel-intro-sound-text');
  const btnSkip        = document.getElementById('cuartel-intro-skip');
  const chkDontShow    = document.getElementById('cuartel-intro-dont-show');
  const SKIP_INTRO_KEY = 'el_general_skip_intro';

  if (!viewport || !scene) return;

  let isPointerDown   = false;
  let hasDragged      = false;
  let startX          = 0;
  let startScroll     = 0;
  let velocityX       = 0;
  let lastX           = 0;
  let lastTime        = 0;
  let rafId           = null;
  let hintDismissed   = false;
  let isAutoCentering = false;

  /**
   * Centra horizontalmente la escena en pantallas verticales
   */
  function centerScene() {
    if (viewport.scrollWidth <= viewport.clientWidth) return;
    isAutoCentering = true;
    const targetScroll = Math.round((viewport.scrollWidth - viewport.clientWidth) / 2);
    viewport.scrollLeft = targetScroll;
    requestAnimationFrame(() => {
      isAutoCentering = false;
    });
  }

  function shouldSkipIntro() {
    try {
      return localStorage.getItem(SKIP_INTRO_KEY) === '1';
    } catch {
      return false;
    }
  }

  function setSkipIntro(skip) {
    try {
      if (skip) {
        localStorage.setItem(SKIP_INTRO_KEY, '1');
      } else {
        localStorage.removeItem(SKIP_INTRO_KEY);
      }
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }

  // ─── FLUJO: PRELOADER CON LOGO -> VIDEO INTRO -> ESCENA HOME ───────────
  function initPreloaderAndIntro() {
    const skipIntroStored     = shouldSkipIntro();
    const images              = Array.from(scene.querySelectorAll('img.cuartel-img'));
    const hasVideo            = Boolean(introVideo) && !skipIntroStored;
    const totalAssets         = images.length + (hasVideo ? 1 : 0);
    let loadedCount           = 0;
    let preloaderDone         = false;
    let introFinished         = false;
    let introFading           = false;
    let introLoadedNotified   = false;
    const INTRO_FADEOUT_SECONDS = 3;

    if (chkDontShow) {
      chkDontShow.checked = skipIntroStored;
      chkDontShow.addEventListener('change', () => {
        setSkipIntro(chkDontShow.checked);
      });
    }

    function notifyIntroLoaded() {
      if (introLoadedNotified) return;
      introLoadedNotified = true;
      window.dispatchEvent(new CustomEvent('cuartel:intro-loaded'));
    }

    if (skipIntroStored && introVideo) {
      introVideo.removeAttribute('src');
      introVideo.preload = 'none';
    }

    if (cuartelHome) {
      cuartelHome.classList.add('is-playing-intro');
    }
    document.body.classList.add('cuartel-intro-active');

    function updateProgress(count) {
      const pct = totalAssets > 0 ? Math.min(100, Math.round((count / totalAssets) * 100)) : 100;
      if (preloaderBar) preloaderBar.style.width = `${pct}%`;
      if (preloaderPct) preloaderPct.textContent = `${pct}%`;
    }

    /**
     * Inicia el desvanecimiento suave de 3 segundos antes de que termine el video
     */
    function startIntroFadeOut() {
      if (introFading || introFinished) return;
      introFading = true;
      centerScene();

      requestAnimationFrame(() => {
        if (cuartelHome) {
          cuartelHome.classList.remove('is-loading');
          cuartelHome.classList.add('is-revealing-scene');
        }
        if (introContainer) {
          introContainer.classList.add('is-fading-out');
        }
      });
    }

    /**
     * Cierra el video de intro y muestra la escena del Cuartel
     */
    function finishIntroAndShowScene() {
      if (introFinished) return;
      introFinished = true;

      if (introVideo) {
        introVideo.pause();
      }

      centerScene();

      requestAnimationFrame(() => {
        if (introContainer) {
          introContainer.classList.remove('is-fading-out');
          introContainer.classList.add('is-finished');
        }
        if (cuartelHome) {
          cuartelHome.classList.remove('is-loading');
          cuartelHome.classList.remove('is-playing-intro');
          cuartelHome.classList.remove('is-revealing-scene');
        }
        if (preloader) preloader.classList.add('is-loaded');
        document.body.classList.remove('cuartel-intro-active');
        notifyIntroLoaded();
        window.dispatchEvent(new CustomEvent('cuartel:scene-ready'));
      });
    }

    /**
     * Oculta el preloader y lanza la reproducción automática del video intro
     */
    function startIntroVideo() {
      if (preloaderDone) return;
      preloaderDone = true;
      updateProgress(totalAssets);
      centerScene();

      requestAnimationFrame(() => {
        if (preloader) preloader.classList.add('is-loaded');
      });

      if (skipIntroStored || introFinished || !introVideo || !introContainer ||
          window.scrollY > window.innerHeight * 0.4 ||
          (window.location.hash && window.location.hash !== '#cuartel-home')) {
        finishIntroAndShowScene();
        return;
      }

      const playPromise = introVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Si el navegador bloquea el autoplay o falla el archivo, mostrar escena directamente
          finishIntroAndShowScene();
        });
      }
    }

    function onAssetLoaded() {
      loadedCount += 1;
      updateProgress(loadedCount);
      if (loadedCount >= totalAssets) {
        startIntroVideo();
      }
    }

    // 1. Seguimiento de carga del video intro.webm
    if (introVideo && !skipIntroStored) {
      let videoCounted = false;
      const markVideoReady = () => {
        if (videoCounted) return;
        videoCounted = true;
        notifyIntroLoaded();
        onAssetLoaded();
      };

      if (introVideo.readyState >= 3) {
        markVideoReady();
      } else {
        introVideo.addEventListener('canplay', markVideoReady, { once: true });
        introVideo.addEventListener('loadeddata', markVideoReady, { once: true });
        introVideo.addEventListener('error', markVideoReady, { once: true });
      }

      // Durante los últimos 3 segundos del video, bajar la opacidad gradualmente para revelar la escena
      introVideo.addEventListener('timeupdate', () => {
        if (introFading || introFinished) return;
        const duration = introVideo.duration;
        if (Number.isFinite(duration) && duration > 0) {
          const remaining = duration - introVideo.currentTime;
          if (remaining <= INTRO_FADEOUT_SECONDS) {
            startIntroFadeOut();
          }
        }
      });

      // Al terminar de reproducirse el video intro, mostrar la escena automáticamente
      introVideo.addEventListener('ended', finishIntroAndShowScene, { once: true });
    }

    // 2. Seguimiento de carga de las imágenes de la escena
    images.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        onAssetLoaded();
      } else {
        img.addEventListener('load', onAssetLoaded, { once: true });
        img.addEventListener('error', onAssetLoaded, { once: true });
      }
    });

    if (totalAssets === 0) {
      startIntroVideo();
    }

    // Timeout de seguridad para el preloader (4.5s)
    setTimeout(startIntroVideo, 4500);

    // 3. Controles del video intro: Activar sonido y Saltar intro
    if (btnSound && introVideo) {
      btnSound.addEventListener('click', () => {
        introVideo.muted = !introVideo.muted;
        if (!introVideo.muted) {
          introVideo.volume = 1;
          btnSound.classList.add('is-unmuted');
          btnSound.setAttribute('aria-pressed', 'true');
          btnSound.setAttribute('aria-label', 'Silenciar sonido');
          if (btnSoundText) btnSoundText.textContent = 'Silenciar';
        } else {
          btnSound.classList.remove('is-unmuted');
          btnSound.setAttribute('aria-pressed', 'false');
          btnSound.setAttribute('aria-label', 'Activar sonido');
          if (btnSoundText) btnSoundText.textContent = 'Activar sonido';
        }
      });
    }

    if (btnSkip) {
      btnSkip.addEventListener('click', finishIntroAndShowScene);
    }

    window.addEventListener('elg:transition-start', finishIntroAndShowScene);

    function onScrollPastIntro() {
      if (introFinished) {
        window.removeEventListener('scroll', onScrollPastIntro);
        return;
      }
      if (window.scrollY > window.innerHeight * 0.4) {
        finishIntroAndShowScene();
        window.removeEventListener('scroll', onScrollPastIntro);
      }
    }
    window.addEventListener('scroll', onScrollPastIntro, { passive: true });
  }

  initPreloaderAndIntro();

  /* ─────────────────────────────────────────────────────────────────────────
     [CÓDIGO PRESERVADO] — Animación SVG Ojo (1990) -> Sombrero (2026)
     Se conserva intacta por si se desea reutilizar en otra sección o futuro.
  ───────────────────────────────────────────────────────────────────────── */
  function initLegacySvgTimelinePreloader() {
    const preloaderYr = document.getElementById('cuartel-preloader-year');
    const ojoImg      = document.getElementById('cuartel-preloader-ojo');
    const sombreroImg = document.getElementById('cuartel-preloader-sombrero');
    if (!preloaderYr || !ojoImg || !sombreroImg) return;

    const ANIMATION_DURATION_MS = 6000;
    const YEAR_START            = 1990;
    const YEAR_END              = 2026;
    const COUNTER_START_MS      = 2100;
    const COUNTER_END_MS        = 3960;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    requestAnimationFrame((startTime) => {
      if (preloader) preloader.classList.add('is-animating');
      let lastRenderedYear = YEAR_START;

      function tick(now) {
        const elapsed = Math.max(0, now - startTime);
        let currentYear = YEAR_START;
        if (elapsed >= COUNTER_END_MS) {
          currentYear = YEAR_END;
          preloaderYr.classList.add('is-year-2026');
        } else if (elapsed > COUNTER_START_MS) {
          const progress = (elapsed - COUNTER_START_MS) / (COUNTER_END_MS - COUNTER_START_MS);
          currentYear = Math.round(YEAR_START + (YEAR_END - YEAR_START) * easeInOutCubic(progress));
        }
        if (currentYear !== lastRenderedYear) {
          lastRenderedYear = currentYear;
          preloaderYr.textContent = String(currentYear);
        }
        if (elapsed < ANIMATION_DURATION_MS) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    });
  }
  // Exponer referencia preservada sin ejecutarla por defecto
  window.__initLegacySvgTimelinePreloader = initLegacySvgTimelinePreloader;

  /**
   * Oculta el indicador visual cuando el usuario desliza
   */
  function dismissHint() {
    if (hintDismissed || !dragHint) return;
    hintDismissed = true;
    dragHint.classList.add('is-hidden');
  }

  // Centrar al iniciar y tras el renderizado del layout
  centerScene();
  requestAnimationFrame(centerScene);
  window.addEventListener('load', centerScene, { once: true });

  // Re-centrar al cambiar orientación o redimensionar
  const portraitMedia = window.matchMedia('(orientation: portrait)');
  if (portraitMedia.addEventListener) {
    portraitMedia.addEventListener('change', () => {
      setTimeout(centerScene, 60);
    });
  }
  window.addEventListener('resize', () => {
    if (window.matchMedia('(orientation: portrait)').matches && !hintDismissed) {
      centerScene();
    }
  });

  // Detectar scroll nativo (dedo / trackpad) para ocultar el indicador
  let initialCenterScroll = null;
  viewport.addEventListener('scroll', () => {
    if (isAutoCentering) {
      initialCenterScroll = viewport.scrollLeft;
      return;
    }
    if (initialCenterScroll === null) {
      initialCenterScroll = Math.round((viewport.scrollWidth - viewport.clientWidth) / 2);
    }
    if (Math.abs(viewport.scrollLeft - initialCenterScroll) > 28) {
      dismissHint();
    }
  }, { passive: true });

  // ─── ARRASTRE CON MOUSE (Desktop / Ventanas verticales) ──────────────
  function stopMomentum() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function applyMomentum() {
    if (Math.abs(velocityX) < 0.4) {
      stopMomentum();
      return;
    }
    viewport.scrollLeft -= velocityX;
    velocityX *= 0.92;
    rafId = requestAnimationFrame(applyMomentum);
  }

  viewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (viewport.scrollWidth <= viewport.clientWidth) return;

    stopMomentum();
    isPointerDown = true;
    hasDragged    = false;
    startX        = e.pageX;
    lastX         = e.pageX;
    lastTime      = performance.now();
    velocityX     = 0;
    startScroll   = viewport.scrollLeft;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPointerDown) return;

    const dx = e.pageX - startX;
    if (Math.abs(dx) > 6) {
      if (!hasDragged) {
        hasDragged = true;
        viewport.classList.add('is-dragging');
        dismissHint();
      }
      e.preventDefault();
      viewport.scrollLeft = startScroll - dx;

      const now = performance.now();
      const dt  = now - lastTime;
      if (dt > 0) {
        velocityX = ((e.pageX - lastX) / dt) * 15;
      }
      lastX    = e.pageX;
      lastTime = now;
    }
  });

  function endDrag() {
    if (!isPointerDown) return;
    isPointerDown = false;
    viewport.classList.remove('is-dragging');

    if (hasDragged && Math.abs(velocityX) > 1) {
      rafId = requestAnimationFrame(applyMomentum);
    }
    setTimeout(() => {
      hasDragged = false;
    }, 50);
  }

  window.addEventListener('mouseup', endDrag);
  viewport.addEventListener('mouseleave', endDrag);

  // Evitar click accidental en enlaces si el usuario estaba arrastrando la escena
  scene.addEventListener('click', (e) => {
    if (hasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // ─── POPUP CENTRAL DE OBJETOS INTERACTIVOS Y SINCRONIZACIÓN CON AVATAR ───
  const popupOverlay = document.getElementById('cuartel-popup-overlay');
  const popupIcon    = document.getElementById('cuartel-popup-icon');
  const popupTitle   = document.getElementById('cuartel-popup-title');
  const popupDesc    = document.getElementById('cuartel-popup-desc');
  const popupCancel  = document.getElementById('cuartel-popup-cancel');
  const popupGo      = document.getElementById('cuartel-popup-go');

  const CUARTEL_ITEMS_DATA = {
    discografia: {
      title: 'Discografía',
      icon: icoDiscografia,
      description: 'Explora todos los álbumes, sencillos y éxitos que marcaron el nacimiento del reggae en español y el dancehall latino.',
      href: './discografia.html',
      sectionId: 'cuartel-home',
      avatarComment: '¡Aquí suena la historia! En mi discografía encontrarás los temas y álbumes que pusieron a bailar a todo el continente.'
    },
    archivos: {
      title: 'Archivos y Repositorio',
      icon: icoArchivos,
      description: 'Sumérgete en el baúl histórico con documentos, recortes de prensa, fotografías inéditas y piezas de colección.',
      href: './archivo.html',
      sectionId: 'cuartel-home',
      avatarComment: 'En este baúl guardo recuerdos invaluables, prensa de la época y archivos únicos de mi carrera.'
    },
    anecdotas: {
      title: 'Mural de Anécdotas',
      icon: icoAnecdotas,
      description: 'Lee las historias y vivencias compartidas por los fanáticos y súmate dejando tu propio recuerdo con El General.',
      href: '#anecdotas',
      sectionId: 'anecdotas',
      avatarComment: '¡La cartelera de los fans! Aquí puedes leer cómo mi música acompañó sus vidas y compartir tu propia anécdota.'
    },
    historia: {
      title: 'Historia y Biografía',
      icon: icoHistoria,
      description: 'Conoce a fondo la vida de Edgardo Franco, desde sus inicios en Río Abajo, Panamá, hasta convertirse en leyenda global.',
      href: './biografia.html',
      sectionId: 'cuartel-home',
      avatarComment: 'En estos libros está escrita mi biografía completa: mis raíces en Panamá, mi trayectoria y mi camino de vida.'
    },
    curiosidades: {
      title: 'Curiosidades',
      icon: icoCuriosidades,
      description: 'Descubre datos fascinantes, récords, premios internacionales y secretos detrás de las canciones más icónicas.',
      href: './curiosidades.html',
      sectionId: 'cuartel-home',
      avatarComment: '¿Sabías qué hay detrás de cada premio y canción? Entra a Curiosidades para descubrir datos que pocos conocen.'
    },
    galeria: {
      title: 'Galería Visual',
      icon: icoGaleria,
      description: 'Un recorrido fotográfico por conciertos, portadas, backstage y momentos inolvidables de una época dorada.',
      href: './galeria.html',
      sectionId: 'galeria',
      avatarComment: 'Cada foto en esta pared guarda un momento inolvidable en tarima y en el estudio. ¡Pasa a ver la galería!'
    },
    contacto: {
      title: 'Contáctanos',
      icon: icoContacto,
      description: '¿Tienes un mensaje, saludo o consulta? Déjanos tu huella directamente en nuestro libro de visitas y contacto.',
      href: './contactanos.html',
      sectionId: 'comentarios',
      avatarComment: '¡El teléfono del cuartel está directo! Déjanos tu mensaje o comentario para seguir conectados.'
    }
  };

  let activeItemEl = null;
  let activeItemHref = '#';

  function openCuartelPopup(itemKey, triggerEl) {
    const data = CUARTEL_ITEMS_DATA[itemKey];
    if (!data || !popupOverlay) return;

    if (activeItemEl) {
      activeItemEl.classList.remove('is-active');
    }
    activeItemEl = triggerEl || null;
    if (activeItemEl) {
      activeItemEl.classList.add('is-active');
    }

    activeItemHref = data.href;

    if (popupIcon) {
      popupIcon.src = data.icon;
      popupIcon.alt = data.title;
    }
    if (popupTitle) popupTitle.textContent = data.title;
    if (popupDesc)  popupDesc.textContent = data.description;
    if (popupGo)    popupGo.setAttribute('href', data.href);

    popupOverlay.classList.add('is-open');
    popupOverlay.setAttribute('aria-hidden', 'false');

    // Sincronizar con el Avatar Guía: mostrar el comentario de la sección/página
    if (window.AvatarGuide && typeof window.AvatarGuide.say === 'function') {
      window.AvatarGuide.say(data.avatarComment, {
        hold: true,
        sectionId: data.sectionId
      });
    }

    setTimeout(() => {
      if (popupGo) popupGo.focus();
    }, 60);
  }

  function closeCuartelPopup(options = {}) {
    if (!popupOverlay || !popupOverlay.classList.contains('is-open')) return;

    popupOverlay.classList.remove('is-open');
    popupOverlay.setAttribute('aria-hidden', 'true');

    const prevTrigger = activeItemEl;
    if (activeItemEl) {
      activeItemEl.classList.remove('is-active');
      activeItemEl = null;
    }

    if (!options.navigating && window.AvatarGuide && typeof window.AvatarGuide.resumeDefault === 'function') {
      window.AvatarGuide.resumeDefault();
    }

    if (!options.navigating && prevTrigger && typeof prevTrigger.focus === 'function') {
      prevTrigger.focus({ preventScroll: true });
    }
  }

  // Interceptar clic en los 7 objetos interactivos del Cuartel
  const interactiveItems = scene.querySelectorAll('.cuartel-item--interactive[data-cuartel-item]');
  const dockPills        = Array.from(document.querySelectorAll('.cuartel-dock__pill[data-dock-item]'));
  const ambientLight     = document.getElementById('cuartel-ambient-light');
  const itemsByKey       = new Map();
  const pillsByKey       = new Map();

  dockPills.forEach((pill) => {
    const key = pill.getAttribute('data-dock-item');
    if (key) pillsByKey.set(key, pill);
  });

  function setItemHighlight(key, active) {
    const itemEl = itemsByKey.get(key);
    const pillEl = pillsByKey.get(key);
    if (itemEl) itemEl.classList.toggle('is-highlighted', active);
    if (pillEl) pillEl.classList.toggle('is-active', active);
    scene.classList.toggle('has-item-hover', active);
  }

  function panToItemIfScrollable(itemEl) {
    if (!itemEl || viewport.scrollWidth <= viewport.clientWidth) return;
    const itemCenter = itemEl.offsetLeft + itemEl.offsetWidth / 2;
    const targetScroll = Math.max(
      0,
      Math.min(viewport.scrollWidth - viewport.clientWidth, itemCenter - viewport.clientWidth / 2)
    );
    viewport.scrollTo({ left: targetScroll, behavior: 'smooth' });
    dismissHint();
  }

  interactiveItems.forEach((itemEl) => {
    const itemKey = itemEl.getAttribute('data-cuartel-item');
    if (itemKey) itemsByKey.set(itemKey, itemEl);

    itemEl.addEventListener('mouseenter', () => setItemHighlight(itemKey, true));
    itemEl.addEventListener('mouseleave', () => setItemHighlight(itemKey, false));
    itemEl.addEventListener('focus', () => setItemHighlight(itemKey, true));
    itemEl.addEventListener('blur', () => setItemHighlight(itemKey, false));

    itemEl.addEventListener('click', (e) => {
      if (hasDragged) return;
      e.preventDefault();
      openCuartelPopup(itemKey, itemEl);
    });
  });

  // Sincronización bidireccional desde la barra inferior (.cuartel-dock)
  dockPills.forEach((pill) => {
    const key = pill.getAttribute('data-dock-item');
    if (!key) return;

    pill.addEventListener('mouseenter', () => {
      setItemHighlight(key, true);
      panToItemIfScrollable(itemsByKey.get(key));
    });
    pill.addEventListener('mouseleave', () => setItemHighlight(key, false));
    pill.addEventListener('focus', () => {
      setItemHighlight(key, true);
      panToItemIfScrollable(itemsByKey.get(key));
    });
    pill.addEventListener('blur', () => setItemHighlight(key, false));
    pill.addEventListener('click', () => {
      const targetItem = itemsByKey.get(key);
      panToItemIfScrollable(targetItem);
      openCuartelPopup(key, targetItem);
    });
  });

  // Spotlight cálido sutil siguiendo al cursor sobre la escena del Cuartel
  if (
    ambientLight &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    scene.addEventListener('pointermove', (e) => {
      const rect = scene.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      ambientLight.style.setProperty('--cx', `${(px * 100).toFixed(1)}%`);
      ambientLight.style.setProperty('--cy', `${(py * 100).toFixed(1)}%`);
    });
  }

  // Botón "Ir" del popup
  if (popupGo) {
    popupGo.addEventListener('click', (e) => {
      if (!activeItemHref) return;
      e.preventDefault();
      closeCuartelPopup({ navigating: true });
      if (typeof window.__elgNavigateWithTransition === 'function') {
        window.__elgNavigateWithTransition(activeItemHref);
      } else if (activeItemHref.startsWith('#')) {
        const targetSection = document.querySelector(activeItemHref);
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.location.hash = activeItemHref;
        }
      } else {
        window.location.href = activeItemHref;
      }
    });
  }

  // Botón "Cancelar (Esc)"
  if (popupCancel) {
    popupCancel.addEventListener('click', () => {
      closeCuartelPopup();
    });
  }

  // Clic fuera del cuadro del popup (en el overlay)
  if (popupOverlay) {
    popupOverlay.addEventListener('click', (e) => {
      if (e.target === popupOverlay) {
        closeCuartelPopup();
      }
    });
  }

  // Tecla Escape para cerrar el popup
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popupOverlay && popupOverlay.classList.contains('is-open')) {
      e.stopPropagation();
      closeCuartelPopup();
    }
  });

  // ─── OSCURECIMIENTO PROGRESIVO AL SALIR DEL CUARTEL CON SCROLL ─────────
  if (cuartelHome) {
    let dimRafId = null;

    function updateCuartelScrollDim() {
      dimRafId = null;
      const rect = cuartelHome.getBoundingClientRect();
      if (rect.height <= 0) return;

      // Comienza a oscurecerse apenas el borde superior sube fuera del viewport
      const scrolledOut = Math.max(0, -rect.top);
      const progress = Math.max(0, Math.min(1, scrolledOut / (rect.height * 0.82)));
      const dim = Math.pow(progress, 1.15) * 0.92;
      cuartelHome.style.setProperty('--cuartel-scroll-dim', dim.toFixed(3));
    }

    function scheduleCuartelDim() {
      if (!dimRafId) {
        dimRafId = requestAnimationFrame(updateCuartelScrollDim);
      }
    }

    window.addEventListener('scroll', scheduleCuartelDim, { passive: true });
    window.addEventListener('resize', scheduleCuartelDim, { passive: true });
    updateCuartelScrollDim();

    // ─── REINICIAR ESCENA AL SALIR Y RE-PRESENTAR AL VOLVER A ENTRAR ─────
    if ('IntersectionObserver' in window) {
      let hasLeftCuartel = false;
      let reenterTimer = null;

      function resetCuartelToInitialState() {
        stopMomentum();
        closeCuartelPopup({ navigating: true });

        // Limpiar resaltados y hover activos
        scene.classList.remove('has-item-hover');
        interactiveItems.forEach((el) => el.classList.remove('is-highlighted', 'is-active'));
        dockPills.forEach((pill) => pill.classList.remove('is-active'));

        // Restablecer posición horizontal centrada e indicador de arrastre
        initialCenterScroll = null;
        centerScene();
        hintDismissed = false;
        if (dragHint) {
          dragHint.classList.remove('is-hidden');
        }

        // Preparar estado inicial para la animación de re-entrada
        cuartelHome.classList.remove('is-reentering');
        cuartelHome.classList.add('is-reset-pending');
      }

      const cuartelVisibilityObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              if (!hasLeftCuartel && !cuartelHome.classList.contains('is-loading') && !cuartelHome.classList.contains('is-playing-intro')) {
                hasLeftCuartel = true;
                resetCuartelToInitialState();
              }
            } else if (hasLeftCuartel) {
              hasLeftCuartel = false;
              centerScene();

              if (reenterTimer) clearTimeout(reenterTimer);
              requestAnimationFrame(() => {
                cuartelHome.classList.remove('is-reset-pending');
                cuartelHome.classList.add('is-reentering');
                reenterTimer = setTimeout(() => {
                  cuartelHome.classList.remove('is-reentering');
                }, 950);
              });
            }
          });
        },
        { threshold: 0.04 }
      );

      cuartelVisibilityObserver.observe(cuartelHome);
    }
  }
})();
