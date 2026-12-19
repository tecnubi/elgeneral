import './page-transition.js';
import { createClient } from '@supabase/supabase-js';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { getStoragePublicUrl, stripMarkdown } from './utils/markdownRenderer.js';
import { extractYoutubeId, getYoutubeThumbnail, escapeHtml } from './utils/discografiaData.js';
import { renderCommentsSectionHtml, initCommentsWidget } from './utils/commentsWidget.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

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

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function showToast(msg = '¡Enlace copiado al portapapeles!') {
  const toast = document.getElementById('art-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

async function loadCuriosidad() {
  const loadingEl = document.getElementById('curiosidad-loading');
  const contentEl = document.getElementById('curiosidad-loaded-content');
  const notFoundEl = document.getElementById('curiosidad-not-found');

  const urlParams = new URLSearchParams(window.location.search);
  const targetSlug = urlParams.get('slug') || urlParams.get('id');

  let activeList = [];
  let currentItem = null;

  try {
    const { data: listData, error: listErr } = await supabase
      .from('curiosidades')
      .select('*')
      .eq('status', 'activo')
      .order('published_date', { ascending: false });

    if (!listErr && listData && listData.length > 0) {
      activeList = listData;
    } else {
      activeList = [...FALLBACK_CURIOSIDADES];
    }

    if (targetSlug && targetSlug.trim() !== '') {
      currentItem =
        activeList.find(c => c.slug === targetSlug.trim() || String(c.id) === targetSlug.trim()) ||
        null;
    } else if (activeList.length > 0) {
      currentItem = activeList[0];
    }
  } catch (err) {
    console.error('Error cargando curiosidad:', err);
    activeList = [...FALLBACK_CURIOSIDADES];
    currentItem =
      activeList.find(c => c.slug === targetSlug) || activeList[0] || null;
  }

  if (!currentItem) {
    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'none';
    if (notFoundEl) notFoundEl.style.display = 'block';
    return;
  }

  const ytId = extractYoutubeId(currentItem.youtube_url || '');
  const coverImg =
    currentItem.cover_image_url && currentItem.cover_image_url.trim()
      ? getStoragePublicUrl(currentItem.cover_image_url.trim(), SUPABASE_URL)
      : ytId
        ? getYoutubeThumbnail(ytId)
        : '/blog/art01.PNG';

  // Actualizar metadatos SEO
  document.title = `${currentItem.title} | Curiosidades de El General`;
  const metaDesc = document.getElementById('meta-description');
  const cleanSummary = stripMarkdown(currentItem.description || '', 155);
  if (metaDesc) metaDesc.setAttribute('content', cleanSummary);

  const ogTitle = document.getElementById('og-title');
  if (ogTitle) ogTitle.setAttribute('content', `${currentItem.title} | El General Legacy`);

  const ogDesc = document.getElementById('og-description');
  if (ogDesc) ogDesc.setAttribute('content', cleanSummary);

  const ogImg = document.getElementById('og-image');
  if (ogImg) ogImg.setAttribute('content', coverImg);

  // Migas de pan y cabecera
  const bcTitle = document.getElementById('bc-curiosidad-title');
  if (bcTitle) bcTitle.textContent = currentItem.title;

  const titleEl = document.getElementById('curiosidad-title');
  if (titleEl) titleEl.textContent = currentItem.title;

  const sigEl = document.getElementById('curiosidad-signature');
  if (sigEl) sigEl.textContent = currentItem.signature || 'El General Legacy';

  const dateEl = document.getElementById('curiosidad-date');
  if (dateEl) dateEl.textContent = formatDate(currentItem.published_date || currentItem.created_at);

  // Reproductor de Video de YouTube
  const videoContainer = document.getElementById('curiosidad-video-container');
  if (videoContainer) {
    if (ytId) {
      videoContainer.innerHTML = `
        <iframe
          src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?rel=0"
          title="${escapeHtml(currentItem.title)}"
          style="width: 100%; height: 100%; border: 0;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      `;
    } else if (currentItem.youtube_url) {
      videoContainer.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:24px;text-align:center;">
          <img src="${escapeHtml(coverImg)}" alt="${escapeHtml(currentItem.title)}" style="max-height:70%;object-fit:contain;margin-bottom:14px;border-radius:8px;" />
          <a href="${escapeHtml(currentItem.youtube_url)}" target="_blank" rel="noopener noreferrer" class="blog-featured-btn">
            VER VIDEO EN YOUTUBE ↗
          </a>
        </div>
      `;
    }
  }

  // Descripción
  const descEl = document.getElementById('curiosidad-description');
  if (descEl) {
    const rawHtml = marked.parse(currentItem.description || '');
    descEl.innerHTML = DOMPurify.sanitize(rawHtml);
  }

  // Botones de compartir
  const currentUrl = `${window.location.origin}${window.location.pathname}?slug=${encodeURIComponent(currentItem.slug)}`;
  const shareText = `Mira esta curiosidad de El General: "${currentItem.title}"`;
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + currentUrl)}`;

  const waBtn = document.getElementById('share-wa');
  const waTopBtn = document.getElementById('share-wa-top');
  if (waBtn) waBtn.href = waUrl;
  if (waTopBtn) waTopBtn.onclick = () => window.open(waUrl, '_blank');

  const fbBtn = document.getElementById('share-fb');
  if (fbBtn) fbBtn.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;

  const copyHandler = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      showToast('¡Enlace copiado al portapapeles!');
      const copyBtnText = document.getElementById('copy-btn-text');
      if (copyBtnText) {
        copyBtnText.textContent = '¡Copiado!';
        setTimeout(() => {
          copyBtnText.textContent = 'Copiar Enlace';
        }, 2500);
      }
    } catch (_) {
      showToast('No se pudo copiar el enlace.');
    }
  };

  const copyBtn = document.getElementById('share-copy');
  const copyTopBtn = document.getElementById('share-copy-top');
  if (copyBtn) copyBtn.onclick = copyHandler;
  if (copyTopBtn) copyTopBtn.onclick = copyHandler;

  // Navegación Anterior / Siguiente
  const currentIndex = activeList.findIndex(c => c.slug === currentItem.slug);
  const prevNav = document.getElementById('curiosidad-nav-prev');
  const nextNav = document.getElementById('curiosidad-nav-next');
  const linkPrev = document.getElementById('link-prev');
  const linkNext = document.getElementById('link-next');
  const titlePrev = document.getElementById('title-prev');
  const titleNext = document.getElementById('title-next');

  if (currentIndex > 0) {
    const prevItem = activeList[currentIndex - 1];
    if (prevNav && linkPrev && titlePrev) {
      prevNav.style.display = 'block';
      linkPrev.href = `./curiosidad.html?slug=${encodeURIComponent(prevItem.slug)}`;
      titlePrev.textContent = prevItem.title;
    }
  } else if (prevNav) {
    prevNav.style.display = 'none';
  }

  if (currentIndex >= 0 && currentIndex < activeList.length - 1) {
    const nextItem = activeList[currentIndex + 1];
    if (nextNav && linkNext && titleNext) {
      nextNav.style.display = 'block';
      linkNext.href = `./curiosidad.html?slug=${encodeURIComponent(nextItem.slug)}`;
      titleNext.textContent = nextItem.title;
    }
  } else if (nextNav) {
    nextNav.style.display = 'none';
  }

  if (loadingEl) loadingEl.style.display = 'none';
  if (contentEl) contentEl.style.display = 'block';
  if (notFoundEl) notFoundEl.style.display = 'none';

  // Inicializar Comentarios Moderados para esta curiosidad
  const commentsWrapper = document.getElementById('curiosidad-comments-wrapper');
  if (commentsWrapper) {
    commentsWrapper.innerHTML = renderCommentsSectionHtml('COMENTARIOS DE LA CURIOSIDAD');
    initCommentsWidget({
      sectionType: 'curiosidad',
      itemId: currentItem.slug || String(currentItem.id),
      itemTitle: currentItem.title,
    });
  }
}

document.addEventListener('DOMContentLoaded', loadCuriosidad);

