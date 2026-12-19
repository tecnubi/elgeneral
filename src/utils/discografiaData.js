/**
 * discografiaData.js — Utilidades de datos, reproductor, modales y helpers
 * para discografia.html, disco.html y cancion.html
 */

const DISCOS_JSON_PATHS = [
  './discografia/discos.json',
  '/discografia/discos.json'
];

export const DEFAULT_SONG_IMAGE = './discografia/iconos/imagen_canciones.png';
export const FALLBACK_ICON_IMAGE = './discografia/iconos/cancion.svg';
export const SPOTIFY_ARTIST_URL = 'https://open.spotify.com/intl-es/artist/1fqHLAKthJsVYcukjFrroK';

/**
 * Convierte un texto en un slug URL-friendly determinista
 */
export function slugify(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Carga y normaliza los discos desde discografia/discos.json
 */
let cachedDiscos = null;

export async function loadDiscografiaData() {
  if (cachedDiscos) return cachedDiscos;

  let rawData = null;
  for (const path of DISCOS_JSON_PATHS) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (res.ok) {
        rawData = await res.json();
        break;
      }
    } catch (err) {
      // Intentar siguiente ruta
    }
  }

  if (!Array.isArray(rawData)) {
    throw new Error('No se pudo cargar discografia/discos.json');
  }

  const usedDiscoSlugs = new Map();

  cachedDiscos = rawData.map((item, index) => {
    let baseSlug = item.id || item.slug || slugify(item.disco || `disco-${index + 1}`);
    if (usedDiscoSlugs.has(baseSlug)) {
      const count = usedDiscoSlugs.get(baseSlug) + 1;
      usedDiscoSlugs.set(baseSlug, count);
      baseSlug = `${baseSlug}-${count}`;
    } else {
      usedDiscoSlugs.set(baseSlug, 1);
    }

    const usedTrackSlugs = new Map();
    const tracklist = Array.isArray(item.tracklist)
      ? item.tracklist.map((track, tIdx) => {
          let tSlug = track.id || track.slug || slugify(track.nombre || `tema-${tIdx + 1}`);
          if (usedTrackSlugs.has(tSlug)) {
            const c = usedTrackSlugs.get(tSlug) + 1;
            usedTrackSlugs.set(tSlug, c);
            tSlug = `${tSlug}-${c}`;
          } else {
            usedTrackSlugs.set(tSlug, 1);
          }

          const cleanVideos = Array.isArray(track.videos)
            ? track.videos.map(v => (v || '').trim()).filter(Boolean)
            : [];

          return {
            ...track,
            id: tSlug,
            index: tIdx + 1,
            discoId: baseSlug,
            discoNombre: item.disco,
            discoFecha: item.fecha || '',
            discoCategoria: item.categoria || 'Album',
            duracion: track.duracion || '--:--',
            videos: cleanVideos,
            spotify: track.spotify || SPOTIFY_ARTIST_URL,
          };
        })
      : [];

    return {
      ...item,
      id: baseSlug,
      index,
      categoria: item.categoria || 'Album',
      fecha: item.fecha || '',
      formatos: Array.isArray(item.formatos) ? item.formatos : [],
      estilos: Array.isArray(item.estilos) ? item.estilos : [],
      sello: Array.isArray(item.sello) ? item.sello : [],
      imagenes: Array.isArray(item.imagenes) ? item.imagenes : [],
      creditos: Array.isArray(item.creditos) ? item.creditos : [],
      tracklist,
    };
  });

  return cachedDiscos;
}

/**
 * Busca un disco por su id/slug (o nombre)
 */
export function findDiscoById(discos, idOrSlug) {
  if (!discos || !discos.length) return null;
  if (!idOrSlug) return discos[0];
  const target = slugify(idOrSlug);
  return (
    discos.find(d => d.id === idOrSlug || d.id === target || slugify(d.disco) === target) ||
    discos[0]
  );
}

/**
 * Busca una canción por id de canción y opcionalmente id de disco
 */
