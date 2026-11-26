/**
 * votaciones-centro.js
 * Centro de Votación — El General Legacy
 * Lógica: selección de cards, controles de video, validación y envío
 */

(function () {
  'use strict';

  /* ── Referencias DOM ─────────────────────────────────────── */
  const cards       = [...document.querySelectorAll('.cv-card')];
  const btnVotar    = document.getElementById('cv-btn-votar');
  const form        = document.getElementById('cv-form');
  const formWrap    = document.getElementById('cv-form-wrap');
  const exito       = document.getElementById('cv-exito');
  const selectedLbl = document.getElementById('cv-form__selected-nombre');
  const bgVideo     = document.querySelector('.cv-bg__video');

  let cardSeleccionada = null;

  /* ── Forzar Autoplay de Video de Fondo ────────────────────
     En producción, algunos navegadores ignoran el atributo
     HTML 'autoplay' por políticas de interacción. 
     Forzamos el mute y el play por JS para garantizarlo.
  ────────────────────────────────────────────────────────── */
  if (bgVideo) {
    bgVideo.muted = true;
    bgVideo.loop = true;
    bgVideo.play().catch(err => {
      console.warn("Autoplay prevenido por el navegador:", err);
      // Si falla, intentamos reproducir al primer clic en la página
      window.addEventListener('click', () => {
        bgVideo.play().catch(() => {});
      }, { once: true });
    });
  }

  /* ── Selección de cards ─────────────────────────────────── */
  cards.forEach(card => {
    card.addEventListener('click', () => seleccionarCard(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        seleccionarCard(card);
      }
    });
  });

  function seleccionarCard(card) {
    // Desselect anterior
    if (cardSeleccionada && cardSeleccionada !== card) {
      cardSeleccionada.classList.remove('cv-card--selected');
      cardSeleccionada.setAttribute('aria-selected', 'false');
    }

    card.classList.add('cv-card--selected');
    card.setAttribute('aria-selected', 'true');
    cardSeleccionada = card;

    // Activar botón VOTAR
    btnVotar.classList.remove('cv-btn-votar--inactivo');
    btnVotar.classList.add('cv-btn-votar--activo');
    btnVotar.disabled = false;

    // Mostrar nombre en formulario
    const nombre = card.dataset.nombre || '—';
    selectedLbl.textContent = nombre;
  }

  /* ── Botón VOTAR (scroll a normas+penalizaciones) ──────── */
  btnVotar.addEventListener('click', () => {
    if (!cardSeleccionada) return;
    const reglasSection = document.getElementById('cv-reglas');
    if (!reglasSection) return;
    const y = reglasSection.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });

  /* ── Controles multimedia ───────────────────────────────── */
  document.querySelectorAll('.cv-ctrl-play').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation(); // No disparar selección de card
      const vid = document.getElementById(btn.dataset.vid);
      const thumb = vid.nextElementSibling; // .cv-card__thumb

      if (vid.paused) {
        vid.classList.add('cv-video--playing');
        vid.style.display = 'block';
        if (thumb) thumb.style.display = 'none';
        vid.play().catch(() => {});
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
      } else {
        vid.pause();
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      }
    });
  });

  document.querySelectorAll('.cv-ctrl-loop').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const vid = document.getElementById(btn.dataset.vid);
      vid.loop = !vid.loop;
      btn.classList.toggle('cv-ctrl--active', vid.loop);
    });
  });

  document.querySelectorAll('.cv-ctrl-audio').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const vid = document.getElementById(btn.dataset.vid);
      vid.muted = !vid.muted;
      btn.classList.toggle('cv-ctrl--active', !vid.muted);
    });
  });

  document.querySelectorAll('.cv-ctrl-full').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const vid = document.getElementById(btn.dataset.vid);
      if (vid.requestFullscreen) vid.requestFullscreen();
      else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
    });
  });

  /* ── Popup Video en Pantalla Completa ───────────────────── */
  const popup = document.getElementById('cv-popup');
  const popupOverlay = document.getElementById('cv-popup-overlay');
  const popupClose = document.getElementById('cv-popup-close');
  const popupVideo = document.getElementById('cv-popup-video');
  const popupNombre = document.getElementById('cv-popup-nombre');
  const popupRed = document.getElementById('cv-popup-red');

  function openPopup(card) {
    const videoSrc = card.querySelector('.cv-card__video source').src;
    const nombre = card.dataset.nombre;
    const red = card.dataset.red;
    
    // Asignar textos
    popupNombre.textContent = nombre;
    
    const r = red.toLowerCase();
    if (r === 'tiktok') {
        popupRed.innerHTML = `<img src="/tiktok.svg" alt="" aria-hidden="true" /> TIKTOK`;
    } else if (r === 'instagram') {
        popupRed.innerHTML = `<img src="/instagram.svg" alt="" aria-hidden="true" /> INSTAGRAM`;
    } else if (r === 'facebook') {
        popupRed.innerHTML = `<img src="/redes/facebook.png" alt="" aria-hidden="true" /> FACEBOOK`;
    } else if (r === 'youtube') {
        popupRed.innerHTML = `<img src="/youtube.svg" alt="" aria-hidden="true" /> YOUTUBE`;
    } else {
        popupRed.textContent = red.toUpperCase();
    }

    // Asignar video
    popupVideo.querySelector('source').src = videoSrc;
    popupVideo.load();
    
    // Mostrar popup y reproducir
    popup.setAttribute('aria-hidden', 'false');
    popupVideo.play().catch(() => {});
  }

  function closePopup() {
    popup.setAttribute('aria-hidden', 'true');
    popupVideo.pause();
    popupVideo.querySelector('source').src = '';
  }

  if (popup && popupClose && popupOverlay) {
    popupClose.addEventListener('click', closePopup);
    popupOverlay.addEventListener('click', closePopup);
  }

  // Escuchar clics en el contenedor del video (miniatura o video en sí)
  document.querySelectorAll('.cv-card__video-wrap').forEach(wrap => {
    wrap.addEventListener('click', e => {
      // Ignorar clics si fueron dentro de los botones de control
      if (e.target.closest('.cv-card__controls')) return;
      
      e.stopPropagation(); // Evitar que seleccione la card
      const card = wrap.closest('.cv-card');
      if (card) openPopup(card);
    });
  });

  /* ── Captcha visual ─────────────────────────────────────── */
  const CAPTCHA_CODE = 'G-2026';
  document.getElementById('cv-captcha-display').textContent = CAPTCHA_CODE;

  /* ── Validación del formulario ──────────────────────────── */
  function setError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  function clearErrors() {
    document.querySelectorAll('.cv-form__error').forEach(el => el.textContent = '');
    document.querySelectorAll('.cv-form__input.input-error, .cv-form__textarea.input-error')
      .forEach(el => el.classList.remove('input-error'));
  }

  function markError(inputId, errId, msg) {
    const input = document.getElementById(inputId);
    if (input) input.classList.add('input-error');
    setError(errId, msg);
    return false;
  }

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      clearErrors();
      let valid = true;

      // Participante seleccionado
      if (!cardSeleccionada) {
        alert('Por favor selecciona un participante antes de confirmar tu voto.');
        return;
      }

      // Nombre
      const nombre = document.getElementById('cv-nombre').value.trim();
      if (!nombre) {
        valid = markError('cv-nombre', 'err-cv-nombre', 'El nombre es obligatorio.');
      }

      // Email
      const email = document.getElementById('cv-email').value.trim();
      if (!email || !email.includes('@') || !email.includes('.')) {
        valid = markError('cv-email', 'err-cv-email', 'Ingresa un correo válido.');
      }

      // Teléfono
      const phone = document.getElementById('cv-phone').value.trim();
      if (!phone || phone.length < 6) {
        valid = markError('cv-phone', 'err-cv-phone', 'Ingresa un número válido.');
      }

      // Captcha
      const captchaInput = document.getElementById('cv-captcha-input').value.trim().toUpperCase();
      if (captchaInput !== CAPTCHA_CODE) {
        valid = markError('cv-captcha-input', 'err-cv-captcha', 'El código no coincide.');
      }

      // Robot check
      const robot = document.getElementById('cv-robot-check').checked;
      if (!robot) {
        setError('err-cv-robot', 'Por favor confirma que no eres un robot.');
        valid = false;
      }

      if (!valid) return;

      // ✅ Todo OK → mostrar pantalla de éxito
      form.style.display = 'none';
      exito.hidden = false;
      exito.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

})();
