/**
 * historia-home.js — Nueva sección Historia en Home (index.html)
 * 1. Rota el disco de fondo con el scroll (reutilizando lógica de transicion1).
 * 2. Alterna las 5 imágenes (historia1..historia5) cada 2 segundos.
 * 3. Activa la animación progresiva de texto y 4 cards al entrar en viewport.
 */

(function initHistoriaHome() {
  const section = document.getElementById('historia-home');
  if (!section) return;

  const frames = [...section.querySelectorAll('.historia-seq-frame')];
  const discoWrapper = section.querySelector('.t1-fondo1');
  const discoImg = section.querySelector('.t1-disco-img');

  /* ── 1. Secuencia automática cada 2 segundos ─────────────── */
  let currentFrame = 0;
  let seqTimer = null;

  function showFrame(idx) {
    frames.forEach((frame, i) => {
      frame.classList.toggle('is-active', i === idx);
    });
  }

  function startSequence() {
    if (frames.length <= 1 || seqTimer) return;
    seqTimer = setInterval(() => {
      currentFrame = (currentFrame + 1) % frames.length;
      showFrame(currentFrame);
    }, 2000);
  }

  function stopSequence() {
    if (seqTimer) {
      clearInterval(seqTimer);
      seqTimer = null;
    }
  }

  if (frames.length > 0) {
    showFrame(0);
  }

  /* ── 2. Observer para animaciones CSS y secuencia ────────── */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible');
          startSequence();
        } else {
          stopSequence();
        }
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(section);

  /* ── 3. Rotación sutil del disco de fondo con scroll ─────── */
  if (discoWrapper && discoImg) {
    let rafId = null;

    function updateDisco() {
      rafId = null;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const rotation = (window.scrollY * 0.08) % 360;
      discoImg.style.transform = `rotate(${rotation}deg)`;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!rafId) rafId = requestAnimationFrame(updateDisco);
      },
      { passive: true }
    );
    updateDisco();
  }
})();
