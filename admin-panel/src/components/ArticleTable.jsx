import React from 'react';

export default function ArticleTable({
  articles,
  loading,
  actionLoading,
  onEditar,
  onToggleStatus,
  onToggleFeatured,
  onEliminar,
}) {
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner-large"></div>
        <p>Cargando artículos...</p>
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <div className="admin-empty">
        <span className="admin-empty__icon">📰</span>
        <p>No se encontraron artículos en esta vista.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th style={{ width: '80px' }}>Foto</th>
            <th>Título / Slug</th>
            <th>Categoría & Autor</th>
            <th>Fecha</th>
            <th>Destacado</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((art) => (
            <tr key={art.id} className="admin-row">
              {/* Foto Principal */}
              <td>
                <div className="admin-art-thumb-wrap">
                  {art.main_image_url ? (
                    <img
                      src={art.main_image_url}
                      alt={art.title}
                      className="admin-art-thumb"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/blog/art01.PNG';
                      }}
                    />
                  ) : (
                    <div className="admin-art-thumb-placeholder">📰</div>
                  )}
                </div>
              </td>

              {/* Título & Slug */}
              <td>
                <div className="admin-author">
                  <strong className="admin-art-title" title={art.title}>
                    {art.title}
                  </strong>
                  <span className="admin-art-slug">/{art.slug}</span>
                  {art.excerpt && (
                    <p className="admin-excerpt" style={{ marginTop: '4px', fontSize: '0.78rem' }}>
                      {truncate(art.excerpt, 90)}
                    </p>
                  )}
                </div>
              </td>

              {/* Categoría & Autor */}
              <td>
                <span className="admin-badge admin-badge--category">
                  {art.category || 'Legado'}
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                  {art.author || 'Redacción'}
                </div>
              </td>

              {/* Fecha */}
              <td className="admin-date">
                {formatDate(art.published_date || art.created_at)}
              </td>

              {/* Destacado */}
              <td>
                <button
                  className={`admin-featured-toggle ${art.is_featured ? 'is-featured' : ''}`}
                  onClick={() => onToggleFeatured(art)}
                  disabled={actionLoading === art.id}
                  title={art.is_featured ? 'Artículo Destacado (Click para quitar)' : 'Marcar como Destacado'}
                >
                  {art.is_featured ? '★ DESTACADO' : '☆ Marcar'}
                </button>
              </td>

              {/* Estado */}
              <td>
                <span
                  className={`admin-status-badge ${
                    art.status === 'activo' ? 'is-active' : 'is-inactive'
                  }`}
                >
                  {art.status === 'activo' ? '● Activo' : '○ Inactivo'}
                </span>
              </td>

              {/* Acciones */}
              <td>
                <div className="admin-actions">
                  <button
                    className="admin-btn admin-btn--edit"
                    onClick={() => onEditar(art)}
                    disabled={actionLoading === art.id}
                    title="Editar artículo"
                  >
                    ✏️ EDITAR
                  </button>

                  <button
                    className={`admin-btn ${
                      art.status === 'activo' ? 'admin-btn--reject' : 'admin-btn--approve'
                    }`}
                    onClick={() => onToggleStatus(art)}
                    disabled={actionLoading === art.id}
                    title={art.status === 'activo' ? 'Desactivar artículo' : 'Activar artículo'}
                  >
                    {art.status === 'activo' ? '✕ OCULTAR' : '✓ ACTIVAR'}
                  </button>

                  <button
                    className="admin-btn admin-btn--delete"
                    onClick={() => onEliminar(art.id, art.title)}
                    disabled={actionLoading === art.id}
                    title="Eliminar permanentemente"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

function formatDate(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}
