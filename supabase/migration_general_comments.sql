-- =============================================================================
-- MIGRACIÓN: Habilitar comentarios para la sección 'general' (Inicio)
-- Ejecuta este script en el SQL Editor de Supabase.
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'archivo_comments_section_type_check'
  ) THEN
    ALTER TABLE public.archivo_comments DROP CONSTRAINT archivo_comments_section_type_check;
  END IF;
END $$;

ALTER TABLE public.archivo_comments
  ADD CONSTRAINT archivo_comments_section_type_check
  CHECK (section_type IN ('archivo', 'disco', 'cancion', 'articulo', 'curiosidad', 'galeria', 'general'));
