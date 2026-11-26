import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase.js';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractYoutubeId(url = '') {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const match = trimmed.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function CuriosidadModal({ item, session, onClose, onSaved }) {
  const isEditing = Boolean(item?.id);

  const [form, setForm] = useState({
    title: item?.title || '',
    slug: item?.slug || '',
    published_date: item?.published_date
      ? new Date(item.published_date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    cover_image_url: item?.cover_image_url || '',
    youtube_url: item?.youtube_url || '',
    description: item?.description || '',
    signature: item?.signature || session?.user?.email?.split('@')[0] || 'Equipo El Legado',
    is_featured: item?.is_featured || false,
    status: item?.status || 'activo',
  });

  const [slugTouched, setSlugTouched] = useState(Boolean(item?.id));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(item?.cover_image_url || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const overlayRef = useRef(null);

  // Cerrar con tecla Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Bloquear scroll del fondo mientras está abierto el modal
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleTitleChange = (e) => {
    const titleVal = e.target.value;
    setForm((prev) => ({
      ...prev,
      title: titleVal,
      slug: slugTouched ? prev.slug : slugify(titleVal),
    }));
    setError('');
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
    setError('');
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('El archivo seleccionado debe ser una imagen válida (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen de portada no debe superar los 5MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const uploadCoverImage = async () => {
    if (!imageFile) return form.cover_image_url;

    setUploadingImage(true);
    try {
      const fileExt = imageFile.name.split('.').pop().toLowerCase();
      const fileName = `curiosidad-${Date.now()}.${fileExt}`;
      const filePath = `curiosidades/${fileName}`;

      const { error: uploadErr } = await supabase.storage
        .from('blog-media')
        .upload(filePath, imageFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadErr) {
        console.warn('Fallo subida de portada:', uploadErr.message);
        return form.cover_image_url || imagePreview;
      }

      const { data: publicUrlData } = supabase.storage
        .from('blog-media')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.error('Error subiendo portada:', err);
      return form.cover_image_url || imagePreview;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (targetStatus) => {
    setError('');

    if (!form.title.trim()) {
      setError('El nombre de la curiosidad es obligatorio.');
      return;
    }
    if (!form.youtube_url.trim() || !extractYoutubeId(form.youtube_url)) {
      setError('Ingresa un enlace válido de video de YouTube (ej. https://youtu.be/... o https://www.youtube.com/watch?v=...).');
      return;
    }
    if (!form.description.trim()) {
      setError('La descripción de la curiosidad es obligatoria.');
      return;
    }

    const finalSlug = form.slug.trim() || slugify(form.title);
    setSaving(true);

    try {
      const finalCoverUrl = await uploadCoverImage();

      if (form.is_featured) {
        let resetQuery = supabase.from('curiosidades').update({ is_featured: false });
        if (isEditing && item?.id) {
          resetQuery = resetQuery.neq('id', item.id);
        } else {
          resetQuery = resetQuery.eq('is_featured', true);
        }
        await resetQuery;
      }

      const payload = {
        title: form.title.trim(),
        slug: finalSlug,
        published_date: form.published_date
          ? new Date(form.published_date).toISOString()
          : new Date().toISOString(),
        cover_image_url: finalCoverUrl || null,
        youtube_url: form.youtube_url.trim(),
        description: form.description.trim(),
        signature: form.signature.trim() || 'El General Legacy',
        is_featured: Boolean(form.is_featured),
        status: targetStatus || form.status,
      };

      if (isEditing && item?.id) {
        const { error: supaErr } = await supabase
          .from('curiosidades')
          .update(payload)
          .eq('id', item.id);
        if (supaErr) throw supaErr;
      } else {
        const { error: supaErr } = await supabase
          .from('curiosidades')
          .insert([payload]);
        if (supaErr) throw supaErr;
      }

      onSaved();
    } catch (err) {
      console.error('Error guardando curiosidad:', err);
      if (err.code === '23505') {
        setError('Ya existe una curiosidad con ese mismo nombre o slug. Modifica el slug ligeramente.');
      } else {
        setError(err.message || 'Ocurrió un error al guardar la curiosidad.');
      }
    } finally {
      setSaving(false);
    }
  };

  const ytId = extractYoutubeId(form.youtube_url);
  const autoYtThumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '';
  const currentCoverDisplay = imagePreview || form.cover_image_url || autoYtThumb;

  return (
    <div
      className="edit-modal-overlay"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar Curiosidad' : 'Crear Curiosidad'}
    >
      <div className="edit-modal" style={{ maxWidth: '880px', width: '95vw', maxHeight: '92vh' }}>
        {/* Cabecera */}
        <div className="edit-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 className="edit-modal__title">
              {isEditing ? '✏️ Editar Curiosidad' : '🎬 Crear Nueva Curiosidad'}
            </h2>
            {isEditing && (
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  background: form.status === 'activo' ? 'rgba(46,213,115,0.2)' : 'rgba(255,165,0,0.2)',
                  color: form.status === 'activo' ? '#2ed573' : '#ffa502',
                  fontWeight: 600,
                }}
              >
                {form.status === 'activo' ? 'PUBLICADA' : 'BORRADOR'}
              </span>
            )}
          </div>

          <button className="edit-modal__close" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        {/* Cuerpo del Formulario */}
        <div className="edit-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* 1. Nombre y Slug */}
          <div className="edit-field-row">
            <div className="edit-field" style={{ flex: 1.7 }}>
              <label htmlFor="cur-title">
                Nombre de la Curiosidad <span className="edit-req">*</span>
              </label>
              <input
                id="cur-title"
                type="text"
                placeholder="Ej. Cómo nació el coro de Muévelo en Nueva York"
                value={form.title}
                onChange={handleTitleChange}
                maxLength={200}
                required
              />
            </div>

            <div className="edit-field" style={{ flex: 1.3 }}>
              <label htmlFor="cur-slug">
                Slug SEO (URL amigable) <span className="edit-req">*</span>
              </label>
              <input
                id="cur-slug"
                type="text"
                placeholder="como-nacio-el-coro-de-muevelo"
                value={form.slug}
                onChange={handleSlugChange}
                required
              />
            </div>
          </div>

          {/* 2. Fecha y Firma */}
          <div className="edit-field-row">
            <div className="edit-field">
              <label htmlFor="cur-date">
                Fecha <span className="edit-req">*</span>
              </label>
              <input
                id="cur-date"
                type="date"
                value={form.published_date}
                onChange={handleChange('published_date')}
              />
            </div>

            <div className="edit-field">
              <label htmlFor="cur-signature">
                Firma <span className="edit-req">*</span>
              </label>
              <input
                id="cur-signature"
                type="text"
                placeholder="Ej. Equipo El Legado / Archivo Oficial"
                value={form.signature}
                onChange={handleChange('signature')}
              />
            </div>
          </div>

          {/* 3. Video de YouTube y Vista Previa */}
          <div className="edit-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="cur-youtube">
                Video de YouTube (Enlace) <span className="edit-req">*</span>
              </label>
              {ytId && (
                <span style={{ fontSize: '0.75rem', color: '#2ed573', fontWeight: 600 }}>
                  ✓ Video de YouTube detectado ({ytId})
                </span>
              )}
            </div>
            <input
              id="cur-youtube"
              type="url"
              placeholder="https://youtu.be/... o https://www.youtube.com/watch?v=..."
              value={form.youtube_url}
              onChange={handleChange('youtube_url')}
              required
            />

            {ytId && (
              <div
                style={{
                  marginTop: '8px',
                  width: '100%',
                  maxWidth: '420px',
                  aspectRatio: '16 / 9',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  background: '#000',
                }}
              >
                <iframe
                  src={`https://www.youtube.com/embed/${ytId}`}
                  title="Vista previa YouTube"
                  style={{ width: '100%', height: '100%', border: 0 }}
                  allowFullScreen
                />
              </div>
            )}
          </div>

          {/* 4. Portada (Imagen) y Vista Previa */}
          <div className="edit-field-row" style={{ alignItems: 'flex-start' }}>
            <div className="edit-field" style={{ flex: 1.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="cur-cover-file">
                  Portada (Imagen) — Subir archivo o pegar URL
                </label>
                {ytId && (
                  <button
                    type="button"
                    onClick={() => {
                      const thumbUrl = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
                      setForm((prev) => ({ ...prev, cover_image_url: thumbUrl }));
                      setImageFile(null);
                      setImagePreview(thumbUrl);
                    }}
                    style={{
                      background: 'rgba(243, 187, 51, 0.14)',
                      border: '1px solid rgba(243, 187, 51, 0.35)',
                      color: 'var(--accent)',
                      borderRadius: '4px',
                      padding: '3px 8px',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    📸 Usar miniatura de YouTube
                  </button>
                )}
              </div>

              <input
                id="cur-cover-file"
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                style={{ padding: '8px', fontSize: '0.85rem' }}
              />
              <input
                id="cur-cover-url"
                type="text"
                placeholder="O ingresa URL de portada (si se deja vacía usa la miniatura de YouTube)"
                value={form.cover_image_url}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, cover_image_url: e.target.value }));
                  setImagePreview(e.target.value);
                }}
                style={{ marginTop: '6px' }}
              />
            </div>

            <div className="edit-field" style={{ flex: 1 }}>
              <label>Vista previa de portada</label>
              <div className="admin-art-modal-preview" style={{ height: '115px' }}>
                {currentCoverDisplay ? (
                  <img
                    src={currentCoverDisplay}
                    alt="Vista previa portada"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/blog/art01.PNG';
                    }}
                  />
                ) : (
                  <div className="admin-art-modal-no-preview">Sin portada seleccionada</div>
                )}
              </div>
            </div>
          </div>

          {/* 5. Descripción */}
          <div className="edit-field">
            <label htmlFor="cur-description">
              Descripción <span className="edit-req">*</span>
            </label>
            <textarea
              id="cur-description"
              rows={5}
              placeholder="Escribe la historia, contexto o detalles interesantes de esta curiosidad..."
              value={form.description}
              onChange={handleChange('description')}
              required
            />
          </div>

          {/* 6. Destacado Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(243, 187, 51, 0.07)',
              padding: '12px 16px',
              borderRadius: '8px',
              border: '1px solid rgba(243, 187, 51, 0.2)',
            }}
          >
            <input
              id="cur-featured"
              type="checkbox"
              checked={form.is_featured}
              onChange={handleChange('is_featured')}
              style={{ width: '20px', height: '20px', accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
            <label
              htmlFor="cur-featured"
              style={{ cursor: 'pointer', margin: 0, color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}
            >
              ★ Marcar como Curiosidad Destacada (Aparecerá en el banner principal de Curiosidades)
            </label>
          </div>

          {/* Mensaje de Error */}
          {error && (
            <p className="edit-error" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* Footer con Botones de Acción */}
        <div className="edit-modal__footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="admin-btn edit-btn--cancel"
            onClick={onClose}
            disabled={saving || uploadingImage}
          >
            CANCELAR
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="admin-btn admin-btn--pending"
              onClick={() => handleSubmit('inactivo')}
              disabled={saving || uploadingImage}
            >
              {saving ? '...' : '📁 GUARDAR COMO BORRADOR'}
            </button>

            <button
              type="button"
              className="admin-btn admin-btn--approve edit-btn--save"
              onClick={() => handleSubmit('activo')}
              disabled={saving || uploadingImage}
            >
              {saving || uploadingImage ? (
                <>
                  <span className="admin-spinner"></span> GUARDANDO…
                </>
              ) : isEditing && form.status === 'activo' ? (
                '✓ GUARDAR CAMBIOS'
              ) : (
                '🚀 PUBLICAR CURIOSIDAD'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
