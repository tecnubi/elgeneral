/**
 * cancion.js — Lógica de la página de detalle de cada canción (cancion.html)
 * Incluye reproductor de audio con línea de tiempo, letra (.md) en formato mono
 * con botón de copiar, videos de la canción e información adicional (.md).
 */

import './page-transition.js';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  loadDiscografiaData,
  findCancion,
  DEFAULT_SONG_IMAGE,
  extractYoutubeId,
  getYoutubeThumbnail,
  fetchMarkdownContent,
  escapeHtml,
  formatSeconds,
  openVideoModal,
  showDiscografiaToast,
  initHeaderAndDrawer,
} from './utils/discografiaData.js';
import { renderCommentsSectionHtml, initCommentsWidget } from './utils/commentsWidget.js';

const mainContainerEl = document.getElementById('cancion-main-container');
const bcDiscoEl = document.getElementById('bc-cancion-disco');
const bcTitleEl = document.getElementById('bc-cancion-title');
const volverBtnEl = document.getElementById('cancion-volver-btn');

let currentTrack = null;
let currentDisco = null;
let songAudio = null;
let rawLyricsText = '';

const PLAY_BTN_INNER = `
  <img src="./discografia/iconos/play.svg" alt="" />
  <span>Play</span>
`;

const PAUSE_BTN_INNER = `
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="none" stroke="#F3BB33" stroke-width="5.5"></circle>
    <rect x="22" y="20" width="7" height="24" rx="2" fill="#F3BB33"></rect>
    <rect x="35" y="20" width="7" height="24" rx="2" fill="#F3BB33"></rect>
  </svg>
  <span>Pausa</span>
`;

function parseDurationToSeconds(durStr = '') {
  if (!durStr || typeof durStr !== 'string') return 0;
  const parts = durStr.trim().split(':').map(Number);
  if (parts.some(n => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function resolveAudioUrl(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed, window.location.href).href;
  } catch {
    return encodeURI(trimmed);
  }
}

function updateRangeBackground(rangeEl) {
  if (!rangeEl) return;
  const min = Number(rangeEl.min || 0);
  const max = Number(rangeEl.max || 100);
  const val = Number(rangeEl.value || 0);
  const pct = max > min ? Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100)) : 0;
  rangeEl.style.background = `linear-gradient(to right, #f3bb33 0%, #f3bb33 ${pct}%, rgba(243, 187, 51, 0.28) ${pct}%, rgba(243, 187, 51, 0.28) 100%)`;
}

