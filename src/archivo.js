/**
 * archivo.js — Lógica de "Archivo Histórico de El General" (archivo.html)
 * Galería moderna con 4 colecciones combinables, etiquetas, búsqueda,
 * botón de Like con contador (Supabase + respaldo local) y comentarios en vivo.
 */

import './page-transition.js';
import { initHeroParallax } from './utils/heroParallax.js';
import { createClient } from '@supabase/supabase-js';
import {
  slugify,
  buildImgTag,
  escapeHtml,
  showDiscografiaToast,
  initHeaderAndDrawer,
} from './utils/discografiaData.js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

const ARCHIVO_JSON_PATHS = ['./archivo/archivo.json', '/archivo/archivo.json'];
const LS_LIKED_IDS_KEY = 'eg_archivo_liked_ids_v1';
const LS_LIKES_COUNT_KEY = 'eg_archivo_likes_counts_v1';
const LS_COMMENTS_KEY = 'eg_archivo_local_comments_v1';

let allItems = [];
let filteredItems = [];

// Estado de filtros
const activeCategories = new Set(); // vacío = TODOS
let activeTag = '';
let searchQuery = '';
let currentSort = 'featured';

// Estado de interacciones por item_id
const likedItemIds = new Set(loadJsonFromLS(LS_LIKED_IDS_KEY, []));
const likesCountMap = new Map(Object.entries(loadJsonFromLS(LS_LIKES_COUNT_KEY, {})));
const commentsMap = new Map(); // item_id -> Array<{ id, autor, fecha, mensaje }>

// Estado del Modal Museo
let currentModalItem = null;
let currentModalImgIdx = 0;

/* ─────────────────────────────────────────────
   REFERENCIAS DOM
───────────────────────────────────────────── */
const galleryGridEl = document.getElementById('arch-gallery-grid');
const emptyStateEl = document.getElementById('arch-empty-state');
const filterBtnsEl = document.getElementById('arch-filter-buttons');
const searchInputEl = document.getElementById('arch-search-input');
const searchClearEl = document.getElementById('arch-search-clear');
const tagsCloudEl = document.getElementById('arch-tags-cloud');
const sortSelectEl = document.getElementById('arch-sort-select');
const totalItemsEl = document.getElementById('arch-total-items');
const totalLikesEl = document.getElementById('arch-total-likes');

// Referencias Modal Museo
const museumModalEl = document.getElementById('arch-museum-modal');
const modalCloseBtn = document.getElementById('arch-modal-close-btn');
const museumStageEl = document.getElementById('arch-museum-stage');
const museumImgContainerEl = document.getElementById('arch-museum-img-container');
const museumThumbsListEl = document.getElementById('arch-museum-thumbs-list');
const prevItemBtn = document.getElementById('arch-prev-item-btn');
const nextItemBtn = document.getElementById('arch-next-item-btn');
const modalCatEl = document.getElementById('arch-modal-category');
const modalTitleEl = document.getElementById('arch-modal-title');
const modalDescEl = document.getElementById('arch-modal-description');
const modalAuthorEl = document.getElementById('arch-modal-author');
const modalRightsEl = document.getElementById('arch-modal-rights');
const modalDateEl = document.getElementById('arch-modal-date');
const modalLocationEl = document.getElementById('arch-modal-location');
const modalTagsEl = document.getElementById('arch-modal-tags');
const modalLikeBtn = document.getElementById('arch-modal-like-btn');
const modalLikeCountEl = document.getElementById('arch-modal-like-count');
const modalShareBtn = document.getElementById('arch-modal-share-btn');
const modalCommentsBadgeEl = document.getElementById('arch-modal-comments-badge');
const modalCommentsListEl = document.getElementById('arch-modal-comments-list');
const commentFormEl = document.getElementById('arch-comment-form');
const commentAuthorInputEl = document.getElementById('arch-comment-author-input');
const commentEmailInputEl = document.getElementById('arch-comment-email-input');
const commentTextInputEl = document.getElementById('arch-comment-text-input');
const commentSubmitBtnEl = document.getElementById('arch-comment-submit-btn');

/* ─────────────────────────────────────────────
   HELPERS DE LOCALSTORAGE Y FORMATO
───────────────────────────────────────────── */
function loadJsonFromLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveJsonToLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {
    // Ignorar errores de cuota
  }
}