export function findCancion(discos, cancionId, discoId = null) {
  if (!discos || !discos.length) return null;
  const targetTrack = cancionId ? slugify(cancionId) : null;
  const targetDisco = discoId ? slugify(discoId) : null;

  if (targetDisco) {
    const disco = findDiscoById(discos, targetDisco);
    if (disco) {
      if (!targetTrack && disco.tracklist.length > 0) {
        return { track: disco.tracklist[0], disco };
      }
      const found = disco.tracklist.find(
        t => t.id === cancionId || t.id === targetTrack || slugify(t.nombre) === targetTrack
      );
      if (found) return { track: found, disco };
    }
  }

  if (targetTrack) {
    for (const disco of discos) {
      const found = disco.tracklist.find(
        t => t.id === cancionId || t.id === targetTrack || slugify(t.nombre) === targetTrack
      );
      if (found) return { track: found, disco };
    }
  }

  // Fallback a la primera canción del primer disco
  const firstDisco = discos[0];
  const firstTrack = firstDisco?.tracklist?.[0] || null;
  return firstTrack ? { track: firstTrack, disco: firstDisco } : null;
}

/**
 * Devuelve las URLs desde un campo de imagen (soporta array [webp, jpg], objeto { url: [...] } o string)
 */
export function getImageSources(imgField, defaultImg = FALLBACK_ICON_IMAGE) {
  if (!imgField) {
    return { isDualFormat: false, webp: null, jpg: defaultImg, single: defaultImg, fallback: defaultImg };
  }
  if (typeof imgField === 'string') {
    const trimmed = imgField.trim();
    const validSingle = trimmed || defaultImg;
    return { isDualFormat: false, webp: null, jpg: validSingle, single: validSingle, fallback: defaultImg };
  }
  if (Array.isArray(imgField)) {
    const valid = imgField.map(u => (typeof u === 'string' ? u.trim() : '')).filter(Boolean);
    if (valid.length >= 2) {
      const webpUrl = valid.find(u => /\.webp(\?.*)?$/i.test(u)) || valid[0];
      const jpgUrl = valid.find(u => /\.jpe?g(\?.*)?$/i.test(u)) || valid[1] || valid[0];
      return {
        isDualFormat: true,
        webp: webpUrl,
        jpg: jpgUrl,
        single: jpgUrl,
        fallback: defaultImg,
      };
    }
    const singleUrl = valid[0] || defaultImg;
    return { isDualFormat: false, webp: null, jpg: singleUrl, single: singleUrl, fallback: defaultImg };
  }
  if (imgField.url) {
    return getImageSources(imgField.url, defaultImg);
  }
  return { isDualFormat: false, webp: null, jpg: defaultImg, single: defaultImg, fallback: defaultImg };
}

/**
 * Construye un tag <picture> cuando el JSON provee las 2 URLs (webp en primera opción y jpg como respaldo),
 * o un tag <img> simple cuando solo hay una URL. Si las URLs no existen (404) o están vacías,
 * muestra el icono cancion.svg como respaldo final.
 */
export function buildImgTag(imgField, alt = '', className = '', defaultImg = FALLBACK_ICON_IMAGE) {
  const { isDualFormat, webp, jpg, single, fallback } = getImageSources(imgField, defaultImg);
  const safeAlt = escapeHtml(alt);
  const safeFallback = escapeHtml(fallback);

  if (isDualFormat && webp && jpg) {
    return `<picture class="disc-picture"><source srcset="${escapeHtml(webp)}" type="image/webp" /><img src="${escapeHtml(jpg)}" data-fallback="${safeFallback}" alt="${safeAlt}" class="${className}" loading="lazy" onerror="const s=this.parentElement&&this.parentElement.querySelectorAll('source');if(s&&s.length){s.forEach(el=>el.remove());return;}if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.classList.add('is-fallback-icon');this.src=this.dataset.fallback;this.dataset.fallback='';}" /></picture>`;
  }

  const isAlreadyFallback = single === fallback;
  const finalClass = isAlreadyFallback ? `${className} is-fallback-icon`.trim() : className;

  return `<img src="${escapeHtml(single)}" data-fallback="${safeFallback}" alt="${safeAlt}" class="${finalClass}" loading="lazy" onerror="if(this.dataset.fallback && this.src !== this.dataset.fallback){this.classList.add('is-fallback-icon');this.src=this.dataset.fallback;this.dataset.fallback='';}" />`;
}

/**
 * Mapea el formato ("Cassette", "LP", "CD") a su icono SVG y etiqueta en español
 */
