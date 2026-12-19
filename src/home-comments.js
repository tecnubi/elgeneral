/**
 * home-comments.js — Sección "Comentarios de Seguidores" en index.html
 * Muestra los últimos comentarios aprobados de todas las secciones con su enlace
 * correspondiente y permite enviar nuevos comentarios de tipo 'general'.
 */

import './home-comments.css';
import { createClient } from '@supabase/supabase-js';
import { escapeHtml, showDiscografiaToast } from './utils/discografiaData.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

const SECTION_META = {
  curiosidad: { label: 'Curiosidad', icon: '🎬' },
  articulo: { label: 'Artículo', icon: '📰' },
  disco: { label: 'Disco', icon: '💿' },
  galeria: { label: 'Galería', icon: '🖼️' },
  cancion: { label: 'Canción', icon: '🎵' },
  archivo: { label: 'Archivo', icon: '🏛️' },
  general: { label: 'General', icon: '💬' },
};

function formatDate(isoStr) {
  if (!isoStr) return '';
  try {
    return new Date(isoStr).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (_) {
    return '';
  }
}

function buildCommentHref(comment) {
  const type = comment.section_type || 'general';
  const itemId = comment.item_id || '';

  switch (type) {
    case 'curiosidad':
      return itemId ? `./curiosidad.html?slug=${encodeURIComponent(itemId)}` : './curiosidades.html';
    case 'articulo':
      return itemId ? `./articulo.html?slug=${encodeURIComponent(itemId)}` : './blog.html';
    case 'disco':
      return itemId ? `./disco.html?id=${encodeURIComponent(itemId)}` : './discografia.html';
    case 'cancion': {
      if (itemId.includes('__')) {
        const [discoId, trackId] = itemId.split('__');
        return `./cancion.html?disco=${encodeURIComponent(discoId)}&id=${encodeURIComponent(trackId)}`;
      }
      return itemId ? `./cancion.html?id=${encodeURIComponent(itemId)}` : './discografia.html';
    }
    case 'galeria':
      return './galeria.html#galeria-comments-wrapper';
    case 'archivo':
      return './archivo.html';
    case 'general':
    default:
      return '#home-comments-form';
  }
}

async function initHomeComments() {
  const listEl = document.getElementById('home-comments-list');
  const formEl = document.getElementById('home-comment-form');
  const authorInput = document.getElementById('home-comment-author');
  const emailInput = document.getElementById('home-comment-email');
  const textInput = document.getElementById('home-comment-text');
  const submitBtn = document.getElementById('home-comment-submit-btn');
  const submitLabel = submitBtn?.querySelector('.home-comment-submit-label');
  const pendingBanner = document.getElementById('home-comment-pending-banner');
  const charCountEl = document.getElementById('home-comment-char-count');

  if (!listEl || !formEl) return;

  if (textInput && charCountEl) {
    const updateCharCount = () => {
      charCountEl.textContent = `${textInput.value.length} / 1000`;
    };
    textInput.addEventListener('input', updateCharCount);
    updateCharCount();
  }

  async function loadLatestComments() {
    try {
      const { data, error } = await supabase
        .from('archivo_comments')
        .select('id, section_type, item_id, item_title, author_name, comment_text, created_at')
        .eq('status', 'aprobado')
        .order('created_at', { ascending: false })
        .limit(12);

      if (error) throw error;

      const comments = Array.isArray(data) ? data : [];
      if (comments.length === 0) {
        listEl.innerHTML = `
          <div class="home-comments-empty">
            Aún no hay comentarios publicados. ¡Sé el primero en dejar tu mensaje abajo!
          </div>
        `;
        return;
      }

      listEl.innerHTML = comments
        .map((c) => {
          const meta = SECTION_META[c.section_type] || SECTION_META.general;
          const href = buildCommentHref(c);
          const linkText = c.item_title
            ? `${meta.label}: ${c.item_title}`
            : meta.label;

          const initial = (c.author_name || 'E').trim().charAt(0).toUpperCase();

          return `
            <article class="home-comment-card">
              <div>
                <div class="home-comment-card-top">
                  <div class="home-comment-author-wrap">
                    <span class="home-comment-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
                    <span class="home-comment-author">${escapeHtml(c.author_name)}</span>
                  </div>
                  <span class="home-comment-date">${escapeHtml(formatDate(c.created_at))}</span>
                </div>
                <p class="home-comment-body">${escapeHtml(c.comment_text)}</p>
              </div>
              <a href="${href}" class="home-comment-link" title="${escapeHtml(linkText)}">
                <span>${meta.icon}</span>
                <span class="home-comment-link-label">${escapeHtml(linkText)}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </article>
          `;
        })
        .join('');
    } catch (_) {
      listEl.innerHTML = `
        <div class="home-comments-empty">
          Aún no hay comentarios publicados. ¡Sé el primero en dejar tu mensaje abajo!
        </div>
      `;
    }
  }

  await loadLatestComments();

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const author = (authorInput?.value || '').trim();
    const email = (emailInput?.value || '').trim();
    const message = (textInput?.value || '').trim();

    if (author.length < 2) {
      showDiscografiaToast('Por favor ingresa tu nombre (mínimo 2 caracteres)');
      authorInput?.focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showDiscografiaToast('Por favor ingresa un correo electrónico válido o déjalo vacío');
      emailInput?.focus();
      return;
    }
    if (message.length < 3) {
      showDiscografiaToast('Por favor escribe un comentario más completo');
      textInput?.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'ENVIANDO...';
      else submitBtn.textContent = 'ENVIANDO...';
    }

    try {
      const { error } = await supabase.from('archivo_comments').insert([
        {
          section_type: 'general',
          item_id: 'general-home',
          item_title: 'Comentarios de Seguidores',
          author_name: author,
          author_email: email || null,
          comment_text: message,
          status: 'pendiente',
        },
      ]);

      if (error) throw error;

      if (textInput) {
        textInput.value = '';
        if (charCountEl) charCountEl.textContent = '0 / 1000';
      }
      if (emailInput) emailInput.value = '';
      if (pendingBanner) {
        pendingBanner.style.display = 'block';
      }
      showDiscografiaToast('¡Comentario enviado para aprobación!');
    } catch (err) {
      console.error('Error al enviar comentario general:', err);
      showDiscografiaToast('No se pudo enviar el comentario en este momento.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'ENVIAR COMENTARIO';
        else submitBtn.textContent = 'ENVIAR COMENTARIO';
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomeComments);
} else {
  initHomeComments();
}
