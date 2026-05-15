/**
 * historia.js — Fase 8: Sección Historia
 *
 * Lógica:
 * - El contenedor .historia-scroll-wrapper es muy alto (ej. 800vh).
 * - La .historia-section tiene position: sticky.
 * - Al hacer scroll, progresamos de 0 a 1 en esa sección.
 * - Este progreso mueve el track de textos hacia la izquierda.
 * - A medida que los textos cruzan ciertos puntos, los separadores (SVG) aparecen.
 * - Además, la posición de los textos dispara cambios en el track de imágenes de abajo:
 *   - Aparece el mundo.
 *   - Crossfade a Panamá, PTY, New York sobre el mundo.
 *   - El mundo sale por la izquierda y entra 1990 desde la derecha.
 *   - Luego entra 1991, premiación (con premios a la derecha), 2004, y 2026.
 */

const wrapper = document.getElementById('historia-scroll-wrapper');
const section = document.getElementById('historia');
const textTrack = document.getElementById('h-text-track');
const imgTrack = document.getElementById('h-img-track');

// Botones de navegación (opcionales para scroll manual por clicks)
const navLeft = document.getElementById('historia-nav-left');
const navRight = document.getElementById('historia-nav-right');

// Text Blocks para detectar colisiones
const txt12 = document.getElementById('h-txt-3'); // "12 Años..."
const txtNy = document.getElementById('h-txt-5'); // "Se muda a New York..."
const txt1990 = document.getElementById('h-txt-6'); // "1990"
const txt1991 = document.getElementById('h-txt-8'); // "1991"
const txtPremios = document.getElementById('h-txt-10'); // "GANANDO reconocimiento"
const txt2004 = document.getElementById('h-txt-11'); // "2004"
const txt2026 = document.getElementById('h-txt-13'); // "2026"

// Elementos de imágenes
const imgMundoBox = document.getElementById('img-mundo-box');
const imgPanama = document.getElementById('img-panama');
const imgPty = document.getElementById('img-pty');
const imgNewYork = document.getElementById('img-newyork');

const img1990 = document.getElementById('img-1990');
const img1991 = document.getElementById('img-1991');

const imgGroupPremios = document.getElementById('img-group-premios');
const imgPremiosItems = document.getElementById('h-premios-items');

const img2004 = document.getElementById('img-2004');
const img2026 = document.getElementById('img-2026');

// Separadores
const separadores = document.querySelectorAll('.h-sep');

let lastProgress = 0;

function onScrollHistoria() {
  if (!wrapper || !textTrack) return;

  const rect = wrapper.getBoundingClientRect();
  const wHeight = wrapper.offsetHeight;

  // Usar visualViewport.height cuando está disponible (más estable en mobile:
  // no fluctúa cuando aparece/desaparece la barra de dirección del navegador).
  const viewH = (window.visualViewport ? window.visualViewport.height : window.innerHeight);

  // Guard: si el wrapper ya salió completamente del viewport (por arriba o abajo)
  // no aplicamos transformaciones — evita textos ilegibles al entrar/salir de sección.
  const wrapperBelowScreen = rect.top > viewH;
  const wrapperAboveScreen = rect.bottom < 0;
  if (wrapperBelowScreen || wrapperAboveScreen) return;

  // Calculamos el progreso del scroll dentro del wrapper (0 a 1)
  // 0 -> el top del wrapper llega al top de la ventana
  // 1 -> el bottom del wrapper llega al bottom de la ventana
  const scrollableDistance = wHeight - viewH;  // puede ser 0 si wrapper === viewH
  let progress = scrollableDistance > 0 ? (-rect.top / scrollableDistance) : 0;
  progress = Math.max(0, Math.min(1, progress));
  lastProgress = progress;

  // Movemos el track de textos
  const trackWidth = textTrack.scrollWidth;
  // Queremos que todo el track pase por la pantalla
  const maxTranslate = trackWidth;
  const currentTranslate = progress * maxTranslate;

  textTrack.style.transform = `translateX(-${currentTranslate}px)`;

  // Animación de los separadores
  separadores.forEach(sep => {
    const sepRect = sep.getBoundingClientRect();
    if (sepRect.left < window.innerWidth * 0.85) {
      sep.classList.add('visible');
    } else {
      sep.classList.remove('visible');
    }
  });

  // Lógica de imágenes (Estados)
  updateImagesState();
}

