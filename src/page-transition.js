/**
 * page-transition.js — Pantalla de transición rápida entre páginas y secciones
 */
import './page-transition.css';

const TRANSITION_STORAGE_KEY = 'elg_page_transition_ts';
const TRANSITION_DURATION_MS = 3200;
const FADE_DURATION_MS = 950;

const bgWebpUrl = new URL('../transicion/fondo_noche.webp', import.meta.url).href;
const bgJpgUrl = new URL('../transicion/fondo_noche.jpg', import.meta.url).href;

let overlayEl = null;
let isTransitioning = false;

function createOverlay() {
  if (overlayEl) return overlayEl;

  const existing = document.getElementById('elg-transition-overlay');
  if (existing) {
    overlayEl = existing;
    return overlayEl;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'elg-transition-overlay';
  wrapper.id = 'elg-transition-overlay';
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.innerHTML = `
    <div class="elg-transition-back">
      <picture>
        <source srcset="${bgWebpUrl}" type="image/webp">
        <img src="${bgJpgUrl}" alt="">
      </picture>
    </div>
    <h2 class="elg-transition-title lusitana gold-gradient-text">Vamos! El General te acompaña!</h2>
    <div class="elg-transition-airplane">
      <svg id="elg-airship" width="120" viewBox="0 0 120 129" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g>
          <g>
            <g>
              <path fill="#F1BD67" d="M106.9,24.3c0,0-47.9-12-94.1,0c0,0,1.9,3.7-3.9,6l4.1,16.1c0,0,4.4-0.7,5.3,3.9c0,0,4.3-1.3,11.6-2.6l1.1,6.7l3-0.5L33,47.2c12.8-2,32.7-3.8,54.1-0.1L86,53.9l3,0.5l1.1-6.8c3.7,0.7,7.4,1.6,11.2,2.6c0,0,1.1-5.1,5.5-3.9l4.4-16.1C111,30.3,105.3,28.9,106.9,24.3z"></path>
            </g>
            <g>
              <g>
                <path fill="#FDEDD3" d="M20.5,46.7c0,0,38.9-9.5,78.9,0c0,0,1-4,5.2-3.1l4.2-12.9c0,0-5.5-1.1-3.9-4.8c0,0-46.6-10.9-89.6,0c0,0,1.8,2.9-3.7,4.8l3.9,12.9C15.4,43.6,19.6,43.1,20.5,46.7z"></path>
              </g>
              <g>
                <path fill="#E09B41" d="M20.2,47.2l-0.1-0.3c-0.8-3.3-4.5-2.9-4.7-2.9l-0.3,0l-0.1-0.3l-4-13.2l0.3-0.1c2-0.7,3.2-1.6,3.6-2.6c0.3-0.9-0.1-1.7-0.1-1.7l-0.2-0.4l0.5-0.1c22.2-5.6,45.5-5.3,61-4.1c16.9,1.4,28.6,4.1,28.7,4.1l0.4,0.1l-0.2,0.4c-0.3,0.8-0.3,1.5,0,2.1c0.9,1.6,3.7,2.2,3.7,2.2l0.4,0.1L104.8,44l-0.3-0.1c-3.8-0.8-4.7,2.7-4.8,2.9l-0.1,0.3l-0.3-0.1c-20.6-4.9-40.9-4.7-54.4-3.6c-14.5,1.2-24.3,3.5-24.4,3.6L20.2,47.2z M61,42.2c11.4,0,24.7,1,38.1,4.2c0.4-1,1.7-3.7,5.2-3.1l4-12.2c-0.9-0.2-3-0.9-3.8-2.5c-0.4-0.7-0.4-1.5-0.2-2.3c-2.1-0.5-13.1-2.8-28.3-4c-15.4-1.2-38.4-1.5-60.4,4c0.1,0.4,0.3,1.1,0,1.8c-0.4,1.2-1.7,2.2-3.7,2.9l3.8,12.3c1,0,4.1,0.1,5,3.1c1.8-0.4,11.1-2.5,24.2-3.5C49.5,42.4,55,42.2,61,42.2z"></path>
              </g>
            </g>
            <g>
              <path fill="#543205" d="M47.2,31.4c1.2-0.1,2.2-0.2,3.3-0.2c0.1,2,0.3,3.9,0.4,5.6c-1.8,0.3-3.6,0.7-5.4,0.9c-2.5,0.2-4.5-1.2-5.4-3.5c-1-2.4-0.4-5.3,1.5-6.9c1.7-1.5,4.5-1.9,6.6-0.8c1.6,0.9,1.7,1.4,0.5,2.8c-0.4,0.5-0.8,0.5-1.3,0.2c-1.4-0.9-2.9-0.8-3.7,0.2c-0.9,1-0.9,3,0,4.2c0.8,1,2.8,1.3,3.8,0.5c0.2-0.2,0.2-0.6,0.2-0.9C47.4,32.8,47.3,32.2,47.2,31.4z"></path>
            </g>
            <g>
              <path fill="#543205" d="M29.4,32.3c0.1,0.9,0.2,1.8,0.2,2.7c-1.1,0.2-2.2,0.3-3.2,0.5c-0.5,0.1-1.1,0.1-1,0.9c0.1,0.8,0.6,1,1.3,0.9c1.2-0.2,2.5-0.5,3.8-0.7c0,1,0,1.8,0,2.8c-2.4,0.4-4.9,0.9-7.5,1.3c-0.7-3.7-1.5-7.3-2.2-11c2.4-0.4,4.8-0.9,7.1-1.3c0.3,0,0.8,0.3,0.9,0.6c0.3,0.5,0.3,1.2,0.5,1.9c-1.3,0.2-2.5,0.4-3.7,0.5c-0.5,0.1-1.1,0-1,0.9c0.1,0.9,0.7,0.9,1.3,0.8C27.1,32.8,28.2,32.6,29.4,32.3z"></path>
            </g>
            <g>
              <g>
                <path fill="#543205" d="M90.8,32.2c0.8-1,1.6-0.2,2.3,0.1c0.2,0.1,0.3,0.8,0.2,1.2c-0.3,2-0.7,4-1.2,6.2c-0.9-0.3-2.2,0.5-2.7-1c-2.3,0.8-3.7,0.4-4.7-1.4c-0.9-1.7-0.5-4.3,1-5.5C87.2,30.7,89.2,30.8,90.8,32.2z M88.6,36.9c0.9,0,1.7-0.7,1.7-1.7c0-0.9-0.7-1.6-1.6-1.7c-0.9,0-1.7,0.7-1.7,1.6C87.1,36.1,87.8,36.8,88.6,36.9z"></path>
              </g>
            </g>
            <g>
              <path fill="#543205" d="M60.3,29.3c1.1,0.2,2.3-1,3.2,0.3c1.1-0.2,2.1-0.5,3.1-0.5c1.1,0,1.9,0.7,1.9,1.8c0,2.1-0.1,4.1-0.2,6.1c-1,0-1.9,0-2.7,0c0-1.3,0-2.6,0-3.8c0-0.7,0.2-1.6-0.9-1.8c-0.8-0.1-1.3,0.5-1.3,1.7c0,1.2,0,2.4,0,3.5c-0.3,0.2-0.4,0.3-0.4,0.3c-2.5,0.3-2.5,0.3-2.5-2.2c0-0.9,0-1.8,0-2.6C60.4,31.2,60.3,30.4,60.3,29.3z"></path>
            </g>
            <g>
              <g>
                <path fill="#543205" d="M72.2,34.3c0.8,1.2,1.7,1.5,3,1c0.8-0.3,1.1-0.2,1.5,0.6c0.3,0.8,0,1.2-0.7,1.5c-1.6,0.7-3.9,0.3-5.2-0.8c-1.2-1.1-1.5-3.1-0.9-4.8c0.7-1.8,2.5-2.8,4.5-2.4c1.7,0.3,3,1.9,3,3.6c0,1-0.3,1.5-1.4,1.4C74.8,34.3,73.6,34.3,72.2,34.3z M72.2,32.7c0.8,0,1.6,0,2.4,0c-0.1-0.8-0.4-1.4-1.2-1.4C72.6,31.3,72.3,31.9,72.2,32.7z"></path>
              </g>
            </g>
            <g>
              <g>
                <path fill="#543205" d="M54.3,33.9c1.1,1.4,1.7,1.4,3.9,0.4c1.3,1.3,1.1,2.1-0.6,2.6c-3.7,1.1-6.5-1.3-5.9-5c0.3-1.9,1.9-3.2,3.9-3.1c2,0,3.5,1.3,3.8,3.2c0.1,0.9-0.1,1.6-1.2,1.6C57,33.6,55.7,33.8,54.3,33.9z M56.5,32.2c0-0.9-0.4-1.4-1.1-1.4c-0.9,0-1.2,0.5-1.1,1.5C55,32.3,55.8,32.3,56.5,32.2z"></path>
              </g>
            </g>
            <g>
              <path fill="#543205" d="M95.8,29c1.1,0.2,2.1,0.3,3.2,0.5c-0.8,3.7-1.6,7.3-2.4,11.1c-0.8-0.1-1.8-0.3-2.7-0.5C94.5,36.4,95.1,32.8,95.8,29z"></path>
            </g>
            <g>
              <path fill="#543205" d="M35,38.6c-0.2,0.1-0.4,0.1-0.6,0.2c-2,0.5-2.1,0.4-2.4-1.6c-0.5-3-1-6.1-1.5-9.3c1-0.2,2-0.3,3.1-0.5C34.1,31.2,34.5,34.9,35,38.6z"></path>
            </g>
            <g>
              <path fill="#543205" d="M80.9,38c-0.2,0.1-0.2,0.1-0.3,0.1c-2.7,0.1-2.6,0.1-2.4-2.6c0.2-1.7,0.2-3.3,0.3-5c1.7-0.6,2.6-0.4,2.9,0.6c0.9-0.1,1.7-0.3,2.7-0.4c-0.2,1.2-0.3,2.1-0.5,2.9c-0.2,0.1-0.2,0.1-0.3,0.1c-2.1-0.3-2.2-0.2-2.4,1.9C81.1,36.3,81,37.2,80.9,38z"></path>
            </g>
          </g>
          <path fill="#FBB040" d="M31.5,87.3c-0.6,0-1.2-0.4-1.4-1L18.7,57.5c-0.3-0.8,0.1-1.7,0.9-2c0.8-0.3,1.7,0,2,0.9l11.4,28.8c0.3,0.8-0.1,1.7-0.9,2C31.9,87.2,31.7,87.3,31.5,87.3z"></path>
          <path fill="#FBB040" d="M88.9,87c-0.2,0-0.4,0-0.6,0c-0.8-0.3-1.2-1.2-0.9-2l10.1-29.3c0.3-0.8,1.1-1.2,1.9-0.9c0.8,0.3,1.2,1.2,0.9,1.9L90.3,86C90.1,86.6,89.5,87,88.9,87z"></path>
          <path fill="#F0961E" d="M88.5,87.2c-0.3,0-0.6-0.1-0.9-0.4L64.9,53.9c-0.3-0.5-0.2-1.1,0.3-1.4c0.5-0.3,1.1-0.2,1.4,0.3l22.8,32.8c0.3,0.5,0.2,1.1-0.3,1.4C88.9,87.1,88.7,87.2,88.5,87.2z"></path>
          <path fill="#F0961E" d="M48.3,93.6h-2v-7.4h2V93.6z"></path>
          <path fill="#F0961E" d="M31.2,87.2c-0.2,0-0.4,0-0.6-0.2c-0.5-0.3-0.6-0.9-0.3-1.4l22.8-32.8c0.3-0.4,0.9-0.6,1.4-0.3c0.4,0.3,0.6,0.9,0.3,1.4L32,86.7C31.8,87,31.5,87.2,31.2,87.2z"></path>
          <path fill="#F0961E" d="M56.2,85.2c-0.2,0-0.4-0.1-0.6-0.2L19.8,57.9c-0.4-0.3-0.5-0.9-0.2-1.4c0.3-0.4,0.9-0.5,1.4-0.2l35.7,27.1c0.5,0.3,0.6,1,0.2,1.5C56.8,85.1,56.5,85.2,56.2,85.2z"></path>
          <path fill="#F0961E" d="M73.5,93.6h-2v-7.4h2V93.6z"></path>
          <path fill="#F5A532" d="M103.1,87.7H16.6c-0.9,0-1.5-0.7-1.5-1.5c0-0.9,0.7-1.5,1.5-1.5h86.6c0.9,0,1.5,0.7,1.5,1.5C104.7,87,104,87.7,103.1,87.7z"></path>
          <path fill="#F0961E" d="M63.5,85.2c-0.3,0-0.6-0.1-0.8-0.4c-0.3-0.5-0.3-1.1,0.2-1.5l35.7-27.1c0.5-0.3,1.1-0.3,1.5,0.2c0.3,0.5,0.2,1.1-0.2,1.4L64.1,85C64,85.2,63.8,85.2,63.5,85.2z"></path>
          <path fill="#FBB040" d="M117.2,62.6c-0.1,0-0.3,0-0.4,0l-56.9-9.5L2.9,62.6c-1.4,0.2-2.7-0.7-2.9-2c-0.3-1.4,0.7-2.7,2-2.9L59.9,48l57.7,9.7c1.4,0.3,2.3,1.5,2,2.9C119.5,61.7,118.4,62.6,117.2,62.6z"></path>
          <path fill="#F0961E" d="M59.9,51.4c-12.3,0-12.6,15.5-12.6,21.7c0,0,2-11.3,12.6-11.3V51.4z"></path>
          <path fill="#C5EFF7" d="M50,63.7c1.2-5.9,3.8-9.2,7.8-10v6.2C54.5,60.3,52,61.8,50,63.7z"></path>
          <path fill="#F0961E" d="M59.9,51.4c12.3,0,12.6,15.5,12.6,21.7c0,0-2-11.3-12.6-11.3V51.4z"></path>
          <path fill="#C5EFF7" d="M69.7,63.7c-1.2-5.9-3.8-9.2-7.8-10v6.2C65.2,60.3,67.7,61.8,69.7,63.7z"></path>
          <path fill="#FBB040" d="M59.9,60.5c-7,0-12.6,5.6-12.6,12.6s5.6,12.6,12.6,12.6c7,0,12.6-5.7,12.6-12.6S66.8,60.5,59.9,60.5z"></path>
          <path fill="#505050" d="M59.9,63.5c5.3,0,9.6,4.3,9.6,9.6c0,5.3-4.3,9.6-9.6,9.6c-5.3,0-9.6-4.3-9.6-9.6C50.3,67.9,54.6,63.5,59.9,63.5z"></path>
          <path fill="#787878" d="M65.9,73.1c0,3.4-2.7,6.1-6,6.1c-3.4,0-6.1-2.7-6.1-6.1c0-3.3,2.7-6,6.1-6C63.2,67.1,65.9,69.8,65.9,73.1z"></path>
          <g class="screw">
            <path fill="#646464" d="M71.1,71.1c3.7-1.7,6.1-4.2,5.5-5.7c-0.7-1.5-4.2-1.2-7.9,0.5c-3.7,1.7-9.6,5.8-8.9,7.2C60.5,74.6,67.4,72.8,71.1,71.1z"></path>
            <path fill="#646464" d="M51,80.4c3.7-1.7,9.5-5.8,8.9-7.3c-0.7-1.4-7.6,0.3-11.3,2c-3.7,1.7-6.2,4.3-5.6,5.7C43.7,82.3,47.3,82.1,51,80.4z"></path>
          </g>
          <path fill="#FBB040" d="M63.5,73.1c0,2-1.7,3.7-3.7,3.7c-2,0-3.7-1.7-3.7-3.7c0-2,1.7-3.7,3.7-3.7C61.9,69.4,63.5,71.1,63.5,73.1z"></path>
          <path fill="#FBB040" d="M72,94.4l-12.1-7.1l-12.1,7.1l-1-1.8L59.9,85L73,92.7L72,94.4z"></path>
          <path fill="#787878" d="M50.7,97.8c0,3.3-1.6,4.9-3.5,4.9c-1.9,0-3.5-1.6-3.5-4.9c0-3.2,1.5-6.9,3.5-6.9C49.2,90.9,50.7,94.6,50.7,97.8z"></path>
          <path fill="#787878" d="M69,97.8c0,3.3,1.6,4.9,3.5,4.9c1.9,0,3.5-1.6,3.5-4.9c0-3.2-1.6-6.9-3.5-6.9C70.5,90.9,69,94.6,69,97.8z"></path>
        </g>
      </svg>
    </div>
  `;

  document.body.appendChild(wrapper);
  overlayEl = wrapper;
  return overlayEl;
}

function resetOverlay({ animate = false } = {}) {
  const el = overlayEl || document.getElementById('elg-transition-overlay');
  isTransitioning = false;
  document.body.style.overflow = '';
  if (!el) return;

  if (animate) {
    el.classList.remove('is-instant', 'is-active');
    setTimeout(() => {
      el.classList.remove('is-playing');
    }, FADE_DURATION_MS);
  } else {
    el.classList.add('is-instant');
    el.classList.remove('is-active', 'is-playing');
    void el.offsetWidth;
    el.classList.remove('is-instant');
  }
}

function handleArrivalFadeIn() {
  try {
    const ts = Number(sessionStorage.getItem(TRANSITION_STORAGE_KEY));
    if (!ts) return;
    sessionStorage.removeItem(TRANSITION_STORAGE_KEY);

    if (Date.now() - ts > 10000) return;

    const el = createOverlay();
    el.classList.add('is-instant', 'is-active');
    void el.offsetWidth;
    el.classList.remove('is-instant');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.remove('is-active');
      });
    });
  } catch {
    // Ignore sessionStorage errors in restricted contexts
  }
}