function normalizeText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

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

function getCategoryKey(catName = '') {
  const norm = normalizeText(catName);
  if (norm.includes('fotograf')) return 'fotografias';
  if (norm.includes('disco') || norm.includes('grabac')) return 'grabacion';
  if (norm.includes('prensa') || norm.includes('poster')) return 'prensa';
  if (norm.includes('objeto') || norm.includes('recuerdo')) return 'objetos';
  return 'fotografias';
}

function getLikesForItem(itemId) {
  return Number(likesCountMap.get(itemId) || 0);
}

function getCommentsForItem(itemId) {
  return commentsMap.get(itemId) || [];
}

function updateHeroTotals() {
  if (totalItemsEl) {
    totalItemsEl.textContent = String(allItems.length);
  }
  if (totalLikesEl) {
    let sum = 0;
    allItems.forEach(it => {
      sum += getLikesForItem(it.id);
    });
    totalLikesEl.textContent = String(sum);
  }
}

/* ─────────────────────────────────────────────
   CARGA DE DATOS (JSON + SUPABASE + LOCALSTORAGE)
───────────────────────────────────────────── */
async function loadArchivoCatalog() {
  let rawList = null;
  for (const path of ARCHIVO_JSON_PATHS) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (res.ok) {
        rawList = await res.json();
        break;
      }
    } catch (_) {
      // Intentar siguiente ruta
    }
  }

  if (!Array.isArray(rawList)) {
    throw new Error('No se pudo cargar archivo/archivo.json');
  }

  const localStoredComments = loadJsonFromLS(LS_COMMENTS_KEY, {});

  allItems = rawList.map((item, idx) => {
    const id = item.id || slugify(item.titulo || `pieza-${idx + 1}`);
    const initialLikes = Number(item.likes_iniciales || 0);

    if (!likesCountMap.has(id)) {
      likesCountMap.set(id, initialLikes);
    }

    const seedComments = Array.isArray(item.comentarios_iniciales)
      ? item.comentarios_iniciales
      : [];
    const savedLocal = Array.isArray(localStoredComments[id]) ? localStoredComments[id] : [];

    // Combinar comentarios semilla + locales sin duplicar por id
    const seenIds = new Set();
    const mergedComments = [...savedLocal, ...seedComments].filter(c => {
      const cid = c.id || `${c.autor}-${c.fecha}`;
      if (seenIds.has(cid)) return false;
      seenIds.add(cid);
      return true;
    });
    commentsMap.set(id, mergedComments);

    return {
      ...item,
      id,
      index: idx,
      categoria: item.categoria || 'Fotografías',
      categoryKey: getCategoryKey(item.categoria),
      fecha: item.fecha || '',
      ubicacion: item.ubicacion || 'Archivo Oficial',
      autor: item.autor || 'Archivo Oficial El General',
      derechos: item.derechos || 'Derechos Reservados',
      imagenes: Array.isArray(item.imagenes) ? item.imagenes : [],
      etiquetas: Array.isArray(item.etiquetas) ? item.etiquetas : [],
    };
  });

  updateHeroTotals();
}

/**
 * Sincroniza contadores de Likes y Comentarios desde Supabase (si las tablas existen)
 */
async function syncWithSupabase() {
  try {
    const [{ data: likesRows, error: likesErr }, { data: commentRows, error: commErr }] =
      await Promise.all([
        supabase.from('archivo_likes').select('item_id, likes_count'),
        supabase
          .from('archivo_comments')
          .select('id, item_id, author_name, comment_text, created_at')
          .eq('status', 'aprobado')
          .order('created_at', { ascending: false }),
      ]);

    if (!likesErr && Array.isArray(likesRows)) {
      likesRows.forEach(row => {
        if (row.item_id) {
          const current = getLikesForItem(row.item_id);
          likesCountMap.set(row.item_id, Math.max(current, Number(row.likes_count || 0)));
        }
      });
    }

    if (!commErr && Array.isArray(commentRows)) {
      commentRows.forEach(row => {
        if (!row.item_id) return;
        const existing = commentsMap.get(row.item_id) || [];
        if (!existing.some(c => c.id === row.id)) {
          existing.unshift({
            id: row.id,
            autor: row.author_name,
            mensaje: row.comment_text,
            fecha: row.created_at,
          });
          commentsMap.set(row.item_id, existing);
        }
      });
    }

    updateHeroTotals();
    renderGallery();
    if (currentModalItem) {
      updateModalInteractionsUI(currentModalItem.id);
    }
  } catch (_) {
    // Funciona con datos del JSON + localStorage si Supabase aún no tiene las tablas creadas
  }
}

