/**
 * galeria-home.js — Nueva sección de Galería en Home (index.html)
 * Anima las fotos tipo Polaroid desde el fondo del centro hacia los lados
 * izquierdo y derecho al hacer scroll.
 */

const webpModules = import.meta.glob(
  '../reestructuracion/02-galeria/fotos/*.webp',
  { eager: true, import: 'default' }
);
const jpgModules = import.meta.glob(
  '../reestructuracion/02-galeria/fotos/*.jpg',
  { eager: true, import: 'default' }
);

function getBaseName(path) {
  const file = path.split('/').pop() || path;
  return file.replace(/\.[^.]+$/, '');
}

const fotoPairsMap = new Map();
Object.entries(jpgModules).forEach(([path, url]) => {
  const key = getBaseName(path);
  fotoPairsMap.set(key, { ...(fotoPairsMap.get(key) || {}), jpg: url });
});
Object.entries(webpModules).forEach(([path, url]) => {
  const key = getBaseName(path);
  fotoPairsMap.set(key, { ...(fotoPairsMap.get(key) || {}), webp: url });
});

const fotoItems = Array.from(fotoPairsMap.values());

(function initGaleriaHome() {
  const scrollWrapper = document.getElementById('galeria-home-scroll-wrapper');
  const section = document.getElementById('galeria-home');
  const stage = document.getElementById('galeria-home-stage');
  const card = document.getElementById('galeria-home-card');
  const previewStrip = document.getElementById('galeria-preview-strip');
  const ctaBtn = document.getElementById('galeria-home-cta');
  const frameCurrentEl = document.getElementById('galeria-frame-current');
  const frameTotalEl = document.getElementById('galeria-frame-total');
  const progressBarEl = document.getElementById('galeria-scroll-progress-bar');

  if (!scrollWrapper || !section || !stage || fotoItems.length === 0) return;

  const totalPhotos = fotoItems.length;
  const pad2 = (n) => String(n).padStart(2, '0');

  if (frameTotalEl) {
    frameTotalEl.textContent = pad2(totalPhotos);
  }

  // Poblar la tira interactiva de miniaturas dentro de la tarjeta
  if (previewStrip) {
    const previewCount = Math.min(5, totalPhotos);
    const thumbRotations = [-6, 3, -3, 5, -4];

    for (let i = 0; i < previewCount; i++) {
      const item = fotoItems[i];
      const link = document.createElement('a');
      link.href = './galeria.html';
      link.className = 'galeria-preview-thumb';
      link.style.setProperty('--thumb-rot', `${thumbRotations[i % thumbRotations.length]}deg`);
      link.setAttribute('aria-label', `Ver recuerdo ${i + 1} en la galería`);

      const picture = document.createElement('picture');
      if (item.webp) {
        const source = document.createElement('source');
        source.srcset = item.webp;
        source.type = 'image/webp';
        picture.appendChild(source);
      }

      const img = document.createElement('img');
      img.src = item.jpg || item.webp;
      img.alt = `Vista previa ${i + 1} de El General`;
      img.loading = 'lazy';
      img.decoding = 'async';
      picture.appendChild(img);
      link.appendChild(picture);
      previewStrip.appendChild(link);
    }

    const remaining = totalPhotos - previewCount;
    if (remaining > 0) {
      const moreLink = document.createElement('a');
      moreLink.href = './galeria.html';
      moreLink.className = 'galeria-preview-more';
      moreLink.textContent = `+${remaining}`;
      moreLink.setAttribute('aria-label', `Ver las ${remaining} fotografías restantes en la galería`);
      previewStrip.appendChild(moreLink);
    }
  }

  // Interacción 3D tilt + spotlight dorado siguiendo el cursor en la tarjeta
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (card && hasFinePointer && !prefersReducedMotion) {
    const MAX_TILT = 6.5;

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = Math.max(0, Math.min(1, x / rect.width));
      const py = Math.max(0, Math.min(1, y / rect.height));

      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

      const rotateY = (px - 0.5) * (MAX_TILT * 2);
      const rotateX = (0.5 - py) * (MAX_TILT * 2);
      card.classList.add('is-tilting');
      card.style.transform =
        `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.015)`;
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  }

  // Reacción visual de la escena al enfocar o pasar por el botón CTA
  if (ctaBtn) {
    const setCtaHover = (active) => {
      section.classList.toggle('is-cta-hover', active);
    };
    ctaBtn.addEventListener('mouseenter', () => setCtaHover(true));
    ctaBtn.addEventListener('mouseleave', () => setCtaHover(false));
    ctaBtn.addEventListener('focus', () => setCtaHover(true));
    ctaBtn.addEventListener('blur', () => setCtaHover(false));
  }

  // Crear cards polaroid con <picture> (prioridad .webp, fallback .jpg)
  const polaroids = fotoItems.map((item, index) => {
    const el = document.createElement('div');
    el.className = 'galeria-polaroid-item';

    const picture = document.createElement('picture');
    if (item.webp) {
      const source = document.createElement('source');
      source.srcset = item.webp;
      source.type = 'image/webp';
      picture.appendChild(source);
    }

    const img = document.createElement('img');
    img.src = item.jpg || item.webp;
    img.alt = `El General — Recuerdo ${index + 1}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    picture.appendChild(img);
    el.appendChild(picture);

    stage.appendChild(el);

    const side = index % 2 === 0 ? -1 : 1; // Alterna izquierda (-1) y derecha (+1)
    const lane = Math.floor(index / 2);
    const spreadX = 16 + ((lane * 17) % 34); // % de desplazamiento horizontal respecto al centro
    const spreadY = ((index * 37) % 68) - 34; // % vertical disperso (-34% a +34%)
    const rotDeg = side * (4 + ((index * 7) % 14)) * (index % 3 === 0 ? -1 : 1);
    const phase = index / fotoItems.length; // Fase escalonada para flujo continuo

    return { el, side, spreadX, spreadY, rotDeg, phase };
  });

  // Observer para revelar la tarjeta central al entrar a la sección
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.15 }
  );
  visibilityObserver.observe(section);

  let rafId = null;
  let lastFrameNum = -1;

  function updatePolaroids() {
    rafId = null;
    const rect = scrollWrapper.getBoundingClientRect();
    const scrollable = scrollWrapper.offsetHeight - window.innerHeight;
    const rawProgress = scrollable > 0 ? (-rect.top / scrollable) : 0;
    const scrollProgress = Math.max(0, Math.min(1, rawProgress));

    if (progressBarEl) {
      const barScale = Math.max(0.05, scrollProgress);
      progressBarEl.style.transform = `scaleX(${barScale.toFixed(4)})`;
    }

    if (frameCurrentEl) {
      const currentFrame = Math.min(totalPhotos, Math.max(1, Math.floor(scrollProgress * totalPhotos) + 1));
      if (currentFrame !== lastFrameNum) {
        lastFrameNum = currentFrame;
        frameCurrentEl.textContent = pad2(currentFrame);
      }
    }

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;

    polaroids.forEach((item) => {
      // Avance cíclico suave combinado con el scroll (mantiene fotos tanto al entrar como al recorrer)
      const t = (scrollProgress * 1.65 + item.phase) % 1;

      // Escala: pequeñas en el fondo (0.2) -> grandes al frente (1.28)
      const scale = 0.2 + Math.pow(t, 1.35) * 1.08;

      // Desplazamiento desde el centro hacia izquierda o derecha
      const distFactor = Math.pow(t, 1.15);
      const tx = item.side * (item.spreadX / 100) * viewW * distFactor;
      const ty = (item.spreadY / 100) * viewH * distFactor;

      // Desenfoque en el fondo -> nítidas al acercarse
      const blurPx = t < 0.55 ? (1 - t / 0.55) * 7 : 0;

      // Opacidad: aparecen desde el fondo, alcanzan nitidez y se desvanecen al salir por el frente
      let opacity = 0;
      if (t < 0.2) {
        opacity = (t / 0.2) * 0.65;
      } else if (t < 0.78) {
        opacity = 0.65 + ((t - 0.2) / 0.58) * 0.35;
      } else {
        opacity = Math.max(0, 1 - (t - 0.78) / 0.22);
      }

      item.el.style.opacity = opacity.toFixed(3);
      item.el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
      item.el.style.zIndex = String(Math.round(t * 4) + 1);
      item.el.style.transform =
        `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) ` +
        `scale(${scale.toFixed(3)}) rotate(${item.rotDeg}deg)`;
    });
  }

  function scheduleUpdate() {
    if (!rafId) {
      rafId = requestAnimationFrame(updatePolaroids);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  updatePolaroids();
})();
