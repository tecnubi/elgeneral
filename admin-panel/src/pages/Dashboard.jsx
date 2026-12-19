import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase.js';
import AnecdotaTable from '../components/AnecdotaTable.jsx';
import EditModal from '../components/EditModal.jsx';
import ArticleTable from '../components/ArticleTable.jsx';
import ArticleModal from '../components/ArticleModal.jsx';
import CuriosidadTable from '../components/CuriosidadTable.jsx';
import CuriosidadModal from '../components/CuriosidadModal.jsx';
import CommentTable from '../components/CommentTable.jsx';

const ANECDOTA_TABS = [
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'aprobado', label: 'Aprobadas' },
  { id: 'rechazado', label: 'Rechazadas' },
];

const ARTICLE_TABS = [
  { id: 'activo', label: 'Activos' },
  { id: 'inactivo', label: 'Inactivos / Borradores' },
  { id: 'destacado', label: 'Destacados' },
];

const CURIOSIDAD_TABS = [
  { id: 'activo', label: 'Activas' },
  { id: 'inactivo', label: 'Inactivas / Borradores' },
  { id: 'destacado', label: 'Destacadas' },
];

const COMMENT_TABS = [
  { id: 'pendiente', label: 'Pendientes' },
  { id: 'aprobado', label: 'Aprobados' },
  { id: 'rechazado', label: 'Rechazados' },
];

