import { useState } from 'react';

const SECTION_LABELS = {
  archivo: { label: 'Archivo Histórico', icon: '🏛️' },
  disco: { label: 'Disco', icon: '💿' },
  cancion: { label: 'Canción', icon: '🎵' },
  articulo: { label: 'Artículo del Blog', icon: '📰' },
  curiosidad: { label: 'Curiosidad', icon: '🎬' },
  galeria: { label: 'Galería', icon: '🖼️' },
  general: { label: 'General (Inicio)', icon: '💬' },
};

export default function CommentTable({
  records,
  loading,
  tab,
  actionLoading,
  onAprobar,
  onRechazar,
  onMoverPendiente,
  onEliminar,
}) {
  const [expandedId, setExpandedId] = useState(null);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner-large"></div>
        <p>Cargando comentarios...</p>
      </div>
    );
  }

  if (!records || records.length === 0) {
    return (
      <div className="admin-empty">
        <span className="admin-empty__icon">💬</span>
        <p>No hay comentarios en esta categoría.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Autor</th>
            <th>Sección</th>
            <th>Pieza / Disco / Canción</th>
            <th>Fecha</th>
            <th>Comentario</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {records.map((rec) => {
            const secMeta = SECTION_LABELS[rec.section_type] || {
              label: rec.section_type || 'General',
              icon: '💬',
            };
            const isExpanded = expandedId === rec.id;

            return (
              <tr
                key={rec.id}
                className={`admin-row ${isExpanded ? 'is-expanded' : ''}`}
                onClick={() => setExpandedId(isExpanded ? null : rec.id)}
              >
                <td>
                  <div className="admin-author">
                    <strong>{rec.author_name}</strong>
                    <span>{rec.author_email || 'Sin correo'}</span>
                  </div>
                </td>
                <td>
                  <span className="admin-media-count">
                    {secMeta.icon} {secMeta.label}
                  </span>
                </td>
                <td>
                  <strong>{rec.item_title || rec.item_id}</strong>
                </td>
                <td className="admin-date">{formatDate(rec.created_at)}</td>
                <td>
                  <p className="admin-excerpt" style={{ whiteSpace: isExpanded ? 'pre-wrap' : 'normal' }}>
                    {isExpanded ? rec.comment_text : truncate(rec.comment_text, 90)}
                  </p>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="admin-actions">
                    {tab === 'pendiente' && (
                      <>
                        <button
                          className="admin-btn admin-btn--approve"
                          onClick={() => onAprobar(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          {actionLoading === rec.id ? '...' : '✓ APROBAR'}
                        </button>
                        <button
                          className="admin-btn admin-btn--reject"
                          onClick={() => onRechazar(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          ✕ RECHAZAR
                        </button>
                      </>
                    )}

                    {tab === 'aprobado' && (
                      <>
                        <button
                          className="admin-btn admin-btn--pending"
                          onClick={() => onMoverPendiente(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          ↩ A PENDIENTES
                        </button>
                        <button
                          className="admin-btn admin-btn--reject"
                          onClick={() => onRechazar(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          ✕ RECHAZAR
                        </button>
                      </>
                    )}

                    {tab === 'rechazado' && (
                      <>
                        <button
                          className="admin-btn admin-btn--approve"
                          onClick={() => onAprobar(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          ✓ APROBAR
                        </button>
                        <button
                          className="admin-btn admin-btn--pending"
                          onClick={() => onMoverPendiente(rec.id)}
                          disabled={actionLoading === rec.id}
                        >
                          ↩ A PENDIENTES
                        </button>
                      </>
                    )}

                    <button
                      className="admin-btn admin-btn--reject"
                      onClick={() => onEliminar(rec.id, rec.author_name)}
                      disabled={actionLoading === rec.id}
                      title="Eliminar permanentemente"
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
    hour: '2-digit',
    minute: '2-digit',
  });
}