function setupAudioPlayer(track) {
  const playToggleBtn = document.getElementById('cancion-play-toggle-btn');
  const rangeEl = document.getElementById('cancion-audio-range');
  const timeEl = document.getElementById('cancion-time-display');

  if (!playToggleBtn || !rangeEl || !timeEl) return;

  const audioSrc = resolveAudioUrl(track.audio);
  const fallbackDuration = parseDurationToSeconds(track.duracion);
  if (fallbackDuration > 0) {
    rangeEl.max = String(fallbackDuration);
  }
  rangeEl.value = '0';
  timeEl.textContent = '0:00';
  updateRangeBackground(rangeEl);

  if (songAudio) {
    songAudio.pause();
    songAudio.src = '';
    songAudio = null;
  }

  let pendingSeekTime = null;
  let isSeeking = false;

  const syncDuration = () => {
    if (songAudio && Number.isFinite(songAudio.duration) && songAudio.duration > 0) {
      rangeEl.max = String(songAudio.duration);
      updateRangeBackground(rangeEl);
    }
  };

  songAudio = new Audio();
  songAudio.preload = 'metadata';

  songAudio.addEventListener('loadedmetadata', () => {
    syncDuration();
    if (pendingSeekTime !== null && Number.isFinite(songAudio.duration) && songAudio.duration > 0) {
      songAudio.currentTime = Math.min(pendingSeekTime, songAudio.duration);
      pendingSeekTime = null;
    }
  });

  songAudio.addEventListener('durationchange', syncDuration);

  songAudio.addEventListener('play', () => {
    playToggleBtn.innerHTML = PAUSE_BTN_INNER;
  });

  songAudio.addEventListener('pause', () => {
    playToggleBtn.innerHTML = PLAY_BTN_INNER;
  });

  songAudio.addEventListener('timeupdate', () => {
    syncDuration();
    if (!isSeeking) {
      const current = songAudio.currentTime || 0;
      rangeEl.value = String(current);
      updateRangeBackground(rangeEl);
      timeEl.textContent = formatSeconds(current);
    }
  });

  songAudio.addEventListener('ended', () => {
    playToggleBtn.innerHTML = PLAY_BTN_INNER;
    rangeEl.value = '0';
    updateRangeBackground(rangeEl);
    timeEl.textContent = '0:00';
  });

  songAudio.addEventListener('error', () => {
    playToggleBtn.innerHTML = PLAY_BTN_INNER;
    showDiscografiaToast(`El archivo de audio para "${track.nombre}" aún no está disponible`);
  });

  if (audioSrc) {
    songAudio.src = audioSrc;
  }

  playToggleBtn.addEventListener('click', () => {
    if (!audioSrc) {
      showDiscografiaToast(`Audio de "${track.nombre}" próximamente disponible`);
      return;
    }

    if (songAudio.error) {
      songAudio.src = audioSrc;
      songAudio.load();
    }

    if (songAudio.paused) {
      songAudio
        .play()
        .then(() => {
          playToggleBtn.innerHTML = PAUSE_BTN_INNER;
        })
        .catch(() => {
          playToggleBtn.innerHTML = PLAY_BTN_INNER;
          showDiscografiaToast(`Audio de "${track.nombre}" no disponible en este momento`);
        });
    } else {
      songAudio.pause();
      playToggleBtn.innerHTML = PLAY_BTN_INNER;
    }
  });

  const commitSeek = () => {
    if (!isSeeking) return;
    isSeeking = false;
    const targetTime = Number(rangeEl.value);
    if (!songAudio || !audioSrc || !Number.isFinite(targetTime)) return;
    if (Number.isFinite(songAudio.duration) && songAudio.duration > 0) {
      songAudio.currentTime = Math.min(Math.max(0, targetTime), songAudio.duration);
    } else {
      pendingSeekTime = Math.max(0, targetTime);
    }
  };

  rangeEl.addEventListener('input', () => {
    isSeeking = true;
    updateRangeBackground(rangeEl);
    timeEl.textContent = formatSeconds(Number(rangeEl.value));
  });

  rangeEl.addEventListener('change', commitSeek);
  rangeEl.addEventListener('pointerup', commitSeek);
  rangeEl.addEventListener('touchend', commitSeek);
}

async function loadLyricsAndDatos(track, disco) {
  const lyricsCanvasEl = document.getElementById('cancion-lyrics-canvas');
  const datosSectionEl = document.getElementById('cancion-datos-section');
  const datosCanvasEl = document.getElementById('cancion-datos-canvas');

  // 1. Cargar Letra (.md)
  if (lyricsCanvasEl) {
    const { ok, text } = await fetchMarkdownContent(track.letra);
    if (ok && text) {
      rawLyricsText = text;
      lyricsCanvasEl.innerHTML = `
        <div class="disc-lyrics-heading">${escapeHtml(track.nombre)}</div>
        <pre class="disc-lyrics-pre">${escapeHtml(text)}</pre>
      `;
    } else {
      const fallbackLyrics = `Letra oficial de "${track.nombre}" (${disco.disco}, ${disco.fecha}) próximamente disponible.`;
      rawLyricsText = fallbackLyrics;
      lyricsCanvasEl.innerHTML = `
        <div class="disc-lyrics-heading">${escapeHtml(track.nombre)}</div>
        <pre class="disc-lyrics-pre">${escapeHtml(fallbackLyrics)}</pre>
      `;
    }
  }

  // 2. Cargar Información / Datos de interés (.md)
  if (datosSectionEl && datosCanvasEl) {
    if (!track.datos) {
      datosSectionEl.style.display = 'none';
      return;
    }

    const { ok, text } = await fetchMarkdownContent(track.datos);
    if (ok && text) {
      const rawHtml = marked.parse(text);
      datosCanvasEl.innerHTML = DOMPurify.sanitize(rawHtml);
      datosSectionEl.style.display = 'block';
    } else {
      const compositor =
        disco.creditos?.[0]?.nombre || 'Edgardo Franco';
      datosCanvasEl.innerHTML = `
        <p><strong>Escrita por: ${escapeHtml(compositor)}</strong></p>
        <p><strong>Spotify</strong><br /><a href="https://open.spotify.com/intl-es/artist/1fqHLAKthJsVYcukjFrroK" target="_blank" rel="noopener noreferrer">Agregar a la PlayList</a></p>
        <p><strong>Apple Music</strong><br /><a href="https://music.apple.com/us/artist/el-general/332027" target="_blank" rel="noopener noreferrer">Agregar a la PlayList</a></p>
        <p><strong>Amazon Music</strong><br /><a href="https://www.amazon.com/music/player/artists/B000S2A10Y/el-general" target="_blank" rel="noopener noreferrer">Agregar a la PlayList</a></p>
      `;
      datosSectionEl.style.display = 'block';
    }
  }
}

