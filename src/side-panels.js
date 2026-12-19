/* ═══════════════════════════════════════════════════════
   SIDE PANELS — Al Lector & Nuevo Tema
   Agrega este bloque al final de main.js
   (o impórtalo como módulo aparte)
   ═══════════════════════════════════════════════════════ */

(function () {
  /* ── Referencias ─────────────────────────────────── */
  const btnLector  = document.getElementById('btn-lector');
  const btnTema    = document.getElementById('btn-tema');
  const panelLeft  = document.getElementById('panel-lector');
  const panelRight = document.getElementById('panel-tema');
  const closeLeft  = document.getElementById('close-lector');
  const closeRight = document.getElementById('close-tema');

  const btnNotif   = document.getElementById('btn-notificacion');
  const panelNotif = document.getElementById('panel-notificacion');
  const closeNotif = document.getElementById('close-notificacion');
  const btnVerNotif = document.getElementById('btn-ver-notif');

  /* ── Estado ──────────────────────────────────────── */
  let leftOpen  = false;
  let rightOpen = false;
  let notifOpen = false;
  let scrollLock = false;  // evita disparos múltiples durante animación

  /* ── Helpers ─────────────────────────────────────── */
  const ANIM_DURATION = 450; // ms — debe coincidir con --panel-speed en CSS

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

  /* ── Click botón izquierdo ───────────────────────── */
  btnLector?.addEventListener('click', () => {
    if (leftOpen) {
      closeLeftPanel();
      return;
    }
    if (rightOpen) {
      // Primero cierra el derecho, luego abre el izquierdo
      closeRightPanel(() => openLeft());
    } else {
      openLeft();
    }
  });

  /* ── Click botón derecho ─────────────────────────── */
  btnTema?.addEventListener('click', () => {
    if (rightOpen) {
      closeRightPanel();
      return;
    }
    if (leftOpen) {
      // Primero cierra el izquierdo, luego abre el derecho
      closeLeftPanel(() => openRight());
    } else {
      openRight();
    }
  });

  /* ── Botones ✕ ───────────────────────────────────── */
  closeLeft?.addEventListener('click',  () => closeLeftPanel());
  closeRight?.addEventListener('click', () => closeRightPanel());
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
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    if (scrollLock) return;

    const delta = Math.abs(window.scrollY - lastScrollY);
    if (delta < 10) return;   // ignora micro-movimientos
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
  }, { passive: true });

})();
