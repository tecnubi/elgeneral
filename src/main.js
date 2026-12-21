/**
 * main.js — Punto de entrada
 * El General Legacy
 */

import './style.css';
import './cuartel.css';
import './reestructuracion.css';
import './scroll-animations.css';
import './cuartel.js';
import './geolocalizacion.js';
import { Carousel } from './carousel.js';
import './transicion1.js';
import './sobre.js';
import './galeria-home.js';
import './historia-home.js';
import './musica-home.js';
import './scroll-animations.js';
import './galeria.js';
import './transicion2.js';
import './historia.js';
import './redes.js';
import './contact.js';
import './side-panels.js';
import './votaciones.js';
import './anecdotas.js';
import './blog-section.js';
import './home-comments.js';
import './avatar.js';
import './page-transition.js';


/* ─────────────────────────────────────────────
   REFERENCIAS DOM
───────────────────────────────────────────── */
const hamburgerBtn      = document.getElementById('hamburger-btn');
const drawer            = document.getElementById('drawer');
const drawerOverlay     = document.getElementById('drawer-overlay');
const drawerClose       = document.getElementById('drawer-close');

const subscribeBtn      = document.getElementById('subscribe-btn');
const modalOverlay      = document.getElementById('subscribe-modal-overlay');
const modalClose        = document.getElementById('modal-close');
const submitEmail       = document.getElementById('submit-email');
const submitPhone       = document.getElementById('submit-phone');

const heroTexts         = document.getElementById('hero-texts');
const heroFooter        = document.getElementById('hero-footer');
const cardsStack        = document.getElementById('cards-stack');
const cardEls           = [...document.querySelectorAll('.card')];
const navLeft           = document.getElementById('nav-left');
const navRight          = document.getElementById('nav-right');
const videoOverlay      = document.getElementById('video-overlay');
const videoPlayer       = document.getElementById('video-player');
const videoSource       = videoPlayer.querySelector('source');
const videoCloseBtn     = document.getElementById('video-close-btn');

/* ─────────────────────────────────────────────
   DRAWER
───────────────────────────────────────────── */
function openDrawer() {
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  drawerOverlay.classList.add('active');
  hamburgerBtn.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  drawerOverlay.classList.remove('active');
  hamburgerBtn.classList.remove('open');
  document.body.style.overflow = '';
}

hamburgerBtn.addEventListener('click', openDrawer);
drawerClose.addEventListener('click', closeDrawer);
drawerOverlay.addEventListener('click', closeDrawer);

document.querySelectorAll('.drawer-link').forEach(link => {
  link.addEventListener('click', closeDrawer);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDrawer();
    closeSubscribeModal();
    closeVideo();
  }
});

/* ─────────────────────────────────────────────
   MODAL SUSCRÍBETE
───────────────────────────────────────────── */
function openSubscribeModal() {
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSubscribeModal() {
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

subscribeBtn.addEventListener('click', openSubscribeModal);
modalClose.addEventListener('click', closeSubscribeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeSubscribeModal();
});

submitEmail.addEventListener('click', () => {
  const input = document.getElementById('subscribe-email');
  if (!input.value || !input.value.includes('@')) {
    input.style.borderColor = '#e74c3c';
    setTimeout(() => (input.style.borderColor = ''), 1500);
    return;
  }
  submitEmail.textContent = '✓ ¡Suscrito!';
  submitEmail.style.background = '#27ae60';
  setTimeout(closeSubscribeModal, 1500);
});

submitPhone.addEventListener('click', () => {
  const input = document.getElementById('subscribe-phone');
  if (!input.value || input.value.length < 7) {
    input.style.borderColor = '#e74c3c';
    setTimeout(() => (input.style.borderColor = ''), 1500);
    return;
  }
  submitPhone.textContent = '✓ ¡Unido!';
  submitPhone.style.background = '#27ae60';
  setTimeout(closeSubscribeModal, 1500);
});

/* ─────────────────────────────────────────────
   PREVIEW DE VIDEO EN CARD FRONTAL
   Reproduce silenciosamente los primeros segundos
   del video de la card que está en Capa 2 (layer-front).
───────────────────────────────────────────── */
let previewTimer = null;
const PREVIEW_DURATION_MS = 7000; // segundos de preview antes de cortar

/**
 * Inicia el preview en la card actualmente frontal.
 * @param {HTMLElement} card
 */
function startPreview(card) {
  stopAllPreviews();
  if (!card) return;

  const vid = card.querySelector('.card-preview');
  if (!vid) return;

  vid.currentTime = 0;
  vid.play().then(() => {
    vid.classList.add('active');
    // Detener el preview después de PREVIEW_DURATION_MS
    previewTimer = setTimeout(() => {
      stopPreview(card);
    }, PREVIEW_DURATION_MS);
  }).catch(() => {
    // Autoplay bloqueado por el navegador — no hacer nada
  });
}

function stopPreview(card) {
  if (!card) return;
  const vid = card.querySelector('.card-preview');
  if (!vid) return;
  vid.pause();
  vid.currentTime = 0;
  vid.classList.remove('active');
  clearTimeout(previewTimer);
}

function stopAllPreviews() {
  clearTimeout(previewTimer);
  cardEls.forEach(card => {
    const vid = card.querySelector('.card-preview');
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
      vid.classList.remove('active');
    }
  });
}

