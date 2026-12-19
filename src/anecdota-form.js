/**
 * anecdota-form.js — Lógica del formulario de envío de historias
 * Maneja validación, upload a Supabase Storage e INSERT en tabla anecdotas
 */

import './page-transition.js';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase      = createClient(SUPABASE_URL, SUPABASE_ANON);

const MAX_FILES      = 5;
const MAX_CHARS      = 1000;
const ALLOWED_TYPES  = ['image/jpeg','image/png','image/gif','image/webp','video/mp4','video/quicktime','video/webm'];
const MAX_FILE_SIZE  = 50 * 1024 * 1024; // 50 MB por archivo

/* ─────────────────────────────────────────────
   DOM REFS
───────────────────────────────────────────── */
const form        = document.getElementById('anecdota-form');
const nombreInput = document.getElementById('anec-nombre');
const emailInput  = document.getElementById('anec-email');
const paisSelect  = document.getElementById('anec-pais');
const telInput    = document.getElementById('anec-telefono');
const msgArea     = document.getElementById('anec-mensaje');
const charCount   = document.getElementById('anec-char-count');
const fileBtn     = document.getElementById('anec-file-btn');
const fileInput   = document.getElementById('anec-file-input');
const fileList    = document.getElementById('anec-file-list');
const progressBar = document.getElementById('anec-progress-bar');
const progressWrap= document.getElementById('anec-progress-wrap');
const submitBtn   = document.getElementById('anec-submit');
const successMsg  = document.getElementById('anec-success');

// Toast de foto
const photoToast  = document.getElementById('anec-photo-toast');
const toastAdd    = document.getElementById('anec-toast-add');
const toastSkip   = document.getElementById('anec-toast-skip');
const toastClose  = document.getElementById('anec-toast-close');

// Estado: true = usuario ya respondio al toast (skip o add)
let toastAnswered = false;

// Estado de archivos seleccionados
let selectedFiles = [];

if (form) initForm();

function initForm() {
  setupCharCounter();
  setupFileInput();
  setupPhotoToast();
  form.addEventListener('submit', handleSubmit);
}

/* ─── Contador de caracteres ──────────────────────────────── */
function setupCharCounter() {
  if (!msgArea || !charCount) return;
  msgArea.addEventListener('input', () => {
    const len = msgArea.value.length;
    charCount.textContent = `${len}/${MAX_CHARS}`;
    charCount.classList.toggle('anec-char-warn', len > MAX_CHARS * 0.9);
  });
}

/* ─── Manejo de archivos ──────────────────────────────────── */
function setupFileInput() {
  if (!fileBtn || !fileInput) return;

  fileBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const newFiles = Array.from(fileInput.files);
    let errors = [];

    newFiles.forEach(f => {
      if (selectedFiles.length >= MAX_FILES) {
        errors.push(`Máximo ${MAX_FILES} archivos permitidos.`);
        return;
      }
      if (!ALLOWED_TYPES.includes(f.type)) {
        errors.push(`"${f.name}" no es un tipo permitido.`);
        return;
      }
      if (f.size > MAX_FILE_SIZE) {
        errors.push(`"${f.name}" supera los 50 MB.`);
        return;
      }
      // Evitar duplicados
      if (!selectedFiles.find(sf => sf.name === f.name && sf.size === f.size)) {
        selectedFiles.push(f);
      }
    });

    if (errors.length) showFieldError('anec-file-error', errors[0]);
    else clearFieldError('anec-file-error');

    renderFileList();
    fileInput.value = '';
  });
}

function renderFileList() {
  if (!fileList) return;
  fileList.innerHTML = selectedFiles.map((f, i) => {
    const isVideo = f.type.startsWith('video/');
    const icon    = isVideo ? '🎬' : '🖼️';
    return `
      <div class="anec-file-item" id="file-item-${i}">
        <span class="anec-file-icon">${icon}</span>
        <span class="anec-file-name">${escHtml(f.name)}</span>
        <button type="button" class="anec-file-remove" data-index="${i}" aria-label="Eliminar ${escHtml(f.name)}">🗑</button>
      </div>
    `;
  }).join('');

  fileList.querySelectorAll('.anec-file-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedFiles.splice(parseInt(btn.dataset.index), 1);
      renderFileList();
    });
  });
}

/* ─── Toast de foto opcional ──────────────────────────── */
function setupPhotoToast() {
  if (!photoToast) return;

  // "Añadir Foto" → abre el selector de archivos y cierra el toast
  toastAdd?.addEventListener('click', () => {
    hidePhotoToast();
    fileInput?.click();
  });

  // "Continuar sin foto" → marca respondido y reenvía el form
  toastSkip?.addEventListener('click', () => {
    toastAnswered = true;
    hidePhotoToast();
    // Disparar submit de nuevo (ya validado, ahora con toastAnswered = true)
    form.requestSubmit();
  });

  // "✕" → mismo comportamiento que skip
  toastClose?.addEventListener('click', () => {
    toastAnswered = true;
    hidePhotoToast();
    form.requestSubmit();
  });
}

