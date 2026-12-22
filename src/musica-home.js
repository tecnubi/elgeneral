/**
 * musica-home.js — Sección Música en Home (index.html)
 * 1. Activa animaciones CSS progresivas al entrar en viewport.
 * 2. Aplica efecto parallax con el scroll al fondo.
 * 3. Renderiza la lista interactiva "Lo Más Sonado" desde discos.json
 *    con reproductor inferior y modal de letra compartidos con discografia.html.
 */

import {
  loadDiscografiaData,
  escapeHtml,
  openLyricsModal,
  toggleTrackPreviewAudio,
} from './utils/discografiaData.js';

const FEATURED_TRACKS = [
  { displayName: 'Rica y Apretadita', matchName: 'rica y apretadita', preferredDisco: 'es mundial' },
  { displayName: 'Tu Pum Pum', matchName: 'tu pum pum', preferredDisco: 'xv anos de exitos' },
  { displayName: 'Muévelo', matchName: 'muevelo', preferredDisco: 'muevelo con el general' },
  { displayName: 'Te Ves Buena', matchName: 'te ves buena', preferredDisco: 'xv anos de exitos' },
  { displayName: 'Buduff Kun-Kun', matchName: 'buduff kun kun', preferredDisco: 'muevelo con el general' },
  { displayName: 'Funkete', matchName: 'funkete', preferredDisco: 'clubb 555' },
];

