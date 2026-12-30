/**
 * discografia.js — Lógica principal de discografia.html
 * Filtros combinables, buscador de canciones, cards expandibles,
 * popup de letra (.md), audio preview y scroll infinito (8 por página).
 */

import './page-transition.js';
import { initHeroParallax } from './utils/heroParallax.js';
import {
  loadDiscografiaData,
  buildImgTag,
  getFormatMeta,
  escapeHtml,
  openLyricsModal,
  toggleTrackPreviewAudio,
  initHeaderAndDrawer,
} from './utils/discografiaData.js';

const PAGE_SIZE = 8;

let allDiscos = [];
let filteredDiscos = [];
let renderedCount = 0;

// Filtros activos: si activeCategories está vacío, equivale a "TODOS"
const activeCategories = new Set();
let currentSongQuery = '';
let globalExpandedState = true; // Por defecto expandido como en discografia.jpg

const albumsListEl = document.getElementById('disc-albums-list');
const emptyStateEl = document.getElementById('disc-empty-state');
const loadMoreWrapEl = document.getElementById('disc-load-more-wrap');
const loadMoreBtnEl = document.getElementById('disc-load-more-btn');
const sentinelEl = document.getElementById('disc-infinite-sentinel');
const toggleAllBtnEl = document.getElementById('disc-toggle-all-btn');
const toggleAllTextEl = document.getElementById('disc-toggle-all-text');
const searchInputEl = document.getElementById('disc-song-search');
const searchClearEl = document.getElementById('disc-song-search-clear');
const filterBtnsContainer = document.getElementById('disc-filter-buttons');

/**
 * Normaliza texto sin acentos y en minúsculas para búsquedas
 */
