import './page-transition.js';
import { createClient } from '@supabase/supabase-js';
import { renderMarkdownWithMedia, stripMarkdown, getStoragePublicUrl } from './utils/markdownRenderer.js';
import { renderCommentsSectionHtml, initCommentsWidget } from './utils/commentsWidget.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

function calculateReadingTime(text) {
  if (!text) return '2 min de lectura';
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `⏱️ ${minutes} min de lectura`;
}

function showToast(msg = '¡Enlace copiado al portapapeles!') {
  const toast = document.getElementById('art-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateCanonicalUrl(url) {
  let link = document.querySelector("link[rel='canonical']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
}

async function loadArticle() {
  const loadingEl = document.getElementById('art-loading');
  const contentEl = document.getElementById('art-loaded-content');
  const notFoundEl = document.getElementById('art-not-found');

  const urlParams = new URLSearchParams(window.location.search);
  const targetSlug = urlParams.get('slug');

  let activeArticles = [];
  let currentArticle = null;
  let articleMediaList = [];

  try {
    // 1. Obtener lista de todos los artículos activos para la navegación anterior / siguiente
    const { data: listData, error: listErr } = await supabase
      .from('articles')
      .select('id, title, slug, published_date, main_image_url')
      .eq('status', 'activo')
      .order('published_date', { ascending: false });

    if (!listErr && listData) {
      activeArticles = listData;
    }

    // 2. Obtener el artículo actual
    if (targetSlug && targetSlug.trim() !== '') {
      const { data: singleData, error: singleErr } = await supabase
        .from('articles')
        .select('*')
        .eq('slug', targetSlug.trim())
        .eq('status', 'activo')
        .maybeSingle();

      if (!singleErr && singleData) {
        currentArticle = singleData;
      }
    } else if (activeArticles.length > 0) {
      // Si no se proporcionó slug, abrir el artículo activo más reciente
      const { data: latestData } = await supabase
        .from('articles')
        .select('*')
        .eq('id', activeArticles[0].id)
        .maybeSingle();

      if (latestData) {
        currentArticle = latestData;
      }
    }

    // 3. Consultar recursos multimedia en public.article_media si existe el artículo
    if (currentArticle?.id) {
      const { data: mediaData, error: mediaErr } = await supabase
        .from('article_media')
        .select('*')
        .eq('article_id', currentArticle.id);

      if (!mediaErr && mediaData) {
        articleMediaList = mediaData;
      }
    }
  } catch (err) {
    console.error('Error al consultar Supabase en articulo.js:', err);
  }

  // Si no se encontró el artículo activo, mostrar estado 404
  if (!currentArticle) {
    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'none';
    if (notFoundEl) notFoundEl.style.display = 'block';
    return;
  }

  // 4. Metadatos SEO y Open Graph dinámicos
  const pageTitle = `${currentArticle.title} | El General Legacy`;
  document.title = pageTitle;

  const cleanDescription = currentArticle.excerpt || stripMarkdown(currentArticle.content, 150);
  const currentUrl = window.location.href;
  const canonicalUrl = `${window.location.origin}${window.location.pathname}?slug=${encodeURIComponent(currentArticle.slug)}`;
  updateCanonicalUrl(canonicalUrl);

  const metaDesc = document.getElementById('meta-description');
  if (metaDesc) metaDesc.content = cleanDescription;

  const ogTitle = document.getElementById('og-title');
  if (ogTitle) ogTitle.content = pageTitle;

  const ogDesc = document.getElementById('og-description');
  if (ogDesc) ogDesc.content = cleanDescription;

  const ogImage = document.getElementById('og-image');
  const mainImgUrl = getStoragePublicUrl(currentArticle.main_image_url || '/blog/art01.PNG', SUPABASE_URL);
  if (ogImage) ogImage.content = mainImgUrl;

  // 5. Inyectar datos en la interfaz
  const bcTitle = document.getElementById('bc-article-title');
  if (bcTitle) bcTitle.textContent = currentArticle.title;

  const catEl = document.getElementById('art-category');
  if (catEl) catEl.textContent = currentArticle.category || 'Legado';

  const readTimeEl = document.getElementById('art-read-time');
  if (readTimeEl) readTimeEl.textContent = calculateReadingTime(currentArticle.content);

  const titleEl = document.getElementById('art-title');
  if (titleEl) titleEl.textContent = currentArticle.title;

  // Bajada editorial / Descripción
  const leadDescEl = document.getElementById('art-lead-description');
  if (leadDescEl) {
    if (currentArticle.description && currentArticle.description.trim()) {
      leadDescEl.textContent = currentArticle.description.trim();
      leadDescEl.style.display = 'block';
    } else {
      leadDescEl.style.display = 'none';
    }
  }

  const authorEl = document.getElementById('art-author');
  if (authorEl) authorEl.textContent = currentArticle.author || 'Redacción / Equipo El Legado';

  const dateEl = document.getElementById('art-date');
  if (dateEl) dateEl.textContent = formatDate(currentArticle.published_date || currentArticle.created_at);

  // Imagen principal y pie de foto
  const imgEl = document.getElementById('art-main-img');
  if (imgEl) {
    imgEl.src = mainImgUrl;
    imgEl.alt = currentArticle.title;
    imgEl.onerror = () => { imgEl.src = '/blog/art01.PNG'; };
  }

  const captionEl = document.getElementById('art-caption');
  const sourceText = currentArticle.sources || currentArticle.media_gallery?.[0]?.text || '';
  if (captionEl) {
    captionEl.textContent = sourceText
      ? `📸 ${sourceText}`
      : `Foto oficial de archivo — El General Legacy`;
  }

  // 6. Renderizado Markdown seguro con recursos multimedia insertados
  const bodyEl = document.getElementById('art-body');
  if (bodyEl) {
    bodyEl.innerHTML = renderMarkdownWithMedia(currentArticle.content, articleMediaList, SUPABASE_URL);
  }

  // 7. Caja de fuentes y referencias
  const sourcesBoxEl = document.getElementById('art-sources-box');
  const sourcesTextEl = document.getElementById('art-sources-text');
  if (sourcesBoxEl && sourcesTextEl) {
    if (sourceText) {
      sourcesTextEl.textContent = sourceText;
      sourcesBoxEl.style.display = 'block';
    } else {
      sourcesBoxEl.style.display = 'none';
    }
  }

  // 8. Enlaces de compartir
  const shareText = `Lee "${currentArticle.title}" en el sitio oficial de El General Legacy:`;
  const waBtn = document.getElementById('share-wa');
  const waTopBtn = document.getElementById('share-wa-top');
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + currentUrl)}`;
  if (waBtn) waBtn.href = waUrl;
  if (waTopBtn) waTopBtn.onclick = () => window.open(waUrl, '_blank');

  const fbBtn = document.getElementById('share-fb');
  if (fbBtn) fbBtn.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;

  const copyHandler = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(currentUrl);
      } else {
        const temp = document.createElement('input');
        temp.value = currentUrl;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast('¡Enlace copiado al portapapeles!');
      const copyBtnText = document.getElementById('copy-btn-text');
      if (copyBtnText) {
        copyBtnText.textContent = '¡Copiado!';
        setTimeout(() => { copyBtnText.textContent = 'Copiar Enlace'; }, 2500);
      }
    } catch {
      showToast('No se pudo copiar el enlace.');
    }
  };

  const copyBtn = document.getElementById('share-copy');
  if (copyBtn) copyBtn.onclick = copyHandler;

  const copyTopBtn = document.getElementById('share-copy-top');
  if (copyTopBtn) copyTopBtn.onclick = copyHandler;

  // 9. Navegación Anterior / Siguiente entre los artículos activos reales de Supabase
  const currentIndex = activeArticles.findIndex((a) => a.slug === currentArticle.slug);
  const prevNav = document.getElementById('art-nav-prev');
  const nextNav = document.getElementById('art-nav-next');
  const linkPrev = document.getElementById('link-prev');
  const linkNext = document.getElementById('link-next');
  const titlePrev = document.getElementById('title-prev');
  const titleNext = document.getElementById('title-next');

  if (currentIndex > 0) {
    const prevArticle = activeArticles[currentIndex - 1];
    if (prevNav && linkPrev && titlePrev) {
      prevNav.style.display = 'block';
      linkPrev.href = `./articulo.html?slug=${encodeURIComponent(prevArticle.slug)}`;
      titlePrev.textContent = prevArticle.title;
    }
  } else if (prevNav) {
    prevNav.style.display = 'none';
  }

  if (currentIndex >= 0 && currentIndex < activeArticles.length - 1) {
    const nextArticle = activeArticles[currentIndex + 1];
    if (nextNav && linkNext && titleNext) {
      nextNav.style.display = 'block';
      linkNext.href = `./articulo.html?slug=${encodeURIComponent(nextArticle.slug)}`;
      titleNext.textContent = nextArticle.title;
    }
  } else if (nextNav) {
    nextNav.style.display = 'none';
  }

  // Mostrar contenido y ocultar indicador de carga
  if (loadingEl) loadingEl.style.display = 'none';
  if (contentEl) contentEl.style.display = 'block';
  if (notFoundEl) notFoundEl.style.display = 'none';

  // 10. Inicializar sección de comentarios moderados para este artículo
  const commentsWrapper = document.getElementById('art-comments-wrapper');
  if (commentsWrapper) {
    commentsWrapper.innerHTML = renderCommentsSectionHtml('COMENTARIOS DEL ARTÍCULO');
    initCommentsWidget({
      sectionType: 'articulo',
      itemId: currentArticle.slug || String(currentArticle.id),
      itemTitle: currentArticle.title,
    });
  }
}

document.addEventListener('DOMContentLoaded', loadArticle);