export function getFormatMeta(formatStr = '') {
  const norm = formatStr.trim().toLowerCase();
  if (norm.includes('cassette') || norm.includes('casete')) {
    return { icon: './discografia/iconos/casete.svg', label: 'Casete' };
  }
  if (norm === 'lp' || norm.includes('vinil') || norm.includes('vinyl')) {
    return { icon: './discografia/iconos/vinilo.svg', label: 'Vinilo' };
  }
  if (norm.includes('cd')) {
    return { icon: './discografia/iconos/cd.svg', label: 'CD' };
  }
  return { icon: './discografia/iconos/cd.svg', label: formatStr };
}

/**
 * Extrae el ID de video de YouTube de cualquier URL común (youtu.be, youtube.com/watch, embed)
 */
export function extractYoutubeId(url = '') {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const u = new URL(trimmed);
    if (u.hostname.includes('youtu.be')) {
      return u.pathname.replace(/^\/+/, '').split('/')[0] || null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const parts = u.pathname.split('/').filter(Boolean);
      const embedIdx = parts.indexOf('embed');
      if (embedIdx !== -1 && parts[embedIdx + 1]) return parts[embedIdx + 1];
      const shortsIdx = parts.indexOf('shorts');
      if (shortsIdx !== -1 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];
    }
  } catch (e) {
    // Fallback regex
    const m = trimmed.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }
  return null;
}

export function getYoutubeThumbnail(videoId) {
  if (!videoId) return DEFAULT_SONG_IMAGE;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Descarga un archivo Markdown (.md) de letra o datos.
 * Si falla por CORS o porque el archivo aún no fue subido al servidor remoto,
 * intenta cargarlo de forma local relativa y devuelve un estado claro.
 */
const mdCache = new Map();

export async function fetchMarkdownContent(url) {
  if (!url || typeof url !== 'string') {
    return { ok: false, text: '' };
  }

  if (mdCache.has(url)) {
    return mdCache.get(url);
  }

  const candidates = [url];
  try {
    const parsed = new URL(url);
    if (parsed.pathname) {
      candidates.push(`.${parsed.pathname}`);
      candidates.push(parsed.pathname);
    }
  } catch (_) {
    // Ya es ruta relativa
  }

  for (const candidate of candidates) {
    try {
      const res = await fetch(candidate);
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        const text = await res.text();
        // Evitar tomar el fallback HTML de SPA (index.html) como si fuera el archivo .md
        if (
          !contentType.includes('text/html') &&
          !text.trim().toLowerCase().startsWith('<!doctype html') &&
          !text.trim().toLowerCase().startsWith('<html')
        ) {
          const result = { ok: true, text: text.trim() };
          mdCache.set(url, result);
          return result;
        }
      }
    } catch (_) {
      // Continuar con el siguiente candidato
    }
  }

  const fallbackResult = { ok: false, text: '' };
  mdCache.set(url, fallbackResult);
  return fallbackResult;
}

/**
 * Escapa caracteres HTML especiales
 */
export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formatea segundos numéricos a M:SS
 */
export function formatSeconds(sec = 0) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

/* ═══════════════════════════════════════════════════════════════
   REPRODUCTOR DE AUDIO COMPARTIDO (PARA TABLAS DE CANCIONES)
═══════════════════════════════════════════════════════════════ */
let sharedAudio = null;
let currentPlayingUrl = null;
let currentPlayBtn = null;
let currentTrackName = '';
let currentDiscoName = '';
let isAudioBarSeeking = false;
let pendingAudioBarSeekTime = null;

const PLAY_ICON_HTML = `<img src="./discografia/iconos/play.svg" alt="Play" class="track-play-icon" />`;
const PAUSE_ICON_HTML = `
  <svg viewBox="0 0 64 64" class="track-play-icon" aria-hidden="true">
    <circle cx="32" cy="32" r="27" fill="none" stroke="#F3BB33" stroke-width="6"></circle>
    <rect x="22" y="20" width="7" height="24" rx="2" fill="#F3BB33"></rect>
    <rect x="35" y="20" width="7" height="24" rx="2" fill="#F3BB33"></rect>
  </svg>
`;

function updateAudioBarRangeVisual(rangeEl) {
  if (!rangeEl) return;
  const min = Number(rangeEl.min || 0);
  const max = Number(rangeEl.max || 100);
  const val = Number(rangeEl.value || 0);
  const pct = max > min ? Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100)) : 0;
  rangeEl.style.background = `linear-gradient(to right, #f3bb33 0%, #f3bb33 ${pct}%, rgba(243, 187, 51, 0.28) ${pct}%, rgba(243, 187, 51, 0.28) 100%)`;
}