function renderCancionPage(track, disco) {
  if (!mainContainerEl || !track || !disco) return;

  const discoHref = `./disco.html?id=${encodeURIComponent(disco.id)}`;

  document.title = `${track.nombre} — ${disco.disco} | El General Legacy`;
  if (bcDiscoEl) {
    bcDiscoEl.textContent = disco.disco;
    bcDiscoEl.href = discoHref;
  }
  if (bcTitleEl) {
    bcTitleEl.textContent = track.nombre;
  }
  if (volverBtnEl) {
    volverBtnEl.href = discoHref;
  }

  // Videos que pertenecen a la canción
  const trackVideos = [];
  (track.videos || []).forEach((vUrl, idx) => {
    const ytId = extractYoutubeId(vUrl);
    if (ytId) {
      const suffix = (track.videos || []).length > 1 && idx > 0 ? ` (Video ${idx + 1})` : '';
      trackVideos.push({
        ytId,
        title: `El General - ${track.nombre}${suffix}`,
        thumb: getYoutubeThumbnail(ytId),
      });
    }
  });

  const videosSectionHtml =
    trackVideos.length > 0
      ? `
        <section class="disc-section-block">
          <h2 class="disc-section-heading">
            <img src="./discografia/iconos/videos.svg" alt="" />
            <span>VIDEOS</span>
          </h2>
          <div class="disc-section-card">
            <div class="disco-videos-grid">
              ${trackVideos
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
    <!-- Card Principal de la Canción -->
    <section class="cancion-hero-card">
      <div class="cancion-top-grid">
        <div class="cancion-default-img-box">
          <img
            src="${escapeHtml(DEFAULT_SONG_IMAGE)}"
            alt="${escapeHtml(track.nombre)}"
            class="cancion-default-img"
          />
        </div>

        <div class="cancion-meta-col">
          <div class="cancion-kicker">
            <img src="./discografia/iconos/cancion.svg" alt="" />
            <span>CANCIÓN</span>
          </div>

          <h1 class="cancion-main-title">${escapeHtml(track.nombre)}</h1>

          <div class="cancion-info-rows">
            <div class="cancion-info-row">
              <span class="cancion-info-label">
                <img src="./discografia/iconos/categoria.svg" alt="" />
                <span>ALBUM</span>
              </span>
              <span class="cancion-info-val">
                <a href="${discoHref}">${escapeHtml(disco.disco)}</a>
              </span>
            </div>

            <div class="cancion-info-row">
              <span class="cancion-info-label">
                <img src="./discografia/iconos/year.svg" alt="" />
                <span>AÑO</span>
              </span>
              <span class="cancion-info-val">${escapeHtml(disco.fecha)}</span>
            </div>

            <div class="cancion-info-row">
              <span class="cancion-info-label">
                <img src="./discografia/iconos/duracion.svg" alt="" />
                <span>DURACIÓN</span>
              </span>
              <span class="cancion-info-val">${escapeHtml(track.duracion)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Reproductor inferior de ancho completo -->
      <div class="cancion-player-bar">
        <button
          type="button"
          class="cancion-play-toggle-btn"
          id="cancion-play-toggle-btn"
          aria-label="Reproducir o pausar canción"
        >
          ${PLAY_BTN_INNER}
        </button>

        <div class="cancion-timeline-wrap">
          <input
            type="range"
            id="cancion-audio-range"
            class="cancion-timeline-range"
            min="0"
            max="100"
            step="0.1"
            value="0"
            aria-label="Línea de tiempo de la canción"
          />
        </div>

        <div class="cancion-time-display" id="cancion-time-display">0:00</div>
      </div>
    </section>

    <!-- Sección Letra -->
    <section class="cancion-lyrics-card">
      <div class="cancion-lyrics-topbar">
        <h2 class="cancion-lyrics-title">
          <img src="./discografia/iconos/letra.svg" alt="" />
          <span>Letra</span>
        </h2>

        <button
          type="button"
          class="cancion-copy-btn"
          id="cancion-copy-lyrics-btn"
          title="Copiar letra"
          aria-label="Copiar letra"
        >
          <img src="./discografia/iconos/copiar.svg" alt="Copiar" />
        </button>
      </div>

      <div class="disc-lyrics-canvas" id="cancion-lyrics-canvas">
        <div class="disc-lyrics-heading">${escapeHtml(track.nombre)}</div>
        <pre class="disc-lyrics-pre">Cargando letra...</pre>
      </div>
    </section>

    <!-- Sección Videos -->
    ${videosSectionHtml}

    <!-- Sección Información / Datos de Interés -->
    <section class="disc-section-block" id="cancion-datos-section">
      <h2 class="disc-section-heading">
        <img src="./discografia/iconos/datos_interes.svg" alt="" />
        <span>DATOS DE INTERÉS</span>
      </h2>
      <div class="disc-section-card">
        <div class="cancion-datos-canvas" id="cancion-datos-canvas">
          Cargando información...
        </div>
      </div>
    </section>

    <!-- Sección de Comentarios Moderados -->
    ${renderCommentsSectionHtml('COMENTARIOS DE LA CANCIÓN')}
  `;

  setupAudioPlayer(track);
  loadLyricsAndDatos(track, disco);
  initCommentsWidget({
    sectionType: 'cancion',
    itemId: `${disco.id}__${track.id}`,
    itemTitle: `${track.nombre} — ${disco.disco}`,
  });
}

