/**
 * galeria.js — Galería de Arte 3D para galeria.html
 *
 * Modos:
 * 1. Pasillo en perspectiva 3D con 2 columnas laterales e imagen de fondo.
 *    Al hacer scroll se avanza hacia la profundidad.
 *    Hover muestra popup translúcido con detalles.
 * 2. Al hacer clic en un cuadro se abre únicamente esa imagen en un popup
 *    grande con su descripción, sin recortar imágenes verticales u horizontales.
 *    - Clic en la imagen del popup: expande / contrae a pantalla completa.
 *    - Scroll, tecla Escape, clic fuera o botón cerrar: regresa al pasillo 3D.
 */

const scrollContainer = document.getElementById('galeria-art-scroll');
const stage = document.getElementById('galeria-art-stage');
const world = document.getElementById('galeria-art-world');
const viewport = document.getElementById('galeria-art-viewport');
const guideCard = document.getElementById('galeria-guide-card');
const guideDismiss = document.getElementById('galeria-guide-dismiss');
const prevBtn = document.getElementById('galeria-prev-btn');
const nextBtn = document.getElementById('galeria-next-btn');
const counterEl = document.getElementById('galeria-counter');

// Elementos del popup visor individual
const lightbox = document.getElementById('galeria-lightbox');
const lightboxClose = document.getElementById('galeria-lightbox-close');
const lightboxImageWrap = document.getElementById('galeria-lightbox-image-wrap');
const lightboxPicture = document.getElementById('galeria-lightbox-picture');
const lightboxNombre = document.getElementById('galeria-lightbox-nombre');
const lightboxTitulo = document.getElementById('galeria-lightbox-titulo');
const lightboxDerechos = document.getElementById('galeria-lightbox-derechos');
const lightboxZoomHint = document.getElementById('galeria-lightbox-zoom-hint');

if (scrollContainer && stage && world) {
  initArtGallery();
}

