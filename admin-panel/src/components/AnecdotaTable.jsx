import { useState } from 'react';
import AnecdotaCard from './AnecdotaCard.jsx';

export default function AnecdotaTable({
  records, loading, tab, actionLoading,
  onAprobar, onRechazar, onMoverPendiente, onReaprobar, onEditar
}) {
  const [expandedId, setExpandedId] = useState(null);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner-large"></div>
        <p>Cargando historias...</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="admin-empty">
        <span className="admin-empty__icon">📭</span>
        <p>No hay historias en esta categoría.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Autor</th>
            <th>País</th>
            <th>Fecha</th>
            <th>Anécdota</th>
            <th>Archivos</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {records.map(rec => (
            <>
              <tr
                key={rec.id}
                className={`admin-row ${expandedId === rec.id ? 'is-expanded' : ''}`}
                onClick={() => setExpandedId(expandedId === rec.id ? null : rec.id)}
              >
                <td>
                  <div className="admin-author">
                    <strong>{rec.nombre}</strong>
                    <span>{rec.email}</span>
                  </div>
                </td>
                <td>{rec.pais || '—'}</td>
                <td className="admin-date">{formatDate(rec.created_at)}</td>
                <td>
                  <p className="admin-excerpt">{truncate(rec.mensaje, 80)}</p>
                </td>
                <td>
                  <span className="admin-media-count">
                    {rec.media_urls?.length || 0} archivo(s)
                  </span>
                </td>
                <td onClick={e => e.stopPropagation()}>
                  <div className="admin-actions">
                    {tab === 'pendiente' && (
                      <>
                        <button
                          className="admin-btn admin-btn--approve"
                          onClick={() => onAprobar(rec.id, rec)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Aprobar historia de ${rec.nombre}`}
                        >
                          {actionLoading === rec.id ? '...' : '✓ APROBAR'}
                        </button>
                        <button
                          className="admin-btn admin-btn--reject"
                          onClick={() => onRechazar(rec.id)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Rechazar historia de ${rec.nombre}`}
                        >
                          ✕ RECHAZAR
                        </button>
                      </>
                    )}
                    {tab === 'aprobado' && (
                      <>
                        <button
                          className="admin-btn admin-btn--edit"
                          onClick={() => onEditar(rec)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Editar historia de ${rec.nombre}`}
                        >
                          ✏️ EDITAR
                        </button>
                        <button
                          className="admin-btn admin-btn--reject"
                          onClick={() => onRechazar(rec.id)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Rechazar historia de ${rec.nombre}`}
                        >
                          ✕ RECHAZAR
                        </button>
                      </>
                    )}
                    {tab === 'rechazado' && (
                      <>
                        <button
                          className="admin-btn admin-btn--approve"
                          onClick={() => onReaprobar(rec.id, rec)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Aprobar historia de ${rec.nombre}`}
                        >
                          ✓ APROBAR
                        </button>
                        <button
                          className="admin-btn admin-btn--pending"
                          onClick={() => onMoverPendiente(rec.id)}
                          disabled={actionLoading === rec.id}
                          aria-label={`Mover a pendientes historia de ${rec.nombre}`}
                        >
                          ↩ A PENDIENTES
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
              {expandedId === rec.id && (
                <tr key={`${rec.id}-expanded`} className="admin-row-detail">
                  <td colSpan={6}>
                    <AnecdotaCard record={rec} />
                  </td>
                </tr>
              )}
            </>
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
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString('es-ES', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
