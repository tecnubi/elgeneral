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

  /* ── Estado ──────────────────────────────────────── */
  let leftOpen  = false;
  let rightOpen = false;
  let scrollLock = false;  // evita disparos múltiples durante animación

  /* ── Helpers ─────────────────────────────────────── */
  const ANIM_DURATION = 450; // ms — debe coincidir con --panel-speed en CSS

  function openLeft() {
    panelLeft.classList.add('is-open');
    panelLeft.setAttribute('aria-hidden', 'false');
    btnLector.classList.add('panel-open');
    leftOpen = true;
  }

  function closeLeftPanel(cb) {
    panelLeft.classList.remove('is-open');
    panelLeft.setAttribute('aria-hidden', 'true');
    btnLector.classList.remove('panel-open');
    leftOpen = false;
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  function openRight() {
    panelRight.classList.add('is-open');
    panelRight.setAttribute('aria-hidden', 'false');
    btnTema.classList.add('panel-open');
    rightOpen = true;
  }

  function closeRightPanel(cb) {
    panelRight.classList.remove('is-open');
    panelRight.setAttribute('aria-hidden', 'true');
    btnTema.classList.remove('panel-open');
    rightOpen = false;
    if (cb) setTimeout(cb, ANIM_DURATION);
  }

  /* ── Click botón izquierdo ───────────────────────── */
  btnLector.addEventListener('click', () => {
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
  btnTema.addEventListener('click', () => {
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
  closeLeft.addEventListener('click',  () => closeLeftPanel());
  closeRight.addEventListener('click', () => closeRightPanel());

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
  }, { passive: true });

})();
