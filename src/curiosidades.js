import './page-transition.js';
import { initHeroParallax } from './utils/heroParallax.js';
import { createClient } from '@supabase/supabase-js';
import { getStoragePublicUrl, stripMarkdown } from './utils/markdownRenderer.js';
import { extractYoutubeId, getYoutubeThumbnail, escapeHtml } from './utils/discografiaData.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

const ITEMS_PER_PAGE = 6;

// Curiosidades de respaldo por si aún no se han cargado registros en Supabase
const FALLBACK_CURIOSIDADES = [
  {
    id: 'fallback-1',
    title: 'Cómo nació el ritmo y el coro de "Muévelo" en Nueva York',
    slug: 'como-nacio-muevelo-en-nueva-york',
    published_date: '2026-10-15T12:00:00Z',
    cover_image_url: '',
    youtube_url: 'https://youtu.be/21aPrkvZy-A',
    description:
      'Descubre los detalles detrás de la grabación de "Muévelo" en 1991 y cómo la fusión de dancehall panameño conquistó las emisoras de Estados Unidos y toda Latinoamérica.',
    signature: 'Equipo El Legado',
    status: 'activo',
    is_featured: true,
  },
  {
    id: 'fallback-2',
    title: 'El origen de "Te Ves Buena" y las primeras mezclas en vinilo',
    slug: 'origen-de-te-ves-buena-primeras-mezclas',
    published_date: '2026-10-10T12:00:00Z',
    cover_image_url: '',
    youtube_url: 'https://youtu.be/wE9r2AfUIFg',
    description:
      'Antes de llegar a las grandes cadenas de televisión, este clásico comenzó sonando en fiestas comunitarias y prensajes independientes que abrieron camino al género urbano en español.',
    signature: 'Archivo Oficial El General',
    status: 'activo',
    is_featured: false,
  },
  {
    id: 'fallback-3',
    title: 'La historia detrás de "El Gran Pana" y su mensaje de hermandad',
    slug: 'historia-detras-de-el-gran-pana',
    published_date: '2026-10-05T12:00:00Z',
    cover_image_url: '',
    youtube_url: 'https://youtu.be/ZXj4_NqRsqo',
    description:
      'Uno de los temas más recordados por sus seguidores, inspirado en las vivencias reales de amistad y lealtad durante los primeros años de carrera de Edgardo Franco.',
    signature: 'Equipo El Legado',
    status: 'activo',
    is_featured: false,
  },
];

let allCuriosidades = [];
let filteredCuriosidades = [];
let featuredCuriosidad = null;
let currentPage = 1;
let currentSort = 'recent';
let searchQuery = '';

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function resolveCoverImage(item) {
  if (item.cover_image_url && item.cover_image_url.trim()) {
    return getStoragePublicUrl(item.cover_image_url.trim(), SUPABASE_URL);
  }
  const ytId = extractYoutubeId(item.youtube_url || '');
  if (ytId) {
    return getYoutubeThumbnail(ytId);
  }
  return '/blog/art01.PNG';
}