function syncPlayButtonsUI(isPlaying) {
  if (currentPlayBtn && currentPlayBtn.isConnected) {
    currentPlayBtn.classList.toggle('is-playing', isPlaying);
    currentPlayBtn.innerHTML = isPlaying ? PAUSE_ICON_HTML : PLAY_ICON_HTML;
  }
  const barToggleBtn = document.getElementById('disc-bottom-player-toggle');
  if (barToggleBtn) {
    barToggleBtn.classList.toggle('is-playing', isPlaying);
    barToggleBtn.innerHTML = isPlaying ? PAUSE_ICON_HTML : PLAY_ICON_HTML;
    barToggleBtn.setAttribute(
      'aria-label',
      isPlaying ? `Pausar ${currentTrackName}` : `Reproducir ${currentTrackName}`
    );
  }
}

function syncBottomAudioDuration() {
  const rangeEl = document.getElementById('disc-bottom-player-range');
  if (!rangeEl || !sharedAudio) return;
  if (Number.isFinite(sharedAudio.duration) && sharedAudio.duration > 0) {
    rangeEl.max = String(sharedAudio.duration);
    updateAudioBarRangeVisual(rangeEl);
  }
}

function syncBottomAudioProgress() {
  const rangeEl = document.getElementById('disc-bottom-player-range');
  const timeEl = document.getElementById('disc-bottom-player-time');
  if (!rangeEl || !timeEl || !sharedAudio) return;

  syncBottomAudioDuration();
  if (!isAudioBarSeeking) {
    const current = sharedAudio.currentTime || 0;
    rangeEl.value = String(current);
    updateAudioBarRangeVisual(rangeEl);
    timeEl.textContent = formatSeconds(current);
  }
}