function setupCancionEvents() {
  mainContainerEl?.addEventListener('click', e => {
    const copyBtn = e.target.closest('#cancion-copy-lyrics-btn');
    if (copyBtn) {
      if (!rawLyricsText) return;
      navigator.clipboard.writeText(rawLyricsText).then(() => {
        showDiscografiaToast('¡Letra copiada al portapapeles!');
      });
      return;
    }

    const videoBtn = e.target.closest('[data-action="open-video"]');
    if (videoBtn) {
      openVideoModal(videoBtn.dataset.videoId, videoBtn.dataset.videoTitle);
    }
  });
}

async function initCancionPage() {
  initHeaderAndDrawer();
  setupCancionEvents();

  try {
    const discos = await loadDiscografiaData();
    const params = new URLSearchParams(window.location.search);
    const trackId = params.get('id') || params.get('cancion') || params.get('slug');
    const discoId = params.get('disco') || params.get('album');

    const found = findCancion(discos, trackId, discoId);
    if (!found) {
      throw new Error('Canción no encontrada');
    }

    currentTrack = found.track;
    currentDisco = found.disco;
    renderCancionPage(currentTrack, currentDisco);
  } catch (err) {
    console.error('Error cargando canción:', err);
    if (mainContainerEl) {
      mainContainerEl.innerHTML = `
        <div class="disc-empty-state">
          <h3>No se pudo cargar la información de la canción</h3>
          <p><a href="./discografia.html" style="color: var(--disc-gold);">← Volver a la Discografía</a></p>
        </div>
      `;
    }
  }
}

initCancionPage();

