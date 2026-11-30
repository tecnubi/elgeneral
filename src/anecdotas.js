/**
 * anecdotas.js — Módulo "Tu Historia con El General"
 * Galería interactiva con VaultBackground + FeatureGrid
 * Stack: Vanilla JS + Supabase
 */

import { createClient } from '@supabase/supabase-js';

/* ─────────────────────────────────────────────
   CONFIGURACIÓN
───────────────────────────────────────────── */
const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase      = createClient(SUPABASE_URL, SUPABASE_ANON);

const FEATURE_PAGE_SIZE = 8;
const VAULT_LIMIT       = 120;
const ROTATE_INTERVAL   = 10_000; // 10 segundos

/* ─────────────────────────────────────────────
   ESTADO LOCAL
───────────────────────────────────────────── */
let currentPage    = 0;
let totalAprobadas = 0;
let rotateTimer    = null;
let allVaultCards  = [];

/* ─────────────────────────────────────────────
   DOM REFS (lazy — sólo si existe la sección)
───────────────────────────────────────────── */
const section = document.getElementById('anecdotas');
if (section) init();

function init() {
  loadVaultBackground();
  loadFeatureGrid(0);
  setupPagination();
  setupModal();
  observeMuralReveal();

  // Rotación automática cada 10s
  rotateTimer = setInterval(() => {
    const nextPage = Math.floor(Math.random() * Math.max(1, Math.ceil(totalAprobadas / FEATURE_PAGE_SIZE)));
    loadFeatureGrid(nextPage, true);
  }, ROTATE_INTERVAL);
}

function observeMuralReveal() {
  if (!section || !('IntersectionObserver' in window)) {
    section?.classList.add('is-mural-visible');
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-mural-visible');
        }
      });
    },
    { threshold: 0.08 }
  );
  obs.observe(section);

  // Efecto parallax perceptible con el scroll para la imagen del mural
  const muralPicture = section.querySelector('.anecdotas-mural-picture');
  if (!muralPicture) return;

  let parallaxRaf = null;
  function updateMuralParallax() {
    parallaxRaf = null;
    const rect = section.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewH) return;

    // Desplaza el fondo a distinta velocidad respecto al scroll de página (~0.4x)
    const centerOffset = rect.top + rect.height / 2 - viewH / 2;
    const rawShift = -centerOffset * 0.42;
    const maxShift = Math.max(120, rect.height * 0.24);
    const offsetY = Math.max(-maxShift, Math.min(maxShift, rawShift));

    muralPicture.style.setProperty('--mural-parallax-y', `${offsetY.toFixed(1)}px`);
  }

  function scheduleParallax() {
    if (!parallaxRaf) {
      parallaxRaf = requestAnimationFrame(updateMuralParallax);
    }
  }

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });
  updateMuralParallax();
}

/* ═══════════════════════════════════════════════════
   VAULT BACKGROUND — Capa de fondo con miniaturas
═══════════════════════════════════════════════════ */
async function loadVaultBackground() {
  const vaultGrid = document.getElementById('vault-grid');
  if (!vaultGrid) return;

  try {
    const { data, error } = await supabase
      .from('anecdotas')
      .select('id, nombre, mensaje, media_urls, created_at, pais')
      .eq('estado', 'aprobado')
      .order('created_at', { ascending: false })
      .limit(VAULT_LIMIT);
    if (error || !data) return;

    allVaultCards = data;
    totalAprobadas = data.length;

    vaultGrid.innerHTML = data.map(h => renderVaultMiniCard(h)).join('');
  } catch (e) {
    console.warn('[Anécdotas] Error cargando vault:', e);
  }
}

function renderVaultMiniCard(h) {
  const imgUrl = getFirstImage(h.media_urls);
  const imgHtml = imgUrl
    ? `<img src="${escHtml(imgUrl)}?width=80&height=80&resize=cover" alt="" class="vault-mini-img" loading="lazy" />`
    : `<div class="vault-mini-placeholder"><span>♪</span></div>`;

  return `
    <div class="vault-mini-card" data-id="${escHtml(h.id)}">
      <div class="vault-mini-avatar">${imgHtml}</div>
      <div class="vault-mini-info">
        <p class="vault-mini-name">${escHtml(h.nombre)}</p>
        <p class="vault-mini-text">${escHtml(truncate(h.mensaje, 40))}</p>
      </div>
      <button class="vault-mini-btn" data-id="${escHtml(h.id)}">VER</button>
    </div>
  `;
}

