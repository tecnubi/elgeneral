-- =============================================================================
-- SUSCRIPTORES ("ÚNETE AL LEGADO") — TABLA, SEGURIDAD RLS Y VISTA DE CONTACTOS
-- Ejecuta este script en el SQL Editor de Supabase.
-- =============================================================================

-- 1. Tabla principal de suscriptores
CREATE TABLE IF NOT EXISTS public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone TEXT DEFAULT NULL CHECK (phone IS NULL OR char_length(trim(phone)) <= 30),
  accepted_terms BOOLEAN NOT NULL DEFAULT false CHECK (accepted_terms = true),
  accepted_community BOOLEAN NOT NULL DEFAULT false,
  source_page TEXT NOT NULL DEFAULT 'index',
  status TEXT NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'baja', 'pendiente')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.subscribers IS 'Base de datos de suscriptores captados desde el modal Únete al Legado.';
COMMENT ON COLUMN public.subscribers.full_name IS 'Nombre completo del suscriptor.';
COMMENT ON COLUMN public.subscribers.email IS 'Correo electrónico único (validado case-insensitive).';
COMMENT ON COLUMN public.subscribers.phone IS 'Teléfono o WhatsApp/Telegram opcional.';
COMMENT ON COLUMN public.subscribers.accepted_terms IS 'Consentimiento obligatorio de Términos de Servicio.';
COMMENT ON COLUMN public.subscribers.accepted_community IS 'Consentimiento opcional para ser unido a grupos de la comunidad.';
COMMENT ON COLUMN public.subscribers.source_page IS 'Página desde la cual se originó la suscripción (ej. index, discografia, archivo).';

-- 2. Índices de rendimiento y unicidad
-- Evita correos duplicados sin importar mayúsculas/minúsculas o espacios
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscribers_email_lower
  ON public.subscribers (lower(trim(email)));

CREATE INDEX IF NOT EXISTS idx_subscribers_status_created
  ON public.subscribers (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_subscribers_community
  ON public.subscribers (accepted_community)
  WHERE accepted_community = true;

-- 3. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_subscribers_updated_at ON public.subscribers;
CREATE TRIGGER trigger_set_subscribers_updated_at
  BEFORE UPDATE ON public.subscribers
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- A) Público (anon) puede INSERTAR nuevos suscriptores con estado 'activo' y términos aceptados.
--    NOTA: Si más adelante se implementa validación de Cloudflare Turnstile en una
--    Supabase Edge Function con service_role, se puede eliminar esta política para
--    exigir que todas las inserciones pasen por la Edge Function.
DROP POLICY IF EXISTS "Insercion publica de suscriptores" ON public.subscribers;
CREATE POLICY "Insercion publica de suscriptores"
  ON public.subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'activo'
    AND accepted_terms = true
    AND char_length(trim(full_name)) >= 2
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  );

-- B) Solo administradores autenticados pueden LEER, ACTUALIZAR o ELIMINAR suscriptores
--    (protege la privacidad de correos y teléfonos frente al acceso público anon).
DROP POLICY IF EXISTS "Admin lectura de suscriptores" ON public.subscribers;
CREATE POLICY "Admin lectura de suscriptores"
  ON public.subscribers FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin actualiza suscriptores" ON public.subscribers;
CREATE POLICY "Admin actualiza suscriptores"
  ON public.subscribers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin elimina suscriptores" ON public.subscribers;
CREATE POLICY "Admin elimina suscriptores"
  ON public.subscribers FOR DELETE
  TO authenticated
  USING (true);

-- 5. Vista unificada de contactos para marketing (solo accesible por administradores vía RLS)
--    Combina suscriptores formales (subscribers) + correos dejados en comentarios (archivo_comments)
CREATE OR REPLACE VIEW public.marketing_contacts
WITH (security_invoker = true) AS
SELECT
  lower(trim(s.email)) AS email,
  s.full_name AS contact_name,
  s.phone,
  'suscripcion'::text AS origin,
  s.source_page AS detail_origin,
  s.accepted_terms,
  s.accepted_community,
  s.status,
  s.created_at
FROM public.subscribers s
UNION ALL
SELECT
  lower(trim(c.author_email)) AS email,
  c.author_name AS contact_name,
  NULL::text AS phone,
  'comentario'::text AS origin,
  c.section_type AS detail_origin,
  false AS accepted_terms,
  false AS accepted_community,
  c.status,
  c.created_at
FROM public.archivo_comments c
WHERE c.author_email IS NOT NULL
  AND trim(c.author_email) <> '';

COMMENT ON VIEW public.marketing_contacts IS 'Vista consolidada de contactos (suscriptores y correos de comentarios) para futuras campañas de email marketing.';