/* ─────────────────────────────────────────────────────────────
   RENDERIZAR CURIOSIDAD DESTACADA (FEATURED)
───────────────────────────────────────────────────────────── */
function renderFeatured(item) {
  const container = document.getElementById('curiosidades-featured-container');
  if (!container) return;

  if (!item) {
    container.style.display = 'none';
    return;
  }
  container.style.display = 'block';

  const imageSrc = resolveCoverImage(item);
  const dateStr = formatDate(item.published_date || item.created_at);
  const detailUrl = `./curiosidad.html?slug=${encodeURIComponent(item.slug)}`;
  const excerptText = stripMarkdown(item.description || '', 200);
  const signature = item.signature || 'El General Legacy';

  container.innerHTML = `
    <div class="blog-featured-card">
      <div class="blog-featured-image-col">
        <a href="${detailUrl}" class="blog-featured-img-wrap" aria-label="Ver ${escapeHtml(item.title)}" style="position: relative;">
          <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(item.title)}" class="blog-featured-img" onerror="this.onerror=null;this.src='/blog/art01.PNG';" />
          <div class="disco-video-play-badge" style="pointer-events: none;">
            <img src="./discografia/iconos/play.svg" alt="Video" style="width: 56px; height: 56px;" />
          </div>
          <div class="blog-featured-overlay-badge">
            <span class="blog-featured-star">★</span> CURIOSIDAD DESTACADA
          </div>
        </a>
      </div>
      <div class="blog-featured-content-col">
        <div class="blog-featured-meta">
          <span class="blog-card__badge">🎬 ${escapeHtml(signature)}</span>
          <span class="blog-card__date">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${escapeHtml(dateStr)}
          </span>
        </div>
        <h2 class="blog-featured-title lusitana">
          <a href="${detailUrl}">${escapeHtml(item.title)}</a>
        </h2>
        <p class="blog-featured-excerpt roboto-regular">${escapeHtml(excerptText)}</p>
        <div class="blog-featured-action">
          <a href="${detailUrl}" class="blog-featured-btn">
            VER VIDEO Y CURIOSIDAD
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────────────────
   RENDERIZAR GRID DE CURIOSIDADES Y PAGINACIÓN
───────────────────────────────────────────────────────────── */
function renderGrid() {
  const grid = document.getElementById('curiosidades-main-grid');
  const emptyState = document.getElementById('curiosidades-empty-state');
  const pagination = document.getElementById('curiosidades-pagination');
  const resultsMeta = document.getElementById('curiosidades-results-meta');
  const pageInfo = document.getElementById('curiosidades-page-info');
  const prevBtn = document.getElementById('curiosidades-page-prev');
  const nextBtn = document.getElementById('curiosidades-page-next');

  if (!grid) return;

  const total = filteredCuriosidades.length;

  if (resultsMeta) {
    if (searchQuery) {
      resultsMeta.textContent = `Mostrando ${total} ${total === 1 ? 'curiosidad encontrada' : 'curiosidades encontradas'}`;
    } else {
      resultsMeta.textContent = `Explora ${total} ${total === 1 ? 'curiosidad en video' : 'curiosidades en video'}`;
    }
  }

  if (total === 0) {
    grid.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (pagination) pagination.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx = startIdx + ITEMS_PER_PAGE;
  const pageItems = filteredCuriosidades.slice(startIdx, endIdx);

  grid.innerHTML = pageItems
    .map(item => {
      const imageSrc = resolveCoverImage(item);
      const dateStr = formatDate(item.published_date || item.created_at);
      const detailUrl = `./curiosidad.html?slug=${encodeURIComponent(item.slug)}`;
      const excerptText = stripMarkdown(item.description || '', 140);
      const signature = item.signature || 'El General Legacy';

      return `
        <article class="blog-card">
          <a href="${detailUrl}" class="blog-card__img-wrap" aria-label="Ver ${escapeHtml(item.title)}" style="position: relative;">
            <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(item.title)}" class="blog-card__img" loading="lazy" onerror="this.onerror=null;this.src='/blog/art01.PNG';" />
            <div class="disco-video-play-badge" style="pointer-events: none;">
              <img src="./discografia/iconos/play.svg" alt="Play" style="width: 44px; height: 44px;" />
            </div>
            <span class="blog-card__badge">🎬 Video</span>
          </a>
          <div class="blog-card__body">
            <div class="blog-card__meta">
              <span class="blog-card__date">${escapeHtml(dateStr)}</span>
              <span class="blog-card__author">✍️ ${escapeHtml(signature)}</span>
            </div>
            <h3 class="blog-card__title lusitana">
              <a href="${detailUrl}">${escapeHtml(item.title)}</a>
            </h3>
            <p class="blog-card__excerpt roboto-regular">${escapeHtml(excerptText)}</p>
            <a href="${detailUrl}" class="blog-card__link">
              Ver curiosidad <span class="arrow">→</span>
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  if (pagination) {
    if (totalPages > 1) {
      pagination.style.display = 'flex';
      if (pageInfo) pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    } else {
      pagination.style.display = 'none';
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   FILTRADO Y ORDENAMIENTO
───────────────────────────────────────────────────────────── */
function applyFilters() {
  const q = searchQuery.toLowerCase().trim();

  filteredCuriosidades = allCuriosidades.filter(item => {
    if (!q) return true;
    const inTitle = (item.title || '').toLowerCase().includes(q);
    const inDesc = (item.description || '').toLowerCase().includes(q);
    const inSig = (item.signature || '').toLowerCase().includes(q);
    return inTitle || inDesc || inSig;
  });

  filteredCuriosidades.sort((a, b) => {
    if (currentSort === 'recent') {
      return new Date(b.published_date || b.created_at) - new Date(a.published_date || a.created_at);
    } else if (currentSort === 'oldest') {
      return new Date(a.published_date || a.created_at) - new Date(b.published_date || b.created_at);
    } else if (currentSort === 'alpha') {
      return (a.title || '').localeCompare(b.title || '', 'es');
    }
    return 0;
  });

  renderGrid();
}

/* ─────────────────────────────────────────────────────────────
   CARGAR DATOS DESDE SUPABASE
───────────────────────────────────────────────────────────── */
async function initCuriosidadesPage() {
  try {
    const { data, error } = await supabase
      .from('curiosidades')
      .select('id, title, slug, published_date, cover_image_url, youtube_url, description, signature, status, is_featured, created_at')
      .eq('status', 'activo')
      .order('published_date', { ascending: false });

    if (error || !data || data.length === 0) {
      allCuriosidades = [...FALLBACK_CURIOSIDADES];
    } else {
      allCuriosidades = data;
    }
  } catch (err) {
    console.warn('Usando datos de respaldo en curiosidades.js:', err);
    allCuriosidades = [...FALLBACK_CURIOSIDADES];
  }

  featuredCuriosidad = allCuriosidades.find(c => c.is_featured) || allCuriosidades[0] || null;
  renderFeatured(featuredCuriosidad);
  applyFilters();
  setupEventListeners();
}

function setupEventListeners() {
  const searchInput = document.getElementById('curiosidades-search-input');
  const clearBtn = document.getElementById('curiosidades-search-clear');
  const sortSelect = document.getElementById('curiosidades-sort-select');
  const resetBtn = document.getElementById('curiosidades-reset-filters-btn');
  const prevBtn = document.getElementById('curiosidades-page-prev');
  const nextBtn = document.getElementById('curiosidades-page-next');

  if (searchInput) {
    searchInput.addEventListener('input', e => {
      searchQuery = e.target.value;
      if (clearBtn) clearBtn.style.display = searchQuery ? 'block' : 'none';
      currentPage = 1;
      applyFilters();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      clearBtn.style.display = 'none';
      currentPage = 1;
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', e => {
      currentSort = e.target.value;
      currentPage = 1;
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchQuery = '';
      currentSort = 'recent';
      currentPage = 1;
      if (searchInput) searchInput.value = '';
      if (clearBtn) clearBtn.style.display = 'none';
      if (sortSelect) sortSelect.value = 'recent';
      applyFilters();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderGrid();
        window.scrollTo({ top: 380, behavior: 'smooth' });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(filteredCuriosidades.length / ITEMS_PER_PAGE);
      if (currentPage < totalPages) {
        currentPage++;
        renderGrid();
        window.scrollTo({ top: 380, behavior: 'smooth' });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroParallax();
  initCuriosidadesPage();
});

