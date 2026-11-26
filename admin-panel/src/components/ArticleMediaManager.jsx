import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase.js';
import { getStoragePublicUrl } from '../lib/markdownRenderer.js';

/**
 * Extrae el ID de YouTube de cualquier formato habitual
 */
export function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = url.trim().match(regExp);
  return match && match[1] && match[1].length === 11 ? match[1] : null;
}

export default function ArticleMediaManager({
  articleId,
  mediaList,
  onMediaListChange,
  onInsertMarker,
  onSaveDraftFirst,
  savingDraft,
}) {
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'upload_image' | 'add_youtube'
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Estados para subir imagen
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageName, setImageName] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  // Estados para agregar YouTube
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [youtubeName, setYoutubeName] = useState('');
  const [youtubeCaption, setYoutubeCaption] = useState('');

  // Cargar medios si articleId existe
  const fetchMedia = async () => {
    if (!articleId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('article_media')
        .select('*')
        .eq('article_id', articleId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      onMediaListChange(data || []);
    } catch (err) {
      console.warn('Error obteniendo article_media:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (articleId) {
      fetchMedia();
    }
  }, [articleId]);

  // Manejador cambio imagen
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setActionError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setActionError('El archivo debe ser una imagen (PNG, JPG, WEBP, GIF).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setActionError('El tamaño máximo permitido es de 5MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    if (!imageName) {
      // Normalizar nombre sin extensión
      const clean = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      setImageName(clean.replace(/[_-]+/g, ' '));
    }
  };

  // Subir imagen e insertar en article_media
  const handleUploadImage = async (e) => {
    e.preventDefault();
    if (!articleId) return;
    if (!imageFile) {
      setActionError('Por favor selecciona una imagen para subir.');
      return;
    }
    if (!imageName.trim()) {
      setActionError('El nombre del recurso es obligatorio.');
      return;
    }

    setLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const fileExt = imageFile.name.split('.').pop().toLowerCase();
      const safeName = imageName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const uniqueId = crypto.randomUUID();
      const storagePath = `articles/${articleId}/${uniqueId}-${safeName}.${fileExt}`;

      // 1. Subir a Supabase Storage
      const { error: uploadErr } = await supabase.storage
        .from('blog-media')
        .upload(storagePath, imageFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadErr) {
        throw new Error(`Error en Storage: ${uploadErr.message}`);
      }

      // 2. Registrar en tabla public.article_media
      const { data: inserted, error: dbErr } = await supabase
        .from('article_media')
        .insert([
          {
            id: uniqueId,
            article_id: articleId,
            media_type: 'image',
            name: imageName.trim(),
            storage_path: storagePath,
            alt_text: imageAlt.trim() || imageName.trim(),
            caption: imageCaption.trim() || null,
          },
        ])
        .select()
        .single();

      if (dbErr) {
        throw new Error(`Error en base de datos: ${dbErr.message}`);
      }

      // 3. Actualizar estado y ofrecer insertar
      onMediaListChange([...(mediaList || []), inserted]);
      setActionSuccess('¡Imagen cargada exitosamente!');
      setImageFile(null);
      setImagePreview('');
      setImageName('');
      setImageAlt('');
      setImageCaption('');
      setActiveTab('list');

      // Auto-insertar marcador en el editor
      if (onInsertMarker) {
        onInsertMarker(inserted.id);
      }
    } catch (err) {
      console.error(err);
      setActionError(err.message || 'Error al procesar la imagen.');
    } finally {
      setLoading(false);
    }
  };

  // Manejador cambio URL de YouTube
  const handleYoutubeUrlChange = (e) => {
    const val = e.target.value;
    setYoutubeUrl(val);
    setActionError('');
    const extracted = extractYouTubeId(val);
    setYoutubeId(extracted || '');
    if (extracted && !youtubeName) {
      setYoutubeName('Video de YouTube');
    }
  };

  // Guardar video de YouTube
  const handleAddYoutube = async (e) => {
    e.preventDefault();
    if (!articleId) return;
    if (!youtubeId) {
      setActionError('Por favor ingresa una URL válida de YouTube.');
      return;
    }
    if (!youtubeName.trim()) {
      setActionError('El nombre o título del video es obligatorio.');
      return;
    }

    setLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const uniqueId = crypto.randomUUID();
      const { data: inserted, error: dbErr } = await supabase
        .from('article_media')
        .insert([
          {
            id: uniqueId,
            article_id: articleId,
            media_type: 'youtube',
            name: youtubeName.trim(),
            youtube_id: youtubeId,
            caption: youtubeCaption.trim() || null,
          },
        ])
        .select()
        .single();

      if (dbErr) {
        throw new Error(`Error en base de datos: ${dbErr.message}`);
      }

      onMediaListChange([...(mediaList || []), inserted]);
      setActionSuccess('¡Video de YouTube añadido exitosamente!');
      setYoutubeUrl('');
      setYoutubeId('');
      setYoutubeName('');
      setYoutubeCaption('');
      setActiveTab('list');

      if (onInsertMarker) {
        onInsertMarker(inserted.id);
      }
    } catch (err) {
      console.error(err);
      setActionError(err.message || 'Error al guardar el video de YouTube.');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar recurso
  const handleDeleteMedia = async (mediaItem) => {
    const confirmDelete = window.confirm(
      `¿Deseas eliminar el recurso "${mediaItem.name}"? Si ya está insertado en el texto como {{media:${mediaItem.id}}}, dejará de mostrarse.`
    );
    if (!confirmDelete) return;

    setLoading(true);
    try {
      // 1. Si es imagen, remover de Storage
      if (mediaItem.media_type === 'image' && mediaItem.storage_path) {
        await supabase.storage.from('blog-media').remove([mediaItem.storage_path]);
      }

      // 2. Eliminar de public.article_media
      const { error } = await supabase
        .from('article_media')
        .delete()
        .eq('id', mediaItem.id);

      if (error) throw error;

      onMediaListChange((mediaList || []).filter((m) => m.id !== mediaItem.id));
      setActionSuccess('Recurso eliminado.');
    } catch (err) {
      console.error(err);
      setActionError('No se pudo eliminar el recurso: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Si no hay articleId (artículo nuevo no guardado aún)
  if (!articleId) {
    return (
      <div className="art-media-manager-box art-media-manager--empty">
        <div className="art-media-empty-icon">📁</div>
        <h4 style={{ margin: '0 0 6px 0', color: '#fff', fontSize: '0.95rem' }}>
          Gestión de Recursos Multimedia
        </h4>
        <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
          Para subir imágenes o videos vinculados a este artículo, primero guarda el borrador inicial.
        </p>
        <button
          type="button"
          className="admin-btn admin-btn--pending"
          onClick={onSaveDraftFirst}
          disabled={savingDraft}
          style={{ fontSize: '0.85rem', padding: '6px 14px' }}
        >
          {savingDraft ? 'Guardando Borrador…' : '💾 Guardar Borrador para Habilitar Recursos'}
        </button>
      </div>
    );
  }

  return (
    <div className="art-media-manager-box">
      <div className="art-media-manager-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.1rem' }}>🖼️</span>
          <strong style={{ color: '#fff', fontSize: '0.95rem' }}>
            Recursos Multimedia del Artículo
          </strong>
          <span className="art-media-count-badge">{(mediaList || []).length}</span>
        </div>

        <div className="art-media-tabs">
          <button
            type="button"
            className={`art-media-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => { setActiveTab('list'); setActionError(''); }}
          >
            📋 Ver Recursos
          </button>
          <button
            type="button"
            className={`art-media-tab-btn ${activeTab === 'upload_image' ? 'active' : ''}`}
            onClick={() => { setActiveTab('upload_image'); setActionError(''); }}
          >
            ➕ Subir Imagen
          </button>
          <button
            type="button"
            className={`art-media-tab-btn ${activeTab === 'add_youtube' ? 'active' : ''}`}
            onClick={() => { setActiveTab('add_youtube'); setActionError(''); }}
          >
            ▶️ Añadir YouTube
          </button>
        </div>
      </div>

      {actionError && <div className="art-media-alert art-media-alert--error">{actionError}</div>}
      {actionSuccess && <div className="art-media-alert art-media-alert--success">{actionSuccess}</div>}

      {/* VISTA 1: LISTADO DE RECURSOS */}
      {activeTab === 'list' && (
        <div className="art-media-list-content">
          {(!mediaList || mediaList.length === 0) ? (
            <div className="art-media-empty-list">
              <p>No hay imágenes ni videos agregados a este artículo todavía.</p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="admin-btn admin-btn--sm"
                  onClick={() => setActiveTab('upload_image')}
                >
                  ➕ Subir Primera Imagen
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--sm admin-btn--outline"
                  onClick={() => setActiveTab('add_youtube')}
                >
                  ▶️ Agregar Video YouTube
                </button>
              </div>
            </div>
          ) : (
            <div className="art-media-grid">
              {mediaList.map((m) => {
                const isImage = m.media_type === 'image';
                const thumbUrl = isImage
                  ? getStoragePublicUrl(m.storage_path)
                  : `https://img.youtube.com/vi/${m.youtube_id}/mqdefault.jpg`;

                return (
                  <div key={m.id} className="art-media-item-card">
                    <div className="art-media-item-thumb-wrapper">
                      <img src={thumbUrl} alt={m.alt_text || m.name} className="art-media-item-thumb" />
                      <span className={`art-media-badge art-media-badge--${m.media_type}`}>
                        {isImage ? 'IMAGEN' : 'YOUTUBE'}
                      </span>
                    </div>

                    <div className="art-media-item-details">
                      <strong className="art-media-item-title" title={m.name}>
                        {m.name}
                      </strong>
                      {m.caption && (
                        <p className="art-media-item-caption" title={m.caption}>
                          💬 {m.caption}
                        </p>
                      )}
                      <code className="art-media-token-tag">
                        &#123;&#123;media:{m.id.substring(0, 8)}...&#125;&#125;
                      </code>
                    </div>

                    <div className="art-media-item-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary admin-btn--xs"
                        onClick={() => onInsertMarker && onInsertMarker(m.id)}
                        title="Insertar en la posición del cursor en el editor"
                      >
                        📌 Insertar en Artículo
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--xs"
                        onClick={() => handleDeleteMedia(m)}
                        title="Eliminar recurso"
                        disabled={loading}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VISTA 2: FORMULARIO SUBIR IMAGEN */}
      {activeTab === 'upload_image' && (
        <form onSubmit={handleUploadImage} className="art-media-form">
          <div className="edit-field-row">
            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Seleccionar Archivo de Imagen * (JPG, PNG, WEBP, máx 5MB)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
                style={{ padding: '6px' }}
              />
            </div>

            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Nombre Identificador *</label>
              <input
                type="text"
                value={imageName}
                onChange={(e) => setImageName(e.target.value)}
                placeholder="Ej. El General en concierto Viña 1993"
                required
              />
            </div>
          </div>

          <div className="edit-field-row">
            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Texto Alternativo (Alt Text - SEO & Accesibilidad)</label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Descripción concisa de lo que se ve en la foto"
              />
            </div>

            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Pie de Foto (Caption opcional debajo de la imagen)</label>
              <input
                type="text"
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                placeholder="Ej. Foto tomada durante la gira continental de 1993."
              />
            </div>
          </div>

          {imagePreview && (
            <div className="art-media-preview-container">
              <span>Vista previa:</span>
              <img src={imagePreview} alt="Preview" className="art-media-preview-img" />
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
            <button
              type="button"
              className="admin-btn edit-btn--cancel admin-btn--sm"
              onClick={() => setActiveTab('list')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn--approve admin-btn--sm"
              disabled={loading || !imageFile}
            >
              {loading ? 'Subiendo...' : '⬆️ Subir e Insertar en el Artículo'}
            </button>
          </div>
        </form>
      )}

      {/* VISTA 3: FORMULARIO AGREGAR YOUTUBE */}
      {activeTab === 'add_youtube' && (
        <form onSubmit={handleAddYoutube} className="art-media-form">
          <div className="edit-field">
            <label>Enlace normal de YouTube *</label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={handleYoutubeUrlChange}
              placeholder="https://www.youtube.com/watch?v=VIDEO_ID o https://youtu.be/VIDEO_ID"
              required
            />
            {youtubeId ? (
              <span className="art-media-valid-badge">✓ ID detectado: {youtubeId}</span>
            ) : (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Pega el enlace normal del navegador, el sistema extraerá el reproductor automáticamente.
              </span>
            )}
          </div>

          <div className="edit-field-row">
            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Título / Nombre del Video *</label>
              <input
                type="text"
                value={youtubeName}
                onChange={(e) => setYoutubeName(e.target.value)}
                placeholder="Ej. El General - Tu Pum Pum (Video Oficial)"
                required
              />
            </div>

            <div className="edit-field" style={{ flex: 1.2 }}>
              <label>Pie o descripción breve (Opcional)</label>
              <input
                type="text"
                value={youtubeCaption}
                onChange={(e) => setYoutubeCaption(e.target.value)}
                placeholder="Ej. Presentación histórica en televisión chilena."
              />
            </div>
          </div>

          {youtubeId && (
            <div className="art-media-preview-container">
              <span>Vista previa del reproductor:</span>
              <div style={{ maxWidth: '320px', aspectRatio: '16/9', overflow: 'hidden', borderRadius: '6px' }}>
                <img
                  src={`https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`}
                  alt="YouTube Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
            <button
              type="button"
              className="admin-btn edit-btn--cancel admin-btn--sm"
              onClick={() => setActiveTab('list')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn--approve admin-btn--sm"
              disabled={loading || !youtubeId}
            >
              {loading ? 'Guardando...' : '▶️ Guardar e Insertar en el Artículo'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
