-- ==============================================================================
-- MIGRATION: MARKDOWN BLOG, MEDIA SYSTEM & SEO
-- Proyecto: El General Legacy
-- ==============================================================================

-- 1. Añadir columnas complementarias a public.articles (si no existen)
-- 'description': descripción editorial que admite formato Markdown
-- 'sources': fuentes bibliográficas o audiovisuales asociadas al artículo
ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS sources TEXT;

-- 2. Crear tabla public.article_media para recursos vinculados al artículo
CREATE TABLE IF NOT EXISTS public.article_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
    media_type TEXT NOT NULL CHECK (media_type IN ('image', 'youtube')),
    name TEXT NOT NULL,
    storage_path TEXT,
    youtube_id TEXT,
    alt_text TEXT,
    caption TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_article_media_type_fields CHECK (
        (media_type = 'image' AND storage_path IS NOT NULL AND youtube_id IS NULL) OR
        (media_type = 'youtube' AND youtube_id IS NOT NULL AND storage_path IS NULL)
    )
);

-- 3. Índices de rendimiento
CREATE INDEX IF NOT EXISTS idx_article_media_article_id ON public.article_media(article_id);
CREATE INDEX IF NOT EXISTS idx_article_media_type ON public.article_media(media_type);

-- 4. Habilitar Row Level Security (RLS) en public.article_media
ALTER TABLE public.article_media ENABLE ROW LEVEL SECURITY;

-- 4.1 Lectura pública: permite a cualquier visitante consultar recursos de artículos activos
DROP POLICY IF EXISTS "Public can view media of active articles" ON public.article_media;
CREATE POLICY "Public can view media of active articles"
ON public.article_media
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.articles
        WHERE public.articles.id = public.article_media.article_id
          AND public.articles.status = 'activo'
    )
);

-- 4.2 Acceso total para usuarios autenticados (administradores)
DROP POLICY IF EXISTS "Authenticated users have full access to article_media" ON public.article_media;
CREATE POLICY "Authenticated users have full access to article_media"
ON public.article_media
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 5. Bucket 'blog-media' y políticas de Storage (Garantizar estado idempotente)
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-media', 'blog-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Políticas en storage.objects para el bucket 'blog-media'
DROP POLICY IF EXISTS "Public Access to blog-media" ON storage.objects;
CREATE POLICY "Public Access to blog-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-media');

DROP POLICY IF EXISTS "Authenticated users can upload to blog-media" ON storage.objects;
CREATE POLICY "Authenticated users can upload to blog-media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'blog-media');

DROP POLICY IF EXISTS "Authenticated users can update blog-media" ON storage.objects;
CREATE POLICY "Authenticated users can update blog-media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'blog-media');

DROP POLICY IF EXISTS "Authenticated users can delete from blog-media" ON storage.objects;
CREATE POLICY "Authenticated users can delete from blog-media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'blog-media');