function closeBottomAudioPlayer() {
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  syncPlayButtonsUI(false);
  currentPlayingUrl = null;
  currentPlayBtn = null;
  pendingAudioBarSeekTime = null;
  isAudioBarSeeking = false;

  const bar = document.getElementById('disc-bottom-player');
  if (bar) {
    bar.classList.remove('is-open');
    bar.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('has-disc-audio-bar');
}

function ensureBottomAudioPlayer() {
  let bar = document.getElementById('disc-bottom-player');
  if (bar) return bar;

  bar = document.createElement('aside');
  bar.id = 'disc-bottom-player';
  bar.className = 'disc-bottom-player';
  bar.setAttribute('aria-label', 'Reproductor de audio');
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = `
    <div class="disc-bottom-player-inner">
      <div class="disc-bottom-player-left">
        <button type="button" id="disc-bottom-player-toggle" class="disc-bottom-player-toggle" aria-label="Reproducir o pausar">
          ${PLAY_ICON_HTML}
        </button>
        <div class="disc-bottom-player-meta">
          <span id="disc-bottom-player-album" class="disc-bottom-player-album"></span>
          <span id="disc-bottom-player-title" class="disc-bottom-player-title"></span>
        </div>
      </div>

      <div class="disc-bottom-player-progress">
        <input
          type="range"
          id="disc-bottom-player-range"
          class="cancion-timeline-range disc-bottom-player-range"
          min="0"
          max="100"
          step="0.1"
          value="0"
          aria-label="Progreso de la canción"
        />
        <span id="disc-bottom-player-time" class="disc-bottom-player-time">0:00</span>
      </div>

      <button type="button" id="disc-bottom-player-close" class="disc-bottom-player-close" aria-label="Cerrar reproductor" title="Cerrar y detener música">
        ✕
      </button>
    </div>
  `;

  document.body.appendChild(bar);

  const toggleBtn = document.getElementById('disc-bottom-player-toggle');
  const rangeEl = document.getElementById('disc-bottom-player-range');
  const timeEl = document.getElementById('disc-bottom-player-time');
  const closeBtn = document.getElementById('disc-bottom-player-close');

  toggleBtn.addEventListener('click', () => {
    if (!sharedAudio || !currentPlayingUrl) return;
    if (sharedAudio.paused) {
      sharedAudio.play().catch(() => {
        showDiscografiaToast(`Audio de "${currentTrackName}" no disponible en este momento`);
      });
    } else {
      sharedAudio.pause();
    }
  });

  const commitSeek = () => {
    if (!isAudioBarSeeking) return;
    isAudioBarSeeking = false;
    const targetTime = Number(rangeEl.value);
    if (!sharedAudio || !currentPlayingUrl || !Number.isFinite(targetTime)) return;
    if (Number.isFinite(sharedAudio.duration) && sharedAudio.duration > 0) {
      sharedAudio.currentTime = Math.min(Math.max(0, targetTime), sharedAudio.duration);
    } else {
      pendingAudioBarSeekTime = Math.max(0, targetTime);
    }
  };

  rangeEl.addEventListener('input', () => {
    isAudioBarSeeking = true;
    updateAudioBarRangeVisual(rangeEl);
    timeEl.textContent = formatSeconds(Number(rangeEl.value));
  });

  rangeEl.addEventListener('change', commitSeek);
  rangeEl.addEventListener('pointerup', commitSeek);
  rangeEl.addEventListener('touchend', commitSeek);

  closeBtn.addEventListener('click', closeBottomAudioPlayer);

  return bar;
}

function openBottomAudioPlayer(trackName, discoName) {
  const bar = ensureBottomAudioPlayer();
  const albumEl = document.getElementById('disc-bottom-player-album');
  const titleEl = document.getElementById('disc-bottom-player-title');

  if (albumEl) albumEl.textContent = discoName || 'Discografía';
  if (titleEl) titleEl.textContent = trackName || '';

  bar.classList.add('is-open');
  bar.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-disc-audio-bar');
}

export function toggleTrackPreviewAudio(audioUrl, trackName, discoName, btnEl) {
  if (!audioUrl) {
    showDiscografiaToast(`Audio de "${trackName}" próximamente disponible`);
    return;
  }

  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'metadata';

    sharedAudio.addEventListener('loadedmetadata', () => {
      syncBottomAudioDuration();
      if (pendingAudioBarSeekTime !== null && Number.isFinite(sharedAudio.duration) && sharedAudio.duration > 0) {
        sharedAudio.currentTime = Math.min(pendingAudioBarSeekTime, sharedAudio.duration);
        pendingAudioBarSeekTime = null;
      }
    });

    sharedAudio.addEventListener('durationchange', syncBottomAudioDuration);
    sharedAudio.addEventListener('timeupdate', syncBottomAudioProgress);
    sharedAudio.addEventListener('play', () => syncPlayButtonsUI(true));
    sharedAudio.addEventListener('pause', () => syncPlayButtonsUI(false));

    sharedAudio.addEventListener('ended', () => {
      syncPlayButtonsUI(false);
      const rangeEl = document.getElementById('disc-bottom-player-range');
      const timeEl = document.getElementById('disc-bottom-player-time');
      if (rangeEl) {
        rangeEl.value = '0';
        updateAudioBarRangeVisual(rangeEl);
      }
      if (timeEl) timeEl.textContent = '0:00';
    });

    sharedAudio.addEventListener('error', () => {
      showDiscografiaToast(`No se pudo reproducir el audio de "${currentTrackName || trackName}"`);
      syncPlayButtonsUI(false);
    });
  }

  // Si es la misma canción que está sonando
  if (currentPlayingUrl === audioUrl && !sharedAudio.paused) {
    sharedAudio.pause();
    return;
  }

  // Restaurar botón anterior si había otro activo
  if (currentPlayBtn && currentPlayBtn !== btnEl) {
    currentPlayBtn.classList.remove('is-playing');
    currentPlayBtn.innerHTML = PLAY_ICON_HTML;
  }

  const isNewTrack = currentPlayingUrl !== audioUrl;
  if (isNewTrack) {
    sharedAudio.src = audioUrl;
    currentPlayingUrl = audioUrl;
    pendingAudioBarSeekTime = null;
    isAudioBarSeeking = false;
  }

  currentTrackName = trackName || '';
  currentDiscoName = discoName || '';
  currentPlayBtn = btnEl;

  ensureBottomAudioPlayer();
  if (isNewTrack) {
    const rangeEl = document.getElementById('disc-bottom-player-range');
    const timeEl = document.getElementById('disc-bottom-player-time');
    if (rangeEl) {
      rangeEl.max = '100';
      rangeEl.value = '0';
      updateAudioBarRangeVisual(rangeEl);
    }
    if (timeEl) timeEl.textContent = '0:00';
  }

  sharedAudio
    .play()
    .then(() => {
      openBottomAudioPlayer(currentTrackName, currentDiscoName);
      syncPlayButtonsUI(true);
    })
    .catch(() => {
      showDiscografiaToast(`Audio de "${trackName}" no disponible en este momento`);
      syncPlayButtonsUI(false);
    });
}

