/* ═══════════════════════════════════════════════════════
   SIDE PANELS — Al Lector, Nuevo Tema & Tienda El General
   ═══════════════════════════════════════════════════════ */

(function () {
  /* ── Referencias ─────────────────────────────────── */
  const btnLector  = document.getElementById('btn-lector');
  const btnTema    = document.getElementById('btn-tema');
  const panelLeft  = document.getElementById('panel-lector');
  const panelRight = document.getElementById('panel-tema');
  const closeLeft  = document.getElementById('close-lector');
  const closeRight = document.getElementById('close-tema');

  const btnNotif    = document.getElementById('btn-notificacion');
  const panelNotif  = document.getElementById('panel-notificacion');
  const closeNotif  = document.getElementById('close-notificacion');
  const btnVerNotif = document.getElementById('btn-ver-notif');

  const btnTienda         = document.getElementById('btn-tienda');
  const panelTienda       = document.getElementById('panel-tienda');
  const closeTienda       = document.getElementById('close-tienda');
  const tiendaVideo       = document.getElementById('tienda-video');
  const tiendaAudioToggle = document.getElementById('tienda-audio-toggle');
  const tiendaExpandBtn   = document.getElementById('tienda-expand-btn');

  const tiendaModal      = document.getElementById('tienda-video-modal');
  const tiendaModalClose = document.getElementById('tienda-modal-close');
  const tiendaModalVideo = document.getElementById('tienda-modal-video');

  const triggerSection   = document.getElementById('sobre-general');
  const autoOpenDelayMs  = parseInt(panelTienda?.dataset.autoOpenDelay || '', 10);
  const closeTiendaOnScroll = panelTienda?.dataset.closeOnScroll === 'true';

  /* ── Estado ──────────────────────────────────────── */
  let leftOpen         = false;
  let rightOpen        = false;
  let notifOpen        = false;
  let tiendaOpen       = false;
  let tiendaModalOpen  = false;
  let tiendaRevealed   = false;
  let tiendaAutoOpened = false;
  let tiendaVideoReady = false;
  let tiendaModalReady = false;
  let scrollLock       = false; // evita disparos múltiples durante animación
  let lastScrollY      = window.scrollY;

  /* ── Helpers ─────────────────────────────────────── */
  const ANIM_DURATION = 450; // ms — debe coincidir con --panel-speed en CSS

  function loadLazyVideo(videoEl, alreadyLoaded) {
    if (!videoEl || alreadyLoaded) return true;
    const src = videoEl.dataset.src;
    if (!src) return false;
    videoEl.src = src;
    videoEl.load();
    return true;
  }

  function updateAudioButton() {
    if (!tiendaAudioToggle || !tiendaVideo) return;
    const unmuted = !tiendaVideo.muted;
    tiendaAudioToggle.classList.toggle('is-unmuted', unmuted);
    tiendaAudioToggle.setAttribute('aria-pressed', unmuted ? 'true' : 'false');
    const label = unmuted ? 'Silenciar video' : 'Activar audio';
    tiendaAudioToggle.setAttribute('aria-label', label);
    tiendaAudioToggle.setAttribute('title', label);
  }

  function openLeft() {
    if (!panelLeft || !btnLector) return;
    panelLeft.classList.add('is-open');
    panelLeft.setAttribute('aria-hidden', 'false');
    btnLector.classList.add('panel-open');
    leftOpen = true;
  }

  function closeLeftPanel(cb) {
    if (!panelLeft || !btnLector) return;
    panelLeft.classList.remove('is-open');
    panelLeft.setAttribute('aria-hidden', 'true');
    btnLector.classList.remove('panel-open');
    leftOpen = false;
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  function openRight() {
    if (!panelRight || !btnTema) return;
    panelRight.classList.add('is-open');
    panelRight.setAttribute('aria-hidden', 'false');
    btnTema.classList.add('panel-open');
    rightOpen = true;
  }

  function closeRightPanel(cb) {
    if (!panelRight || !btnTema) return;
    panelRight.classList.remove('is-open');
    panelRight.setAttribute('aria-hidden', 'true');
    btnTema.classList.remove('panel-open');
    rightOpen = false;
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  function openNotif() {
    if (!panelNotif) return;
    panelNotif.classList.add('is-open');
    panelNotif.setAttribute('aria-hidden', 'false');
    btnNotif.classList.add('panel-open');
    btnNotif.classList.remove('titilar');
    notifOpen = true;
  }

  function closeNotifPanel(cb) {
    if (!panelNotif) return;
    panelNotif.classList.remove('is-open');
    panelNotif.setAttribute('aria-hidden', 'true');
    btnNotif.classList.remove('panel-open');
    notifOpen = false;
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  function openTienda() {
    if (!panelTienda || !btnTienda) return;
    panelTienda.classList.add('is-open');
    panelTienda.setAttribute('aria-hidden', 'false');
    btnTienda.classList.add('panel-open');
    btnTienda.classList.remove('titilar-tienda');
    tiendaOpen = true;
    lastScrollY = window.scrollY;

    if (tiendaVideo) {
      tiendaVideoReady = loadLazyVideo(tiendaVideo, tiendaVideoReady);
      tiendaVideo.currentTime = 0;
      tiendaVideo.play().catch(() => {
        // Autoplay bloqueado — el usuario puede interactuar manualmente
      });
      updateAudioButton();
    }
  }

  function closeTiendaPanel(cb) {
    if (!panelTienda || !btnTienda) return;
    panelTienda.classList.remove('is-open');
    panelTienda.setAttribute('aria-hidden', 'true');
    btnTienda.classList.remove('panel-open');
    tiendaOpen = false;

    if (tiendaVideo) {
      tiendaVideo.pause();
    }
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  function openTiendaModal() {
    if (!tiendaModal || !tiendaModalVideo) return;
    if (tiendaVideo) tiendaVideo.pause();

    tiendaModal.classList.add('is-open');
    tiendaModal.setAttribute('aria-hidden', 'false');
    tiendaModalOpen = true;
    document.body.style.overflow = 'hidden';

    tiendaModalReady = loadLazyVideo(tiendaModalVideo, tiendaModalReady);
    tiendaModalVideo.currentTime = 0;
    tiendaModalVideo.muted = false;
    tiendaModalVideo.play().catch(() => {
      // Si el navegador exige silencio para reproducir, reintentar en silencio
      tiendaModalVideo.muted = true;
      tiendaModalVideo.play().catch(() => {});
    });
  }

  function closeTiendaModal() {
    if (!tiendaModal || !tiendaModalOpen) return;
    tiendaModal.classList.remove('is-open');
    tiendaModal.setAttribute('aria-hidden', 'true');
    tiendaModalOpen = false;
    document.body.style.overflow = '';

    if (tiendaModalVideo) {
      tiendaModalVideo.pause();
    }
    if (tiendaOpen && tiendaVideo) {
      tiendaVideo.play().catch(() => {});
    }
  }

  function revealTiendaButton() {
    if (!btnTienda || tiendaRevealed) return;
    tiendaRevealed = true;
    btnTienda.classList.add('is-revealed');
    btnTienda.setAttribute('aria-hidden', 'false');
    btnTienda.removeAttribute('tabindex');
  }

  function autoOpenTiendaPanel() {
    if (!btnTienda || tiendaAutoOpened) return;
    tiendaAutoOpened = true;
    revealTiendaButton();

    if (tiendaOpen) return;
    if (leftOpen) {
      closeLeftPanel(() => openTienda());
    } else if (rightOpen) {
      closeRightPanel(() => openTienda());
    } else {
      openTienda();
    }
  }

  /* ── Disparador por scroll (IntersectionObserver) al pasar #sobre-general ─ */
  if (btnTienda && triggerSection) {
    const MIN_TIENDA_DELAY_MS = 7000;
    const pageLoadTime = Date.now();
    let hasUserScrolled = false;

    const markScrolled = () => {
      if (window.scrollY > 150) {
        hasUserScrolled = true;
      }
    };

    const hasPassedMinDelay = () => (Date.now() - pageLoadTime) >= MIN_TIENDA_DELAY_MS;

    const hasPassedTrigger = (rect) =>
      rect.height > 0 && (rect.top <= 0 || rect.bottom <= window.innerHeight);

    const tryAutoOpenTienda = (rect, observer) => {
      if (tiendaAutoOpened || !hasUserScrolled || !hasPassedMinDelay()) return false;
      if (!hasPassedTrigger(rect)) return false;

      autoOpenTiendaPanel();
      if (observer) observer.disconnect();
      window.removeEventListener('scroll', onTiendaTriggerScroll);
      return true;
    };

    let tiendaObserver = null;

    const onTiendaTriggerScroll = () => {
      markScrolled();
      tryAutoOpenTienda(triggerSection.getBoundingClientRect(), tiendaObserver);
    };

    if ('IntersectionObserver' in window) {
      tiendaObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            tryAutoOpenTienda(entry.boundingClientRect, tiendaObserver);
          });
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] }
      );

      tiendaObserver.observe(triggerSection);
    }

    window.addEventListener('scroll', onTiendaTriggerScroll, { passive: true });
  } else if (btnTienda && Number.isFinite(autoOpenDelayMs) && autoOpenDelayMs > 0) {
    setTimeout(() => {
      autoOpenTiendaPanel();
    }, autoOpenDelayMs);
  } else if (btnTienda) {
    revealTiendaButton();
  }

  /* ── Click botón izquierdo (Al Lector) ───────────── */
  btnLector?.addEventListener('click', () => {
    if (leftOpen) {
      closeLeftPanel();
      return;
    }
    if (tiendaOpen) {
      closeTiendaPanel(() => openLeft());
    } else if (rightOpen) {
      closeRightPanel(() => openLeft());
    } else {
      openLeft();
    }
  });

  /* ── Click botón derecho (Nuevo Tema) ────────────── */
  btnTema?.addEventListener('click', () => {
    if (rightOpen) {
      closeRightPanel();
      return;
    }
    if (tiendaOpen) {
      closeTiendaPanel(() => openRight());
    } else if (leftOpen) {
      closeLeftPanel(() => openRight());
    } else {
      openRight();
    }
  });

  /* ── Click botón Tienda ──────────────────────────── */
  btnTienda?.addEventListener('click', () => {
    if (tiendaOpen) {
      closeTiendaPanel();
      return;
    }
    if (leftOpen) {
      closeLeftPanel(() => openTienda());
    } else if (rightOpen) {
      closeRightPanel(() => openTienda());
    } else {
      openTienda();
    }
  });

  /* ── Controles del video Tienda ──────────────────── */
  tiendaAudioToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!tiendaVideo) return;
    tiendaVideo.muted = !tiendaVideo.muted;
    updateAudioButton();
    if (tiendaVideo.paused) {
      tiendaVideo.play().catch(() => {});
    }
  });

  tiendaExpandBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openTiendaModal();
  });

  /* ── Modal de video completo (480p) ──────────────── */
  tiendaModalClose?.addEventListener('click', closeTiendaModal);
  tiendaModal?.addEventListener('click', (e) => {
    if (e.target === tiendaModal) closeTiendaModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (tiendaModalOpen) {
        closeTiendaModal();
      } else if (tiendaOpen) {
        closeTiendaPanel();
      }
    }
  });

  /* ── Botones ✕ ───────────────────────────────────── */
  closeLeft?.addEventListener('click',   () => closeLeftPanel());
  closeRight?.addEventListener('click',  () => closeRightPanel());
  closeTienda?.addEventListener('click', () => closeTiendaPanel());
  if (closeNotif) closeNotif.addEventListener('click', () => closeNotifPanel());

  /* ── Click botón notificación ────────────────────── */
  if (btnNotif) {
    btnNotif.addEventListener('click', () => {
      if (notifOpen) {
        closeNotifPanel();
        return;
      }
      if (leftOpen) closeLeftPanel();
      if (rightOpen) closeRightPanel();
      if (tiendaOpen) closeTiendaPanel();
      openNotif();
    });
  }

  if (btnVerNotif) {
    btnVerNotif.addEventListener('click', () => {
      closeNotifPanel();
      if (window.showGeoPopup) window.showGeoPopup();
    });
  }

  /* ── Cerrar al hacer scroll ──────────────────────── */
  window.addEventListener('scroll', () => {
    if (scrollLock || tiendaModalOpen) return;

    const delta = Math.abs(window.scrollY - lastScrollY);
    if (delta < 10) return; // ignora micro-movimientos
    lastScrollY = window.scrollY;

    if (leftOpen) {
      scrollLock = true;
      closeLeftPanel();
      setTimeout(() => { scrollLock = false; }, ANIM_DURATION + 50);
    }
    if (rightOpen) {
      scrollLock = true;
      closeRightPanel();
      setTimeout(() => { scrollLock = false; }, ANIM_DURATION + 50);
    }
    if (notifOpen) {
      scrollLock = true;
      closeNotifPanel();
      setTimeout(() => { scrollLock = false; }, ANIM_DURATION + 50);
    }
    if (tiendaOpen && closeTiendaOnScroll) {
      scrollLock = true;
      closeTiendaPanel();
      setTimeout(() => { scrollLock = false; }, ANIM_DURATION + 50);
    }
  }, { passive: true });
})();
