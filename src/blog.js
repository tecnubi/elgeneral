import './page-transition.js';
import { createClient } from '@supabase/supabase-js';
import { getStoragePublicUrl, stripMarkdown } from './utils/markdownRenderer.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

const ITEMS_PER_PAGE = 6;

// Estado de la página
let allArticles = [];
let filteredArticles = [];
let featuredArticle = null;
let currentPage = 1;
let currentCategory = 'all';
let currentSort = 'recent';
let searchQuery = '';

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ─────────────────────────────────────────────────────────────
   RENDERIZAR ARTÍCULO DESTACADO (FEATURED POST)
───────────────────────────────────────────────────────────── */
function renderFeatured(art) {
  const container = document.getElementById('blog-featured-container');
  if (!container) return;

  if (!art) {
    container.style.display = 'none';
    return;
  }
  container.style.display = 'block';

  const imageSrc = getStoragePublicUrl(art.main_image_url || '/blog/art01.PNG', SUPABASE_URL);
  const dateStr = formatDate(art.published_date || art.created_at);
  const articleUrl = `./articulo.html?slug=${encodeURIComponent(art.slug)}`;
  const excerptText = art.excerpt || stripMarkdown(art.content, 180);

  container.innerHTML = `
    <div class="blog-featured-card">
      <div class="blog-featured-image-col">
        <a href="${articleUrl}" class="blog-featured-img-wrap" aria-label="Leer ${art.title}">
          <img src="${imageSrc}" alt="${art.title}" class="blog-featured-img" onerror="this.onerror=null;this.src='/blog/art01.PNG';" />
          <div class="blog-featured-overlay-badge">
            <span class="blog-featured-star">★</span> ARTÍCULO DESTACADO
          </div>
        </a>
      </div>
      <div class="blog-featured-content-col">
        <div class="blog-featured-meta">
          <span class="blog-card__badge">${art.category || 'Destacado'}</span>
          <span class="blog-card__date">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${dateStr}
          </span>
        </div>
        <h2 class="blog-featured-title lusitana">
          <a href="${articleUrl}">${art.title}</a>
        </h2>
        <p class="blog-featured-excerpt roboto-regular">${excerptText}</p>
        <div class="blog-featured-action">
          <a href="${articleUrl}" class="blog-featured-btn">
            LEER ARTÍCULO DESTACADO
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
   RENDERIZAR GRID DE ARTÍCULOS Y PAGINACIÓN
───────────────────────────────────────────────────────────── */
function renderGrid() {
  const grid = document.getElementById('blog-main-grid');
  const emptyState = document.getElementById('blog-empty-state');
  const pagination = document.getElementById('blog-pagination');
  const resultsMeta = document.getElementById('blog-results-meta');
  const pageInfo = document.getElementById('blog-page-info');
  const prevBtn = document.getElementById('blog-page-prev');
  const nextBtn = document.getElementById('blog-page-next');

  if (!grid) return;

  const total = filteredArticles.length;

  if (resultsMeta) {
    if (searchQuery || currentCategory !== 'all') {
      resultsMeta.textContent = `Mostrando ${total} ${total === 1 ? 'resultado' : 'resultados'}`;
    } else {
      resultsMeta.textContent = `Explora ${total} ${total === 1 ? 'publicación' : 'publicaciones'}`;
    }
  }

  if (total === 0) {
    grid.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (pagination) pagination.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  // Paginación
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx = startIdx + ITEMS_PER_PAGE;
  const pageItems = filteredArticles.slice(startIdx, endIdx);

  grid.innerHTML = pageItems.map((art) => {
    const imageSrc = getStoragePublicUrl(art.main_image_url || '/blog/art01.PNG', SUPABASE_URL);
    const dateStr = formatDate(art.published_date || art.created_at);
    const articleUrl = `./articulo.html?slug=${encodeURIComponent(art.slug)}`;
    const excerptText = art.excerpt || stripMarkdown(art.content, 140);

    return `
      <article class="blog-card" data-slug="${art.slug}">
        <a href="${articleUrl}" class="blog-card__thumb-link" aria-label="Leer ${art.title}">
          <div class="blog-card__thumb-wrap">
            <img src="${imageSrc}" alt="${art.title}" class="blog-card__img" loading="lazy" onerror="this.onerror=null;this.src='/blog/art01.PNG';" />
            <span class="blog-card__badge">${art.category || 'Noticias'}</span>
          </div>
        </a>
        <div class="blog-card__body">
          <div class="blog-card__meta">
            <span class="blog-card__date">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${dateStr}
            </span>
          </div>
          <h3 class="blog-card__title">
            <a href="${articleUrl}">${art.title}</a>
          </h3>
          <p class="blog-card__excerpt">${excerptText}</p>
          <a href="${articleUrl}" class="blog-card__link">
            Leer artículo <span class="blog-card__arrow">→</span>
          </a>
        </div>
      </article>
    `;
  }).join('');

  if (pagination) {
    if (totalPages > 1) {
      pagination.style.display = 'flex';
      if (pageInfo) pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
      if (prevBtn) prevBtn.disabled = currentPage === 1;
      if (nextBtn) nextBtn.disabled = currentPage === totalPages;
    } else {
      pagination.style.display = 'none';
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   APLICAR FILTROS Y ORDENAMIENTO
───────────────────────────────────────────────────────────── */
function applyFilters() {
  let list = allArticles.filter((art) => {
    // Si es el artículo destacado y no hay búsqueda ni filtro activo, lo excluimos de la cuadrícula si hay más artículos
    if (!searchQuery && currentCategory === 'all' && featuredArticle && art.id === featuredArticle.id && allArticles.length > 1) {
      return false;
    }
    return true;
  });

  // Filtro por categoría
  if (currentCategory !== 'all') {
    list = list.filter((art) => (art.category || '').toLowerCase() === currentCategory.toLowerCase());
  }

  // Filtro por búsqueda
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter((art) => {
      const matchTitle = (art.title || '').toLowerCase().includes(q);
      const matchExcerpt = (art.excerpt || '').toLowerCase().includes(q);
      const matchContent = (art.content || '').toLowerCase().includes(q);
      const matchCat = (art.category || '').toLowerCase().includes(q);
      return matchTitle || matchExcerpt || matchContent || matchCat;
    });
  }

  // Ordenamiento
  list.sort((a, b) => {
    if (currentSort === 'recent') {
      return new Date(b.published_date || b.created_at) - new Date(a.published_date || a.created_at);
    }
    if (currentSort === 'oldest') {
      return new Date(a.published_date || a.created_at) - new Date(b.published_date || b.created_at);
    }
    if (currentSort === 'alpha') {
      return (a.title || '').localeCompare(b.title || '');
    }
    return 0;
  });

  filteredArticles = list;
  currentPage = 1;
  renderGrid();
}

/* ─────────────────────────────────────────────────────────────
   CARGA DE DATOS DESDE SUPABASE
───────────────────────────────────────────────────────────── */
async function loadBlogData() {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('status', 'activo')
      .order('published_date', { ascending: false });

    if (error) throw error;

    allArticles = data || [];

    // Determinar artículo destacado (el que tenga is_featured = true, o el más reciente)
    featuredArticle = allArticles.find((a) => a.is_featured) || allArticles[0] || null;

    renderFeatured(featuredArticle);
    applyFilters();
  } catch (err) {
    console.error('Error cargando artículos de Supabase en blog.js:', err);
    allArticles = [];
    featuredArticle = null;
    renderFeatured(null);
    renderGrid();
  }
}

/* ─────────────────────────────────────────────────────────────
   EVENT LISTENERS Y CONTROLES UI
───────────────────────────────────────────────────────────── */
function initEvents() {
  const searchInput = document.getElementById('blog-search-input');
  const searchClear = document.getElementById('blog-search-clear');
  const sortSelect = document.getElementById('blog-sort-select');
  const pillsContainer = document.getElementById('blog-category-pills');
  const resetFiltersBtn = document.getElementById('blog-reset-filters-btn');
  const prevBtn = document.getElementById('blog-page-prev');
  const nextBtn = document.getElementById('blog-page-next');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      if (searchClear) {
        searchClear.style.display = searchQuery ? 'block' : 'none';
      }
      applyFilters();
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      searchQuery = '';
      searchClear.style.display = 'none';
      applyFilters();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFilters();
    });
  }

  if (pillsContainer) {
    pillsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.blog-pill');
      if (!btn) return;

      pillsContainer.querySelectorAll('.blog-pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');

      currentCategory = btn.dataset.category || 'all';
      applyFilters();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      searchQuery = '';
      if (searchClear) searchClear.style.display = 'none';

      currentCategory = 'all';
      if (pillsContainer) {
        pillsContainer.querySelectorAll('.blog-pill').forEach((p) => {
          p.classList.toggle('active', p.dataset.category === 'all');
        });
      }

      applyFilters();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderGrid();
        window.scrollTo({ top: document.querySelector('.blog-toolbar-section')?.offsetTop || 0, behavior: 'smooth' });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(filteredArticles.length / ITEMS_PER_PAGE);
      if (currentPage < totalPages) {
        currentPage++;
        renderGrid();
        window.scrollTo({ top: document.querySelector('.blog-toolbar-section')?.offsetTop || 0, behavior: 'smooth' });
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  loadBlogData();
});
