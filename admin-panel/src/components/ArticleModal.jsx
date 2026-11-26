import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase.js';
import MarkdownEditor from './MarkdownEditor.jsx';
import ArticleMediaManager from './ArticleMediaManager.jsx';
import { stripMarkdown } from '../lib/markdownRenderer.js';

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ArticleModal({ article, session, onClose, onSaved }) {
  const [currentArticleId, setCurrentArticleId] = useState(article?.id || null);
  const isEditing = Boolean(currentArticleId);

  const [form, setForm] = useState({
    title: article?.title || '',
    slug: article?.slug || '',
    excerpt: article?.excerpt || '',
    description: article?.description || '',
    content: article?.content || '',
    main_image_url: article?.main_image_url || '',
    category: article?.category || 'Historia',
    author: article?.author || session?.user?.email?.split('@')[0] || 'Redacción / Equipo El Legado',
    published_date: article?.published_date
      ? new Date(article.published_date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    is_featured: article?.is_featured || false,
    status: article?.status || 'activo',
    sources: article?.sources || article?.media_gallery?.[0]?.text || '',
  });

  const [mediaList, setMediaList] = useState([]);
  const [slugTouched, setSlugTouched] = useState(Boolean(article?.id));
  const [slugStatus, setSlugStatus] = useState({ available: true, message: '', suggested: '' });
  const [slugChecking, setSlugChecking] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(article?.main_image_url || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [error, setError] = useState('');

  const overlayRef = useRef(null);
  const editorRef = useRef(null);
  const slugDebounceRef = useRef(null);

  // Cerrar con tecla Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Bloquear scroll de la página de fondo
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Validación de disponibilidad del Slug contra Supabase
  const checkSlugUniqueness = async (candidateSlug) => {
    if (!candidateSlug || candidateSlug.trim().length === 0) {
      setSlugStatus({ available: true, message: '', suggested: '' });
      return;
    }

    setSlugChecking(true);
    try {
      const { data, error: supaErr } = await supabase
        .from('articles')
        .select('id, slug')
        .eq('slug', candidateSlug);

      if (!supaErr && data) {
        const conflict = data.find((a) => a.id !== currentArticleId);
        if (conflict) {
          const suggested = `${candidateSlug}-2`;
          setSlugStatus({
            available: false,
            message: `El slug ya está en uso.`,
            suggested,
          });
        } else {
          setSlugStatus({ available: true, message: '✓ Slug disponible', suggested: '' });
        }
      }
    } catch (err) {
      console.warn('Error verificando slug:', err);
    } finally {
      setSlugChecking(false);
    }
  };

  const scheduleSlugCheck = (slugValue) => {
    if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);
    slugDebounceRef.current = setTimeout(() => {
      checkSlugUniqueness(slugValue);
    }, 450);
  };

  // Auto-actualizar slug cuando cambia el título
  const handleTitleChange = (e) => {
    const titleVal = e.target.value;
    const newSlug = slugTouched ? form.slug : slugify(titleVal);
    setForm((prev) => ({
      ...prev,
      title: titleVal,
      slug: newSlug,
    }));
    setError('');
    if (!slugTouched) {
      scheduleSlugCheck(newSlug);
    }
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    const cleanedSlug = slugify(e.target.value);
    setForm((prev) => ({ ...prev, slug: cleanedSlug }));
    setError('');
    scheduleSlugCheck(cleanedSlug);
  };

  const handleUseSuggestedSlug = () => {
    if (slugStatus.suggested) {
      setForm((prev) => ({ ...prev, slug: slugStatus.suggested }));
      setSlugStatus({ available: true, message: '✓ Slug disponible', suggested: '' });
    }
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  // Autogenerar extracto limpio desde el contenido en Markdown
  const handleAutoExcerpt = () => {
    if (!form.content.trim()) {
      setError('Escribe primero algo de contenido para generar el extracto.');
      return;
    }
    const cleanExcerpt = stripMarkdown(form.content, 140);
    setForm((prev) => ({ ...prev, excerpt: cleanExcerpt }));
    setError('');
  };

  // Manejador para selector de imagen principal
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('El archivo seleccionado debe ser una imagen válida (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen principal no debe superar los 5MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  // Subir imagen principal a Supabase Storage
  const uploadImageToStorage = async (targetArticleId) => {
    if (!imageFile) return form.main_image_url;

    setUploadingImage(true);
    try {
      const fileExt = imageFile.name.split('.').pop().toLowerCase();
      const folderId = targetArticleId || 'general';
      const fileName = `main-${Date.now()}.${fileExt}`;
      const filePath = `articles/${folderId}/${fileName}`;

      const { error: uploadErr } = await supabase.storage
        .from('blog-media')
        .upload(filePath, imageFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadErr) {
        console.warn('Fallo subida a storage bucket:', uploadErr.message);
        return imagePreview;
      }

      const { data: publicUrlData } = supabase.storage
        .from('blog-media')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.error('Error subiendo imagen:', err);
      return form.main_image_url || imagePreview;
    } finally {
      setUploadingImage(false);
    }
  };

  // Guardar Borrador inicial para habilitar multimedia en artículos nuevos
  const handleSaveDraftFirst = async () => {
    if (!form.title.trim()) {
      setError('Ingresa al menos el título de la noticia para crear el borrador.');
      return;
    }

    setSavingDraft(true);
    setError('');

    try {
      const draftSlug = form.slug.trim() || slugify(form.title);
      const payload = {
        title: form.title.trim(),
        slug: draftSlug,
        excerpt: form.excerpt.trim() || 'Borrador en edición...',
        description: form.description?.trim() || null,
        content: form.content.trim() || 'Contenido en redacción...',
        main_image_url: form.main_image_url || null,
        category: form.category,
        author: form.author.trim() || 'Redacción / Equipo El Legado',
        published_date: form.published_date
          ? new Date(form.published_date).toISOString()
          : new Date().toISOString(),
        is_featured: false,
        status: 'inactivo',
        sources: form.sources?.trim() || null,
        media_gallery: form.sources?.trim() ? [{ type: 'source', text: form.sources.trim() }] : [],
      };

      const { data: inserted, error: supaErr } = await supabase
        .from('articles')
        .insert([payload])
        .select()
        .single();

      if (supaErr) throw supaErr;

      setCurrentArticleId(inserted.id);
      setForm((prev) => ({ ...prev, slug: inserted.slug, status: 'inactivo' }));
      onSaved(); // Notificar para refrescar listas de fondo
    } catch (err) {
      console.error('Error guardando borrador:', err);
      setError(err.message || 'Error al crear el borrador inicial.');
    } finally {
      setSavingDraft(false);
    }
  };

  // Guardar (como Activo o Inactivo)
  const handleSave = async (desiredStatus = form.status) => {
    if (!form.title.trim()) {
      setError('El título del artículo es obligatorio.');
      return;
    }

    if (!form.slug.trim()) {
      setError('El slug amigable de URL es obligatorio.');
      return;
    }

    if (!slugStatus.available) {
      setError('El slug ingresado ya existe. Por favor utiliza un slug único.');
      return;
    }

    if (!form.excerpt.trim()) {
      setError('La descripción corta (extracto) es obligatoria.');
      return;
    }

    if (form.excerpt.length > 150) {
      setError('La descripción corta no puede superar los 150 caracteres.');
      return;
    }

    if (!form.content.trim()) {
      setError('El contenido del artículo no puede estar vacío.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // 1. Subir imagen principal si aplica
      let finalImageUrl = form.main_image_url;
      if (imageFile) {
        finalImageUrl = await uploadImageToStorage(currentArticleId);
      }

      // 2. Si se marca como destacado, desmarcar otros para mantener uno solo
      if (form.is_featured) {
        await supabase
          .from('articles')
          .update({ is_featured: false })
          .neq('id', currentArticleId || '00000000-0000-0000-0000-000000000000');
      }

      const mediaGallery = form.sources?.trim()
        ? [{ type: 'source', text: form.sources.trim() }]
        : [];

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        excerpt: form.excerpt.trim(),
        description: form.description?.trim() || null,
        content: form.content.trim(),
        main_image_url: finalImageUrl,
        media_gallery: mediaGallery,
        sources: form.sources?.trim() || null,
        category: form.category,
        author: form.author.trim() || 'Redacción / Equipo El Legado',
        published_date: form.published_date
          ? new Date(form.published_date).toISOString()
          : new Date().toISOString(),
        is_featured: Boolean(form.is_featured),
        status: desiredStatus,
      };

      if (currentArticleId) {
        const { error: supaErr } = await supabase
          .from('articles')
          .update(payload)
          .eq('id', currentArticleId);

        if (supaErr) throw supaErr;
      } else {
        const { data: inserted, error: supaErr } = await supabase
          .from('articles')
          .insert([payload])
          .select()
          .single();

        if (supaErr) throw supaErr;
        if (inserted?.id) setCurrentArticleId(inserted.id);
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error('Error guardando artículo:', err);
      setError(err.message || 'Error al guardar el artículo en Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const excerptChars = form.excerpt.length;
  const isExcerptOver = excerptChars > 150;
  const isSlugChangedOnActive = article?.status === 'activo' && article?.slug && form.slug !== article.slug;

  return (
    <div
      className="edit-modal-overlay"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar Artículo' : 'Crear Artículo'}
    >
      <div className="edit-modal" style={{ maxWidth: '1020px', width: '95vw', maxHeight: '94vh' }}>
        {/* Cabecera */}
        <div className="edit-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 className="edit-modal__title">
              {isEditing ? '✏️ Editar Artículo' : '✨ Crear Nuevo Artículo'}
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
                {form.status === 'activo' ? 'PUBLICADO' : 'BORRADOR'}
              </span>
            )}
          </div>

          <button className="edit-modal__close" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        {/* Formulario */}
        <div className="edit-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Título y Slug */}
          <div className="edit-field-row">
            <div className="edit-field" style={{ flex: 1.8 }}>
              <label htmlFor="art-title">
                Título de la Noticia <span className="edit-req">*</span>
              </label>
              <input
                id="art-title"
                type="text"
                value={form.title}
                onChange={handleTitleChange}
                placeholder="Ej. El Legado de El General: De Río Abajo al mundo"
                maxLength={200}
                required
              />
            </div>

            <div className="edit-field" style={{ flex: 1.2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="art-slug">
                  Slug SEO (URL) <span className="edit-req">*</span>
                </label>
                {slugChecking && (
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Comprobando...</span>
                )}
                {!slugChecking && slugStatus.message && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: slugStatus.available ? '#2ed573' : '#ff6b6b',
                      fontWeight: 600,
                    }}
                  >
                    {slugStatus.message}
                  </span>
                )}
              </div>
              <input
                id="art-slug"
                type="text"
                value={form.slug}
                onChange={handleSlugChange}
                placeholder="el-legado-de-el-general"
                required
                style={{
                  borderColor: !slugStatus.available ? '#ff6b6b' : undefined,
                }}
              />
              {!slugStatus.available && slugStatus.suggested && (
                <button
                  type="button"
                  onClick={handleUseSuggestedSlug}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    padding: '2px 0',
                    textAlign: 'left',
                  }}
                >
                  👉 Usar sugerido: <strong>{slugStatus.suggested}</strong>
                </button>
              )}
              {isSlugChangedOnActive && (
                <p style={{ margin: '4px 0 0 0', fontSize: '0.72rem', color: '#ffa502' }}>
                  ⚠️ Cambiar el slug de un artículo publicado cambiará su enlace permanente.
                </p>
              )}
            </div>
          </div>

          {/* Categoría, Autor y Fecha */}
          <div className="edit-field-row">
            <div className="edit-field">
              <label htmlFor="art-category">Categoría</label>
              <select
                id="art-category"
                value={form.category}
                onChange={handleChange('category')}
                className="admin-select"
              >
                <option value="Historia">Historia</option>
                <option value="Legado">Legado</option>
                <option value="Anécdota">Anécdota</option>
                <option value="Lanzamiento">Lanzamiento</option>
                <option value="Música">Música</option>
              </select>
            </div>

            <div className="edit-field">
              <label htmlFor="art-author">Autor / Redactor</label>
              <input
                id="art-author"
                type="text"
                value={form.author}
                onChange={handleChange('author')}
                placeholder="Redacción / Equipo El Legado"
              />
            </div>

            <div className="edit-field">
              <label htmlFor="art-date">Fecha de Publicación</label>
              <input
                id="art-date"
                type="date"
                value={form.published_date}
                onChange={handleChange('published_date')}
              />
            </div>
          </div>

          {/* Foto Principal & Previsualización */}
          <div className="edit-field-row" style={{ alignItems: 'flex-start' }}>
            <div className="edit-field" style={{ flex: 1.5 }}>
              <label htmlFor="art-img-file">
                Foto de Portada / Listados (Subir archivo o pegar URL)
              </label>
              <input
                id="art-img-file"
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                style={{ padding: '8px', fontSize: '0.85rem' }}
              />
              <input
                id="art-img-url"
                type="text"
                value={form.main_image_url}
                onChange={handleChange('main_image_url')}
                placeholder="O ingresa URL: /blog/art01.PNG o https://..."
                style={{ marginTop: '6px' }}
              />
            </div>

            <div className="edit-field" style={{ flex: 1 }}>
              <label>Vista previa de portada</label>
              <div className="admin-art-modal-preview">
                {imagePreview || form.main_image_url ? (
                  <img
                    src={imagePreview || form.main_image_url}
                    alt="Previsualización"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/blog/art01.PNG';
                    }}
                  />
                ) : (
                  <div className="admin-art-modal-no-preview">Sin imagen seleccionada</div>
                )}
              </div>
            </div>
          </div>

          {/* Extracto Corto (SEO & Tarjetas) con botón autogenerar */}
          <div className="edit-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="art-excerpt">
                Descripción Corta / Extracto SEO <span className="edit-req">* (Máx 150 caracteres)</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleAutoExcerpt}
                  className="admin-btn admin-btn--outline"
                  style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                  title="Extrae un resumen limpio del contenido escrito"
                >
                  🪄 Autogenerar desde el texto
                </button>
                <span
                  className={`edit-char-count ${isExcerptOver ? 'warn' : ''}`}
                  style={{
                    color: isExcerptOver ? '#ff6b6b' : excerptChars > 130 ? 'var(--accent)' : 'var(--text-dim)',
                    fontWeight: isExcerptOver ? 'bold' : 'normal',
                  }}
                >
                  {excerptChars} / 150
                </span>
              </div>
            </div>
            <textarea
              id="art-excerpt"
              value={form.excerpt}
              onChange={handleChange('excerpt')}
              rows={2}
              maxLength={150}
              placeholder="Resumen atractivo en texto plano para tarjetas y buscadores..."
              style={{
                borderColor: isExcerptOver ? '#ff6b6b' : undefined,
              }}
            />
          </div>

          {/* Descripción Editorial Completa (Opcional) */}
          <div className="edit-field">
            <label htmlFor="art-description">
              Descripción Editorial / Subtítulo Extenso (Opcional)
            </label>
            <textarea
              id="art-description"
              value={form.description}
              onChange={handleChange('description')}
              rows={2}
              placeholder="Introducción editorial detallada que se mostrará antes del cuerpo principal..."
            />
          </div>

          {/* GESTOR DE MEDIOS VINCULADOS (IMÁGENES Y YOUTUBE) */}
          <ArticleMediaManager
            articleId={currentArticleId}
            mediaList={mediaList}
            onMediaListChange={setMediaList}
            onInsertMarker={(uuid) => {
              if (editorRef.current) {
                editorRef.current.insertTextAtCursor(`{{media:${uuid}}}`);
              }
            }}
            onSaveDraftFirst={handleSaveDraftFirst}
            savingDraft={savingDraft}
          />

          {/* EDITOR MARKDOWN CON BARRA DE HERRAMIENTAS Y VISTA PREVIA */}
          <div className="edit-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label htmlFor="art-content">
                Cuerpo del Artículo (Formato Markdown) <span className="edit-req">*</span>
              </label>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Usa la barra para formatear o inserta recursos desde el panel de arriba
              </span>
            </div>

            <MarkdownEditor
              ref={editorRef}
              value={form.content}
              onChange={(newVal) => {
                setForm((prev) => ({ ...prev, content: newVal }));
                setError('');
              }}
              mediaList={mediaList}
              placeholder="Escribe la historia aquí en Markdown. Puedes estructurar con subtítulos ##, negritas **texto**, y colocar recursos multimedia..."
            />
          </div>

          {/* Fuentes o Enlaces de Referencia */}
          <div className="edit-field">
            <label htmlFor="art-sources">Fuentes del Audiovisual / Bibliografía</label>
            <input
              id="art-sources"
              type="text"
              value={form.sources}
              onChange={handleChange('sources')}
              placeholder="Ej. Fuente audiovisual: Da Flow Special - Edgardo Franco 'El General' en YouTube"
            />
          </div>

          {/* Destacado Toggle */}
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
              id="art-featured"
              type="checkbox"
              checked={form.is_featured}
              onChange={handleChange('is_featured')}
              style={{ width: '20px', height: '20px', accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
            <label
              htmlFor="art-featured"
              style={{ cursor: 'pointer', margin: 0, color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}
            >
              ★ Marcar como Artículo Destacado (Aparecerá en el banner principal del Blog)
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
          <button className="admin-btn edit-btn--cancel" onClick={onClose} disabled={saving}>
            CANCELAR
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="admin-btn admin-btn--pending"
              onClick={() => handleSave('inactivo')}
              disabled={saving || uploadingImage || isExcerptOver}
            >
              {saving ? '...' : '📁 GUARDAR COMO BORRADOR'}
            </button>

            <button
              type="button"
              className="admin-btn admin-btn--approve edit-btn--save"
              onClick={() => handleSave('activo')}
              disabled={saving || uploadingImage || isExcerptOver}
            >
              {saving || uploadingImage ? (
                <>
                  <span className="admin-spinner"></span> GUARDANDO…
                </>
              ) : isEditing && form.status === 'activo' ? (
                '✓ GUARDAR CAMBIOS'
              ) : (
                '🚀 PUBLICAR ARTÍCULO'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
