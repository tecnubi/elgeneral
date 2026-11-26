-- ==============================================================================
-- SCHEMA & POLICIES FOR CURIOSIDADES (EL GENERAL LEGACY)
-- Ejecuta este script en el SQL Editor de Supabase para crear la tabla
-- public.curiosidades y habilitar su gestión desde /admin-panel.
-- ==============================================================================

-- 1. Crear tabla public.curiosidades
CREATE TABLE IF NOT EXISTS public.curiosidades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,                              -- Nombre de la curiosidad
    slug TEXT NOT NULL UNIQUE,                        -- Slug para curiosidad.html?slug=...
    published_date TIMESTAMPTZ DEFAULT now(),         -- Fecha
    cover_image_url TEXT,                             -- Portada (imagen)
    youtube_url TEXT NOT NULL,                        -- Video de YouTube
    description TEXT NOT NULL,                        -- Descripción
    signature TEXT DEFAULT 'El General Legacy',       -- Firma
    status TEXT NOT NULL CHECK (status IN ('activo', 'inactivo')) DEFAULT 'activo',
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Índices de rendimiento
CREATE INDEX IF NOT EXISTS idx_curiosidades_slug ON public.curiosidades(slug);
CREATE INDEX IF NOT EXISTS idx_curiosidades_status ON public.curiosidades(status);
CREATE INDEX IF NOT EXISTS idx_curiosidades_published_date ON public.curiosidades(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_curiosidades_is_featured ON public.curiosidades(is_featured);

-- 3. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_curiosidades_updated_at ON public.curiosidades;
CREATE TRIGGER trigger_set_curiosidades_updated_at
BEFORE UPDATE ON public.curiosidades
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE public.curiosidades ENABLE ROW LEVEL SECURITY;

-- 4.1. Lectura pública de curiosidades activas
DROP POLICY IF EXISTS "Public can view active curiosidades" ON public.curiosidades;
CREATE POLICY "Public can view active curiosidades"
ON public.curiosidades
FOR SELECT
USING (status = 'activo');

-- 4.2. Acceso total para administradores autenticados (/admin-panel)
DROP POLICY IF EXISTS "Authenticated users have full access to curiosidades" ON public.curiosidades;
CREATE POLICY "Authenticated users have full access to curiosidades"
ON public.curiosidades
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 5. Permitir comentarios moderados también en curiosidades (section_type = 'curiosidad')
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'archivo_comments'
  ) THEN
    IF EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = 'archivo_comments_section_type_check'
    ) THEN
      ALTER TABLE public.archivo_comments DROP CONSTRAINT archivo_comments_section_type_check;
    END IF;

    ALTER TABLE public.archivo_comments
      ADD CONSTRAINT archivo_comments_section_type_check
      CHECK (section_type IN ('archivo', 'disco', 'cancion', 'articulo', 'curiosidad'));
  END IF;
END $$;