/* ═══════════════════════════════════════════════════════════════
   TOAST Y MODALES COMPARTIDOS (LETRA, VIDEO, GALERÍA LIGHTBOX)
═══════════════════════════════════════════════════════════════ */
export function showDiscografiaToast(message) {
  let toast = document.getElementById('discografia-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'discografia-toast';
    toast.className = 'disc-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

/**
 * Abre el Popup Modal con la letra de una canción (.md)
 */
export async function openLyricsModal({ trackName, discoName, letraUrl }) {
  let modal = document.getElementById('disc-lyrics-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'disc-lyrics-modal';
    modal.className = 'disc-modal-overlay';
    modal.innerHTML = `
      <div class="disc-modal-card disc-lyrics-modal-card" role="dialog" aria-modal="true" aria-labelledby="disc-lyrics-modal-title">
        <div class="disc-modal-header">
          <div class="disc-modal-title-group">
            <img src="./discografia/iconos/letra.svg" alt="" class="disc-modal-icon" />
            <div>
              <h3 id="disc-lyrics-modal-title" class="disc-modal-title">Letra</h3>
              <p id="disc-lyrics-modal-sub" class="disc-modal-subtitle"></p>
            </div>
          </div>
          <div class="disc-modal-actions">
            <button type="button" id="disc-lyrics-copy-btn" class="disc-icon-action-btn" title="Copiar letra" aria-label="Copiar letra">
              <img src="./discografia/iconos/copiar.svg" alt="Copiar" />
            </button>
            <button type="button" id="disc-lyrics-close-btn" class="disc-modal-close" aria-label="Cerrar">✕</button>
          </div>
        </div>
        <div id="disc-lyrics-modal-body" class="disc-lyrics-canvas">
          Cargando letra...
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    modal.querySelector('#disc-lyrics-close-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    modal.querySelector('#disc-lyrics-copy-btn').addEventListener('click', () => {
      const bodyEl = modal.querySelector('#disc-lyrics-modal-body');
      const rawText = bodyEl?.dataset.rawLyrics || bodyEl?.innerText || '';
      if (!rawText) return;
      navigator.clipboard.writeText(rawText).then(() => {
        showDiscografiaToast('¡Letra copiada al portapapeles!');
      });
    });
  }

  const titleEl = modal.querySelector('#disc-lyrics-modal-title');
  const subEl = modal.querySelector('#disc-lyrics-modal-sub');
  const bodyEl = modal.querySelector('#disc-lyrics-modal-body');

  titleEl.textContent = trackName || 'Letra de Canción';
  subEl.textContent = discoName || '';
  bodyEl.innerHTML = `<div class="disc-loading-inline">Cargando letra de "${escapeHtml(trackName)}"...</div>`;
  bodyEl.dataset.rawLyrics = '';

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  const { ok, text } = await fetchMarkdownContent(letraUrl);
  if (ok && text) {
    bodyEl.dataset.rawLyrics = text;
    bodyEl.innerHTML = `<div class="disc-lyrics-heading">${escapeHtml(trackName)}</div><pre class="disc-lyrics-pre">${escapeHtml(text)}</pre>`;
  } else {
    const fallbackText = `Letra de "${trackName}" próximamente disponible en el archivo oficial de El General Legacy.`;
    bodyEl.dataset.rawLyrics = fallbackText;
    bodyEl.innerHTML = `<div class="disc-lyrics-heading">${escapeHtml(trackName)}</div><pre class="disc-lyrics-pre">${escapeHtml(fallbackText)}</pre>`;
  }
}

/**
 * Abre un Popup Modal para reproducir un video de YouTube
 */
export function openVideoModal(videoId, videoTitle = '') {
  if (!videoId) return;
  let modal = document.getElementById('disc-video-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'disc-video-modal';
    modal.className = 'disc-modal-overlay';
    modal.innerHTML = `
      <div class="disc-modal-card disc-video-modal-card" role="dialog" aria-modal="true">
        <div class="disc-modal-header">
          <div class="disc-modal-title-group">
            <img src="./discografia/iconos/videos.svg" alt="" class="disc-modal-icon" />
            <h3 id="disc-video-modal-title" class="disc-modal-title">Video</h3>
          </div>
          <button type="button" id="disc-video-close-btn" class="disc-modal-close" aria-label="Cerrar">✕</button>
        </div>
        <div class="disc-video-embed-wrap" id="disc-video-embed-wrap"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.remove('active');
      modal.querySelector('#disc-video-embed-wrap').innerHTML = '';
      document.body.style.overflow = '';
    };

    modal.querySelector('#disc-video-close-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
  }

  modal.querySelector('#disc-video-modal-title').textContent = videoTitle || 'Video Oficial';
  modal.querySelector('#disc-video-embed-wrap').innerHTML = `
    <iframe
      src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0"
      title="${escapeHtml(videoTitle)}"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    ></iframe>
  `;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

/**
 * Abre un Popup Lightbox para ver la imagen del disco en grande
 */
export function openImageLightbox(imgField, title = '') {
  let modal = document.getElementById('disc-image-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'disc-image-modal';
    modal.className = 'disc-modal-overlay';
    modal.innerHTML = `
      <div class="disc-modal-card disc-image-modal-card" role="dialog" aria-modal="true">
        <div class="disc-modal-header">
          <h3 id="disc-image-modal-title" class="disc-modal-title">Portada</h3>
          <button type="button" id="disc-image-close-btn" class="disc-modal-close" aria-label="Cerrar">✕</button>
        </div>
        <div class="disc-image-lightbox-body" id="disc-image-lightbox-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    modal.querySelector('#disc-image-close-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
  }

  modal.querySelector('#disc-image-modal-title').textContent = title || 'Imagen del Disco';
  modal.querySelector('#disc-image-lightbox-body').innerHTML = buildImgTag(
    imgField,
    title,
    'disc-lightbox-img'
  );
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

/**
 * Inicializa el menú lateral (Drawer) y el modal de suscripción si están presentes en la página
 */
export function initHeaderAndDrawer() {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const drawer = document.getElementById('drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const drawerClose = document.getElementById('drawer-close');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    drawerOverlay?.classList.add('active');
    hamburgerBtn?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    drawerOverlay?.classList.remove('active');
    hamburgerBtn?.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburgerBtn?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  drawerOverlay?.addEventListener('click', closeDrawer);

  document.querySelectorAll('.drawer-link').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  // Modal Suscríbete (si existe en la página)
  const subscribeBtn = document.getElementById('subscribe-btn');
  const modalOverlay = document.getElementById('subscribe-modal-overlay');
  const modalClose = document.getElementById('modal-close');
  const submitEmail = document.getElementById('submit-email');
  const submitPhone = document.getElementById('submit-phone');

  function openSubscribeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeSubscribeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  subscribeBtn?.addEventListener('click', openSubscribeModal);
  modalClose?.addEventListener('click', closeSubscribeModal);
  modalOverlay?.addEventListener('click', e => {
    if (e.target === modalOverlay) closeSubscribeModal();
  });

  submitEmail?.addEventListener('click', () => {
    const input = document.getElementById('subscribe-email');
    if (!input || !input.value || !input.value.includes('@')) {
      if (input) {
        input.style.borderColor = '#e74c3c';
        setTimeout(() => (input.style.borderColor = ''), 1500);
      }
      return;
    }
    submitEmail.textContent = '✓ ¡Suscrito!';
    submitEmail.style.background = '#27ae60';
    setTimeout(closeSubscribeModal, 1500);
  });

  submitPhone?.addEventListener('click', () => {
    const input = document.getElementById('subscribe-phone');
    if (!input || !input.value || input.value.length < 7) {
      if (input) {
        input.style.borderColor = '#e74c3c';
        setTimeout(() => (input.style.borderColor = ''), 1500);
      }
      return;
    }
    submitPhone.textContent = '✓ ¡Unido!';
    submitPhone.style.background = '#27ae60';
    setTimeout(closeSubscribeModal, 1500);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeSubscribeModal();
    }
  });
}