function normalizeSearch(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Verifica si la categoría de un disco coincide con alguno de los botones activos
 */
function matchesSelectedCategories(categoria = '') {
  if (activeCategories.size === 0) return true; // "TODOS" activo

  const normCat = normalizeSearch(categoria);
  if (activeCategories.has('albums') && normCat === 'album') {
    return true;
  }
  if (
    activeCategories.has('sencillos') &&
    (normCat === 'sencillo' || normCat === 'ep' || normCat === 'sencillos')
  ) {
    return true;
  }
  if (
    activeCategories.has('colaboraciones') &&
    (normCat.includes('colaborac') || normCat === 'colaboracion')
  ) {
    return true;
  }
  return false;
}

/**
 * Actualiza las clases visuales de los 4 botones de filtro
 */
function syncFilterButtonsUI() {
  if (!filterBtnsContainer) return;
  const btns = filterBtnsContainer.querySelectorAll('.disc-filter-btn');
  btns.forEach(btn => {
    const key = btn.dataset.filter;
    if (key === 'todos') {
      btn.classList.toggle('active', activeCategories.size === 0);
    } else {
      btn.classList.toggle('active', activeCategories.has(key));
    }
  });
}

/**
 * Renderiza el HTML de una card de disco expandible
 */
function renderAlbumCardHtml(disco, isCollapsed = false, highlightSongNorm = '') {
  // Primera imagen del array "imagenes" de ese disco en discos.json
  const firstImagen = Array.isArray(disco.imagenes) && disco.imagenes.length > 0 ? disco.imagenes[0] : null;
  const coverObj = firstImagen?.url || firstImagen || null;
  const coverImgTag = buildImgTag(coverObj, disco.disco, 'disc-album-cover');

  const formatsHtml = (disco.formatos || [])
    .map(fmt => {
      const meta = getFormatMeta(fmt);
      return `
        <div class="disc-format-item">
          <img src="${escapeHtml(meta.icon)}" alt="${escapeHtml(meta.label)}" />
          <span>${escapeHtml(meta.label)}</span>
        </div>
      `;
    })
    .join('');

  const tracksHtml = (disco.tracklist || [])
    .map(track => {
      const isMatch =
        highlightSongNorm && normalizeSearch(track.nombre).includes(highlightSongNorm);
      const cancionHref = `./cancion.html?disco=${encodeURIComponent(disco.id)}&id=${encodeURIComponent(track.id)}`;

      return `
        <div class="disc-track-row ${isMatch ? 'is-search-match' : ''}" data-track-id="${escapeHtml(track.id)}">
          <div class="disc-track-main">
            <button
              type="button"
              class="disc-track-play-btn"
              data-action="play-track"
              data-audio="${escapeHtml(track.audio || '')}"
              data-track-name="${escapeHtml(track.nombre)}"
              data-disco-name="${escapeHtml(disco.disco)}"
              aria-label="Reproducir ${escapeHtml(track.nombre)}"
            >
              <img src="./discografia/iconos/play.svg" alt="Play" class="track-play-icon" />
            </button>
            <div class="disc-track-name">
              <a href="${cancionHref}">${escapeHtml(track.nombre)}</a>
            </div>
          </div>

          <div class="disc-track-cell">
            <img src="./discografia/iconos/duracion.svg" alt="Duración" />
            <span>${escapeHtml(track.duracion)}</span>
          </div>

          <div class="disc-track-cell">
            <button
              type="button"
              class="disc-track-action-link"
              data-action="open-lyrics"
              data-letra="${escapeHtml(track.letra || '')}"
              data-track-name="${escapeHtml(track.nombre)}"
              data-disco-name="${escapeHtml(disco.disco)}"
            >
              <img src="./discografia/iconos/letra.svg" alt="Letra" />
              <span>Ver Letra</span>
            </button>
          </div>

          <div class="disc-track-cell">
            <a
              href="${escapeHtml(track.spotify)}"
              target="_blank"
              rel="noopener noreferrer"
              class="disc-track-action-link"
            >
              <img src="./discografia/iconos/spotify.svg" alt="Spotify" />
              <span>Escuchar</span>
            </a>
          </div>

          <div class="disc-track-cell">
            <a href="${cancionHref}" class="disc-track-ver-mas-btn">VER MÁS</a>
          </div>
        </div>
      `;
    })
    .join('');

  const discoHref = `./disco.html?id=${encodeURIComponent(disco.id)}`;

  return `
    <article class="disc-album-card ${isCollapsed ? 'is-collapsed' : ''}" data-disco-id="${escapeHtml(disco.id)}">
      <div class="disc-album-top">
        <a href="${discoHref}" class="disc-album-cover-wrap" aria-label="Ver disco ${escapeHtml(disco.disco)}">
          ${coverImgTag}
        </a>

        <div class="disc-album-identity">
          <div class="disc-category-badge">
            <img src="./discografia/iconos/categoria.svg" alt="" />
            <span>${escapeHtml(disco.categoria.toUpperCase())}</span>
          </div>
          <h2 class="disc-album-title">
            <a href="${discoHref}">${escapeHtml(disco.disco)}</a>
          </h2>
        </div>

        <div class="disc-stat-col">
          <div class="disc-stat-header">
            <img src="./discografia/iconos/year.svg" alt="" />
            <span>AÑO</span>
          </div>
          <div class="disc-stat-value">${escapeHtml(disco.fecha)}</div>
        </div>

        <div class="disc-stat-col">
          <div class="disc-stat-header">
            <img src="./discografia/iconos/cant.svg" alt="" />
            <span>TEMAS</span>
          </div>
          <div class="disc-stat-value">${disco.tracklist.length}</div>
        </div>

        <div class="disc-stat-col">
          <div class="disc-stat-header">
            <img src="./discografia/iconos/formats.svg" alt="" />
            <span>FORMATOS</span>
          </div>
          <div class="disc-formats-row">
            ${formatsHtml}
          </div>
        </div>

        <a href="${discoHref}" class="disc-ver-info-btn">VER INFO</a>
      </div>

      <div class="disc-toggle-divider">
        <button
          type="button"
          class="disc-toggle-circle-btn"
          data-action="toggle-card"
          aria-label="Expandir o contraer canciones"
        >
          <img src="./discografia/iconos/expand.svg" alt="" />
        </button>
        <button
          type="button"
          class="disc-toggle-label-btn"
          data-action="toggle-card"
        >
          <img src="./discografia/iconos/canciones.svg" alt="" />
          <span>CANCIONES</span>
        </button>
      </div>

      <div class="disc-tracks-panel">
        <div class="disc-tracks-header">
          <span>TEMA</span>
          <span>DURACIÓN</span>
          <span>LETRA</span>
          <span>SPOTIFY</span>
          <span>INFO</span>
        </div>
        <div class="disc-tracks-body">
          ${tracksHtml}
        </div>
      </div>
    </article>
  `;
}

/**
 * Actualiza el texto del botón global "EXPANDIR TODO" / "CONTRAER TODO"
 */
function syncToggleAllButtonText() {
  if (!toggleAllTextEl || !albumsListEl) return;
  const cards = [...albumsListEl.querySelectorAll('.disc-album-card')];
  if (cards.length === 0) return;

  const anyCollapsed = cards.some(c => c.classList.contains('is-collapsed'));
  if (anyCollapsed) {
    globalExpandedState = false;
    toggleAllTextEl.textContent = 'EXPANDIR TODO';
  } else {
    globalExpandedState = true;
    toggleAllTextEl.textContent = 'CONTRAER TODO';
  }
}

/**
 * Renderiza el siguiente bloque de 8 discos (Scroll Infinito)
 */
function renderNextBatch() {
  if (!albumsListEl) return;

  const normQuery = normalizeSearch(currentSongQuery);
  const nextSlice = filteredDiscos.slice(renderedCount, renderedCount + PAGE_SIZE);

  if (nextSlice.length > 0) {
    // Si hay búsqueda activa de canción, forzamos expandido para ver la coincidencia
    const shouldCollapse = normQuery ? false : !globalExpandedState;
    const htmlBatch = nextSlice
      .map(d => renderAlbumCardHtml(d, shouldCollapse, normQuery))
      .join('');
    albumsListEl.insertAdjacentHTML('beforeend', htmlBatch);
    renderedCount += nextSlice.length;
  }

  if (emptyStateEl) {
    emptyStateEl.style.display = filteredDiscos.length === 0 ? 'block' : 'none';
  }

  if (loadMoreWrapEl) {
    loadMoreWrapEl.style.display = renderedCount < filteredDiscos.length ? 'block' : 'none';
  }

  syncToggleAllButtonText();
}

/**
 * Aplica los filtros activos (categorías + búsqueda de canción) y reinicia el listado
 */
function applyFiltersAndRender() {
  const normQuery = normalizeSearch(currentSongQuery);

  filteredDiscos = allDiscos.filter(disco => {
    if (!matchesSelectedCategories(disco.categoria)) return false;

    if (!normQuery) return true;

    // Filtrar discos que contengan canciones con ese nombre
    const hasMatchingSong = (disco.tracklist || []).some(track =>
      normalizeSearch(track.nombre).includes(normQuery)
    );
    return hasMatchingSong;
  });

  if (albumsListEl) {
    albumsListEl.innerHTML = '';
  }
  renderedCount = 0;
  renderNextBatch();
}

/**
 * Configura eventos de filtros, búsqueda, acordeones y scroll infinito
 */
function setupInteractions() {
  // 1. Filtros de categoría combinables
  filterBtnsContainer?.addEventListener('click', e => {
    const btn = e.target.closest('.disc-filter-btn');
    if (!btn) return;
    const filterKey = btn.dataset.filter;

    if (filterKey === 'todos') {
      activeCategories.clear();
    } else {
      if (activeCategories.has(filterKey)) {
        activeCategories.delete(filterKey);
      } else {
        activeCategories.add(filterKey);
      }
      // Si se activaron las 3 categorías específicas, equivale a TODOS
      if (activeCategories.size === 3) {
        activeCategories.clear();
      }
    }

    syncFilterButtonsUI();
    applyFiltersAndRender();
  });

  // 2. Buscador de canciones en tiempo real
  searchInputEl?.addEventListener('input', () => {
    currentSongQuery = searchInputEl.value || '';
    if (searchClearEl) {
      searchClearEl.style.display = currentSongQuery.length > 0 ? 'block' : 'none';
    }
    applyFiltersAndRender();
  });

  searchClearEl?.addEventListener('click', () => {
    if (!searchInputEl) return;
    searchInputEl.value = '';
    currentSongQuery = '';
    searchClearEl.style.display = 'none';
    applyFiltersAndRender();
    searchInputEl.focus();
  });

  // 3. Botón "Expandir Todo" / "Contraer Todo"
  toggleAllBtnEl?.addEventListener('click', () => {
    const cards = [...(albumsListEl?.querySelectorAll('.disc-album-card') || [])];
    const anyCollapsed = cards.some(c => c.classList.contains('is-collapsed'));
    const expandNow = anyCollapsed; // Si alguno está cerrado, expandir todos; si todos abiertos, contraer todos

    globalExpandedState = expandNow;
    cards.forEach(card => {
      card.classList.toggle('is-collapsed', !expandNow);
    });
    syncToggleAllButtonText();
  });

  // 4. Delegación de eventos en las cards de discos (toggle canciones, play audio, popup letra)
  albumsListEl?.addEventListener('click', e => {
    const toggleBtn = e.target.closest('[data-action="toggle-card"]');
    if (toggleBtn) {
      const card = toggleBtn.closest('.disc-album-card');
      if (card) {
        card.classList.toggle('is-collapsed');
        syncToggleAllButtonText();
      }
      return;
    }

    const playBtn = e.target.closest('[data-action="play-track"]');
    if (playBtn) {
      const audioUrl = playBtn.dataset.audio;
      const trackName = playBtn.dataset.trackName;
      const discoName = playBtn.dataset.discoName;
      toggleTrackPreviewAudio(audioUrl, trackName, discoName, playBtn);
      return;
    }

    const lyricsBtn = e.target.closest('[data-action="open-lyrics"]');
    if (lyricsBtn) {
      openLyricsModal({
        trackName: lyricsBtn.dataset.trackName,
        discoName: lyricsBtn.dataset.discoName,
        letraUrl: lyricsBtn.dataset.letra,
      });
    }
  });

  // 5. Botón Cargar Más + IntersectionObserver para Scroll Infinito (8 por página)
  loadMoreBtnEl?.addEventListener('click', () => {
    renderNextBatch();
  });

  if ('IntersectionObserver' in window && sentinelEl) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && renderedCount < filteredDiscos.length) {
            renderNextBatch();
          }
        });
      },
      { rootMargin: '220px' }
    );
    observer.observe(sentinelEl);
  }
}

async function initDiscografiaPage() {
  initHeaderAndDrawer();
  setupInteractions();

  try {
    allDiscos = await loadDiscografiaData();
    applyFiltersAndRender();
  } catch (err) {
    console.error('Error cargando discografía:', err);
    if (albumsListEl) {
      albumsListEl.innerHTML = `
        <div class="disc-empty-state">
          <h3>Error al cargar la discografía</h3>
          <p>Por favor intenta recargar la página.</p>
        </div>
      `;
    }
  }
}

initHeroParallax();
initDiscografiaPage();

