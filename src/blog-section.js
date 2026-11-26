import { createClient } from '@supabase/supabase-js';
import { getStoragePublicUrl, stripMarkdown } from './utils/markdownRenderer.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  return date.toLocaleDateString('es-ES', options);
}

function renderCard(art) {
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
}

export async function initBlogSection() {
  const container = document.getElementById('blog-cards-grid');
  if (!container) return;

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('id, title, slug, excerpt, content, main_image_url, category, published_date, created_at')
      .eq('status', 'activo')
      .order('published_date', { ascending: false })
      .limit(4);

    if (error) throw error;

    if (data && data.length > 0) {
      container.innerHTML = data.map(renderCard).join('');
    } else {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: #888;">
          <p>No hay artículos publicados en este momento.</p>
        </div>
      `;
    }
  } catch (err) {
    console.error('Error cargando noticias de Supabase:', err);
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: #888;">
        <p>No se pudieron cargar las noticias en este momento. Por favor intenta más tarde.</p>
      </div>
    `;
  }
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBlogSection);
} else {
  initBlogSection();
}