/* ─────────────────────────────────────────────
   VIDEO PLAYER (pantalla completa al hacer Play)
───────────────────────────────────────────── */
function openVideo(src) {
  // Detener preview antes de abrir video fullscreen
  stopAllPreviews();
  videoSource.src = src;
  videoPlayer.load();
  videoOverlay.classList.add('active');
  videoPlayer.play().catch(() => {});
  // stop() en vez de pause(): cancela el timer por completo para que
  // el evento mouseleave de cardsStack no pueda reanudar el carrusel
  // mientras el video está abierto.
  carousel.stop();
  document.body.style.overflow = 'hidden';
}

function closeVideo() {
  videoOverlay.classList.remove('active');
  videoPlayer.pause();
  videoPlayer.currentTime = 0;
  videoSource.src = '';
  carousel.restart(); // Reinicia el timer limpio (4s fresh) en vez de resume
  document.body.style.overflow = '';
  // Reanudar preview de la card frontal actual
  const frontCard = cardEls[carousel.getFrontCardIndex()];
  startPreview(frontCard);
}

videoCloseBtn.addEventListener('click', closeVideo);
videoOverlay.addEventListener('click', (e) => {
  if (e.target === videoOverlay) closeVideo();
});

/* ─────────────────────────────────────────────
   CARRUSEL
───────────────────────────────────────────── */
// Ocultar cards antes de la animación de entrada
cardEls.forEach(c => c.classList.add('layer-hidden'));

const heroSliderCounter = document.getElementById('hero-slider-counter');
const heroSliderDots    = [...document.querySelectorAll('.hero-slider-dot')];

function updateHeroHud(frontIdx) {
  if (heroSliderCounter) {
    const num = String(frontIdx + 1).padStart(2, '0');
    const total = String(cardEls.length).padStart(2, '0');
    heroSliderCounter.textContent = `${num} / ${total}`;
  }
  heroSliderDots.forEach((dot, idx) => {
    const active = idx === frontIdx;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

// Callback: se llama cada vez que la card frontal cambia
function onFrontChanged(frontCard) {
  const idx = Number(frontCard?.dataset?.index ?? 0);
  updateHeroHud(idx);
  // Iniciar preview del video de la card que acaba de llegar al frente
  startPreview(frontCard);
}

const carousel = new Carousel(cardEls, onFrontChanged);

// Navegación directa desde los puntos del HUD
heroSliderDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const targetIdx = Number(dot.dataset.slide);
    if (!Number.isNaN(targetIdx)) {
      carousel.goTo(targetIdx);
      carousel.restart();
    }
  });
});

updateHeroHud(carousel.getFrontCardIndex());