/* ═══════════════════════════════════════════════════
   FEATURE GRID — Capa activa de cards destacadas
═══════════════════════════════════════════════════ */
async function loadFeatureGrid(page = 0, animated = false) {
  const featureGrid = document.getElementById('feature-grid');
  if (!featureGrid) return;

  currentPage = page;

  try {
    const from = page * FEATURE_PAGE_SIZE;
    const { data, error, count } = await supabase
      .from('anecdotas')
      .select('*', { count: 'exact' })
      .eq('estado', 'aprobado')
      .order('created_at', { ascending: false })
      .range(from, from + FEATURE_PAGE_SIZE - 1);

    if (error || !data) return;

    if (count !== null) totalAprobadas = count;

    if (animated) {
      // ── FASE 1: animar salida de las cards actuales hacia el fondo ──
      const existingCards = Array.from(featureGrid.querySelectorAll('.anec-card'));

      if (existingCards.length > 0) {
        existingCards.forEach(card => card.classList.add('is-exiting'));

        // La animación de salida dura ~0.55s + stagger máximo ~0.12s = ~0.67s
        // Esperamos ese tiempo antes de reemplazar el contenido
        await sleep(680);
      }
    }

    // ── FASE 2: montar nuevas cards (todavía invisibles) ──
    featureGrid.innerHTML = data.length > 0
      ? data.map((h, i) => renderFeatureCard(h, i)).join('')
      : `<div class="anec-empty"><p>Sé el primero en compartir tu historia.</p><a href="./anecdota.html" class="anec-cta-link">COMPARTIR AHORA</a></div>`;

    // Resaltar cards de fondo (Vault)
    document.querySelectorAll('.vault-mini-card').forEach(el => el.classList.remove('is-active'));
    data.forEach(h => {
      const vCard = document.querySelector(`.vault-mini-card[data-id="${h.id}"]`);
      if (vCard) vCard.classList.add('is-active');
    });

    if (animated) {
      // ── FASE 3: disparar animación de entrada en cada card ──
      const newCards = Array.from(featureGrid.querySelectorAll('.anec-card'));
      // Forzar un reflow para que los keyframes arranquen desde el principio
      featureGrid.offsetHeight; // eslint-disable-line no-unused-expressions
      newCards.forEach(card => card.classList.add('is-entering'));

      // Limpiar clases al terminar la animación más larga
      const maxEntryDelay = 230 + 700; // último stagger + duración keyframe
      await sleep(maxEntryDelay);
      newCards.forEach(card => card.classList.remove('is-entering'));
    }

    updatePaginationUI();
    attachCardListeners();

  } catch (e) {
    console.warn('[Anécdotas] Error cargando feature grid:', e);
  }
}

function renderFeatureCard(h, index) {
  const imgUrl   = getFirstImage(h.media_urls);
  const date     = formatDate(h.created_at);
  const country  = h.pais ? h.pais : '';
  const isLarge  = index === 0 || index === 3; // Cards 1 y 4 son grandes

  const imgHtml = imgUrl
    ? `<div class="anec-card__img-wrap">
         <img src="${escHtml(imgUrl)}?width=400&height=300&resize=cover"
              alt="Foto de ${escHtml(h.nombre)}"
              class="anec-card__img" loading="lazy" />
       </div>`
    : '';

  return `
    <article class="anec-card ${isLarge ? 'anec-card--large' : ''}" data-id="${escHtml(h.id)}">
      <div class="anec-card__header">
        <p class="anec-card__name bebas">${escHtml(h.nombre)}</p>
        <p class="anec-card__meta">${date}${country ? ' · ' + escHtml(country) : ''}</p>
      </div>
      ${imgHtml}
      <p class="anec-card__text">${escHtml(truncate(h.mensaje, 120))}</p>
      <button class="anec-card__btn" data-id="${escHtml(h.id)}" aria-label="Ver historia de ${escHtml(h.nombre)}">VER</button>
    </article>
  `;
}