/* ─────────────────────────────────────────────
   NUBE DE ETIQUETAS Y FILTROS
───────────────────────────────────────────── */
function renderTagsCloud() {
  if (!tagsCloudEl) return;

  const tagCounts = new Map();
  allItems.forEach(item => {
    item.etiquetas.forEach(t => {
      const clean = t.trim();
      if (clean) {
        tagCounts.set(clean, (tagCounts.get(clean) || 0) + 1);
      }
    });
  });

  const allTags = [...tagCounts.keys()].slice(0, 12);

  const chipsHtml = allTags
    .map(tag => {
      const isActive = normalizeText(activeTag) === normalizeText(tag);
      return `
        <button
          type="button"
          class="arch-tag-chip ${isActive ? 'active' : ''}"
          data-tag="${escapeHtml(tag)}"
        >
          #${escapeHtml(tag)}
        </button>
      `;
    })
    .join('');

  tagsCloudEl.innerHTML = `
    <span class="arch-tags-label">ETIQUETAS:</span>
    <button type="button" class="arch-tag-chip ${!activeTag ? 'active' : ''}" data-tag="">
      Todas
    </button>
    ${chipsHtml}
  `;
}

function syncCategoryButtonsUI() {
  if (!filterBtnsEl) return;
  filterBtnsEl.querySelectorAll('.disc-filter-btn').forEach(btn => {
    const cat = btn.dataset.category;
    if (cat === 'todos') {
      btn.classList.toggle('active', activeCategories.size === 0);
    } else {
      btn.classList.toggle('active', activeCategories.has(cat));
    }
  });
}

/* ─────────────────────────────────────────────
   RENDERIZADO DE LA GALERÍA DE CARDS
───────────────────────────────────────────── */
function applyFiltersAndSort() {
  const normSearch = normalizeText(searchQuery);
  const normTag = normalizeText(activeTag);

  filteredItems = allItems.filter(item => {
    if (activeCategories.size > 0 && !activeCategories.has(item.categoryKey)) {
      return false;
    }

    if (normTag) {
      const hasTag = item.etiquetas.some(t => normalizeText(t) === normTag);
      if (!hasTag) return false;
    }

    if (normSearch) {
      const haystack = normalizeText(
        `${item.titulo} ${item.descripcion} ${item.categoria} ${item.fecha} ${item.autor} ${item.ubicacion} ${item.etiquetas.join(' ')}`
      );
      if (!haystack.includes(normSearch)) return false;
    }

    return true;
  });

  filteredItems.sort((a, b) => {
    if (currentSort === 'likes') {
      return getLikesForItem(b.id) - getLikesForItem(a.id);
    }
    if (currentSort === 'newest') {
      return Number(b.fecha || 0) - Number(a.fecha || 0);
    }
    if (currentSort === 'oldest') {
      return Number(a.fecha || 0) - Number(b.fecha || 0);
    }
    return a.index - b.index;
  });

  renderGallery();
}