// Botones de play — abren el video fullscreen
cardEls.forEach((card) => {
  const playBtn = card.querySelector('.card-play-btn');
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const src = card.dataset.video;
    openVideo(src);
  });
});

// Flechas de navegación manual
navLeft.addEventListener('click', () => {
  carousel.prev();
  carousel.restart(); // Reinicia el timer limpio tras navegación manual
});
navRight.addEventListener('click', () => {
  carousel.next();
  carousel.restart(); // Reinicia el timer limpio tras navegación manual
});

// Pausar preview y carrusel al hacer hover
cardsStack.addEventListener('mouseenter', () => carousel.pause());
cardsStack.addEventListener('mouseleave', () => carousel.resume());

/* ─────────────────────────────────────────────
   ANIMACIÓN DE CARGA — SECUENCIA CINEMATOGRÁFICA
   Tiempos más lentos para que cada paso sea perceptible
───────────────────────────────────────────── */
const textNuestra = document.querySelector('.text-nuestra');
const textMusica  = document.querySelector('.text-musica');
const textLegado  = document.querySelector('.text-legado');
const textLatino  = document.querySelector('.text-latino');

const FLY_ORIGINS = ['fly-in-tl', 'fly-in-tr', 'fly-in-bl', 'fly-in-br', 'fly-in-l', 'fly-in-r'];

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function runLoadSequence() {
  const origins = shuffled(FLY_ORIGINS);

  /* PASO 1 (~200ms): Textos aparecen centrados + footer */
  setTimeout(() => {
    [textNuestra, textMusica, textLegado, textLatino].forEach((el, i) => {
      el.style.transition = 'opacity 0.7s ease, transform 1s cubic-bezier(0.34,1.26,0.64,1)';
      setTimeout(() => { el.style.opacity = '1'; }, i * 100);
    });
    heroFooter.classList.add('visible');
  }, 200);

  /* PASO 2 (~1100ms): Cards vuelan una a una desde los bordes */
  setTimeout(() => {
    cardEls.forEach((card, i) => {
      card.classList.remove('layer-hidden');
      card.classList.add(origins[i]); // Posición inicial fuera de pantalla
      card.style.transition = 'none';
      card.style.opacity = '0';

      void card.offsetWidth; // Forzar reflow

      // Delay escalonado: cada card llega 150ms después de la anterior
      setTimeout(() => {
        card.classList.remove(...FLY_ORIGINS);
        // Transición más larga y suave para que se note el vuelo
        card.style.transition =
          `transform ${0.85 + i * 0.1}s cubic-bezier(0.22, 1, 0.36, 1),` +
          `opacity   ${0.7 + i * 0.08}s ease`;
        card.style.opacity = '';
        carousel._applyLayers();
      }, 60 + i * 150); // 150ms entre cada card → total ~900ms para las 6
    });
  }, 1100);

  /* PASO 3 (~2700ms): Textos se desplazan a sus posiciones laterales */
  setTimeout(() => {
    [textNuestra, textMusica, textLegado, textLatino].forEach(el => {
      el.style.transition =
        'opacity 0.6s ease, transform 1s cubic-bezier(0.34,1.26,0.64,1)';
    });
    heroTexts.classList.add('texts-split');
  }, 2700);

  /* PASO 4 (~3300ms): Flechas aparecen + inicia carrusel + primer preview */
  setTimeout(() => {
    navLeft.classList.add('visible');
    navRight.classList.add('visible');
    carousel.start();
    // Iniciar preview de la primera card frontal
    const frontCard = cardEls[carousel.getFrontCardIndex()];
    startPreview(frontCard);
  }, 3300);
}

// Esperar fuentes antes de animar: como #hero-section está al final del home,
// disparamos la secuencia cinematográfica cuando el usuario entra a la sección.
const heroSectionEl = document.getElementById('hero-section');
let heroSequenceStarted = false;

function startHeroWhenReady() {
  if (heroSequenceStarted) return;
  heroSequenceStarted = true;
  document.fonts.ready.then(runLoadSequence);
}