export default function Dashboard({ session }) {
  // Sección activa: 'articulos', 'curiosidades', 'anecdotas' o 'comentarios'
  const [activeSection, setActiveSection] = useState('articulos');

  // Estados para Anécdotas
  const [anecdotaTab, setAnecdotaTab] = useState('pendiente');
  const [anecdotas, setAnecdotas] = useState([]);
  const [anecdotaLoading, setAnecdotaLoading] = useState(true);
  const [anecdotaCounts, setAnecdotaCounts] = useState({ pendiente: 0, aprobado: 0, rechazado: 0 });
  const [anecdotaActionLoading, setAnecdotaActionLoading] = useState(null);
  const [editRecord, setEditRecord] = useState(null);

  // Estados para Artículos
  const [articleTab, setArticleTab] = useState('activo');
  const [articles, setArticles] = useState([]);
  const [articleLoading, setArticleLoading] = useState(true);
  const [articleCounts, setArticleCounts] = useState({ activo: 0, inactivo: 0, destacado: 0 });
  const [articleActionLoading, setArticleActionLoading] = useState(null);
  const [articleModalData, setArticleModalData] = useState(null);

  // Estados para Curiosidades
  const [curiosidadTab, setCuriosidadTab] = useState('activo');
  const [curiosidades, setCuriosidades] = useState([]);
  const [curiosidadLoading, setCuriosidadLoading] = useState(true);
  const [curiosidadCounts, setCuriosidadCounts] = useState({ activo: 0, inactivo: 0, destacado: 0 });
  const [curiosidadActionLoading, setCuriosidadActionLoading] = useState(null);
  const [curiosidadModalData, setCuriosidadModalData] = useState(null);

  // Estados para Comentarios
  const [commentTab, setCommentTab] = useState('pendiente');
  const [commentSectionFilter, setCommentSectionFilter] = useState('all');
  const [comments, setComments] = useState([]);
  const [commentLoading, setCommentLoading] = useState(true);
  const [commentCounts, setCommentCounts] = useState({ pendiente: 0, aprobado: 0, rechazado: 0 });
  const [commentActionLoading, setCommentActionLoading] = useState(null);

  /* ─────────────────────────────────────────────────────────────
     1. LÓGICA DE ANÉCDOTAS
  ───────────────────────────────────────────────────────────── */
  const loadAnecdotas = useCallback(async (tab = anecdotaTab) => {
    setAnecdotaLoading(true);
    const { data, error } = await supabase
      .from('anecdotas')
      .select('*')
      .eq('estado', tab)
      .order('created_at', { ascending: false });

    if (!error && data) setAnecdotas(data);
    setAnecdotaLoading(false);
  }, [anecdotaTab]);

  const loadAnecdotaCounts = useCallback(async () => {
    const [pendRes, aprobRes, rechRes] = await Promise.all([
      supabase.from('anecdotas').select('*', { count: 'exact', head: true }).eq('estado', 'pendiente'),
      supabase.from('anecdotas').select('*', { count: 'exact', head: true }).eq('estado', 'aprobado'),
      supabase.from('anecdotas').select('*', { count: 'exact', head: true }).eq('estado', 'rechazado'),
    ]);
    setAnecdotaCounts({
      pendiente: pendRes.count || 0,
      aprobado: aprobRes.count || 0,
      rechazado: rechRes.count || 0,
    });
  }, []);

  useEffect(() => {
    if (activeSection === 'anecdotas') {
      loadAnecdotas(anecdotaTab);
      loadAnecdotaCounts();
    }
  }, [activeSection, anecdotaTab, loadAnecdotas, loadAnecdotaCounts]);

  /* ─────────────────────────────────────────────────────────────
     2. LÓGICA DE ARTÍCULOS
  ───────────────────────────────────────────────────────────── */
  const loadArticles = useCallback(async (tab = articleTab) => {
    setArticleLoading(true);
    try {
      let query = supabase.from('articles').select('*');

      if (tab === 'activo') {
        query = query.eq('status', 'activo').order('published_date', { ascending: false });
      } else if (tab === 'inactivo') {
        query = query.eq('status', 'inactivo').order('updated_at', { ascending: false });
      } else if (tab === 'destacado') {
        query = query.eq('is_featured', true).order('published_date', { ascending: false });
      }

      const { data, error } = await query;
      if (!error && data) {
        setArticles(data);
      } else {
        setArticles([]);
      }
    } catch (err) {
      console.error('Error cargando artículos:', err);
    } finally {
      setArticleLoading(false);
    }
  }, [articleTab]);

  const loadArticleCounts = useCallback(async () => {
    try {
      const [actRes, inacRes, destRes] = await Promise.all([
        supabase.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'activo'),
        supabase.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'inactivo'),
        supabase.from('articles').select('*', { count: 'exact', head: true }).eq('is_featured', true),
      ]);
      setArticleCounts({
        activo: actRes.count || 0,
        inactivo: inacRes.count || 0,
        destacado: destRes.count || 0,
      });
    } catch (err) {
      console.error('Error cargando contadores de artículos:', err);
    }
  }, []);

  useEffect(() => {
    if (activeSection === 'articulos') {
      loadArticles(articleTab);
      loadArticleCounts();
    }
  }, [activeSection, articleTab, loadArticles, loadArticleCounts]);

  /* ─────────────────────────────────────────────────────────────
     3. LÓGICA DE CURIOSIDADES
  ───────────────────────────────────────────────────────────── */
  const loadCuriosidades = useCallback(async (tab = curiosidadTab) => {
    setCuriosidadLoading(true);
    try {
      let query = supabase.from('curiosidades').select('*');

      if (tab === 'activo') {
        query = query.eq('status', 'activo').order('published_date', { ascending: false });
      } else if (tab === 'inactivo') {
        query = query.eq('status', 'inactivo').order('updated_at', { ascending: false });
      } else if (tab === 'destacado') {
        query = query.eq('is_featured', true).order('published_date', { ascending: false });
      }

      const { data, error } = await query;
      if (!error && data) {
        setCuriosidades(data);
      } else {
        setCuriosidades([]);
      }
    } catch (err) {
      console.error('Error cargando curiosidades:', err);
      setCuriosidades([]);
    } finally {
      setCuriosidadLoading(false);
    }
  }, [curiosidadTab]);

  const loadCuriosidadCounts = useCallback(async () => {
    try {
      const [actRes, inacRes, destRes] = await Promise.all([
        supabase.from('curiosidades').select('*', { count: 'exact', head: true }).eq('status', 'activo'),
        supabase.from('curiosidades').select('*', { count: 'exact', head: true }).eq('status', 'inactivo'),
        supabase.from('curiosidades').select('*', { count: 'exact', head: true }).eq('is_featured', true),
      ]);
      setCuriosidadCounts({
        activo: actRes.count || 0,
        inactivo: inacRes.count || 0,
        destacado: destRes.count || 0,
      });
    } catch (err) {
      console.error('Error cargando contadores de curiosidades:', err);
    }
  }, []);

  useEffect(() => {
    loadCuriosidadCounts();
  }, [loadCuriosidadCounts]);

  useEffect(() => {
    if (activeSection === 'curiosidades') {
      loadCuriosidades(curiosidadTab);
      loadCuriosidadCounts();
    }
  }, [activeSection, curiosidadTab, loadCuriosidades, loadCuriosidadCounts]);

  /* ─────────────────────────────────────────────────────────────
     4. LÓGICA DE COMENTARIOS
  ───────────────────────────────────────────────────────────── */
  const loadComments = useCallback(async (tab = commentTab, secFilter = commentSectionFilter) => {
    setCommentLoading(true);
    try {
      let query = supabase
        .from('archivo_comments')
        .select('*')
        .eq('status', tab)
        .order('created_at', { ascending: false });

      if (secFilter !== 'all') {
        query = query.eq('section_type', secFilter);
      }

      const { data, error } = await query;
      if (!error && data) {
        setComments(data);
      } else {
        setComments([]);
      }
    } catch (err) {
      console.error('Error cargando comentarios:', err);
      setComments([]);
    } finally {
      setCommentLoading(false);
    }
  }, [commentTab, commentSectionFilter]);

  const loadCommentCounts = useCallback(async () => {
    try {
      const [pendRes, aprobRes, rechRes] = await Promise.all([
        supabase.from('archivo_comments').select('*', { count: 'exact', head: true }).eq('status', 'pendiente'),
        supabase.from('archivo_comments').select('*', { count: 'exact', head: true }).eq('status', 'aprobado'),
        supabase.from('archivo_comments').select('*', { count: 'exact', head: true }).eq('status', 'rechazado'),
      ]);
      setCommentCounts({
        pendiente: pendRes.count || 0,
        aprobado: aprobRes.count || 0,
        rechazado: rechRes.count || 0,
      });
    } catch (err) {
      console.error('Error cargando contadores de comentarios:', err);
    }
  }, []);

  useEffect(() => {
    loadCommentCounts();
  }, [loadCommentCounts]);

  useEffect(() => {
    if (activeSection === 'comentarios') {
      loadComments(commentTab, commentSectionFilter);
      loadCommentCounts();
    }
  }, [activeSection, commentTab, commentSectionFilter, loadComments, loadCommentCounts]);

  /* ─────────────────────────────────────────────────────────────
     5. REALTIME SUBSCRIPTIONS
  ───────────────────────────────────────────────────────────── */
  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'anecdotas' }, () => {
        if (activeSection === 'anecdotas') {
          loadAnecdotas(anecdotaTab);
        }
        loadAnecdotaCounts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'articles' }, () => {
        if (activeSection === 'articulos') {
          loadArticles(articleTab);
        }
        loadArticleCounts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'curiosidades' }, () => {
        if (activeSection === 'curiosidades') {
          loadCuriosidades(curiosidadTab);
        }
        loadCuriosidadCounts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'archivo_comments' }, () => {
        if (activeSection === 'comentarios') {
          loadComments(commentTab, commentSectionFilter);
        }
        loadCommentCounts();
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [
    activeSection,
    anecdotaTab,
    articleTab,
    curiosidadTab,
    commentTab,
    commentSectionFilter,
    loadAnecdotas,
    loadAnecdotaCounts,
    loadArticles,
    loadArticleCounts,
    loadCuriosidades,
    loadCuriosidadCounts,
    loadComments,
    loadCommentCounts,
  ]);

  /* ── Acciones CRUD Anécdotas ── */
  const handleAprobar = async (id, rowData) => {
    setAnecdotaActionLoading(id);
    const { error } = await supabase.from('anecdotas').update({ estado: 'aprobado' }).eq('id', id);
    if (!error) {
      const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
      if (webhookUrl) {
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rowData),
        }).catch(() => {});
      }
      loadAnecdotas(anecdotaTab);
      loadAnecdotaCounts();
    }
    setAnecdotaActionLoading(null);
  };

  const handleRechazar = async (id) => {
    setAnecdotaActionLoading(id);
    const { error } = await supabase.from('anecdotas').update({ estado: 'rechazado' }).eq('id', id);
    if (!error) {
      loadAnecdotas(anecdotaTab);
      loadAnecdotaCounts();
    }
    setAnecdotaActionLoading(null);
  };

  const handleMoverPendiente = async (id) => {
    setAnecdotaActionLoading(id);
    const { error } = await supabase.from('anecdotas').update({ estado: 'pendiente' }).eq('id', id);
    if (!error) {
      loadAnecdotas(anecdotaTab);
      loadAnecdotaCounts();
    }
    setAnecdotaActionLoading(null);
  };

  const handleReaprobar = async (id, rowData) => handleAprobar(id, rowData);

  /* ── Acciones CRUD Artículos ── */
  const handleToggleArticleStatus = async (art) => {
    const newStatus = art.status === 'activo' ? 'inactivo' : 'activo';
    setArticleActionLoading(art.id);
    const { error } = await supabase.from('articles').update({ status: newStatus }).eq('id', art.id);
    if (!error) {
      loadArticles(articleTab);
      loadArticleCounts();
    }
    setArticleActionLoading(null);
  };

  const handleToggleArticleFeatured = async (art) => {
    setArticleActionLoading(art.id);
    const newFeatured = !art.is_featured;

    if (newFeatured) {
      await supabase.from('articles').update({ is_featured: false }).neq('id', art.id);
    }

    const { error } = await supabase.from('articles').update({ is_featured: newFeatured }).eq('id', art.id);
    if (!error) {
      loadArticles(articleTab);
      loadArticleCounts();
    }
    setArticleActionLoading(null);
  };

  const handleDeleteArticle = async (id, title) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar permanentemente el artículo "${title}"?`)) {
      return;
    }
    setArticleActionLoading(id);
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (!error) {
      loadArticles(articleTab);
      loadArticleCounts();
    }
    setArticleActionLoading(null);
  };

  /* ── Acciones CRUD Curiosidades ── */
  const handleToggleCuriosidadStatus = async (item) => {
    const newStatus = item.status === 'activo' ? 'inactivo' : 'activo';
    setCuriosidadActionLoading(item.id);
    const { error } = await supabase.from('curiosidades').update({ status: newStatus }).eq('id', item.id);
    if (!error) {
      loadCuriosidades(curiosidadTab);
      loadCuriosidadCounts();
    }
    setCuriosidadActionLoading(null);
  };

  const handleToggleCuriosidadFeatured = async (item) => {
    setCuriosidadActionLoading(item.id);
    const newFeatured = !item.is_featured;

    if (newFeatured) {
      await supabase.from('curiosidades').update({ is_featured: false }).neq('id', item.id);
    }

    const { error } = await supabase.from('curiosidades').update({ is_featured: newFeatured }).eq('id', item.id);
    if (!error) {
      loadCuriosidades(curiosidadTab);
      loadCuriosidadCounts();
    }
    setCuriosidadActionLoading(null);
  };

  const handleDeleteCuriosidad = async (id, title) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar permanentemente la curiosidad "${title}"?`)) {
      return;
    }
    setCuriosidadActionLoading(id);
    const { error } = await supabase.from('curiosidades').delete().eq('id', id);
    if (!error) {
      loadCuriosidades(curiosidadTab);
      loadCuriosidadCounts();
    }
    setCuriosidadActionLoading(null);
  };

  /* ── Acciones CRUD Comentarios ── */
  const handleUpdateCommentStatus = async (id, newStatus) => {
    setCommentActionLoading(id);
    const { error } = await supabase
      .from('archivo_comments')
      .update({ status: newStatus })
      .eq('id', id);
    if (!error) {
      loadComments(commentTab, commentSectionFilter);
      loadCommentCounts();
    }
    setCommentActionLoading(null);
  };

  const handleDeleteComment = async (id, author) => {
    if (!window.confirm(`¿Eliminar permanentemente el comentario de "${author}"?`)) {
      return;
    }
    setCommentActionLoading(id);
    const { error } = await supabase.from('archivo_comments').delete().eq('id', id);
    if (!error) {
      loadComments(commentTab, commentSectionFilter);
      loadCommentCounts();
    }
    setCommentActionLoading(null);
  };

  const handleLogout = async () => supabase.auth.signOut();

  return (
    <div className="admin-layout">
      {/* ── Sidebar ── */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__logo">
          <img src="/admin/logo_general.png" alt="El General Legacy" />
        </div>

        {/* Sección 1: Artículos / Blog */}
        <p className="admin-sidebar__label" style={{ marginTop: '4px' }}>
          Gestión de Blog
        </p>
        <div style={{ padding: '0 12px 10px' }}>
          <button
            className="admin-create-btn"
            onClick={() => setArticleModalData({})}
            title="Crear un nuevo artículo"
          >
            ✨ + CREAR ARTÍCULO
          </button>
        </div>

        <nav className="admin-nav" style={{ flex: 'none', marginBottom: '12px' }}>
          {ARTICLE_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`admin-nav__item ${
                activeSection === 'articulos' && articleTab === tab.id ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection('articulos');
                setArticleTab(tab.id);
              }}
            >
              <span className="admin-nav__label">{tab.label}</span>
              <span
                className={`admin-nav__count ${
                  tab.id === 'activo' && articleCounts[tab.id] > 0 ? 'is-active-badge' : ''
                }`}
              >
                {articleCounts[tab.id] || 0}
              </span>
            </button>
          ))}
        </nav>

        {/* Sección 2: Curiosidades en Video */}
        <p className="admin-sidebar__label" style={{ marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
          Gestión de Curiosidades
        </p>
        <div style={{ padding: '0 12px 10px' }}>
          <button
            className="admin-create-btn"
            onClick={() => setCuriosidadModalData({})}
            title="Crear una nueva curiosidad"
          >
            🎬 + CREAR CURIOSIDAD
          </button>
        </div>

        <nav className="admin-nav" style={{ flex: 'none', marginBottom: '12px' }}>
          {CURIOSIDAD_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`admin-nav__item ${
                activeSection === 'curiosidades' && curiosidadTab === tab.id ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection('curiosidades');
                setCuriosidadTab(tab.id);
              }}
            >
              <span className="admin-nav__label">{tab.label}</span>
              <span
                className={`admin-nav__count ${
                  tab.id === 'activo' && curiosidadCounts[tab.id] > 0 ? 'is-active-badge' : ''
                }`}
              >
                {curiosidadCounts[tab.id] || 0}
              </span>
            </button>
          ))}
        </nav>

        {/* Sección 3: Anécdotas */}
        <p className="admin-sidebar__label" style={{ marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
          Historias & Anécdotas
        </p>
        <nav className="admin-nav" style={{ flex: 'none', marginBottom: '12px' }}>
          {ANECDOTA_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`admin-nav__item ${
                activeSection === 'anecdotas' && anecdotaTab === tab.id ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection('anecdotas');
                setAnecdotaTab(tab.id);
              }}
            >
              <span className="admin-nav__label">{tab.label}</span>
              <span
                className={`admin-nav__count ${
                  tab.id === 'pendiente' && anecdotaCounts[tab.id] > 0 ? 'is-pending' : ''
                }`}
              >
                {anecdotaCounts[tab.id] || 0}
              </span>
            </button>
          ))}
        </nav>

        {/* Sección 4: Comentarios */}
        <p className="admin-sidebar__label" style={{ marginTop: '6px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
          Comentarios (Web)
        </p>
        <nav className="admin-nav" style={{ flex: 1 }}>
          {COMMENT_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`admin-nav__item ${
                activeSection === 'comentarios' && commentTab === tab.id ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection('comentarios');
                setCommentTab(tab.id);
              }}
            >
              <span className="admin-nav__label">{tab.label}</span>
              <span
                className={`admin-nav__count ${
                  tab.id === 'pendiente' && commentCounts[tab.id] > 0 ? 'is-pending' : ''
                }`}
              >
                {commentCounts[tab.id] || 0}
              </span>
            </button>
          ))}
        </nav>

        {/* Footer Sidebar */}
        <div className="admin-sidebar__footer">
          <p className="admin-sidebar__user">{session?.user?.email}</p>
          <button className="admin-logout-btn" onClick={handleLogout}>
            CERRAR SESIÓN
          </button>
        </div>
      </aside>

      {/* ── Contenido Principal ── */}
      <main className="admin-main">
        {activeSection === 'articulos' ? (
          <>
            <header className="admin-header">
              <div>
                <h1 className="admin-header__title">
                  Artículos del Blog —{' '}
                  {ARTICLE_TABS.find((t) => t.id === articleTab)?.label}
                </h1>
                <p className="admin-header__subtitle">
                  {articles.length} {articles.length === 1 ? 'artículo' : 'artículos'} encontrados
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  className="admin-btn admin-btn--approve"
                  onClick={() => setArticleModalData({})}
                  style={{ padding: '10px 18px', fontSize: '0.9rem' }}
                >
                  ✨ Crear Artículo
                </button>
                <button
                  className="admin-refresh-btn"
                  onClick={() => {
                    loadArticles(articleTab);
                    loadArticleCounts();
                  }}
                  title="Refrescar"
                >
                  ↻
                </button>
              </div>
            </header>

            <ArticleTable
              articles={articles}
              loading={articleLoading}
              actionLoading={articleActionLoading}
              onEditar={(art) => setArticleModalData(art)}
              onToggleStatus={handleToggleArticleStatus}
              onToggleFeatured={handleToggleArticleFeatured}
              onEliminar={handleDeleteArticle}
            />
          </>
        ) : activeSection === 'curiosidades' ? (
          <>
            <header className="admin-header">
              <div>
                <h1 className="admin-header__title">
                  Curiosidades de El General —{' '}
                  {CURIOSIDAD_TABS.find((t) => t.id === curiosidadTab)?.label}
                </h1>
                <p className="admin-header__subtitle">
                  {curiosidades.length} {curiosidades.length === 1 ? 'curiosidad' : 'curiosidades'} encontradas
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  className="admin-btn admin-btn--approve"
                  onClick={() => setCuriosidadModalData({})}
                  style={{ padding: '10px 18px', fontSize: '0.9rem' }}
                >
                  🎬 Crear Curiosidad
                </button>
                <button
                  className="admin-refresh-btn"
                  onClick={() => {
                    loadCuriosidades(curiosidadTab);
                    loadCuriosidadCounts();
                  }}
                  title="Refrescar"
                >
                  ↻
                </button>
              </div>
            </header>

            <CuriosidadTable
              items={curiosidades}
              loading={curiosidadLoading}
              actionLoading={curiosidadActionLoading}
              onEditar={(item) => setCuriosidadModalData(item)}
              onToggleStatus={handleToggleCuriosidadStatus}
              onToggleFeatured={handleToggleCuriosidadFeatured}
              onEliminar={handleDeleteCuriosidad}
            />
          </>
        ) : activeSection === 'anecdotas' ? (
          <>
            <header className="admin-header">
              <div>
                <h1 className="admin-header__title">
                  {ANECDOTA_TABS.find((t) => t.id === anecdotaTab)?.label}
                </h1>
                <p className="admin-header__subtitle">
                  {anecdotas.length} {anecdotas.length === 1 ? 'historia' : 'historias'}
                </p>
              </div>
              <button
                className="admin-refresh-btn"
                onClick={() => {
                  loadAnecdotas(anecdotaTab);
                  loadAnecdotaCounts();
                }}
                title="Refrescar"
              >
                ↻
              </button>
            </header>

            <AnecdotaTable
              records={anecdotas}
              loading={anecdotaLoading}
              tab={anecdotaTab}
              actionLoading={anecdotaActionLoading}
              onAprobar={handleAprobar}
              onRechazar={handleRechazar}
              onMoverPendiente={handleMoverPendiente}
              onReaprobar={handleReaprobar}
              onEditar={(rec) => setEditRecord(rec)}
            />
          </>
        ) : (
          <>
            <header className="admin-header">
              <div>
                <h1 className="admin-header__title">
                  Comentarios — {COMMENT_TABS.find((t) => t.id === commentTab)?.label}
                </h1>
                <p className="admin-header__subtitle">
                  {comments.length} {comments.length === 1 ? 'comentario' : 'comentarios'} en Blog, Curiosidades, Archivo Histórico, Discos, Canciones, Galería y General
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <select
                  value={commentSectionFilter}
                  onChange={(e) => setCommentSectionFilter(e.target.value)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text)',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  <option value="all">Todas las secciones</option>
                  <option value="articulo">📰 Artículos del Blog</option>
                  <option value="curiosidad">🎬 Curiosidades</option>
                  <option value="archivo">🏛️ Archivo Histórico</option>
                  <option value="disco">💿 Discos</option>
                  <option value="cancion">🎵 Canciones</option>
                  <option value="galeria">🖼️ Galería</option>
                  <option value="general">💬 General (Inicio)</option>
                </select>

                <button
                  className="admin-refresh-btn"
                  onClick={() => {
                    loadComments(commentTab, commentSectionFilter);
                    loadCommentCounts();
                  }}
                  title="Refrescar"
                >
                  ↻
                </button>
              </div>
            </header>

            <CommentTable
              records={comments}
              loading={commentLoading}
              tab={commentTab}
              actionLoading={commentActionLoading}
              onAprobar={(id) => handleUpdateCommentStatus(id, 'aprobado')}
              onRechazar={(id) => handleUpdateCommentStatus(id, 'rechazado')}
              onMoverPendiente={(id) => handleUpdateCommentStatus(id, 'pendiente')}
              onEliminar={handleDeleteComment}
            />
          </>
        )}
      </main>

      {/* ── Modal de Edición de Anécdotas ── */}
      {editRecord && (
        <EditModal
          record={editRecord}
          onClose={() => setEditRecord(null)}
          onSaved={() => {
            setEditRecord(null);
            loadAnecdotas(anecdotaTab);
            loadAnecdotaCounts();
          }}
        />
      )}

      {/* ── Modal de Creación / Edición de Artículos ── */}
      {articleModalData && (
        <ArticleModal
          article={articleModalData}
          session={session}
          onClose={() => setArticleModalData(null)}
          onSaved={() => {
            setArticleModalData(null);
            loadArticles(articleTab);
            loadArticleCounts();
          }}
        />
      )}

      {/* ── Modal de Creación / Edición de Curiosidades ── */}
      {curiosidadModalData && (
        <CuriosidadModal
          item={curiosidadModalData}
          session={session}
          onClose={() => setCuriosidadModalData(null)}
          onSaved={() => {
            setCuriosidadModalData(null);
            loadCuriosidades(curiosidadTab);
            loadCuriosidadCounts();
          }}
        />
      )}
    </div>
  );
}
