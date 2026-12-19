/**
 * historia-page.js — Punto de entrada para historia.html
 * Carga: Sobre El General (#sobre-p1), Timeline (#historia-scroll-wrapper)
 * y las últimas curiosidades desde Supabase.
 */
import './style.css';
import './reestructuracion.css';
import './sobre.js';
import './historia.js';
import './side-panels.js';
import './avatar.js';
import './page-transition.js';
import { createClient } from '@supabase/supabase-js';
import { getStoragePublicUrl, stripMarkdown } from './utils/markdownRenderer.js';
import { extractYoutubeId, getYoutubeThumbnail, escapeHtml } from './utils/discografiaData.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';

const FALLBACK_CURIOSIDADES = [
  {
    title: 'Cómo nació el ritmo y el coro de "Muévelo" en Nueva York',
    slug: 'como-nacio-muevelo-en-nueva-york',
    youtube_url: 'https://youtu.be/21aPrkvZy-A',
    description:
      'Descubre los detalles detrás de la grabación de "Muévelo" en 1991 y cómo la fusión de dancehall panameño conquistó Latinoamérica.',
  },
  {
    title: 'El origen de "Te Ves Buena" y las primeras mezclas en vinilo',
    slug: 'origen-de-te-ves-buena-primeras-mezclas',
    youtube_url: 'https://youtu.be/wE9r2AfUIFg',
    description:
      'Antes de llegar a las grandes cadenas de televisión, este clásico comenzó sonando en fiestas comunitarias y prensajes independientes.',
  },
  {
    title: 'La historia detrás de "El Gran Pana" y su mensaje de hermandad',
    slug: 'historia-detras-de-el-gran-pana',
    youtube_url: 'https://youtu.be/ZXj4_NqRsqo',
    description:
      'Uno de los temas más recordados por sus seguidores, inspirado en las vivencias reales de amistad y lealtad de Edgardo Franco.',
  },
];

function resolveThumb(item) {
  if (item.cover_image_url && item.cover_image_url.trim()) {
    return getStoragePublicUrl(item.cover_image_url.trim(), SUPABASE_URL);
  }
  const ytId = extractYoutubeId(item.youtube_url || '');
  return ytId ? getYoutubeThumbnail(ytId) : './blog/art01.PNG';
}

async function loadLatestCuriosidades() {
  const grid = document.getElementById('historia-curiosidades-grid');
  if (!grid) return;

  let items = [];
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);
    const { data, error } = await supabase
      .from('curiosidades')
      .select('title, slug, cover_image_url, youtube_url, description, published_date, created_at')
      .eq('status', 'activo')
      .order('published_date', { ascending: false })
      .limit(3);

    if (!error && data && data.length > 0) {
      items = data;
    } else {
      items = FALLBACK_CURIOSIDADES;
    }
  } catch {
    items = FALLBACK_CURIOSIDADES;
  }

  grid.innerHTML = items
    .map((item) => {
      const thumb = resolveThumb(item);
      const excerpt = stripMarkdown(item.description || '').slice(0, 125);
      const href = item.slug ? `./curiosidad.html?slug=${encodeURIComponent(item.slug)}` : './curiosidades.html';
      return `
        <a href="${href}" class="historia-curiosidad-card">
          <img src="${escapeHtml(thumb)}" alt="${escapeHtml(item.title)}" class="historia-curiosidad-card__img" loading="lazy" />
          <div class="historia-curiosidad-card__body">
            <h3 class="historia-curiosidad-card__title">${escapeHtml(item.title)}</h3>
            <p class="historia-curiosidad-card__text">${escapeHtml(excerpt)}...</p>
          </div>
        </a>
      `;
    })
    .join('');
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', loadLatestCuriosidades)
  : loadLatestCuriosidades();