function updateImagesState() {
  const vCenter = window.innerWidth / 2;

  // Helpers para chequear si un texto cruzó el centro
  const isPastCenter = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.left < vCenter + 100; // un poco antes del centro
  };

  const isPastLeft = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.right < 0; // ya salió por la izquierda
  };

  // ESTADO 0: Inicia (Mundo entra)
  let state = 0;

  // Si txt1 (el primer texto general) está en pantalla, mundo entra.
  if (lastProgress > 0.01) {
    state = 1; // Mundo base
  }
  
  if (isPastCenter(txt12)) state = 2; // Panamá
  if (isPastCenter(txtNy)) state = 3; // New York
  
  if (isPastCenter(txt1990)) state = 4; // 1990
  if (isPastCenter(txt1991)) state = 5; // 1991
  
  if (isPastCenter(txtPremios)) state = 6; // Premiación base
  // Activar items de premios un poco después
  let premiosShowItems = false;
  if (txtPremios) {
    const prRect = txtPremios.getBoundingClientRect();
    if (prRect.left < vCenter - 200) premiosShowItems = true;
  }

  if (isPastCenter(txt2004)) state = 7; // 2004
  if (isPastCenter(txt2026)) state = 8; // 2026

  // Aplicar clases según estado
  
  // Resets básicos
  imgPanama.classList.remove('active');
  imgPty.classList.remove('active');
  imgNewYork.classList.remove('active');
  
  img1990.classList.remove('active');
  img1991.classList.remove('active');
  
  imgGroupPremios.classList.remove('active');
  imgPremiosItems.classList.remove('active');

  img2004.classList.remove('active');
  img2026.classList.remove('active');

  // Helper function para centrar
  const centerTransform = window.innerWidth > window.innerHeight 
    ? `translate(calc(50vw - 50%), 0) scale(1.2)` 
    : `translate(calc(50vw - 50%), 0)`;

  // Posicionamiento de la caja del mundo
  if (state >= 1 && state <= 3) {
    imgMundoBox.style.opacity = '1';
    imgMundoBox.style.transform = centerTransform; 
    
    if (state >= 2) imgPanama.classList.add('active');
    // Para simplificar, PTY y NewYork se muestran sobre Panamá, o crossfade
    if (state >= 3) {
      imgPanama.classList.remove('active');
      imgNewYork.classList.add('active'); // O PTY
    }
  } else {
    // Si state 0, oculto a la derecha, si state > 3, sale por la izquierda
    imgMundoBox.style.opacity = '0';
    if (state > 3) imgMundoBox.style.transform = `translate(-100vw, 0)`;
    else imgMundoBox.style.transform = `translate(100vw, 0)`;
  }

  // 1990
  if (state === 4) {
    img1990.classList.add('active');
    img1990.style.transform = centerTransform;
  } else if (state > 4) {
    img1990.style.transform = `translate(-100vw, 0)`;
  } else {
    img1990.style.transform = `translate(100vw, 0)`;
  }

  // 1991
  if (state === 5) {
    img1991.classList.add('active');
    img1991.style.transform = centerTransform;
  } else if (state > 5) {
    img1991.style.transform = `translate(-100vw, 0)`;
  } else {
    img1991.style.transform = `translate(100vw, 0)`;
  }

  // Premiación
  if (state === 6) {
    imgGroupPremios.classList.add('active');
    imgGroupPremios.style.transform = centerTransform;
    if (premiosShowItems) imgPremiosItems.classList.add('active');
  } else if (state > 6) {
    imgGroupPremios.style.transform = `translate(-100vw, 0)`;
  } else {
    imgGroupPremios.style.transform = `translate(100vw, 0)`;
  }

  // 2004
  if (state === 7) {
    img2004.classList.add('active');
    img2004.style.transform = centerTransform;
  } else if (state > 7) {
    img2004.style.transform = `translate(-100vw, 0)`;
  } else {
    img2004.style.transform = `translate(100vw, 0)`;
  }

  // 2026
  if (state === 8) {
    img2026.classList.add('active');
    img2026.style.transform = centerTransform;
  } else if (state > 8) {
    img2026.style.transform = `translate(-100vw, 0)`;
  } else {
    img2026.style.transform = `translate(100vw, 0)`;
  }
}

// Nav helpers
navLeft?.addEventListener('click', () => {
  window.scrollBy({ top: -window.innerHeight, behavior: 'smooth' });
});

navRight?.addEventListener('click', () => {
  window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
});

if (wrapper) {
  window.addEventListener('scroll', onScrollHistoria, { passive: true });
  onScrollHistoria();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', onScrollHistoria);
  });
}