function renderGallery() {
  if (!galleryGridEl) return;

  if (filteredItems.length === 0) {
    galleryGridEl.innerHTML = '';
    if (emptyStateEl) emptyStateEl.style.display = 'block';
    return;
  }

  if (emptyStateEl) emptyStateEl.style.display = 'none';

  galleryGridEl.innerHTML = filteredItems
    .map(item => {
      const firstImg = item.imagenes?.[0]?.url || item.imagenes?.[0] || null;
      const imgTag = buildImgTag(firstImg, item.titulo, 'arch-card-img');
      const isLiked = likedItemIds.has(item.id);
      const likesCount = getLikesForItem(item.id);
      const commentsCount = getCommentsForItem(item.id).length;
      const multiCount = item.imagenes.length;

      const tagsHtml = item.etiquetas
        .map(
          t => `
            <button type="button" class="arch-card-tag" data-action="filter-tag" data-tag="${escapeHtml(t)}">
              #${escapeHtml(t)}
            </button>
          `
        )
        .join('');

      return `
        <article class="arch-item-card" data-item-id="${escapeHtml(item.id)}">
          <div class="arch-card-media" data-action="open-item" data-item-id="${escapeHtml(item.id)}">
            ${imgTag}
            <div class="arch-card-badges">
              <span class="arch-badge-cat">${escapeHtml(item.categoria.toUpperCase())}</span>
              ${item.fecha ? `<span class="arch-badge-year">${escapeHtml(item.fecha)}</span>` : ''}
            </div>
            ${
              multiCount > 1
                ? `<span class="arch-multi-photo-indicator">📷 ${multiCount} fotos</span>`
                : ''
            }
          </div>

          <div class="arch-card-body">
            <h2 class="arch-card-title" data-action="open-item" data-item-id="${escapeHtml(item.id)}">
              ${escapeHtml(item.titulo)}
            </h2>

            <p class="arch-card-desc">${escapeHtml(item.descripcion)}</p>

            <div class="arch-card-rights">
              <span class="arch-rights-author">Autor: ${escapeHtml(item.autor)}</span>
              <span class="arch-rights-copy">© ${escapeHtml(item.derechos)}</span>
            </div>

            <div class="arch-card-tags">
              ${tagsHtml}
            </div>
          </div>

          <div class="arch-card-footer">
            <div class="arch-interactions-left">
              <button
                type="button"
                class="arch-like-btn ${isLiked ? 'is-liked' : ''}"
                data-action="toggle-like"
                data-item-id="${escapeHtml(item.id)}"
                aria-label="Me gusta esta pieza"
              >
                <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span class="arch-like-count-val">${likesCount}</span>
              </button>

              <button
                type="button"
                class="arch-comment-count-btn"
                data-action="open-item-comments"
                data-item-id="${escapeHtml(item.id)}"
                title="Ver y dejar comentarios"
              >
                <span>💬</span>
                <span class="arch-comment-count-val">${commentsCount}</span>
              </button>
            </div>

            <button
              type="button"
              class="arch-open-detail-btn"
              data-action="open-item"
              data-item-id="${escapeHtml(item.id)}"
            >
              VER PIEZA
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ─────────────────────────────────────────────
   LÓGICA DE LIKES (OPTIMISTA + SUPABASE)
───────────────────────────────────────────── */
async function handleToggleLike(itemId) {
  if (!itemId) return;

  const alreadyLiked = likedItemIds.has(itemId);
  const currentCount = getLikesForItem(itemId);
  const nextCount = alreadyLiked ? Math.max(0, currentCount - 1) : currentCount + 1;

  if (alreadyLiked) {
    likedItemIds.delete(itemId);
  } else {
    likedItemIds.add(itemId);
  }

  likesCountMap.set(itemId, nextCount);
  saveJsonToLS(LS_LIKED_IDS_KEY, [...likedItemIds]);
  saveJsonToLS(LS_LIKES_COUNT_KEY, Object.fromEntries(likesCountMap));

  // Actualizar todas las instancias en el DOM
  document
    .querySelectorAll(`.arch-like-btn[data-item-id="${CSS.escape(itemId)}"]`)
    .forEach(btn => {
      btn.classList.toggle('is-liked', !alreadyLiked);
      const countSpan = btn.querySelector('.arch-like-count-val');
      if (countSpan) countSpan.textContent = String(nextCount);
    });

  if (currentModalItem && currentModalItem.id === itemId) {
    updateModalInteractionsUI(itemId);
  }

  updateHeroTotals();

  // Persistir en Supabase
  try {
    await supabase.from('archivo_likes').upsert(
      {
        item_id: itemId,
        likes_count: nextCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'item_id' }
    );
  } catch (_) {
    // Respaldo en localStorage ya aplicado
  }
}

/* ─────────────────────────────────────────────
   MODAL / VISOR MUSEO Y COMENTARIOS
───────────────────────────────────────────── */
function renderModalImage(item, imgIndex = 0) {
  if (!museumImgContainerEl || !item) return;
  const imgs = item.imagenes.length > 0 ? item.imagenes : [{ nombre: item.titulo, url: [] }];
  const chosen = imgs[imgIndex] || imgs[0];
  currentModalImgIdx = imgIndex;

  museumStageEl?.classList.remove('is-zoomed');
  museumImgContainerEl.innerHTML = buildImgTag(
    chosen.url || chosen,
    `${item.titulo} — ${chosen.nombre || imgIndex + 1}`,
    'arch-museum-main-img'
  );

  if (museumThumbsListEl) {
    if (imgs.length > 1) {
      museumThumbsListEl.innerHTML = imgs
        .map(
          (im, idx) => `
            <button
              type="button"
              class="arch-museum-thumb-btn ${idx === imgIndex ? 'active' : ''}"
              data-action="select-modal-thumb"
              data-index="${idx}"
              aria-label="Vista ${idx + 1}"
            >
              ${buildImgTag(im.url || im, im.nombre || `Vista ${idx + 1}`, '')}
            </button>
          `
        )
        .join('');
    } else {
      museumThumbsListEl.innerHTML = '';
    }
  }
}

function updateModalInteractionsUI(itemId) {
  const isLiked = likedItemIds.has(itemId);
  const likesCount = getLikesForItem(itemId);
  const comments = getCommentsForItem(itemId);

  if (modalLikeBtn) {
    modalLikeBtn.classList.toggle('is-liked', isLiked);
  }
  if (modalLikeCountEl) {
    modalLikeCountEl.textContent = String(likesCount);
  }
  if (modalCommentsBadgeEl) {
    modalCommentsBadgeEl.textContent = `${comments.length} ${comments.length === 1 ? 'comentario' : 'comentarios'}`;
  }

  if (modalCommentsListEl) {
    if (comments.length === 0) {
      modalCommentsListEl.innerHTML = `
        <div class="arch-comments-empty">
          Sé el primero en dejar un comentario o recuerdo sobre esta pieza histórica.
        </div>
      `;
    } else {
      modalCommentsListEl.innerHTML = comments
        .map(
          c => `
            <div class="arch-comment-item">
              <div class="arch-comment-top">
                <span class="arch-comment-author">${escapeHtml(c.autor)}</span>
                <span class="arch-comment-date">${escapeHtml(formatCommentDate(c.fecha))}</span>
              </div>
              <p class="arch-comment-text">${escapeHtml(c.mensaje)}</p>
            </div>
          `
        )
        .join('');
    }
  }

  // Sincronizar también el contador de comentarios en la card de la galería
  const cardCommentSpan = document.querySelector(
    `.arch-comment-count-btn[data-item-id="${CSS.escape(itemId)}"] .arch-comment-count-val`
  );
  if (cardCommentSpan) {
    cardCommentSpan.textContent = String(comments.length);
  }
}

function openMuseumModal(itemId, focusComments = false) {
  const item = allItems.find(it => it.id === itemId);
  if (!item || !museumModalEl) return;

  currentModalItem = item;
  renderModalImage(item, 0);

  if (modalCatEl) modalCatEl.textContent = item.categoria.toUpperCase();
  if (modalTitleEl) modalTitleEl.textContent = item.titulo;
  if (modalDescEl) modalDescEl.textContent = item.descripcion;
  if (modalAuthorEl) modalAuthorEl.textContent = item.autor;
  if (modalRightsEl) modalRightsEl.textContent = item.derechos;
  if (modalDateEl) modalDateEl.textContent = item.fecha || 'Archivo Histórico';
  if (modalLocationEl) modalLocationEl.textContent = item.ubicacion || 'Panamá / Internacional';

  if (modalTagsEl) {
    modalTagsEl.innerHTML = item.etiquetas
      .map(
        t => `
          <button type="button" class="arch-card-tag" data-action="modal-filter-tag" data-tag="${escapeHtml(t)}">
            #${escapeHtml(t)}
          </button>
        `
      )
      .join('');
  }

  updateModalInteractionsUI(item.id);

  museumModalEl.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Actualizar query param ?pieza= para permitir compartir enlace directo
  const url = new URL(window.location.href);
  url.searchParams.set('pieza', item.id);
  window.history.replaceState({}, '', url);

  if (focusComments) {
    setTimeout(() => {
      commentAuthorInputEl?.focus();
    }, 150);
  }
}

function closeMuseumModal() {
  if (!museumModalEl) return;
  museumModalEl.classList.remove('active');
  document.body.style.overflow = '';
  currentModalItem = null;

  const url = new URL(window.location.href);
  url.searchParams.delete('pieza');
  window.history.replaceState({}, '', url);
}

function navigateModalItem(direction = 1) {
  if (!currentModalItem || filteredItems.length === 0) return;
  const idx = filteredItems.findIndex(it => it.id === currentModalItem.id);
  const nextIdx = (idx + direction + filteredItems.length) % filteredItems.length;
  openMuseumModal(filteredItems[nextIdx].id);
}

async function handleCommentSubmit(e) {
  e.preventDefault();
  if (!currentModalItem) return;

  const author = (commentAuthorInputEl?.value || '').trim();
  const email = (commentEmailInputEl?.value || '').trim();
  const message = (commentTextInputEl?.value || '').trim();

  if (author.length < 2) {
    showDiscografiaToast('Por favor escribe tu nombre (mínimo 2 caracteres)');
    commentAuthorInputEl?.focus();
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showDiscografiaToast('Por favor ingresa un correo electrónico válido o déjalo vacío');
    commentEmailInputEl?.focus();
    return;
  }
  if (message.length < 3) {
    showDiscografiaToast('Por favor escribe un comentario más detallado');
    commentTextInputEl?.focus();
    return;
  }

  const itemId = currentModalItem.id;
  if (commentSubmitBtnEl) {
    commentSubmitBtnEl.disabled = true;
    commentSubmitBtnEl.textContent = 'ENVIANDO...';
  }

  try {
    const { error } = await supabase.from('archivo_comments').insert([
      {
        section_type: 'archivo',
        item_id: itemId,
        item_title: currentModalItem.titulo || itemId,
        author_name: author,
        author_email: email || null,
        comment_text: message,
        status: 'pendiente',
      },
    ]);

    if (error) throw error;

    if (commentTextInputEl) commentTextInputEl.value = '';
    if (commentEmailInputEl) commentEmailInputEl.value = '';
    showDiscografiaToast(
      '✅ ¡Comentario enviado! Será visible tras ser aprobado en el panel de administración.'
    );
  } catch (err) {
    console.error('Error enviando comentario:', err);
    showDiscografiaToast('No se pudo enviar el comentario en este momento.');
  } finally {
    if (commentSubmitBtnEl) {
      commentSubmitBtnEl.disabled = false;
      commentSubmitBtnEl.textContent = 'PUBLICAR COMENTARIO';
    }
  }
}

/* ─────────────────────────────────────────────
   EVENTOS E INICIALIZACIÓN
───────────────────────────────────────────── */
function setupArchivoEvents() {
  // 1. Filtros de las 4 colecciones (combinables igual que en Discografía)
  filterBtnsEl?.addEventListener('click', e => {
    const btn = e.target.closest('.disc-filter-btn');
    if (!btn) return;
    const cat = btn.dataset.category;

    if (cat === 'todos') {
      activeCategories.clear();
    } else {
      if (activeCategories.has(cat)) {
        activeCategories.delete(cat);
      } else {
        activeCategories.add(cat);
      }
      if (activeCategories.size === 4) {
        activeCategories.clear();
      }
    }

    syncCategoryButtonsUI();
    applyFiltersAndSort();
  });

  // 2. Búsqueda en tiempo real
  searchInputEl?.addEventListener('input', () => {
    searchQuery = searchInputEl.value || '';
    if (searchClearEl) {
      searchClearEl.style.display = searchQuery.length > 0 ? 'block' : 'none';
    }
    applyFiltersAndSort();
  });

  searchClearEl?.addEventListener('click', () => {
    if (!searchInputEl) return;
    searchInputEl.value = '';
    searchQuery = '';
    searchClearEl.style.display = 'none';
    applyFiltersAndSort();
    searchInputEl.focus();
  });

  // 3. Nube de Etiquetas
  tagsCloudEl?.addEventListener('click', e => {
    const chip = e.target.closest('.arch-tag-chip');
    if (!chip) return;
    const clickedTag = chip.dataset.tag || '';
    activeTag = normalizeText(activeTag) === normalizeText(clickedTag) ? '' : clickedTag;
    renderTagsCloud();
    applyFiltersAndSort();
  });

  // 4. Selector de ordenamiento
  sortSelectEl?.addEventListener('change', () => {
    currentSort = sortSelectEl.value || 'featured';
    applyFiltersAndSort();
  });

  // 5. Delegación de eventos en las Cards de la Galería
  galleryGridEl?.addEventListener('click', e => {
    const likeBtn = e.target.closest('[data-action="toggle-like"]');
    if (likeBtn) {
      handleToggleLike(likeBtn.dataset.itemId);
      return;
    }

    const tagBtn = e.target.closest('[data-action="filter-tag"]');
    if (tagBtn) {
      activeTag = tagBtn.dataset.tag || '';
      renderTagsCloud();
      applyFiltersAndSort();
      window.scrollTo({ top: 260, behavior: 'smooth' });
      return;
    }

    const commentBtn = e.target.closest('[data-action="open-item-comments"]');
    if (commentBtn) {
      openMuseumModal(commentBtn.dataset.itemId, true);
      return;
    }

    const openTrigger = e.target.closest('[data-action="open-item"]');
    if (openTrigger) {
      openMuseumModal(openTrigger.dataset.itemId, false);
    }
  });

  // 6. Eventos del Modal Museo
  modalCloseBtn?.addEventListener('click', closeMuseumModal);
  museumModalEl?.addEventListener('click', e => {
    if (e.target === museumModalEl) closeMuseumModal();
  });

  prevItemBtn?.addEventListener('click', e => {
    e.stopPropagation();
    navigateModalItem(-1);
  });

  nextItemBtn?.addEventListener('click', e => {
    e.stopPropagation();
    navigateModalItem(1);
  });

  // Zoom en la imagen principal del modal
  museumImgContainerEl?.addEventListener('click', () => {
    museumStageEl?.classList.toggle('is-zoomed');
  });

  // Cambiar miniatura dentro del modal
  museumThumbsListEl?.addEventListener('click', e => {
    const thumbBtn = e.target.closest('[data-action="select-modal-thumb"]');
    if (!thumbBtn || !currentModalItem) return;
    renderModalImage(currentModalItem, Number(thumbBtn.dataset.index || 0));
  });

  // Clic en una etiqueta dentro del modal
  modalTagsEl?.addEventListener('click', e => {
    const tagBtn = e.target.closest('[data-action="modal-filter-tag"]');
    if (!tagBtn) return;
    activeTag = tagBtn.dataset.tag || '';
    closeMuseumModal();
    renderTagsCloud();
    applyFiltersAndSort();
  });

  // Botón Like dentro del modal
  modalLikeBtn?.addEventListener('click', () => {
    if (currentModalItem) {
      handleToggleLike(currentModalItem.id);
    }
  });

  // Botón Compartir ficha
  modalShareBtn?.addEventListener('click', () => {
    if (!currentModalItem) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?pieza=${encodeURIComponent(currentModalItem.id)}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      showDiscografiaToast('¡Enlace de la pieza histórica copiado al portapapeles!');
    });
  });

  // Envío de formulario de comentario
  commentFormEl?.addEventListener('submit', handleCommentSubmit);

  // Teclado (Escape, flecha izquierda/derecha en el visor)
  document.addEventListener('keydown', e => {
    if (!museumModalEl?.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeMuseumModal();
    } else if (
      e.key === 'ArrowLeft' &&
      document.activeElement !== commentAuthorInputEl &&
      document.activeElement !== commentTextInputEl
    ) {
      navigateModalItem(-1);
    } else if (
      e.key === 'ArrowRight' &&
      document.activeElement !== commentAuthorInputEl &&
      document.activeElement !== commentTextInputEl
    ) {
      navigateModalItem(1);
    }
  });
}

async function initArchivoPage() {
  initHeaderAndDrawer();
  setupArchivoEvents();

  try {
    await loadArchivoCatalog();
    renderTagsCloud();
    applyFiltersAndSort();

    // Si la URL incluye ?pieza=slug, abrir directamente el visor de esa pieza
    const params = new URLSearchParams(window.location.search);
    const targetPieza = params.get('pieza') || params.get('id');
    if (targetPieza) {
      openMuseumModal(targetPieza);
    }

    // Sincronizar likes y comentarios en tiempo real desde Supabase
    syncWithSupabase();
  } catch (err) {
    console.error('Error inicializando Archivo Histórico:', err);
    if (galleryGridEl) {
      galleryGridEl.innerHTML = `
        <div class="disc-empty-state" style="grid-column: 1 / -1;">
          <h3>Error al cargar el Archivo Histórico</h3>
          <p>Por favor intenta recargar la página.</p>
        </div>
      `;
    }
  }
}

initHeroParallax();
initArchivoPage();

