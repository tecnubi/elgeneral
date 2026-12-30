// contact.js — Lógica para enviar el formulario de comentarios
const CONTACT_API = 'https://contact.tecnubit.com/api/contact';

const SUCCESS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const ERROR_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

function hideAlert() {
  const alert = document.getElementById('customAlert');
  if (alert) alert.style.display = 'none';
}

function showAlert(type, title, message) {
  const alertIcon = document.getElementById('alertIcon');
  const alertTitle = document.getElementById('alertTitle');
  const alertMessage = document.getElementById('alertMessage');
  const alert = document.getElementById('customAlert');
  const closeBtn = document.getElementById('alertCloseBtn');
  if (!alert || !alertIcon || !alertTitle || !alertMessage) return;

  if (alert.classList.contains('contact-alert')) {
    alertIcon.classList.toggle('is-error', type !== 'success');
    alertIcon.innerHTML = type === 'success' ? SUCCESS_SVG : ERROR_SVG;
  } else {
    alertIcon.textContent = type === 'success' ? '✅' : '❌';
  }

  alertTitle.textContent = title;
  alertMessage.textContent = message;
  alert.style.display = 'flex';
  alert.onclick = (e) => {
    if (e.target === alert) hideAlert();
  };
  if (closeBtn) {
    closeBtn.focus();
  }
}

function clearFieldError(fieldId) {
  const errEl = document.getElementById(`err-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errEl) errEl.textContent = '';
  if (inputEl) inputEl.classList.remove('input-error');
}

function setFieldError(fieldId, message) {
  const errEl = document.getElementById(`err-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errEl) errEl.textContent = message;
  if (inputEl) inputEl.classList.add('input-error');
}

function validateForm(nombre, email, mensaje) {
  let valid = true;
  ['nombre', 'email', 'mensaje'].forEach(clearFieldError);

  if (!nombre || nombre.trim().length < 2) {
    setFieldError('nombre', 'El nombre debe tener al menos 2 caracteres.');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    setFieldError('email', 'Ingresa un correo electrónico válido.');
    valid = false;
  }

  if (!mensaje || mensaje.trim().length < 10) {
    setFieldError('mensaje', 'El mensaje debe tener al menos 10 caracteres.');
    valid = false;
  }

  return valid;
}

function updateCharCount(textarea, counterEl) {
  if (!textarea || !counterEl) return;
  const max = Number(textarea.getAttribute('maxlength')) || 2000;
  const len = textarea.value.length;
  counterEl.textContent = `${len} / ${max}`;
  counterEl.classList.toggle('is-near-limit', len >= max * 0.9 && len < max);
  counterEl.classList.toggle('is-at-limit', len >= max);
}

function setSubmitLoading(submitBtn, isLoading, defaultHtml) {
  submitBtn.disabled = isLoading;
  if (isLoading) {
    if (submitBtn.classList.contains('contact-submit')) {
      submitBtn.innerHTML = `<span class="contact-spinner" aria-hidden="true"></span><span>Enviando...</span>`;
    } else {
      submitBtn.textContent = 'Enviando...';
    }
  } else if (submitBtn.classList.contains('contact-submit')) {
    submitBtn.innerHTML = defaultHtml;
  } else {
    submitBtn.textContent = 'Enviar';
  }
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  if (!form || !submitBtn) return;

  const defaultBtnHtml = submitBtn.innerHTML;
  const mensajeInput = document.getElementById('mensaje');
  const mensajeCount = document.getElementById('mensajeCount');
  const closeBtn = document.getElementById('alertCloseBtn');

  if (closeBtn) {
    closeBtn.addEventListener('click', hideAlert);
  }

  document.addEventListener('keydown', (e) => {
    const alert = document.getElementById('customAlert');
    if (e.key === 'Escape' && alert && alert.style.display === 'flex') {
      hideAlert();
    }
  });

  ['nombre', 'email', 'mensaje'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      clearFieldError(id);
      if (id === 'mensaje') updateCharCount(mensajeInput, mensajeCount);
    });
  });

  updateCharCount(mensajeInput, mensajeCount);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value;
    const correo = document.getElementById('email').value;
    const mensaje = document.getElementById('mensaje').value;
    const website = document.getElementById('website') ? document.getElementById('website').value : '';
    const turnstileWidget = form.querySelector('.cf-turnstile');
    const errTurnstile = document.getElementById('err-turnstile');
    const turnstileToken = form.querySelector('[name="cf-turnstile-response"]')?.value || '';

    if (errTurnstile) errTurnstile.textContent = '';

    if (!validateForm(nombre, correo, mensaje)) {
      const firstInvalid = form.querySelector('.input-error');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (turnstileWidget && !turnstileToken) {
      if (errTurnstile) errTurnstile.textContent = 'Completa la verificación de seguridad.';
      return;
    }

    setSubmitLoading(submitBtn, true, defaultBtnHtml);

    const payload = { nombre, correo, mensaje, website };
    if (turnstileToken) {
      payload['cf-turnstile-response'] = turnstileToken;
    }

    try {
      const res = await fetch(CONTACT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (data.success) {
        form.reset();
        updateCharCount(mensajeInput, mensajeCount);
        showAlert('success', '¡Mensaje enviado!', data.message || 'Gracias por escribirnos. Te responderemos pronto.');
      } else if (res.status === 422 && data.errors) {
        data.errors.forEach(err => {
          const fieldMap = { correo: 'email' };
          const fieldId = fieldMap[err.field] || err.field;
          setFieldError(fieldId, err.message);
        });
        const firstInvalid = form.querySelector('.input-error');
        if (firstInvalid) firstInvalid.focus();
      } else if (res.status === 429) {
        showAlert('error', 'Demasiados intentos', data.error || 'Espera un momento antes de volver a intentarlo.');
      } else {
        showAlert('error', 'Error al enviar', data.error || 'Intenta de nuevo más tarde.');
      }
    } catch (err) {
      showAlert('error', 'Sin conexión', 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.');
    } finally {
      if (turnstileWidget && window.turnstile) {
        window.turnstile.reset(turnstileWidget);
      }
      setSubmitLoading(submitBtn, false, defaultBtnHtml);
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
