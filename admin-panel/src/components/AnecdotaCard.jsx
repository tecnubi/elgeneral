export default function AnecdotaCard({ record: rec }) {
  const hasMedia = rec.media_urls && rec.media_urls.length > 0;

  return (
    <div className="anec-detail-card">
      <div className="anec-detail-header">
        <div>
          <p className="anec-detail-name">{rec.nombre}</p>
          <p className="anec-detail-meta">{rec.email} · {rec.pais || 'País no indicado'}</p>
          {rec.telefono && <p className="anec-detail-meta">📞 {rec.telefono}</p>}
          {rec.ip_address && <p className="anec-detail-meta" style={{fontSize:'0.7rem',opacity:0.5}}>IP: {rec.ip_address}</p>}
        </div>
        <div className="anec-detail-flags">
          {rec.exportado && <span className="admin-tag admin-tag--exported">✓ Exportado a Sheets</span>}
          {!rec.exportado && rec.estado === 'aprobado' && (
            <span className="admin-tag admin-tag--pending-export">Pendiente de exportar</span>
          )}
        </div>
      </div>

      <p className="anec-detail-mensaje">{rec.mensaje}</p>

      {hasMedia && (
        <div className="anec-detail-gallery">
          {rec.media_urls.map((url, i) => {
            const isVideo = /\.(mp4|mov|webm|ogg)$/i.test(url);
            return isVideo
              ? <video key={i} src={url} controls className="anec-detail-media" />
              : <img key={i} src={url} alt={`Archivo ${i+1}`} className="anec-detail-media" loading="lazy" />;
          })}
        </div>
      )}
    </div>
  );
}
