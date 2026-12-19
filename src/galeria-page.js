/**
 * galeria-page.js — Punto de entrada para galeria.html
 */
import './style.css';
import './reestructuracion.css';
import './galeria.css';
import './galeria.js';
import './side-panels.js';
import './avatar.js';
import './page-transition.js';
import { renderCommentsSectionHtml, initCommentsWidget } from './utils/commentsWidget.js';

function mountGaleriaComments() {
  const commentsWrapper = document.getElementById('galeria-comments-wrapper');
  if (!commentsWrapper) return;

  commentsWrapper.innerHTML = renderCommentsSectionHtml('COMENTARIOS DE LA GALERÍA');
  initCommentsWidget({
    sectionType: 'galeria',
    itemId: 'galeria-principal',
    itemTitle: 'Galería Visual',
  });

  const controlsEl = document.getElementById('galeria-art-controls');
  const jumpBtn = document.getElementById('galeria-comments-jump-btn');
  const commentsSection = commentsWrapper.closest('.galeria-comments-section') || commentsWrapper;

  jumpBtn?.addEventListener('click', () => {
    const top = commentsSection.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });

  if (controlsEl && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const isCommentsVisible = entries.some((entry) => entry.isIntersecting);
        controlsEl.classList.toggle('is-hidden', isCommentsVisible);
      },
      { threshold: 0.08 }
    );
    observer.observe(commentsSection);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountGaleriaComments);
} else {
  mountGaleriaComments();
}
