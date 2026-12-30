/**
 * subscribe-modal.js — Modal unificado "Únete al Legado"
 * Gestiona apertura/cierre, Cloudflare Turnstile y registro en Supabase (public.subscribers).
 */

import './subscribe-modal.css';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qimbusappaugxdldahym.supabase.co';
const SUPABASE_ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbWJ1c2FwcGF1Z3hkbGRhaHltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzMjc4MTQsImV4cCI6MjA5ODkwMzgxNH0.nfZ8Y-_qecI-TtSVARJUTsofvyeE2dmIAm4BMSSbcVw';

const TURNSTILE_SITEKEY =
  import.meta.env.VITE_TURNSTILE_SITEKEY || '0x4AAAAAAHIjGK2lfQyN9D-o';

const SUBSCRIBE_EMAIL_API =
  import.meta.env.VITE_SUBSCRIBE_EMAIL_API || 'https://contact.tecnubit.com/api/subscribe';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

let initialized = false;
let turnstileWidgetId = null;
let turnstileScriptPromise = null;
let closeSubscribeModalFn = () => {};

function getSourcePage() {
  const path = window.location.pathname || '';
  const file = path.split('/').pop() || 'index.html';
  return file.replace(/\.html$/i, '') || 'index';
}

function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    const waitForTurnstile = () => {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        if (window.turnstile) {
          clearInterval(timer);
          resolve(window.turnstile);
        } else if (attempts > 80) {
          clearInterval(timer);
          reject(new Error('No se pudo cargar la verificación de seguridad.'));
        }
      }, 100);
    };

    if (existing) {
      waitForTurnstile();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = waitForTurnstile;
    script.onerror = () => reject(new Error('No se pudo cargar Cloudflare Turnstile.'));
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

function buildModalMarkup() {
  return `
    <div class="subscribe-modal" id="subscribe-modal" role="dialog" aria-modal="true" aria-labelledby="subscribe-modal-title">
      <button type="button" class="modal-close" id="modal-close" aria-label="Cerrar">✕</button>

      <div class="modal-logo">
        <img src="./logo_general.png" alt="El General Legacy" />
      </div>

      <h2 class="modal-title" id="subscribe-modal-title">Únete al <span class="accent">Legado</span></h2>
      <p class="modal-subtitle">Recibe noticias oficiales, lanzamientos y novedades de la comunidad</p>

      <form class="subscribe-form" id="subscribe-form" novalidate>
        <div style="position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden;" aria-hidden="true">
          <input type="text" name="website" id="sub-website" tabindex="-1" autocomplete="off" />
        </div>

        <div class="subscribe-field">
          <label class="subscribe-label" for="sub-name">
            Nombre <span class="subscribe-required" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            id="sub-name"
            name="full_name"
            class="subscribe-input"
            placeholder="Tu nombre completo"
            maxlength="120"
            autocomplete="name"
            required
          />
          <span class="subscribe-field-error" id="sub-err-name" role="alert"></span>
        </div>

        <div class="subscribe-field">
          <label class="subscribe-label" for="sub-email">
            Email <span class="subscribe-required" aria-hidden="true">*</span>
          </label>
          <input
            type="email"
            id="sub-email"
            name="email"
            class="subscribe-input"
            placeholder="tu@correo.com"
            maxlength="254"
            autocomplete="email"
            required
          />
          <span class="subscribe-field-error" id="sub-err-email" role="alert"></span>
        </div>

        <div class="subscribe-field">
          <label class="subscribe-label" for="sub-phone">
            Teléfono <span class="subscribe-optional">(opcional)</span>
          </label>
          <input
            type="tel"
            id="sub-phone"
            name="phone"
            class="subscribe-input"
            placeholder="+1 (000) 000-0000"
            maxlength="30"
            autocomplete="tel"
          />
          <span class="subscribe-field-error" id="sub-err-phone" role="alert"></span>
        </div>

        <div class="subscribe-checkboxes">
          <div>
            <label class="subscribe-check-item" for="sub-terms">
              <input type="checkbox" id="sub-terms" name="accepted_terms" required />
              <span>Acepto los <strong>Términos de Servicio</strong> <span class="subscribe-required" aria-hidden="true">*</span></span>
            </label>
            <span class="subscribe-field-error" id="sub-err-terms" role="alert"></span>
          </div>

          <label class="subscribe-check-item" for="sub-community">
            <input type="checkbox" id="sub-community" name="accepted_community" />
            <span>Acepto ser unido a los grupos oficiales de la comunidad (WhatsApp / Telegram)</span>
          </label>
        </div>

        <div class="subscribe-turnstile-wrap">
          <div class="subscribe-turnstile-frame" id="sub-turnstile-container"></div>
          <span class="subscribe-field-error" id="sub-err-turnstile" role="alert"></span>
        </div>

        <div class="subscribe-feedback" id="sub-feedback" role="status" aria-live="polite"></div>

        <button type="submit" class="subscribe-submit-btn" id="sub-submit-btn">
          Suscríbete
        </button>
      </form>
    </div>
  `;
}

function setFieldError(fieldId, errorId, message) {
  const input = document.getElementById(fieldId);
  const errEl = document.getElementById(errorId);
  if (input) {
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
  if (errEl) errEl.textContent = message || '';
}

function showFeedback(type, message) {
  const feedback = document.getElementById('sub-feedback');
  if (!feedback) return;
  feedback.className = `subscribe-feedback is-visible is-${type}`;
  feedback.textContent = message;
}

function clearFeedback() {
  const feedback = document.getElementById('sub-feedback');
  if (!feedback) return;
  feedback.className = 'subscribe-feedback';
  feedback.textContent = '';
}

async function ensureTurnstileRendered() {
  const container = document.getElementById('sub-turnstile-container');
  if (!container) return;

  if (turnstileWidgetId !== null) {
    return;
  }

  try {
    const turnstile = await loadTurnstileScript();
    container.innerHTML = '';
    turnstileWidgetId = turnstile.render(container, {
      sitekey: TURNSTILE_SITEKEY,
      theme: 'dark',
      language: 'es',
      callback: () => {
        const errEl = document.getElementById('sub-err-turnstile');
        if (errEl) errEl.textContent = '';
      },
      'expired-callback': () => {
        const errEl = document.getElementById('sub-err-turnstile');
        if (errEl) errEl.textContent = 'La verificación expiró. Complétala nuevamente.';
      },
    });
  } catch (err) {
    const errEl = document.getElementById('sub-err-turnstile');
    if (errEl) errEl.textContent = 'No se pudo cargar el captcha. Recarga la página e intenta de nuevo.';
  }
}

function resetTurnstile() {
  if (window.turnstile && turnstileWidgetId !== null) {
    try {
      window.turnstile.reset(turnstileWidgetId);
    } catch (_) {
      // Ignore reset errors if widget was unmounted
    }
  }
}

function getTurnstileToken(form) {
  if (window.turnstile && turnstileWidgetId !== null) {
    try {
      const response = window.turnstile.getResponse(turnstileWidgetId);
      if (response) return response;
    } catch (_) {
      // Fallback to hidden input below
    }
  }
  return form.querySelector('[name="cf-turnstile-response"]')?.value || '';
}

function validateSubscribeForm({ fullName, email, phone, acceptedTerms, turnstileToken }) {
  let valid = true;

  setFieldError('sub-name', 'sub-err-name', '');
  setFieldError('sub-email', 'sub-err-email', '');
  setFieldError('sub-phone', 'sub-err-phone', '');
  setFieldError('sub-terms', 'sub-err-terms', '');
  const errTurnstile = document.getElementById('sub-err-turnstile');
  if (errTurnstile) errTurnstile.textContent = '';

  if (fullName.length < 2 || fullName.length > 120) {
    setFieldError('sub-name', 'sub-err-name', 'Ingresa tu nombre (al menos 2 caracteres).');
    valid = false;
  }

  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailRegex.test(email)) {
    setFieldError('sub-email', 'sub-err-email', 'Ingresa un correo electrónico válido.');
    valid = false;
  }

  if (phone && (phone.length < 6 || phone.length > 30)) {
    setFieldError('sub-phone', 'sub-err-phone', 'Ingresa un número de teléfono válido o déjalo vacío.');
    valid = false;
  }

  if (!acceptedTerms) {
    setFieldError('sub-terms', 'sub-err-terms', 'Debes aceptar los Términos de Servicio para continuar.');
    valid = false;
  }

  if (!turnstileToken) {
    if (errTurnstile) errTurnstile.textContent = 'Completa la verificación de seguridad de Cloudflare.';
    valid = false;
  }

  return valid;
}

export function initSubscribeModal() {
  if (initialized) return;

  const modalOverlay = document.getElementById('subscribe-modal-overlay');
  if (!modalOverlay) return;

  initialized = true;
  modalOverlay.innerHTML = buildModalMarkup();

  const modalClose = document.getElementById('modal-close');
  const form = document.getElementById('subscribe-form');
  const submitBtn = document.getElementById('sub-submit-btn');
  const nameInput = document.getElementById('sub-name');
  const emailInput = document.getElementById('sub-email');
  const phoneInput = document.getElementById('sub-phone');
  const termsInput = document.getElementById('sub-terms');
  const communityInput = document.getElementById('sub-community');

  const openModal = () => {
    clearFeedback();
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    ensureTurnstileRendered();
    setTimeout(() => nameInput?.focus(), 120);
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  closeSubscribeModalFn = closeModal;

  const triggers = [
    document.getElementById('subscribe-btn'),
    document.getElementById('contactenos-subscribe-btn'),
    document.getElementById('contactenos-subscribe-trigger'),
    ...document.querySelectorAll('[data-open-subscribe]'),
  ].filter(Boolean);

  const uniqueTriggers = [...new Set(triggers)];
  uniqueTriggers.forEach((btn) => btn.addEventListener('click', openModal));

  modalClose?.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  nameInput?.addEventListener('input', () => setFieldError('sub-name', 'sub-err-name', ''));
  emailInput?.addEventListener('input', () => setFieldError('sub-email', 'sub-err-email', ''));
  phoneInput?.addEventListener('input', () => setFieldError('sub-phone', 'sub-err-phone', ''));
  termsInput?.addEventListener('change', () => setFieldError('sub-terms', 'sub-err-terms', ''));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFeedback();

    // Honeypot anti-bot
    const honeypot = document.getElementById('sub-website')?.value || '';
    if (honeypot.trim() !== '') {
      showFeedback('success', '¡Gracias por suscribirte al Legado!');
      form.reset();
      return;
    }

    const fullName = (nameInput?.value || '').trim();
    const email = (emailInput?.value || '').trim().toLowerCase();
    const phone = (phoneInput?.value || '').trim();
    const acceptedTerms = Boolean(termsInput?.checked);
    const acceptedCommunity = Boolean(communityInput?.checked);
    const turnstileToken = getTurnstileToken(form);

    const isValid = validateSubscribeForm({
      fullName,
      email,
      phone,
      acceptedTerms,
      turnstileToken,
    });

    if (!isValid) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="subscribe-spinner" aria-hidden="true"></span><span>Suscribiendo...</span>`;
    }

    try {
      const { error, status } = await supabase.from('subscribers').insert([
        {
          full_name: fullName,
          email,
          phone: phone || null,
          accepted_terms: true,
          accepted_community: acceptedCommunity,
          source_page: getSourcePage(),
          status: 'activo',
        },
      ]);

      if (error) {
        if (error.code === '23505') {
          showFeedback('error', 'Este correo ya se encuentra suscrito al Legado.');
        } else {
          console.error('[Subscribe] Supabase insert error:', error);
          showFeedback('error', 'No se pudo completar tu suscripción. Intenta de nuevo en unos momentos.');
        }
        resetTurnstile();
        return;
      }

      if (status >= 200 && status < 300) {
        // Notificar al servidor envio_email (correo al admin + bienvenida al suscriptor)
        fetch(SUBSCRIBE_EMAIL_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: fullName,
            email,
            telefono: phone || '',
            acepta_terminos: true,
            acepta_comunidad: acceptedCommunity,
            source_page: getSourcePage(),
            website: '',
          }),
        }).catch((mailErr) => {
          console.warn('[Subscribe] No se pudo enviar la notificación por correo:', mailErr);
        });

        form.reset();
        resetTurnstile();
        showFeedback('success', '¡Bienvenido al Legado! Tu suscripción ha sido confirmada.');
        setTimeout(() => {
          if (modalOverlay.classList.contains('active')) {
            closeModal();
          }
        }, 2200);
      } else {
        showFeedback('error', 'No se pudo verificar el guardado. Intenta de nuevo.');
        resetTurnstile();
      }
    } catch (err) {
      console.error('[Subscribe] Network error:', err);
      showFeedback('error', 'Sin conexión. Verifica tu internet e intenta nuevamente.');
      resetTurnstile();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Suscríbete';
      }
    }
  });
}

export function closeSubscribeModal() {
  closeSubscribeModalFn();
}
