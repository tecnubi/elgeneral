/**
 * galeria.js — Fase 6: Sección Galería
 *
 * Comportamiento:
 * - La sección actúa como "sticky scroll": el wrapper tiene altura extra.
 * - Mientras el usuario scrollea dentro del rango de la galería, el track
 *   horizontal avanza (sin mover la página).
 * - Al llegar al final del carrusel, el scroll de página continúa normalmente.
 * - En táctil: arrastre nativo horizontal sobre el wrapper.
 * - Botón "Saltar Galería" y lightbox.
 */

/* ── Referencias DOM ─────────────────────────── */
const seccion       = document.getElementById('galeria');
const track         = document.getElementById('galeria-track');
const wrapper       = document.getElementById('galeria-track-wrapper');
const leftText      = document.getElementById('galeria-left-text');
const gltLines      = leftText ? [...leftText.querySelectorAll('.glt-line')] : [];
const skipBtn       = document.getElementById('galeria-skip-btn');
const lightbox      = document.getElementById('galeria-lightbox');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxImg   = document.getElementById('lightbox-img');
const lightboxNom   = document.getElementById('lightbox-nombre');
const lightboxTit   = document.getElementById('lightbox-titulo');
const lightboxDer   = document.getElementById('lightbox-derechos');

if (!seccion || !track || !wrapper) {
  console.warn('[galeria] Elementos no encontrados.');
} else {
  init();
}

/* ════════════════════════════════════════════
   INICIALIZACIÓN
════════════════════════════════════════════ */
async function init() {
  /* 1. Cargar galeria.json */
  let items = [];
  try {
    const resp = await fetch('/galeria.json');
    items = await resp.json();
  } catch (e) {
    console.error('[galeria] Error cargando galeria.json', e);
    return;
  }

  /* 2. Generar cards */
  items.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'galeria-card';
    card.dataset.idx = idx;
    card.innerHTML = `
      <img
        src="/galeria/${item.archivo}"
        alt="${item.titulo}"
        loading="lazy"
      />
      <div class="galeria-card-desc">
        <span class="desc-nombre">${item.nombre}</span>
        <span class="desc-titulo">${item.titulo}</span>
        <span class="desc-derechos">${item.derechos}</span>
      </div>
    `;
    card.addEventListener('click', () => openLightbox(item, card));
    track.appendChild(card);
  });

  /* 3. Configurar altura del scroll-wrapper para efecto sticky */
  setupStickyScroll();

  /* 3b. Recalcular altura cuando las imágenes carguen */
  const imgs = track.querySelectorAll('img');
  imgs.forEach(img => {
    if (img.complete) {
      window.dispatchEvent(new Event('resize'));
    } else {
      img.addEventListener('load', () => window.dispatchEvent(new Event('resize')));
    }
  });

  /* 4. Observer de visibilidad para las animaciones de texto */
  observeTextEntry();

  /* 5. Botón saltar */
  skipBtn?.addEventListener('click', () => {
    // Saltar al final del scroll-wrapper (siguiente sección)
    const sw = document.getElementById('galeria-scroll-wrapper');
    if (sw) {
      const bottom = sw.getBoundingClientRect().bottom + window.scrollY;
      window.scrollTo({ top: bottom, behavior: 'smooth' });
    } else {
      seccion.nextElementSibling?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  /* 6. Lightbox */
  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
}

/* ════════════════════════════════════════════
   STICKY SCROLL — la galería controla el carrusel vía page scroll
════════════════════════════════════════════ */
function setupStickyScroll() {
  // Envolvemos la sección en un div scroll-wrapper si no existe
  let scrollWrapper = document.getElementById('galeria-scroll-wrapper');
  if (!scrollWrapper) {
    scrollWrapper = document.createElement('div');
    scrollWrapper.id = 'galeria-scroll-wrapper';
    scrollWrapper.style.cssText = 'position: relative; width: 100%;';
    seccion.parentNode.insertBefore(scrollWrapper, seccion);
    scrollWrapper.appendChild(seccion);
  }

  // Hacemos la sección sticky
  seccion.style.position = 'sticky';
  seccion.style.top = '0';

  function getScrollableWidth() {
    return track.scrollWidth - wrapper.clientWidth;
  }

  function setWrapperHeight() {
    const scrollableW = getScrollableWidth();
    // Altura extra = scrollable width del carrusel (1px de scroll de página = 1px de scroll horizontal)
    const extraHeight = Math.max(0, scrollableW);
    scrollWrapper.style.height = `calc(100vh + ${extraHeight}px)`;
  }

  setWrapperHeight();
  window.addEventListener('resize', setWrapperHeight, { passive: true });
  // Un retraso por si las fuentes o el layout cambian tarde
  setTimeout(setWrapperHeight, 500);
  setTimeout(setWrapperHeight, 1500);

  function onPageScroll() {
    const rect = scrollWrapper.getBoundingClientRect();
    // progress: 0 cuando el top del wrapper llega al top de la ventana
    //           1 cuando el carrusel llegó al final
    const scrollableW = getScrollableWidth();
    if (scrollableW <= 0) return;

    const scrolled = Math.max(0, -rect.top);
    const progress = Math.min(1, scrolled / scrollableW);

    wrapper.scrollLeft = progress * scrollableW;
    updateElevation();

    // Animación del texto lateral según progreso
    animateLeftText(progress);
  }

  window.addEventListener('scroll', onPageScroll, { passive: true });
  onPageScroll();

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener('scroll', onPageScroll);
      window.removeEventListener('resize', setWrapperHeight);
    });
  }
}