/* ═══════════════════════════════════════════════════
   PAGINACIÓN
═══════════════════════════════════════════════════ */
function setupPagination() {
  const prevBtn  = document.getElementById('anec-prev');
  const nextBtn  = document.getElementById('anec-next');

  if (prevBtn) prevBtn.addEventListener('click', () => {
    if (currentPage > 0) loadFeatureGrid(currentPage - 1, true);
  });

  if (nextBtn) nextBtn.addEventListener('click', () => {
    const maxPage = Math.ceil(totalAprobadas / FEATURE_PAGE_SIZE) - 1;
    if (currentPage < maxPage) loadFeatureGrid(currentPage + 1, true);
  });
}

function updatePaginationUI() {
  const prevBtn   = document.getElementById('anec-prev');
  const nextBtn   = document.getElementById('anec-next');
  const pageInfo  = document.getElementById('anec-page-info');
  const maxPage   = Math.max(0, Math.ceil(totalAprobadas / FEATURE_PAGE_SIZE) - 1);

  if (prevBtn)  prevBtn.disabled  = currentPage === 0;
  if (nextBtn)  nextBtn.disabled  = currentPage >= maxPage;
  if (pageInfo) pageInfo.textContent = totalAprobadas > 0
    ? `Página ${currentPage + 1} de ${maxPage + 1}`
    : '';
}

/* ═══════════════════════════════════════════════════
   MODAL DE DETALLE
═══════════════════════════════════════════════════ */
function setupModal() {
  const overlay   = document.getElementById('anec-modal-overlay');
  const closeBtn  = document.getElementById('anec-modal-close');

  if (overlay) overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

function attachCardListeners() {
  document.querySelectorAll('[data-id]').forEach(el => {
    el.addEventListener('click', () => openModal(el.dataset.id));
  });
}

async function openModal(id) {
  const overlay  = document.getElementById('anec-modal-overlay');
  const content  = document.getElementById('anec-modal-content');
  if (!overlay || !content) return;

  // Buscar primero en vault cache, si no en Supabase
  let historia = allVaultCards.find(h => h.id === id);

  if (!historia) {
    const { data } = await supabase
      .from('anecdotas')
      .select('*')
      .eq('id', id)
      .single();
    historia = data;
  }

  if (!historia) return;

  const mediaHtml = renderMediaGallery(historia.media_urls);
  const date      = formatDate(historia.created_at);

  content.innerHTML = `
    <div class="anec-modal__header">
      <p class="anec-modal__name bebas">${escHtml(historia.nombre)}</p>
      <p class="anec-modal__meta">${date}${historia.pais ? ' · ' + escHtml(historia.pais) : ''}</p>
    </div>
    ${mediaHtml}
    <p class="anec-modal__texto">${escHtml(historia.mensaje)}</p>
  `;

  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('anec-modal--open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('anec-modal-overlay');
  if (!overlay) return;
  overlay.setAttribute('aria-hidden', 'true');
  overlay.classList.remove('anec-modal--open');
  document.body.style.overflow = '';
}

function renderMediaGallery(mediaUrls) {
  if (!mediaUrls || !Array.isArray(mediaUrls) || mediaUrls.length === 0) return '';

  const items = mediaUrls.map(url => {
    const isVideo = /\.(mp4|mov|webm|ogg)$/i.test(url);
    if (isVideo) {
      return `<video src="${escHtml(url)}" controls class="anec-modal__media" playsinline></video>`;
    }
    return `<img src="${escHtml(url)}" alt="Recuerdo" class="anec-modal__media" loading="lazy" />`;
  }).join('');

  return `<div class="anec-modal__gallery">${items}</div>`;
}

/* ═══════════════════════════════════════════════════
   UTILIDADES
═══════════════════════════════════════════════════ */
function getFirstImage(mediaUrls) {
  if (!mediaUrls || !Array.isArray(mediaUrls)) return null;
  return mediaUrls.find(u => /\.(jpg|jpeg|png|gif|webp|avif)$/i.test(u)) || null;
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

function formatDate(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  } catch { return ''; }
}

function escHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