if (heroSectionEl && 'IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startHeroWhenReady();
          heroObserver.disconnect();
        }
      });
    },
    { threshold: 0.15 }
  );
  heroObserver.observe(heroSectionEl);
} else {
  startHeroWhenReady();
}

// Animación de entrada e interactividad 3D para la sección Contáctenos al final del home
const contactenosHomeEl = document.getElementById('contactenos-home');
if (contactenosHomeEl && 'IntersectionObserver' in window) {
  const contactenosObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          contactenosHomeEl.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.15 }
  );
  contactenosObserver.observe(contactenosHomeEl);
} else if (contactenosHomeEl) {
  contactenosHomeEl.classList.add('is-visible');
}

const contactenosCard      = document.getElementById('contactenos-home-card');
const contactenosCta       = document.getElementById('contactenos-home-cta');
const contactenosCtaLabel  = document.getElementById('contactenos-cta-label');
const contactenosDesc      = document.getElementById('contactenos-home-desc');
const contactenosSubBtn    = document.getElementById('contactenos-subscribe-trigger');
const contactenosTopics    = [...document.querySelectorAll('.contactenos-topic-chip[data-topic]')];

const CONTACT_TOPICS_DATA = {
  fan: {
    desc: 'El Cuartel Musical está abierto para ti. Envía tu saludo, comparte cómo la música de El General marcó tu vida o deja tu mensaje para el equipo oficial.',
    cta: 'ENVIAR MENSAJE AL CUARTEL',
    href: './contactanos.html?motivo=fan'
  },
  prensa: {
    desc: '¿Medios, entrevistas, documentales o archivo histórico? Conéctate directamente con el equipo oficial de prensa y legado de El General.',
    cta: 'ENVIAR SOLICITUD DE PRENSA',
    href: './contactanos.html?motivo=prensa'
  },
  colaboracion: {
    desc: 'Propuestas musicales, tributos, licencias o alianzas culturales. Cuéntanos tu proyecto para evaluarlo junto al equipo oficial.',
    cta: 'PROPONER COLABORACIÓN',
    href: './contactanos.html?motivo=colaboracion'
  }
};

contactenosTopics.forEach((chip) => {
  chip.addEventListener('click', () => {
    const key = chip.dataset.topic;
    const info = CONTACT_TOPICS_DATA[key];
    if (!info) return;

    contactenosTopics.forEach((btn) => {
      const active = btn === chip;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (contactenosDesc) {
      contactenosDesc.classList.add('is-switching');
      setTimeout(() => {
        contactenosDesc.textContent = info.desc;
        contactenosDesc.classList.remove('is-switching');
      }, 160);
    }

    if (contactenosCtaLabel) contactenosCtaLabel.textContent = info.cta;
    if (contactenosCta) contactenosCta.setAttribute('href', info.href);
  });
});

if (contactenosSubBtn) {
  contactenosSubBtn.addEventListener('click', openSubscribeModal);
}

if (contactenosHomeEl && contactenosCta) {
  const setCtaHover = (active) => contactenosHomeEl.classList.toggle('is-cta-hover', active);
  contactenosCta.addEventListener('mouseenter', () => setCtaHover(true));
  contactenosCta.addEventListener('mouseleave', () => setCtaHover(false));
  contactenosCta.addEventListener('focus', () => setCtaHover(true));
  contactenosCta.addEventListener('blur', () => setCtaHover(false));
}

if (
  contactenosCard &&
  window.matchMedia('(pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  const MAX_TILT = 6;
  contactenosCard.addEventListener('pointermove', (e) => {
    const rect = contactenosCard.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    contactenosCard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    contactenosCard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

    const rotateY = (px - 0.5) * (MAX_TILT * 2);
    const rotateX = (0.5 - py) * (MAX_TILT * 2);
    contactenosCard.classList.add('is-tilting');
    contactenosCard.style.transform =
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.015)`;
  });

  contactenosCard.addEventListener('pointerleave', () => {
    contactenosCard.classList.remove('is-tilting');
    contactenosCard.style.transform = '';
  });
}