/* ════════════════════════════════════════════
   TEXTO LATERAL — animación entrada y salida
════════════════════════════════════════════ */
let textAnimated = false;

function animateLeftText(progress) {
  if (!leftText || gltLines.length === 0) return;

  // Se eliminó la dependencia de progress para la entrada del texto
  // El texto ya no entra al inicio del progress, solo sale al final.
  
  // Desaparece gradualmente cuando el carrusel llega al 80%
  const fadeOutStart = 0.80;
  if (progress >= fadeOutStart) {
    const fadeProgress = (progress - fadeOutStart) / (1 - fadeOutStart);
    leftText.style.opacity = String(1 - fadeProgress);
    leftText.style.transform = `translateX(${-fadeProgress * 60}px)`;
  } else {
    leftText.style.opacity = '';
    leftText.style.transform = '';
  }
}

function observeTextEntry() {
  if (!leftText || gltLines.length === 0) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const stagger = 350;
        gltLines.forEach((line, i) => {
          setTimeout(() => line.classList.add('glt-visible'), i * stagger);
        });
      } else {
        // Al salir de la vista, removemos la clase para que pueda volver a animarse al entrar
        gltLines.forEach(line => line.classList.remove('glt-visible'));
      }
    });
  }, { threshold: 0.1 });
  observer.observe(seccion);
}

/* ════════════════════════════════════════════
   ELEVACIÓN DE CARDS
════════════════════════════════════════════ */
const ELEVATION_THRESHOLD_PX = 50;
let elevatedCard = null;

function updateElevation() {
  if (!track) return;
  const cards = [...track.querySelectorAll('.galeria-card')];
  const wrapperRect = wrapper.getBoundingClientRect();
  const wrapperRight = wrapperRect.right;

  let newElevated = null;

  for (const card of cards) {
    const cardRect = card.getBoundingClientRect();
    const distFromRight = wrapperRight - cardRect.right;

    if (distFromRight >= 0 && distFromRight <= ELEVATION_THRESHOLD_PX) {
      newElevated = card;
      break;
    }

    if (cardRect.right > wrapperRight - ELEVATION_THRESHOLD_PX &&
        cardRect.left  < wrapperRight) {
      newElevated = card;
    }
  }

  if (newElevated !== elevatedCard) {
    if (elevatedCard) {
      elevatedCard.classList.add('lowering');
      elevatedCard.classList.remove('elevated');
      setTimeout(() => elevatedCard?.classList.remove('lowering'), 300);
    }
    if (newElevated) {
      newElevated.classList.remove('lowering');
      newElevated.classList.add('elevated');
    }
    elevatedCard = newElevated;
  }
}

/* ════════════════════════════════════════════
   LIGHTBOX
════════════════════════════════════════════ */
function openLightbox(item, card) {
  if (!lightbox) return;
  lightboxImg.src   = `/galeria/${item.archivo}`;
  lightboxImg.alt   = item.titulo;
  lightboxNom.textContent = item.nombre;
  lightboxTit.textContent = item.titulo;
  lightboxDer.textContent = item.derechos;
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}
