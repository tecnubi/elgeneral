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
      <svg id="elg-airship" width="120" viewBox="0 0 281 129" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M73.7988 92.1C72.3988 92.1 70.9987 91.2 70.4987 89.8L43.7988 22.4C43.0988 20.6 43.9988 18.5 45.7988 17.8C47.5988 17.1 49.6987 17.9 50.3987 19.8L77.0987 87.2C77.7987 89 76.8987 91.1 75.0987 91.8C74.6987 92 74.2654 92.1 73.7988 92.1Z" fill="#FBB040"></path>
        <path d="M208.099 91.5C207.699 91.5666 207.265 91.5333 206.799 91.4C204.999 90.7 203.999 88.7 204.699 86.8L228.399 18.3C228.999 16.5 230.999 15.5 232.899 16.1C234.699 16.8 235.699 18.8 235.099 20.6L211.399 89.2C210.899 90.6 209.499 91.5 208.099 91.5Z" fill="#FBB040"></path>
        <path d="M207.299 91.8C206.499 91.8 205.799 91.5 205.299 90.8L151.999 14C151.299 12.9 151.599 11.5 152.599 10.7C153.699 9.99998 155.199 10.3 155.899 11.3L209.199 88.1C209.999 89.2 209.699 90.6 208.599 91.4C208.199 91.7 207.799 91.8 207.299 91.8Z" fill="#F0961E"></path>
        <path d="M112.999 106.8H108.299V89.5H112.999V106.8Z" fill="#F0961E"></path>
        <path d="M72.9987 91.8C72.5987 91.8 72.0988 91.7 71.6988 91.4C70.5988 90.6 70.2988 89.2 71.0988 88.1L124.399 11.3C125.099 10.3 126.599 9.99998 127.699 10.7C128.699 11.5 128.999 12.9 128.299 14L74.9987 90.8C74.4987 91.5 73.7987 91.8 72.9987 91.8Z" fill="#F0961E"></path>
        <path d="M131.499 87.3C130.999 87.3 130.499 87.1 130.099 86.8L46.3987 23.3C45.3987 22.5 45.1987 21.1 45.9987 20C46.6987 19 48.1987 18.8 49.2987 19.6L132.899 83C133.999 83.8 134.199 85.3 133.399 86.4C132.899 87 132.199 87.3 131.499 87.3Z" fill="#F0961E"></path>
        <path d="M171.999 106.8H167.299V89.5H171.999V106.8Z" fill="#F0961E"></path>
        <path d="M241.499 93H38.7988C36.7988 93 35.1987 91.4 35.1987 89.5C35.1987 87.5 36.7988 85.9 38.7988 85.9H241.499C243.499 85.9 245.099 87.5 245.099 89.5C245.099 91.4 243.499 93 241.499 93Z" fill="#F5A532"></path>
        <path d="M148.799 87.3C148.099 87.3 147.399 87 146.899 86.4C146.099 85.3 146.299 83.8 147.399 83L230.999 19.6C232.099 18.8 233.599 19 234.399 20C235.099 21.1 234.899 22.5 233.899 23.3L150.199 86.8C149.799 87.1 149.299 87.3 148.799 87.3Z" fill="#F0961E"></path>
        <path d="M274.399 34.4C274.065 34.4 273.732 34.3667 273.399 34.3L140.199 12L6.89875 34.3C3.59875 34.8 0.598766 32.7 0.0987659 29.5C-0.501234 26.2 1.69875 23.2 4.89875 22.6L140.199 0L275.399 22.6C278.599 23.2 280.799 26.2 280.199 29.5C279.799 32.3 277.299 34.4 274.399 34.4Z" fill="#FBB040"></path>
        <path d="M140.199 8.09998C111.399 8.09998 110.599 44.5 110.599 58.9C110.599 58.9 115.399 32.4 140.199 32.4V8.09998Z" fill="#F0961E"></path>
        <path d="M117.199 36.8C120.099 22.9 126.099 15.2 135.399 13.3V27.9C127.699 28.9 121.699 32.4 117.199 36.8Z" fill="#C5EFF7"></path>
        <path d="M140.199 8.09998C168.899 8.09998 169.699 44.5 169.699 58.9C169.699 58.9 164.999 32.4 140.199 32.4V8.09998Z" fill="#F0961E"></path>
        <path d="M163.099 36.8C160.199 22.9 154.199 15.2 144.899 13.3V27.9C152.599 28.9 158.599 32.4 163.099 36.8Z" fill="#C5EFF7"></path>
        <path d="M140.199 29.4C123.799 29.4 110.599 42.6 110.599 58.9C110.599 75.2 123.799 88.5 140.199 88.5C156.499 88.5 169.699 75.2 169.699 58.9C169.699 42.6 156.499 29.4 140.199 29.4Z" fill="#FBB040"></path>
        <path d="M140.199 36.5C152.499 36.5 162.599 46.6 162.599 58.9C162.599 71.3 152.499 81.4 140.199 81.4C127.799 81.4 117.699 71.3 117.699 58.9C117.699 46.6 127.799 36.5 140.199 36.5Z" fill="#505050"></path>
        <path d="M154.299 58.9C154.299 66.8 147.999 73.1 140.199 73.1C132.299 73.1 125.999 66.8 125.999 58.9C125.999 51.1 132.299 44.8 140.199 44.8C147.999 44.8 154.299 51.1 154.299 58.9Z" fill="#787878"></path>
        <g class="screw">
          <path d="M166.599 54.1C175.199 50.1 180.999 44.2 179.499 40.8C177.899 37.4 169.599 38 160.999 42C152.299 46 138.599 55.6 140.199 58.9C141.699 62.3 157.899 58.1 166.599 54.1Z" fill="#646464"></path>
          <path d="M119.399 75.9C127.999 71.9 141.699 62.3 140.199 58.9C138.599 55.6 122.399 59.7 113.799 63.7C105.099 67.7 99.2988 73.7 100.799 77.1C102.399 80.4 110.699 79.9 119.399 75.9Z" fill="#646464"></path>
        </g>
        <path d="M148.799 58.9C148.799 63.7 144.899 67.6 140.199 67.6C135.399 67.6 131.499 63.7 131.499 58.9C131.499 54.2 135.399 50.3 140.199 50.3C144.899 50.3 148.799 54.2 148.799 58.9Z" fill="#FBB040"></path>
        <path d="M168.499 108.8L140.199 92.2L111.799 108.8L109.399 104.7L140.199 86.7L170.899 104.7L168.499 108.8Z" fill="#FBB040"></path>
        <path d="M118.799 116.8C118.799 124.5 115.099 128.3 110.599 128.3C106.099 128.3 102.499 124.5 102.499 116.8C102.499 109.2 106.099 100.6 110.599 100.6C115.099 100.6 118.799 109.2 118.799 116.8Z" fill="#787878"></path>
        <path d="M161.499 116.8C161.499 124.5 165.199 128.3 169.699 128.3C174.199 128.3 177.899 124.5 177.899 116.8C177.899 109.2 174.199 100.6 169.699 100.6C165.199 100.6 161.499 109.2 161.499 116.8Z" fill="#787878"></path>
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
