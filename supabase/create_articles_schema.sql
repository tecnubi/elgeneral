-- ==============================================================================
-- SCHEMA & POLICIES FOR BLOG ARTICLES (EL GENERAL LEGACY)
-- ==============================================================================

-- 1. Create articles table
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    excerpt VARCHAR(150) NOT NULL CHECK (char_length(excerpt) <= 150),
    content TEXT NOT NULL,
    main_image_url TEXT,
    media_gallery JSONB DEFAULT '[]'::jsonb,
    published_date TIMESTAMPTZ DEFAULT now(),
    category TEXT DEFAULT 'Legado',
    author TEXT DEFAULT 'Redacción / Equipo El Legado',
    status TEXT NOT NULL CHECK (status IN ('activo', 'inactivo')) DEFAULT 'activo',
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status ON public.articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_published_date ON public.articles(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_articles_is_featured ON public.articles(is_featured);

-- 3. Trigger for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_articles_updated_at ON public.articles;
CREATE TRIGGER trigger_set_articles_updated_at
BEFORE UPDATE ON public.articles
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- 4.1. Public Read Policy: anyone can read active articles
DROP POLICY IF EXISTS "Public can view active articles" ON public.articles;
CREATE POLICY "Public can view active articles"
ON public.articles
FOR SELECT
USING (status = 'activo');

-- 4.2. Authenticated Full Access: logged in admins can perform any operation
DROP POLICY IF EXISTS "Authenticated users have full access to articles" ON public.articles;
CREATE POLICY "Authenticated users have full access to articles"
ON public.articles
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 5. Supabase Storage Bucket for Blog Media
-- Create public bucket 'blog-media' if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-media', 'blog-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policies for 'blog-media'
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