function showPhotoToast() {
  if (!photoToast) return;
  photoToast.classList.add('is-visible');
  photoToast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hidePhotoToast() {
  if (!photoToast) return;
  photoToast.classList.remove('is-visible');
}

/* ─── Envío del formulario ────────────────────────────────── */
async function handleSubmit(e) {
  e.preventDefault();
  clearAllErrors();

  const nombre  = nombreInput?.value.trim() || '';
  const email   = emailInput?.value.trim()  || '';
  const pais    = paisSelect?.value         || '';
  const tel     = telInput?.value.trim()    || '';
  const mensaje = msgArea?.value.trim()     || '';

  // Validación (archivos ya NO son obligatorios)
  let valid = true;

  if (!nombre) { showFieldError('anec-nombre-error', 'El nombre es requerido.'); valid = false; }
  if (!email || !isValidEmail(email)) { showFieldError('anec-email-error', 'Ingresa un correo válido.'); valid = false; }
  if (!mensaje) { showFieldError('anec-mensaje-error', 'La anécdota no puede estar vacía.'); valid = false; }
  if (mensaje.length > MAX_CHARS) { showFieldError('anec-mensaje-error', `Máximo ${MAX_CHARS} caracteres.`); valid = false; }

  if (!valid) return;

  // Si no tiene archivos y el toast aún no fue respondido → mostrarlo y pausar
  if (selectedFiles.length === 0 && !toastAnswered) {
    showPhotoToast();
    return;
  }

  // Estado de carga
  setSubmitState('loading');

  try {
    // 1. Obtener IP del usuario
    let ipAddress = '';
    try {
      const ipRes = await fetch('https://api.ipify.org?format=json');
      const ipData = await ipRes.json();
      ipAddress = ipData.ip || '';
    } catch { /* silencioso */ }

    // 2. Subir archivos a Supabase Storage
    const mediaUrls = [];
    if (selectedFiles.length > 0) {
      showProgress(0);
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const ext  = file.name.split('.').pop();
        const path = `uploads/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

        const { data: upData, error: upErr } = await supabase.storage
          .from('anecdotas_media')
          .upload(path, file, { upsert: false });

        if (upErr) throw new Error(`Error subiendo ${file.name}: ${upErr.message}`);

        const { data: urlData } = supabase.storage
          .from('anecdotas_media')
          .getPublicUrl(upData.path);

        mediaUrls.push(urlData.publicUrl);
        showProgress(Math.round(((i + 1) / selectedFiles.length) * 100));
      }
    }

    // 3. INSERT en tabla anecdotas
    const { error: insertErr } = await supabase
      .from('anecdotas')
      .insert([{
        nombre,
        email,
        pais    : pais    || null,
        telefono: tel      || null,
        mensaje,
        ip_address: ipAddress || null,
        media_urls: mediaUrls,
        estado: 'pendiente',
        exportado: false
      }]);

    if (insertErr) throw new Error(insertErr.message);

    // 4. Éxito
    setSubmitState('success');
    showSuccess();

  } catch (err) {
    console.error('[Formulario] Error:', err);
    setSubmitState('error', err.message);
  }
}

/* ─── UI Helpers ──────────────────────────────────────────── */
function setSubmitState(state, errorMsg = '') {
  if (!submitBtn) return;

  if (state === 'loading') {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <span class="anec-spinner"></span>
      ENVIANDO...
    `;
    submitBtn.classList.add('is-loading');
  } else if (state === 'success') {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '✓ ENVIADO';
    submitBtn.classList.remove('is-loading');
    submitBtn.classList.add('is-success');
  } else if (state === 'error') {
    submitBtn.disabled = false;
    submitBtn.textContent = 'ENVIAR HISTORIA';
    submitBtn.classList.remove('is-loading');
    showGlobalError(errorMsg || 'Ocurrió un error. Intenta de nuevo.');
  }
}

function showProgress(pct) {
  if (!progressWrap || !progressBar) return;
  progressWrap.style.display = 'flex';
  progressBar.style.width = `${pct}%`;
  progressBar.querySelector('.anec-progress-label').textContent = `Subiendo... ${pct}%`;
}

function showSuccess() {
  if (!form || !successMsg) return;
  form.style.transition = 'opacity 0.4s ease';
  form.style.opacity    = '0';
  setTimeout(() => {
    form.style.display = 'none';
    successMsg.classList.add('anec-success--visible');
  }, 400);
}

function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function clearFieldError(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ''; el.style.display = 'none'; }
}

function clearAllErrors() {
  document.querySelectorAll('.anec-field-error').forEach(el => {
    el.textContent = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.anec-global-error').forEach(el => el.remove());
}

function showGlobalError(msg) {
  const err = document.createElement('p');
  err.className = 'anec-global-error';
  err.textContent = msg;
  submitBtn?.parentNode?.insertBefore(err, submitBtn);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
