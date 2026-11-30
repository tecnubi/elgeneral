/**
 * galeria.js — Galería de Arte 3D para galeria.html
 *
 * Modos:
 * 1. 'corridor' (inicial): Pasillo en perspectiva 3D con 2 columnas laterales
 *    e imagen de fondo. Al hacer scroll se avanza hacia la profundidad.
 *    Hover muestra popup translúcido con detalles.
 * 2. 'slider' (al hacer clic en una obra): Transición suave a slider
 *    horizontal navegable con scroll, flechas, teclado o swipe.
 *    Botón inferior "Ver galería completa" (y Esc) regresa al pasillo 3D.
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
const backCorridorBtn = document.getElementById('galeria-back-corridor-btn');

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

  let mode = 'corridor'; // 'corridor' | 'slider'
  let corridorProgress = 0;
  let targetCorridorProgress = 0;

  let sliderPos = 0;
  let targetSliderPos = 0;
  let sliderBlend = 0; // 0 = corridor, 1 = slider
  let targetSliderBlend = 0;

  // Altura del contenedor de scroll para recorrer todo el pasillo suavemente
  const scrollTravelPx = Math.max(1800, total * 220);
  scrollContainer.style.height = `calc(100vh + ${scrollTravelPx}px)`;

  // Construir cuadros con <picture> (.webp + .jpg) y popup de detalles
  const frames = items.map((item, idx) => {
    const file = item.archivo || '';
    const base = file.replace(/\.[^.]+$/, '');
    const webpPath = `./galeria/${base}.webp`;
    const jpgPath = `./galeria/${file}`;

    const el = document.createElement('div');
    el.className = 'art-frame';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${item.nombre} — ${item.titulo}`);

    el.innerHTML = `
      <picture>
        <source srcset="${webpPath}" type="image/webp" />
        <img src="${jpgPath}" alt="${item.titulo || item.nombre}" loading="lazy" decoding="async" />
      </picture>
      <div class="art-frame-popup">
        <p class="art-frame-popup__nombre">${item.nombre || ''}</p>
        <p class="art-frame-popup__titulo">${item.titulo || ''}</p>
        <p class="art-frame-popup__derechos">${item.derechos || ''}</p>
      </div>
    `;

    el.addEventListener('click', () => {
      dismissGuide();
      if (mode === 'corridor') {
        enterSliderMode(idx);
      } else {
        targetSliderPos = idx;
      }
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });

    world.appendChild(el);

    const isBack = idx === backIdx;
    const side = isBack ? 0 : idx % 2 === 0 ? -1 : 1;
    const pairIdx = Math.floor(idx / 2);
    const baseZ = isBack ? -Math.ceil((total - 1) / 2) * STEP_Z - 260 : -pairIdx * STEP_Z - 140;

    return { el, side, baseZ, idx };
  });

  function dismissGuide() {
    if (guideCard && !guideCard.classList.contains('is-hidden')) {
      guideCard.classList.add('is-hidden');
    }
  }

  guideDismiss?.addEventListener('click', dismissGuide);

  function enterSliderMode(idx) {
    mode = 'slider';
    targetSliderBlend = 1;
    targetSliderPos = idx;
    sliderPos = idx;
    stage.classList.add('is-slider-mode');
    updateCounter();
  }

  function exitSliderMode() {
    mode = 'corridor';
    targetSliderBlend = 0;
    stage.classList.remove('is-slider-mode');
    updateCounter();
  }

  backCorridorBtn?.addEventListener('click', exitSliderMode);

  function updateCounter() {
    if (!counterEl) return;
    const activeIdx =
      mode === 'slider'
        ? Math.max(0, Math.min(total - 1, Math.round(targetSliderPos)))
        : Math.max(0, Math.min(total - 1, Math.round(targetCorridorProgress * (total - 1))));
    counterEl.textContent = `${activeIdx + 1} / ${total}`;
  }

  // Scroll de página: mueve el pasillo en 'corridor' o el slider en 'slider'
  let lastScrollY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;

      if (Math.abs(deltaY) > 2) dismissGuide();

      if (mode === 'corridor') {
        const rect = scrollContainer.getBoundingClientRect();
        const scrollable = scrollContainer.offsetHeight - window.innerHeight;
        const raw = scrollable > 0 ? -rect.top / scrollable : 0;
        targetCorridorProgress = Math.max(0, Math.min(1, raw));
        updateCounter();
      } else {
        targetSliderPos = Math.max(0, Math.min(total - 1, targetSliderPos + deltaY * 0.0045));
        updateCounter();
      }
    },
    { passive: true }
  );

  // Rueda del ratón horizontal/vertical en modo slider para fluidez aunque esté al inicio/fin del scroll
  viewport?.addEventListener(
    'wheel',
    (e) => {
      if (mode !== 'slider') return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetSliderPos = Math.max(0, Math.min(total - 1, targetSliderPos + delta * 0.004));
      updateCounter();
    },
    { passive: false }
  );

  // Swipe táctil en modo slider
  let touchStartX = 0;
  viewport?.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );
  viewport?.addEventListener(
    'touchmove',
    (e) => {
      if (mode !== 'slider' || e.touches.length !== 1) return;
      const dx = touchStartX - e.touches[0].clientX;
      touchStartX = e.touches[0].clientX;
      targetSliderPos = Math.max(0, Math.min(total - 1, targetSliderPos + dx * 0.005));
      updateCounter();
    },
    { passive: true }
  );

  // Botones < y >
  prevBtn?.addEventListener('click', () => {
    dismissGuide();
    if (mode === 'slider') {
      targetSliderPos = Math.max(0, Math.round(targetSliderPos) - 1);
    } else {
      const nextStep = Math.max(0, targetCorridorProgress - 1 / Math.max(1, total - 1));
      const scrollable = scrollContainer.offsetHeight - window.innerHeight;
      window.scrollTo({ top: nextStep * scrollable, behavior: 'smooth' });
    }
    updateCounter();
  });

  nextBtn?.addEventListener('click', () => {
    dismissGuide();
    if (mode === 'slider') {
      targetSliderPos = Math.min(total - 1, Math.round(targetSliderPos) + 1);
    } else {
      const nextStep = Math.min(1, targetCorridorProgress + 1 / Math.max(1, total - 1));
      const scrollable = scrollContainer.offsetHeight - window.innerHeight;
      window.scrollTo({ top: nextStep * scrollable, behavior: 'smooth' });
    }
    updateCounter();
  });

  // Teclado: Esc vuelve al pasillo, flechas navegan en slider
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode === 'slider') {
      exitSliderMode();
    } else if (mode === 'slider' && e.key === 'ArrowLeft') {
      targetSliderPos = Math.max(0, Math.round(targetSliderPos) - 1);
      updateCounter();
    } else if (mode === 'slider' && e.key === 'ArrowRight') {
      targetSliderPos = Math.min(total - 1, Math.round(targetSliderPos) + 1);
      updateCounter();
    }
  });

  // Loop de renderizado 60fps
  const maxCorridorZ = Math.max(0, Math.ceil((total - 1) / 2) * STEP_Z - 140);

  function render() {
    corridorProgress += (targetCorridorProgress - corridorProgress) * 0.09;
    sliderPos += (targetSliderPos - sliderPos) * 0.1;
    sliderBlend += (targetSliderBlend - sliderBlend) * 0.1;

    const viewW = window.innerWidth;
    const isMobile = viewW <= 640;
    const wallOffsetX = isMobile ? viewW * 0.3 : Math.min(viewW * 0.34, 460);
    const wallAngle = isMobile ? 54 : 65;
    const slideSpacing = isMobile ? viewW * 0.84 : Math.min(viewW * 0.44, 540);
    const cameraZ = START_Z + corridorProgress * maxCorridorZ;

    const roundedSlider = Math.round(sliderPos);

    frames.forEach((frame) => {
      // 1. Posición en modo Pasillo 3D
      const cZ = frame.baseZ + cameraZ;
      const cX = frame.side * wallOffsetX;
      const cRotY = frame.side * -wallAngle;

      let cOpacity = 1;
      if (cZ > 160) {
        cOpacity = Math.max(0, 1 - (cZ - 160) / 140);
      } else if (cZ < -2400) {
        cOpacity = Math.max(0.18, 1 - (-2400 - cZ) / 1200);
      }

      // 2. Posición en modo Slider Horizontal
      const diff = frame.idx - sliderPos;
      const sX = diff * slideSpacing;
      const sZ = -Math.abs(diff) * 90;
      const sRotY = 0;
      const sOpacity = Math.abs(diff) > 3.2 ? 0 : Math.max(0.28, 1 - Math.abs(diff) * 0.25);

      // 3. Interpolación entre Pasillo 3D y Slider Horizontal
      const x = cX + (sX - cX) * sliderBlend;
      const z = cZ + (sZ - cZ) * sliderBlend;
      const rotY = cRotY + (sRotY - cRotY) * sliderBlend;
      const opacity = cOpacity + (sOpacity - cOpacity) * sliderBlend;
      const scale = 1 + (frame.idx === roundedSlider && sliderBlend > 0.5 ? 0.08 * sliderBlend : 0);

      frame.el.style.opacity = opacity.toFixed(3);
      frame.el.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
      frame.el.style.zIndex =
        sliderBlend > 0.5
          ? String(100 - Math.round(Math.abs(diff) * 10))
          : String(Math.max(1, Math.round(2000 + cZ)));
      frame.el.style.transform =
        `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) ` +
        `rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      frame.el.classList.toggle('is-focused', mode === 'slider' && frame.idx === roundedSlider);
    });

    requestAnimationFrame(render);
  }

  updateCounter();
  requestAnimationFrame(render);
}
