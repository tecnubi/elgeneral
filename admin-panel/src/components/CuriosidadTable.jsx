import React from 'react';

function extractYoutubeId(url = '') {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const match = trimmed.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function getThumbUrl(item) {
  if (item.cover_image_url && item.cover_image_url.trim()) {
    return item.cover_image_url.trim();
  }
  const ytId = extractYoutubeId(item.youtube_url);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  return '';
}

export default function CuriosidadTable({
  items,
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
        <p>Cargando curiosidades...</p>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="admin-empty">
        <span className="admin-empty__icon">🎬</span>
        <p>No se encontraron curiosidades en esta vista.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th style={{ width: '90px' }}>Portada</th>
            <th>Nombre / Slug</th>
            <th>Video YouTube</th>
            <th>Firma</th>
            <th>Fecha</th>
            <th>Destacado</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const thumb = getThumbUrl(item);
            return (
              <tr key={item.id} className="admin-row">
                {/* Portada */}
                <td>
                  <div className="admin-art-thumb-wrap">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.title}
                        className="admin-art-thumb"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/blog/art01.PNG';
                        }}
                      />
                    ) : (
                      <div className="admin-art-thumb-placeholder">🎬</div>
                    )}
                  </div>
                </td>

                {/* Nombre & Descripción */}
                <td>
                  <div className="admin-author">
                    <strong className="admin-art-title" title={item.title}>
                      {item.title}
                    </strong>
                    <span className="admin-art-slug">/{item.slug}</span>
                    {item.description && (
                      <p className="admin-excerpt" style={{ marginTop: '4px', fontSize: '0.78rem' }}>
                        {truncate(item.description, 90)}
                      </p>
                    )}
                  </div>
                </td>

                {/* Video de YouTube */}
                <td>
                  {item.youtube_url ? (
                    <a
                      href={item.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-badge admin-badge--category"
                      style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      ▶ Ver YouTube ↗
                    </a>
                  ) : (
                    <span>—</span>
                  )}
                </td>

                {/* Firma */}
                <td>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    {item.signature || 'El General Legacy'}
                  </div>
                </td>

                {/* Fecha */}
                <td className="admin-date">
                  {formatDate(item.published_date || item.created_at)}
                </td>

                {/* Destacado */}
                <td>
                  <button
                    className={`admin-featured-toggle ${item.is_featured ? 'is-featured' : ''}`}
                    onClick={() => onToggleFeatured(item)}
                    disabled={actionLoading === item.id}
                    title={item.is_featured ? 'Curiosidad Destacada (Click para quitar)' : 'Marcar como Destacada'}
                  >
                    {item.is_featured ? '★ DESTACADA' : '☆ Marcar'}
                  </button>
                </td>

                {/* Estado */}
                <td>
                  <span
                    className={`admin-status-badge ${
                      item.status === 'activo' ? 'is-active' : 'is-inactive'
                    }`}
                  >
                    {item.status === 'activo' ? '● Activo' : '○ Inactivo'}
                  </span>
                </td>

                {/* Acciones */}
                <td>
                  <div className="admin-actions">
                    <button
                      className="admin-btn admin-btn--edit"
                      onClick={() => onEditar(item)}
                      disabled={actionLoading === item.id}
                      title="Editar curiosidad"
                    >
                      ✏️ EDITAR
                    </button>

                    <button
                      className={`admin-btn ${
                        item.status === 'activo' ? 'admin-btn--reject' : 'admin-btn--approve'
                      }`}
                      onClick={() => onToggleStatus(item)}
                      disabled={actionLoading === item.id}
                      title={item.status === 'activo' ? 'Ocultar curiosidad' : 'Activar curiosidad'}
                    >
                      {item.status === 'activo' ? '✕ OCULTAR' : '✓ ACTIVAR'}
                    </button>

                    <button
                      className="admin-btn admin-btn--delete"
                      onClick={() => onEliminar(item.id, item.title)}
                      disabled={actionLoading === item.id}
                      title="Eliminar curiosidad"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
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
  const d = new Date(isoString);
  return d.toLocaleDateString('es-PA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

