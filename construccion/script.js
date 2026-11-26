/* ===================================================
   EL GENERAL LEGACY — SCRIPT
   =================================================== */

// ─── CONFIGURACIÓN ────────────────────────────────
const TARGET_DATE = new Date('2026-05-13T21:00:00'); // ← Fecha de lanzamiento

const COUNTRIES = {
  AR: { name: 'ARGENTINA', file: 'argentina' },
  BR: { name: 'BRASIL', file: 'brasil' },
  CA: { name: 'CANADÁ', file: 'canada' },
  CO: { name: 'COLOMBIA', file: 'colombia' },
  CW: { name: 'CURAZAO', file: 'curazao' },
  EC: { name: 'ECUADOR', file: 'ecuador' },
  HT: { name: 'HAITÍ', file: 'haiti' },
  MX: { name: 'MÉXICO', file: 'mexico' },
  PA: { name: 'PANAMÁ', file: 'panama' },
  PY: { name: 'PARAGUAY', file: 'paraguay' },
  UY: { name: 'URUGUAY', file: 'uruguay' },
  US: { name: 'USA', file: 'usa' },
};

// ─── COUNTDOWN ────────────────────────────────────
function updateCountdown() {
  const now = new Date();
  const diff = TARGET_DATE - now;

  if (diff <= 0) {
    document.getElementById('days').textContent = '00';
    document.getElementById('hours').textContent = '00';
    document.getElementById('minutes').textContent = '00';
    document.getElementById('seconds').textContent = '00';
    return;
  }

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  document.getElementById('days').textContent = String(d).padStart(2, '0');
  document.getElementById('hours').textContent = String(h).padStart(2, '0');
  document.getElementById('minutes').textContent = String(m).padStart(2, '0');
  document.getElementById('seconds').textContent = String(s).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ─── HEADER MOBILE PANELS ─────────────────────────
const btnSocial = document.getElementById('btn-social');
const btnMusic = document.getElementById('btn-music');
const panelSocial = document.getElementById('panel-social');
const panelMusic = document.getElementById('panel-music');

function closeAllPanels() {
  panelSocial.classList.remove('open');
  panelMusic.classList.remove('open');
}

btnSocial.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = panelSocial.classList.contains('open');
  closeAllPanels();
  if (!isOpen) panelSocial.classList.add('open');
});

btnMusic.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = panelMusic.classList.contains('open');
  closeAllPanels();
  if (!isOpen) panelMusic.classList.add('open');
});

document.addEventListener('click', closeAllPanels);
panelSocial.addEventListener('click', (e) => e.stopPropagation());
panelMusic.addEventListener('click', (e) => e.stopPropagation());

// ─── POPUP GEOLOCALIZACIÓN ────────────────────────
const popup = document.getElementById('popup');
const popupClose = document.getElementById('popup-close');
const popupSub = document.getElementById('popup-subtitle');
const popupVideo = document.getElementById('popup-video');
const unmuteBtn = document.getElementById('unmute-btn');

function showPopup(countryCode) {
  const country = COUNTRIES[countryCode];
  if (!country) return;

  popupSub.textContent = `VAMOS ${country.name}`;
  popupVideo.src = `public/videos/${country.file}.mp4`;
  popupVideo.muted = false;
  unmuteBtn.classList.add('hidden');

  popup.hidden = false;
  document.body.style.overflow = 'hidden';

  // Intenta con sonido; si el browser lo bloquea, silencia y muestra botón
  popupVideo.play().catch(() => {
    popupVideo.muted = true;
    unmuteBtn.classList.remove('hidden');
    popupVideo.play().catch(() => { });
  });
}

function closePopup() {
  popup.hidden = true;
  popupVideo.pause();
  popupVideo.src = '';
  unmuteBtn.classList.add('hidden');
  document.body.style.overflow = '';
}

popupClose.addEventListener('click', closePopup);
popup.addEventListener('click', (e) => {
  if (e.target === popup) closePopup();
});

unmuteBtn.addEventListener('click', () => {
  popupVideo.muted = false;
  unmuteBtn.classList.add('hidden');
  popupVideo.play().catch(() => { });
});

// Detectar país — APIs con CORS abierto para producción
async function detectCountry() {
  const apis = [
    // ipinfo.io — CORS abierto, 50k req/mes gratis
    async () => {
      const res = await fetch('https://ipinfo.io/json');
      const data = await res.json();
      return (data.country || '').toUpperCase();
    },
    // api.country.is — CORS sin restricciones
    async () => {
      const res = await fetch('https://api.country.is/');
      const data = await res.json();
      return (data.country || '').toUpperCase();
    },
  ];

  for (const api of apis) {
    try {
      const code = await api();
      if (code && COUNTRIES[code]) {
        setTimeout(() => showPopup(code), 8000);
        return;
      }
    } catch (_) {
      // intenta con la siguiente
    }
  }
}

detectCountry();