function normalizeTitle(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findFeaturedTrack(discos, spec) {
  const targetTrack = normalizeTitle(spec.matchName);
  const targetDisco = normalizeTitle(spec.preferredDisco);

  // 1. Buscar coincidencia exacta en el disco preferido (con audio)
  for (const disco of discos) {
    if (normalizeTitle(disco.disco) === targetDisco) {
      const exact = (disco.tracklist || []).find(
        (t) => normalizeTitle(t.nombre) === targetTrack && t.audio
      );
      if (exact) return { track: exact, disco };
    }
  }

  // 2. Buscar coincidencia exacta con audio en cualquier disco
  for (const disco of discos) {
    const exact = (disco.tracklist || []).find(
      (t) => normalizeTitle(t.nombre) === targetTrack && t.audio
    );
    if (exact) return { track: exact, disco };
  }

  // 3. Respaldo: coincidencia parcial con audio
  for (const disco of discos) {
    const partial = (disco.tracklist || []).find(
      (t) => normalizeTitle(t.nombre).includes(targetTrack) && t.audio
    );
    if (partial) return { track: partial, disco };
  }

  // 4. Último respaldo sin exigir audio
  for (const disco of discos) {
    const anyMatch = (disco.tracklist || []).find(
      (t) => normalizeTitle(t.nombre) === targetTrack
    );
    if (anyMatch) return { track: anyMatch, disco };
  }

  return null;
}

async function initLoMasSonado(section) {
  const listEl = document.getElementById('musica-top-list');
  if (!listEl) return;

  try {
    const discos = await loadDiscografiaData();
    const resolved = FEATURED_TRACKS
      .map((spec, idx) => {
        const match = findFeaturedTrack(discos, spec);
        return match ? { ...match, displayName: spec.displayName, num: idx + 1 } : null;
      })
      .filter(Boolean);

    if (resolved.length === 0) {
      listEl.innerHTML = '<div class="musica-top-loading">No se encontraron canciones disponibles.</div>';
      return;
    }

    listEl.innerHTML = resolved
      .map(({ track, disco, displayName, num }, idx) => {
        const discoHref = `./disco.html?id=${encodeURIComponent(disco.id)}`;
        const cancionHref = `./cancion.html?disco=${encodeURIComponent(disco.id)}&id=${encodeURIComponent(track.id)}`;
        const cleanDuration = String(track.duracion || '--:--').replace(/\s+/g, '');

        return `
          <div class="musica-top-row" role="listitem" style="--row-idx: ${idx};" data-audio-url="${escapeHtml(track.audio || '')}">
            <button
              type="button"
              class="musica-top-play-btn"
              data-action="play-track"
              data-audio="${escapeHtml(track.audio || '')}"
              data-track-name="${escapeHtml(displayName)}"
              data-disco-name="${escapeHtml(disco.disco)}"
              aria-label="Reproducir ${escapeHtml(displayName)}"
            >
              <img src="./discografia/iconos/play.svg" alt="Play" class="track-play-icon" />
            </button>

            <div class="musica-top-info">
              <div class="musica-top-title-line">
                <span class="musica-top-num bebas">0${num}</span>
                <a href="${cancionHref}" class="musica-top-song-link" title="Ver canción ${escapeHtml(displayName)}">
                  ${escapeHtml(displayName)}
                </a>
                <span class="musica-top-playing-eq" aria-hidden="true">
                  <span></span><span></span><span></span>
                </span>
              </div>
              <a href="${discoHref}" class="musica-top-album-link" title="Ir al disco ${escapeHtml(disco.disco)}">
                <svg class="musica-top-album-ico" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9"></circle>
                  <circle cx="12" cy="12" r="2.5"></circle>
                </svg>
                <span>${escapeHtml(disco.disco)}${disco.fecha ? ` · ${escapeHtml(disco.fecha)}` : ''}</span>
              </a>
            </div>

            <span class="musica-top-duration" aria-label="Duración ${escapeHtml(cleanDuration)}">
              ${escapeHtml(cleanDuration)}
            </span>

            <div class="musica-top-actions">
              <button
                type="button"
                class="musica-top-icon-btn"
                data-action="open-lyrics"
                data-letra="${escapeHtml(track.letra || '')}"
                data-track-name="${escapeHtml(displayName)}"
                data-disco-name="${escapeHtml(disco.disco)}"
                title="Ver letra de ${escapeHtml(displayName)}"
                aria-label="Ver letra de ${escapeHtml(displayName)}"
              >
                <img src="./discografia/iconos/letra.svg" alt="Ver letra" />
              </button>

              <a
                href="${escapeHtml(track.spotify)}"
                target="_blank"
                rel="noopener noreferrer"
                class="musica-top-icon-btn musica-top-icon-btn--spotify"
                title="Escuchar ${escapeHtml(displayName)} en Spotify"
                aria-label="Escuchar ${escapeHtml(displayName)} en Spotify"
              >
                <img src="./discografia/iconos/spotify.svg" alt="Spotify" />
              </a>
            </div>
          </div>
        `;
      })
      .join('');

    const syncActiveRow = () => {
      const rows = listEl.querySelectorAll('.musica-top-row');
      let anyPlaying = false;
      rows.forEach((row) => {
        const btn = row.querySelector('.musica-top-play-btn');
        const playing = Boolean(btn && btn.classList.contains('is-playing'));
        row.classList.toggle('is-playing-row', playing);
        if (playing) anyPlaying = true;
      });
      section.classList.toggle('is-track-playing', anyPlaying);
    };

    // Observar cambios en la clase .is-playing que gestiona discografiaData.js
    const btnObserver = new MutationObserver(syncActiveRow);
    listEl.querySelectorAll('.musica-top-play-btn').forEach((btn) => {
      btnObserver.observe(btn, { attributes: true, attributeFilter: ['class'] });
    });

    listEl.addEventListener('click', (e) => {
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

      const lyricsBtn = e.target.closest('[data-action="open-lyrics"]');
      if (lyricsBtn) {
        openLyricsModal({
          trackName: lyricsBtn.dataset.trackName,
          discoName: lyricsBtn.dataset.discoName,
          letraUrl: lyricsBtn.dataset.letra,
        });
      }
    });
  } catch (err) {
    console.error('Error cargando Lo Más Sonado:', err);
    listEl.innerHTML = '<div class="musica-top-loading">No se pudo cargar la lista de canciones.</div>';
  }
}

(function initMusicaHome() {
  const section = document.getElementById('musica-home');
  if (!section) return;

  initLoMasSonado(section);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.12 }
  );
  observer.observe(section);

  const picture = section.querySelector('.musica-home-picture');
  if (!picture) return;

  let rafId = null;

  function updateParallax() {
    rafId = null;
    const rect = section.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewH) return;

    const totalTravel = viewH + rect.height;
    const progress = totalTravel > 0 ? (viewH - rect.top) / totalTravel : 0.5;
    const clamped = Math.max(0, Math.min(1, progress));
    const maxShift = rect.height * 0.08;
    const offsetY = (clamped - 0.5) * 2 * maxShift;

    picture.style.setProperty('--musica-parallax-y', `${offsetY.toFixed(1)}px`);
  }

  function scheduleParallax() {
    if (!rafId) {
      rafId = requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });
  updateParallax();

  // Interacción 3D tilt, spotlight dorado y reacción del fondo al enfocar tarjetas
  const cards = section.querySelectorAll('.musica-home-card');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  cards.forEach((card) => {
    const setCardHover = (active) => {
      section.classList.toggle('is-card-hover', active);
    };

    card.addEventListener('mouseenter', () => setCardHover(true));
    card.addEventListener('mouseleave', () => setCardHover(false));
    card.addEventListener('focus', () => setCardHover(true));
    card.addEventListener('blur', () => setCardHover(false));

    if (hasFinePointer && !prefersReducedMotion) {
      const MAX_TILT = 6.5;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = Math.max(0, Math.min(1, x / rect.width));
        const py = Math.max(0, Math.min(1, y / rect.height));

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

        const rotateY = (px - 0.5) * (MAX_TILT * 2);
        const rotateX = (0.5 - py) * (MAX_TILT * 2);
        card.classList.add('is-tilting');
        card.style.transform =
          `perspective(950px) translateY(-7px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    }
  });
})();
