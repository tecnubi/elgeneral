/**
 * disco.js — Lógica de la página de detalle de cada disco (disco.html)
 */

import {
  loadDiscografiaData,
  findDiscoById,
  buildImgTag,
  getFormatMeta,
  extractYoutubeId,
  getYoutubeThumbnail,
  escapeHtml,
  openLyricsModal,
  openVideoModal,
  openImageLightbox,
  toggleTrackPreviewAudio,
  initHeaderAndDrawer,
} from './utils/discografiaData.js';
import { renderCommentsSectionHtml, initCommentsWidget } from './utils/commentsWidget.js';

const mainContainerEl = document.getElementById('disco-main-container');
const bcTitleEl = document.getElementById('bc-disco-title');

let currentDisco = null;
let selectedImageIndex = 0;

function renderDiscoPage(disco) {
  if (!mainContainerEl || !disco) return;

  document.title = `${disco.disco} — Discografía | El General Legacy`;
  if (bcTitleEl) {
    bcTitleEl.textContent = disco.disco;
  }

  const imagesList =
    Array.isArray(disco.imagenes) && disco.imagenes.length > 0
      ? disco.imagenes
      : [{ nombre: '01', url: [] }];

  selectedImageIndex = 0;
  const mainImgObj = imagesList[0]?.url;

  const thumbsHtml =
    imagesList.length > 1
      ? `
        <div class="disco-thumbs-row" id="disco-thumbs-row">
          ${imagesList
            .map(
              (imgItem, idx) => `
              <button
                type="button"
                class="disco-thumb-btn ${idx === 0 ? 'active' : ''}"
                data-action="select-thumb"
                data-index="${idx}"
                aria-label="Ver imagen ${escapeHtml(imgItem.nombre || String(idx + 1))}"
              >
                ${buildImgTag(imgItem.url, `${disco.disco} ${idx + 1}`, 'disco-thumb-img')}
              </button>
            `
            )
            .join('')}
        </div>
      `
      : '';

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

  const estilosText = (disco.estilos || []).join(', ') || 'Reggae, Dancehall';
  const selloText = (disco.sello || []).join(', ') || 'RCA';

  // Lista de canciones del disco
  const tracksHtml = (disco.tracklist || [])
    .map(track => {
      const cancionHref = `./cancion.html?disco=${encodeURIComponent(disco.id)}&id=${encodeURIComponent(track.id)}`;
      return `
        <div class="disc-track-row" data-track-id="${escapeHtml(track.id)}">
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

  // Créditos del disco
  const creditsHtml = (disco.creditos || [])
    .map(
      cred => `
        <div class="disco-credit-item">
          <div class="disco-credit-photo-wrap">
            ${buildImgTag(cred.foto, cred.nombre, 'disco-credit-photo')}
          </div>
          <div class="disco-credit-text">
            <div class="disco-credit-name">${escapeHtml(cred.nombre)}</div>
            <div class="disco-credit-role">${escapeHtml(cred.rol)}</div>
          </div>
        </div>
      `
    )
    .join('');

  // Videos relacionados extraídos de las canciones del disco
  const seenVideoIds = new Set();
  const albumVideos = [];
  (disco.tracklist || []).forEach(track => {
    (track.videos || []).forEach((vUrl, vIdx) => {
      const ytId = extractYoutubeId(vUrl);
      if (ytId && !seenVideoIds.has(ytId)) {
        seenVideoIds.add(ytId);
        const suffix = (track.videos || []).length > 1 && vIdx > 0 ? ` (Video ${vIdx + 1})` : '';
        albumVideos.push({
          ytId,
          title: `El General - ${track.nombre}${suffix}`,
          thumb: getYoutubeThumbnail(ytId),
        });
      }
    });
  });

  const videosSectionHtml =
    albumVideos.length > 0
      ? `
        <section class="disc-section-block">
          <h2 class="disc-section-heading">
            <img src="./discografia/iconos/videos.svg" alt="" />
            <span>VIDEOS RELACIONADOS</span>
          </h2>
          <div class="disc-section-card">
            <div class="disco-videos-grid">
              ${albumVideos
                .map(
                  vid => `
                    <button
                      type="button"
                      class="disco-video-card"
                      data-action="open-video"
                      data-video-id="${escapeHtml(vid.ytId)}"
                      data-video-title="${escapeHtml(vid.title)}"
                    >
                      <div class="disco-video-thumb-wrap">
                        <img src="${escapeHtml(vid.thumb)}" alt="${escapeHtml(vid.title)}" class="disco-video-thumb" loading="lazy" />
                        <div class="disco-video-play-badge">
                          <img src="./discografia/iconos/play.svg" alt="Reproducir" />
                        </div>
                      </div>
                      <span class="disco-video-title">${escapeHtml(vid.title)}</span>
                    </button>
                  `
                )
                .join('')}
            </div>
          </div>
        </section>
      `
      : '';

  mainContainerEl.innerHTML = `
    <!-- Card Principal del Disco -->
    <section class="disco-hero-card">
      <div class="disco-gallery-col">
        <button
          type="button"
          class="disco-main-img-btn"
          id="disco-main-img-btn"
          data-action="open-lightbox"
          aria-label="Ampliar portada de ${escapeHtml(disco.disco)}"
        >
          ${buildImgTag(mainImgObj, disco.disco, 'disco-main-img')}
        </button>
        ${thumbsHtml}
      </div>

      <div class="disco-info-center">
        <div class="disc-category-badge">
          <img src="./discografia/iconos/categoria.svg" alt="" />
          <span>${escapeHtml(disco.categoria.toUpperCase())}</span>
        </div>

        <h1 class="disco-main-title">${escapeHtml(disco.disco)}</h1>

        <div class="disco-meta-list">
          <div class="disco-meta-row">
            <span class="disco-meta-label">
              <img src="./discografia/iconos/year.svg" alt="" />
              <span>AÑO</span>
            </span>
            <span class="disco-meta-value">${escapeHtml(disco.fecha)}</span>
          </div>

          <div class="disco-meta-row">
            <span class="disco-meta-label">
              <img src="./discografia/iconos/cant.svg" alt="" />
              <span>TEMAS</span>
            </span>
            <span class="disco-meta-value">${disco.tracklist.length}</span>
          </div>

          <div class="disco-meta-row">
            <span class="disco-meta-label">
              <img src="./discografia/iconos/formats.svg" alt="" />
              <span>FORMATOS</span>
            </span>
            <div class="disc-formats-row" style="justify-content: flex-start;">
              ${formatsHtml}
            </div>
          </div>
        </div>
      </div>

      <div class="disco-info-right">
        <div class="disco-right-block">
          <span class="disco-right-title">
            <img src="./discografia/iconos/estilos.svg" alt="" />
            <span>ESTILOS MUSICALES</span>
          </span>
          <div class="disco-right-content">${escapeHtml(estilosText)}</div>
        </div>

        <div class="disco-right-block">
          <span class="disco-right-title">
            <img src="./discografia/iconos/master.svg" alt="" />
            <span>MASTER</span>
          </span>
          <div class="disco-right-content">${escapeHtml(selloText)}</div>
        </div>
      </div>
    </section>

    <!-- Sección Lista de Canciones -->
    <section class="disc-section-block">
      <h2 class="disc-section-heading">
        <img src="./discografia/iconos/canciones.svg" alt="" />
        <span>CANCIONES</span>
      </h2>
      <div class="disc-section-card" style="padding: 8px 26px 14px;">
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
    </section>

    <!-- Sección Lista de Créditos -->
    ${
      creditsHtml
        ? `
      <section class="disc-section-block">
        <h2 class="disc-section-heading">
          <img src="./discografia/iconos/creditos.svg" alt="" />
          <span>CRÉDITOS</span>
        </h2>
        <div class="disc-section-card">
          <div class="disco-credits-grid">
            ${creditsHtml}
          </div>
        </div>
      </section>
    `
        : ''
    }

    <!-- Sección Lista de Videos -->
    ${videosSectionHtml}

    <!-- Sección de Comentarios Moderados -->
    ${renderCommentsSectionHtml('COMENTARIOS DEL DISCO')}
  `;

  initCommentsWidget({
    sectionType: 'disco',
    itemId: disco.id,
    itemTitle: disco.disco,
  });
}

function setupDiscoEvents() {
  mainContainerEl?.addEventListener('click', e => {
    if (!currentDisco) return;

    // 1. Cambiar miniatura activa
    const thumbBtn = e.target.closest('[data-action="select-thumb"]');
    if (thumbBtn) {
      const idx = Number(thumbBtn.dataset.index || 0);
      const imagesList = currentDisco.imagenes || [];
      const chosen = imagesList[idx];
      if (chosen) {
        selectedImageIndex = idx;
        const mainBtn = document.getElementById('disco-main-img-btn');
        if (mainBtn) {
          mainBtn.innerHTML = buildImgTag(chosen.url, currentDisco.disco, 'disco-main-img');
        }
        mainContainerEl.querySelectorAll('.disco-thumb-btn').forEach((b, i) => {
          b.classList.toggle('active', i === idx);
        });
      }
      return;
    }

    // 2. Abrir popup Lightbox al hacer clic en la imagen grande
    const lightboxBtn = e.target.closest('[data-action="open-lightbox"]');
    if (lightboxBtn) {
      const imagesList = currentDisco.imagenes || [];
      const activeImg = imagesList[selectedImageIndex]?.url || imagesList[0]?.url;
      openImageLightbox(activeImg, currentDisco.disco);
      return;
    }

    // 3. Reproducir audio de canción
    const playBtn = e.target.closest('[data-action="play-track"]');
    if (playBtn) {
      toggleTrackPreviewAudio(
        playBtn.dataset.audio,
        playBtn.dataset.trackName,
        playBtn.dataset.discoName,
        playBtn
      );
      return;
    }

    // 4. Abrir popup de letra
    const lyricsBtn = e.target.closest('[data-action="open-lyrics"]');
    if (lyricsBtn) {
      openLyricsModal({
        trackName: lyricsBtn.dataset.trackName,
        discoName: lyricsBtn.dataset.discoName,
        letraUrl: lyricsBtn.dataset.letra,
      });
      return;
    }

    // 5. Abrir video de YouTube
    const videoBtn = e.target.closest('[data-action="open-video"]');
    if (videoBtn) {
      openVideoModal(videoBtn.dataset.videoId, videoBtn.dataset.videoTitle);
    }
  });
}

async function initDiscoPage() {
  initHeaderAndDrawer();
  setupDiscoEvents();

  try {
    const discos = await loadDiscografiaData();
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get('id') || params.get('slug');
    currentDisco = findDiscoById(discos, targetId);
    renderDiscoPage(currentDisco);
  } catch (err) {
    console.error('Error cargando disco:', err);
    if (mainContainerEl) {
      mainContainerEl.innerHTML = `
        <div class="disc-empty-state">
          <h3>No se pudo cargar la información del disco</h3>
          <p><a href="./discografia.html" style="color: var(--disc-gold);">← Volver a la Discografía</a></p>
        </div>
      `;
    }
  }
}

initDiscoPage();

