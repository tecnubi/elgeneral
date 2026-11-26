/**
 * geolocalizacion.js — Popup de video por geolocalización
 * Se activa automáticamente al cargar la página principal.
 */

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
  PR: { name: 'PUERTO RICO', file: 'usa' },
  PY: { name: 'PARAGUAY', file: 'paraguay' },
  UY: { name: 'URUGUAY', file: 'uruguay' },
  US: { name: 'USA', file: 'usa' },
};

const popup = document.getElementById('popup');
if (popup) {
    const popupClose = document.getElementById('popup-close');
  const popupSub = document.getElementById('popup-subtitle');
  const popupVideo = document.getElementById('popup-video');
  const unmuteBtn = document.getElementById('unmute-btn');
  const reloadBtn = document.getElementById('reload-btn');

  function setupPopup(countryCode) {
    const country = COUNTRIES[countryCode];
    const isDefault = !country;
    if (!popupSub || !popupVideo) return;

    const name = isDefault ? 'LATINO' : country.name;
    const file = isDefault ? 'default' : country.file;

    popupSub.textContent = `VAMOS ${name}`;
    popupVideo.src = `./videos/${file}.mp4`;
  }

  window.showGeoPopup = function() {
    if (!popupSub || !popupVideo) return;
    popup.hidden = false;
    document.body.style.overflow = 'hidden';
    popupVideo.muted = false;
    unmuteBtn?.classList.add('hidden');

    popupVideo.play().catch(() => {
      popupVideo.muted = true;
      unmuteBtn?.classList.remove('hidden');
      popupVideo.play().catch(() => { });
    });

    const notifBtn = document.getElementById('btn-notificacion');
    if (notifBtn) {
        notifBtn.classList.remove('titilar');
    }
  };

  function closePopup() {
    if (!popupVideo) return;
    popup.hidden = true;
    popupVideo.pause();
    popupVideo.src = '';
    unmuteBtn?.classList.add('hidden');
    document.body.style.overflow = '';
  }

  popupClose?.addEventListener('click', closePopup);

  popup.addEventListener('click', (event) => {
    if (event.target === popup) closePopup();
  });

  unmuteBtn?.addEventListener('click', () => {
    if (!popupVideo) return;
    popupVideo.muted = false;
    unmuteBtn.classList.add('hidden');
    popupVideo.play().catch(() => { });
  });

  reloadBtn?.addEventListener('click', () => {
    if (!popupVideo) return;
    popupVideo.pause();
    popupVideo.currentTime = 0;
    popupVideo.play().catch(() => { });
  });

  async function detectCountry() {
    const apis = [
      async () => {
        const res = await fetch('https://ipinfo.io/json');
        const data = await res.json();
        return (data.country || '').toUpperCase();
      },
      async () => {
        const res = await fetch('https://api.country.is/');
        const data = await res.json();
        return (data.country || '').toUpperCase();
      },
    ];

    for (const api of apis) {
      try {
        const code = await api();
        if (code) {
          setupPopup(code);
          // Mostrar el popup automáticamente a los 8 segundos de carga
          setTimeout(() => {
            window.showGeoPopup();
          }, 8000);
          return;
        }
      } catch (error) {
        // Intentar con la siguiente API si falla.
      }
    }
  }

  detectCountry();
}
