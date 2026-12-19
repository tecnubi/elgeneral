import './page-transition.js';
import { PageFlip } from 'page-flip';

document.addEventListener('DOMContentLoaded', () => {
  const flipbookEl = document.getElementById('flipbook');
  
  if (flipbookEl) {
    const pageFlip = new PageFlip(flipbookEl, {
      width: 400, // base page width
      height: 600, // base page height
      size: 'stretch',
      minWidth: 300,
      maxWidth: 600,
      minHeight: 400,
      maxHeight: 800,
      maxShadowOpacity: 0.5,
      showCover: true,
      mobileScrollSupport: false // true if you want to scroll
    });

    pageFlip.loadFromHTML(document.querySelectorAll('.page'));

    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const pageCurrent = document.getElementById('page-current');
    const pageTotal = document.getElementById('page-total');

    // Inicializar total de páginas
    pageTotal.textContent = pageFlip.getPageCount();

    // Eventos de botones
    btnPrev.addEventListener('click', () => {
      pageFlip.flipPrev();
    });

    btnNext.addEventListener('click', () => {
      pageFlip.flipNext();
    });

    // Evento al cambiar de página
    pageFlip.on('flip', (e) => {
      // e.data es el índice de la página actual
      pageCurrent.textContent = e.data + 1;
    });
  }
});
