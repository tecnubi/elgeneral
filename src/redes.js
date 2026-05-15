/**
 * redes.js — Fase 9: Sección Redes Sociales
 *
 * Lógica:
 * - El contenedor .redes-scroll-wrapper define la altura total para scrollear.
 * - Al entrar a la sección, los textos izquierdos aparecen con staggered fade-in.
 * - A medida que se scrollea por el wrapper, el .redes-carousel se mueve verticalmente.
 * - El item (.redes-item) que pasa por el centro del contenedor padre se le añade la clase 'active'.
 */

const rWrapper = document.getElementById('redes-scroll-wrapper');
const rSection = document.getElementById('redes');
const rCarousel = document.getElementById('redes-carousel');
const rItems = document.querySelectorAll('.redes-item');
const rLeftLines = document.querySelectorAll('.redes-line');

let textsAnimated = false;

function onScrollRedes() {
  if (!rWrapper || !rCarousel) return;

  const rect = rWrapper.getBoundingClientRect();
  const wHeight = rWrapper.offsetHeight;
  const viewH = window.innerHeight;

  // Progreso de 0 a 1 dentro del wrapper
  const scrollable = wHeight - viewH;
  let progress = -rect.top / scrollable;

  // Si estamos antes de la sección
  if (progress < 0) progress = 0;
  // Si estamos después
  if (progress > 1) progress = 1;

  // 1. Animación de textos (Fade In) — aparece apenas comienza la sección
  if (progress > 0.01 && !textsAnimated) {
    textsAnimated = true;
    rLeftLines.forEach(line => line.classList.add('visible'));
  }

  // 2. Movimiento del carrusel vertical
  // Calcula la distancia total a mover: (alto total del carrusel - alto del contenedor de la derecha)
  // Pero necesitamos centrar el primer elemento y el último.
  
  if (rItems.length > 0) {
    const carouselH = rCarousel.scrollHeight;
    const itemH = rItems[0].offsetHeight;
    
    // Al estar el carrusel centrado verticalmente con flexbox (align-items: center),
    // su posición natural (translateY = 0) alinea el centro del carrusel con el centro del padre.
    // Para que el primer elemento quede en el centro, hay que desplazar el carrusel hacia abajo.
    const offset = (carouselH / 2) - (itemH / 2);
    
    const startY = offset;
    const endY = -offset;
    
    const currentY = startY + (endY - startY) * progress;
    rCarousel.style.transform = `translateY(${currentY}px)`;
    
    // 3. Destacar el elemento del centro
    // El elemento activo es aquel cuyo índice es aprox: progress * (items.length - 1)
    const activeIndex = Math.round(progress * (rItems.length - 1));
    rItems.forEach((item, idx) => {
      if (idx === activeIndex) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
}

if (rWrapper) {
  window.addEventListener('scroll', onScrollRedes, { passive: true });
  // Llamada inicial para establecer la primera posición
  onScrollRedes();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', onScrollRedes);
  });
}
