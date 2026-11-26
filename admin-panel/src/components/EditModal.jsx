import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase.js';

/**
 * EditModal — Modal para editar una anécdota aprobada
 * Campos editables: nombre, pais, telefono, mensaje
 */
export default function EditModal({ record, onClose, onSaved }) {
  const [form, setForm]       = useState({
    nombre  : record?.nombre   || '',
    pais    : record?.pais     || '',
    telefono: record?.telefono || '',
    mensaje : record?.mensaje  || '',
  });
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const overlayRef            = useRef(null);

  // Cerrar con Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Bloquear scroll del body
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.mensaje.trim()) { setError('La anécdota no puede estar vacía.'); return; }
    if (form.mensaje.length > 1000) { setError('Máximo 1000 caracteres en la anécdota.'); return; }

    setSaving(true);
    const { error: supaErr } = await supabase
      .from('anecdotas')
      .update({
        nombre  : form.nombre.trim(),
        pais    : form.pais.trim()     || null,
        telefono: form.telefono.trim() || null,
        mensaje : form.mensaje.trim(),
      })
      .eq('id', record.id);

    setSaving(false);
    if (supaErr) { setError('Error al guardar: ' + supaErr.message); return; }
    onSaved();   // refresca la tabla y cierra
  };

  const charLeft = form.mensaje.length;

  return (
    <div
      className="edit-modal-overlay"
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Editar historia"
    >
      <div className="edit-modal">
        {/* Cabecera */}
        <div className="edit-modal__header">
          <h2 className="edit-modal__title">✏️ Editar Historia</h2>
          <button className="edit-modal__close" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        {/* Formulario */}
        <div className="edit-modal__body">

          <div className="edit-field-row">
            {/* Nombre */}
            <div className="edit-field">
              <label htmlFor="edit-nombre">Nombre Completo <span className="edit-req">*</span></label>
              <input
                id="edit-nombre"
                type="text"
                value={form.nombre}
                onChange={handleChange('nombre')}
                maxLength={100}
              />
            </div>
            {/* País */}
            <div className="edit-field">
              <label htmlFor="edit-pais">País</label>
              <input
                id="edit-pais"
                type="text"
                value={form.pais}
                onChange={handleChange('pais')}
                placeholder="Ej: Panamá"
              />
            </div>
          </div>

          {/* Teléfono */}
          <div className="edit-field">
            <label htmlFor="edit-telefono">Teléfono</label>
            <input
              id="edit-telefono"
              type="tel"
              value={form.telefono}
              onChange={handleChange('telefono')}
              placeholder="+1 555-1234"
            />
          </div>

          {/* Anécdota */}
          <div className="edit-field">
            <label htmlFor="edit-mensaje">
              Anécdota <span className="edit-req">*</span>
            </label>
            <textarea
              id="edit-mensaje"
              value={form.mensaje}
              onChange={handleChange('mensaje')}
              maxLength={1000}
              rows={7}
            />
            <span className={`edit-char-count ${charLeft > 950 ? 'warn' : ''}`}>
              {charLeft}/1000
            </span>
          </div>

          {/* Error */}
          {error && <p className="edit-error" role="alert">{error}</p>}
        </div>

        {/* Footer */}
        <div className="edit-modal__footer">
          <button className="admin-btn edit-btn--cancel" onClick={onClose} disabled={saving}>
            CANCELAR
          </button>
          <button className="admin-btn admin-btn--approve edit-btn--save" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="admin-spinner"></span> GUARDANDO…</> : '✓ GUARDAR CAMBIOS'}
          </button>
        </div>
      </div>
    </div>
  );
}
