/**
 * commentsWidget.js — Componente reutilizable de Comentarios moderados
 * para disco.html y cancion.html (conectado a public.archivo_comments en Supabase).
 * Todos los comentarios enviados entran con status = 'pendiente' para ser
 * aprobados desde /admin-panel.
 */

import { createClient } from '@supabase/supabase-js';
import { escapeHtml, showDiscografiaToast } from './discografiaData.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

function formatCommentDate(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (_) {
    return '';
  }
}

/**
 * Devuelve el bloque HTML de la sección de Comentarios para insertar en disco.html o cancion.html
 */
export function renderCommentsSectionHtml(sectionTitle = 'COMENTARIOS') {
  return `
    <section class="disc-section-block" id="disc-comments-section">
      <h2 class="disc-section-heading">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#F3BB33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        <span>${escapeHtml(sectionTitle)}</span>
        <span class="disc-comments-count-pill" id="disc-comments-count-pill">0</span>
      </h2>

      <div class="disc-section-card disc-comments-card">
        <div class="disc-comments-grid-layout">
          <!-- Columna Izquierda: Lista de comentarios aprobados -->
          <div class="disc-comments-list-col">
            <h3 class="disc-comments-subhead">Comentarios de la comunidad</h3>
            <div class="disc-comments-list" id="disc-comments-list">
              <div class="disc-comments-empty">Cargando comentarios...</div>
            </div>
          </div>

          <!-- Columna Derecha: Formulario de envío a moderación -->
          <div class="disc-comments-form-col">
            <form class="disc-comment-form" id="disc-comment-form">
              <h3 class="disc-comments-subhead">Deja tu comentario</h3>
              <p class="disc-comment-moderation-note">
                Tu comentario será revisado y aprobado por nuestro equipo antes de publicarse.
              </p>

              <input
                type="text"
                id="disc-comment-author"
                class="disc-comment-input"
                placeholder="Tu nombre *"
                maxlength="80"
                required
              />

              <input
                type="email"
                id="disc-comment-email"
                class="disc-comment-input"
                placeholder="Tu email / correo (opcional, para recibir notificación)"
                maxlength="120"
              />

              <textarea
                id="disc-comment-text"
                class="disc-comment-textarea"
                placeholder="Comparte tu recuerdo, opinión o historia sobre este lanzamiento... *"
                maxlength="1000"
                required
              ></textarea>

              <div class="disc-comment-pending-banner" id="disc-comment-pending-banner" style="display: none;">
                ✅ ¡Gracias por tu comentario! Ha sido enviado y será visible públicamente una vez sea aprobado en el panel de administración.
              </div>

              <button type="submit" class="disc-comment-submit-btn" id="disc-comment-submit-btn">
                ENVIAR COMENTARIO
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Inicializa la carga de comentarios aprobados y el envío de nuevos comentarios pendientes
 * @param {{ sectionType: 'disco'|'cancion', itemId: string, itemTitle: string }} config
 */
export async function initCommentsWidget({ sectionType, itemId, itemTitle }) {
  const listEl = document.getElementById('disc-comments-list');
  const countPillEl = document.getElementById('disc-comments-count-pill');
  const formEl = document.getElementById('disc-comment-form');
  const authorInput = document.getElementById('disc-comment-author');
  const emailInput = document.getElementById('disc-comment-email');
  const textInput = document.getElementById('disc-comment-text');
  const submitBtn = document.getElementById('disc-comment-submit-btn');
  const pendingBanner = document.getElementById('disc-comment-pending-banner');

  if (!listEl || !formEl) return;

  async function loadApprovedComments() {
    try {
      const { data, error } = await supabase
        .from('archivo_comments')
        .select('id, author_name, comment_text, created_at')
        .eq('section_type', sectionType)
        .eq('item_id', itemId)
        .eq('status', 'aprobado')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const comments = Array.isArray(data) ? data : [];
      if (countPillEl) {
        countPillEl.textContent = String(comments.length);
      }

      if (comments.length === 0) {
        listEl.innerHTML = `
          <div class="disc-comments-empty">
            Aún no hay comentarios publicados. ¡Sé el primero en compartir tu recuerdo!
          </div>
        `;
      } else {
        listEl.innerHTML = comments
          .map(
            c => `
              <div class="disc-comment-item">
                <div class="disc-comment-header">
                  <span class="disc-comment-author">${escapeHtml(c.author_name)}</span>
                  <span class="disc-comment-date">${escapeHtml(formatCommentDate(c.created_at))}</span>
                </div>
                <p class="disc-comment-body">${escapeHtml(c.comment_text)}</p>
              </div>
            `
          )
          .join('');
      }
    } catch (_) {
      listEl.innerHTML = `
        <div class="disc-comments-empty">
          Aún no hay comentarios publicados. ¡Sé el primero en compartir tu recuerdo!
        </div>
      `;
    }
  }

  await loadApprovedComments();

  formEl.addEventListener('submit', async e => {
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
      submitBtn.textContent = 'ENVIANDO...';
    }

    try {
      const { error } = await supabase.from('archivo_comments').insert([
        {
          section_type: sectionType,
          item_id: itemId,
          item_title: itemTitle || itemId,
          author_name: author,
          author_email: email || null,
          comment_text: message,
          status: 'pendiente',
        },
      ]);

      if (error) throw error;

      if (textInput) textInput.value = '';
      if (emailInput) emailInput.value = '';
      if (pendingBanner) {
        pendingBanner.style.display = 'block';
      }
      showDiscografiaToast('¡Comentario enviado para aprobación!');
    } catch (err) {
      console.error('Error al enviar comentario:', err);
      showDiscografiaToast('No se pudo enviar el comentario en este momento.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'ENVIAR COMENTARIO';
      }
    }
  });
}

