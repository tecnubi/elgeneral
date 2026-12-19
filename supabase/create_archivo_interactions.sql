-- =============================================================================
-- ARCHIVO HISTÓRICO, DISCOS Y CANCIONES — LIKES Y COMENTARIOS CON MODERACIÓN
-- Ejecuta este script en el SQL Editor de Supabase.
-- Soporta moderación desde /admin-panel (pendiente, aprobado, rechazado).
-- =============================================================================

-- 1. Tabla de contadores de Likes (Archivo Histórico, Discos y Canciones)
CREATE TABLE IF NOT EXISTS public.archivo_likes (
  item_id TEXT PRIMARY KEY,
  likes_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tabla unificada de Comentarios con moderación (Archivo, Discos, Canciones, Artículos, Curiosidades, Galería y General)
CREATE TABLE IF NOT EXISTS public.archivo_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_type TEXT NOT NULL DEFAULT 'archivo' CHECK (section_type IN ('archivo', 'disco', 'cancion', 'articulo', 'curiosidad', 'galeria', 'general')),
  item_id TEXT NOT NULL,
  item_title TEXT NOT NULL DEFAULT '',
  author_name TEXT NOT NULL CHECK (char_length(trim(author_name)) BETWEEN 2 AND 80),
  author_email TEXT DEFAULT NULL,
  comment_text TEXT NOT NULL CHECK (char_length(trim(comment_text)) BETWEEN 3 AND 1000),
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobado', 'rechazado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- En caso de que la tabla ya existiera de la versión anterior, agregar columnas nuevas y actualizar constraints
ALTER TABLE public.archivo_comments
  ADD COLUMN IF NOT EXISTS section_type TEXT NOT NULL DEFAULT 'archivo';

ALTER TABLE public.archivo_comments
  ADD COLUMN IF NOT EXISTS item_title TEXT NOT NULL DEFAULT '';

ALTER TABLE public.archivo_comments
  ADD COLUMN IF NOT EXISTS author_email TEXT DEFAULT NULL;

ALTER TABLE public.archivo_comments
  ALTER COLUMN status SET DEFAULT 'pendiente';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'archivo_comments_status_check'
  ) THEN
    ALTER TABLE public.archivo_comments DROP CONSTRAINT archivo_comments_status_check;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'archivo_comments_section_type_check'
  ) THEN
    ALTER TABLE public.archivo_comments DROP CONSTRAINT archivo_comments_section_type_check;
  END IF;
END $$;

ALTER TABLE public.archivo_comments
  ADD CONSTRAINT archivo_comments_status_check
  CHECK (status IN ('pendiente', 'aprobado', 'rechazado'));

ALTER TABLE public.archivo_comments
  ADD CONSTRAINT archivo_comments_section_type_check
  CHECK (section_type IN ('archivo', 'disco', 'cancion', 'articulo', 'curiosidad', 'galeria', 'general'));

CREATE INDEX IF NOT EXISTS idx_archivo_comments_item_id
  ON public.archivo_comments (item_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_archivo_comments_status
  ON public.archivo_comments (status, created_at DESC);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE public.archivo_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archivo_comments ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura y actualización pública para Likes
DROP POLICY IF EXISTS "Lectura publica de likes de archivo" ON public.archivo_likes;
CREATE POLICY "Lectura publica de likes de archivo"
  ON public.archivo_likes FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Insercion publica de likes de archivo" ON public.archivo_likes;
CREATE POLICY "Insercion publica de likes de archivo"
  ON public.archivo_likes FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Actualizacion publica de likes de archivo" ON public.archivo_likes;
CREATE POLICY "Actualizacion publica de likes de archivo"
  ON public.archivo_likes FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Políticas para Comentarios:
-- A) Público (anon) solo puede LEER comentarios con status = 'aprobado'
--    Administradores autenticados (authenticated) pueden LEER todos los estados
DROP POLICY IF EXISTS "Lectura publica de comentarios aprobados" ON public.archivo_comments;
CREATE POLICY "Lectura publica de comentarios aprobados"
  ON public.archivo_comments FOR SELECT
  USING (status = 'aprobado' OR auth.role() = 'authenticated');

-- B) Público puede INSERTAR nuevos comentarios únicamente en estado 'pendiente'
DROP POLICY IF EXISTS "Insercion publica de comentarios de archivo" ON public.archivo_comments;
CREATE POLICY "Insercion publica de comentarios de archivo"
  ON public.archivo_comments FOR INSERT
  WITH CHECK (
    status = 'pendiente'
    AND char_length(trim(author_name)) >= 2
    AND char_length(trim(comment_text)) >= 3
  );

-- C) Administradores autenticados pueden ACTUALIZAR (aprobar/rechazar) y ELIMINAR comentarios
DROP POLICY IF EXISTS "Admin actualiza comentarios" ON public.archivo_comments;
CREATE POLICY "Admin actualiza comentarios"
  ON public.archivo_comments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin elimina comentarios" ON public.archivo_comments;
CREATE POLICY "Admin elimina comentarios"
  ON public.archivo_comments FOR DELETE
  TO authenticated
  USING (true);