async function initArtGallery() {
  let items = [];
  try {
    const resp = await fetch('./galeria.json');
    items = await resp.json();
  } catch (err) {
    console.error('[galeria] Error cargando galeria.json:', err);
    return;
  }

  if (!Array.isArray(items) || items.length === 0) return;

  const total = items.length;
  const backIdx = total - 1; // La última obra cierra el pasillo al fondo

  // Parámetros del pasillo 3D
  const STEP_Z = 270;
  const START_Z = 0;

  let corridorProgress = 0;
  let targetCorridorProgress = 0;
  let isLightboxOpen = false;
  let isFullscreen = false;
  let lightboxOpenedAt = 0;
  let lightboxOpenScrollY = 0;
  let lastActiveFrameIdx = -1;

  // Altura del contenedor de scroll para recorrer todo el pasillo suavemente
  const scrollTravelPx = Math.max(1800, total * 220);
  scrollContainer.style.height = `calc(100vh + ${scrollTravelPx}px)`;

  // Construir cuadros con <picture> (.webp + .jpg) y popup de detalles en hover
  const frames = items.map((item, idx) => {
    const file = item.archivo || '';
    const base = file.replace(/\.[^.]+$/, '');
    const webpPath = `./galeria/${base}.webp`;
    const jpgPath = `./galeria/${file}`;

    const el = document.createElement('div');
    el.className = 'art-frame';
    el.dataset.idx = String(idx);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${item.nombre} — ${item.titulo}`);

    el.innerHTML = `
      <picture>
        <source srcset="${webpPath}" type="image/webp" />
        <img src="${jpgPath}" alt="${item.titulo || item.nombre}" loading="lazy" decoding="async" draggable="false" />
      </picture>
      <div class="art-frame-popup">
        <p class="art-frame-popup__nombre">${item.nombre || ''}</p>
        <p class="art-frame-popup__titulo">${item.titulo || ''}</p>
        <p class="art-frame-popup__derechos">${item.derechos || ''}</p>
      </div>
    `;

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismissGuide();
        openLightbox(idx);
      }
    });

    world.appendChild(el);

    const isBack = idx === backIdx;
    const side = isBack ? 0 : idx % 2 === 0 ? -1 : 1;
    const pairIdx = Math.floor(idx / 2);
    const baseZ = isBack ? -Math.ceil((total - 1) / 2) * STEP_Z - 260 : -pairIdx * STEP_Z - 140;

    const imgEl = el.querySelector('img');
    const frameObj = {
      el,
      imgEl,
      item,
      webpPath,
      jpgPath,
      side,
      baseZ,
      idx,
      cZ: baseZ,
      cOpacity: 1,
      clickable: true,
      ratio: 4 / 3,
    };

    const syncRatio = () => {
      if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
        frameObj.ratio = imgEl.naturalWidth / imgEl.naturalHeight;
        applyFrameSize(frameObj);
      }
    };

    if (imgEl) {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        syncRatio();
      } else {
        imgEl.addEventListener('load', syncRatio, { once: true });
      }
    }

    return frameObj;
  });

  function applyFrameSize(frame) {
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const isMobile = viewW <= 640;
    const maxW = isMobile ? Math.min(viewW * 0.74, 300) : Math.min(Math.max(viewW * 0.31, 240), 460);
    const maxH = isMobile ? Math.min(viewH * 0.44, 300) : Math.min(Math.max(viewH * 0.54, 260), 440);
    const ratio = frame.ratio || 4 / 3;

    let innerW = maxW;
    let innerH = innerW / ratio;
    if (innerH > maxH) {
      innerH = maxH;
      innerW = innerH * ratio;
    }

    const pad = 16; // 8px padding a cada lado
    frame.el.style.setProperty('--frame-w', `${Math.round(innerW + pad)}px`);
    frame.el.style.setProperty('--frame-h', `${Math.round(innerH + pad)}px`);
  }

  function applyAllFrameSizes() {
    frames.forEach(applyFrameSize);
  }

  applyAllFrameSizes();
  window.addEventListener('resize', applyAllFrameSizes, { passive: true });

  // Selección robusta del cuadro en el pasillo 3D:
  // Usa elementsFromPoint y descarta cuadros invisibles/muy cercanos a la cámara
  // para que ninguna capa transparente intercepte el clic.
  function findClickedFrame(clientX, clientY, directTarget) {
    const directFrame = directTarget?.closest?.('.art-frame');
    if (directFrame) {
      const idx = Number(directFrame.dataset.idx);
      const frame = frames[idx];
      if (frame && frame.clickable) return frame;
    }

    if (typeof document.elementsFromPoint === 'function') {
      const stack = document.elementsFromPoint(clientX, clientY);
      for (const node of stack) {
        if (!(node instanceof Element)) continue;
        if (node.closest('.galeria-guide-card:not(.is-hidden)')) return null;
        if (node.closest('.galeria-art-controls')) return null;
        const candidate = node.classList.contains('art-frame')
          ? node
          : node.closest('.art-frame');
        if (candidate) {
          const idx = Number(candidate.dataset.idx);
          const frame = frames[idx];
          if (frame && frame.clickable) return frame;
        }
      }
    }

    // Fallback por bounding rect proyectado en 2D para clics en bordes con perspectiva
    let best = null;
    for (const frame of frames) {
      if (!frame.clickable) continue;
      const r = frame.el.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) continue;
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        if (!best || frame.cZ > best.cZ) {
          best = frame;
        }
      }
    }
    return best;
  }

  // Listener delegado en el viewport para garantizar clics precisos incluso con movimiento 3D
  let pointerDownPos = null;
  viewport?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  viewport?.addEventListener('click', (e) => {
    if (isLightboxOpen) return;
    if (e.target.closest?.('.galeria-guide-card:not(.is-hidden)')) return;
    if (e.target.closest?.('.galeria-art-controls')) return;

    // Si hubo un arrastre grande, ignorar como clic accidental
    if (pointerDownPos) {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (moved > 18) return;
    }

    const frame = findClickedFrame(e.clientX, e.clientY, e.target);
    if (frame) {
      dismissGuide();
      openLightbox(frame.idx);
    }
  });

  function dismissGuide() {
    if (guideCard && !guideCard.classList.contains('is-hidden')) {
      guideCard.classList.add('is-hidden');
    }
  }

  guideDismiss?.addEventListener('click', dismissGuide);

  function updateCounter(overrideIdx = null) {
    if (!counterEl) return;
    const activeIdx =
      overrideIdx !== null
        ? overrideIdx
        : Math.max(0, Math.min(total - 1, Math.round(targetCorridorProgress * (total - 1))));
    counterEl.textContent = `${activeIdx + 1} / ${total}`;
  }

  function setFullscreen(nextState) {
    isFullscreen = Boolean(nextState);
    if (!lightbox) return;
    lightbox.classList.toggle('is-fullscreen', isFullscreen);
    if (lightboxZoomHint) {
      lightboxZoomHint.textContent = isFullscreen
        ? 'Clic para salir de pantalla completa'
        : 'Clic para pantalla completa';
    }
  }

  function openLightbox(idx) {
    const frame = frames[idx];
    if (!frame || !lightbox || !lightboxPicture) return;

    lastActiveFrameIdx = idx;
    isLightboxOpen = true;
    lightboxOpenedAt = performance.now();
    lightboxOpenScrollY = window.scrollY;
    setFullscreen(false);

    const altText = frame.item.titulo || frame.item.nombre || 'Imagen de la galería';
    let sourceEl = lightboxPicture.querySelector('source');
    let imgEl = lightboxPicture.querySelector('img');
    if (!sourceEl) {
      sourceEl = document.createElement('source');
      sourceEl.type = 'image/webp';
      lightboxPicture.appendChild(sourceEl);
    }
    if (!imgEl) {
      imgEl = document.createElement('img');
      imgEl.id = 'galeria-lightbox-img';
      imgEl.className = 'galeria-lightbox__img';
      imgEl.draggable = false;
      lightboxPicture.appendChild(imgEl);
    }
    sourceEl.srcset = frame.webpPath;
    imgEl.src = frame.jpgPath;
    imgEl.alt = altText;

    if (lightboxNombre) lightboxNombre.textContent = frame.item.nombre || '';
    if (lightboxTitulo) lightboxTitulo.textContent = frame.item.titulo || '';
    if (lightboxDerechos) lightboxDerechos.textContent = frame.item.derechos || '';

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    stage.classList.add('is-lightbox-open');
    updateCounter(idx);
  }

  function closeLightbox() {
    if (!isLightboxOpen || !lightbox) return;
    isLightboxOpen = false;
    setFullscreen(false);
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    stage.classList.remove('is-lightbox-open');
    updateCounter();

    if (lastActiveFrameIdx >= 0 && frames[lastActiveFrameIdx]) {
      frames[lastActiveFrameIdx].el.blur?.();
    }
  }

  // Botón cerrar del popup
  lightboxClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  // Clic en la imagen del popup: alterna pantalla completa total
  lightboxImageWrap?.addEventListener('click', (e) => {
    e.stopPropagation();
    setFullscreen(!isFullscreen);
  });

  // Clic fuera del contenido (en el fondo oscuro): cierra el popup o sale de pantalla completa
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      if (isFullscreen) {
        setFullscreen(false);
      } else {
        closeLightbox();
      }
    }
  });

  // Al hacer scroll mientras el popup está abierto, vuelve automáticamente al pasillo
  function handleLightboxScrollClose() {
    if (!isLightboxOpen) return;
    if (performance.now() - lightboxOpenedAt < 220) return;
    closeLightbox();
  }

  window.addEventListener(
    'wheel',
    (e) => {
      if (!isLightboxOpen) return;
      if (Math.abs(e.deltaY) > 10 || Math.abs(e.deltaX) > 10) {
        handleLightboxScrollClose();
      }
    },
    { passive: true }
  );

  // Swipe vertical táctil cierra el popup para volver al pasillo
  let lightboxTouchStartY = null;
  lightbox?.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) lightboxTouchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  lightbox?.addEventListener(
    'touchmove',
    (e) => {
      if (!isLightboxOpen || lightboxTouchStartY === null || e.touches.length !== 1) return;
      const dy = Math.abs(e.touches[0].clientY - lightboxTouchStartY);
      if (dy > 28) {
        lightboxTouchStartY = null;
        handleLightboxScrollClose();
      }
    },
    { passive: true }
  );

  // Scroll de página: mueve el pasillo 3D; si el popup estaba abierto y el usuario scrollea, se cierra
  let lastScrollY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;

      if (Math.abs(deltaY) > 2) dismissGuide();

      if (isLightboxOpen) {
        if (performance.now() - lightboxOpenedAt >= 220 && Math.abs(currentY - lightboxOpenScrollY) > 10) {
          closeLightbox();
        }
      }

      const rect = scrollContainer.getBoundingClientRect();
      const scrollable = scrollContainer.offsetHeight - window.innerHeight;
      const raw = scrollable > 0 ? -rect.top / scrollable : 0;
      targetCorridorProgress = Math.max(0, Math.min(1, raw));
      if (!isLightboxOpen) {
        updateCounter();
      }
    },
    { passive: true }
  );

  // Botones < y >
  prevBtn?.addEventListener('click', () => {
    dismissGuide();
    if (isLightboxOpen) {
      const nextIdx = (lastActiveFrameIdx - 1 + total) % total;
      openLightbox(nextIdx);
      return;
    }
    const nextStep = Math.max(0, targetCorridorProgress - 1 / Math.max(1, total - 1));
    const scrollable = scrollContainer.offsetHeight - window.innerHeight;
    window.scrollTo({ top: nextStep * scrollable, behavior: 'smooth' });
    updateCounter();
  });

  nextBtn?.addEventListener('click', () => {
    dismissGuide();
    if (isLightboxOpen) {
      const nextIdx = (lastActiveFrameIdx + 1) % total;
      openLightbox(nextIdx);
      return;
    }
    const nextStep = Math.min(1, targetCorridorProgress + 1 / Math.max(1, total - 1));
    const scrollable = scrollContainer.offsetHeight - window.innerHeight;
    window.scrollTo({ top: nextStep * scrollable, behavior: 'smooth' });
    updateCounter();
  });

  // Protección básica contra copia/descarga casual de imágenes en la galería
  const isEditableTarget = (target) =>
    target instanceof Element &&
    Boolean(target.closest('input, textarea, [contenteditable="true"]'));

  document.addEventListener('contextmenu', (e) => {
    if (isEditableTarget(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener('dragstart', (e) => {
    if (e.target instanceof Element && e.target.closest('img, picture, .art-frame, .galeria-lightbox')) {
      e.preventDefault();
    }
  });

  document.addEventListener('copy', (e) => {
    if (isEditableTarget(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener('cut', (e) => {
    if (isEditableTarget(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener('keydown', (e) => {
    if (isEditableTarget(e.target)) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && ['s', 'c', 'u'].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });

  // Teclado: Esc sale de pantalla completa o cierra el popup
  document.addEventListener('keydown', (e) => {
    if (!isLightboxOpen) return;
    if (e.key === 'Escape') {
      if (isFullscreen) {
        setFullscreen(false);
      } else {
        closeLightbox();
      }
    }
  });

  // Loop de renderizado 60fps del pasillo 3D
  const maxCorridorZ = Math.max(0, Math.ceil((total - 1) / 2) * STEP_Z - 140);

  function render() {
    corridorProgress += (targetCorridorProgress - corridorProgress) * 0.09;

    const viewW = window.innerWidth;
    const isMobile = viewW <= 640;
    const wallOffsetX = isMobile ? viewW * 0.3 : Math.min(viewW * 0.34, 460);
    const wallAngle = isMobile ? 54 : 65;
    const cameraZ = START_Z + corridorProgress * maxCorridorZ;

    frames.forEach((frame) => {
      const cZ = frame.baseZ + cameraZ;
      const cX = frame.side * wallOffsetX;
      const cRotY = frame.side * -wallAngle;

      let cOpacity = 1;
      if (cZ > 150) {
        cOpacity = Math.max(0, 1 - (cZ - 150) / 100);
      } else if (cZ < -2400) {
        cOpacity = Math.max(0.18, 1 - (-2400 - cZ) / 1200);
      }

      // Todo cuadro visible en pantalla permanece interactivo (hover + clic).
      // Solo se desactivan cuando ya salieron/se desvanecieron al pasar la cámara.
      const isVisible = cOpacity > 0.02 && cZ <= 250;
      const isClickable = isVisible && cOpacity >= 0.15;

      frame.cZ = cZ;
      frame.cOpacity = cOpacity;
      frame.clickable = isClickable;

      frame.el.style.opacity = cOpacity.toFixed(3);
      frame.el.style.visibility = isVisible ? 'visible' : 'hidden';
      frame.el.style.pointerEvents = isClickable ? 'auto' : 'none';
      frame.el.style.zIndex = String(Math.max(1, Math.round(5000 + cZ)));
      frame.el.style.transform =
        `translate3d(${cX.toFixed(1)}px, 0px, ${cZ.toFixed(1)}px) ` +
        `rotateY(${cRotY.toFixed(2)}deg)`;
    });

    requestAnimationFrame(render);
  }

  updateCounter();
  requestAnimationFrame(render);
}
