// contact.js — Lógica para enviar el formulario de comentarios
const CONTACT_API = 'https://contact.tecnubi.com/api/contact';

function showAlert(type, title, message) {
  const alertIcon = document.getElementById('alertIcon');
  const alertTitle = document.getElementById('alertTitle');
  const alertMessage = document.getElementById('alertMessage');
  const alert = document.getElementById('customAlert');
  if (!alert || !alertIcon || !alertTitle || !alertMessage) return;
  alertIcon.textContent = type === 'success' ? '✅' : '❌';
  alertTitle.textContent = title;
  alertMessage.textContent = message;
  alert.style.display = 'flex';
  alert.onclick = (e) => { if (e.target === alert) alert.style.display = 'none'; };
}

function validateForm(nombre, email, mensaje) {
  let valid = true;
  ['nombre', 'email', 'mensaje'].forEach(f => {
    const errEl = document.getElementById(`err-${f}`);
    const inputEl = document.getElementById(f === 'email' ? 'email' : f);
    if (errEl) errEl.textContent = '';
    if (inputEl) inputEl.classList.remove('input-error');
  });

  if (!nombre || nombre.trim().length < 2) {
    document.getElementById('err-nombre').textContent = 'El nombre debe tener al menos 2 caracteres.';
    document.getElementById('nombre').classList.add('input-error');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    document.getElementById('err-email').textContent = 'Ingresa un correo electrónico válido.';
    document.getElementById('email').classList.add('input-error');
    valid = false;
  }

  if (!mensaje || mensaje.trim().length < 10) {
    document.getElementById('err-mensaje').textContent = 'El mensaje debe tener al menos 10 caracteres.';
    document.getElementById('mensaje').classList.add('input-error');
    valid = false;
  }

  return valid;
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  if (!form || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value;
    const correo = document.getElementById('email').value;
    const mensaje = document.getElementById('mensaje').value;
    const website = document.getElementById('website') ? document.getElementById('website').value : '';

    if (!validateForm(nombre, correo, mensaje)) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      const res = await fetch(CONTACT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, mensaje, website })
      });

      const data = await res.json().catch(() => ({}));

      if (data.success) {
        form.reset();
        showAlert('success', '¡Mensaje enviado!', data.message || 'Gracias por tu mensaje.');
      } else if (res.status === 422 && data.errors) {
        data.errors.forEach(err => {
          const fieldMap = { correo: 'email' };
          const fieldId = fieldMap[err.field] || err.field;
          const errEl = document.getElementById(`err-${fieldId}`);
          const inputEl = document.getElementById(fieldId);
          if (errEl) errEl.textContent = err.message;
          if (inputEl) inputEl.classList.add('input-error');
        });
      } else if (res.status === 429) {
        showAlert('error', 'Demasiados intentos', data.error || 'Intenta más tarde.');
      } else {
        showAlert('error', 'Error al enviar', data.error || 'Intenta de nuevo más tarde.');
      }
    } catch (err) {
      showAlert('error', 'Sin conexión', 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar';
    }
  });
}

// Inicializar cuando DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactForm);
} else {
  initContactForm();
}

export { initContactForm };