export function navigateWithTransition(href) {
  if (!href || isTransitioning) return;

  window.dispatchEvent(new CustomEvent('elg:transition-start'));

  const el = createOverlay();
  isTransitioning = true;

  el.classList.remove('is-playing', 'is-instant');
  void el.offsetWidth;
  el.classList.add('is-active', 'is-playing');
  document.body.style.overflow = 'hidden';

  if (href.startsWith('#')) {
    setTimeout(() => {
      const targetSection = document.querySelector(href);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else {
        window.location.hash = href;
      }

      el.classList.remove('is-active');
      document.body.style.overflow = '';

      setTimeout(() => {
        el.classList.remove('is-playing');
        isTransitioning = false;
      }, FADE_DURATION_MS);
    }, TRANSITION_DURATION_MS);
    return;
  }

  setTimeout(() => {
    try {
      sessionStorage.setItem(TRANSITION_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore sessionStorage errors
    }
    window.location.href = href;
  }, TRANSITION_DURATION_MS);
}

function shouldInterceptLink(anchor, event) {
  if (!anchor || event.defaultPrevented) return false;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.hasAttribute('download') || anchor.hasAttribute('data-no-transition')) return false;

  const target = anchor.getAttribute('target');
  if (target && target !== '_self') return false;

  const rawHref = anchor.getAttribute('href');
  if (!rawHref || rawHref === '#' || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
    return false;
  }

  if (rawHref.startsWith('#')) {
    return Boolean(document.querySelector(rawHref));
  }

  try {
    const resolved = new URL(rawHref, window.location.href);
    return resolved.origin === window.location.origin;
  } catch {
    return false;
  }
}

function initPageTransition() {
  createOverlay();
  handleArrivalFadeIn();

  window.__elgNavigateWithTransition = navigateWithTransition;

  window.addEventListener('pageshow', (event) => {
    if (event.persisted || isTransitioning) {
      resetOverlay({ animate: false });
    }
  });

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href]');
    if (!shouldInterceptLink(anchor, event)) return;

    const rawHref = anchor.getAttribute('href');
    event.preventDefault();
    navigateWithTransition(rawHref);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPageTransition);
} else {
  initPageTransition();
}
